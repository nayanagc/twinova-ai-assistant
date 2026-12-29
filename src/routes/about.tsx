import { createFileRoute } from "@tanstack/react-router";
import { InfoPage } from "@/components/InfoPage";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/about")({ component: AboutPage });

function AboutPage() {
  return (
    <InfoPage title="About Twinova AI" description="A personal productivity workspace built to help you plan, focus and reflect.">
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl gradient-bg"><Sparkles className="h-5 w-5 text-white" /></span><div><h2 className="font-display text-lg font-semibold">Twinova AI</h2><p className="text-xs text-muted-foreground">Version 1.0.0 · Built for India 🇮🇳</p></div></div>
        <p className="mt-4 text-muted-foreground">Twinova combines local task, calendar, chat and reflection tools with AI assistance. Your workspace is designed to be local-first and independently maintained.</p>
      </div>
      <section><h2 className="font-semibold">What Twinova helps with</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground"><li>Organising tasks and priorities.</li><li>Planning calendar events and focus time.</li><li>Reviewing mood and productivity patterns.</li><li>Discussing your workspace with an AI assistant.</li></ul></section>
      <p className="text-xs text-muted-foreground">AI responses can be inaccurate. Review important information before acting on it.</p>
    </InfoPage>
  );
}
