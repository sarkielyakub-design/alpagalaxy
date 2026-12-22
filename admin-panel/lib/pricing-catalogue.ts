export type PricingCategory = { id: string; label: string; status: string; reason?: string; purchase_enabled?: boolean };
export type PricingProduct = {
  product: string; version: number; active: boolean; utility?: Record<string, unknown> | null;
  provider_metadata?: Record<string, unknown>; provider_product_id?: string | number;
  provider_cost_kobo?: number | null; selling_price_kobo?: number | null;
  approved_provider_cost_kobo?: number | null; supplier_cost_changed?: boolean;
  fee_kobo?: number; minimum_profit_kobo?: number; face_value_kobo?: number | null;
  total_kobo?: number | null; gross_profit_kobo?: number | null; margin_bps?: number | null;
  minimum_kobo?: number | null; maximum_kobo?: number | null; featured?: boolean; promotion_active?: boolean;
  promotion_price_kobo?: number | null; promotion_starts_at?: string | null; promotion_expires_at?: string | null;
  priced?: boolean; provider_available?: boolean | null; provider_disabled?: boolean; stale?: boolean;
  purchase_available?: boolean; last_sync_at?: string | null; provider_unavailable_reason?: string | null;
};
export type PricingCatalogue = {
  products: PricingProduct[]; total: number; offset: number; limit: number; refreshed: boolean;
  synced_at?: string | null;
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
  return {
    products,
    total: Number.isSafeInteger(value.total) && Number(value.total) >= 0 ? Number(value.total) : products.length,
    offset: Number.isSafeInteger(value.offset) && Number(value.offset) >= 0 ? Number(value.offset) : 0,
    limit: Number.isSafeInteger(value.limit) && Number(value.limit) > 0 ? Number(value.limit) : products.length || 1,
    refreshed: value.refreshed === true,
    synced_at: typeof value.synced_at === "string" ? value.synced_at : null,
    provider_status: providerStatus,
    categories,
  };
}

export async function requestPricingCatalogue<T>(request: (path: string) => Promise<T>, path: string): Promise<PricingCatalogue> {
  return normalizePricingCatalogue(await request(path));
}
