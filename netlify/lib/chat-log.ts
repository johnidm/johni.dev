import { getDatabase } from "@netlify/database";
import OpenAI from "openai";
import type { Response as OpenAIResponse } from "openai/resources/responses/responses";
import type { ChatSource } from "./chat-rag.ts";

export const CHAT_LOG_RETENTION_DAYS = 90;

export type ChatLogEntry = {
  status: "ok" | "error";
  question: string;
  answer: string | null;
  responseId: string | null;
  previousResponseId: string | null;
  model: string;
  durationMs: number;
  inputTokens: number | null;
  outputTokens: number | null;
  sources: ChatSource[];
  topScore: number | null;
  errorStatus: number | null;
  errorCode: string | null;
};

type ChatLogContext = {
  question: string;
  previousResponseId?: string;
  durationMs: number;
};

type Sql = ReturnType<typeof getDatabase>["sql"];

let cachedSql: Sql | null = null;

// getDatabase() opens a new connection pool per call, so reuse one per instance.
function getSql(): Sql {
  if (!cachedSql) {
    const { pool, sql } = getDatabase();
    // An idle connection dropped by the server would otherwise crash the process.
    (pool as NodeJS.EventEmitter).on("error", (error) =>
      logDatabaseError("Chat log connection error:", error),
    );
    cachedSql = sql;
  }
  return cachedSql;
}

// Query errors can embed parameter values, so never log their message:
// it could contain the visitor's question.
function logDatabaseError(label: string, error: unknown): void {
  const { name, code, cause } = (error ?? {}) as {
    name?: string;
    code?: string;
    cause?: { code?: string };
  };
  console.error(label, { name, code: code ?? cause?.code });
}

function findTopScore(output: OpenAIResponse["output"]): number | null {
  const scores = (output ?? [])
    .flatMap((item) =>
      item.type === "file_search_call" ? (item.results ?? []) : [],
    )
    .map((result) => result.score)
    .filter((score): score is number => typeof score === "number");
  return scores.length > 0 ? Math.max(...scores) : null;
}

function getErrorCode(error: unknown): string {
  if (error instanceof OpenAI.APIConnectionTimeoutError) return "timeout";
  if (error instanceof OpenAI.APIConnectionError) return "connection_error";
  if (error instanceof OpenAI.APIError) {
    return error.code ?? error.type ?? "api_error";
  }
  return "unexpected_error";
}

export function buildSuccessLog(
  options: ChatLogContext & {
    response: Pick<OpenAIResponse, "id" | "model" | "output" | "usage">;
    answer: string;
    sources: ChatSource[];
  },
): ChatLogEntry {
  const { response } = options;
  return {
    status: "ok",
    question: options.question,
    answer: options.answer,
    responseId: response.id,
    previousResponseId: options.previousResponseId ?? null,
    model: response.model,
    durationMs: options.durationMs,
    inputTokens: response.usage?.input_tokens ?? null,
    outputTokens: response.usage?.output_tokens ?? null,
    sources: options.sources,
    topScore: findTopScore(response.output),
    errorStatus: null,
    errorCode: null,
  };
}

export function buildErrorLog(
  options: ChatLogContext & { model: string; error: unknown },
): ChatLogEntry {
  const { error } = options;
  return {
    status: "error",
    question: options.question,
    answer: null,
    responseId: null,
    previousResponseId: options.previousResponseId ?? null,
    model: options.model,
    durationMs: options.durationMs,
    inputTokens: null,
    outputTokens: null,
    sources: [],
    topScore: null,
    errorStatus:
      error instanceof OpenAI.APIError ? (error.status ?? null) : null,
    errorCode: getErrorCode(error),
  };
}

/** Saves one chat turn. Never rejects: logging must not affect the chat. */
export async function saveChatLog(
  entry: ChatLogEntry,
  resolveSql: () => Sql = getSql,
): Promise<void> {
  try {
    const sql = resolveSql();
    await sql`
      INSERT INTO chat_logs (
        status, question, answer, response_id, previous_response_id, model,
        duration_ms, input_tokens, output_tokens, sources, source_count,
        top_score, error_status, error_code
      ) VALUES (
        ${entry.status}, ${entry.question}, ${entry.answer},
        ${entry.responseId}, ${entry.previousResponseId}, ${entry.model},
        ${entry.durationMs}, ${entry.inputTokens}, ${entry.outputTokens},
        ${JSON.stringify(entry.sources)}::jsonb, ${entry.sources.length},
        ${entry.topScore}, ${entry.errorStatus}, ${entry.errorCode}
      )
    `;
  } catch (error) {
    logDatabaseError("Failed to save chat log:", error);
  }
}

export async function deleteExpiredChatLogs(): Promise<void> {
  const sql = getSql();
  await sql`
    DELETE FROM chat_logs
    WHERE created_at < now() - ${CHAT_LOG_RETENTION_DAYS}::int * interval '1 day'
  `;
}
