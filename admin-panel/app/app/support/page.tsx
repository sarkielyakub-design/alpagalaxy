"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { customerApi } from "@/lib/customer-api";

type Category = { id: string; name: string };
type Conversation = { id: string; reference: string; category: string; subject: string; status: string; created_at: string };
type Message = { id: string; sender_type: string; content: string; created_at: string };
const button = "rounded-lg border border-amber-300/50 px-4 py-2 text-sm text-amber-200 disabled:opacity-50";

function socketBase() {
  const value = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
  const url = new URL(value);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/api/v1";
  url.search = "";
  return url;
}

export default function CustomerSupportPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [initial, setInitial] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const socket = useRef<WebSocket | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const refreshConversations = useCallback(async () => {
    try { setConversations(await customerApi<Conversation[]>("/support/conversations")); } catch (e) { setError(e instanceof Error ? e.message : "Support history unavailable."); }
  }, []);
  const refreshMessages = useCallback(async (conversation: Conversation) => {
    try { setMessages(await customerApi<Message[]>(`/support/conversations/${conversation.id}/messages?limit=100`)); } catch (e) { setError(e instanceof Error ? e.message : "Conversation messages unavailable."); }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.all([customerApi<Category[]>("/support/categories"), customerApi<Conversation[]>("/support/conversations")])
      .then(([items, rows]) => { if (active) { setCategories(items); setCategory(items[0]?.id ?? ""); setConversations(rows); } })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : "Support is unavailable."); });
    const timer = window.setInterval(() => { void refreshConversations(); if (selected) void refreshMessages(selected); }, 7000);
    return () => { active = false; window.clearInterval(timer); socket.current?.close(); };
  }, [refreshConversations, refreshMessages, selected]);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function createConversation(event: FormEvent) {
    event.preventDefault(); if (busy) return; setBusy(true); setError("");
    try {
      const conversation = await customerApi<Conversation>("/support/conversations", { method: "POST", body: JSON.stringify({ category, subject, message: initial, idempotency_key: crypto.randomUUID() }) });
      setSubject(""); setInitial(""); await refreshConversations(); await openConversation(conversation);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not start a conversation."); }
    finally { setBusy(false); }
  }

  async function openConversation(conversation: Conversation) {
    socket.current?.close(); setSelected(conversation); setError(""); await refreshMessages(conversation);
    try {
      const result = await customerApi<{ ticket: string }>(`/support/websocket-ticket?conversation_id=${encodeURIComponent(conversation.id)}`, { method: "POST" });
      const url = socketBase(); url.pathname = `${url.pathname}/support/ws/${conversation.id}`; url.searchParams.set("ticket", result.ticket);
      const connection = new WebSocket(url.toString()); socket.current = connection;
      connection.onopen = () => setLive(true); connection.onclose = () => setLive(false); connection.onerror = () => setLive(false);
      connection.onmessage = () => { void refreshMessages(conversation); void refreshConversations(); };
    } catch { setLive(false); }
  }

  async function send(event: FormEvent) {
    event.preventDefault(); if (!selected || !draft.trim() || busy) return; setBusy(true);
    try { await customerApi(`/support/conversations/${selected.id}/messages`, { method: "POST", body: JSON.stringify({ content: draft.trim(), client_message_id: crypto.randomUUID() }) }); setDraft(""); await refreshMessages(selected); }
    catch (e) { setError(e instanceof Error ? e.message : "Message was not sent."); }
    finally { setBusy(false); }
  }

  return <section className="mx-auto max-w-6xl space-y-6">
    <header><p className="text-sm uppercase tracking-[.2em] text-amber-300">ALPA GALAXY</p><h1 className="mt-2 text-3xl font-semibold">Customer Support</h1><p className="mt-2 text-zinc-400">Chat securely with an authorized support representative. Never share your password, PIN or OTP.</p></header>
    {error && <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/30 p-3 text-red-200">{error}</p>}
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-4">
        <form onSubmit={createConversation} className="space-y-3 rounded-2xl border border-amber-300/20 bg-white/[.03] p-4">
          <h2 className="font-semibold text-amber-200">Start a conversation</h2>
          <select required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-lg border border-white/15 bg-black p-3"><option value="">Select category</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <input required minLength={3} maxLength={160} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-lg border border-white/15 bg-black p-3" />
          <textarea required maxLength={4000} value={initial} onChange={(e) => setInitial(e.target.value)} placeholder="Describe how we can help" rows={3} className="w-full rounded-lg border border-white/15 bg-black p-3" />
          <button className={button} disabled={busy || !category}>Start live chat</button>
        </form>
        <div className="space-y-2 rounded-2xl border border-white/10 p-4"><h2 className="font-semibold">Previous conversations</h2>{conversations.length === 0 && <p className="text-sm text-zinc-500">No conversations yet.</p>}{conversations.map((item) => <button key={item.id} onClick={() => void openConversation(item)} className={`w-full rounded-xl border p-3 text-left ${selected?.id === item.id ? "border-amber-300/60 bg-amber-300/10" : "border-white/10 hover:border-white/30"}`}><span className="block font-medium">{item.subject}</span><span className="mt-1 block text-xs text-zinc-400">{item.reference} · {item.status}</span></button>)}</div>
      </aside>
      <div className="flex min-h-[540px] flex-col overflow-hidden rounded-2xl border border-amber-300/20 bg-white/[.025]">
        {selected ? <>
          <div className="flex items-center justify-between border-b border-white/10 p-4"><div><h2 className="font-semibold">{selected.subject}</h2><p className="text-xs text-zinc-400">{selected.reference}</p></div><span className={`text-xs ${live ? "text-emerald-300" : "text-amber-200"}`}>{live ? "Live connection" : "Reconnecting · history remains available"}</span></div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">{messages.map((message) => <div key={message.id} className={`flex ${message.sender_type === "customer" ? "justify-end" : "justify-start"}`}><article className={`max-w-[85%] rounded-2xl p-3 ${message.sender_type === "customer" ? "bg-amber-300/15" : "bg-white/[.06]"}`}><p className="whitespace-pre-wrap break-words text-sm">{message.content}</p><time className="mt-2 block text-[10px] text-zinc-500">{new Date(message.created_at).toLocaleString()}</time></article></div>)}<div ref={end} /></div>
          <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3"><input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={4000} placeholder="Write a message" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black px-3 py-2" /><button className={button} disabled={busy || !draft.trim()}>Send</button></form>
        </> : <div className="m-auto max-w-sm p-8 text-center text-zinc-400"><div className="text-4xl text-amber-300">✦</div><h2 className="mt-3 text-lg font-medium text-white">Live support, when you need it</h2><p className="mt-2 text-sm">Select a conversation or start a new one. Your messages are saved securely and available across your devices.</p></div>}
      </div>
    </div>
  </section>;
}
