'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { customerApi, clearCustomerToken } from '@/lib/customer-api';

import type { VerificationCapabilities } from '@/lib/verification';

type User = {
  id: string;
  email: string;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  has_transaction_pin: boolean;
};

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [capabilities, setCapabilities] = useState<VerificationCapabilities>();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void customerApi<VerificationCapabilities>('/auth/capabilities').then(setCapabilities).catch(() => setCapabilities(undefined));
    customerApi<User>('/auth/me')
      .then(setUser)
      .catch(err => setError(err instanceof Error ? err.message : 'Unable to load profile'));
  }, []);

  async function savePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const pin = String(data.get('pin') ?? '');
    const current = String(data.get('current_pin') ?? '');
    form.reset();
    setError('');
    setNotice('');
    if (pin !== data.get('confirm_pin')) {
      setError('The new PIN entries must match.');
      return;
    }
    setBusy(true);
    try {
      await customerApi('/auth/transaction-pin', {
        method: 'POST', body: JSON.stringify({ pin, ...(current && { current_pin: current }) }),
      });
      setUser((value) => value ? { ...value, has_transaction_pin: true } : value);
      setNotice('Transaction PIN saved.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save your PIN.');
    } finally {
      setBusy(false);
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>, confirm: boolean) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    form.reset();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await customerApi('/auth/email-change/' + (confirm ? 'confirm' : 'request'), {
        method: 'POST',
        body: JSON.stringify(confirm ? {code: fields.get('code')} : {email: fields.get('email'), password: fields.get('password')}),
      });
      if (confirm) {
        clearCustomerToken();
        window.location.assign('/account/login');
      } else {
        setNotice('If this address is eligible, a verification code will be sent.');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Email verification unavailable.');
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">Your customer account information.</p>
      </div>

      {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-4 text-sm text-red-300">{error}</div>}

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Verification center">
        <Info label="Account security" value={capabilities?.account_status ?? 'Unavailable'} />
        <Link href="/app/wallet"><Info label="NGN wallet verification" value={capabilities?.ngn_wallet_status.replaceAll('_', ' ') ?? 'Unavailable'} /></Link>
        <Link href="/app/verification"><Info label="Cryptocurrency verification" value={capabilities?.crypto_verification_status.replaceAll('_', ' ') ?? 'Unavailable'} /></Link>
      </section>
      <Link href="/app/profile/pin-recovery" className="text-amber-300">Forgot transaction PIN</Link>
      {user && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Info label="Name" value={[user.first_name, user.last_name].filter(Boolean).join(' ') || '—'} />
          <Info label="Email" value={user.email} />
          <Info label="Phone" value={user.phone || '—'} />
          <Info label="Status" value={user.is_active ? 'Active' : 'Inactive'} />
          
          <Info label="Transaction PIN" value={user.has_transaction_pin ? 'Set' : 'Not set'} />
          <Info label="Created" value={new Date(user.created_at).toLocaleString()} />
          <Info label="User ID" value={user.id} mono />
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      {user && <form onSubmit={savePin} className="space-y-3 rounded-xl border border-white/15 p-5">
        <h2 className="text-lg font-semibold">Transaction PIN</h2>
        {[
          ...(user.has_transaction_pin ? [['current_pin', 'Current PIN']] : []),
          ['pin', 'New PIN'], ['confirm_pin', 'Confirm new PIN'],
        ].map(([name, label]) => <label className="block" key={name}>{label}
          <input className="mt-1 block rounded border border-white/20 bg-black p-2" type="password"
            inputMode="numeric" autoComplete="off" name={name} pattern="[0-9]{4}" minLength={4} maxLength={4} required disabled={busy} />
        </label>)}
        <button className="rounded border border-amber-300/50 px-3 py-2" disabled={busy}>Save transaction PIN</button>
      </form>}
      <button className="rounded border border-amber-300/50 px-3 py-2" disabled={busy} onClick={async () => {
        if (!window.confirm("Sign out all devices?")) return;
        setBusy(true);
        try {
          await customerApi('/auth/sessions', {method: 'DELETE'});
          clearCustomerToken();
          window.location.assign('/account/login');
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : 'Unable to revoke sessions.');
        } finally { setBusy(false); }
      }}>Sign out all devices</button>
      <section className="space-y-3 rounded-xl border border-white/15 p-5">
        <h2 className="text-lg font-semibold">Change email address</h2>
        <form className="flex flex-wrap gap-3" onSubmit={(event) => void submitEmail(event, false)}>
          <label>New email <input className="rounded border border-white/20 bg-black p-2" type="email" name="email" required /></label>
          <label>Current password <input className="rounded border border-white/20 bg-black p-2" autoComplete="current-password" type="password" name="password" required /></label>
          <button disabled={busy}>Send verification code</button>
        </form>
        <form className="flex flex-wrap gap-3" onSubmit={(event) => void submitEmail(event, true)}>
          <label>Email verification code <input className="rounded border border-white/20 bg-black p-2" type="password" autoComplete="one-time-code" name="code" required minLength={32} maxLength={64} /></label>
          <button disabled={busy}>Verify and sign out</button>
        </form>
      </section>
      <nav className="flex flex-wrap gap-4 text-amber-300">
        <Link href="/app/verification">Manage BytID verification</Link>
        <Link href="/account/forgot-password">Reset password</Link>
        <Link href="/app/notifications">Notification preferences and security activity</Link>
      </nav>
    </div>
  );
}

function Info({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="text-xs uppercase tracking-wide text-zinc-600">{label}</div>
      <div className={`mt-2 break-all text-sm text-zinc-200 ${mono ? 'font-mono' : ''}`}>{value}</div>
    </div>
  );
}
