import { createFileRoute } from "@tanstack/react-router";
import { checkApiRateLimit } from "@/lib/api-rate-limit.server";
import { handleGnaniTts } from "@/lib/gnani-tts.server";

/** Gnani voice-test endpoint; uses the same verified TTS configuration as chat playback. */
export const Route = createFileRoute("/api/gnani-tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!checkApiRateLimit(request, "gnani-tts", 20)) {
          return Response.json({ error: "Too many voice requests. Try again shortly." }, { status: 429 });
        }
        return handleGnaniTts(request);
      },
    },
  },
});
