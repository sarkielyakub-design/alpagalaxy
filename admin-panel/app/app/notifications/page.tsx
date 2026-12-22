"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { customerApi } from "@/lib/customer-api";

type Notice = { id: string; category: string; title: string; message: string; created_at: string;
  read_at: string | null; target_id?: string; target_kind?: string };
type Page = { items: Notice[]; next_before: string | null; unread_count: number };
const categories = ["account", "verification", "wallet", "withdrawal", "utility", "exchange", "refund", "security", "announcement"];
const button = "rounded border border-amber-300/50 px-3 py-2 text-amber-200 disabled:opacity-50";

export default function Notifications() {
  const [category, setCategory] = useState("");
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [announcements, setAnnouncements] = useState<boolean>();

  const load = useCallback(async (before?: string) => {
    setBusy(true);
    setError("");
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (before) query.set("before", before);
    try {
      const next = await customerApi<Page>("/notifications?" + query);
      setPage((old) => before && old ? { ...next, items: [...old.items, ...next.items] } : next);
      window.dispatchEvent(new Event("notifications-changed"));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Notifications unavailable.");
    } finally {
      setBusy(false);
    }
  }, [category]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void customerApi<{ announcements: boolean }>("/notification-preferences")
    .then((result) => setAnnouncements(result.announcements)).catch(() => undefined); }, []);

  async function update(path: string, init: RequestInit) {
    setBusy(true);
    try {
      await customerApi(path, init);
      await load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Update unavailable.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mx-auto max-w-4xl space-y-5">
    <h1 className="text-3xl font-semibold text-amber-300">Notifications</h1>
    <div className="flex flex-wrap items-center gap-3">
      <label>Category <select className="rounded bg-black p-2" value={category} disabled={busy}
        onChange={(event) => { setCategory(event.target.value); setPage(undefined); }}>
        <option value="">All categories</option>
        {categories.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      <button className={button} disabled={busy} onClick={() => void load()}>Refresh</button>
      <button className={button} disabled={busy || !page?.unread_count}
        onClick={() => void update("/notifications/read-all", {method: "POST"})}>Mark all as read</button>
      {page && <span>{page.unread_count} unread</span>}
    </div>
    {announcements !== undefined && <label className="flex gap-2">
      <input type="checkbox" checked={announcements} disabled={busy} onChange={(event) => {
        const value = event.target.checked;
        void customerApi("/notification-preferences", {method: "PUT", body: JSON.stringify({announcements: value})})
          .then(() => { setAnnouncements(value); return load(); }).catch((failure: Error) => setError(failure.message));
      }} />Show announcements</label>}
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Loading notifications...</p>}
    {!busy && page?.items.length === 0 && <p>No notifications in this category.</p>}
    {page?.items.map((item) => <article key={item.id} className="space-y-2 rounded-xl border border-white/15 p-4">
      <h2 className="font-semibold">{!item.read_at && <span className="mr-2 text-amber-300">Unread</span>}{item.title}</h2>
      <p className="whitespace-pre-wrap break-words">{item.message}</p>
      <p className="text-sm text-zinc-400">{item.category} · {new Date(item.created_at).toLocaleString()}</p>
      <div className="flex flex-wrap gap-2">
        {!item.read_at && <button className={button} disabled={busy}
          onClick={() => void update("/notifications/" + item.id + "/read", {method: "POST"})}>Mark as read</button>}
        {item.target_id && item.target_kind && <Link className={button}
          href={"/app/transactions/" + encodeURIComponent(item.target_kind) + "/" + encodeURIComponent(item.target_id)}>View receipt</Link>}
      </div>
    </article>)}
    {page?.next_before && <button className={button} disabled={busy}
      onClick={() => void load(page.next_before ?? undefined)}>Load older</button>}
  </section>;
}
