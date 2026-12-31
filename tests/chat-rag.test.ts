import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import type { Context } from "@netlify/functions";
import OpenAI from "openai";
import type {
  Response as OpenAIResponse,
  ResponseCreateParamsNonStreaming,
} from "openai/resources/responses/responses";
import chatHandler, {
  config as chatConfig,
  createChatHandler,
  type ChatOpenAIClient,
} from "../netlify/functions/chat.ts";
import type { ChatLogEntry } from "../netlify/lib/chat-log.ts";
import {
  buildResponsesParams,
  COMPACT_THRESHOLD,
  DEFAULT_MAX_SEARCH_RESULTS,
  DEFAULT_OPENAI_MODEL,
  DEFAULT_REASONING_EFFORT,
  DEFAULT_SEARCH_SCORE_THRESHOLD,
  extractAnswerAndSources,
  formatSourceLabel,
  isInvalidPreviousResponseError,
  MAX_OUTPUT_TOKENS,
  MAX_QUESTION_LENGTH,
  MAX_TOOL_CALLS,
  parseChatRequest,
  parseMaxSearchResults,
  parseReasoningEffort,
  parseSearchScoreThreshold,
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

  it("accepts a valid sessionId and rejects malformed ones", () => {
    const valid = parseChatRequest({
      question: "What is his stack?",
      sessionId: "550e8400-e29b-41d4-a716-446655440000",
    });
    assert.deepEqual(valid, {
      ok: true,
      value: {
        question: "What is his stack?",
        sessionId: "550e8400-e29b-41d4-a716-446655440000",
      },
    });

    const invalid = parseChatRequest({
      question: "What is his stack?",
      sessionId: "bad session id!",
    });
    assert.equal(invalid.ok, false);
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

describe("parseSearchScoreThreshold & parseReasoningEffort", () => {
  it("clamps score thresholds between 0 and 1 and falls back to default", () => {
    assert.equal(
      parseSearchScoreThreshold(undefined),
      DEFAULT_SEARCH_SCORE_THRESHOLD,
    );
    assert.equal(
      parseSearchScoreThreshold("not-a-number"),
      DEFAULT_SEARCH_SCORE_THRESHOLD,
    );
    assert.equal(parseSearchScoreThreshold("-0.5"), 0);
    assert.equal(parseSearchScoreThreshold("0.45"), 0.45);
    assert.equal(parseSearchScoreThreshold("1.8"), 1);
  });

  it("validates reasoning effort values and falls back to low", () => {
    assert.equal(parseReasoningEffort(undefined), DEFAULT_REASONING_EFFORT);
    assert.equal(parseReasoningEffort("INVALID"), DEFAULT_REASONING_EFFORT);
    assert.equal(parseReasoningEffort("NONE"), "none");
    assert.equal(parseReasoningEffort(" medium "), "medium");
  });
});

describe("buildResponsesParams", () => {
  it("configures Responses API with reasoning, compaction, ranking, and guardrails", () => {
    const params = buildResponsesParams({
      question: "What is Johni's stack?",
      vectorStoreId: "vs_test123",
      model: DEFAULT_OPENAI_MODEL,
      maxSearchResults: 6,
      scoreThreshold: 0.4,
      reasoningEffort: "low",
      previousResponseId: "resp_prev12345",
      safetyIdentifier: "session_12345678",
    });

    assert.equal(params.model, "gpt-6-luna");
    assert.equal(params.instructions, RAG_INSTRUCTIONS);
    assert.equal(params.input, "What is Johni's stack?");
    assert.equal(params.previous_response_id, "resp_prev12345");
    assert.equal(params.safety_identifier, "session_12345678");
    assert.deepEqual(params.reasoning, { effort: "low" });
    assert.deepEqual(params.tools, [
      {
        type: "file_search",
        vector_store_ids: ["vs_test123"],
        max_num_results: 6,
        ranking_options: {
          ranker: "auto",
          score_threshold: 0.4,
        },
      },
    ]);
    assert.deepEqual(params.tool_choice, { type: "file_search" });
    assert.equal(params.max_tool_calls, MAX_TOOL_CALLS);
    assert.deepEqual(params.include, ["file_search_call.results"]);
    assert.deepEqual(params.context_management, [
      {
        type: "compaction",
        compact_threshold: COMPACT_THRESHOLD,
      },
    ]);
    assert.equal("truncation" in params, false);
    assert.equal(params.max_output_tokens, MAX_OUTPUT_TOKENS);
  });

  it("omits previous_response_id on the first turn and omits reasoning for gpt-4 models", () => {
    const params = buildResponsesParams({
      question: "Hello",
      vectorStoreId: "vs_test123",
      model: "gpt-4.1-mini",
    });

    assert.equal("previous_response_id" in params, false);
    assert.equal("reasoning" in params, false);
    assert.equal("safety_identifier" in params, false);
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

  it("extracts refusal content parts explicitly instead of discarding them", () => {
    const mockResponse = {
      output_text: "",
      output: [
        {
          id: "msg_1",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [
            {
              type: "refusal",
              refusal: "I cannot assist with that request.",
            },
          ],
        },
      ],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.equal(result.answer, "I cannot assist with that request.");
    assert.equal(result.usedFallback, false);
    assert.deepEqual(result.sources, []);
  });

  it("falls back gracefully when response has no output items", () => {
    const mockResponse = {
      output_text: "",
      output: [],
    } as unknown as Pick<OpenAIResponse, "output" | "output_text">;

    const result = extractAnswerAndSources(mockResponse);
    assert.ok(result.answer.length > 0);
    assert.equal(result.usedFallback, true);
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

  it("exports Netlify config with custom path, POST method, and rate limiting", () => {
    assert.equal(chatConfig.path, "/api/chat");
    assert.equal(chatConfig.method, "POST");
    assert.deepEqual(chatConfig.rateLimit, {
      windowLimit: 20,
      windowSize: 60,
      aggregateBy: ["ip", "domain"],
      action: "rate_limit",
    });
  });

  it("rejects non-POST methods (including OPTIONS) with 405, Allow: POST, and no wildcard CORS", async () => {
    for (const method of ["GET", "OPTIONS"]) {
      const res = await chatHandler(
        new Request("https://johni.dev/api/chat", { method }),
        mockContext,
      );
      assert.equal(res.status, 405);
      assert.equal(res.headers.get("allow"), "POST");
      assert.equal(res.headers.get("access-control-allow-origin"), null);
      assert.equal(res.headers.get("access-control-allow-methods"), null);
      assert.equal(res.headers.get("access-control-allow-headers"), null);
      assert.equal(res.headers.get("cache-control"), "no-store");
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(
        res.headers.get("referrer-policy"),
        "strict-origin-when-cross-origin",
      );
    }
  });

  it("rejects invalid JSON bodies with 400", async () => {
    const res = await chatHandler(
      new Request("https://johni.dev/api/chat", {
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
        new Request("https://johni.dev/api/chat", {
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

describe("createChatHandler OpenAI orchestration", () => {
  async function withOpenAIEnv(fn: () => Promise<void>) {
    const prevKey = process.env.OPENAI_API_KEY;
    const prevStore = process.env.OPENAI_VECTOR_STORE_ID;
    const prevModel = process.env.OPENAI_MODEL;
    process.env.OPENAI_API_KEY = "sk-test-key";
    process.env.OPENAI_VECTOR_STORE_ID = "vs_test123";
    delete process.env.OPENAI_MODEL;

    try {
      await fn();
    } finally {
      if (prevKey !== undefined) process.env.OPENAI_API_KEY = prevKey;
      else delete process.env.OPENAI_API_KEY;
      if (prevStore !== undefined) process.env.OPENAI_VECTOR_STORE_ID = prevStore;
      else delete process.env.OPENAI_VECTOR_STORE_ID;
      if (prevModel !== undefined) process.env.OPENAI_MODEL = prevModel;
      else delete process.env.OPENAI_MODEL;
    }
  }

  function createWaitUntilContext() {
    const pending: Promise<unknown>[] = [];
    const context = {
      waitUntil(promise: Promise<unknown>) {
        pending.push(promise);
      },
    } as unknown as Context;
    return { context, flush: () => Promise.all(pending) };
  }

  it("returns 200 with citations, passes signal & safety_identifier, and logs via waitUntil", async () => {
    await withOpenAIEnv(async () => {
      const calls: Array<{
        body: ResponseCreateParamsNonStreaming;
        signal?: AbortSignal;
      }> = [];
      const logged: ChatLogEntry[] = [];
      const stubClient: ChatOpenAIClient = {
        responses: {
          async create(body, options) {
            calls.push({ body, signal: options?.signal });
            return {
              id: "resp_success12345",
              model: "gpt-6-luna",
              status: "completed",
              output_text: "Johni built antenna.show.",
              output: [
                {
                  id: "msg_1",
                  type: "message",
                  role: "assistant",
                  status: "completed",
                  content: [
                    {
                      type: "output_text",
                      text: "Johni built antenna.show.",
                      annotations: [
                        {
                          type: "file_citation",
                          file_id: "file-proj",
                          filename: "projects.md",
                          index: 24,
                        },
                      ],
                    },
                  ],
                },
              ],
              usage: {
                input_tokens: 200,
                output_tokens: 50,
                input_tokens_details: { cached_tokens: 80 },
                output_tokens_details: { reasoning_tokens: 12 },
              },
            } as unknown as OpenAIResponse;
          },
        },
      };

      const handler = createChatHandler({
        getClient: () => stubClient,
        saveLog: async (entry) => {
          logged.push(entry);
        },
      });
      const { context, flush } = createWaitUntilContext();

      const res = await handler(
        new Request("https://johni.dev/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: "What projects has he built?",
            sessionId: "sess_12345678",
          }),
        }),
        context,
      );
      await flush();

      assert.equal(res.status, 200);
      assert.equal(res.headers.get("access-control-allow-origin"), null);
      assert.equal(res.headers.get("cache-control"), "no-store");
      assert.equal(res.headers.get("x-content-type-options"), "nosniff");
      assert.equal(
        res.headers.get("referrer-policy"),
        "strict-origin-when-cross-origin",
      );
      assert.equal(
        res.headers.get("content-type"),
        "application/json; charset=utf-8",
      );
      assert.equal(calls.length, 1);
      assert.equal(calls[0]?.body.safety_identifier, "sess_12345678");
      assert.ok(calls[0]?.signal instanceof AbortSignal);

      const data = (await res.json()) as {
        answer: string;
        responseId: string;
        sources: Array<{ label: string }>;
      };
      assert.equal(data.answer, "Johni built antenna.show [1].");
      assert.equal(data.responseId, "resp_success12345");
      assert.equal(data.sources[0]?.label, "projects.md");
      assert.equal(logged.length, 1);
      assert.equal(logged[0]?.status, "ok");
      assert.equal(logged[0]?.cachedTokens, 80);
      assert.equal(logged[0]?.reasoningTokens, 12);
    });
  });

  it("retries without previous_response_id when OpenAI reports it invalid", async () => {
    await withOpenAIEnv(async () => {
      const seenPrevIds: Array<string | null | undefined> = [];
      const logged: ChatLogEntry[] = [];
      let attempt = 0;

      const stubClient: ChatOpenAIClient = {
        responses: {
          async create(body) {
            seenPrevIds.push(body.previous_response_id);
            attempt += 1;
            if (attempt === 1) {
              throw new OpenAI.BadRequestError(
                400,
                {
                  message: "Previous response with id 'resp_expired123' not found.",
                  param: "previous_response_id",
                },
                "Previous response with id 'resp_expired123' not found.",
                new Headers(),
              );
            }
            return {
              id: "resp_fresh12345",
              model: "gpt-6-luna",
              status: "completed",
              output_text: "Fresh answer.",
              output: [],
            } as unknown as OpenAIResponse;
          },
        },
      };

      const handler = createChatHandler({
        getClient: () => stubClient,
        saveLog: async (entry) => {
          logged.push(entry);
        },
      });
      const { context, flush } = createWaitUntilContext();

      const res = await handler(
        new Request("https://johni.dev/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: "Tell me more",
            previousResponseId: "resp_expired123",
          }),
        }),
        context,
      );
      await flush();

      assert.equal(res.status, 200);
      assert.deepEqual(seenPrevIds, ["resp_expired123", undefined]);
      assert.equal(logged[0]?.previousResponseId, null);
    });
  });

  it("returns 502 and logs error when OpenAI returns response.status === 'failed'", async () => {
    await withOpenAIEnv(async () => {
      const consoleError = mock.method(console, "error", () => {});
      const logged: ChatLogEntry[] = [];
      try {
        const handler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                return {
                  id: "resp_failed12345",
                  model: "gpt-6-luna",
                  status: "failed",
                  error: { code: "server_error", message: "Upstream failure" },
                  output_text: "",
                  output: [],
                } as unknown as OpenAIResponse;
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });
        const { context, flush } = createWaitUntilContext();

        const res = await handler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Hello" }),
          }),
          context,
        );
        await flush();

        assert.equal(res.status, 502);
        assert.equal(logged[0]?.status, "error");
        assert.equal(logged[0]?.errorCode, "server_error");
      } finally {
        consoleError.mock.restore();
      }
    });
  });

  it("does not advance responseId on incomplete partial responses and fails empty incomplete ones", async () => {
    await withOpenAIEnv(async () => {
      const consoleWarn = mock.method(console, "warn", () => {});
      const consoleError = mock.method(console, "error", () => {});
      const logged: ChatLogEntry[] = [];
      try {
        const partialHandler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                return {
                  id: "resp_partial123",
                  model: "gpt-6-luna",
                  status: "incomplete",
                  incomplete_details: { reason: "max_output_tokens" },
                  output_text: "Partial answer...",
                  output: [],
                } as unknown as OpenAIResponse;
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });
        const { context, flush } = createWaitUntilContext();

        const partialRes = await partialHandler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Summarize everything" }),
          }),
          context,
        );
        await flush();

        assert.equal(partialRes.status, 200);
        const partialData = (await partialRes.json()) as {
          answer: string;
          responseId: string;
        };
        assert.equal(partialData.answer, "Partial answer...");
        assert.equal(partialData.responseId, "");

        const emptyHandler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                return {
                  id: "resp_empty123",
                  model: "gpt-6-luna",
                  status: "incomplete",
                  incomplete_details: { reason: "max_output_tokens" },
                  output_text: "",
                  output: [],
                } as unknown as OpenAIResponse;
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });

        const emptyRes = await emptyHandler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Summarize everything" }),
          }),
          context,
        );
        await flush();

        assert.equal(emptyRes.status, 502);
        assert.equal(logged[1]?.errorCode, "incomplete_max_output_tokens");
      } finally {
        consoleWarn.mock.restore();
        consoleError.mock.restore();
      }
    });
  });

  it("maps 429 RateLimitError to 429, timeouts to 504, and client aborts to 499", async () => {
    await withOpenAIEnv(async () => {
      const consoleError = mock.method(console, "error", () => {});
      const logged: ChatLogEntry[] = [];
      try {
        const { context, flush } = createWaitUntilContext();

        const rateLimitHandler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                throw new OpenAI.RateLimitError(
                  429,
                  { code: "rate_limit_exceeded" },
                  "Too many requests",
                  new Headers({ "x-request-id": "req_429_test" }),
                );
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });

        const rateRes = await rateLimitHandler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Hi" }),
          }),
          context,
        );
        assert.equal(rateRes.status, 429);

        const timeoutHandler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                throw new OpenAI.APIConnectionTimeoutError();
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });

        const timeoutRes = await timeoutHandler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Hi" }),
          }),
          context,
        );
        assert.equal(timeoutRes.status, 504);

        const clientController = new AbortController();
        const abortHandler = createChatHandler({
          getClient: () => ({
            responses: {
              async create() {
                clientController.abort();
                throw new OpenAI.APIUserAbortError();
              },
            },
          }),
          saveLog: async (entry) => {
            logged.push(entry);
          },
        });

        const abortRes = await abortHandler(
          new Request("https://johni.dev/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: "Hi" }),
            signal: clientController.signal,
          }),
          context,
        );
        await flush();

        assert.equal(abortRes.status, 499);
        assert.equal(logged.length, 2);
        assert.equal(logged[0]?.errorStatus, 429);
        assert.equal(logged[1]?.errorCode, "timeout");
      } finally {
        consoleError.mock.restore();
      }
    });
  });
});
