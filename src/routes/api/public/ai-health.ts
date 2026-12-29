import { createFileRoute } from "@tanstack/react-router";
import { checkApiRateLimit } from "@/lib/api-rate-limit.server";

/** Public diagnostics. Reports presence only; never returns secret values. */
export const Route = createFileRoute("/api/public/ai-health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!checkApiRateLimit(request, "ai-health", 5)) return new Response("Too many health checks.", { status: 429 });
        const present = (name: string) => Boolean(process.env[name]);
        const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
        const model = process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite";
        const env = {
          GEMINI_API_KEY: Boolean(geminiKey),
          OPENAI_API_KEY: present("OPENAI_API_KEY"),
          OPENAI_STT_MODEL: process.env.OPENAI_STT_MODEL ?? "(default) gpt-4o-mini-transcribe",
          GNANI_API_KEY: present("GNANI_API_KEY"),
        };
        let ai: Record<string, unknown> = { attempted: false };
        if (geminiKey) {
          try {
            const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
              method: "POST",
              headers: { Authorization: `Bearer ${geminiKey}`, "content-type": "application/json" },
              body: JSON.stringify({ model, messages: [{ role: "user", content: "ping" }] }),
            });
            const body = await response.text();
            ai = { attempted: true, provider: "gemini", model, status: response.status, ok: response.ok, ...(response.ok ? {} : { detail: body.slice(0, 300) }) };
          } catch (error) {
            ai = { attempted: true, provider: "gemini", model, networkError: error instanceof Error ? error.message : String(error) };
          }
        } else if (process.env.OPENAI_API_KEY) {
          ai = { attempted: false, provider: "openai", note: "OPENAI_API_KEY is configured; live check omitted." };
        }
        return Response.json({ at: new Date().toISOString(), env, ai, storage: "IndexedDB (browser-local)" }, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});
