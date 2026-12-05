"use client";

import { Menu, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import ThemeToggle from "./ThemeToggle";

const suggestions = [
  { title: "Plan something", detail: "Help me plan a productive week" },
  { title: "Learn a concept", detail: "Explain a complex idea simply" },
  { title: "Write better", detail: "Help me draft a thoughtful email" },
];

export default function ChatWindow({
  conversation,
  chatbotName,
  input,
  setInput,
  onSend,
  busy,
  error,
  onFeedback,
  theme,
  onThemeToggle,
  onMenu,
  connectionStatus,
}) {
  const bottomRef = useRef(null);
  const messages = conversation?.messages || [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, busy, conversation?.id]);

  return (
    <main className="flex min-h-0 flex-1 flex-col bg-[var(--surface)]">
      <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--border)] px-4 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" aria-label="Open navigation" onClick={onMenu} className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] lg:hidden"><Menu size={19} /></button>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{conversation?.title || "A little space to think"}</h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
              <span className={`h-1.5 w-1.5 rounded-full ${connectionStatus === "connected" ? "bg-emerald-500" : connectionStatus === "connecting" ? "animate-pulse bg-amber-400" : "bg-[var(--text-muted)]"}`} />
              {connectionStatus === "connected" ? "Connected" : connectionStatus === "connecting" ? "Connecting…" : "Offline"}
            </div>
          </div>
        </div>
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </header>

      <section className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 sm:px-8" aria-live="polite">
        {messages.length === 0 && !busy ? (
          <div className="mx-auto flex min-h-full max-w-[780px] flex-col justify-center pb-8 pt-12">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] text-[#25261f] shadow-sm"><Sparkles size={22} /></div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.15em] text-[var(--text-muted)]">Your AI companion</p>
            <h2 className="max-w-[530px] text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-[40px]">
              Good ideas start with <span className="text-[#8fba36]">a conversation.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-[var(--text-muted)]">Ask a question, explore an idea, or get a little help with whatever is on your mind.</p>
            <div className="mt-9 grid gap-2.5 sm:grid-cols-3">
              {suggestions.map((item) => (
                <button type="button" key={item.title} onClick={() => setInput(item.detail)} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#c5e78a] hover:bg-[var(--surface-muted)]">
                  <div className="text-xs font-semibold">{item.title}</div>
                  <div className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">{item.detail}</div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[780px] flex-col gap-7 py-8 sm:py-10">
            {messages.map((message) => <MessageBubble key={message._id} message={message} chatbotName={chatbotName} onFeedback={onFeedback} />)}
            {busy && (
              <div className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-xs font-semibold">{chatbotName.slice(0, 1).toUpperCase()}</div>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-[var(--surface-muted)] px-4 py-4">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]" /><span className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]" /><span className="typing-dot h-1.5 w-1.5 rounded-full bg-[var(--text-muted)]" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
        {error && <div role="alert" className="mx-auto mb-4 max-w-[780px] rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
      </section>

      <footer className="shrink-0 px-4 pb-4 pt-3 sm:px-8 sm:pb-6">
        <ChatInput value={input} onChange={setInput} onSend={onSend} busy={busy} disabled={false} />
      </footer>
    </main>
  );
}
