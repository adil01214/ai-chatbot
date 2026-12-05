"use client";

import { Check, LogOut, MessageSquare, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar({
  open,
  onClose,
  conversations,
  activeId,
  onNewChat,
  onSelect,
  onRename,
  onDelete,
  theme,
  onThemeToggle,
  user,
  chatbotName,
  onChatbotName,
  onLogout,
}) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [editingBotName, setEditingBotName] = useState(false);
  const [botNameDraft, setBotNameDraft] = useState(chatbotName);
  const visible = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  function startRename(conversation) {
    setEditingId(conversation.id);
    setDraftTitle(conversation.title);
  }

  async function submitRename(event) {
    event.preventDefault();
    if (draftTitle.trim()) await onRename(editingId, draftTitle.trim());
    setEditingId(null);
  }

  async function submitBotName(event) {
    event.preventDefault();
    if (botNameDraft.trim()) await onChatbotName(botNameDraft.trim());
    setEditingBotName(false);
  }

  return (
    <>
      {open && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[280px] flex-col border-r border-[var(--border)] bg-[var(--surface-muted)] p-4 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-7 flex items-center justify-between px-1">
          <a href="/dashboard" className="flex items-center gap-2.5" aria-label="Nova home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-bold text-[#25261f]">n</span>
            <span className="text-[17px] font-semibold tracking-tight">nova<span className="text-[var(--text-muted)]">.ai</span></span>
          </a>
          <button type="button" onClick={onClose} aria-label="Close sidebar" className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--surface-hover)] lg:hidden"><X size={17} /></button>
        </div>

        <button type="button" onClick={onNewChat} className="flex h-11 w-full items-center gap-2.5 rounded-xl bg-[var(--accent)] px-3.5 text-sm font-semibold text-[#25261f] transition hover:bg-[var(--accent-strong)]">
          <Plus size={17} strokeWidth={2.2} /> New chat
        </button>

        <div className="relative mt-6">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search conversations" className="h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-xs outline-none placeholder:text-[var(--text-muted)] focus:border-[#a5d944]" />
        </div>

        <div className="mb-2 mt-7 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">Recent</div>
        <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto" aria-label="Conversations">
          {visible.length === 0 ? (
            <p className="px-2 py-4 text-xs leading-5 text-[var(--text-muted)]">{query ? "No conversations match your search." : "Your conversations will appear here."}</p>
          ) : visible.map((conversation) => (
            <div key={conversation.id} className={`group flex min-w-0 items-center rounded-lg px-2 transition ${activeId === conversation.id ? "bg-[var(--surface-hover)] text-[var(--text)]" : "text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"}`}>
              {editingId === conversation.id ? (
                <form onSubmit={submitRename} className="flex min-w-0 flex-1 items-center gap-1 py-1">
                  <input autoFocus value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} maxLength={80} className="min-w-0 flex-1 bg-transparent text-xs text-[var(--text)] outline-none" />
                  <button type="submit" aria-label="Save title" className="p-1 text-emerald-500"><Check size={14} /></button>
                </form>
              ) : (
                <>
                  <button type="button" onClick={() => onSelect(conversation.id)} className="flex min-w-0 flex-1 items-center gap-2.5 py-2.5 text-left text-xs">
                    <MessageSquare size={14} className="shrink-0" />
                    <span className="truncate">{conversation.title}</span>
                  </button>
                  <div className="flex opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                    <button type="button" aria-label="Rename conversation" title="Rename" onClick={() => startRename(conversation)} className="rounded p-1 hover:bg-[var(--surface)]"><Pencil size={12} /></button>
                    <button type="button" aria-label="Delete conversation" title="Delete" onClick={() => onDelete(conversation.id)} className="rounded p-1 hover:bg-[var(--surface)] hover:text-rose-500"><Trash2 size={12} /></button>
                  </div>
                </>
              )}
            </div>
          ))}
        </nav>

        <div className="border-t border-[var(--border)] pt-3">
          <div className="mb-1 flex items-center gap-2 rounded-xl px-2 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dfe8cf] text-xs font-semibold text-[#485333]">
              {user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium">{user.name}</div>
              <div className="truncate text-[10px] text-[var(--text-muted)]">{user.email}</div>
            </div>
            <MoreHorizontal size={17} className="text-[var(--text-muted)]" />
          </div>
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1">
              <ThemeToggle theme={theme} onToggle={onThemeToggle} compact />
              {editingBotName ? (
                <form onSubmit={submitBotName} className="flex items-center gap-1">
                  <input autoFocus value={botNameDraft} onChange={(event) => setBotNameDraft(event.target.value)} maxLength={40} className="w-24 rounded bg-[var(--surface)] px-2 py-1 text-xs outline-none" />
                  <button aria-label="Save chatbot name" className="text-emerald-500"><Check size={14} /></button>
                </form>
              ) : (
                <button type="button" onClick={() => { setBotNameDraft(chatbotName); setEditingBotName(true); }} className="rounded-lg px-2 py-2 text-[11px] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]">Name: {chatbotName}</button>
              )}
            </div>
            <button type="button" onClick={onLogout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-hover)] hover:text-rose-500"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}
