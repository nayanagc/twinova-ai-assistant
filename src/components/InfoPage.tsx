import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

export function InfoPage({
  eyebrow = "Twinova AI",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold hover:text-primary">
            <span className="grid h-9 w-9 place-items-center rounded-2xl gradient-bg shadow-glow">
              <Sparkles className="h-5 w-5 text-white" />
            </span>
            Twinova AI
          </Link>
          <Link to="/auth" className="rounded-full border border-border px-4 py-2 text-xs font-medium hover:bg-accent">
            Open app
          </Link>
        </div>

        <div className="glass rounded-3xl p-6 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
          <div className="mt-8 space-y-6 text-sm leading-7 text-foreground/90">{children}</div>
          <div className="mt-10 border-t border-border pt-5">
            <Link to="/auth" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" /> Back to Twinova
            </Link>
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-muted-foreground">Twinova AI · Your personal productivity workspace</p>
      </div>
    </main>
  );
}
