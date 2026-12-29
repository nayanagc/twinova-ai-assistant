import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createAiProvider, getAiApiKey, DEFAULT_CHAT_MODEL, logAi } from "@/lib/ai-provider.server";
import { checkApiRateLimit } from "@/lib/api-rate-limit.server";

type LocalChatContext = {
  profile?: { display_name?: string; ai_personality?: string } | null;
  tasks?: Array<{ title?: string; description?: string; priority?: string; status?: string; deadline?: string; completed_at?: string }>;
  events?: Array<{ title?: string; category?: string; start_time?: string; end_time?: string; description?: string }>;
  moods?: Array<{ mood?: string; note?: string; logged_at?: string }>;
  recentMessages?: Array<{ role?: string; content?: string; created_at?: string }>;
};
type ChatBody = { messages?: UIMessage[]; context?: LocalChatContext };

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!checkApiRateLimit(request, "chat", 25)) {
          return new Response("Too many AI requests. Please wait a minute and try again.", { status: 429 });
        }

        let apiKey: string;
        try {
          apiKey = getAiApiKey();
        } catch {
          return new Response(
            "AI is not configured. Add GEMINI_API_KEY or OPENAI_API_KEY to your Vercel server environment variables.",
            { status: 500 },
          );
        }

        let body: ChatBody;
        try {
          const raw = await request.text();
          if (raw.length > 200_000) return new Response("Request is too large.", { status: 413 });
          body = JSON.parse(raw) as ChatBody;
        } catch {
          return new Response("Invalid JSON request.", { status: 400 });
        }
        if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 60) {
          return new Response("A valid conversation is required.", { status: 400 });
        }

        const context = body.context ?? {};
        const now = new Date();
        const displayName = String(context.profile?.display_name ?? "there").slice(0, 100);
        const personality = String(context.profile?.ai_personality ?? "friendly").slice(0, 40);
        const tasks = (context.tasks ?? []).slice(0, 100);
        const events = (context.events ?? []).slice(0, 100);
        const moods = (context.moods ?? []).slice(0, 30);
        const recentMessages = (context.recentMessages ?? []).slice(0, 20);

        const contextBlock = `
CURRENT DATE/TIME: ${now.toISOString()}
USER NAME: ${displayName}
AI PERSONALITY: ${personality}

TASKS:
${tasks.map((task) => `- [${task.status ?? "todo"}] [${task.priority ?? "medium"}] ${task.title ?? "Untitled"}${task.deadline ? ` (due ${task.deadline})` : ""}${task.description ? ` — ${task.description}` : ""}`).join("\n") || "(none)"}

UPCOMING EVENTS:
${events.map((event) => `- ${event.start_time ?? ""} → ${event.end_time ?? ""} [${event.category ?? "personal"}] ${event.title ?? "Untitled"}`).join("\n") || "(none)"}

RECENT MOOD LOGS:
${moods.map((mood) => `- ${mood.logged_at ?? ""}: ${mood.mood ?? "unknown"}${mood.note ? ` — ${mood.note}` : ""}`).join("\n") || "(none)"}

RECENT CHAT MEMORY:
${recentMessages.map((message) => `- [${message.role ?? ""}] ${String(message.content ?? "").slice(0, 240)}`).join("\n") || "(none)"}
`.trim();

        const system = `You are Twinova AI, ${displayName}'s personal productivity assistant.

Be warm, clear, practical and concise. The user's tasks, calendar, mood logs and recent conversation summaries are supplied below from their local browser workspace. Use only the context supplied; never claim to have changed or created a task, event, reminder or mood entry. You cannot directly write to the user's browser database from this server endpoint. When the user asks you to make a change, clearly describe the suggested change and direct them to the relevant Twinova page to apply it. Never claim an action was completed unless the app confirms it.

Personality: ${personality}. Prefer 1–3 sentences unless the user asks for detail. End with one useful next step when helpful.

${contextBlock}`;

        try {
          const ai = createAiProvider(apiKey);
          const startedAt = Date.now();
          const result = streamText({
            model: ai(DEFAULT_CHAT_MODEL),
            system,
            messages: await convertToModelMessages(body.messages),
            temperature: 0.35,
            maxOutputTokens: 180,
            maxRetries: 0,
            onFinish: () => {
              logAi("chat", "response completed", { model: DEFAULT_CHAT_MODEL, durationMs: Date.now() - startedAt });
            },
            onError: ({ error }) => {
              logAi("chat", "streamText failed", {
                model: DEFAULT_CHAT_MODEL,
                error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
              });
            },
          });

          return result.toUIMessageStreamResponse({
            originalMessages: body.messages,
            onError: (error) => {
              const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
              logAi("chat", "stream error forwarded to client", { message });
              return message;
            },
          });
        } catch (error) {
          logAi("chat", "AI request setup failed", { error: error instanceof Error ? error.message : String(error) });
          return new Response("Unable to start the AI response. Check your API key and model settings.", { status: 502 });
        }
      },
    },
  },
});
