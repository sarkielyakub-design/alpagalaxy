"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { customerApi } from "@/lib/customer-api";

type Asset = { ticker: string; name: string; network: string; buy: boolean; sell: boolean; hasExternalId?: boolean; image?: string };
type Flow = "standard" | "fixed-rate";
type Quote = {
  from_amount: string; to_amount: string; from_currency: string; to_currency: string;
  min_amount: string; max_amount?: string; valid_until?: string; warning?: string;
  quote_token?: string; rate_id?: string; from_network: string; to_network: string; flow: Flow;
  quoted_at?: string; deposit_fee?: string; withdrawal_fee?: string;
};
type Estimate = { currency: string; quote_currency: string; price: string; informative?: boolean; retrieved_at: string };
type Exchange = {
  id: string; from_currency: string; to_currency: string; from_network?: string; to_network?: string;
  from_amount: string; to_amount?: string; status: string; compliance_required: boolean; deposit_address?: string;
  deposit_memo_required?: boolean; deposit_extra_id?: string; deposit_valid_until?: string; payin_hash?: string; payout_hash?: string;
  refund_hash?: string; provider_transaction_id?: string; created_at: string;
};

const surface = "rounded-2xl border border-white/15 bg-white/[0.025] p-5";
const input = "mt-1 block w-full rounded border border-white/20 bg-black p-2";
const button = "rounded border border-amber-300/50 px-4 py-2 font-semibold text-amber-200 disabled:opacity-50";
const code = (asset: Asset) => [asset.ticker, asset.network].join(":");

const labels: Record<string, string> = {
  new: "Awaiting deposit", waiting: "Awaiting deposit", confirming: "Blockchain confirmation",
  exchanging: "Exchanging", sending: "Payout processing", finished: "Completed",
  failed: "Failed", refunded: "Refunded", verifying: "Compliance review",
  creation_unknown: "Submission awaiting reconciliation", creation_blocked: "Submission blocked",
};
const statusLabel = (status: string) => labels[status] ?? status.replaceAll("_", " ");

function assetIcon(asset?: Asset) {
  try {
    const url = new URL(asset?.image ?? "");
    if (url.protocol === "https:" && (url.hostname === "changenow.io" || url.hostname.endsWith(".changenow.io"))
        && !url.username && !url.password && !url.port && !url.search && !url.hash) return url.href;
  } catch { /* Asset metadata may omit an icon. */ }
  return undefined;
}

export default function ChangeNowPage() {
  const [flow, setFlow] = useState<Flow>("standard");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [history, setHistory] = useState<Exchange[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [quote, setQuote] = useState<Quote>();
  const [estimate, setEstimate] = useState<Estimate>();
  const [exchange, setExchange] = useState<Exchange>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [creationEnabled, setCreationEnabled] = useState(false);
  const [verification, setVerification] = useState<{status: string; verification_url?: string}>();
  const [activation, setActivation] = useState(false);
  const [search, setSearch] = useState("");
  const [attempt, setAttempt] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [estimateBusy, setEstimateBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  function fail(error: unknown) {
    setError(error instanceof Error ? error.message : "ChangeNOW is unavailable.");
  }

  useEffect(() => {
    let active = true;
    customerApi<Asset[]>(`/changenow/currencies?flow=${flow}`)
      .then((items) => { if (active) setAssets(items); })
      .catch((error) => { if (active) fail(error); });
    return () => { active = false; };
  }, [flow]);

  useEffect(() => {
    void customerApi<Exchange[]>("/changenow/exchanges").then(setHistory).catch(fail);
    void customerApi<{ exchange_creation_enabled: boolean }>("/changenow/capabilities")
      .then((result) => setCreationEnabled(result.exchange_creation_enabled))
      .catch(fail);
    void customerApi<{status: string; verification_url?: string}>("/kyc").then(setVerification).catch(fail);
    setRecovering(sessionStorage.getItem("alpa.changenow.pending") === "1");
  }, []);

  async function requestQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const [fromCurrency, fromNetwork] = from.split(":");
    const [toCurrency, toNetwork] = to.split(":");
    const amount = String(new FormData(event.currentTarget).get("amount")).trim();
    setError("");
    setQuote(undefined);
    setAttempt(crypto.randomUUID());
    setBusy(true);
    try {
      const response = await customerApi<Quote>("/changenow/quote", {
        method: "POST",
        body: JSON.stringify({
          from_currency: fromCurrency, from_network: fromNetwork,
          to_currency: toCurrency, to_network: toNetwork, from_amount: amount, flow,
        }),
      });
      setQuote(response);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function marketEstimate() {
    setError("");
    setEstimate(undefined);
    setEstimateBusy(true);
    try {
      const ticker = from.split(":")[0];
      setEstimate(await customerApi<Estimate>("/changenow/market-price?currency=" + encodeURIComponent(ticker)));
    } catch (error) {
      fail(error);
    } finally {
      setEstimateBusy(false);
    }
  }

  async function inspect(id: string) {
    setExchange(undefined);
    setError("");
    try {
      setExchange(await customerApi<Exchange>("/changenow/exchanges/" + encodeURIComponent(id)));
    } catch (error) {
      fail(error);
    }
  }

  async function refreshHistory() {
    try {
      setHistory(await customerApi<Exchange[]>("/changenow/exchanges"));
    } catch (error) {
      fail(error);
    }
  }

  async function verifyIdentity() {
    if (!verification || busy) return;
    const action = verification.status === "not_started" ? "submit"
      : ["rejected", "expired", "revoked"].includes(verification.status) ? "resubmit" : "reconcile";
    setBusy(true);
    try {
      setVerification(await customerApi("/kyc/" + action, {method: "POST"}));
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (verification?.status !== "approved") { setActivation(true); return; }
    if (!creationEnabled || !quote || !attempt || busy || recovering) return;
    const deadline = quote.valid_until ?? quote.quoted_at;
    const expires = deadline && Date.parse(deadline) + (quote.valid_until ? 0 : 5 * 60_000);
    if (!expires || expires <= Date.now()) {
      setError("This quote expired. Get a fresh quote.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const address = String(form.get("address") ?? "").trim();
    const memo = String(form.get("memo") ?? "").trim();
    setBusy(true);
    setError("");
    try {
      const validation = await customerApi<{ valid: boolean; activated?: boolean; memo_checked?: boolean }>(
        "/changenow/validate-address", { method: "POST", body: JSON.stringify({
          currency: quote.to_currency, network: quote.to_network, address, ...(memo && { extra_id: memo }),
        }) });
      if (!validation.valid || validation.activated === false || (memo && !validation.memo_checked)) {
        setError("ChangeNOW could not validate this address and memo.");
        return;
      }
      if (expires <= Date.now()) {
        setError("This quote expired. Get a fresh quote.");
        return;
      }
      sessionStorage.setItem("alpa.changenow.pending", "1");
      setRecovering(true);
      const row = await customerApi<Exchange>("/changenow/exchanges", {
        method: "POST", headers: { "Idempotency-Key": attempt },
        body: JSON.stringify({
          from_currency: quote.from_currency, to_currency: quote.to_currency, from_network: quote.from_network,
          to_network: quote.to_network, from_amount: quote.from_amount, flow: quote.flow, address,
          ...(memo && { extra_id: memo }), ...(quote.quote_token && { quote_token: quote.quote_token }),
          ...(quote.rate_id && { rate_id: quote.rate_id }),
        }),
      });
      setExchange(row);
      setQuote(undefined);
      sessionStorage.removeItem("alpa.changenow.pending");
      setRecovering(false);
      await refreshHistory();
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      setError("Clipboard unavailable. Select and copy the displayed value.");
    }
  }

  const canShowDeposit = exchange?.deposit_address && ["waiting", "new"].includes(exchange.status) &&
    (!exchange.deposit_valid_until || Date.parse(exchange.deposit_valid_until) > now);

  return <div className="mx-auto max-w-4xl space-y-5">
    <header>
      <h1 className="text-3xl font-semibold text-amber-300">Crypto exchange</h1>
      <p className="mt-1 text-zinc-400">Review a ChangeNOW quote, send funds to the address for your order, and track the payout.</p>
    </header>
    {error && <p role="alert" className="text-amber-200">{error}</p>}
    {recovering && <section className={surface}>
      <p>Check exchange history for the pending submission before creating another order.</p>
      <button className={button} onClick={() => void refreshHistory()}>Refresh history</button>
      <button className={button} onClick={() => {
        sessionStorage.removeItem("alpa.changenow.pending"); setRecovering(false); setQuote(undefined);
      }}>I reviewed my history</button>
    </section>}
    <form className={surface + " space-y-3"} onSubmit={requestQuote}>
      <label className="block">Rate type
        <select className={input} value={flow} disabled={busy} onChange={(event) => {
          setFlow(event.target.value as Flow); setAssets([]); setFrom(""); setTo(""); setQuote(undefined); setEstimate(undefined); setError("");
        }}>
          <option value="standard">Standard</option><option value="fixed-rate">Fixed rate</option>
        </select>
      </label>
      <label className="block">Filter assets
        <input className={input} value={search} maxLength={100} disabled={busy} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {([
          ["Send asset and network", from, setFrom, "sell"],
          ["Receive asset and network", to, setTo, "buy"],
        ] as const).map(([label, value, update, direction]) => (
          <label key={label} className="block">
            <span className="flex items-center gap-2">{assetIcon(assets.find((asset) => code(asset) === value)) &&
              <Image unoptimized src={assetIcon(assets.find((asset) => code(asset) === value))!} width={20} height={20} alt="" referrerPolicy="no-referrer" />}{label}</span>
            <select className={input} required value={value} disabled={busy} onChange={(event) => {
              update(event.target.value); setQuote(undefined); setEstimate(undefined);
            }}>
              <option value="">Choose an asset</option>
              {assets.filter((asset) => (direction === "sell" ? asset.sell : asset.buy) &&
                (code(asset) === value || [asset.name, asset.ticker, asset.network].some((field) => field.toLowerCase().includes(search.trim().toLowerCase())))).map((asset) =>
                <option key={code(asset)} value={code(asset)}>{asset.ticker.toUpperCase()} · {asset.network}</option>)}
            </select>
          </label>
        ))}
      </div>
      <label className="block">Send amount
        <input name="amount" className={input} required inputMode="decimal" pattern={String.raw`[0-9]+(\.[0-9]{1,18})?`}
          maxLength={31} disabled={busy} onChange={() => setQuote(undefined)} />
      </label>
      <button className={button} disabled={busy || !from || !to}>{busy ? "Loading quote…" : "Get quote"}</button>
      <button type="button" className={button} disabled={!from || busy || estimateBusy}
        onClick={() => void marketEstimate()}>{estimateBusy ? "Loading estimate..." : "Refresh market estimate"}</button>
    </form>
    {estimate && <section className={surface}>
      <h2 className="text-lg font-semibold">Indicative market price</h2>
      <p>1 {estimate.currency.toUpperCase()} = {estimate.price} {estimate.quote_currency.toUpperCase()}</p>
      <p className="text-sm text-zinc-400">Retrieved {new Date(estimate.retrieved_at).toLocaleString()}</p>
      {now - Date.parse(estimate.retrieved_at) > 5 * 60_000 && <p>Estimate is stale. Refresh to see the latest rate.</p>}
    </section>}
    {quote && <section className={surface + " space-y-2"}>
      <h2 className="text-lg font-semibold">ChangeNOW quote</h2>
      <p>Send {quote.from_amount} {quote.from_currency.toUpperCase()}</p>
      <p>Receive approximately {quote.to_amount} {quote.to_currency.toUpperCase()}</p>
      <p>Minimum {quote.min_amount}{quote.max_amount && ` · Maximum ${quote.max_amount}`} {quote.from_currency.toUpperCase()}</p>
      {quote.deposit_fee && <p>Reported deposit fee {quote.deposit_fee}</p>}
      {quote.withdrawal_fee && <p>Reported withdrawal fee {quote.withdrawal_fee}</p>}
      {quote.quoted_at && <p>Quote requested {new Date(quote.quoted_at).toLocaleString()}</p>}
      {quote.valid_until && <p>Valid until {new Date(quote.valid_until).toLocaleString()}</p>}
      {quote.warning && <p>{quote.warning}</p>}
      {verification?.status !== "approved" ? <button className={button} onClick={() => setActivation(true)}>Activate crypto account</button> : !creationEnabled ? <p>Exchange creation is unavailable.</p> : <form onSubmit={create} className="space-y-3">
        <label className="block">Destination address on {quote.to_network}
          <input name="address" className={input} autoComplete="off" required maxLength={500} disabled={busy} />
        </label>
        <label className="block">Destination memo or tag
          <input name="memo" className={input} autoComplete="off" maxLength={255}
            required={assets.find((asset) => code(asset) === to)?.hasExternalId === true} disabled={busy} />
        </label>
        <label className="flex gap-2"><input type="checkbox" required disabled={busy} />I have reviewed the destination, network and quote.</label>
        <button className={button} disabled={busy || recovering}>Confirm exchange</button>
      </form>}
    </section>}
    <section className={surface}>
      {activation && <div role="dialog" aria-labelledby="activation-heading" className="mb-5 space-y-3 rounded-xl border border-amber-500/30 p-4">
        <h2 id="activation-heading" className="text-xl font-semibold">Activate Your Crypto Account</h2>
        <p>Complete your identity verification to unlock secure cryptocurrency trading, deposits, withdrawals and exchanges on ALPA GALAXY.</p>
        <p>{verification?.status.replaceAll("_", " ") ?? "Verification status unavailable"}</p>
        {verification?.status === "pending" && verification.verification_url?.startsWith("https://verify.elasto.ng/") &&
          <a className="block text-amber-300" href={verification.verification_url} target="_blank" rel="noreferrer">Continue with BytID</a>}
        <button className={button} disabled={!verification || busy || verification.status === "approved"} onClick={() => void verifyIdentity()}>{verification?.status === "pending" ? "Check verification status" : "Verify My Identity"}</button>
        <button className={button} onClick={() => setActivation(false)}>Maybe Later</button>
      </div>}
      {verification?.status !== "approved" && !activation && <button className={button} onClick={() => setActivation(true)}>Verify My Identity</button>}
      <h2 className="text-lg font-semibold">Exchange history</h2>
      {!history.length && <p className="mt-2 text-zinc-400">No recorded exchanges.</p>}
      {history.map((row) => <button key={row.id} onClick={() => void inspect(row.id)}
        className="mt-2 block w-full border-t border-white/10 pt-3 text-left">
        {row.from_currency.toUpperCase()} to {row.to_currency.toUpperCase()} · {statusLabel(row.status)}
      </button>)}
    </section>
    {exchange && <section className={surface + " space-y-2"}>
      <h2 className="text-lg font-semibold">Exchange receipt</h2>
      <p className="break-all text-zinc-400">{exchange.id}</p>
      <p>Status · {statusLabel(exchange.status)}</p>
      <p>Send {exchange.from_amount} {exchange.from_currency.toUpperCase()} · {exchange.from_network}</p>
      {exchange.to_amount && <p>Destination amount {exchange.to_amount} {exchange.to_currency.toUpperCase()} · {exchange.to_network}</p>}
      {exchange.compliance_required && <p>ChangeNOW has placed this exchange under compliance review.</p>}
      {canShowDeposit && <div className="rounded border border-amber-300/40 p-3">
        <p>Use only the {exchange.from_network} network and the address for this order.</p>
        <p className="break-all font-mono">{exchange.deposit_address}</p>
        <button className={button} onClick={() => void copy(exchange.deposit_address!)}>Copy address</button>
        {exchange.deposit_memo_required === false && !exchange.deposit_extra_id && <div className="my-3 w-fit bg-white p-3">
          <QRCodeSVG value={exchange.deposit_address!} size={164} title="Deposit address QR code" />
        </div>}
        {exchange.deposit_extra_id && <button className={button} onClick={() => void copy(exchange.deposit_extra_id!)}>Copy memo</button>}
        {exchange.deposit_extra_id && <p>Required deposit memo · {exchange.deposit_extra_id}</p>}
        {exchange.deposit_valid_until && <p>Expires {new Date(exchange.deposit_valid_until).toLocaleString()}</p>}
      </div>}
      {[
        ["Provider reference", exchange.provider_transaction_id], ["Deposit hash", exchange.payin_hash],
        ["Payout hash", exchange.payout_hash], ["Refund hash", exchange.refund_hash],
      ].map(([label, value]) => value && <p className="break-all" key={label}>{label} · {value}</p>)}
      <button className={button} onClick={() => void inspect(exchange.id)}>Refresh status</button>
    </section>}
  </div>;
}
