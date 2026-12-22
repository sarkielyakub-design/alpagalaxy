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
};

type BigisubStatus = {
  status?: string | null;
};

export default function Bigisub() {
  const [wallet, setWallet] =
    useState<BigisubWallet | null>(null);

  const [status, setStatus] =
    useState<BigisubStatus | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * Load Bigisub provider information
   */
  const load = async () => {
    try {
      setLoading(true);
      setError('');

      const [walletData, statusData] =
        await Promise.all([
          api<BigisubWallet>(
            '/admin/bigisub/wallet',
          ),
          api<BigisubStatus>(
            '/admin/bigisub/status',
          ),
        ]);

      setWallet(walletData);
      setStatus(statusData);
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
    providerStatus === 'success' ||
    providerStatus === 'successful' ||
    providerStatus === 'active' ||
    providerStatus === 'ok';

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
                {Number(
                  wallet.balance || 0,
                ).toLocaleString()}
              </div>

              <div className="mt-2 text-xs text-zinc-600">
                Available provider balance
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