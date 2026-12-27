"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { api, q } from "@/lib/api";

type Status = "pending_review" | "verified" | "rejected" | "revoked";
type Beneficiary = {
  id: string;
  user_id: string;
  account_name: string;
  account_last4: string;
  bank_name: string;
  status: Status;
  review_reason?: string | null;
};

const statuses: Array<{ value: Status; label: string }> = [
  { value: "pending_review", label: "Pending review" },
  { value: "verified", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "revoked", label: "Revoked" },
];
const panel = "space-y-4 rounded-xl border border-white/15 bg-white/[0.02] p-5";
const field = "rounded border border-white/20 bg-black px-3 py-2 text-white";
const button = "rounded border border-amber-300/50 px-3 py-2 text-amber-200 disabled:opacity-50";

export default function BeneficiaryReviewPage() {
  const [status, setStatus] = useState<Status>("pending_review");
  const [offset, setOffset] = useState(0);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState<Beneficiary[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRows(await api<Beneficiary[]>(`/admin/paystack/beneficiaries${q({ status, offset, search: search || undefined })}`));
    } catch (cause) {
      setRows([]);
      setError(cause instanceof Error ? cause.message : "Beneficiary records are unavailable.");
    } finally {
      setLoading(false);
    }
  }, [offset, search, status]);

  useEffect(() => { void load(); }, [load]);

  async function review(event: FormEvent<HTMLFormElement>, row: Beneficiary, action: "approve" | "reject" | "revoke") {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusyId(row.id);
    setError("");
    setNotice("");
    try {
      await api(`/admin/paystack/beneficiaries/${encodeURIComponent(row.id)}/${action}`, {
        method: "POST",
        body: JSON.stringify(action === "approve" ? {
          confirmed_account_name: String(data.get("confirmed_account_name")).trim(),
          evidence_reference: String(data.get("evidence_reference")).trim(),
        } : { reason: String(data.get("reason")).trim() }),
      });
      setNotice(action === "approve" ? "Ownership review completed and customer notified." : action === "reject" ? "Beneficiary rejected and customer notified." : "Beneficiary approval revoked and customer notified.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Beneficiary review did not complete.");
    } finally {
      setBusyId(null);
    }
  }

  return <main className="mx-auto max-w-6xl space-y-5 p-5">
    <h1 className="text-3xl font-semibold text-amber-300">Beneficiary ownership review</h1>
    <p className="text-sm text-zinc-300">Only a super administrator can approve or reject a beneficiary. Bank name resolution alone does not prove ownership. Check independent evidence using the approved internal process, then record its reference. Do not enter identity document contents here.</p>
    <section className={panel}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="grid gap-1">Review status
          <select className={field} value={status} onChange={(event) => { setStatus(event.target.value as Status); setOffset(0); }}>
            {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <button className={button} disabled={loading} onClick={() => void load()}>Refresh queue</button>
      </div>
      <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); setOffset(0); setSearch(searchDraft.trim()); }}>
        <label className="grid min-w-60 flex-1 gap-1">Search customer, bank, account name, or last four digits
          <input className={field} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} maxLength={120} placeholder="Customer email or name, bank, account suffix" />
        </label>
        <button className={button} type="submit" disabled={loading}>Search</button>
        {search && <button className={button} type="button" onClick={() => { setSearchDraft(""); setSearch(""); setOffset(0); }}>Clear search</button>}
      </form>
      {notice && <p role="status" className="text-emerald-300">{notice}</p>}
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {loading && <p role="status">Loading beneficiaries…</p>}
      {!loading && !error && rows.length === 0 && <p>No beneficiaries in this status.</p>}
      {rows.map((row) => <article key={row.id} className="space-y-3 border-t border-white/10 pt-4">
        <div className="grid gap-1 sm:grid-cols-2">
          <p>Customer ID <span className="break-all">{row.user_id}</span></p>
          <p>Status <strong>{statuses.find((item) => item.value === row.status)?.label ?? row.status}</strong></p>
          <p>{row.account_name}</p>
          <p>{row.bank_name} · account ending {row.account_last4}</p>
          {row.review_reason && <p className="sm:col-span-2">Review reason {row.review_reason}</p>}
        </div>
        {row.status === "pending_review" && <>
          <form className="grid gap-2 sm:grid-cols-2" onSubmit={(event) => void review(event, row, "approve")}>
            <label className="grid gap-1">Confirmed bank-provided account name
              <input className={field} name="confirmed_account_name" defaultValue={row.account_name} required maxLength={180} />
            </label>
            <label className="grid gap-1">Reviewed evidence reference
              <input className={field} name="evidence_reference" required minLength={5} maxLength={100} pattern="[A-Za-z0-9._:/-]{5,100}" />
            </label>
            <button className={button} disabled={busyId !== null}>Approve after evidence review</button>
          </form>
          <form className="flex flex-wrap gap-2" onSubmit={(event) => void review(event, row, "reject")}>
            <label className="grid min-w-60 flex-1 gap-1">Rejection reason
              <input className={field} name="reason" required minLength={5} maxLength={500} />
            </label>
            <button className={button} disabled={busyId !== null}>Reject and notify customer</button>
          </form>
        </>}
        {row.status === "verified" && <form className="flex flex-wrap gap-2" onSubmit={(event) => void review(event, row, "revoke")}>
          <label className="grid min-w-60 flex-1 gap-1">Reason to revoke approval
            <input className={field} name="reason" required minLength={5} maxLength={500} />
          </label>
          <button className={button} disabled={busyId !== null}>Revoke approval and notify customer</button>
        </form>}
      </article>)}
      <div className="flex gap-2">
        <button className={button} disabled={loading || offset === 0} onClick={() => setOffset(Math.max(0, offset - 100))}>Previous</button>
        <button className={button} disabled={loading || rows.length < 100} onClick={() => setOffset(offset + 100)}>Next</button>
      </div>
    </section>
  </main>;
}
