"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { PricingCatalogue, PricingProduct, pricingRefreshMessage, requestPricingCatalogue } from "@/lib/pricing-catalogue";
import { pricingFieldInitialValue } from "@/lib/pricing-form";
type Category = PricingCatalogue["categories"][number];
type Product = PricingProduct;
type Catalogue = PricingCatalogue;

type BulkMode = "cost" | "fixed" | "percentage";
type BulkPreviewRow = { row: Product; selling: number; expectedProfit: number; eligible: boolean; reason?: string };

const input = "mt-1 w-full rounded-lg border border-white/15 bg-[#090a0b] px-3 py-2.5 text-white outline-none focus:border-amber-300";
const button = "rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:border-amber-300/70 disabled:opacity-50";
const categories = [
  ["all", "All products"], ["data", "Mobile data"], ["airtime", "Airtime"], ["cable", "Cable TV"],
  ["electricity", "Electricity"], ["betting", "Betting"], ["smile", "Smile internet"],
  ["exam", "Examination PINs"], ["recharge", "Recharge PINs"], ["wallet_deposit", "Deposit charges"],
  ["bank_withdrawal", "Withdrawal charges"], ["crypto", "Crypto fees"],
];

function money(value: number | null | undefined) {
  if (value == null || !Number.isSafeInteger(value)) return "—";
  const whole = Math.trunc(value / 100).toLocaleString("en-NG");
  return `₦${whole}.${String(value % 100).padStart(2, "0")}`;
}

function label(product: Product) {
  return String(product.utility?.label || product.product.replaceAll(".", " · "));
}

function exportCsv(rows: Product[]) {
  const columns = ["product", "provider_product_id", "version", "provider_cost_kobo", "airtime_supplier_cost_bps", "airtime_customer_discount_bps", "selling_price_kobo", "gross_profit_kobo", "margin_bps", "active", "stale"] as const;
  const quote = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const csv = [columns.join(","), ...rows.map((row) => columns.map((column) => quote(row[column])).join(","))].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = "alpa-product-pricing.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function PricingPage() {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [category, setCategory] = useState("all");
  const [network, setNetwork] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");
  const [catalogueError, setCatalogueError] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [history, setHistory] = useState<Product[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [bulkMarkup, setBulkMarkup] = useState("");
  const [bulkMode, setBulkMode] = useState<BulkMode>("fixed");
  const [bulkMinimumProfit, setBulkMinimumProfit] = useState("0");
  const [bulkApproved, setBulkApproved] = useState(false);
  const initialSync = useRef(false);

  const rows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (catalogue?.products ?? []).filter((item) =>
      (category === "all" || item.product.split(".")[1] === category) &&
      (category !== "data" || network === "all" || String(item.provider_metadata?.network_name ?? item.utility?.label ?? "").toLowerCase().includes(network)) &&
      (category !== "data" || planFilter === "all" || (planFilter === "hot" ? item.featured === true :
        planFilter === "other" ? !/daily|day|weekly|week|monthly|month|night/i.test(`${item.provider_metadata?.validity ?? ""} ${item.provider_metadata?.plantype ?? ""}`) :
          new RegExp(planFilter === "daily" ? "daily|[0-9]+ day" : planFilter === "weekly" ? "weekly|[0-9]+ week" : planFilter === "monthly" ? "monthly|[0-9]+ month" : "night", "i").test(`${item.provider_metadata?.validity ?? ""} ${item.provider_metadata?.plantype ?? ""}`))) &&
      (!needle || `${item.product} ${label(item)} ${item.provider_product_id ?? ""}`.toLowerCase().includes(needle)),
    );
  }, [catalogue, category, network, planFilter, search]);

  const bulkPreview = useMemo<BulkPreviewRow[]>(() => {
    const markup = Number(bulkMarkup || "0");
    const minimumProfit = Number(bulkMinimumProfit || "0");
    const bps = bulkMode === "percentage" ? markup : 0;
    const fixed = bulkMode === "fixed" ? markup : 0;
    return rows.filter((row) => selected.includes(row.product)).map((row) => {
      const utility = row.utility;
      const isVariable = utility?.service === "airtime" || utility?.service === "electricity" || utility?.service === "betting" ||
        (utility?.service === "cable" && row.minimum_kobo !== row.maximum_kobo);
      const fee = Number(utility?.provider_fee_kobo ?? 0);
      const cost = row.provider_cost_kobo ?? (row.minimum_kobo == null ? null : row.minimum_kobo + fee);
      const reason = row.provider_disabled ? "Provider disabled" : row.provider_available !== true ? "Provider availability unverified" :
        (row.provider_product_id == null || String(row.provider_product_id).trim() === "") ? "Provider product ID missing" :
          (cost == null || !Number.isSafeInteger(cost) || cost <= 0) ? "Supplier cost unavailable" :
            (row.minimum_kobo == null || row.maximum_kobo == null || row.minimum_kobo <= 0 || row.maximum_kobo < row.minimum_kobo) ? "Verified limits unavailable" :
              (!Number.isSafeInteger(markup) || markup < 0 || !Number.isSafeInteger(minimumProfit) || minimumProfit < 0) ? "Invalid markup or profit floor" : undefined;
      if (reason || cost == null) return { row, selling: 0, expectedProfit: 0, eligible: false, reason };
      const costMinor = BigInt(cost);
      const sellingMinor = costMinor + BigInt(fixed) + ((costMinor * BigInt(bps) + BigInt(5000)) / BigInt(10000));
      const expectedProfitMinor = sellingMinor + BigInt(row.fee_kobo ?? 0) - costMinor;
      if (sellingMinor > BigInt("1000000000000000") || expectedProfitMinor < BigInt(minimumProfit)) {
        return { row, selling: 0, expectedProfit: 0, eligible: false, reason: "Price exceeds limits or minimum profit is not met" };
      }
      if (isVariable && row.minimum_kobo !== row.maximum_kobo) {
        const minimumCost = BigInt(row.minimum_kobo ?? 0) + BigInt(fee);
        const minimumSelling = minimumCost + BigInt(fixed) + ((minimumCost * BigInt(bps) + BigInt(5000)) / BigInt(10000));
        if (minimumSelling + BigInt(row.fee_kobo ?? 0) - minimumCost < BigInt(minimumProfit)) {
          return { row, selling: 0, expectedProfit: 0, eligible: false, reason: "Minimum profit is not met at the minimum amount" };
        }
      }
      return { row, selling: Number(sellingMinor), expectedProfit: Number(expectedProfitMinor), eligible: true };
    });
  }, [bulkMarkup, bulkMinimumProfit, bulkMode, rows, selected]);
  const eligiblePreview = bulkPreview.filter((item) => item.eligible);
  const ineligiblePreview = bulkPreview.filter((item) => !item.eligible);

  const load = useCallback(async (refresh = false) => {
    setBusy(true);
    setMessage("");
    setCatalogueError("");
    try {
      const query = new URLSearchParams({ refresh: String(refresh), offset: "0", limit: "500" });
      if (refresh && category !== "all") query.set("category", category);
      const result = await requestPricingCatalogue(api, `/admin/pricing/catalogue?${query}`);
      setCatalogue(result);
      setSelected([]);
      if (refresh) {
        setMessage(pricingRefreshMessage(result));
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unable to load product pricing.";
      setCatalogueError(/\b401\b|unauthori[sz]ed|session expired/i.test(detail)
        ? "Your administrator session has expired. Sign in again to view product pricing."
        : detail);
    } finally {
      setBusy(false);
    }
  }, [category]);

  useEffect(() => {
    const shouldRefresh = !initialSync.current;
    initialSync.current = true;
    void load(shouldRefresh);
  }, [load]);

  const stats = useMemo(() => ({
    total: (catalogue?.products ?? []).length,
    active: (catalogue?.products ?? []).filter((row) => row.active).length,
    disabled: (catalogue?.products ?? []).filter((row) => !row.active).length,
    featured: (catalogue?.products ?? []).filter((row) => row.featured).length,
    unpriced: (catalogue?.products ?? []).filter((row) => !row.priced).length,
  }), [catalogue]);

  async function openEdit(product: Product) {
    setEditing(product);
    setHistory([]);
    setHistoryBusy(true);
    try {
      setHistory(await api<Product[]>(`/admin/pricing/${encodeURIComponent(product.product)}`));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load price history.");
    } finally {
      setHistoryBusy(false);
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const data = new FormData(event.currentTarget);
    const amount = (name: string) => {
      const raw = String(data.get(name) ?? "").trim();
      return raw ? Number(raw) : null;
    };
    const asIso = (name: string) => {
      const raw = String(data.get(name) ?? "").trim();
      return raw ? new Date(raw).toISOString() : null;
    };
    const terms = {
      active: data.has("active"), provider_cost_kobo: amount("provider_cost_kobo"),
      airtime_supplier_cost_bps: amount("airtime_supplier_cost_bps"),
      airtime_supplier_rate_evidence: String(data.get("airtime_supplier_rate_evidence") ?? "").trim() || null,
      airtime_customer_discount_bps: amount("airtime_customer_discount_bps") ?? 0,
      selling_price_kobo: amount("selling_price_kobo"), fixed_markup_kobo: amount("fixed_markup_kobo") ?? 0,
      markup_bps: amount("markup_bps") ?? 0, fee_kobo: amount("fee_kobo") ?? 0,
      minimum_profit_kobo: amount("minimum_profit_kobo") ?? 0,
      minimum_kobo: amount("minimum_kobo"), maximum_kobo: amount("maximum_kobo"), utility: editing.utility ?? null,
      featured: data.has("featured"), promotion_active: data.has("promotion_active"),
      promotion_price_kobo: amount("promotion_price_kobo"), promotion_starts_at: asIso("promotion_starts_at"),
      promotion_expires_at: asIso("promotion_expires_at"),
    };
    if (terms.minimum_kobo == null || terms.maximum_kobo == null) {
      setMessage("Enter verified minimum and maximum transaction limits before publishing.");
      return;
    }
    setBusy(true);
    try {
      await api(`/admin/pricing/${encodeURIComponent(editing.product)}`, {
        method: "POST", body: JSON.stringify({ ...terms, previous_version: editing.version,
          change_reason: String(data.get("change_reason") ?? "Administrator price update") }),
      });
      setEditing(null);
      setMessage("A new immutable price version was published.");
      await load(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to publish this price.");
    } finally {
      setBusy(false);
    }
  }

  async function publishBulk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const markup = Number(bulkMarkup);
    const minimumProfit = Number(bulkMinimumProfit);
    if (!Number.isSafeInteger(markup) || markup < 0 || !Number.isSafeInteger(minimumProfit) || minimumProfit < 0 || selected.length < 1) {
      setMessage("Choose products and enter valid non-negative markup and minimum profit values.");
      return;
    }
    if (!eligiblePreview.length || !bulkApproved) {
      setMessage("Review the eligible product prices and explicitly approve publication before activation.");
      return;
    }
    const picked = eligiblePreview.map((item) => item.row);
    setBusy(true);
    try {
      await api("/admin/pricing-bulk", { method: "POST", body: JSON.stringify({
        reason: `Administrator approved ${bulkMode} pricing update`, items: picked.map((row) => ({
          product: row.product, previous_version: row.version,
          terms: { active: true, provider_cost_kobo: (row.utility?.service === "airtime" || row.utility?.service === "electricity" || row.utility?.service === "betting" || (row.utility?.service === "cable" && row.minimum_kobo !== row.maximum_kobo)) ? null : row.provider_cost_kobo, selling_price_kobo: null,
            fixed_markup_kobo: bulkMode === "fixed" ? markup : 0, markup_bps: bulkMode === "percentage" ? markup : 0,
            airtime_supplier_cost_bps: row.airtime_supplier_cost_bps ?? null,
            airtime_supplier_rate_evidence: row.airtime_supplier_rate_evidence ?? null,
            airtime_customer_discount_bps: row.airtime_customer_discount_bps ?? 0,
            fee_kobo: row.fee_kobo ?? 0, minimum_profit_kobo: minimumProfit,
            minimum_kobo: row.minimum_kobo, maximum_kobo: row.maximum_kobo,
            utility: row.utility ?? null, featured: row.featured ?? false, promotion_active: false,
            promotion_price_kobo: null, promotion_starts_at: null, promotion_expires_at: null },
        })),
      }) });
      setMessage(`Published pricing for ${picked.length} eligible products atomically${ineligiblePreview.length ? `. Skipped ${ineligiblePreview.length} ineligible product(s)` : ""}.`);
      setSelected([]);
      setBulkApproved(false);
      await load(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bulk price update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function deactivateSelected() {
    const picked = rows.filter((row) => selected.includes(row.product) && row.version > 0);
    if (!picked.length) {
      setMessage("Select products with existing price versions to disable.");
      return;
    }
    setBusy(true);
    try {
      await api("/admin/pricing-deactivate-bulk", { method: "POST", body: JSON.stringify({
        reason: "Administrator bulk product deactivation",
        items: picked.map((row) => ({ product: row.product, previous_version: row.version })),
      }) });
      setSelected([]);
      setBulkApproved(false);
      setMessage(`Disabled ${picked.length} products. Their prior price versions were preserved.`);
      await load(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Bulk deactivation failed.");
    } finally {
      setBusy(false);
    }
  }

  async function acknowledgeCatalogueAlert(id: number) {
    try {
      await api(`/admin/pricing/catalogue/alerts/${id}/read`, { method: "POST" });
      await load(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to acknowledge supplier cost alert.");
    }
  }

  return (
    <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-amber-300/15 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-xs uppercase tracking-[0.25em] text-amber-300/70">ALPA GALAXY · Administration</p>
          <h1 className="mt-2 text-3xl font-semibold text-amber-300">Product pricing</h1>
          <p className="mt-1 max-w-2xl text-sm text-white/60">Provider catalogues, versioned customer prices, availability and expected margins in one place.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={button} disabled={busy} onClick={() => void load(false)}>Refresh saved catalogue</button>
          <button className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50" disabled={busy} onClick={() => void load(true)}>
            {busy ? "Working…" : "Synchronize provider catalogues"}
          </button>
          <button className={button} disabled={!rows.length} onClick={() => exportCsv(rows)}>Export CSV</button>
        </div>
      </header>

      {message && <p role="status" className="rounded-lg border border-amber-300/20 bg-amber-300/5 px-4 py-3 text-sm text-amber-100">{message}</p>}
      {catalogueError && <div role="alert" className="rounded-lg border border-rose-300/25 bg-rose-300/5 px-4 py-3 text-sm text-rose-100">
        <p>{catalogueError}</p>
        {catalogueError.includes("session has expired") ? <a className="mt-2 inline-block underline" href="/login">Administrator sign in</a> :
          <button className="mt-2 underline" disabled={busy} onClick={() => void load(false)}>Retry pricing catalogue</button>}
      </div>}
      {!catalogue && busy && <p role="status" className="rounded-lg border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/60">Loading saved pricing and provider status…</p>}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[["Products", stats.total], ["Active", stats.active], ["Disabled", stats.disabled], ["Featured", stats.featured], ["Unpriced", stats.unpriced]].map(([title, value]) =>
          <article key={title} className="rounded-xl border border-white/10 bg-[#0d0f11] p-4"><p className="text-xs uppercase tracking-wide text-white/50">{title}</p><p className="mt-2 text-2xl font-semibold text-white">{value}</p></article>)}
      </section>

      {catalogue?.provider_status && <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(catalogue.provider_status).map(([provider, status]) => <div key={provider} className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs">
          <span className="capitalize text-white/70">BigiSub · {provider}</span><span className={`ml-2 ${status.status === "available" ? "text-emerald-300" : status.status === "unavailable" ? "text-rose-300" : "text-white/40"}`}>{status.status}</span>
          {status.error && <p className="mt-1 text-white/50">{status.error}</p>}
        </div>)}
      </section>}
      {catalogue?.alerts && catalogue.alerts.length > 0 && <section aria-label="Supplier cost alerts" className="space-y-2 rounded-xl border border-rose-300/25 bg-rose-300/5 p-4">
        <h2 className="text-sm font-semibold text-rose-200">Supplier cost changes require review</h2>
        {catalogue.alerts.map((alert) => <article key={alert.id} className="flex flex-col gap-2 border-t border-rose-300/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0"><p className="text-sm text-white">{alert.title} · {alert.product}</p><p className="mt-1 text-xs text-white/60">Supplier cost changed from {money(alert.old_supplier_cost_kobo)} to {money(alert.new_supplier_cost_kobo)}. Approved selling price is {money(alert.approved_selling_price_kobo)}. Purchases below the current supplier cost plus profit floor are paused.</p></div>
          <button className={button} onClick={() => void acknowledgeCatalogueAlert(alert.id)}>Mark reviewed</button>
        </article>)}
      </section>}
      {catalogue?.last_successful_sync_at && <p className="text-xs text-white/45">Last complete supplier synchronization {new Date(catalogue.last_successful_sync_at).toLocaleString()}</p>}
      <p className="rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs text-white/60">Catalogue and price-version management do not initiate purchases. Live purchase availability is reported by the backend for each service.</p>

      <nav aria-label="Product categories" className="flex gap-2 overflow-x-auto pb-2">
        {categories.map(([id, name]) => {
          const status = catalogue?.categories?.find((item) => item.id === id);
          return <button key={id} title={status?.reason} className={`shrink-0 rounded-full border px-3 py-2 text-xs ${category === id ? "border-amber-300 bg-amber-300 text-black" : "border-white/15 text-white/70 hover:border-amber-300/50"}`} onClick={() => setCategory(id)}>{name}{status?.status === "unavailable" && <span className="ml-2 text-rose-300">Unavailable</span>}{status?.purchase_enabled === false && status.status !== "unavailable" && <span className="ml-2 text-amber-300">Live purchases off</span>}</button>;
        })}
      </nav>

      {category === "data" && <section className="space-y-3 rounded-lg border border-white/10 bg-black/25 p-3">
        <div className="flex flex-wrap gap-2" aria-label="Mobile network">
          {[["all", "All networks"], ["mtn", "MTN"], ["airtel", "Airtel"], ["glo", "Glo"], ["9mobile", "9mobile"]].map(([id, text]) =>
            <button key={id} className={`rounded-full px-3 py-1.5 text-xs ${network === id ? "bg-amber-300 text-black" : "border border-white/15 text-white/60"}`} onClick={() => setNetwork(id)}>{text}</button>)}
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Data plan validity">
          {[["all", "All plans"], ["hot", "Hot Deals"], ["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"], ["night", "Night"], ["other", "Other"]].map(([id, text]) =>
            <button key={id} className={`rounded-full px-3 py-1.5 text-xs ${planFilter === id ? "bg-amber-300 text-black" : "border border-white/15 text-white/60"}`} onClick={() => setPlanFilter(id)}>{text}</button>)}
        </div>
      </section>}

      <section className="space-y-4 rounded-xl border border-white/10 bg-[#0d0f11] p-4 sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <label className="w-full max-w-xl text-sm text-white/70">Search product, operator or provider identifier
            <input className={input} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. MTN 2GB, DStv, Ikeja" />
          </label>
          <div className="text-xs text-white/50">{catalogue?.synced_at ? `Last sync ${new Date(catalogue.synced_at).toLocaleString()}` : "Showing saved price versions. Synchronize to discover provider products."}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} disabled={busy} onClick={() => { setSelected(rows.map((row) => row.product)); setBulkApproved(false); }}>Select all visible</button>
          <button type="button" className={button} disabled={busy} onClick={() => { setSelected(rows.filter((row) => {
            const amountService = ["airtime", "electricity", "betting"].includes(String(row.utility?.service));
            const hasCostOrAmountFormula = row.provider_cost_kobo != null || (amountService && row.minimum_kobo != null && (row.fee_kobo ?? 0) >= 0);
            return row.provider_available === true && !row.provider_disabled && row.provider_product_id != null && hasCostOrAmountFormula && row.minimum_kobo != null && row.maximum_kobo != null;
          }).map((row) => row.product)); setBulkApproved(false); }}>Select eligible shown products</button>
          <button type="button" className={button} disabled={busy || !selected.length} onClick={() => { setSelected([]); setBulkApproved(false); }}>Clear selection</button>
          <button type="button" className={button} disabled={busy || !selected.some((product) => rows.some((row) => row.product === product && row.version > 0))} onClick={() => void deactivateSelected()}>Disable selected priced products</button>
          <button type="button" className={button} disabled={busy} onClick={() => void load(true)}>Sync {category === "all" ? "all categories" : category}</button>
        </div>

        {selected.length > 0 && <form onSubmit={publishBulk} className="space-y-3 rounded-lg border border-amber-300/20 bg-amber-300/5 p-3">
          <p className="text-sm text-amber-100">Preview before publishing. Eligible selections can be activated independently while ineligible selections remain unchanged.</p>
          <p className="text-xs text-white/70">Selected {bulkPreview.length} · Ready to activate {eligiblePreview.length} · Ineligible {ineligiblePreview.length}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs text-white/70">Pricing rule<select className={input} value={bulkMode} onChange={(event) => { setBulkMode(event.target.value as BulkMode); setBulkApproved(false); }}><option value="cost">Supplier cost</option><option value="fixed">Fixed markup</option><option value="percentage">Percentage markup</option></select></label>
            {bulkMode !== "cost" && <label className="text-xs text-white/70">{bulkMode === "fixed" ? "Fixed markup (kobo)" : "Markup (basis points)"}<input className={input} type="number" min="0" step="1" value={bulkMarkup} onChange={(event) => { setBulkMarkup(event.target.value); setBulkApproved(false); }} required /></label>}
            <label className="text-xs text-white/70">Minimum profit (kobo)<input className={input} type="number" min="0" step="1" value={bulkMinimumProfit} onChange={(event) => { setBulkMinimumProfit(event.target.value); setBulkApproved(false); }} required /></label>
          </div>
          <div className="max-h-56 overflow-auto rounded border border-white/10 text-xs">
            {bulkPreview.map((item) => <div key={item.row.product} className={`grid grid-cols-[1fr_auto_auto] gap-3 border-b border-white/5 p-2 ${item.eligible ? "" : "text-rose-300"}`}><span className="truncate">{label(item.row)}{item.reason ? ` · ${item.reason}` : ""}</span><span>{item.eligible ? money(item.selling) : "Not eligible"}</span><span>{item.eligible ? `profit ${money(item.expectedProfit)}` : "—"}</span></div>)}
          </div>
          <label className="flex items-center gap-2 text-xs text-white/75"><input type="checkbox" checked={bulkApproved} onChange={(event) => setBulkApproved(event.target.checked)} disabled={!eligiblePreview.length} /> I reviewed the eligible prices and authorize publishing/activation. Ineligible rows will be skipped.</label>
          <button disabled={busy || !bulkApproved || !eligiblePreview.length} className="rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">Approve and activate {eligiblePreview.length} eligible product(s)</button>
        </form>}

        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="min-w-[1050px] w-full text-left text-sm">
            <thead className="bg-black/50 text-xs uppercase tracking-wide text-white/50"><tr>
              <th className="p-3"><input aria-label="Select all visible products" type="checkbox" checked={rows.length > 0 && rows.every((row) => selected.includes(row.product))} onChange={(event) => { setSelected(event.target.checked ? rows.map((row) => row.product) : []); setBulkApproved(false); }} /></th>
              <th className="p-3">Product</th><th className="p-3">Provider ID</th><th className="p-3">Supplier cost</th><th className="p-3">Selling price</th><th className="p-3">Expected gross profit</th><th className="p-3">Margin</th><th className="p-3">Status</th><th className="p-3">Action</th>
            </tr></thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row) => <tr key={row.product} className="hover:bg-white/[0.025]">
                <td className="p-3"><input aria-label={`Select ${label(row)}`} type="checkbox" checked={selected.includes(row.product)} onChange={(event) => { setSelected(event.target.checked ? [...new Set([...selected, row.product])] : selected.filter((code) => code !== row.product)); setBulkApproved(false); }} /></td>
                <td className="p-3"><div className="font-medium text-white">{label(row)}</div><div className="mt-1 text-xs text-white/40">{row.provider_metadata?.validity ? `${row.provider_metadata.size ?? row.provider_metadata.plan_volume ?? ""} · ${row.provider_metadata.validity} · ` : ""}{row.product} · v{row.version}</div></td>
                <td className="p-3 text-white/70">{row.provider_product_id ?? row.product.split(".").at(-1)}</td>
                <td className="p-3 text-white/70">{money(row.provider_cost_kobo)}{row.supplier_cost_changed && <div className="mt-1 max-w-40 text-xs text-amber-300">Approved version used {money(row.approved_provider_cost_kobo)}</div>}</td><td className="p-3 text-white">{money(row.total_kobo ?? row.selling_price_kobo)}</td>
                <td className="p-3 text-white/70">{money(row.gross_profit_kobo)}</td><td className="p-3 text-white/70">{row.margin_bps == null ? "—" : `${(row.margin_bps / 100).toFixed(2)}%`}</td>
                <td className="p-3"><span className={row.stale ? "text-amber-300" : row.active ? "text-emerald-300" : "text-white/45"}>{row.stale ? "Stale catalogue" : row.active ? "Active pricing" : row.priced ? "Disabled" : "Needs pricing"}</span>{row.provider_disabled && <div className="text-xs text-rose-300">Provider disabled</div>}{row.provider_unavailable_reason && <div className="max-w-48 text-xs text-rose-300">{row.provider_unavailable_reason}</div>}</td>
                <td className="p-3"><button className="text-amber-300 underline underline-offset-4" onClick={() => void openEdit(row)}>Manage price</button></td>
              </tr>)}
              {!busy && catalogue && rows.length === 0 && <tr><td colSpan={9} className="p-10 text-center text-white/50">No matching provider products or saved price versions.</td></tr>}
              {busy && <tr><td colSpan={9} className="p-8 text-center text-white/50">Loading catalogue…</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {editing && <div role="dialog" aria-modal="true" aria-labelledby="price-dialog-title" className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-3 sm:p-8">
        <div className="mx-auto my-4 max-w-3xl rounded-2xl border border-amber-300/20 bg-[#111315] p-5 shadow-2xl sm:p-7">
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-amber-300/70">Version {editing.version}</p><h2 id="price-dialog-title" className="mt-1 text-xl font-semibold text-amber-300">{label(editing)}</h2><p className="mt-1 break-all text-xs text-white/45">{editing.product}</p></div><button className={button} onClick={() => setEditing(null)}>Close</button></div>
          {editing.stale && <p className="mt-4 rounded border border-amber-300/25 bg-amber-300/5 p-3 text-sm text-amber-100">The provider catalogue could not confirm this item on the last refresh. Verify supplier cost and limits before publishing.</p>}
          <form className="mt-5 space-y-5" onSubmit={publish}>
            <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
              {editing.utility?.service === "airtime" && <>
                <label className="text-sm text-white/70">Verified supplier cost rate (basis points of face value)<input className={input} name="airtime_supplier_cost_bps" type="number" min="1" max="20000" step="1" defaultValue={editing.airtime_supplier_cost_bps ?? ""} /></label>
                <label className="text-sm text-white/70">Supplier rate evidence reference<input className={input} name="airtime_supplier_rate_evidence" type="text" minLength={5} maxLength={200} defaultValue={editing.airtime_supplier_rate_evidence ?? ""} placeholder="Merchant pricing reference" /></label>
                <label className="text-sm text-white/70">Customer discount (basis points)<input className={input} name="airtime_customer_discount_bps" type="number" min="0" max="10000" step="1" defaultValue={editing.airtime_customer_discount_bps ?? 0} /></label>
                <p className="text-xs text-white/50 sm:col-span-2">Use the exact account-specific airtime rate from BigiSub’s merchant pricing view. A reference is required before variable-amount airtime can be activated.</p>
              </>}
              {[["provider_cost_kobo", "Supplier cost (kobo)"], ["selling_price_kobo", "Fixed selling price (kobo, optional)"], ["fixed_markup_kobo", "Fixed markup (kobo)"], ["markup_bps", "Percentage markup (basis points)"], ["fee_kobo", "Customer transaction fee (kobo)"], ["minimum_profit_kobo", "Minimum permitted profit (kobo)"], ["minimum_kobo", "Minimum amount (kobo)"], ["maximum_kobo", "Maximum amount (kobo)"]].map(([name, title]) => <label key={name} className="text-sm text-white/70">{title}<input className={input} name={name} type="number" step="1" min="0" defaultValue={pricingFieldInitialValue(name, editing as unknown as Record<string, number | null>)} /></label>)}
              <label className="flex items-center gap-2 text-sm text-white/70"><input name="active" type="checkbox" defaultChecked={editing.active} />Active pricing</label>
              <label className="flex items-center gap-2 text-sm text-white/70"><input name="featured" type="checkbox" defaultChecked={editing.featured} />Featured product</label>
              <label className="flex items-center gap-2 text-sm text-white/70"><input name="promotion_active" type="checkbox" defaultChecked={editing.promotion_active} />Promotion active in date range</label>
              <label className="text-sm text-white/70 sm:col-span-2">Change reason<input className={input} name="change_reason" minLength={5} maxLength={300} defaultValue="Administrator price update" required /></label>
              <label className="text-sm text-white/70">Promotion selling price (kobo)<input className={input} name="promotion_price_kobo" type="number" min="1" defaultValue={editing.promotion_price_kobo ?? ""} /></label>
              <label className="text-sm text-white/70">Promotion starts<input className={input} name="promotion_starts_at" type="datetime-local" defaultValue={editing.promotion_starts_at ? new Date(editing.promotion_starts_at).toISOString().slice(0, 16) : ""} /></label>
              <label className="text-sm text-white/70">Promotion expires<input className={input} name="promotion_expires_at" type="datetime-local" defaultValue={editing.promotion_expires_at ? new Date(editing.promotion_expires_at).toISOString().slice(0, 16) : ""} /></label>
            </fieldset>
            <div className="rounded-lg border border-white/10 p-3"><p className="text-xs uppercase tracking-wide text-white/50">Provider mapping · synchronized from provider metadata</p><pre className="mt-2 max-h-40 overflow-auto text-xs text-white/70">{JSON.stringify(editing.utility, null, 2)}</pre></div>
            <div><h3 className="font-medium text-white">Price history</h3>{historyBusy ? <p className="mt-2 text-sm text-white/50">Loading history…</p> : history.length ? <ul className="mt-2 max-h-32 space-y-1 overflow-auto text-xs text-white/60">{history.map((item) => <li key={item.version}>v{item.version} · {item.active ? "Active" : "Disabled"} · cost {money(item.provider_cost_kobo)} · total {money(item.total_kobo)}</li>)}</ul> : <p className="mt-2 text-sm text-white/50">This product has no published price version.</p>}</div>
            <p className="text-xs text-white/50">Expected gross profit is a pricing estimate. Realized profit is recorded only after authoritative successful settlement. Below-cost prices are rejected by the backend.</p>
            <button disabled={busy} className="w-full rounded-lg bg-amber-300 px-4 py-3 font-semibold text-black">Publish new price version</button>
          </form>
        </div>
      </div>}
    </main>
  );
}
