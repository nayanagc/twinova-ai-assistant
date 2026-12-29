/** Server-only Gnani Vachana TTS integration. Never expose the API key to the browser. */
export async function handleGnaniTts(request: Request): Promise<Response> {
  const apiKey = process.env.GNANI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Voice service is not configured. Add GNANI_API_KEY to your server environment." },
      { status: 500 },
    );
  }

  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    text = String(body.text ?? "").trim();
  } catch {
    return Response.json({ error: "Invalid JSON request." }, { status: 400 });
  }

  if (!text) return Response.json({ error: "Enter text to synthesize." }, { status: 400 });
  if (text.length > 2048) {
    return Response.json({ error: "Text is too long. Gnani accepts up to 2,048 characters." }, { status: 413 });
  }

  const model = process.env.GNANI_TTS_MODEL || "timbre-v3.0";
  const voice = process.env.GNANI_TTS_VOICE || "Shivani";
  const language = process.env.GNANI_TTS_LANGUAGE || "en-IN";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const upstream = await fetch("https://api.vachana.ai/api/v1/tts/inference", {
      method: "POST",
      headers: {
        "X-API-Key-ID": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model,
        voice,
        language,
        audio_config: {
          container: "mp3",
          bitrate: "128k",
          sample_rate: 24000,
        },
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      const detail = (await upstream.text().catch(() => "")).slice(0, 500);
      console.error("[twinova/gnani] TTS rejected", {
        status: upstream.status,
        model,
        voice,
        language,
        detail,
      });
      return Response.json(
        {
          error: `Gnani TTS returned ${upstream.status}. Check that this API key has Text-to-Speech access and that the selected model, voice and language are allowed.`,
          detail,
        },
        { status: 502 },
      );
    }

    const contentType = upstream.headers.get("content-type") || "audio/mpeg";
    return new Response(upstream.body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const timedOut = controller.signal.aborted;
    console.error("[twinova/gnani] TTS network error", {
      error: error instanceof Error ? error.message : String(error),
      timedOut,
    });
    return Response.json(
      { error: timedOut ? "Gnani voice generation timed out. Try a shorter sample." : "Could not connect to Gnani. Check your internet connection and try again." },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
