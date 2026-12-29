import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Sparkles } from "lucide-react";

export const Route = createFileRoute("/reset-password")({ component: ResetPasswordPage });

function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass w-full max-w-md rounded-3xl p-8 text-center shadow-elevated">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl gradient-bg"><Sparkles className="h-5 w-5 text-white" /></span>
          <span className="font-display text-lg font-semibold">Twinova AI</span>
        </Link>
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent"><Lock className="h-6 w-6" /></div>
        <h1 className="mt-5 text-xl font-bold">Password recovery is local</h1>
        <p className="mt-2 text-sm text-muted-foreground">Local profiles do not use email-based password reset. If you are signed in, change your password from Settings. If you forgot it, your local profile cannot be recovered by email.</p>
        <Link to="/auth" className="mt-6 inline-flex rounded-full gradient-bg px-6 py-2.5 text-sm font-semibold text-white shadow-glow">Back to Twinova</Link>
      </div>
    </div>
  );
}
