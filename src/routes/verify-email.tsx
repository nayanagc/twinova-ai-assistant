import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/verify-email")({ component: VerifyEmailPage });

function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center shadow-elevated">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl gradient-bg"><Sparkles className="h-5 w-5 text-white" /></span>
          <span className="font-display text-lg font-semibold">Twinova AI</span>
        </Link>
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-5 text-xl font-bold">Email verification is not required</h1>
        <p className="mt-2 text-sm text-muted-foreground">Twinova now uses a browser-local profile. Create or open your local workspace to continue.</p>
        <Link to="/auth" className="mt-6 inline-flex rounded-full gradient-bg px-6 py-2.5 text-sm font-semibold text-white shadow-glow">Open Twinova</Link>
      </div>
    </div>
  );
}
