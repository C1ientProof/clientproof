import OpenAI from "openai";
import { getOptionalEnv } from "@/lib/env";

let openai: OpenAI | undefined;

export function getOpenAIClient() {
  const apiKey = getOptionalEnv(process.env, "OPENAI_API_KEY");

  if (!apiKey) {
    return null;
  }

  openai ??= new OpenAI({ apiKey });
  return openai;
}

export function getOpenAIReportModel() {
  return getOptionalEnv(process.env, "OPENAI_REPORT_MODEL") ?? "gpt-5.2";
}
