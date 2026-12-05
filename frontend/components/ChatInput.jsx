"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef } from "react";

export default function ChatInput({ value, onChange, onSend, disabled, busy }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [value]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[780px]">
      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[0_8px_32px_rgba(20,20,20,0.06)] transition focus-within:border-[#a5d944] focus-within:shadow-[0_8px_36px_rgba(164,216,52,0.1)]">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Ask anything…"
          rows={1}
          maxLength={10000}
          aria-label="Message"
          className="block max-h-[180px] min-h-12 w-full resize-none bg-transparent px-3 py-3 text-sm leading-6 text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-60"
        />
        <div className="flex items-center justify-between px-1 pb-0.5">
          <div className="flex items-center gap-2 pl-2 text-[11px] text-[var(--text-muted)]">
            <span>Shift + Enter for a new line</span>
          </div>
          <button
            type="button"
            onClick={onSend}
            disabled={disabled || busy || !value.trim()}
            aria-label="Send message"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-[#25261f] transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowUp size={19} strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-[var(--text-muted)]">
        {busy ? "Working on a thoughtful response…" : "AI can make mistakes. Check important information."}
      </p>
    </div>
  );
}
