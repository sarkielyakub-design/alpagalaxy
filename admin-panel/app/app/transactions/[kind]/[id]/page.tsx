"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { customerApi } from "@/lib/customer-api";

const endpoints: Record<string, string> = {
  wallet: "/customer/wallet-receipts/", withdrawal: "/customer/wallet-receipts/", refund: "/customer/wallet-receipts/",
  utility: "/utilities/purchases/", exchange: "/changenow/exchanges/",
};
const fields = ["reference", "status", "label", "product", "amount", "currency", "total_kobo", "from_amount", "from_currency",
  "from_network", "to_amount", "to_currency", "to_network", "provider_transaction_id", "payin_hash", "payout_hash",
  "refund_hash", "refund_transaction", "created_at"];

export default function Receipt() {
  const { kind, id } = useParams<{ kind: string; id: string }>();
  const [row, setRow] = useState<Record<string, unknown>>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const endpoint = endpoints[kind];
    if (!endpoint) return;
    let active = true;
    customerApi<Record<string, unknown>>(endpoint + encodeURIComponent(id))
      .then((result) => { if (active) setRow(result); })
      .catch((failure: Error) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [kind, id, revision]);

  return <section className="mx-auto max-w-3xl space-y-4 rounded-xl border border-white/15 p-5">
    <Link className="text-amber-300" href="/app/transactions">Transaction history</Link>
    <h1 className="text-3xl font-semibold">Transaction receipt</h1>
    {(error || !endpoints[kind]) && <p role="alert">{error || "Receipt unavailable."}</p>}
    {!row && !error && endpoints[kind] && <p role="status">Loading receipt...</p>}
    {row && <dl className="grid gap-3 sm:grid-cols-2">{fields.map((field) =>
      row[field] != null && <div key={field}><dt className="text-sm capitalize text-zinc-400">{field.replaceAll("_", " ")}</dt>
        <dd className="break-all">{String(row[field])}</dd></div>)}</dl>}
    {row?.voucher_available === true && <Link className="text-amber-300" href="/app/utilities">Open utility history to reveal the voucher using your PIN</Link>}
    <button className="rounded border border-amber-300/50 px-3 py-2" onClick={() => { setRow(undefined); setError(""); setRevision(revision + 1); }}>Refresh receipt</button>
  </section>;
}
