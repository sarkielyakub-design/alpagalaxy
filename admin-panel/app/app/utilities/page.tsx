"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { customerApi } from "@/lib/customer-api";

type Product = { product: string; minimum_kobo: number; maximum_kobo: number; selling_price_kobo?: number | null; total_kobo?: number | null; minimum_total_kobo?: number; customer_fee_kobo?: number; currency?: string; label?: string; recipient_label?: string; recipient_required?: boolean; purchase_available?: boolean; purchase_unavailable_reason?: string | null };
type Order = {
  reference: string; product: string; recipient_last4: string; selling_kobo: number;
  fee_kobo: number; total_kobo: number; status: string; expires_at: string; purchase_available?: boolean;
  purchase_unavailable_reason?: string | null;
  fulfillment?: Record<string, string>; refund_transaction?: string; verified_recipient_name?: string; voucher_available?: boolean;
};

const surface = "rounded-2xl border border-white/15 bg-white/[0.025] p-5";
const input = "mt-1 block w-full rounded border border-white/20 bg-black p-2";
const button = "rounded bg-amber-300 px-4 py-2 font-semibold text-black disabled:opacity-50";
const format = (kobo: number) => `NGN ${Math.floor(kobo / 100)}.${String(kobo % 100).padStart(2, "0")}`;
const label = (product: string) => product.replace(/^bigisub\./, "").replaceAll(".", " ");
const status = (value: string) => ({
  dispatching: "Awaiting provider confirmation", pending: "Processing",
  uncertain: "Awaiting reconciliation", fulfilled: "Completed", refunded: "Refunded", quoted: "Quoted",
}[value] ?? value);
const unavailable = (reason?: string | null) => ({
  live_dispatch_paused: "Live utility purchases are paused. Your wallet will not be debited.",
  service_not_verified_or_provider_configuration_unavailable: "This service is not enabled for verified supplier fulfillment.",
  provider_purchases_disabled: "Supplier purchase capability is disabled. Your wallet will not be debited.",
}[reason ?? ""] ?? "This utility is currently unavailable. Your wallet will not be debited.");

export default function UtilitiesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [product, setProduct] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [quote, setQuote] = useState<Order>();
  const [selected, setSelected] = useState<Order>();
  const [balance, setBalance] = useState<string>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const chosen = products.find((item) => item.product === product);

  const readHistory = useCallback(async () => {
    const [history, wallet] = await Promise.all([
      customerApi<Order[]>("/utilities/purchases"),
      customerApi<{ balance: string }>("/wallet"),
    ]);
    setOrders(history);
    setBalance(wallet.balance);
  }, []);

  function fail(error: unknown) {
    setError(error instanceof Error ? error.message : "Utility service is unavailable.");
  }

  useEffect(() => {
    void customerApi<Product[]>("/utilities/products").then(setProducts).catch(fail);
    void readHistory().catch(fail);
  }, [readHistory]);

  async function getQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fixed = chosen && chosen.minimum_kobo === chosen.maximum_kobo ? chosen.minimum_kobo : undefined;
    const amount = fixed === undefined ? String(data.get("amount")).trim() : format(fixed).slice(4);
    if (!/^\d{1,13}(\.\d{1,2})?$/.test(amount)) {
      setError("Enter an NGN amount with up to two decimal places.");
      return;
    }
    const [whole, fraction = ""] = amount.split(".");
    setBusy(true);
    setQuote(undefined);
    setError("");
    try {
      setQuote(await customerApi<Order>("/utilities/quote", {
        method: "POST", body: JSON.stringify({
          product, recipient: chosen?.recipient_required === false ? "voucher" : String(data.get("recipient")).trim(),
          face_kobo: Number(whole) * 100 + Number(fraction.padEnd(2, "0")),
        }),
      }));
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quote?.purchase_available) return;
    const form = event.currentTarget;
    const pin = String(new FormData(form).get("pin"));
    form.reset();
    setBusy(true);
    setError("");
    try {
      const order = await customerApi<Order>(`/utilities/purchases/${quote.reference}/confirm`, {
        method: "POST", body: JSON.stringify({ transaction_pin: pin }),
      });
      setSelected(order);
      setQuote(undefined);
      await readHistory();
    } catch (error) {
      fail(error);
      void readHistory().catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  async function reveal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || busy) return;
    const form = event.currentTarget;
    const pin = String(new FormData(form).get("pin"));
    form.reset();
    setBusy(true);
    setError("");
    try {
      const { fulfillment } = await customerApi<{ fulfillment: Record<string, string> }>(
        '/utilities/purchases/' + selected.reference + '/voucher',
        { method: "POST", body: JSON.stringify({ transaction_pin: pin }) },
      );
      setSelected((current) => current?.reference === selected.reference ? { ...current, fulfillment } : current);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  function refresh(reference: string) {
    setSelected(undefined);
    void customerApi<Order>(`/utilities/purchases/${reference}`).then(setSelected).catch(fail);
  }

  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-amber-300">Utilities</h1>
        {balance !== undefined && <p className="mt-1 text-zinc-400">Available wallet balance · NGN {balance}</p>}
      </div>
      {error && <p role="alert" className="text-amber-200">{error}</p>}
      {!products.length && <p className={surface}>No approved, supplier-priced utility products are available. Unpriced or unverified products cannot be purchased.</p>}
      {!!products.length && <form className={surface + " space-y-3"} onSubmit={getQuote}>
        <label className="block">Product
          <select className={input + " capitalize"} required value={product} disabled={busy}
            onChange={(event) => { setProduct(event.target.value); setQuote(undefined); }}>
            <option value="">Choose a utility</option>
            {products.map((item) => <option key={item.product} value={item.product}>{item.label ?? label(item.product)}{item.purchase_available === false ? " (unavailable)" : ""}</option>)}
          </select>
        </label>
        {chosen && <div className="space-y-1 text-sm text-zinc-400"><p>Order limits · {format(chosen.minimum_kobo)} to {format(chosen.maximum_kobo)}</p>{chosen.selling_price_kobo != null && chosen.total_kobo != null ? <p className="text-amber-200">Approved customer price · {format(chosen.selling_price_kobo)}{chosen.customer_fee_kobo ? ` + ${format(chosen.customer_fee_kobo)} fee` : ""} · total {format(chosen.total_kobo)}</p> : chosen.minimum_total_kobo != null ? <p>Starting total at minimum amount · {format(chosen.minimum_total_kobo)}</p> : null}{chosen.purchase_available === false && <p role="status" className="text-amber-200">{unavailable(chosen.purchase_unavailable_reason)}</p>}</div>}
        {chosen?.recipient_required !== false && <label className="block">{chosen?.recipient_label ?? "Recipient reference"}<input className={input} name="recipient" required minLength={4} maxLength={64} disabled={busy} onChange={() => setQuote(undefined)} /></label>}
        {(!chosen || chosen.minimum_kobo !== chosen.maximum_kobo) && <label className="block">Amount in NGN<input className={input} name="amount" required inputMode="decimal" disabled={busy} onChange={() => setQuote(undefined)} /></label>}
        <button className={button} disabled={busy || !chosen}>Get quote</button>
      </form>}
      {quote && <div className={surface + " space-y-2"}>
        <h2 className="text-xl font-semibold">Review utility quote</h2>
        <p className="capitalize">{label(quote.product)} · Recipient ending {quote.recipient_last4}</p>
        {quote.verified_recipient_name && <p>Verified account ? {quote.verified_recipient_name}</p>}
        <p>Price {format(quote.selling_kobo)}</p>
        <p>Fee {format(quote.fee_kobo)}</p>
        <p className="font-semibold text-amber-300">Total deduction {format(quote.total_kobo)}</p>
        <p className="text-sm text-zinc-400">Expires {new Date(quote.expires_at).toLocaleTimeString()}</p>
        {quote.purchase_available ? <form onSubmit={confirm} className="space-y-2">
          <label className="block">Transaction PIN<input className={input} name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required autoComplete="off" /></label>
          <button className={button} disabled={busy}>Confirm purchase</button>
        </form> : <p role="status">{unavailable(quote.purchase_unavailable_reason)}</p>}
      </div>}
      <div className={surface}>
        <h2 className="text-xl font-semibold">Purchase history</h2>
        {!orders.length && <p className="mt-2 text-zinc-400">No purchases yet.</p>}
        {orders.map((item) => <button key={item.reference} className="mt-2 block w-full border-t border-white/10 pt-3 text-left"
          onClick={() => refresh(item.reference)}>{label(item.product)} · {format(item.total_kobo)} · {status(item.status)}</button>)}
      </div>
      {selected && <div className={surface + " space-y-2"}>
        <h2 className="text-xl font-semibold">Purchase receipt</h2>
        <p className="break-all text-sm text-zinc-400">{selected.reference}</p>
        <p>{status(selected.status)} · {format(selected.total_kobo)}</p>
        {selected.refund_transaction && <p>Refund reference {selected.refund_transaction}</p>}
        {selected.voucher_available && !selected.fulfillment && <form onSubmit={reveal} className="space-y-2">
          <label className="block">Transaction PIN for voucher<input className={input} name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required autoComplete="off" /></label>
          <button className={button} disabled={busy}>Reveal voucher</button>
        </form>}
        {selected.fulfillment && Object.entries(selected.fulfillment).map(([key, value]) => <p key={key}>{key} {value}</p>)}
        <button className={button} onClick={() => refresh(selected.reference)}>Refresh status</button>
      </div>}
    </section>
  );
}
