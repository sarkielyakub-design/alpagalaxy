'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Bitcoin, Database, WalletCards } from 'lucide-react';

import { customerApi } from '@/lib/customer-api';

type Funding = { available_kobo: string; held_deposits_kobo: string };
type Inbox = { unread_count: number; items: { id: string; title: string }[] };
const money = (kobo: string) => {
  const value = kobo.padStart(3, "0");
  return BigInt(value.slice(0, -2)).toLocaleString() + "." + value.slice(-2);
};

type Wallet = {
  balance: string | number;
  currency: string;
  status: string;
  account_number: string | null;
  bank_name: string | null;
  account_name: string | null;
};

type Transaction = {
  id: string;
  reference: string;
  transaction_type: string;
  direction: string;
  amount: string | number;
  currency: string;
  status: string;
  created_at: string;
};

export default function CustomerDashboard() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [funding, setFunding] = useState<Funding>();
  const [kyc, setKyc] = useState<string>();
  const [inbox, setInbox] = useState<Inbox>();
  const [show, setShow] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');
    void customerApi<Funding>('/wallet/funding-balances').then((data) => { if (!cancelled) setFunding(data); })
      .catch(() => { if (!cancelled) setFunding(undefined); });
    void customerApi<{ status: string }>('/kyc').then((data) => { if (!cancelled) setKyc(data.status); })
      .catch(() => { if (!cancelled) setKyc(undefined); });
    void customerApi<Inbox>('/notifications?category=announcement&limit=3').then((data) => { if (!cancelled) setInbox(data); })
      .catch(() => { if (!cancelled) setInbox(undefined); });
    Promise.all([
      customerApi<Wallet>('/wallet'),
      customerApi<Transaction[]>('/wallet/transactions'),
    ])
      .then(([walletData, txData]) => {
        if (!cancelled) {
          setWallet(walletData);
          setTransactions(txData);
        }
      })
      .catch(err => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [revision]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">Your Alpa Galaxy customer account.</p>
      </div>

      {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-4 text-sm text-red-300">{error}</div>}

      <div className="grid gap-4 lg:grid-cols-[1.4fr_.6fr]">
        <div className="rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/10 to-white/[0.02] p-6">
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-600">Available balance</div>
          <div className="mt-3 text-4xl font-black">
            {show ? funding ? 'NGN ' + money(funding.available_kobo) : 'Unavailable' : '??????'}

          </div>

          <p className="mt-2 text-zinc-400">Held balance {show ? funding ? 'NGN ' + money(funding.held_deposits_kobo) : 'Unavailable' : '??????'}</p>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-amber-300">
            <button onClick={() => setShow(!show)}>{show ? 'Hide balances' : 'Show balances'}</button>
            <button onClick={() => setRevision(revision + 1)}>Refresh dashboard</button>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Mini label="Wallet status" value={wallet?.status || '—'} />
            <Mini label="Bank" value={wallet?.bank_name || '—'} />
            <Mini label="Account" value={wallet?.account_number || '—'} mono />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Quick href="/app/wallet" icon={<WalletCards size={19} />} title="Wallet" text="View balance and account details" />
          <Quick href="/app/changenow" icon={<Bitcoin size={19} />} title="ChangeNOW" text="Exchange supported crypto assets" />
          <Quick href="/app/utilities" icon={<Database size={19} />} title="Utilities" text="Browse available products" />
        </div>
      </div>

      <section className="space-y-2 rounded-2xl border border-white/10 p-5">
        <p>BytID verification ? {kyc?.replaceAll("_", " ") ?? "Unavailable"} <Link className="text-amber-300" href="/app/profile">Manage verification</Link></p>
        <Link className="text-amber-300" href="/app/notifications">Notifications{inbox && ` ? ${inbox.unread_count} unread`}</Link>
        {inbox?.items.map((item) => <p key={item.id}>{item.title}</p>)}
      </section>
      <section className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Recent transactions</h2>
          <Link href="/app/transactions" className="text-xs text-gold2">View all</Link>
        </div>

        <div className="mt-5 space-y-2">
          {transactions.slice(0, 8).map(tx => (
            <div key={tx.id} className="flex flex-col gap-2 rounded-xl border border-white/5 bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-mono text-xs text-zinc-300">{tx.reference}</div>
                <div className="mt-1 text-xs text-zinc-600">{tx.transaction_type} · {new Date(tx.created_at).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className={tx.direction === 'credit' ? 'font-semibold text-emerald-300' : 'font-semibold text-white'}>
                  {tx.direction === 'credit' ? '+' : '-'}{tx.currency} {Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
                <div className="mt-1 text-xs text-zinc-600">{tx.status}</div>
              </div>
            </div>
          ))}
          {!transactions.length && <div className="p-8 text-center text-sm text-zinc-600">No transactions yet.</div>}
        </div>
      </section>
    </div>
  );
}

function Mini({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-xl bg-black/20 p-4">
      <div className="text-xs text-zinc-600">{label}</div>
      <div className={`mt-1 truncate text-sm text-zinc-200 ${mono ? 'font-mono' : ''}`}>{value}</div>
    </div>
  );
}

function Quick({ href, icon, title, text }: { href: string; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 hover:border-gold/30">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">{icon}</div>
      <div className="min-w-0">
        <div className="font-semibold">{title}</div>
        <div className="mt-1 text-xs text-zinc-600">{text}</div>
      </div>
      <ArrowRight className="ml-auto shrink-0 text-zinc-600" size={16} />
    </Link>
  );
}

function Loading() {
  return <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center text-sm text-zinc-600">Loading dashboard…</div>;
}
