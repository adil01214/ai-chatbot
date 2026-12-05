"use client";

import { ThumbsDown, ThumbsUp } from "lucide-react";

export default function MessageBubble({ message, chatbotName, onFeedback }) {
  const isUser = message.role === "user";
  return (
    <article className={`group flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${isUser ? "bg-[var(--accent)] text-[#25261f]" : "border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)]"}`}>
        {isUser ? "Y" : chatbotName.slice(0, 1).toUpperCase()}
      </div>
      <div className={`max-w-[min(82%,720px)] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div className={`mb-1.5 flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] ${isUser ? "flex-row-reverse" : ""}`}>
          <span>{isUser ? "You" : chatbotName}</span>
          <time dateTime={message.createdAt}>
            {new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(message.createdAt))}
          </time>
        </div>
        <div className={`message-content rounded-2xl px-4 py-3 text-[14px] leading-7 ${isUser ? "rounded-tr-md bg-[var(--accent)] text-[#25261f]" : "rounded-tl-md bg-[var(--surface-muted)] text-[var(--text)]"}`}>
          {message.content}
        </div>
        {!isUser && onFeedback && (
          <div className="mt-1 flex gap-1 opacity-100 sm:opacity-0 sm:transition group-hover:opacity-100">
            <button type="button" aria-label="Helpful response" title="Helpful" onClick={() => onFeedback(message._id, message.feedback === "up" ? null : "up")} className={`rounded-md p-1.5 hover:bg-[var(--surface-hover)] ${message.feedback === "up" ? "text-emerald-500" : "text-[var(--text-muted)]"}`}>
              <ThumbsUp size={14} />
            </button>
            <button type="button" aria-label="Unhelpful response" title="Not helpful" onClick={() => onFeedback(message._id, message.feedback === "down" ? null : "down")} className={`rounded-md p-1.5 hover:bg-[var(--surface-hover)] ${message.feedback === "down" ? "text-rose-500" : "text-[var(--text-muted)]"}`}>
              <ThumbsDown size={14} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
