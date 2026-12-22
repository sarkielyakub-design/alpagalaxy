"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

type RecordRow = {
  id: string;
  actor: string;
  reviewer?: string;
  data: Record<string, unknown>;
  review?: Record<string, unknown>;
  scope_sha256?: string;
};

const input = "w-full rounded border border-amber-200/25 bg-black px-3 py-2";
const panel = "space-y-3 rounded-xl border border-white/15 bg-white/[0.03] p-5";
const button = "rounded border border-amber-300/60 px-3 py-2 text-amber-200 disabled:opacity-50";

export default function AccountingPage() {
  const [cases, setCases] = useState<RecordRow[]>([]);
  const [evidence, setEvidence] = useState<RecordRow[]>([]);
  const [selected, setSelected] = useState<RecordRow>();
  const [resource, setResource] = useState("cases");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [scope, setScope] = useState("");

  const load = useCallback(async () => {
    const [newCases, newEvidence] = await Promise.all([
      api<RecordRow[]>("/admin/accounting/cases"), api<RecordRow[]>("/admin/accounting/evidence"),
    ]);
    setCases(newCases); setEvidence(newEvidence);
  }, []);

  useEffect(() => { void load().catch((error: Error) => setMessage(error.message)); }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>, review?: RecordRow) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true); setMessage("");
    try {
      let path = "/admin/accounting/" + resource;
      let body: unknown;
      if (review) {
        const approved = data.get("outcome") === "approve";
        path += "/" + review.id + (resource === "evidence" ? "/review" : "/decision");
        body = resource === "evidence"
          ? { verified: approved, authentic: data.has("authentic"), coverage_complete: data.has("coverage"), reason: data.get("reason") }
          : { approved, evidence_id: data.get("evidenceId") || null, reason: data.get("reason") };
      } else {
        body = JSON.parse(String(data.get("payload")));
      }
      const result = await api<{ id?: string; scope_sha256?: string; journal?: string }>(path, {
        method: "POST", body: JSON.stringify(body),
      });
      if (result.scope_sha256) setScope(result.scope_sha256);
      setMessage(result.journal ? "Journal posted: " + result.journal : result.id ? "Record saved: " + result.id : "Review saved.");
      setSelected(undefined);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Accounting request failed.");
    } finally {
      setBusy(false);
    }
  }

  const records = resource === "cases" ? cases : evidence;
  return <main className="mx-auto max-w-6xl space-y-5 p-5 text-white">
    <header>
      <h1 className="text-3xl font-semibold text-amber-300">Accounting approvals</h1>
      <p className="mt-2 text-zinc-300">Prepare openings and settlements, verify statement evidence, and record independent decisions.</p>
      <div className="mt-4 flex gap-4 text-amber-200">
        <Link href="/finance">Finance and journal history</Link><Link href="/audit">Audit history</Link>
      </div>
    </header>
    <div className="flex gap-2">
      <button className={button} aria-pressed={resource === "cases"} onClick={() => { setResource("cases"); setSelected(undefined); }}>Accounting and dispute cases</button>
      <button className={button} aria-pressed={resource === "evidence"} onClick={() => { setResource("evidence"); setSelected(undefined); }}>Financial evidence</button>
    </div>
    {message && <p role="status" className="text-amber-200">{message}</p>}
    <div className="grid gap-4 lg:grid-cols-2">
      <form key={resource} className={panel} onSubmit={(event) => void submit(event)}>
        <h2 className="text-lg font-semibold">{resource === "cases" ? "Prepare accounting case" : "Register statement evidence"}</h2>
        <p className="text-sm text-zinc-300">{resource === "cases"
          ? "Use the opening, accrual, settlement, reversal, utility_reversal or incident JSON contract. Amounts are integer kobo."
          : "Include statement reference, reporting period, provenance, integrity digest, and the case scope digest."}</p>
        {scope && <p className="break-all text-sm text-amber-200">Latest case scope digest {scope}</p>}
        <label className="block">Record JSON<textarea required className={input + " mt-2 font-mono"} rows={9} name="payload" /></label>
        <button className={button} disabled={busy}>Save for independent review</button>
      </form>
      <section className={panel}>
        <h2 className="text-lg font-semibold">Records and approval history</h2>
        {!records.length && <p className="text-zinc-400">No records found.</p>}
        {records.map((row) => <details className="rounded border border-white/10 p-3" key={row.id}>
          <summary className="cursor-pointer break-all">{String(row.data.kind ?? row.data.statement_reference)} · {row.review ? "Reviewed" : "Pending"}</summary>
          <p className="mt-2 break-all text-sm">Record {row.id}</p>
          {row.scope_sha256 && <p className="break-all text-xs text-zinc-400">Scope digest {row.scope_sha256}</p>}
          <pre className="my-2 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(row.data, null, 2)}</pre>
          {row.review ? <pre className="whitespace-pre-wrap break-all text-xs">{JSON.stringify(row.review, null, 2)}</pre>
            : <button className={button} onClick={() => {
                if (resource === "evidence") setSelected(row);
                else void api<RecordRow>("/admin/accounting/cases/" + row.id).then(setSelected)
                  .catch((error: Error) => setMessage(error.message));
              }}>Review record</button>}
        </details>)}
      </section>
    </div>
    {selected && <form key={selected.id} className={panel} onSubmit={(event) => void submit(event, selected)}>
      <h2 className="text-lg font-semibold">Review {selected.id}</h2>
      <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-all text-xs">{JSON.stringify(selected.data, null, 2)}</pre>
      <label>Decision<select className={input + " mt-2"} name="outcome"><option value="reject">Reject</option><option value="approve">Approve</option></select></label>
      {resource === "evidence" ? <div className="space-y-2">
        <label className="block"><input type="checkbox" name="authentic" /> Source authenticity independently confirmed</label>
        <label className="block"><input type="checkbox" name="coverage" /> Statement coverage confirmed</label>
      </div> : <label>Verified evidence ID<input className={input + " mt-2"} name="evidenceId" /></label>}
      <label>Review reason<input required minLength={5} className={input + " mt-2"} name="reason" /></label>
      <button disabled={busy} className={button}>Record decision</button>
    </form>}
  </main>;
}
