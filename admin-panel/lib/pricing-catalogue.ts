export type PricingCategory = { id: string; label: string; status: string; reason?: string; purchase_enabled?: boolean };
export type PricingProduct = {
  product: string; version: number; active: boolean; utility?: Record<string, unknown> | null;
  provider_metadata?: Record<string, unknown>; provider_product_id?: string | number;
  provider_cost_kobo?: number | null; selling_price_kobo?: number | null;
  airtime_supplier_cost_bps?: number | null; airtime_supplier_rate_evidence?: string | null;
  airtime_customer_discount_bps?: number;
  approved_provider_cost_kobo?: number | null; supplier_cost_changed?: boolean;
  fee_kobo?: number; minimum_profit_kobo?: number; face_value_kobo?: number | null;
  total_kobo?: number | null; gross_profit_kobo?: number | null; margin_bps?: number | null;
  minimum_kobo?: number | null; maximum_kobo?: number | null; featured?: boolean; promotion_active?: boolean;
  promotion_price_kobo?: number | null; promotion_starts_at?: string | null; promotion_expires_at?: string | null;
  priced?: boolean; provider_available?: boolean | null; provider_disabled?: boolean; stale?: boolean;
  purchase_available?: boolean; last_sync_at?: string | null; provider_unavailable_reason?: string | null;
};
export type PricingSyncResult = {
  status: string; products_retrieved: number; products_created: number; products_updated: number;
  products_unchanged: number; products_unavailable: number; products_awaiting_pricing: number;
  provider_errors?: Record<string, string>; supplier_cost_changes?: Array<{
    product: string; previous_cost_kobo: number | null; current_cost_kobo: number;
    approved_selling_price_kobo: number | null; requires_review: boolean;
  }>;
};
export type PricingAlert = {
  id: number; product: string; title: string; message: string;
  old_supplier_cost_kobo: number; new_supplier_cost_kobo: number;
  approved_selling_price_kobo: number; created_at: string;
};
export type PricingCatalogue = {
  products: PricingProduct[]; total: number; offset: number; limit: number; refreshed: boolean;
  synced_at?: string | null;
  last_successful_sync_at?: string | null;
  sync_result?: PricingSyncResult | null;
  alerts?: PricingAlert[];
  provider_status: Record<string, { status: string; error?: string | null }>;
  categories: PricingCategory[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validate the backend contract and make optional display metadata safe to render. */
export function normalizePricingCatalogue(value: unknown): PricingCatalogue {
  // Older deployed API revisions returned the product list directly. Treat that
  // documented list form as a catalogue with no optional provider metadata.
  if (Array.isArray(value)) {
    const products = value.filter((item): item is PricingProduct =>
      isRecord(item) && typeof item.product === "string" && Number.isSafeInteger(item.version) && typeof item.active === "boolean",
    );
    return { products, total: products.length, offset: 0, limit: products.length || 1, refreshed: false, provider_status: {}, categories: [] };
  }
  if (!isRecord(value) || !Array.isArray(value.products)) {
    throw new Error("The pricing service returned an unsupported catalogue response. Refresh the page or contact an administrator.");
  }
  const products = value.products.filter((item): item is PricingProduct =>
    isRecord(item) && typeof item.product === "string" && Number.isSafeInteger(item.version) && typeof item.active === "boolean",
  );
  const providerStatus: PricingCatalogue["provider_status"] = {};
  if (isRecord(value.provider_status)) {
    for (const [key, item] of Object.entries(value.provider_status)) {
      if (isRecord(item) && typeof item.status === "string") {
        providerStatus[key] = { status: item.status, error: typeof item.error === "string" ? item.error : null };
      }
    }
  }
  const categories = Array.isArray(value.categories)
    ? value.categories.filter((item): item is PricingCategory => isRecord(item) && typeof item.id === "string" && typeof item.label === "string" && typeof item.status === "string")
    : [];
  const rawSync = isRecord(value.sync_result) ? value.sync_result : null;
  const syncResult: PricingSyncResult | null = rawSync && typeof rawSync.status === "string" ? {
    status: rawSync.status,
    products_retrieved: numericCount(rawSync.products_retrieved),
    products_created: numericCount(rawSync.products_created),
    products_updated: numericCount(rawSync.products_updated),
    products_unchanged: numericCount(rawSync.products_unchanged),
    products_unavailable: numericCount(rawSync.products_unavailable),
    products_awaiting_pricing: numericCount(rawSync.products_awaiting_pricing),
    provider_errors: isRecord(rawSync.provider_errors)
      ? Object.fromEntries(Object.entries(rawSync.provider_errors).filter((entry): entry is [string, string] => typeof entry[1] === "string")) : {},
    supplier_cost_changes: Array.isArray(rawSync.supplier_cost_changes) ? rawSync.supplier_cost_changes.filter((row) =>
      isRecord(row) && typeof row.product === "string" &&
      (row.previous_cost_kobo === null || Number.isSafeInteger(row.previous_cost_kobo)) &&
      Number.isSafeInteger(row.current_cost_kobo) &&
      (row.approved_selling_price_kobo === null || Number.isSafeInteger(row.approved_selling_price_kobo)),
    ) as PricingSyncResult["supplier_cost_changes"] : [],
  } : null;
  const alerts = Array.isArray(value.alerts) ? value.alerts.filter((item): item is PricingAlert =>
    isRecord(item) && Number.isSafeInteger(item.id) && typeof item.product === "string" &&
    typeof item.title === "string" && typeof item.message === "string" &&
    Number.isSafeInteger(item.old_supplier_cost_kobo) && Number.isSafeInteger(item.new_supplier_cost_kobo) &&
    Number.isSafeInteger(item.approved_selling_price_kobo) && typeof item.created_at === "string",
  ) : [];
  return {
    products,
    total: Number.isSafeInteger(value.total) && Number(value.total) >= 0 ? Number(value.total) : products.length,
    offset: Number.isSafeInteger(value.offset) && Number(value.offset) >= 0 ? Number(value.offset) : 0,
    limit: Number.isSafeInteger(value.limit) && Number(value.limit) > 0 ? Number(value.limit) : products.length || 1,
    refreshed: value.refreshed === true,
    synced_at: typeof value.synced_at === "string" ? value.synced_at : null,
    last_successful_sync_at: typeof value.last_successful_sync_at === "string" ? value.last_successful_sync_at : null,
    sync_result: syncResult,
    alerts,
    provider_status: providerStatus,
    categories,
  };
}

export async function requestPricingCatalogue<T>(request: (path: string) => Promise<T>, path: string): Promise<PricingCatalogue> {
  return normalizePricingCatalogue(await request(path));
}

function numericCount(value: unknown): number {
  return Number.isSafeInteger(value) && Number(value) >= 0 ? Number(value) : 0;
}

/** Describe the result the API actually returned. A successful HTTP response
 * alone does not prove that a supplier catalogue was fetched or synchronized.
 */
export function pricingRefreshMessage(result: PricingCatalogue): string {
  const products = result.total;
  const failures = Object.values(result.provider_status).filter((status) => status.status === "unavailable").length;
  const sync = result.sync_result;

  if (!result.refreshed) {
    return products === 0
      ? "The backend returned zero saved products and did not confirm a supplier refresh. No catalogue synchronization was recorded."
      : `The backend returned ${products} saved product(s), but did not confirm a supplier refresh.`;
  }
  if (failures > 0) {
    return `Supplier refresh ${sync?.status === "failed" ? "failed" : "partially completed"}. ${failures} provider catalogue(s) failed; ` +
      `${sync?.products_retrieved ?? 0} products retrieved, ${sync?.products_created ?? 0} new, ${sync?.products_updated ?? 0} updated, ` +
      `${sync?.products_unchanged ?? 0} unchanged. Saved products and approved prices were preserved.`;
  }
  if (sync?.status === "already_running") return "A supplier catalogue synchronization is already running. Refresh saved catalogue status shortly.";
  if (sync && (sync.status === "failed" || sync.status === "partial")) {
    return `Supplier refresh ${sync.status}. ${sync.products_retrieved} products retrieved, ${sync.products_created} new, ` +
      `${sync.products_updated} updated, ${sync.products_unchanged} unchanged. Existing saved catalogue records and approved prices were preserved.`;
  }
  if (products === 0) {
    return "Supplier refresh returned zero products. No product or price changes were made; check the provider response before treating this as synchronized.";
  }

  const retrieved = sync?.products_retrieved ?? products;
  const awaitingPricing = sync?.products_awaiting_pricing ?? result.products.filter((product) => !product.priced).length;
  const unavailable = sync?.products_unavailable ?? result.products.filter((product) => product.provider_available === false).length;
  const changedCosts = sync?.supplier_cost_changes?.length ?? result.products.filter((product) => product.supplier_cost_changed).length;
  return `Supplier synchronization ${sync?.status ?? "completed"}. ${retrieved} products retrieved, ${sync?.products_created ?? 0} new, ` +
    `${sync?.products_updated ?? 0} updated, ${sync?.products_unchanged ?? 0} unchanged. ${awaitingPricing} await pricing, ` +
    `${unavailable} are unavailable, and ${changedCosts} supplier cost change(s) need review. Approved selling prices were preserved.`;
}
