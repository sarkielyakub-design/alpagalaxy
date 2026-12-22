const BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000/api/v1'
).replace(/\/$/, '');

export function getCustomerToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('customer_token');
}

export function clearCustomerToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('customer_token');
  }
}

export async function customerApi<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = getCustomerToken();

  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
    redirect: 'error',
  });

  const text = await response.text();

  let data: unknown = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const detail =
      typeof data === 'object' &&
      data !== null &&
      'detail' in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;

    if (
      response.status === 401 &&
      !(detail === 'Invalid transaction PIN.' && (
        path === '/paystack/withdraw' || path === '/auth/transaction-pin' ||
        (path.startsWith('/utilities/purchases/') && (path.endsWith('/confirm') || path.endsWith('/voucher')))
      )) &&
      typeof window !== 'undefined'
    ) {
      clearCustomerToken();
      window.location.href = '/account/login';
    }

    throw new Error(detail);
  }

  return data as T;
}
