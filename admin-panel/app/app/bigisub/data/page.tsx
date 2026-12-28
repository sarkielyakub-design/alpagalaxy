"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { customerApi } from "@/lib/customer-api";

type Plan = {
  id: number; network: number; network_name?: string; product: string;
  size?: string; plan_volume?: string; validity?: string; plantype?: string;
  amount: string; total_kobo: number; face_value_kobo: number;
  featured?: boolean; promotion_active?: boolean; plan_disabled?: boolean;
};
type Purchase = {
  reference: string; product: string; total_kobo: number; status: string;
  expires_at?: string; purchase_available?: boolean; recipient_last4?: string;
  purchase_unavailable_reason?: string | null;
};
const input = "mt-1 block w-full rounded-xl border border-white/15 bg-black/40 px-3 py-3 text-white";
const panel = "rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5";
const format = (kobo: number) => `₦${Math.floor(kobo / 100).toLocaleString("en-NG")}.${String(kobo % 100).padStart(2, "0")}`;
const normalizePhone = (raw: string) => {
  let value = raw.replace(/[\s().-]/g, "");
  if (value.startsWith("+")) value = value.slice(1);
  if (value.startsWith("234") && value.length === 13) value = `0${value.slice(3)}`;
  return /^0[789]\d{9}$/.test(value) ? value : null;
};
const networkFor = (raw: string): number | null => {
  const phone = normalizePhone(raw);
  if (!phone) return null;
  const prefix = phone.slice(0, 4);
  const ranges: Record<number, string[]> = {
    1: ["0703","0704","0706","0707","0803","0806","0810","0813","0814","0816","0903","0906","0913","0916"],
    2: ["0705","0805","0807","0811","0815","0905","0915"],
    3: ["0701","0708","0802","0808","0812","0901","0902","0904","0907","0911","0912"],
    4: ["0809","0817","0818","0908","0909"],
  };
  const match = Object.entries(ranges).find(([, prefixes]) => prefixes.includes(prefix));
  return match ? Number(match[0]) : null;
};
const networkLabel = (id: number) => ({1:"MTN",2:"Glo",3:"Airtel",4:"9Mobile"}[id] ?? "Mobile network");
function category(plan: Plan) {
  const text = `${plan.plantype ?? ""} ${plan.validity ?? ""}`.toLowerCase();
  if (/night|midnight/.test(text)) return "Night Plans";
  if (/month/.test(text)) return "Monthly";
  const days = text.match(/\b(\d+)\s*days?\b/);
  if (days) {
    const count = Number(days[1]);
    if (count <= 3) return "Daily";
    if (count <= 14) return "Weekly";
    if (count <= 31) return "Monthly";
  }
  return "Other Plans";
}
const statusLabel = (status: string) => ({dispatching:"Awaiting provider confirmation", pending:"Processing", uncertain:"Awaiting reconciliation", fulfilled:"Completed", refunded:"Refunded"}[status] ?? status);

export default function DataPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [phoneInput, setPhoneInput] = useState("");
  const [network, setNetwork] = useState<number | null>(null);
  const [manual, setManual] = useState(false);
  const [tab, setTab] = useState("Hot Deals");
  const [selected, setSelected] = useState<Plan>();
  const [quote, setQuote] = useState<Purchase>();
  const [receipt, setReceipt] = useState<Purchase>();
  const [history, setHistory] = useState<Purchase[]>([]);
  const [balance, setBalance] = useState<string>();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [catalogue, wallet, purchases] = await Promise.all([
        customerApi<{data: Plan[]}>("/bigisub/data/plans"),
        customerApi<{balance: string}>("/wallet"),
        customerApi<Purchase[]>("/utilities/purchases"),
      ]);
      setPlans(catalogue.data.filter((plan) => !plan.plan_disabled));
      setBalance(wallet.balance);
      setHistory(purchases.filter((order) => order.product.startsWith("bigisub.data.")));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Data plans are temporarily unavailable.");
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (!manual) setNetwork(networkFor(phoneInput));
  }, [phoneInput, manual]);

  const categories = useMemo(() => ["Hot Deals", "Daily", "Weekly", "Monthly", ...(plans.some((plan) => category(plan) === "Night Plans") ? ["Night Plans"] : []), ...(plans.some((plan) => category(plan) === "Other Plans") ? ["Other Plans"] : [])], [plans]);
  const visible = useMemo(() => plans.filter((plan) => {
    if (network !== null && plan.network !== network) return false;
    return tab === "Hot Deals" ? plan.featured === true && plan.promotion_active === true : category(plan) === tab;
  }).sort((a,b) => a.total_kobo - b.total_kobo), [plans, network, tab]);

  function selectNetwork(id: number) { setNetwork(id); setManual(true); setSelected(undefined); setQuote(undefined); }
  function setPhone(value: string) { setPhoneInput(value); setManual(false); setSelected(undefined); setQuote(undefined); }

  async function requestQuote() {
    const normalized = normalizePhone(phoneInput);
    if (!normalized || !selected) { setError("Enter a valid Nigerian phone number and select a data plan."); return; }
    setBusy(true); setError("");
    try {
      setQuote(await customerApi<Purchase>("/utilities/quote", {method:"POST", body:JSON.stringify({product:selected.product, recipient:normalized, face_kobo:selected.face_value_kobo})}));
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Unable to get a current quote."); }
    finally { setBusy(false); }
  }
  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quote?.purchase_available || busy) return;
    setBusy(true); setError("");
    try {
      const completed = await customerApi<Purchase>(`/utilities/purchases/${quote.reference}/confirm`, {method:"POST", body:JSON.stringify({transaction_pin:pin})});
      setReceipt(completed); setQuote(undefined); setPin(""); await refresh();
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Purchase status could not be confirmed. Check transaction history before retrying."); }
    finally { setBusy(false); }
  }

  return <section className="mx-auto max-w-5xl space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-3xl font-black text-amber-300">Buy data</h1><p className="mt-1 text-sm text-zinc-400">Choose a provider plan and review the authoritative backend quote before confirming.</p></div><button className="rounded-xl border border-white/15 px-4 py-2" onClick={() => void refresh()} disabled={busy}>Refresh</button></header>
    {balance !== undefined && <div className={panel}><p className="text-xs uppercase tracking-wide text-zinc-400">Available NGN wallet balance</p><p className="mt-1 text-xl font-semibold">₦{balance}</p></div>}
    {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-950/20 p-3 text-red-200">{error}</p>}
    <div className={panel + " grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"}>
      <label className="block">Recipient phone number<input className={input} inputMode="tel" autoComplete="tel" placeholder="08031234567" value={phoneInput} onChange={(event) => setPhone(event.target.value)} /></label>
      <div className="flex flex-wrap gap-2">{[1,2,3,4].filter((id) => plans.some((plan) => plan.network === id)).map((id) => <button key={id} onClick={() => selectNetwork(id)} aria-pressed={network === id} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${network === id ? "border-amber-300 bg-amber-300/10 text-amber-200" : "border-white/15"}`}><span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-amber-300 text-xs font-black text-black">{id === 4 ? "9M" : networkLabel(id)[0]}</span>{networkLabel(id)}</button>)}</div>
      {network !== null && <p className="text-xs text-zinc-400 md:col-span-2">{manual ? "Operator selected manually" : "Likely operator based on number prefix"} · Prefixes can differ after mobile number portability. You can select the actual operator above.</p>}
    </div>
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Data plan category">{categories.map((value) => <button key={value} onClick={() => {setTab(value);setSelected(undefined);setQuote(undefined);}} aria-pressed={tab===value} className={`shrink-0 rounded-full border px-4 py-2 text-sm ${tab===value ? "border-amber-300 bg-amber-300 text-black" : "border-white/15"}`}>{value}</button>)}</nav>
    {!visible.length ? <div className={panel}>{tab === "Hot Deals" ? "No featured promotions are currently active." : "No plans are available for this operator and category."}</div> : <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{visible.map((plan) => {
      const isSelected = selected?.product === plan.product;
      return <button type="button" key={plan.product} aria-pressed={isSelected} onClick={() => {setSelected(plan);setQuote(undefined);setReceipt(undefined);}} className={`min-w-0 rounded-2xl border p-3 text-left transition sm:p-4 ${isSelected ? "border-amber-300 bg-amber-300/10 ring-1 ring-amber-300" : "border-white/10 bg-white/[0.025] hover:border-white/25"}`}>
        {plan.featured && plan.promotion_active && <span className="mb-2 inline-block rounded-full bg-amber-300 px-2 py-1 text-[10px] font-black text-black">HOT DEAL</span>}
        <span className="block truncate text-lg font-extrabold">{plan.size || plan.plan_volume || "Data bundle"}</span><span className="mt-1 block truncate text-xs text-zinc-400">{plan.validity || "Validity not provided"}</span><span className="mt-3 block truncate font-bold text-amber-300">{format(plan.total_kobo)}</span><span className="mt-1 block truncate text-xs text-zinc-500">{networkLabel(plan.network)}</span>
      </button>;
    })}</div>}
    {selected && <div className={panel + " space-y-3"}><h2 className="text-lg font-bold">Selected plan</h2><p>{networkLabel(selected.network)} · {selected.size || selected.plan_volume || "Data bundle"} · {selected.validity || "Validity not provided"}</p><button onClick={() => void requestQuote()} disabled={busy} className="rounded-xl bg-amber-300 px-5 py-3 font-bold text-black disabled:opacity-50">{busy ? "Getting quote…" : "Review purchase"}</button></div>}
    {quote && <form onSubmit={confirm} className={panel + " space-y-3"}><h2 className="text-lg font-bold">Confirm data purchase</h2><p>Recipient ending {quote.recipient_last4}</p><p className="text-xl font-bold text-amber-300">Backend total · {format(quote.total_kobo)}</p>{quote.expires_at && <p className="text-sm text-zinc-400">Quote expires {new Date(quote.expires_at).toLocaleString()}</p>}{quote.purchase_available ? <><label className="block">Transaction PIN<input className={input} name="transaction_pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="off" required value={pin} onChange={(event) => setPin(event.target.value)} /></label><button disabled={busy} className="rounded-xl bg-amber-300 px-5 py-3 font-bold text-black disabled:opacity-50">{busy ? "Submitting…" : "Confirm purchase"}</button></> : <p role="status" className="text-amber-200">{quote.purchase_unavailable_reason === "live_dispatch_paused" ? "Live data purchases are paused. Your wallet will not be debited." : quote.purchase_unavailable_reason === "provider_purchases_disabled" ? "Supplier purchase capability is disabled. Your wallet will not be debited." : quote.purchase_unavailable_reason === "service_not_verified_or_provider_configuration_unavailable" ? "This service is not enabled for verified supplier fulfillment." : "Data purchases are unavailable. Your wallet will not be debited."}</p>}</form>}
    {receipt && <div className={panel}><h2 className="font-bold">Purchase receipt</h2><p className="break-all text-sm">Reference · {receipt.reference}</p><p>{statusLabel(receipt.status)} · {format(receipt.total_kobo)}</p></div>}
    <div className={panel}><h2 className="font-bold">Recent data purchases</h2>{history.length===0?<p className="mt-2 text-sm text-zinc-400">No data purchases yet.</p>:history.slice(0,30).map((item)=><button key={item.reference} className="mt-2 block w-full border-t border-white/10 pt-3 text-left" onClick={()=>setReceipt(item)}><span className="break-all text-sm">{item.reference}</span><span className="ml-2 text-zinc-400">{format(item.total_kobo)} · {statusLabel(item.status)}</span></button>)}</div>
  </section>;
}
