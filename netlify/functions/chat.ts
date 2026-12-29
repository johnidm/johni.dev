import type { Context } from "@netlify/functions";
import OpenAI from "openai";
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
  type ChatSuccessResponse,
} from "../lib/chat-rag.ts";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

let cachedClient: OpenAI | null = null;
let cachedApiKey: string | null = null;

function getOpenAIClient(apiKey: string): OpenAI {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new OpenAI({
      apiKey,
      timeout: 25_000,
      maxRetries: 1,
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

export default async (req: Request, context: Context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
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
  const { question, previousResponseId } = parsed.value;
  const client = getOpenAIClient(apiKey);
  const startedAt = Date.now();
  let linkedResponseId = previousResponseId;

  try {
    let response;
    try {
      response = await client.responses.create(
        buildResponsesParams({
          question,
          vectorStoreId,
          model,
          maxSearchResults,
          previousResponseId,
        }),
      );
    } catch (error) {
      if (previousResponseId && isInvalidPreviousResponseError(error)) {
        linkedResponseId = undefined;
        response = await client.responses.create(
          buildResponsesParams({
            question,
            vectorStoreId,
            model,
            maxSearchResults,
          }),
        );
      } else {
        throw error;
      }
    }

    const durationMs = Date.now() - startedAt;
    const { answer, sources } = extractAnswerAndSources(response);
    const payload: ChatSuccessResponse = {
      answer,
      sources,
      responseId: response.id,
      question,
    };

    context.waitUntil(
      saveChatLog(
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
    context.waitUntil(
      saveChatLog(
        buildErrorLog({
          question,
          previousResponseId: linkedResponseId,
          durationMs: Date.now() - startedAt,
          model,
          error,
        }),
      ),
    );

    if (error instanceof OpenAI.APIError) {
      console.error("OpenAI Responses API error:", {
        status: error.status,
        code: error.code,
        type: error.type,
      });

      if (error.status === 429) {
        return jsonResponse(
          {
            error:
              "The assistant is receiving too many requests right now. Please try again in a moment.",
          },
          429,
        );
      }
    } else {
      console.error("Unexpected chat handler error:", error);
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
