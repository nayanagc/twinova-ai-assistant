import { createFileRoute, Link } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";
import { CircleHelp, Database, KeyRound, Mic, MessageSquareText } from "lucide-react";

export const Route = createFileRoute("/help")({ component: HelpPage });

const topics = [
  {
    icon: Database,
    title: "Where is my data saved?",
    body: "Your profile, tasks, calendar events, mood logs and chat history are stored in IndexedDB in this browser on this device. They do not automatically sync to another browser or device. Use Settings → Privacy to export a JSON backup regularly.",
  },
  {
    icon: KeyRound,
    title: "Twinova says AI is not configured",
    body: "For local development, check that GEMINI_API_KEY or OPENAI_API_KEY is present in the project-root .env file. Do not put secret keys in .env.example or variables prefixed with VITE_. Restart the development server after changing .env.",
  },
  {
    icon: MessageSquareText,
    title: "AI replies are taking too long",
    body: "Check your internet connection and provider quota. For faster everyday chat, use gemini-3.5-flash-lite in GEMINI_CHAT_MODEL. A provider outage, rate limit or invalid model setting can also delay or fail a response.",
  },
  {
    icon: Mic,
    title: "Voice output is not working",
    body: "Check that GNANI_API_KEY is valid and has Text-to-Speech access. The default configuration uses the timbre-v3.0 model, the Shivani voice and en-IN language. Confirm your Gnani account plan allows TTS requests.",
  },
];

function HelpPage() {
  return (
    <InfoPage title="Help & support" description="Quick answers for common Twinova AI questions and troubleshooting.">
      <div className="space-y-5">
        {topics.map(({ icon: Icon, title, body }) => (
          <section key={title} className="rounded-2xl border border-border/70 bg-accent/20 p-4">
            <h2 className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-primary" />{title}</h2>
            <p className="mt-2 text-muted-foreground">{body}</p>
          </section>
        ))}
      </div>
      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><CircleHelp className="h-4 w-4 text-primary" />Still need help?</h2>
        <p className="mt-2 text-muted-foreground">Report a bug or describe what happened. Include the page, the steps you followed and any error message. Never include passwords or API keys.</p>
        <Link to="/feedback" className="mt-4 inline-flex rounded-full gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-glow">Send feedback</Link>
      </section>
    </InfoPage>
  );
}
