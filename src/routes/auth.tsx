import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Mail, Lock, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { localDb } from "@/integrations/local/client";

export const Route = createFileRoute("/auth")({ component: AuthPage });

const emailSchema = z.string().trim().email("Please enter a valid email address").max(255);
const passwordSchema = z.string().min(8, "Password must be at least 8 characters").max(72, "Password must be less than 72 characters");
const nameSchema = z.string().trim().min(1, "Please enter your name").max(100);

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    localDb.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;
    try {
      emailSchema.parse(email);
      passwordSchema.parse(password);
      if (mode === "signup") nameSchema.parse(name);
    } catch (error) {
      if (error instanceof z.ZodError) toast.error(error.errors[0]?.message ?? "Please check the form.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await localDb.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (error) throw error;
        toast.success("Your local Twinova profile is ready.");
      } else {
        const { error } = await localDb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        toast.success("Welcome back!");
      }
      navigate({ to: "/dashboard", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open your local profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="glass w-full max-w-md rounded-3xl p-8 shadow-elevated">
        <Link to="/" className="mb-6 flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-2xl gradient-bg shadow-glow"><Sparkles className="h-5 w-5 text-white" /></div>
          <span className="font-display text-lg font-semibold">Twinova AI</span>
        </Link>
        <h1 className="text-2xl font-bold">{mode === "signin" ? "Welcome back" : "Create your local profile"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{mode === "signin" ? "Open your personal Twinova workspace." : "Set up a personal workspace on this device."}</p>

        <div className="mt-5 flex gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
          <p>Your profile, tasks, calendar and chats are saved in this browser using IndexedDB. They do not sync to other devices or provide cloud account security.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          {mode === "signup" && <Input placeholder="Your name" value={name} onChange={setName} icon={<Sparkles className="h-4 w-4" />} />}
          <Input type="email" placeholder="you@example.com" value={email} onChange={setEmail} required icon={<Mail className="h-4 w-4" />} />
          <Input type="password" placeholder="Password (at least 8 characters)" value={password} onChange={setPassword} required icon={<Lock className="h-4 w-4" />} />
          <button type="submit" disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl gradient-bg py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Open workspace" : "Create local profile"}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-muted-foreground">
          {mode === "signin" ? "New to Twinova? " : "Already created a profile here? "}
          <button className="font-medium text-primary hover:underline" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
            {mode === "signin" ? "Create a profile" : "Sign in"}
          </button>
        </div>
        <p className="mt-5 text-center text-[11px] text-muted-foreground">Local-only profile · No Lovable Cloud · No Supabase account</p>
      </motion.div>
    </div>
  );
}

function Input({ type = "text", placeholder, value, onChange, required, icon }: { type?: string; placeholder: string; value: string; onChange: (value: string) => void; required?: boolean; icon?: React.ReactNode }) {
  return (
    <div className="relative">
      {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>}
      <input type={type} placeholder={placeholder} value={value} required={required} onChange={(event) => onChange(event.target.value)} className="w-full rounded-2xl border border-border bg-background/60 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40" />
    </div>
  );
}
