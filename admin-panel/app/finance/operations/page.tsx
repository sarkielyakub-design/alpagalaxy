"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { api, q } from "@/lib/api";

type Row = { id?: string; reference?: string; status: string; created_at?: string; environment?: string; amount_kobo?: string; total_kobo?: string };
const panel = "space-y-3 rounded-xl border border-white/15 p-5";
const button = "rounded border border-amber-300/50 px-3 py-2 text-amber-200 disabled:opacity-50";
const input = "rounded border border-white/20 bg-black p-2";

export default function OperationsPage() {
  const [rail, setRail] = useState<"deposits" | "withdrawals">("deposits");
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [kyc, setKyc] = useState<Row[]>([]);
  const [customer, setCustomer] = useState("");
  const [kycOffset, setKycOffset] = useState(0);
  const [paymentError, setPaymentError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [reportOffset, setReportOffset] = useState(0);

  const loadPayments = useCallback(async () => {
    setPaymentError("");
    try {
      setRows(await api<Row[]>("/admin/paystack/" + rail + q({offset})));
    } catch (error) {
      setRows([]);
      setPaymentError(error instanceof Error ? error.message : "Payment records unavailable.");
    }
  }, [rail, offset]);
  useEffect(() => { void loadPayments(); }, [loadPayments]);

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
      {paymentError ? <p role="alert">{paymentError}</p> : !rows.length && <p>No transactions on this page.</p>}
      {rows.map((row) => <div key={row.reference} className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-2">
        <p className="break-all">{row.reference} · {row.status} · {row.total_kobo ?? row.amount_kobo ?? "—"} kobo</p>
        <button className={button} disabled={busy || !row.reference} onClick={() => void reconcile(
          "/admin/paystack/" + rail + "/" + encodeURIComponent(row.reference ?? "") + "/reconcile", loadPayments)}>Reconcile</button>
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
