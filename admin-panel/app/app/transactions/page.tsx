"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { customerApi } from "@/lib/customer-api";

type Row = { id: string; kind: string; reference: string; label: string; amount: string; currency: string; status: string; created_at: string };
type Page = { items: Row[]; next_offset: number | null };
const input = "rounded border border-white/20 bg-black p-2";
const button = "rounded border border-amber-300/50 px-3 py-2 text-amber-200 disabled:opacity-50";

export default function TransactionsPage() {
  const [filters, setFilters] = useState("");
  const [page, setPage] = useState<Page>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async (offset = 0) => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams(filters);
    params.set("offset", String(offset));
    try {
      const next = await customerApi<Page>("/customer/history?" + params);
      setPage((old) => offset && old ? { ...next, items: [...old.items, ...next.items] } : next);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Transaction history unavailable.");
    } finally {
      setLoading(false);
    }
  }, [filters]);
  useEffect(() => { void load(); }, [load]);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) params.set(key, value.trim());
    }
    if (params.toString() === filters) void load();
    else { setPage(undefined); setFilters(params.toString()); }
  }

  return <section className="mx-auto max-w-5xl space-y-5">
    <h1 className="text-3xl font-semibold text-amber-300">Transactions</h1>
    <form className="flex flex-wrap items-end gap-3 rounded-xl border border-white/15 p-4" onSubmit={apply}>
      <label className="grid">Search<input name="search" className={input} maxLength={100} placeholder="Reference or service" /></label>
      <label className="grid">Status<input name="status" className={input} maxLength={24} placeholder="e.g. completed" /></label>
      <label className="grid">From date<input type="date" name="start" className={input} /></label>
      <label className="grid">Before date<input type="date" name="end" className={input} /></label>
      <button className={button} disabled={loading}>Apply filters</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {loading && <p role="status">Loading transactions...</p>}
    {!loading && page?.items.length === 0 && <p>No transactions match these filters.</p>}
    {page?.items.map((row) => <Link key={row.kind + row.id} href={"/app/transactions/" + row.kind + "/" + row.id}
      className="flex flex-wrap justify-between gap-3 rounded-xl border border-white/15 p-4 hover:border-amber-300/50">
      <div className="min-w-0">
        <p className="font-semibold">{row.label.replaceAll("_", " ")}</p>
        <p className="break-all text-sm text-zinc-400">{row.reference}</p>
      </div>
      <div className="text-right"><p>{row.currency} {row.amount}</p><p className="text-sm text-zinc-400">
        {row.status.replaceAll("_", " ")} · {new Date(row.created_at).toLocaleDateString()}</p></div>
    </Link>)}
    {page?.next_offset != null && <button className={button} disabled={loading} onClick={() => void load(page.next_offset!)}>Load more</button>}
  </section>;
}
