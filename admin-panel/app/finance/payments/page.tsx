'use client';

import {useCallback, useEffect, useState} from 'react';
import Link from 'next/link';
import {api} from '@/lib/api';

type Report = {
  paystack: {mode: string | null; checkout: boolean; dedicated: boolean; withdrawals: boolean};
  topify: {dedicated: boolean; reason: string};
};
type Job = {user_id: string; mode: string; status: string; attempts: number; next_attempt: string};
type TopifyEvent = {reference: string; amount_kobo: number; fee_kobo: number; received_at: string};
type TopifyDeposit = {reference: string; customer_id: string | null; amount_kobo: number; fee_kobo: number; status: string; attempts: number};
type ProviderStatus = {
  paystack: {mode: string | null; enabled: boolean; credential_configured: boolean; credential_valid_format: boolean;
    public_key_configured: boolean; webhook_verification_configured: boolean; merchant_verification: string;
    api_connectivity: string; dedicated_account_availability: string; withdrawals_enabled: boolean;
    provisioning: {pending: number; failed: number}; deposits: {pending: number; failed: number}};
  topify: {mode: string | null; enabled: boolean; credential_configured: boolean; webhook_verification_configured: boolean;
    merchant_verification: string; settlement_verification: string; api_connectivity: string;
    dedicated_account_availability: string; quarantined_events: number; last_signed_event_at: string | null};
};
type ProbeResult = {
  paystack: {connectivity: string; credential_acceptance: string; merchant_entitlement: string};
  topify: {connectivity: string; credential_acceptance: string; merchant_entitlement: string};
  live_operations_enabled: boolean;
};

export default function PaymentsAdmin() {
  const [report, setReport] = useState<Report>();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [events, setEvents] = useState<TopifyEvent[]>([]);
  const [topifyDeposits, setTopifyDeposits] = useState<TopifyDeposit[]>([]);
  const [status, setStatus] = useState<ProviderStatus>();
  const [probe, setProbe] = useState<ProbeResult>();
  const [probing, setProbing] = useState(false);
  const [message, setMessage] = useState('');
  const refresh = useCallback(async () => {
    const [report, jobs, events, status, deposits] = await Promise.all([
      api<Report>('/admin/payments/capabilities'),
      api<Job[]>('/admin/payments/provisioning'),
      api<TopifyEvent[]>('/admin/payments/topify/events'),
      api<ProviderStatus>('/admin/payments/status'),
      api<TopifyDeposit[]>('/admin/payments/topify/deposits'),
    ]);
    setReport(report);
    setJobs(jobs);
    setEvents(events);
    setStatus(status);
    setTopifyDeposits(deposits);
  }, []);
  useEffect(() => { void refresh().catch(error => setMessage(error.message)); }, [refresh]);
  return <div className="space-y-5">
    <h1 className="text-2xl font-bold text-amber-300">Payment providers</h1>
    {message && <p role="status">{message}</p>}
    <button onClick={() => void refresh().catch(error => setMessage(error.message))}>Refresh</button>
    {report && <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-xl border border-zinc-700 p-4">
        <h2>Paystack · {report.paystack.mode ?? 'Unavailable'}</h2>
        <p>Checkout {report.paystack.checkout ? 'enabled' : 'disabled'}</p>
        <p>Dedicated accounts {report.paystack.dedicated ? 'enabled' : 'disabled'}</p>
        <p>Withdrawals {report.paystack.withdrawals ? 'enabled' : 'disabled'}</p>
        <Link href="/finance/operations" className="text-amber-300">Deposit and withdrawal operations</Link>
      </section>
      <section className="rounded-xl border border-zinc-700 p-4">
        <h2>Topify</h2><p>{report.topify.reason.replaceAll('_', ' ')}</p>
      </section>
    </div>}
    {status && <section className="rounded-xl border border-zinc-700 p-4">
      <h2 className="mb-3 text-lg font-semibold text-amber-200">Provider configuration and operational status</h2>
      <p className="mb-3 text-sm text-zinc-400">Credential values are never returned here. API connectivity and merchant entitlements are not inferred from configured keys.</p>
      <button disabled={probing} onClick={() => {
        setProbing(true); setMessage('');
        void api<ProbeResult>('/admin/payments/probe', {method: 'POST'})
          .then(result => { setProbe(result); setMessage('Read-only provider probes completed. Entitlement remains unconfirmed.'); })
          .catch(error => setMessage(error.message))
          .finally(() => setProbing(false));
      }}>{probing ? 'Checking test connections…' : 'Check configured test connections'}</button>
      {probe && <p role="status" className="mt-2 text-sm text-zinc-300">
        Read-only results · Paystack {probe.paystack.connectivity.replaceAll('_', ' ')} · Topify {probe.topify.connectivity.replaceAll('_', ' ')} ·
        merchant entitlements remain unconfirmed; live operations {probe.live_operations_enabled ? 'enabled' : 'disabled'}.
      </p>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1 rounded-lg bg-zinc-900 p-3">
          <h3 className="font-semibold">Paystack</h3>
          <p>Mode: {status.paystack.mode ?? 'unavailable'} · enabled: {status.paystack.enabled ? 'yes' : 'no'}</p>
          <p>Credentials configured: {status.paystack.credential_configured ? 'yes' : 'no'} · key format: {status.paystack.credential_valid_format ? 'recognized' : 'unrecognized'}</p>
          <p>Public key: {status.paystack.public_key_configured ? 'configured' : 'missing'} · webhook verification: {status.paystack.webhook_verification_configured ? 'configured' : 'missing'}</p>
          <p>Merchant verification: {status.paystack.merchant_verification.replaceAll('_', ' ')} · API connectivity: {status.paystack.api_connectivity.replaceAll('_', ' ')}</p>
          <p>Dedicated-account availability: {status.paystack.dedicated_account_availability.replaceAll('_', ' ')}</p>
          <p>Provisioning pending/failed: {status.paystack.provisioning.pending}/{status.paystack.provisioning.failed}</p>
          <p>Deposits pending/failed: {status.paystack.deposits.pending}/{status.paystack.deposits.failed}</p>
        </div>
        <div className="space-y-1 rounded-lg bg-zinc-900 p-3">
          <h3 className="font-semibold">Topify</h3>
          <p>Mode: {status.topify.mode ?? 'unavailable'} · enabled: {status.topify.enabled ? 'yes' : 'no'}</p>
          <p>Credentials configured: {status.topify.credential_configured ? 'yes' : 'no'} · webhook verification: {status.topify.webhook_verification_configured ? 'configured' : 'missing'}</p>
          <p>Merchant verification: {status.topify.merchant_verification.replaceAll('_', ' ')} · settlement: {status.topify.settlement_verification.replaceAll('_', ' ')}</p>
          <p>API connectivity: {status.topify.api_connectivity.replaceAll('_', ' ')} · account availability: {status.topify.dedicated_account_availability.replaceAll('_', ' ')}</p>
          <p>Quarantined events: {status.topify.quarantined_events}</p>
          <p>Latest signed event: {status.topify.last_signed_event_at ? new Date(status.topify.last_signed_event_at).toLocaleString() : 'none recorded'}</p>
        </div>
      </div>
    </section>}
    <section>
      <h2>Paystack account provisioning</h2>
      {jobs.length === 0 && <p>No provisioning jobs.</p>}
      {jobs.map(row => <p key={row.user_id + row.mode} className="break-all">{row.user_id} · {row.mode} · {row.status} · {row.attempts} attempts</p>)}
    </section>
    <section>
      <h2>Topify events awaiting settlement review</h2>
      {events.length === 0 && <p>No signed charge events.</p>}
      {events.map((row, index) => <p key={row.reference + index} className="break-all">
        {row.reference} · {row.amount_kobo} kobo gross · {row.fee_kobo} kobo fee{' '}
        <button onClick={() => void api<{status: string; credited: boolean}>('/admin/payments/topify/events/' + encodeURIComponent(row.reference) + '/verify', {method: 'POST'})
          .then(result => setMessage(`Topify reconciliation status: ${result.status}.`))
          .catch(error => setMessage(error.message))}>Verify</button>
      </p>)}
    </section>
    <section className="space-y-2">
      <h2>Topify deposit reconciliation</h2>
      {topifyDeposits.length === 0 && <p>No Topify deposits recorded.</p>}
      {topifyDeposits.map(row => <div key={row.reference} className="flex flex-wrap items-center gap-2 border-b border-zinc-800 py-2">
        <span className="break-all">{row.reference} · customer {row.customer_id ?? 'unmatched'} · {row.amount_kobo} kobo gross · {row.fee_kobo} kobo fee · {row.status} · {row.attempts} checks</span>
        {['pending_verification', 'verified_hold'].includes(row.status) && <button onClick={() => void api<{status: string; credited: boolean}>(
          '/admin/payments/topify/events/' + encodeURIComponent(row.reference) + '/verify', {method: 'POST'}
        ).then(result => setMessage(`Topify reconciliation status: ${result.status}.`)).catch(error => setMessage(error.message))}>Verify and reconcile</button>}
      </div>)}
    </section>
  </div>;
}
