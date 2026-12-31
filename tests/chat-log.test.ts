import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import OpenAI from "openai";
import {
  buildErrorLog,
  buildSuccessLog,
  saveChatLog,
} from "../netlify/lib/chat-log.ts";

type SuccessResponse = Parameters<typeof buildSuccessLog>[0]["response"];

const source = {
  id: 1,
  fileId: "file-proj",
  filename: "projects.md",
  label: "projects.md",
};

describe("buildSuccessLog", () => {
  it("captures the answer, usage and best search score", () => {
    const entry = buildSuccessLog({
      question: "What has he built?",
      previousResponseId: "resp_previous",
      durationMs: 1200,
      answer: "antenna.show [1]",
      sources: [source],
      response: {
        id: "resp_current",
        model: "test-model",
        usage: {
          input_tokens: 300,
          output_tokens: 40,
          input_tokens_details: { cached_tokens: 120 },
          output_tokens_details: { reasoning_tokens: 18 },
        },
        output: [
          { type: "file_search_call", results: [{ score: 0.4 }, { score: 0.9 }] },
        ],
      } as unknown as SuccessResponse,
    });

    assert.deepEqual(entry, {
      status: "ok",
      question: "What has he built?",
      answer: "antenna.show [1]",
      responseId: "resp_current",
      previousResponseId: "resp_previous",
      model: "test-model",
      durationMs: 1200,
      inputTokens: 300,
      outputTokens: 40,
      cachedTokens: 120,
      reasoningTokens: 18,
      sources: [source],
      topScore: 0.9,
      errorStatus: null,
      errorCode: null,
    });
  });

  it("uses null when usage, scores and previous response are missing", () => {
    const entry = buildSuccessLog({
      question: "Hello",
      durationMs: 10,
      answer: "Hi",
      sources: [],
      response: {
        id: "resp_current",
        model: "test-model",
        output: [{ type: "file_search_call", results: null }],
      } as unknown as SuccessResponse,
    });

    assert.equal(entry.inputTokens, null);
    assert.equal(entry.outputTokens, null);
    assert.equal(entry.cachedTokens, null);
    assert.equal(entry.reasoningTokens, null);
    assert.equal(entry.topScore, null);
    assert.equal(entry.previousResponseId, null);
  });
});

describe("buildErrorLog", () => {
  const base = { question: "Hello", durationMs: 10, model: "test-model" };

  it("captures API status and code", () => {
    const error = new OpenAI.APIError(
      429,
      { code: "rate_limit_exceeded" },
      "Rate limit",
      new Headers(),
    );
    const entry = buildErrorLog({ ...base, error });
    assert.equal(entry.status, "error");
    assert.equal(entry.answer, null);
    assert.equal(entry.errorStatus, 429);
    assert.equal(entry.errorCode, "rate_limit_exceeded");
  });

  it("identifies aborts, timeouts, connection failures and unexpected errors", () => {
    const codeFor = (error: unknown) => buildErrorLog({ ...base, error }).errorCode;
    assert.equal(codeFor(new OpenAI.APIUserAbortError()), "aborted");
    assert.equal(codeFor(new OpenAI.APIConnectionTimeoutError()), "timeout");
    assert.equal(
      codeFor(new OpenAI.APIConnectionError({ message: "offline" })),
      "connection_error",
    );
    assert.equal(codeFor(new Error("boom")), "unexpected_error");
  });
});

describe("saveChatLog", () => {
  it("does not throw or log visitor text when the database fails", async () => {
    const consoleError = mock.method(console, "error", () => {});
    try {
      const entry = buildErrorLog({
        question: "private question",
        durationMs: 10,
        model: "test-model",
        error: new Error("boom"),
      });
      await saveChatLog(entry, () => {
        throw new Error("insert failed for: private question");
      });

      assert.equal(consoleError.mock.callCount(), 1);
      const logged = JSON.stringify(consoleError.mock.calls[0]?.arguments);
      assert.equal(logged.includes("private question"), false);
    } finally {
      consoleError.mock.restore();
    }
  });
});
