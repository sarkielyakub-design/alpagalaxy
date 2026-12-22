"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { api, q } from "@/lib/api";

type Statement = Record<string, string | boolean | null>;
type Activity = {
  series: { date: string; service_revenue?: string; provider_cost?: string; company_expense?: string }[];
  expenses: { category: string; amount_kobo: string }[];
};
type Journal = { reference: string; kind: string; description: string; posted_at: string };
type Receipt = Journal & { entries: { account: string; direction: string; amount_kobo: string }[] };
type FinanceRequest = {
  id: string; kind: string; state: string; description: string; amount_kobo: string;
  decision_allowed: boolean; release_allowed?: boolean; evidence?: string; decision_reason?: string;
};
type Utility = { reference: string; product: string; status: string; total_kobo: number; provider_id?: string };

const metrics = [
  ["treasury_available_kobo", "Available company treasury"],
  ["treasury_reserved_kobo", "Company withdrawal holds"],
  ["revenue_kobo", "Service revenue"],
  ["provider_cost_kobo", "Provider costs"],
  ["gross_profit_kobo", "Gross profit"],
  ["expenses_kobo", "Operating expenses"],
  ["provider_prepaid_kobo", "Provider prepaid balance"],
  ["pending_settlement_kobo", "Restricted pending settlements"],
  ["company_pending_settlement_kobo", "Company pending settlements"],
  ["restricted_funds_kobo", "Restricted funds"],
  ["refund_liability_kobo", "Refund liabilities"],
  ["journal_customer_liability_kobo", "Customer liability in new ledger"],
  ["utility_reservations_kobo", "Customer utility reservations"],
];
const categories = ["operations", "personnel", "technology", "compliance", "marketing", "other"];
const panel = "rounded-2xl border border-white/15 bg-white/[0.025] p-5";
const input = "mt-1 w-full rounded-lg border border-white/20 bg-black px-3 py-2";
const button = "rounded-lg border border-amber-300/50 px-3 py-2 text-sm font-semibold text-amber-200 disabled:opacity-50";

function money(value: string | number) {
  const amount = BigInt(value);
  const absolute = amount < BigInt(0) ? -amount : amount;
  const fraction = String(absolute % BigInt(100)).padStart(2, "0");
  return `${amount < BigInt(0) ? "-" : ""}NGN ${(absolute / BigInt(100)).toLocaleString()}.${fraction}`;
}

export default function FinancePage() {
  const [statement, setStatement] = useState<Statement>();
  const [activity, setActivity] = useState<Activity>();
  const [journals, setJournals] = useState<Journal[]>([]);
  const [requests, setRequests] = useState<FinanceRequest[]>([]);
  const [utilities, setUtilities] = useState<Utility[]>([]);
  const [receipt, setReceipt] = useState<Receipt>();
  const [recovery, setRecovery] = useState<{ order: string; proposal: string }>();
  const [kind, setKind] = useState("expense");
  const [filter, setFilter] = useState("");
  const [offset, setOffset] = useState(0);
  const [days, setDays] = useState(30);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [review, setReview] = useState<{ id: string; action: "approve" | "reject" | "release" }>();
  const attempt = useRef<{ id: string; signature: string }>();

  const load = useCallback(async () => {
    const [report, graph, entries, pending, orders] = await Promise.all([
      api<Statement>("/admin/finance/statement"),
      api<Activity>("/admin/finance/activity" + q({ days })),
      api<Journal[]>("/admin/finance/journals" + q({ kind: filter, offset })),
      api<FinanceRequest[]>("/admin/finance/requests"),
      api<Utility[]>("/admin/utilities/purchases"),
    ]);
    setStatement(report);
    setActivity(graph);
    setJournals(entries);
    setRequests(pending);
    setUtilities(orders);
  }, [days, filter, offset]);

  function showError(error: unknown) {
    setMessage(error instanceof Error ? error.message : "The finance request failed.");
  }

  useEffect(() => { void load().catch(showError); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const draft = {
      kind,
      amount_kobo: kind === "expense_reversal" ? 0 : Number(fields.get("amount")),
      description: String(fields.get("description")),
      category: kind === "expense" ? String(fields.get("category")) : null,
      evidence: kind === "withdrawal" ? null : String(fields.get("evidence")),
    };
    const signature = JSON.stringify(draft);
    if (attempt.current?.signature !== signature) {
      attempt.current = { signature, id: crypto.randomUUID() };
    }
    const body = { ...draft, id: attempt.current.id };
    setBusy(true);
    setMessage("");
    try {
      await api("/admin/finance/requests", { method: "POST", body: JSON.stringify(body) });
      attempt.current = undefined;
      form.reset();
      setMessage("Request sent for independent approval.");
      await load();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function decide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!review) return;
    const reason = new FormData(event.currentTarget).get("reason");
    setBusy(true);
    setMessage("");
    try {
      const releasing = review.action === "release";
      await api(`/admin/finance/requests/${review.id}/${releasing ? "release" : "decision"}`, {
        method: "POST",
        body: JSON.stringify(releasing ? { evidence: reason } : { approve: review.action === "approve", reason }),
      });
      setReview(undefined);
      await load();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function recover(event: FormEvent<HTMLFormElement>, order: string, approve: boolean) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const path = `/admin/utilities/purchases/${order}/recovery`;
    setBusy(true); setMessage("");
    try {
      if (approve) {
        const proposal = String(fields.get("proposal"));
        await api(path + "/" + encodeURIComponent(proposal) + "/approve", { method: "POST" });
        setMessage("Provider reference verified and bound. Check provider status to reconcile.");
        await load();
      } else {
        const result = await api<{ proposal: string }>(path, {
          method: "POST",
          body: JSON.stringify({ provider_reference: fields.get("reference"), evidence_reference: fields.get("evidence") }),
        });
        setRecovery({ order, proposal: result.proposal });
      }
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function openReceipt(reference: string) {
    void api<Receipt>("/admin/finance/journals/" + encodeURIComponent(reference)).then(setReceipt).catch(showError);
  }

  const peak = activity?.series.reduce((max, item) => {
    const revenue = BigInt(item.service_revenue ?? 0);
    return revenue > max ? revenue : max;
  }, BigInt(0)) ?? BigInt(0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-amber-300">Company finances</h1>
      <Link className="text-amber-300" href="/finance/utilities">Utility catalogue and purchases</Link>
          <p className="mt-1 text-sm text-zinc-400">NGN general ledger and treasury approvals</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className={button} href="/finance/announcements">Announcements</Link>
          <Link className={button} href="/finance/operations">Provider operations</Link>
          <Link className={button} href="/finance/accounting">Accounting approvals</Link>
          <Link className={button} href="/finance/reconciliation">Reconciliation and exports</Link>
          <button className={button} onClick={() => void load().catch(showError)}>Refresh</button>
        </div>
      </header>
      {message && <p role="status" className="text-amber-200">{message}</p>}
      {statement && <>
        {!statement.treasury_reconciled && (
          <p className={panel}>Treasury becomes available after independent approval of the opening reconciliation.</p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(([key, label]) => (
            <section key={key} className={panel}>
              <h2 className="text-sm text-zinc-400">{label}</h2>
              <p className="mt-2 text-lg font-semibold">{statement[key] == null ? "Unreconciled" : money(String(statement[key]))}</p>
            </section>
          ))}
        </div>
      </>}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={panel}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Revenue by day</h2>
            <select aria-label="Reporting period" value={days} onChange={(event) => setDays(Number(event.target.value))}
              className="rounded border border-white/20 bg-black p-2">
              {[7, 30, 90].map((value) => <option key={value} value={value}>{value} days</option>)}
            </select>
          </div>
          {!activity?.series.length && <p className="mt-4 text-zinc-400">No postings for this period.</p>}
          <ul className="mt-4 space-y-3">
            {activity?.series.map((item) => (
              <li key={item.date}>
                <div className="flex justify-between text-sm"><span>{item.date}</span><span>{money(item.service_revenue ?? "0")}</span></div>
                {peak > BigInt(0) && <div aria-hidden className="h-2 rounded bg-amber-300"
                  style={{ width: `${Number(BigInt(item.service_revenue ?? 0) * BigInt(100) / peak)}%` }} />}
              </li>
            ))}
          </ul>
          <h3 className="mt-5 font-semibold">Expenses by category</h3>
          {activity?.expenses.length ? activity.expenses.map((row) => (
            <p className="mt-2 flex justify-between capitalize" key={row.category}>
              <span>{row.category}</span><span>{money(row.amount_kobo)}</span>
            </p>
          )) : <p className="mt-2 text-zinc-400">No expense postings.</p>}
        </section>
        <section className={panel}>
          <h2 className="text-lg font-semibold">New finance request</h2>
          <p className="mt-1 text-sm text-zinc-400">External payouts are disabled. Approved company withdrawals reserve funds internally.</p>
          <form className="mt-4 space-y-3" onSubmit={submit}>
            <label className="block">Request type
              <select className={input} value={kind} onChange={(event) => setKind(event.target.value)}>
                <option value="expense">Internal expense debit</option>
                <option value="withdrawal">Company withdrawal reservation</option>
                <option value="opening">Reconciled company treasury opening</option>
                <option value="expense_reversal">Reverse an expense journal</option>
              </select>
            </label>
            {kind !== "expense_reversal" && <label className="block">Amount in kobo
              <input className={input} name="amount" type="number" required min={kind === "opening" ? 0 : 1} max={1000000000000000} step="1" />
            </label>}
            {kind === "expense" && <label className="block">Category
              <select className={input} name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select>
            </label>}
            <label className="block">Description
              <input className={input} name="description" required minLength={5} maxLength={500} />
            </label>
            {kind !== "withdrawal" && <label className="block">{kind === "expense_reversal" ? "Original receipt reference" : "Reconciliation evidence reference"}
              <input className={input} name="evidence" required minLength={5} maxLength={150} />
            </label>}
            <button className={button} disabled={busy}>Request approval</button>
          </form>
        </section>
      </div>
      <section className={panel}>
        <h2 className="text-lg font-semibold">Approval history</h2>
        {!requests.length && <p className="mt-3 text-zinc-400">No finance requests.</p>}
        {requests.map((item) => (
          <div className="mt-3 border-t border-white/10 pt-3" key={item.id}>
            <p className="font-semibold">{item.description}</p>
            <p className="text-sm text-zinc-400">{item.kind.replaceAll("_", " ")} · {money(item.amount_kobo)} · {item.state.replaceAll("_", " ")}</p>
            {item.evidence && <p className="break-all text-sm text-zinc-400">Evidence {item.evidence}</p>}
            {item.decision_reason && <p className="text-sm text-zinc-400">{item.decision_reason}</p>}
            {item.decision_allowed && <div className="mt-2 flex gap-2">
              <button className={button} onClick={() => setReview({ id: item.id, action: "approve" })}>Approve</button>
              <button className={button} onClick={() => setReview({ id: item.id, action: "reject" })}>Reject</button>
            </div>}
            {item.release_allowed && <button className={button + " mt-2"} onClick={() => setReview({ id: item.id, action: "release" })}>Release hold</button>}
            {review?.id === item.id && (
              <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={decide}>
                <label>{review.action === "release" ? "Cancellation evidence" : "Review reason"}
                  <input className={input} name="reason" minLength={5} maxLength={review.action === "release" ? 150 : 500} required />
                </label>
                <button className={button} disabled={busy}>
                  {review.action === "release" ? "Confirm release" : review.action === "approve" ? "Confirm approval" : "Confirm rejection"}
                </button>
              </form>
            )}
          </div>
        ))}
      </section>
      <section className={panel}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold">Journal history</h2>
          <label>Filter by journal kind
            <input className={input} maxLength={40} value={filter} onChange={(event) => { setOffset(0); setFilter(event.target.value); }} />
          </label>
        </div>
        {!journals.length && <p className="mt-3 text-zinc-400">No matching journals.</p>}
        {journals.map((item) => (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3" key={item.reference}>
            <div><p>{item.description}</p><p className="text-sm text-zinc-400">{item.kind} · {new Date(item.posted_at).toLocaleString()}</p></div>
            <button className={button} onClick={() => openReceipt(item.reference)}>View receipt</button>
          </div>
        ))}
        <div className="mt-3 flex gap-2">
          {offset > 0 && <button className={button} onClick={() => setOffset(offset - 50)}>Previous</button>}
          {journals.length === 50 && <button className={button} onClick={() => setOffset(offset + 50)}>Next</button>}
        </div>
        {receipt && <div className="mt-4 rounded-lg bg-black/40 p-4">
          <h3 className="font-semibold">Internal journal receipt</h3>
          <p className="break-all text-sm text-zinc-400">{receipt.reference}</p>
          {receipt.entries.map((entry) => <p className="mt-2 flex flex-wrap justify-between text-sm" key={entry.account}>
            <span>{entry.account.replaceAll("_", " ")} · {entry.direction}</span><span>{money(entry.amount_kobo)}</span>
          </p>)}
          <button className={button + " mt-3"} onClick={() => setReceipt(undefined)}>Close receipt</button>
        </div>}
      </section>
      <section className={panel}>
        <h2 className="text-lg font-semibold">Utility reconciliation</h2>
        {!utilities.length && <p className="mt-3 text-zinc-400">No purchase attempts.</p>}
        {utilities.map((order) => (
          <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3" key={order.reference}>
            <div><p>{order.product} · {money(order.total_kobo)}</p><p className="text-sm text-zinc-400">{order.status} · {order.reference}</p></div>
            {!order.provider_id && ["dispatching", "uncertain"].includes(order.status) && (
              <details className="w-full">
                <summary className="cursor-pointer text-amber-200">Recover missing provider reference</summary>
                <form className="mt-3 grid gap-2 sm:grid-cols-3" onSubmit={(event) => void recover(event, order.reference, false)}>
                  <label>Provider reference<input className={input} name="reference" maxLength={120} required /></label>
                  <label>Evidence reference<input className={input} name="evidence" minLength={5} maxLength={150} required /></label>
                  <button className={button + " self-end"} disabled={busy}>Propose recovery</button>
                </form>
                {recovery?.order === order.reference && <p className="mt-2 break-all">Proposal {recovery.proposal} requires independent approval.</p>}
                <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(event) => void recover(event, order.reference, true)}>
                  <label>Proposal ID<input className={input} name="proposal" minLength={36} maxLength={36} required /></label>
                  <button className={button} disabled={busy}>Approve verified reference</button>
                </form>
              </details>
            )}
            {order.provider_id && ["pending", "uncertain"].includes(order.status) && (
              <button className={button} onClick={() => void api(`/admin/utilities/purchases/${order.reference}/reconcile`, {
                method: "POST",
              }).then(load).catch(showError)}>Check provider status</button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
