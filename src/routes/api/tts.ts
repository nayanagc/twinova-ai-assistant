import { createFileRoute } from "@tanstack/react-router";
import { checkApiRateLimit } from "@/lib/api-rate-limit.server";
import { handleGnaniTts } from "@/lib/gnani-tts.server";

/** Text-to-speech proxy. Gnani credentials remain on the server. */
export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!checkApiRateLimit(request, "tts", 20)) {
          return Response.json({ error: "Too many voice requests. Try again shortly." }, { status: 429 });
        }
        return handleGnaniTts(request);
      },
    },
  },
});
