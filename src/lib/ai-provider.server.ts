import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/** Provider configuration is server-only. Never expose these keys through VITE_ variables. */
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";

const geminiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const openAiKey = () => process.env.OPENAI_API_KEY;
const hasGemini = () => Boolean(geminiKey());
const hasOpenAi = () => Boolean(openAiKey());

export const DEFAULT_CHAT_MODEL = hasGemini()
  ? process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite"
  : process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini";

export class MissingAiKeyError extends Error {
  constructor() {
    super("No AI key configured. Add GEMINI_API_KEY or OPENAI_API_KEY to your server environment.");
    this.name = "MissingAiKeyError";
  }
}

export function getAiApiKey(): string {
  const key = geminiKey() || openAiKey();
  if (!key) throw new MissingAiKeyError();
  return key;
}

export function createAiProvider(apiKey: string) {
  if (hasGemini()) {
    return createOpenAICompatible({
      name: "gemini",
      baseURL: GEMINI_BASE_URL,
      headers: { Authorization: `Bearer ${apiKey}` },
      includeUsage: true,
      supportsStructuredOutputs: true,
    });
  }
  if (hasOpenAi()) {
    return createOpenAICompatible({
      name: "openai",
      baseURL: "https://api.openai.com/v1",
      headers: { Authorization: `Bearer ${apiKey}` },
      includeUsage: true,
      supportsStructuredOutputs: true,
    });
  }
  throw new MissingAiKeyError();
}

export function logAi(
  scope: "openai" | "gemini" | "network" | "chat" | "gnani",
  message: string,
  meta?: Record<string, unknown>,
) {
  console.log(JSON.stringify({ at: new Date().toISOString(), scope, message, ...(meta ?? {}) }));
}

/** Speech-to-text currently uses OpenAI's transcription endpoint. */
export function getOpenAiSpeechKey(): string {
  const key = openAiKey();
  if (!key) throw new Error("Add OPENAI_API_KEY to use speech-to-text.");
  return key;
}

export const DEFAULT_STT_MODEL = process.env.OPENAI_STT_MODEL || "gpt-4o-mini-transcribe";
