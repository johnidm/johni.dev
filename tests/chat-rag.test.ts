import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Context } from "@netlify/functions";
import type { Response as OpenAIResponse } from "openai/resources/responses/responses";
import chatHandler from "../netlify/functions/chat.ts";
import {
  buildResponsesParams,
  DEFAULT_MAX_SEARCH_RESULTS,
  DEFAULT_OPENAI_MODEL,
  extractAnswerAndSources,
  formatSourceLabel,
  isInvalidPreviousResponseError,
  MAX_QUESTION_LENGTH,
  parseChatRequest,
  parseMaxSearchResults,
  RAG_INSTRUCTIONS,
} from "../netlify/lib/chat-rag.ts";

describe("parseChatRequest", () => {
  it("accepts a trimmed question without previousResponseId", () => {
    const result = parseChatRequest({ question: "  What projects has he built?  " });
    assert.deepEqual(result, {
      ok: true,
      value: { question: "What projects has he built?" },
    });
  });

  it("accepts a valid previousResponseId", () => {
    const result = parseChatRequest({
      question: "Tell me more",
      previousResponseId: "resp_67cb71b351908190a308f3859487620d",
    });
    assert.deepEqual(result, {
      ok: true,
      value: {
        question: "Tell me more",
        previousResponseId: "resp_67cb71b351908190a308f3859487620d",
      },
    });
  });

  it("rejects empty or missing questions", () => {
    assert.equal(parseChatRequest({}).ok, false);
    assert.equal(parseChatRequest({ question: "   " }).ok, false);
    assert.equal(parseChatRequest(null).ok, false);
  });

  it("rejects questions exceeding MAX_QUESTION_LENGTH", () => {
    const tooLong = "a".repeat(MAX_QUESTION_LENGTH + 1);
    const result = parseChatRequest({ question: tooLong });
    assert.equal(result.ok, false);
  });

  it("rejects malformed previousResponseId values", () => {
    const result = parseChatRequest({
      question: "Follow up",
      previousResponseId: "invalid-id",
    });
    assert.equal(result.ok, false);
  });
});

describe("parseMaxSearchResults", () => {
  it("falls back to default when unset or non-numeric", () => {
    assert.equal(parseMaxSearchResults(undefined), DEFAULT_MAX_SEARCH_RESULTS);
    assert.equal(parseMaxSearchResults("abc"), DEFAULT_MAX_SEARCH_RESULTS);
  });

  it("clamps parsed values between 1 and 10", () => {
    assert.equal(parseMaxSearchResults("0"), 1);
    assert.equal(parseMaxSearchResults("7"), 7);
    assert.equal(parseMaxSearchResults("42"), 10);
  });
});

describe("buildResponsesParams", () => {
  it("configures Responses API with forced file_search and vector_store_ids", () => {
    const params = buildResponsesParams({
      question: "What is Johni's stack?",
      vectorStoreId: "vs_test123",
      model: DEFAULT_OPENAI_MODEL,
      maxSearchResults: 6,
      previousResponseId: "resp_prev12345",
    });

    assert.equal(params.model, DEFAULT_OPENAI_MODEL);
    assert.equal(params.instructions, RAG_INSTRUCTIONS);
    assert.equal(params.input, "What is Johni's stack?");
    assert.equal(params.previous_response_id, "resp_prev12345");
    assert.deepEqual(params.tools, [
      {
        type: "file_search",
        vector_store_ids: ["vs_test123"],
        max_num_results: 6,
      },
    ]);
    assert.deepEqual(params.tool_choice, { type: "file_search" });
    assert.deepEqual(params.include, ["file_search_call.results"]);
    assert.equal(params.truncation, "auto");
  });

  it("omits previous_response_id on the first turn", () => {
    const params = buildResponsesParams({
      question: "Hello",
      vectorStoreId: "vs_test123",
      model: DEFAULT_OPENAI_MODEL,
    });

    assert.equal("previous_response_id" in params, false);
  });
});

describe("extractAnswerAndSources", () => {
  it("injects inline [n] citations and deduplicates sources by file_id", () => {
    const mockResponse = {
      output_text:
        "Johni built antenna.show. He also maintains johnidm/skills and writes about AI agents.",
      output: [
        {
          id: "fs_1",
          type: "file_search_call",
          status: "completed",
          queries: ["projects"],
          results: [
            {
              file_id: "file-proj",
              filename: "projects.md",
              score: 0.92,
              text: "antenna.show and johnidm/skills",
            },
            {
              file_id: "file-study",
              filename: "studying.md",
              score: 0.87,
              text: "writes about AI agents",
            },
          ],
        },
        {
          id: "msg_1",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [
            {
              type: "output_text",
              text: "Johni built antenna.show. He also maintains johnidm/skills and writes about AI agents.",
              annotations: [
                {
                  type: "file_citation",
                  file_id: "file-proj",
                  filename: "projects.md",
                  index: 24,
                },
                {
                  type: "file_citation",
                  file_id: "file-proj",
                  filename: "projects.md",
                  index: 58,
                },
                {
                  type: "file_citation",
                  file_id: "file-study",
                  filename: "studying.md",
                  index: 85,
                },
              ],
            },
          ],
        },
      ],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);

    assert.equal(
      result.answer,
      "Johni built antenna.show [1]. He also maintains johnidm/skills [1] and writes about AI agents [2].",
    );
    assert.deepEqual(result.sources, [
      {
        id: 1,
        fileId: "file-proj",
        filename: "projects.md",
        label: "projects.md",
      },
      {
        id: 2,
        fileId: "file-study",
        filename: "studying.md",
        label: "studying.md",
      },
    ]);
  });

  it("collapses duplicate citations at the same character index", () => {
    const mockResponse = {
      output_text: "Johni has 18+ years of experience.",
      output: [
        {
          id: "msg_1",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [
            {
              type: "output_text",
              text: "Johni has 18+ years of experience.",
              annotations: [
                {
                  type: "file_citation",
                  file_id: "file-bio",
                  filename: "bio.md",
                  index: 33,
                },
                {
                  type: "file_citation",
                  file_id: "file-bio",
                  filename: "bio.md",
                  index: 33,
                },
                {
                  type: "file_citation",
                  file_id: "file-cv",
                  filename: "docs/resume.pdf",
                  index: 33,
                },
              ],
            },
          ],
        },
      ],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.equal(result.answer, "Johni has 18+ years of experience [1][2].");
    assert.equal(result.sources.length, 2);
    assert.equal(result.sources[1]?.label, "resume.pdf");
  });

  it("resolves missing annotation filename from file_search_call results", () => {
    const mockResponse = {
      output_text: "Based in Florianopolis.",
      output: [
        {
          id: "fs_1",
          type: "file_search_call",
          status: "completed",
          queries: ["location"],
          results: [
            {
              file_id: "file-loc",
              filename: "profile.md",
              score: 0.9,
              text: "Florianopolis",
            },
          ],
        },
        {
          id: "msg_1",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [
            {
              type: "output_text",
              text: "Based in Florianopolis.",
              annotations: [
                {
                  type: "file_citation",
                  file_id: "file-loc",
                  filename: "",
                  index: 22,
                },
              ],
            },
          ],
        },
      ],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.equal(result.answer, "Based in Florianopolis [1].");
    assert.equal(result.sources[0]?.filename, "profile.md");
    assert.equal(result.sources[0]?.label, "profile.md");
  });

  it("returns empty sources when the model abstains without citations", () => {
    const mockResponse = {
      output_text:
        "The knowledge base does not contain information about that topic.",
      output: [
        {
          id: "msg_1",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [
            {
              type: "output_text",
              text: "The knowledge base does not contain information about that topic.",
              annotations: [],
            },
          ],
        },
      ],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.equal(
      result.answer,
      "The knowledge base does not contain information about that topic.",
    );
    assert.deepEqual(result.sources, []);
  });

  it("falls back gracefully when response has no output items", () => {
    const mockResponse = {
      output_text: "",
      output: [],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.ok(result.answer.length > 0);
    assert.deepEqual(result.sources, []);
  });
});

describe("helpers", () => {
  it("formats source labels cleanly", () => {
    assert.equal(formatSourceLabel("folder/resume.pdf"), "resume.pdf");
    assert.equal(formatSourceLabel("   "), "Knowledge base");
  });

  it("detects expired or invalid previous_response_id API errors", () => {
    assert.equal(
      isInvalidPreviousResponseError({
        status: 400,
        message: "Previous response with id 'resp_123' not found.",
        param: "previous_response_id",
      }),
      true,
    );
    assert.equal(
      isInvalidPreviousResponseError({
        status: 429,
        message: "Rate limit exceeded",
      }),
      false,
    );
  });
});

describe("chat Netlify function handler", () => {
  const mockContext = {} as Context;

  it("handles CORS preflight OPTIONS requests", async () => {
    const res = await chatHandler(
      new Request("https://johni.dev/.netlify/functions/chat", {
        method: "OPTIONS",
      }),
      mockContext,
    );
    assert.equal(res.status, 204);
  });

  it("rejects non-POST methods with 405", async () => {
    const res = await chatHandler(
      new Request("https://johni.dev/.netlify/functions/chat", {
        method: "GET",
      }),
      mockContext,
    );
    assert.equal(res.status, 405);
  });

  it("rejects invalid JSON bodies with 400", async () => {
    const res = await chatHandler(
      new Request("https://johni.dev/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{bad-json",
      }),
      mockContext,
    );
    assert.equal(res.status, 400);
  });

  it("returns 503 when OpenAI environment variables are missing", async () => {
    const prevKey = process.env.OPENAI_API_KEY;
    const prevStore = process.env.OPENAI_VECTOR_STORE_ID;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENAI_VECTOR_STORE_ID;

    try {
      const res = await chatHandler(
        new Request("https://johni.dev/.netlify/functions/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: "What projects has he built?" }),
        }),
        mockContext,
      );
      assert.equal(res.status, 503);
      const data = (await res.json()) as { error?: string };
      assert.ok(data.error && data.error.length > 0);
    } finally {
      if (prevKey !== undefined) process.env.OPENAI_API_KEY = prevKey;
      if (prevStore !== undefined) process.env.OPENAI_VECTOR_STORE_ID = prevStore;
    }
  });
});
