"use client";

import { ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../services/api";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api(`/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        body: isRegister ? { name, email, password } : { email, password },
      });
      router.replace("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[var(--surface)] lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#1a1b17] p-12 text-[#f4f4ef] lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-36 -top-32 h-[540px] w-[540px] rounded-full border border-white/[0.06]" />
        <div className="absolute -left-16 -top-12 h-[390px] w-[390px] rounded-full border border-white/[0.06]" />
        <div className="absolute bottom-[-280px] right-[-170px] h-[620px] w-[620px] rounded-full bg-[#c9f06b]/[0.07] blur-[90px]" />
        <a href="/" className="relative flex items-center gap-2.5 text-lg font-semibold"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[#25261f]">n</span>nova.ai</a>
        <div className="relative max-w-[470px] pb-10">
          <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.08] text-[var(--accent)]"><Sparkles size={21} /></div>
          <blockquote className="text-[34px] font-medium leading-[1.25] tracking-[-0.04em]">“The best ideas often begin with a better question.”</blockquote>
          <p className="mt-6 text-sm text-white/50">A calmer, clearer space to think out loud.</p>
        </div>
        <p className="relative text-xs text-white/35">Thoughtfully made for curious minds.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[390px]">
          <a href="/" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold lg:hidden"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent)] text-[#25261f]">n</span>nova.ai</a>
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#8fba36]">{isRegister ? "A fresh start" : "Welcome back"}</p>
          <h1 className="text-[30px] font-semibold tracking-[-0.04em]">{isRegister ? "Create your account" : "Sign in to Nova"}</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{isRegister ? "Make a little room for better conversations." : "Pick up right where you left off."}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            {isRegister && (
              <label className="block text-xs font-medium">
                Your name
                <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} className="mt-2 h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm outline-none transition focus:border-[#a5d944]" placeholder="Alex Morgan" />
              </label>
            )}
            <label className="block text-xs font-medium">
              Email address
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} className="mt-2 h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm outline-none transition focus:border-[#a5d944]" placeholder="you@example.com" />
            </label>
            <label className="block text-xs font-medium">
              Password
              <span className="relative mt-2 block">
                <input required type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : undefined} maxLength={72} className="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 pr-11 text-sm outline-none transition focus:border-[#a5d944]" placeholder="••••••••" />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </span>
              {isRegister && <span className="mt-1.5 block text-[11px] font-normal text-[var(--text-muted)]">Use at least 8 characters.</span>}
            </label>
            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] text-sm font-semibold text-[#25261f] transition hover:bg-[var(--accent-strong)] disabled:opacity-60">
              {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"} {!busy && <ArrowRight size={16} />}
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            {isRegister ? "Already have an account?" : "New to Nova?"}{" "}
            <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-[var(--text)] underline decoration-[var(--border)] underline-offset-4 hover:decoration-[#a5d944]">{isRegister ? "Sign in" : "Create an account"}</Link>
          </p>
          <p className="mt-8 text-center text-[10px] leading-5 text-[var(--text-muted)]">Your conversations are private and secured with encrypted sessions.</p>
        </div>
      </section>
    </main>
  );
}
