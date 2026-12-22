"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

type Row = { id: string; title: string; message: string; audience: string; published_at?: string; expires_at?: string };
const button = "rounded border border-amber-300/50 px-3 py-2 disabled:opacity-50";
const input = "mt-1 w-full rounded border border-white/20 bg-black p-2";

export default function Announcements() {
  const [rows, setRows] = useState<Row[]>([]);
  const [offset, setOffset] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setRows(await api<Row[]>("/admin/announcements?offset=" + offset));
  }, [offset]);
  useEffect(() => { void load().catch((error: Error) => setMessage(error.message)); }, [load]);

  async function send(path: string, data?: object) {
    setBusy(true);
    try {
      await api(path, { method: "POST", ...(data ? {body: JSON.stringify(data)} : {}) });
      setMessage(data ? "Draft saved." : "Announcement published.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Announcement request failed.");
    } finally {
      setBusy(false);
    }
  }

  function draft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const expires = String(data.get("expires") ?? "");
    void send("/admin/announcements", {
      title: data.get("title"), message: data.get("message"), audience: data.get("audience"),
      expires_at: expires ? new Date(expires).toISOString() : null,
    });
  }

  return <section className="mx-auto max-w-5xl space-y-5 p-5">
    <h1 className="text-3xl font-semibold text-amber-300">System announcements</h1>
    <form className="grid gap-3 rounded-xl border border-white/15 p-5 sm:grid-cols-2" onSubmit={draft}>
      <label className="sm:col-span-2">Title<input className={input} name="title" required minLength={3} maxLength={120} /></label>
      <label className="sm:col-span-2">Message<textarea className={input} name="message" required minLength={3} maxLength={1200} /></label>
      <label>Audience<select className={input} name="audience"><option value="all">All active customers</option><option value="verified">BytID-approved customers</option></select></label>
      <label>Expiration (optional)<input className={input} type="datetime-local" name="expires" /></label>
      <button className={button} disabled={busy}>Save draft</button>
    </form>
    {message && <p role="status">{message}</p>}
    {!rows.length && <p>No announcements on this page.</p>}
    {rows.map((row) => <article className="space-y-2 rounded-xl border border-white/15 p-5" key={row.id}>
      <h2 className="font-semibold">{row.title}</h2>
      <p className="whitespace-pre-wrap break-words">{row.message}</p>
      <p>{row.published_at ? "Published " + new Date(row.published_at).toLocaleString() : "Draft"} · {row.audience}</p>
      {row.expires_at && <p>Expires {new Date(row.expires_at).toLocaleString()}</p>}
      {!row.published_at && <button className={button} disabled={busy} onClick={() => {
        if (window.confirm("Publish this announcement to the selected audience?")) void send("/admin/announcements/" + row.id + "/publish");
      }}>Publish</button>}
    </article>)}
    <div className="flex gap-3">
      <button className={button} disabled={offset === 0} onClick={() => setOffset(offset - 50)}>Previous</button>
      <button className={button} disabled={rows.length < 50} onClick={() => setOffset(offset + 50)}>Next</button>
    </div>
  </section>;
}
