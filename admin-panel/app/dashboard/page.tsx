'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  ErrorBox,
  Loading,
  PageHeader,
} from '@/components/ui';
import type { Dashboard } from '@/types/api';

function money(value: string | number) {
  return `₦${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function number(value: number | string) {
  return Number(value || 0).toLocaleString();
}

function percentage(value: number) {
  return `${value.toFixed(1)}%`;
}

function StatCard({
  label,
  value,
  detail,
  tone = 'default',
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: 'default' | 'gold' | 'green' | 'red' | 'blue';
}) {
  const dot = {
    default: 'bg-zinc-500',
    gold: 'bg-gold',
    green: 'bg-emerald-400',
    red: 'bg-red-400',
    blue: 'bg-sky-400',
  }[tone];

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute right-5 top-5 h-2 w-2 rounded-full ${dot}`} />

      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </p>

      <p className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {value}
      </p>

      {detail && (
        <p className="mt-2 text-xs text-zinc-500">
          {detail}
        </p>
      )}
    </Card>
  );
}

function ProgressRow({
  label,
  value,
  total,
  tone = 'gold',
}: {
  label: string;
  value: number;
  total: number;
  tone?: 'gold' | 'green' | 'red' | 'blue';
}) {
  const percent =
    total > 0
      ? Math.min(100, Math.max(0, (value / total) * 100))
      : 0;

  const bar = {
    gold: 'bg-gold',
    green: 'bg-emerald-400',
    red: 'bg-red-400',
    blue: 'bg-sky-400',
  }[tone];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-zinc-400">
          {label}
        </span>

        <span className="font-semibold text-white">
          {number(value)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/5">
        <div
          className={`h-full rounded-full ${bar} transition-all duration-500`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function StatusChart({
  d,
}: {
  d: Dashboard;
}) {
  const total =
    Number(d.pending_transactions) +
    Number(d.successful_transactions) +
    Number(d.failed_transactions);

  const successful =
    total > 0
      ? (Number(d.successful_transactions) / total) * 100
      : 0;

  const pending =
    total > 0
      ? (Number(d.pending_transactions) / total) * 100
      : 0;

  const failed =
    total > 0
      ? (Number(d.failed_transactions) / total) * 100
      : 0;

  const successAngle = successful * 3.6;
  const pendingAngle = pending * 3.6;
  const pendingEnd = successAngle + pendingAngle;

  const background =
    total === 0
      ? 'conic-gradient(#27272a 0deg 360deg)'
      : `conic-gradient(
          #e5b82f 0deg ${successAngle}deg,
          #38bdf8 ${successAngle}deg ${pendingEnd}deg,
          #f87171 ${pendingEnd}deg 360deg
        )`;

  return (
    <div className="flex flex-col items-center justify-center gap-8 sm:flex-row">
      <div
        className="relative h-48 w-48 shrink-0 rounded-full"
        style={{
          background,
        }}
      >
        <div className="absolute inset-9 flex flex-col items-center justify-center rounded-full bg-panel text-center">
          <span className="text-2xl font-bold text-white">
            {number(total)}
          </span>

          <span className="mt-1 text-xs uppercase tracking-wide text-zinc-500">
            Transactions
          </span>
        </div>
      </div>

      <div className="w-full max-w-xs space-y-5">
        <Legend
          label="Successful"
          value={d.successful_transactions}
          percent={successful}
          dot="bg-gold"
        />

        <Legend
          label="Pending"
          value={d.pending_transactions}
          percent={pending}
          dot="bg-sky-400"
        />

        <Legend
          label="Failed"
          value={d.failed_transactions}
          percent={failed}
          dot="bg-red-400"
        />
      </div>
    </div>
  );
}

function Legend({
  label,
  value,
  percent,
  dot,
}: {
  label: string;
  value: number;
  percent: number;
  dot: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`}
        />

        <span className="text-sm text-zinc-400">
          {label}
        </span>
      </div>

      <div className="text-right">
        <span className="font-semibold text-white">
          {number(value)}
        </span>

        <span className="ml-2 text-xs text-zinc-500">
          {percentage(percent)}
        </span>
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center justify-between border-b border-line pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-zinc-500">
        {label}
      </span>

      <span className="font-semibold text-white">
        {number(value)}
      </span>
    </div>
  );
}

function QueueRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'green' | 'blue' | 'red';
}) {
  const classes = {
    green: 'border-emerald-500/10 bg-emerald-500/5',
    blue: 'border-sky-500/10 bg-sky-500/5',
    red: 'border-red-500/10 bg-red-500/5',
  }[tone];

  return (
    <div
      className={`flex items-center justify-between rounded-xl border px-4 py-3 ${classes}`}
    >
      <span className="text-sm text-zinc-400">
        {label}
      </span>

      <span className="font-semibold text-white">
        {number(value)}
      </span>
    </div>
  );
}

function MetricBlock({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="border-b border-line pb-4 last:border-0 sm:border-b-0 sm:border-r sm:pr-6 lg:border-r lg:last:border-r-0">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-zinc-500">
        {detail}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [d, setD] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');

    try {
      const result = await api<Dashboard>(
        '/admin/dashboard/overview',
      );

      setD(result);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load dashboard data.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const transactionSuccessRate = useMemo(() => {
    if (!d || !d.total_transactions) {
      return 0;
    }

    return (
      (Number(d.successful_transactions) /
        Number(d.total_transactions)) *
      100
    );
  }, [d]);

  const walletUtilization = useMemo(() => {
    if (!d || !d.total_wallets) {
      return 0;
    }

    return (
      (Number(d.active_wallets) /
        Number(d.total_wallets)) *
      100
    );
  }, [d]);

  if (loading && !d) {
    return (
      <>
        <PageHeader
          title="Dashboard"
          subtitle="Real-time financial operations overview"
        />

        <Loading />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Real-time financial operations overview"
      >
        <div className="flex items-center gap-2">
          <Badge tone="green">
            <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live
          </Badge>

          <Button
            variant="ghost"
            onClick={() => void load()}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </PageHeader>

      {error && (
        <div className="mb-6">
          <ErrorBox message={error} />

          <div className="mt-3">
            <Button onClick={() => void load()}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {d && (
        <>
          {/* =========================================
              PRIMARY FINANCIAL METRICS
          ========================================== */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total wallet balance"
              value={money(d.total_wallet_balance)}
              detail={`${number(d.total_wallets)} wallets`}
              tone="gold"
            />

            <StatCard
              label="Total transactions"
              value={number(d.total_transactions)}
              detail={`${percentage(transactionSuccessRate)} successful`}
              tone="blue"
            />

            <StatCard
              label="Successful transactions"
              value={number(d.successful_transactions)}
              detail={`${number(d.pending_transactions)} currently pending`}
              tone="green"
            />

            <StatCard
              label="Failed transactions"
              value={number(d.failed_transactions)}
              detail="Requires operational review"
              tone="red"
            />
          </div>

          {/* =========================================
              USERS / WALLETS / PROVIDERS
          ========================================== */}

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            {/* USERS */}

            <Card>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-white">
                    Customers
                  </h2>

                  <p className="mt-1 text-xs text-zinc-500">
                    Account activity overview
                  </p>
                </div>

                <Badge tone="blue">
                  {number(d.total_users)} total
                </Badge>
              </div>

              <div className="mt-6 space-y-5">
                <ProgressRow
                  label="Active"
                  value={d.active_users}
                  total={d.total_users}
                  tone="green"
                />

                <ProgressRow
                  label="Verified"
                  value={d.verified_users}
                  total={d.total_users}
                  tone="blue"
                />

                <ProgressRow
                  label="Inactive"
                  value={d.inactive_users}
                  total={d.total_users}
                  tone="red"
                />
              </div>
            </Card>

            {/* WALLETS */}

            <Card>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-white">
                    Wallets
                  </h2>

                  <p className="mt-1 text-xs text-zinc-500">
                    Wallet availability and status
                  </p>
                </div>

                <Badge tone="gold">
                  {number(d.total_wallets)} total
                </Badge>
              </div>

              <div className="mt-6 space-y-5">
                <ProgressRow
                  label="Active wallets"
                  value={d.active_wallets}
                  total={d.total_wallets}
                  tone="gold"
                />

                <ProgressRow
                  label="Inactive wallets"
                  value={d.inactive_wallets}
                  total={d.total_wallets}
                  tone="red"
                />

                <div className="flex items-center justify-between border-t border-line pt-4">
                  <span className="text-sm text-zinc-500">
                    Active rate
                  </span>

                  <span className="font-semibold text-white">
                    {percentage(walletUtilization)}
                  </span>
                </div>
              </div>
            </Card>

            {/* PROVIDERS */}

            <Card>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-white">
                    Provider accounts
                  </h2>

                  <p className="mt-1 text-xs text-zinc-500">
                    Monnify and exchange activity
                  </p>
                </div>

                <Badge tone="gold">
                  {number(d.total_monnify_accounts)} total
                </Badge>
              </div>

              <div className="mt-6 space-y-4">
                <MetricRow
                  label="Active Monnify"
                  value={d.active_monnify_accounts}
                />

                <MetricRow
                  label="Pending Monnify"
                  value={d.pending_monnify_accounts}
                />

                <MetricRow
                  label="Crypto exchanges"
                  value={d.total_crypto_exchanges}
                />

                <MetricRow
                  label="Pending exchanges"
                  value={d.pending_crypto_exchanges}
                />
              </div>
            </Card>
          </div>

          {/* =========================================
              TRANSACTION ANALYTICS
          ========================================== */}

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            {/* CHART */}

            <Card>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-white">
                    Transaction performance
                  </h2>

                  <p className="mt-1 text-xs text-zinc-500">
                    Current transaction status distribution
                  </p>
                </div>

                <Badge
                  tone={
                    transactionSuccessRate >= 90
                      ? 'green'
                      : 'gold'
                  }
                >
                  {percentage(transactionSuccessRate)} success
                </Badge>
              </div>

              <div className="mt-8">
                <StatusChart d={d} />
              </div>
            </Card>

            {/* QUEUE */}

            <Card>
              <div>
                <h2 className="font-semibold text-white">
                  Transaction queue
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  Current operational status
                </p>
              </div>

              <div className="mt-6 space-y-3">
                <QueueRow
                  label="Successful"
                  value={d.successful_transactions}
                  tone="green"
                />

                <QueueRow
                  label="Pending"
                  value={d.pending_transactions}
                  tone="blue"
                />

                <QueueRow
                  label="Failed"
                  value={d.failed_transactions}
                  tone="red"
                />
              </div>

              <div className="mt-6 rounded-xl border border-line bg-black/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wide text-zinc-500">
                    Wallet balance
                  </span>

                  <span className="font-semibold text-gold">
                    {money(d.total_wallet_balance)}
                  </span>
                </div>

                <div className="mt-2 text-xs text-zinc-600">
                  Aggregate balance across wallet records.
                </div>
              </div>
            </Card>
          </div>

          {/* =========================================
              OPERATIONAL SUMMARY
          ========================================== */}

          <Card className="mt-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <MetricBlock
                label="Users"
                value={number(d.total_users)}
                detail={`${number(d.active_users)} active`}
              />

              <MetricBlock
                label="Wallets"
                value={number(d.total_wallets)}
                detail={`${number(d.active_wallets)} active`}
              />

              <MetricBlock
                label="Monnify accounts"
                value={number(d.total_monnify_accounts)}
                detail={`${number(d.active_monnify_accounts)} active`}
              />

              <MetricBlock
                label="Crypto exchanges"
                value={number(d.total_crypto_exchanges)}
                detail={`${number(d.completed_crypto_exchanges)} completed`}
              />
            </div>
          </Card>
        </>
      )}
    </>
  );
}