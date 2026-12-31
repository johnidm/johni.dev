import type { Config, Context } from "@netlify/functions";
import OpenAI from "openai";
import type {
  Response as OpenAIResponse,
  ResponseCreateParamsNonStreaming,
} from "openai/resources/responses/responses";
import {
  buildErrorLog,
  buildSuccessLog,
  saveChatLog,
} from "../lib/chat-log.ts";
import {
  buildResponsesParams,
  DEFAULT_OPENAI_MODEL,
  extractAnswerAndSources,
  isInvalidPreviousResponseError,
  parseChatRequest,
  parseMaxSearchResults,
  parseReasoningEffort,
  parseSearchScoreThreshold,
  type ChatSuccessResponse,
} from "../lib/chat-rag.ts";

const PER_ATTEMPT_TIMEOUT_MS = 12_000;
const DEFAULT_INVOCATION_TIMEOUT_MS = 22_000;

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

type ResponsesCreateResult = OpenAIResponse & { _request_id?: string | null };

export type ChatOpenAIClient = {
  responses: {
    create(
      body: ResponseCreateParamsNonStreaming,
      options?: { signal?: AbortSignal },
    ): Promise<ResponsesCreateResult>;
  };
};

export type ChatHandlerDeps = {
  getClient?: (apiKey: string) => ChatOpenAIClient;
  saveLog?: typeof saveChatLog;
  invocationTimeoutMs?: number;
};

class OpenAIResponseStatusError extends Error {
  readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "OpenAIResponseStatusError";
    this.code = code;
  }
}

let cachedClient: OpenAI | null = null;
let cachedApiKey: string | null = null;

function getOpenAIClient(apiKey: string): ChatOpenAIClient {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new OpenAI({
      apiKey,
      timeout: PER_ATTEMPT_TIMEOUT_MS,
      maxRetries: 1,
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: extraHeaders ? { ...headers, ...extraHeaders } : headers,
  });
}

export function createChatHandler(deps: ChatHandlerDeps = {}) {
  const resolveClient = deps.getClient ?? getOpenAIClient;
  const persistLog = deps.saveLog ?? saveChatLog;
  const invocationTimeoutMs =
    deps.invocationTimeoutMs ?? DEFAULT_INVOCATION_TIMEOUT_MS;

  return async (req: Request, context: Context): Promise<Response> => {
    if (req.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405, {
        Allow: "POST",
      });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    const parsed = parseChatRequest(rawBody);
    if (!parsed.ok) {
      return jsonResponse({ error: parsed.error }, 400);
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID?.trim();
    if (!apiKey || !vectorStoreId) {
      console.error(
        "Chat function misconfigured: missing OPENAI_API_KEY or OPENAI_VECTOR_STORE_ID.",
      );
      return jsonResponse(
        { error: "Chat assistant is temporarily unavailable." },
        503,
      );
    }

    const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
    const maxSearchResults = parseMaxSearchResults(
      process.env.OPENAI_MAX_SEARCH_RESULTS,
    );
    const scoreThreshold = parseSearchScoreThreshold(
      process.env.OPENAI_SEARCH_SCORE_THRESHOLD,
    );
    const reasoningEffort = parseReasoningEffort(
      process.env.OPENAI_REASONING_EFFORT,
    );
    const { question, previousResponseId, sessionId } = parsed.value;
    const client = resolveClient(apiKey);
    const startedAt = Date.now();
    let linkedResponseId = previousResponseId;

    const timeoutSignal = AbortSignal.timeout(invocationTimeoutMs);
    const signal = AbortSignal.any([req.signal, timeoutSignal]);

    try {
      let response: ResponsesCreateResult;
      try {
        response = await client.responses.create(
          buildResponsesParams({
            question,
            vectorStoreId,
            model,
            maxSearchResults,
            scoreThreshold,
            reasoningEffort,
            previousResponseId,
            safetyIdentifier: sessionId,
          }),
          { signal },
        );
      } catch (error) {
        if (
          !signal.aborted &&
          previousResponseId &&
          isInvalidPreviousResponseError(error)
        ) {
          linkedResponseId = undefined;
          response = await client.responses.create(
            buildResponsesParams({
              question,
              vectorStoreId,
              model,
              maxSearchResults,
              scoreThreshold,
              reasoningEffort,
              safetyIdentifier: sessionId,
            }),
            { signal },
          );
        } else {
          throw error;
        }
      }

      if (response.status === "failed" || response.status === "cancelled") {
        const code = response.error?.code ?? `response_${response.status}`;
        const message =
          response.error?.message ?? `OpenAI response ${response.status}`;
        throw new OpenAIResponseStatusError(message, code);
      }

      const durationMs = Date.now() - startedAt;
      const { answer, sources, usedFallback } =
        extractAnswerAndSources(response);
      const isIncomplete = response.status === "incomplete";

      if (isIncomplete) {
        const reason = response.incomplete_details?.reason ?? "unknown";
        console.warn("OpenAI response incomplete:", {
          reason,
          responseId: response.id,
          requestID: response._request_id ?? null,
        });
        if (usedFallback) {
          throw new OpenAIResponseStatusError(
            `OpenAI response incomplete (${reason}) without visible output`,
            `incomplete_${reason}`,
          );
        }
      }

      const payload: ChatSuccessResponse = {
        answer,
        sources,
        responseId: isIncomplete ? "" : response.id,
        question,
      };

      context.waitUntil(
        persistLog(
          buildSuccessLog({
            question,
            previousResponseId: linkedResponseId,
            durationMs,
            response,
            answer,
            sources,
          }),
        ),
      );

      return jsonResponse(payload, 200);
    } catch (error) {
      if (error instanceof OpenAI.APIUserAbortError && req.signal.aborted) {
        return new Response(null, { status: 499, headers });
      }

      const effectiveError =
        error instanceof OpenAI.APIUserAbortError && timeoutSignal.aborted
          ? new OpenAI.APIConnectionTimeoutError({
              message: "Chat request exceeded invocation timeout.",
            })
          : error;

      context.waitUntil(
        persistLog(
          buildErrorLog({
            question,
            previousResponseId: linkedResponseId,
            durationMs: Date.now() - startedAt,
            model,
            error: effectiveError,
          }),
        ),
      );

      if (effectiveError instanceof OpenAI.APIConnectionTimeoutError) {
        console.error("OpenAI Responses API timeout:", effectiveError.message);
        return jsonResponse(
          {
            error:
              "The assistant took too long to respond. Please try again in a moment.",
          },
          504,
        );
      }

      if (effectiveError instanceof OpenAI.APIConnectionError) {
        console.error(
          "OpenAI Responses API connection error:",
          effectiveError.message,
        );
      } else if (effectiveError instanceof OpenAI.APIError) {
        console.error("OpenAI Responses API error:", {
          status: effectiveError.status,
          code: effectiveError.code,
          type: effectiveError.type,
          requestID: effectiveError.requestID,
        });

        if (effectiveError.status === 429) {
          return jsonResponse(
            {
              error:
                "The assistant is receiving too many requests right now. Please try again in a moment.",
            },
            429,
          );
        }
      } else {
        console.error("Unexpected chat handler error:", effectiveError);
      }

      return jsonResponse(
        {
          error:
            "Unable to generate a response right now. Please try again shortly.",
        },
        502,
      );
    }
  };
}

export default createChatHandler();

export const config: Config = {
  path: "/api/chat",
  method: "POST",
  rateLimit: {
    windowLimit: 20,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
    action: "rate_limit",
  },
};
