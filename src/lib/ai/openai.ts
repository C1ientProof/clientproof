import OpenAI from "openai";
import { getOptionalEnv } from "@/lib/env";

export function createOpenAIClient() {
  const apiKey = getOptionalEnv(process.env, "OPENAI_API_KEY");

  if (!apiKey) {
    return null;
  }

  return new OpenAI({ apiKey });
}

export function getReportModel() {
  return getOptionalEnv(process.env, "OPENAI_REPORT_MODEL") ?? "gpt-4.1-mini";
}
