'use client';

import { useEffect, useState } from 'react';

import { api } from '@/lib/api';

import {
  Badge,
  Button,
  Card,
  ErrorBox,
  Loading,
  PageHeader,
  Table,
  Cell,
} from '@/components/ui';

type BigisubWallet = {
  balance: string | number;
  pending_amount: string | number;
  referal_balance: string | number;
  username?: string | null;
  email?: string | null;
  full_name?: string | null;
  user_type?: string | null;
  reserved_account_number?: string | null;
  bank_name?: string | null;
  available_balance?: string | number | null;
};

type BigisubStatus = {
  status?: string | null;
  message?: string | null;
  wallet?: BigisubWallet;
  purchases_enabled?: boolean;
  live_dispatch_enabled?: boolean;
  verified_services?: string[];
  low_balance_threshold_kobo?: number;
};

type BigisubWorkerStatus = {
  enabled?: boolean;
  status?: string;
  heartbeat?: {
    checked_at?: string;
    checked?: number;
    fulfilled?: number;
    refunded?: number;
    pending?: number;
    age_seconds?: number;
  } | null;
};

export default function Bigisub() {
  const [wallet, setWallet] =
    useState<BigisubWallet | null>(null);

  const [status, setStatus] =
    useState<BigisubStatus | null>(null);

  const [worker, setWorker] =
    useState<BigisubWorkerStatus | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * Load Bigisub provider information
   */
  const load = async () => {
    try {
      setLoading(true);
      setError('');

      const statusData = await api<BigisubStatus>(
        '/admin/bigisub/status',
      );
      const workerData = await api<BigisubWorkerStatus>(
        '/admin/bigisub/reconciliation/worker',
      ).catch((): BigisubWorkerStatus => ({ status: 'monitoring_unavailable' }));
      setWallet(statusData.wallet ?? null);
      setStatus(statusData);
      setWorker(workerData);
      if (statusData.status?.toLowerCase() !== 'connected') {
        setError(statusData.message || 'BigiSub provider status is unavailable');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load Bigisub information',
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * IMPORTANT:
   *
   * The effect returns nothing.
   * The async function is called inside it.
   */
  useEffect(() => {
    load();
  }, []);

  const providerStatus =
    status?.status?.toLowerCase() || 'unknown';

  const isHealthy =
    providerStatus === 'connected' ||
    providerStatus === 'success' ||
    providerStatus === 'successful' ||
    providerStatus === 'active' ||
    providerStatus === 'ok';
  const availableBalance = Number(
    wallet?.available_balance ??
      Number(wallet?.balance || 0) - Number(wallet?.pending_amount || 0),
  );
  const lowBalanceThreshold = status?.low_balance_threshold_kobo ?? 0;
  const lowBalance = lowBalanceThreshold > 0 &&
    availableBalance * 100 <= lowBalanceThreshold;

  return (
    <div className="space-y-6">

      {/* ==========================================
          HEADER
      ========================================== */}
      <PageHeader
        title="Bigisub"
        subtitle="Provider balance and service status"
      >
        <Button
          variant="ghost"
          onClick={load}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </PageHeader>

      {/* ==========================================
          ERROR
      ========================================== */}
      {error && (
        <ErrorBox message={error} />
      )}

      {/* ==========================================
          LOADING
      ========================================== */}
      {loading && !wallet ? (
        <Loading />
      ) : wallet ? (
        <>
          {/* ========================================
              PROVIDER METRICS
          ======================================== */}
          <div className="
            grid
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
          ">

            {/* BALANCE */}
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Balance
              </div>

              <div className="mt-2 text-2xl font-bold text-gold">
                ₦
                {availableBalance.toLocaleString()}
              </div>

              <div className="mt-2 text-xs text-zinc-600">
                Spendable balance after pending commitments
              </div>
            </Card>

            {/* PENDING */}
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Pending
              </div>

              <div className="mt-2 text-2xl font-bold text-white">
                ₦
                {Number(
                  wallet.pending_amount || 0,
                ).toLocaleString()}
              </div>

              <div className="mt-2 text-xs text-zinc-600">
                Pending provider amount
              </div>
            </Card>

            {/* REFERRAL */}
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Referral
              </div>

              <div className="mt-2 text-2xl font-bold text-white">
                ₦
                {Number(
                  wallet.referal_balance || 0,
                ).toLocaleString()}
              </div>

              <div className="mt-2 text-xs text-zinc-600">
                Referral balance
              </div>
            </Card>

            {/* STATUS */}
            <Card>
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Provider status
              </div>

              <div className="mt-3">
                <Badge
                  tone={
                    isHealthy
                      ? 'green'
                      : providerStatus ===
                          'failed'
                        ? 'red'
                        : 'gold'
                  }
                >
                  {status?.status ||
                    'Unknown'}
                </Badge>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600">
                <span
                  className={`
                    h-1.5
                    w-1.5
                    rounded-full
                    ${
                      isHealthy
                        ? 'bg-emerald-400'
                        : 'bg-yellow-400'
                    }
                  `}
                />

                {isHealthy
                  ? 'Provider operational'
                  : 'Check provider status'}
              </div>
            </Card>

          </div>

          <Card>
            <h2 className="font-semibold text-white">Purchase controls</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Catalogue access {status?.purchases_enabled ? 'enabled' : 'disabled'}
              {' · '}live supplier dispatch {status?.live_dispatch_enabled ? 'enabled' : 'paused'}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Verified services: {status?.verified_services?.length
                ? status.verified_services.join(', ')
                : 'none'}
            </p>
          </Card>

          <Card>
            <h2 className="font-semibold text-white">Utility reconciliation worker</h2>
            <p className="mt-2 text-sm text-zinc-300">
              Worker {worker?.enabled ? 'enabled' : 'disabled'}
              {' · '}status {worker?.status || 'unknown'}
            </p>
            {worker?.heartbeat ? (
              <div className="mt-3 space-y-1 text-xs text-zinc-500">
                <p>Last heartbeat {worker.heartbeat.checked_at
                  ? new Date(worker.heartbeat.checked_at).toLocaleString()
                  : 'unavailable'}</p>
                <p>
                  Checked {worker.heartbeat.checked ?? 0}
                  {' · '}completed {worker.heartbeat.fulfilled ?? 0}
                  {' · '}refunded {worker.heartbeat.refunded ?? 0}
                  {' · '}pending {worker.heartbeat.pending ?? 0}
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-zinc-500">
                No current worker heartbeat is available. Financial reconciliation remains governed by the backend worker flag.
              </p>
            )}
          </Card>

          {lowBalance && (
            <ErrorBox message="BigiSub supplier liquidity is at or below the configured low-balance threshold. New purchase confirmations remain subject to the backend liquidity check." />
          )}

          {lowBalanceThreshold === 0 && (
            <p className="text-xs text-zinc-500">
              Low-balance alert threshold is not configured. Set BIGISUB_LOW_BALANCE_THRESHOLD_KOBO to enable this dashboard alert.
            </p>
          )}

          {/* ========================================
              PROVIDER WALLET
          ======================================== */}
          <Card>

            <div className="
              mb-5
              flex
              flex-col
              gap-2
              sm:flex-row
              sm:items-center
              sm:justify-between
            ">
              <div>
                <h2 className="font-semibold text-white">
                  Provider wallet
                </h2>

                <p className="mt-1 text-xs text-zinc-600">
                  Bigisub provider account information
                </p>
              </div>

              <Badge
                tone={
                  isHealthy
                    ? 'green'
                    : 'gold'
                }
              >
                {status?.status ||
                  'Unknown'}
              </Badge>
            </div>

            <div className="overflow-x-auto">
              <Table
                headers={[
                  'Username',
                  'Email',
                  'Full name',
                  'User type',
                  'Reserved account',
                  'Bank',
                ]}
              >
                <tr>

                  <Cell>
                    {wallet.username ||
                      '—'}
                  </Cell>

                  <Cell>
                    {wallet.email ||
                      '—'}
                  </Cell>

                  <Cell>
                    {wallet.full_name ||
                      '—'}
                  </Cell>

                  <Cell>
                    {wallet.user_type ||
                      '—'}
                  </Cell>

                  <Cell>
                    {wallet.reserved_account_number ||
                      '—'}
                  </Cell>

                  <Cell>
                    {wallet.bank_name ||
                      '—'}
                  </Cell>

                </tr>
              </Table>
            </div>

          </Card>

          {/* ========================================
              OPERATIONAL INFORMATION
          ======================================== */}
          <div className="
            grid
            gap-6
            lg:grid-cols-2
          ">

            <Card>
              <h2 className="font-semibold text-white">
                Account information
              </h2>

              <div className="mt-5 space-y-4">

                <Info
                  label="Username"
                  value={wallet.username}
                />

                <Info
                  label="Email"
                  value={wallet.email}
                />

                <Info
                  label="Full name"
                  value={wallet.full_name}
                />

                <Info
                  label="User type"
                  value={wallet.user_type}
                />

              </div>
            </Card>

            <Card>
              <h2 className="font-semibold text-white">
                Banking information
              </h2>

              <div className="mt-5 space-y-4">

                <Info
                  label="Reserved account"
                  value={
                    wallet.reserved_account_number
                  }
                />

                <Info
                  label="Bank"
                  value={wallet.bank_name}
                />

                <Info
                  label="Provider status"
                  value={
                    status?.status
                  }
                />

              </div>
            </Card>

          </div>
        </>
      ) : null}

    </div>
  );
}

/*
 * Information row
 */
function Info({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="
      flex
      flex-col
      gap-1
      border-b
      border-line
      pb-3
      sm:flex-row
      sm:items-center
      sm:justify-between
    ">
      <span className="text-xs uppercase tracking-wide text-zinc-600">
        {label}
      </span>

      <span className="break-all text-sm text-zinc-200 sm:text-right">
        {value !== null &&
        value !== undefined &&
        String(value).trim() !== ''
          ? String(value)
          : '—'}
      </span>
    </div>
  );
}
