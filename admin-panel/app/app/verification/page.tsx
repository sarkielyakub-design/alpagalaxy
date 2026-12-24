'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

import { customerApi } from '@/lib/customer-api';
import type { VerificationCapabilities } from '@/lib/verification';

type KycStatus = {
  status: string;
  verification_url: string | null;
};

const statusLabels: Record<string, string> = {
  not_started: 'Not started',
  pending: 'Pending',
  processing: 'Processing',
  under_review: 'Under review',
  approved: 'Approved',
  rejected: 'Rejected',
  resubmission_required: 'Resubmission required',
  expired: 'Expired',
  revoked: 'Revoked',
};

export default function VerificationPage() {
  const [kyc, setKyc] = useState<KycStatus>();
  const [capabilities, setCapabilities] = useState<VerificationCapabilities>();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [status, currentCapabilities] = await Promise.all([
        customerApi<KycStatus>('/kyc'),
        customerApi<VerificationCapabilities>('/auth/capabilities'),
      ]);
      setKyc(status);
      setCapabilities(currentCapabilities);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Verification status is unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function startOrResubmit() {
    if (busy || !kyc) return;
    setBusy(true);
    setError('');
    try {
      const canResubmit = kyc.status === 'rejected' || kyc.status === 'expired';
      const next = await customerApi<KycStatus>(canResubmit ? '/kyc/resubmit' : '/kyc/submit', { method: 'POST' });
      setKyc(next);
      if (next.verification_url) {
        window.location.assign(next.verification_url);
      } else {
        setError('The secure BytID link was not returned. Refresh your status or contact support.');
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to start identity verification.');
    } finally {
      setBusy(false);
    }
  }

  async function refreshStatus() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const next = await customerApi<KycStatus>(kyc?.status === 'pending' ? '/kyc/reconcile' : '/kyc');
      setKyc(next);
      const currentCapabilities = await customerApi<VerificationCapabilities>('/auth/capabilities');
      setCapabilities(currentCapabilities);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to refresh verification status.');
    } finally {
      setBusy(false);
    }
  }

  const status = kyc?.status ?? 'unavailable';
  const label = statusLabels[status] ?? (status === 'unavailable' ? 'Unavailable' : 'Status update required');
  const canStart = status === 'not_started' || status === 'rejected' || status === 'expired';

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <header>
        <Link className="text-sm text-amber-300" href="/app/profile">← Profile</Link>
        <h1 className="mt-3 text-2xl font-black">Cryptocurrency identity verification</h1>
        <p className="mt-2 text-sm text-zinc-400">Complete the secure BytID process to unlock cryptocurrency transactions. NGN wallet eligibility is assessed independently.</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5" aria-live="polite">
        <h2 className="text-sm uppercase tracking-wide text-zinc-500">Verification status</h2>
        <p className="mt-2 text-xl font-semibold">{loading ? 'Checking…' : label}</p>
        {status === 'pending' && kyc?.verification_url && (
          <a className="mt-4 inline-block rounded-lg border border-amber-300/50 px-4 py-2 text-amber-200" href={kyc.verification_url} target="_blank" rel="noopener noreferrer">Continue secure verification</a>
        )}
        {status === 'rejected' && <p className="mt-2 text-sm text-zinc-400">BytID could not approve this attempt. You can start a new secure attempt.</p>}
        {status === 'revoked' && <p className="mt-2 text-sm text-zinc-400">This verification was revoked. Contact ALPA GALAXY support for the next step.</p>}
        {error && <p className="mt-4 rounded-lg border border-red-900/70 bg-red-950/30 p-3 text-sm text-red-200" role="alert">{error}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {canStart && <button className="rounded-lg bg-amber-300 px-4 py-2 font-semibold text-black disabled:opacity-50" disabled={loading || busy} onClick={() => void startOrResubmit()}>{busy ? 'Please wait…' : status === 'not_started' ? 'Verify my identity' : 'Resubmit verification'}</button>}
          <button className="rounded-lg border border-white/20 px-4 py-2 disabled:opacity-50" disabled={loading || busy} onClick={() => void refreshStatus()}>{busy ? 'Refreshing…' : 'Refresh status'}</button>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 p-5">
        <h2 className="font-semibold">Service eligibility</h2>
        {loading ? <p className="mt-3 text-sm text-zinc-400">Loading current account capabilities…</p> : (
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <Capability label="NGN wallet eligibility" enabled={capabilities?.ngn_wallet_eligible} />
            <Capability label="NGN services without BytID" enabled={capabilities?.ngn_bytid_required === undefined ? undefined : !capabilities.ngn_bytid_required} />
            <Capability label="NGN deposits" enabled={capabilities?.deposit_eligible} />
            <Capability label="NGN withdrawals" enabled={capabilities?.withdrawal_eligible} />
            <Capability label="Bank account management" enabled={capabilities?.bank_account_management_eligible} />
            <Capability label="Cryptocurrency trading" enabled={capabilities?.crypto_trading_eligible} />
          </dl>
        )}
        <p className="mt-4 text-xs text-zinc-500">Eligibility and limits are determined by the backend, account status, provider availability, and applicable requirements. BytID approval does not automatically approve NGN services.</p>
      </section>

      <section className="rounded-2xl border border-white/10 p-5 text-sm text-zinc-400">
        <h2 className="font-semibold text-zinc-100">What to expect</h2>
        <p className="mt-2">The secure BytID page shows the verification methods available to your account. ALPA GALAXY receives the result from BytID and confirms it with the provider before updating access.</p>
        <p className="mt-2">Never share your password, transaction PIN, or one-time code in chat or with another person.</p>
      </section>
    </main>
  );
}

function Capability({ label, enabled }: { label: string; enabled?: boolean }) {
  return <div className="rounded-lg bg-white/[0.03] p-3"><dt className="text-xs text-zinc-500">{label}</dt><dd className="mt-1 font-medium">{enabled === undefined ? 'Unavailable' : enabled ? 'Available' : 'Not currently available'}</dd></div>;
}
