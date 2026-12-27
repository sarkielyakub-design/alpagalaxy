const CHECKOUT_ORIGIN = "https://checkout.paystack.com";

export function trustedPaystackAuthorizationUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 600) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.origin !== CHECKOUT_ORIGIN ||
      !url.pathname ||
      url.username ||
      url.password
    ) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function redirectToPaystackCheckout(
  value: unknown,
  navigate: (authorizationUrl: string) => void,
): boolean {
  const authorizationUrl = trustedPaystackAuthorizationUrl(value);
  if (!authorizationUrl) return false;
  navigate(authorizationUrl);
  return true;
}
