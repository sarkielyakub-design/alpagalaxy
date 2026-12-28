"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Product = {
  product: string; version: number; purchase_available: boolean;
  provider_service_verified?: boolean; live_dispatch_enabled?: boolean;
  purchase_unavailable_reason?: string | null;
  terms: { active: boolean; provider_cost_kobo?: number; utility?: { service: string; label: string } };
};
type Order = {
  reference: string; product: string; status: string; provider_id?: string;
  total_kobo: number; provider_cost_kobo: number; recognized_gross_profit_kobo?: number;
  wallet_transaction?: string; refund_transaction?: string;
};

const services = ["airtime", "data", "electricity", "cable", "exam", "recharge", "smile", "betting"];
const statuses = ["dispatching", "pending", "uncertain", "fulfilled", "refunded"];
const card = "space-y-3 rounded-xl border border-white/15 p-5";
const money = (value: number | null | undefined) => value == null ? "—" :
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(value / 100);

export default function AdminUtilities() {
  const [catalogue, setCatalogue] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState(0);
  const [productsOffset, setProductsOffset] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [service, setService] = useState(services[0]);
  const [discovery, setDiscovery] = useState<{ items: unknown; service: string }>();
  const [discoveryError, setDiscoveryError] = useState("");
  const [discovering, setDiscovering] = useState(false);

  async function discover() {
    setDiscovering(true);
    setDiscovery(undefined);
    setDiscoveryError("");
    try {
      setDiscovery(await api<{ items: unknown; service: string }>("/admin/utilities/discovery/" + service));
    } catch (failure) {
      setDiscoveryError(failure instanceof Error ? failure.message : "Merchant catalogue is unavailable.");
    } finally {
      setDiscovering(false);
    }
  }

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ offset: String(offset) });
    if (status) query.set("status", status);
    Promise.all([
      api<Product[]>("/admin/utilities/catalogue?offset=" + productsOffset),
      api<Order[]>("/admin/utilities/purchases?" + query),
    ]).then(([products, purchases]) => {
      if (active) { setCatalogue(products); setOrders(purchases); }
    }).catch((failure: unknown) => {
      if (active) setError(failure instanceof Error ? failure.message : "Utilities are unavailable.");
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [status, offset, productsOffset]);

  function reload(change: () => void) {
    setError("");
    setLoading(true);
    change();
  }

  return <section className="mx-auto max-w-6xl space-y-5">
    <h1 className="text-3xl font-semibold text-amber-300">Utility operations</h1>
    <div className="flex flex-wrap gap-5 text-amber-300">
      <Link href="/pricing">Manage product pricing</Link>
      <Link href="/finance">Recovery and financial audit</Link>
    </div>
    {error && <p role="alert">{error}</p>}
    {loading && <p role="status">Loading utility records...</p>}
    <div className={card}>
      <h2 className="text-xl font-semibold">BigiSub catalogue</h2>
      <div className="flex flex-wrap items-center gap-3">
        <label>Service <select className="ml-2 rounded border border-white/20 bg-black p-2" value={service}
          disabled={discovering} onChange={(event) => { setService(event.target.value); setDiscovery(undefined); setDiscoveryError(""); }}>
          {services.map((value) => <option key={value}>{value}</option>)}
        </select></label>
        <button className="text-amber-300" disabled={discovering} onClick={() => void discover()}>
          {discovering ? "Loading merchant catalogue..." : "Discover provider products"}
        </button>
      </div>
      {discoveryError && <p role="alert">{discoveryError}</p>}
      {discovery && <pre aria-label="Provider product mapping" className="max-h-72 overflow-auto rounded bg-black p-3 text-sm">{JSON.stringify(discovery.items, null, 2)}</pre>}
      {!loading && !catalogue.length && <p>No products configured on this page.</p>}
      {catalogue.map((item) => <div key={item.product} className="border-t border-white/10 pt-3">
        <p>{item.terms.utility?.label ?? item.product} · Price version {item.version}</p>
        <p className="text-sm text-zinc-400">{item.product} · {item.terms.active ? "Active price" : "Inactive price"} · {item.purchase_available ? "Available for purchase" : item.purchase_unavailable_reason === "live_dispatch_paused" ? "Provider verified · live dispatch paused" : "Provider service not verified or configured"} · Provider cost {money(item.terms.provider_cost_kobo)}</p>
      </div>)}
      <div className="flex gap-5 text-amber-300">
        <button disabled={loading || productsOffset === 0} onClick={() => reload(() => setProductsOffset(productsOffset - 100))}>Previous products</button>
        <button disabled={loading || catalogue.length < 100} onClick={() => reload(() => setProductsOffset(productsOffset + 100))}>Next products</button>
      </div>
    </div>
    <div className={card}>
      <h2 className="text-xl font-semibold">Purchase history</h2>
      <label>Filter by status <select className="ml-2 rounded border border-white/20 bg-black p-2" value={status}
        onChange={(event) => { const choice = event.target.value; reload(() => { setStatus(choice); setOffset(0); }); }}>
        <option value="">All states</option>
        {statuses.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      {!loading && !orders.length && <p>No purchases match.</p>}
      {orders.map((order) => <details key={order.reference} className="border-t border-white/10 pt-3">
        <summary className="cursor-pointer">{order.product} · {order.status} · {money(order.total_kobo)}</summary>
        <div className="my-3 break-all space-y-1 text-sm text-zinc-300">
          <p>Purchase reference {order.reference}</p>
          <p>Provider reference {order.provider_id ?? "Awaiting evidence"}</p>
          <p>Provider cost {money(order.provider_cost_kobo)}</p>
          <p>Recognized gross profit {money(order.recognized_gross_profit_kobo)}</p>
          {order.wallet_transaction && <p>Wallet reference {order.wallet_transaction}</p>}
          {order.refund_transaction && <p>Refund reference {order.refund_transaction}</p>}
        </div>
      </details>)}
      <div className="flex gap-5 text-amber-300">
        <button disabled={loading || offset === 0} onClick={() => reload(() => setOffset(offset - 50))}>Previous purchases</button>
        <button disabled={loading || orders.length < 50} onClick={() => reload(() => setOffset(offset + 50))}>Next purchases</button>
      </div>
    </div>
  </section>;
}
