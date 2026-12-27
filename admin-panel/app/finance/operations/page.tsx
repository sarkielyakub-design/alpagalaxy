"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { api, q } from "@/lib/api";

type Row = { id?: string; reference?: string; status: string; created_at?: string; environment?: string; amount_kobo?: string | number; total_kobo?: string | number;
  total_debit_kobo?: number; fee_kobo?: number; provider_status?: string; transfer_code?: string;
  provider_id?: number; user_id?: string; checked_at?: string; refund_transaction_id?: string | null };
type Beneficiary = { id: string; user_id: string; account_name: string; account_last4: string; bank_name: string; status: string };
type Liquidity = { status: "available" | "low" | "disabled" | "unavailable"; currency: string; available_balance_kobo?: number;
  reserved_outflow_kobo?: number; provider_reserve_fee_kobo?: number | null; withdrawals_enabled: boolean };
const panel = "space-y-3 rounded-xl border border-white/15 p-5";
const button = "rounded border border-amber-300/50 px-3 py-2 text-amber-200 disabled:opacity-50";
const input = "rounded border border-white/20 bg-black p-2";

export default function OperationsPage() {
  const [rail, setRail] = useState<"deposits" | "withdrawals">("deposits");
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [liquidity, setLiquidity] = useState<Liquidity>();
  const [pendingBeneficiaries, setPendingBeneficiaries] = useState<Beneficiary[]>([]);
  const [kyc, setKyc] = useState<Row[]>([]);
  const [customer, setCustomer] = useState("");
  const [kycOffset, setKycOffset] = useState(0);
  const [paymentError, setPaymentError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reportOffset, setReportOffset] = useState(0);
  const [withdrawalFilter, setWithdrawalFilter] = useState({
    reference: "", user_id: "", status: "", start: "", end: "",
    minimum_amount_kobo: "", maximum_amount_kobo: "",
  });

  const loadPayments = useCallback(async () => {
    setPaymentError("");
    try {
      const filters = rail === "withdrawals" ? {
        ...withdrawalFilter,
        start: withdrawalFilter.start ? new Date(withdrawalFilter.start).toISOString() : "",
        end: withdrawalFilter.end ? new Date(withdrawalFilter.end).toISOString() : "",
      } : {};
      setRows(await api<Row[]>("/admin/paystack/" + rail + q({offset, ...filters})));
    } catch (error) {
      setRows([]);
      setPaymentError(error instanceof Error ? error.message : "Payment records unavailable.");
    }
  }, [rail, offset, withdrawalFilter]);
  useEffect(() => { void loadPayments(); }, [loadPayments]);

  const loadLiquidity = useCallback(async () => {
    try { setLiquidity(await api<Liquidity>("/admin/paystack/withdrawals/liquidity")); }
    catch { setLiquidity({status: "unavailable", currency: "NGN", withdrawals_enabled: false}); }
  }, []);
  useEffect(() => {
    if (rail !== "withdrawals") return;
    void loadLiquidity();
    const timer = window.setInterval(() => void loadLiquidity(), 30_000);
    return () => window.clearInterval(timer);
  }, [rail, loadLiquidity]);

  const loadBeneficiaries = useCallback(async () => {
    setPendingBeneficiaries(await api<Beneficiary[]>("/admin/paystack/beneficiaries" + q({status: "pending_review"})));
  }, []);
  useEffect(() => { void loadBeneficiaries().catch((error: Error) => setNotice(error.message)); }, [loadBeneficiaries]);

  async function reviewBeneficiary(event: FormEvent<HTMLFormElement>, item: Beneficiary, action: "approve" | "reject") {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true); setNotice("");
    try {
      await api(`/admin/paystack/beneficiaries/${encodeURIComponent(item.id)}/${action}`, {
        method: "POST",
        body: JSON.stringify(action === "approve" ? {
          confirmed_account_name: String(fields.get("confirmed_account_name")).trim(),
          evidence_reference: String(fields.get("evidence_reference")).trim(),
        } : { reason: String(fields.get("reason")).trim() }),
      });
      setNotice(action === "approve" ? "Ownership evidence recorded and beneficiary approved." : "Beneficiary rejected and customer notified.");
      await loadBeneficiaries();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Beneficiary review failed.");
    } finally { setBusy(false); }
  }

  const loadKyc = useCallback(async () => {
    if (!customer) return;
    setKyc(await api<Row[]>("/kyc/users/" + encodeURIComponent(customer) + "/attempts" + q({offset: kycOffset})));
  }, [customer, kycOffset]);
  useEffect(() => { void loadKyc().catch((error: Error) => setNotice(error.message)); }, [loadKyc]);

  async function reconcile(path: string, refresh: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      const options = {method: "POST", ...(path.includes("/paystack/deposits/") ? {body: JSON.stringify({reason: "Operator requested provider verification"})} : {})};
      await api(path, options);
      await refresh();
      setNotice("Provider status checked.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Reconciliation unavailable.");
    } finally {
      setBusy(false);
    }
  }

  async function exportReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const csv = await api<string>("/admin/finance/reports/journals.csv" + q({start: String(data.get("start")),
        end: String(data.get("end")), offset: reportOffset}));
      const url = URL.createObjectURL(new Blob([csv], {type: "text/csv"}));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "journals.csv";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Export unavailable.");
    }
  }

  async function exportWithdrawals() {
    try {
      const csv = await api<string>("/admin/paystack/withdrawals/export.csv" + q({
        ...withdrawalFilter,
        start: withdrawalFilter.start ? new Date(withdrawalFilter.start).toISOString() : "",
        end: withdrawalFilter.end ? new Date(withdrawalFilter.end).toISOString() : "",
      }));
      const url = URL.createObjectURL(new Blob([csv], {type: "text/csv"}));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "customer-withdrawals.csv";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Withdrawal export unavailable.");
    }
  }

  async function recoverWithdrawal(event: FormEvent<HTMLFormElement>, row: Row) {
    event.preventDefault();
    if (!row.reference) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true); setNotice("");
    try {
      await api(`/admin/paystack/withdrawals/${encodeURIComponent(row.reference)}/recover-failed`, {
        method: "POST", body: JSON.stringify({
          reason: String(fields.get("reason")).trim(),
          provider_evidence_reference: String(fields.get("provider_evidence_reference")).trim(),
        }),
      });
      await Promise.all([loadPayments(), loadLiquidity()]);
      setNotice("Evidence-backed withdrawal recovery was recorded through the ledger and audit log.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Withdrawal recovery was not completed."); }
    finally { setBusy(false); }
  }

  async function retrySameReference(event: FormEvent<HTMLFormElement>, row: Row) {
    event.preventDefault();
    if (!row.reference) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true); setNotice("");
    try {
      await api(`/admin/paystack/withdrawals/${encodeURIComponent(row.reference)}/retry`, {
        method: "POST", body: JSON.stringify({
          reason: String(fields.get("reason")).trim(),
          provider_evidence_reference: String(fields.get("provider_evidence_reference")).trim(),
        }),
      });
      await Promise.all([loadPayments(), loadLiquidity()]);
      setNotice("The same Paystack transfer reference was retried and audited.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Same-reference retry was not completed."); }
    finally { setBusy(false); }
  }

  return <main className="mx-auto max-w-6xl space-y-5 p-5">
    <h1 className="text-3xl font-semibold text-amber-300">Provider operations</h1>
    <nav className="flex flex-wrap gap-4 text-amber-200">
      <Link href="/finance">Company finances</Link>
      <Link href="/finance/accounting">Disputes and independent approvals</Link>
      <Link href="/finance/utilities">Utilities</Link><Link href="/changenow">Cryptocurrency</Link>
      <Link href="/audit">Audit history</Link>
    </nav>
    {notice && <p role="status">{notice}</p>}
    <section className={panel}>
      <h2 className="text-xl font-semibold">Beneficiary ownership review</h2>
      <p className="text-sm text-zinc-400">A bank-resolved account name is not proof of customer ownership. Record independent evidence before approval.</p>
      {!pendingBeneficiaries.length && <p>No beneficiaries are waiting for review.</p>}
      {pendingBeneficiaries.map((item) => <article key={item.id} className="space-y-3 border-t border-white/10 pt-3">
        <p className="break-all">Customer {item.user_id} · {item.account_name} · {item.bank_name} · account ending {item.account_last4}</p>
        <form className="grid gap-2 sm:grid-cols-2" onSubmit={(event) => void reviewBeneficiary(event, item, "approve")}>
          <label className="grid gap-1">Confirmed account name<input className={input} name="confirmed_account_name" defaultValue={item.account_name} required maxLength={180} /></label>
          <label className="grid gap-1">Ownership evidence reference<input className={input} name="evidence_reference" required minLength={5} maxLength={100} pattern="[A-Za-z0-9._:/-]{5,100}" /></label>
          <button className={button} disabled={busy}>Approve after evidence review</button>
        </form>
        <form className="flex flex-wrap gap-2" onSubmit={(event) => void reviewBeneficiary(event, item, "reject")}>
          <label className="min-w-60 flex-1">Rejection reason<input className={input} name="reason" required minLength={5} maxLength={500} /></label>
          <button className={button} disabled={busy}>Reject and notify customer</button>
        </form>
      </article>)}
      <button className={button} disabled={busy} onClick={() => void loadBeneficiaries().catch((error: Error) => setNotice(error.message))}>Refresh review queue</button>
    </section>
    <section className={panel}>
      <h2 className="text-xl font-semibold">BytID verification history</h2>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
        event.preventDefault(); setNotice(""); setKyc([]);
        const id = String(new FormData(event.currentTarget).get("customer")).trim();
        if (id === customer && kycOffset === 0) { void loadKyc().catch((error: Error) => setNotice(error.message)); }
        setCustomer(id); setKycOffset(0);
      }}>
        <label>Customer ID <input className={input} name="customer" required pattern="[0-9a-fA-F\x2D]{36}" /></label>
        <button className={button}>Load attempts</button>
        {customer && <button type="button" className={button} disabled={busy}
          onClick={() => void reconcile("/kyc/users/" + encodeURIComponent(customer) + "/reconcile", loadKyc)}>Check BytID status</button>}
      </form>
      {customer && !kyc.length && <p>No attempts on this page.</p>}
      {kyc.map((row) => <p key={row.id} className="break-all">{row.status} · {row.environment} · {row.created_at} · {row.id}</p>)}
      <button className={button} disabled={kycOffset === 0} onClick={() => setKycOffset(kycOffset - 50)}>Previous</button>{" "}
      <button className={button} disabled={kyc.length < 50} onClick={() => setKycOffset(kycOffset + 50)}>Next</button>
    </section>
    <section className={panel}>
      <h2 className="text-xl font-semibold">Paystack transactions</h2>
      <label>Transaction type <select className={input} value={rail} onChange={(event) => {
        setRail(event.target.value as typeof rail); setOffset(0); setRows([]);
      }}><option value="deposits">Deposits</option><option value="withdrawals">Withdrawals</option></select></label>
      {rail === "withdrawals" && <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {liquidity && <div className={`sm:col-span-2 lg:col-span-4 rounded border p-3 ${liquidity.status === "available" ? "border-emerald-400/40" : "border-amber-300/50"}`} role="status" aria-live="polite">
          <strong>Paystack transfer liquidity · {liquidity.status}</strong>
          <p>{liquidity.status === "unavailable" ? "Provider balance could not be verified. New withdrawals must remain stopped." :
            `Available ${liquidity.available_balance_kobo === undefined ? "—" : `₦${(liquidity.available_balance_kobo / 100).toLocaleString("en-NG", {minimumFractionDigits: 2})}`} · ` +
            `reserved ${liquidity.reserved_outflow_kobo === undefined ? "—" : `₦${(liquidity.reserved_outflow_kobo / 100).toLocaleString("en-NG", {minimumFractionDigits: 2})}`}`}</p>
        </div>}
        <label>Reference prefix<input className={input} value={withdrawalFilter.reference} maxLength={100} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, reference: event.target.value}));
        }} /></label>
        <label>Customer ID<input className={input} value={withdrawalFilter.user_id} maxLength={36} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, user_id: event.target.value}));
        }} /></label>
        <label>Status<select className={input} value={withdrawalFilter.status} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, status: event.target.value}));
        }}><option value="">All statuses</option>{["queued", "unknown", "pending", "approval_required", "provider_review", "completed", "failed", "reversed", "conflict"].map((status) => <option key={status}>{status}</option>)}</select></label>
        <label>Created from<input className={input} type="datetime-local" value={withdrawalFilter.start} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, start: event.target.value}));
        }} /></label>
        <label>Created before<input className={input} type="datetime-local" value={withdrawalFilter.end} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, end: event.target.value}));
        }} /></label>
        <label>Minimum amount (kobo)<input className={input} type="number" min="0" step="1" value={withdrawalFilter.minimum_amount_kobo} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, minimum_amount_kobo: event.target.value}));
        }} /></label>
        <label>Maximum amount (kobo)<input className={input} type="number" min="0" step="1" value={withdrawalFilter.maximum_amount_kobo} onChange={(event) => {
          setOffset(0); setWithdrawalFilter((current) => ({...current, maximum_amount_kobo: event.target.value}));
        }} /></label>
        <button className={button} onClick={() => void exportWithdrawals()}>Export filtered withdrawals</button>
      </div>}
      {paymentError ? <p role="alert">{paymentError}</p> : !rows.length && <p>No transactions on this page.</p>}
      {rows.map((row) => <div key={row.reference} className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-2">
        <div className="min-w-0 break-all"><p>{row.reference} · {row.status} · {rail === "withdrawals" ?
          `principal ${row.amount_kobo ?? "—"} kobo · fee ${row.fee_kobo ?? "—"} kobo · total debit ${row.total_debit_kobo ?? "—"} kobo` :
          `${row.total_kobo ?? row.amount_kobo ?? "—"} kobo`}</p>
          {rail === "withdrawals" && <p className="text-xs text-zinc-400">Customer {row.user_id ?? "—"} · provider {row.provider_status ?? "unconfirmed"} · transfer {row.transfer_code ?? "not assigned"} · refund {row.refund_transaction_id ?? "none"} · checked {row.checked_at ?? "never"}</p>}
          {rail === "withdrawals" && row.status === "unknown" && <p className="text-xs text-amber-200">Provider outcome is unknown. A missing transfer record alone does not prove failure. Do not resubmit without verified provider evidence.</p>}
        </div>
        <button className={button} disabled={busy || !row.reference} onClick={() => void reconcile(
          "/admin/paystack/" + rail + "/" + encodeURIComponent(row.reference ?? "") + "/reconcile", loadPayments)}>Reconcile</button>
        {rail === "withdrawals" && ["unknown", "provider_review"].includes(row.status) && !row.provider_id && <form className="basis-full grid gap-2 rounded border border-amber-300/30 p-3 sm:grid-cols-3" onSubmit={(event) => void recoverWithdrawal(event, row)}>
          <label className="grid gap-1">Provider evidence reference<input className={input} name="provider_evidence_reference" required minLength={5} maxLength={120} pattern="[A-Za-z0-9._:/-]{5,120}" /></label>
          <label className="grid gap-1">Investigation reason<input className={input} name="reason" required minLength={5} maxLength={500} /></label>
          <button className={button} disabled={busy}>Recover only with confirmed provider non-acceptance</button>
          <p className="text-xs text-amber-200 sm:col-span-3">A provider 404 by itself is not evidence of non-acceptance. This action requires separately verified provider evidence and records the administrator decision.</p>
        </form>}
        {rail === "withdrawals" && ["unknown", "provider_review"].includes(row.status) && !row.provider_id && <form className="basis-full grid gap-2 rounded border border-white/10 p-3 sm:grid-cols-3" onSubmit={(event) => void retrySameReference(event, row)}>
          <label className="grid gap-1">Provider evidence reference<input className={input} name="provider_evidence_reference" required minLength={5} maxLength={120} pattern="[A-Za-z0-9._:/-]{5,120}" /></label>
          <label className="grid gap-1">Retry reason<input className={input} name="reason" required minLength={5} maxLength={500} /></label>
          <button className={button} disabled={busy || !liquidity?.withdrawals_enabled || liquidity.status !== "available"}>Retry same provider reference</button>
          <p className="text-xs text-zinc-400 sm:col-span-3">The retry uses the original idempotency reference. It is disabled until Paystack liquidity is verified and a super administrator provides independently confirmed provider evidence.</p>
        </form>}
      </div>)}
      <button className={button} disabled={offset === 0} onClick={() => setOffset(offset - 100)}>Previous</button>{" "}
      <button className={button} disabled={rows.length < 100} onClick={() => setOffset(offset + 100)}>Next</button>
    </section>
    <section className={panel}>
      <h2 className="text-xl font-semibold">Journal export</h2>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => void exportReport(event)}>
        <label className="grid">UTC start date<input className={input} type="date" name="start" required /></label>
        <label className="grid">UTC end date (exclusive)<input className={input} type="date" name="end" required /></label>
        <label className="grid">Row offset<input className={input} type="number" value={reportOffset} min={0} step={1000} onChange={(event) => setReportOffset(Number(event.target.value))} /></label>
        <button className={button}>Download journal CSV</button>
      </form>
    </section>
  </main>;
}
