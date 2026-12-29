import type { Config } from "@netlify/functions";
import { deleteExpiredChatLogs } from "../lib/chat-log.ts";

export default async () => {
  await deleteExpiredChatLogs();
};

export const config: Config = {
  schedule: "@weekly",
};
