"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChatWindow from "../../components/ChatWindow";
import Sidebar from "../../components/Sidebar";
import { api } from "../../services/api";
import { getSocket } from "../../services/socket";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState("dark");
  const [chatbotName, setChatbotName] = useState("Nova");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");

  const refreshConversations = useCallback(async () => {
    const result = await api("/api/conversations");
    setConversations(result.conversations);
  }, []);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const [profile, history] = await Promise.all([api("/api/auth/me"), api("/api/conversations")]);
        if (!active) return;
        setUser(profile.user);
        setTheme(profile.user.preferences?.theme || "dark");
        setChatbotName(profile.user.preferences?.chatbotName || "Nova");
        setConversations(history.conversations);
        document.documentElement.classList.toggle("dark", (profile.user.preferences?.theme || "dark") === "dark");
        if (history.conversations.length > 0) {
          const current = await api(`/api/conversations/${history.conversations[0].id}`);
          if (active) setActiveConversation(current.conversation);
        }
      } catch (requestError) {
        if (active) {
          if (requestError.status === 401) {
            router.replace("/login");
          } else {
            setError(requestError.message);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    initialize();
    return () => { active = false; };
  }, [refreshConversations, retryCount, router]);

  useEffect(() => {
    if (!user) return undefined;
    const socket = getSocket();
    const onConnect = () => setConnectionStatus("connected");
    const onDisconnect = () => setConnectionStatus("offline");
    const onConnectError = () => setConnectionStatus("offline");
    const onMessage = ({ conversationId, messages }) => {
      setActiveConversation((current) => {
        if (current?.id !== conversationId) return current;
        const existing = new Set(current.messages.map((message) => message._id));
        const added = messages.filter((message) => !existing.has(message._id));
        return added.length ? { ...current, messages: [...current.messages, ...added] } : current;
      });
      void refreshConversations().catch(() => setError("Could not refresh chat history."));
    };
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("chat:message", onMessage);
    setConnectionStatus("connecting");
    socket.connect();
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("chat:message", onMessage);
      socket.disconnect();
    };
  }, [user, refreshConversations]);

  async function createChat() {
    setError("");
    try {
      const result = await api("/api/conversations", { method: "POST", body: {} });
      setActiveConversation(result.conversation);
      setConversations((items) => [result.conversation, ...items]);
      setInput("");
      setSidebarOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function openConversation(id) {
    setError("");
    try {
      const result = await api(`/api/conversations/${id}`);
      setActiveConversation(result.conversation);
      setSidebarOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function sendMessage() {
    const content = input.trim();
    if (!content || busy) return;
    setInput("");
    setError("");
    setBusy(true);
    try {
      let conversation = activeConversation;
      if (!conversation) {
        const created = await api("/api/conversations", { method: "POST", body: {} });
        conversation = created.conversation;
        setActiveConversation(conversation);
        setConversations((items) => [conversation, ...items]);
      }
      const result = await api("/api/chat/send", {
        method: "POST",
        body: { conversationId: conversation.id, content },
      });
      setActiveConversation(result.conversation);
      await refreshConversations();
    } catch (requestError) {
      setInput(content);
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function renameConversation(id, title) {
    try {
      const result = await api(`/api/conversations/${id}`, { method: "PATCH", body: { title } });
      setConversations((items) => items.map((item) => item.id === id ? { ...item, title: result.conversation.title } : item));
      setActiveConversation((current) => current?.id === id ? { ...current, title: result.conversation.title } : current);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteConversation(id) {
    if (!window.confirm("Delete this conversation? This cannot be undone.")) return;
    try {
      await api(`/api/conversations/${id}`, { method: "DELETE" });
      const remaining = conversations.filter((item) => item.id !== id);
      setConversations(remaining);
      if (activeConversation?.id === id) {
        if (remaining[0]) await openConversation(remaining[0].id);
        else setActiveConversation(null);
      }
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateFeedback(messageId, feedback) {
    if (!activeConversation) return;
    const conversationId = activeConversation.id;
    setActiveConversation((current) => ({
      ...current,
      messages: current.messages.map((message) => message._id === messageId ? { ...message, feedback } : message),
    }));
    try {
      await api("/api/chat/feedback", { method: "POST", body: { conversationId, messageId, feedback } });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function toggleTheme() {
    const updated = theme === "dark" ? "light" : "dark";
    setTheme(updated);
    document.documentElement.classList.toggle("dark", updated === "dark");
    try {
      await api("/api/auth/preferences", { method: "PATCH", body: { theme: updated } });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function updateChatbotName(name) {
    try {
      const result = await api("/api/auth/preferences", { method: "PATCH", body: { chatbotName: name } });
      setChatbotName(result.user.preferences.chatbotName);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      getSocket().disconnect();
      router.replace("/login");
    }
  }

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-[var(--surface)] text-sm text-[var(--text-muted)]">Preparing your workspace…</main>;
  }
  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--surface)] px-6 text-center">
        <p role="alert" className="text-sm text-[var(--text-muted)]">{error || "Your workspace could not be loaded."}</p>
        <button type="button" onClick={() => { setError(""); setLoading(true); setRetryCount((count) => count + 1); }} className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-[#25261f] hover:bg-[var(--accent-strong)]">Try again</button>
      </main>
    );
  }

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[var(--surface)]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeId={activeConversation?.id}
        onNewChat={createChat}
        onSelect={openConversation}
        onRename={renameConversation}
        onDelete={deleteConversation}
        theme={theme}
        onThemeToggle={toggleTheme}
        user={user}
        chatbotName={chatbotName}
        onChatbotName={updateChatbotName}
        onLogout={logout}
      />
      <ChatWindow
        conversation={activeConversation}
        chatbotName={chatbotName}
        input={input}
        setInput={setInput}
        onSend={sendMessage}
        busy={busy}
        error={error}
        onFeedback={updateFeedback}
        theme={theme}
        onThemeToggle={toggleTheme}
        onMenu={() => setSidebarOpen(true)}
        connectionStatus={connectionStatus}
      />
    </div>
  );
}
