export type PricingFormValues = Record<string, number | null | undefined>;

/** Keep optional zero-invalid prices blank while defaulting fee and markup fields to zero. */
export function pricingFieldInitialValue(name: string, product: PricingFormValues): number | "" {
  const current = product[name];
  if (current !== null && current !== undefined) return current;
  if (name === "minimum_kobo" || name === "maximum_kobo") return product.face_value_kobo ?? "";
  if (name === "provider_cost_kobo" || name === "selling_price_kobo") return "";
  return 0;
}
