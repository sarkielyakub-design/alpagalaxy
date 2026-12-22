"use client";

import { useCallback, useEffect, useState } from "react";
import { api, q } from "@/lib/api";

type Report = {
  snapshot_at: string; day_utc: string; final_day: boolean; customer_wallet_gap_kobo: string;
  snapshot_kobo: Record<string, string>; journal_snapshot_kobo: Record<string, string>;
  counts: Record<string, number>;
  discrepancies: { kind: string; reference: string; recorded_kobo?: string; observed_kobo?: string }[];
  closed_day_accounts: { account: string; opening_signed_kobo: string; movement_signed_kobo: string; closing_signed_kobo: string }[];
};
const panel = "rounded-2xl border border-white/15 bg-white/[0.025] p-5";
const button = "rounded border border-amber-300/50 px-3 py-2 font-semibold text-amber-200";
const human = (value: string) => value.replaceAll("_", " ");
function amount(value: string) {
  const units = BigInt(value);
  const valueInKobo = units < BigInt(0) ? -units : units;
  return `${units < BigInt(0) ? "-" : ""}NGN ${(valueInKobo / BigInt(100)).toLocaleString()}.${String(valueInKobo % BigInt(100)).padStart(2, "0")}`;
}

export default function ReconciliationPage() {
  const [day, setDay] = useState("");
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setReport(await api<Report>("/admin/finance/reconciliation" + q({ day }))); }
    catch (problem) { setError(problem instanceof Error ? problem.message : "Report unavailable."); }
    finally { setLoading(false); }
  }, [day]);
  useEffect(() => { void load(); }, [load]);

  async function exportClosing() {
    if (!report) return;
    try {
      const csv = await api<string>("/admin/finance/closing.csv" + q({ day: report.day_utc }));
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url; link.download = `alpa-closing-${report.day_utc}.csv`; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Export unavailable.");
    }
  }

  return <main className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl font-semibold text-amber-300">Financial reconciliation</h1>
        <p className="mt-1 text-zinc-400">Read-only comparison of historical records and the company ledger.</p></div>
      <button className={button} onClick={() => void load()} disabled={loading}>Refresh report</button>
    </header>
    {error && <p role="alert" className="text-amber-200">{error}</p>}
    {loading && <p role="status">Reading reconciliation snapshot…</p>}
    {report && <>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={panel}>
          <h2 className="text-lg font-semibold">Historical wallet and provider records</h2>
          <p className="mt-1 text-sm text-zinc-400">Snapshot {new Date(report.snapshot_at).toLocaleString()}</p>
          {Object.entries(report.snapshot_kobo).map(([key, value]) => <p className="mt-2 flex justify-between gap-3" key={key}><span className="capitalize">{human(key)}</span><span>{amount(value)}</span></p>)}
        </section>
        <section className={panel}>
          <h2 className="text-lg font-semibold">Company journal snapshot</h2>
          {Object.entries(report.journal_snapshot_kobo).map(([key, value]) => <p className="mt-2 flex justify-between gap-3" key={key}><span className="capitalize">{human(key)}</span><span>{amount(value)}</span></p>)}
          <p className="mt-3 border-t border-white/15 pt-3 text-amber-200">Customer wallet coverage gap {amount(report.customer_wallet_gap_kobo)}</p>
        </section>
      </div>
      <section className={panel}>
        <h2 className="text-lg font-semibold">Discrepancies and review queues</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {Object.entries(report.counts).map(([key, count]) => <p className="flex justify-between gap-2 capitalize" key={key}>{human(key)} <strong>{count}</strong></p>)}
        </div>
        {report.discrepancies.map((item) => <div key={item.kind + item.reference} className="mt-3 break-all border-t border-white/10 pt-2 text-sm">
          <p className="capitalize">{human(item.kind)} · {item.reference}</p>
          {item.recorded_kobo && item.observed_kobo && <p>Recorded {amount(item.recorded_kobo)} · Ledger movement {amount(item.observed_kobo)}</p>}
        </div>)}
      </section>
      <section className={panel}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-lg font-semibold">UTC closing balances</h2>
            <p className="text-sm text-zinc-400">{report.day_utc} · {report.final_day ? "Day ended" : "Day in progress"}</p></div>
          <label className="text-sm">Closing date<input className="ml-2 rounded bg-black p-2" type="date" value={day} onChange={(event) => setDay(event.target.value)} /></label>
          <button className={button} disabled={loading} onClick={() => void exportClosing()}>Export CSV</button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm"><thead><tr className="text-zinc-400"><th>Account</th><th>Opening</th><th>Movement</th><th>Closing</th></tr></thead>
          <tbody>{report.closed_day_accounts.map((row) => <tr className="border-t border-white/10" key={row.account}>
            <td className="py-2 capitalize">{human(row.account)}</td><td>{amount(row.opening_signed_kobo)}</td><td>{amount(row.movement_signed_kobo)}</td><td>{amount(row.closing_signed_kobo)}</td>
          </tr>)}</tbody></table>
        </div>
      </section>
    </>}
  </main>;
}
