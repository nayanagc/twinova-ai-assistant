import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { InfoPage } from "@/components/InfoPage";
import { Bug, Copy, Send } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/feedback")({ component: FeedbackPage });

function FeedbackPage() {
  const [category, setCategory] = useState("Bug report");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const supportEmail = import.meta.env.VITE_FEEDBACK_EMAIL?.trim() ?? "";

  const makeReport = () => [
    "Twinova AI feedback",
    `Category: ${category}`,
    `Subject: ${subject.trim() || "Not provided"}`,
    `Page: ${typeof window !== "undefined" ? window.location.href : "Unknown"}`,
    `Date: ${new Date().toISOString()}`,
    `Browser: ${typeof navigator !== "undefined" ? navigator.userAgent : "Unknown"}`,
    "",
    message.trim(),
  ].join("\n");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (message.trim().length < 10) {
      toast.error("Please describe the issue in at least 10 characters.");
      return;
    }
    const report = makeReport();
    if (supportEmail) {
      const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent(`[Twinova ${category}] ${subject.trim() || "Feedback"}`)}&body=${encodeURIComponent(report)}`;
      window.location.href = mailto;
      toast.success("Your email app should open with the report ready to send.");
      return;
    }
    try {
      await navigator.clipboard.writeText(report);
      toast.success("Feedback copied. Add VITE_FEEDBACK_EMAIL to .env to enable a direct email draft.");
    } catch {
      const file = new Blob([report], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(file);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `twinova-feedback-${new Date().toISOString().slice(0, 10)}.txt`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success("Feedback report downloaded.");
    }
  };

  return (
    <InfoPage title="Send feedback" description="Found a bug, noticed a broken link or have an idea? Send a report so Twinova can be improved.">
      <form onSubmit={submit} className="space-y-5">
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground">
          <p className="flex items-center gap-2 font-semibold text-foreground"><Bug className="h-4 w-4 text-primary" />Report a problem clearly</p>
          Include what you were doing, what you expected and what actually happened. Do not include passwords, private documents or API keys.
        </div>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Feedback type</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm">
            <option>Bug report</option><option>Broken link or page</option><option>Feature request</option><option>General feedback</option>
          </select>
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Subject</span>
          <input value={subject} onChange={(event) => setSubject(event.target.value)} maxLength={120} placeholder="e.g. Voice test fails in Settings" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium">Describe your feedback</span>
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} required minLength={10} maxLength={5000} rows={7} placeholder="Steps to reproduce, expected result, actual result…" className="w-full resize-y rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-primary" />
        </label>
        <button type="submit" className="inline-flex items-center gap-2 rounded-full gradient-bg px-5 py-2.5 text-sm font-semibold text-white shadow-glow">
          {supportEmail ? <Send className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {supportEmail ? "Prepare feedback email" : "Copy feedback report"}
        </button>
        {!supportEmail && <p className="text-xs text-muted-foreground">Feedback is not automatically sent to the developer yet. Configure the public VITE_FEEDBACK_EMAIL address in .env and Vercel to open a ready-to-send email draft.</p>}
      </form>
    </InfoPage>
  );
}
