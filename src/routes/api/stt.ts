import { createFileRoute } from "@tanstack/react-router";
import { checkApiRateLimit } from "@/lib/api-rate-limit.server";
import { getOpenAiSpeechKey, DEFAULT_STT_MODEL, logAi } from "@/lib/ai-provider.server";

/** Speech-to-text is proxied through Vercel so the OpenAI key stays server-side. */
export const Route = createFileRoute("/api/stt")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!checkApiRateLimit(request, "stt", 8)) return new Response("Too many transcription requests. Try again shortly.", { status: 429 });
        let apiKey: string;
        try { apiKey = getOpenAiSpeechKey(); }
        catch (error) { return new Response(error instanceof Error ? error.message : "OPENAI_API_KEY is missing.", { status: 500 }); }

        const form = await request.formData();
        const file = form.get("file");
        if (!(file instanceof Blob)) return new Response("Missing audio file.", { status: 400 });
        if (file.size > 20 * 1024 * 1024) return new Response("Audio file is too large (maximum 20 MB).", { status: 413 });

        const upstreamForm = new FormData();
        upstreamForm.append("file", file, "recording.webm");
        upstreamForm.append("model", DEFAULT_STT_MODEL);
        try {
          const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}` },
            body: upstreamForm,
          });
          if (!response.ok) {
            const detail = await response.text().catch(() => "");
            logAi("openai", "STT request failed", { status: response.status, detail: detail.slice(0, 400) });
            return new Response("Speech-to-text failed. Check OPENAI_API_KEY, quota and model access.", { status: 502 });
          }
          const data = await response.json() as { text?: string };
          return Response.json({ text: data.text ?? "" });
        } catch (error) {
          logAi("network", "STT request failed", { error: error instanceof Error ? error.message : String(error) });
          return new Response("Unable to reach the speech-to-text service.", { status: 502 });
        }
      },
    },
  },
});
