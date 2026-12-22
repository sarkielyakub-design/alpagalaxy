"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

type Conversation = { id: string; reference: string; customer_id: string; customer_email: string; customer_first_name: string | null; customer_last_name: string | null; category: string; subject: string; status: string; priority: string; assigned_agent_id: string | null; transaction_reference: string | null };
type Message = { id: string; sender_type: string; content: string; created_at: string };
const btn = "rounded-lg border border-amber-300/50 px-3 py-2 text-sm text-amber-200 disabled:opacity-50";

function socketBase() {
  const url = new URL(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1");
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:"; url.pathname = "/api/v1"; url.search = ""; return url;
}

export default function SupportDashboard() {
  const [items, setItems] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const socket = useRef<WebSocket | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    try {
      const [rows, dashboard] = await Promise.all([
        api<Conversation[]>(`/admin/support/conversations?limit=100${status ? `&status_filter=${encodeURIComponent(status)}` : ""}${search ? `&search=${encodeURIComponent(search)}` : ""}`),
        api<{ counts: Record<string, number> }>("/admin/support/dashboard"),
      ]);
      setItems(rows); setCounts(dashboard.counts);
    } catch (e) { setError(e instanceof Error ? e.message : "Support queue is unavailable."); }
  }, [search, status]);
  const loadMessages = useCallback(async (item: Conversation) => {
    try { setMessages(await api<Message[]>(`/admin/support/conversations/${item.id}/messages?limit=150`)); }
    catch (e) { setError(e instanceof Error ? e.message : "Messages could not be loaded."); }
  }, []);

  useEffect(() => {
    void refresh(); const timer = window.setInterval(() => { void refresh(); if (selected) void loadMessages(selected); }, 5000);
    let connection: WebSocket | null = null;
    void api<{ticket:string}>("/admin/support/queue-ticket", {method:"POST"}).then(({ticket}) => {
      const url = socketBase(); url.pathname = "/api/v1/support/admin/queue"; url.searchParams.set("ticket", ticket);
      connection = new WebSocket(url.toString()); socket.current = connection;
      connection.onopen = () => setLive(true); connection.onclose = () => setLive(false); connection.onerror = () => setLive(false);
      connection.onmessage = () => { void refresh(); if (selected) void loadMessages(selected); };
    }).catch(() => setLive(false));
    return () => { window.clearInterval(timer); connection?.close(); socket.current?.close(); };
  }, [refresh, selected, loadMessages]);
  useEffect(() => { end.current?.scrollIntoView({behavior:"smooth"}); }, [messages]);

  async function select(item: Conversation) {
    setSelected(item); setError(""); await loadMessages(item);
    if (item.assigned_agent_id) {
      try {
        const {ticket}=await api<{ticket:string}>(`/admin/support/websocket-ticket?conversation_id=${encodeURIComponent(item.id)}`,{method:"POST"});
        const url=socketBase(); url.pathname=`/api/v1/support/ws/${item.id}`; url.searchParams.set("ticket",ticket);
        const chat=new WebSocket(url.toString()); socket.current=chat;
        chat.onmessage=()=>{void loadMessages(item);void refresh();};
      } catch { /* History polling continues when a live channel is unavailable. */ }
    }
  }

  async function action(path: string, method = "POST") {
    if (!selected || busy) return; setBusy(true); setError("");
    try { await api(`/admin/support/conversations/${selected.id}/${path}`,{method}); await refresh(); const fresh=await api<Conversation>(`/admin/support/conversations/${selected.id}`); setSelected(fresh); }
    catch(e){setError(e instanceof Error?e.message:"Action failed.");} finally{setBusy(false);}
  }

  async function send(event: FormEvent) {
    event.preventDefault(); if (!selected || !draft.trim() || busy) return; setBusy(true);
    try { await api(`/admin/support/conversations/${selected.id}/messages`,{method:"POST",body:JSON.stringify({content:draft.trim(),client_message_id:crypto.randomUUID()})});setDraft("");await loadMessages(selected); }
    catch(e){setError(e instanceof Error?e.message:"Reply failed.");}finally{setBusy(false);}
  }
  async function saveNote(event: FormEvent) {
    event.preventDefault(); if(!selected||!note.trim()||busy)return;setBusy(true);
    try{await api(`/admin/support/conversations/${selected.id}/notes`,{method:"POST",body:JSON.stringify({content:note.trim()})});setNote("");}
    catch(e){setError(e instanceof Error?e.message:"Note could not be saved.");}finally{setBusy(false);}
  }

  return <section className="mx-auto max-w-[1600px] space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm uppercase tracking-[.2em] text-amber-300">Operations</p><h1 className="mt-1 text-3xl font-semibold">Customer Support</h1><p className="mt-1 text-sm text-zinc-400">PostgreSQL-backed support queue · {live ? "live event stream connected" : "live stream reconnecting; polling enabled"}</p></div><div className="flex gap-2">{Object.entries(counts).map(([key,value])=><span key={key} className="rounded-lg border border-white/10 px-3 py-2 text-xs capitalize text-zinc-300">{key.replaceAll("_"," ")} <b className="ml-1 text-amber-300">{value}</b></span>)}</div></header>
    {error&&<p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/20 p-3 text-red-200">{error}</p>}
    <div className="grid min-h-[680px] gap-4 xl:grid-cols-[300px_minmax(0,1fr)_300px]">
      <aside className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-3">
        <input aria-label="Search conversations" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search reference, subject, email" className="w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm" />
        <select value={status} onChange={e=>setStatus(e.target.value)} className="w-full rounded-lg border border-white/10 bg-black p-2 text-sm"><option value="">All conversations</option>{["waiting","assigned","active","pending_customer_response","resolved","closed"].map(v=><option key={v} value={v}>{v.replaceAll("_"," ")}</option>)}</select>
        <div className="space-y-2 overflow-y-auto xl:max-h-[570px]">{items.map(item=><button key={item.id} onClick={()=>void select(item)} className={`w-full rounded-xl border p-3 text-left ${selected?.id===item.id?"border-amber-300/60 bg-amber-300/10":"border-white/10 hover:border-white/30"}`}><span className="flex justify-between gap-2"><b className="truncate text-sm">{item.subject}</b><span className="text-[10px] text-amber-200">{item.status}</span></span><span className="mt-1 block truncate text-xs text-zinc-400">{item.customer_email}</span><span className="mt-1 block text-[10px] text-zinc-500">{item.reference} · {item.category}</span></button>)}{items.length===0&&<p className="p-3 text-sm text-zinc-500">Queue is clear.</p>}</div>
      </aside>
      <main className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/30">
        {selected?<>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-4"><div><h2 className="font-semibold">{selected.subject}</h2><p className="text-xs text-zinc-400">{selected.reference} · {selected.category}</p></div><div className="flex gap-2">{!selected.assigned_agent_id&&<button className={btn} disabled={busy} onClick={()=>void action("accept")}>Accept conversation</button>}{selected.assigned_agent_id&&<button className={btn} disabled={busy||selected.status==="resolved"} onClick={()=>void action("resolve")}>Resolve</button>}</div></div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">{messages.map(m=><div key={m.id} className={`flex ${m.sender_type==="agent"?"justify-end":"justify-start"}`}><article className={`max-w-[85%] rounded-2xl p-3 ${m.sender_type==="agent"?"bg-amber-300/15":"bg-white/[.06]"}`}><p className="whitespace-pre-wrap break-words text-sm">{m.content}</p><time className="mt-2 block text-[10px] text-zinc-500">{new Date(m.created_at).toLocaleString()}</time></article></div>)}<div ref={end}/></div>
          <form onSubmit={send} className="flex gap-2 border-t border-white/10 p-3"><input value={draft} onChange={e=>setDraft(e.target.value)} maxLength={4000} placeholder="Reply to customer" className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black px-3 py-2"/><button className={btn} disabled={busy||!draft.trim()||selected.assigned_agent_id===null}>Send</button></form>
        </>:<div className="m-auto p-8 text-center text-zinc-500">Select an incoming conversation to review and respond.</div>}
      </main>
      <aside className="space-y-4 rounded-2xl border border-white/10 bg-black/30 p-4">
        <h2 className="font-semibold text-amber-200">Customer context</h2>
        {selected?<><div className="space-y-2 text-sm"><p className="text-zinc-400">Customer <span className="block break-all text-white">{selected.customer_email}</span></p><p className="text-zinc-400">Support reference <span className="block text-white">{selected.reference}</span></p><p className="text-zinc-400">Priority <span className="block capitalize text-white">{selected.priority}</span></p><p className="text-zinc-400">Related transaction <span className="block break-all text-white">{selected.transaction_reference||"Not linked"}</span></p></div>
          <form onSubmit={saveNote} className="space-y-2 border-t border-white/10 pt-4"><label className="text-sm font-medium">Internal note</label><textarea value={note} onChange={e=>setNote(e.target.value)} rows={4} maxLength={4000} className="w-full rounded-lg border border-white/10 bg-black p-3 text-sm" placeholder="Visible to support staff only"/><button className={btn} disabled={busy||!note.trim()}>Save internal note</button></form>
          <p className="text-xs text-zinc-500">Do not request the customer’s password, transaction PIN or OTP. Financial corrections remain in the authorized finance workflow.</p>
        </>:<p className="text-sm text-zinc-500">Conversation and transaction details appear here when selected.</p>}
      </aside>
    </div>
  </section>;
}
