'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { api } from '@/lib/api';

import {
  Badge,
  Button,
  Card,
  Cell,
  ErrorBox,
  Loading,
  PageHeader,
  Table,
} from '@/components/ui';

type WalletTransaction = {
  id: string;
  reference: string;
  transaction_type: string;
  direction: string;
  amount: string | number;
  balance_before: string | number;
  balance_after: string | number;
  status: string;
  created_at: string;
};

type Wallet = {
  id: string;

  user_id: string;
  user_email?: string | null;
  user_first_name?: string | null;
  user_last_name?: string | null;

  currency?: string | null;
  balance: string | number;
  status: string;

  transactions?: WalletTransaction[] | null;
};

export default function WalletDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [wallet, setWallet] =
    useState<Wallet | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /*
   * ==========================================
   * LOAD WALLET
   * ==========================================
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await api<Wallet>(
        `/admin/wallets/${id}`,
      );

      setWallet(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load wallet',
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  /*
   * IMPORTANT:
   *
   * Do NOT use:
   *
   * useEffect(load, [id]);
   *
   * because load() returns a Promise.
   */
  useEffect(() => {
    void load();
  }, [load]);

  /*
   * ==========================================
   * TOGGLE WALLET STATUS
   * ==========================================
   */
  const toggle = async () => {
    if (!wallet) return;

    const newStatus =
      wallet.status === 'active'
        ? 'inactive'
        : 'active';

    try {
      setUpdating(true);
      setError('');

      await api(
        `/admin/wallets/${id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: newStatus,
          }),
        },
      );

      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update wallet status',
      );
    } finally {
      setUpdating(false);
    }
  };

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */
  if (loading && !wallet) {
    return <Loading />;
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */
  if (error && !wallet) {
    return (
      <div className="space-y-4">
        <ErrorBox message={error} />

        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          Back
        </Button>
      </div>
    );
  }

  if (!wallet) {
    return (
      <ErrorBox message="Wallet not found." />
    );
  }

  /*
   * ==========================================
   * DATA
   * ==========================================
   */
  const transactions =
    wallet.transactions || [];

  const isActive =
    wallet.status === 'active';

  return (
    <div className="space-y-6">

      {/* ERROR AFTER UPDATE */}
      {error && (
        <ErrorBox message={error} />
      )}

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Wallet details"
        subtitle={
          wallet.user_email ||
          'Wallet information'
        }
      >
        <div className="
          flex
          flex-wrap
          gap-2
        ">

          <Button
            variant="ghost"
            onClick={() => router.back()}
          >
            Back
          </Button>

          <Button
            variant={
              isActive
                ? 'danger'
                : 'primary'
            }
            onClick={toggle}
            disabled={updating}
          >
            {updating
              ? 'Updating...'
              : isActive
                ? 'Deactivate'
                : 'Activate'}
          </Button>

        </div>
      </PageHeader>

      {/* ========================================
          WALLET OVERVIEW
      ======================================== */}
      <div className="
        grid
        gap-6
        lg:grid-cols-3
      ">

        {/* BALANCE */}
        <Card className="lg:col-span-2">

          <div className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-start
            sm:justify-between
          ">

            <div>
              <div className="
                text-xs
                font-semibold
                uppercase
                tracking-wide
                text-zinc-500
              ">
                Available balance
              </div>

              <div className="
                mt-2
                break-all
                text-3xl
                font-black
                text-gold
                sm:text-4xl
              ">
                ₦
                {Number(
                  wallet.balance || 0,
                ).toLocaleString(
                  undefined,
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  },
                )}
              </div>
            </div>

            <Badge
              tone={
                isActive
                  ? 'green'
                  : 'red'
              }
            >
              {wallet.status}
            </Badge>

          </div>

          <div className="
            mt-6
            grid
            gap-4
            sm:grid-cols-2
          ">

            <Info
              label="User"
              value={wallet.user_email}
            />

            <Info
              label="Currency"
              value={wallet.currency}
            />

            <Info
              label="Status"
              value={wallet.status}
            />

            <Info
              label="Wallet ID"
              value={wallet.id}
            />

          </div>

        </Card>

        {/* OWNER */}
        <Card>

          <h2 className="font-semibold text-white">
            Owner
          </h2>

          <div className="mt-5 space-y-3">

            <Info
              label="Name"
              value={
                [
                  wallet.user_first_name,
                  wallet.user_last_name,
                ]
                  .filter(Boolean)
                  .join(' ') || '—'
              }
            />

            <Info
              label="Email"
              value={wallet.user_email}
            />

            <Info
              label="User ID"
              value={wallet.user_id}
            />

          </div>

        </Card>

      </div>

      {/* ========================================
          LEDGER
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
              Ledger
            </h2>

            <p className="mt-1 text-xs text-zinc-600">
              Wallet transaction history
            </p>
          </div>

          <div className="
            rounded-full
            border
            border-line
            bg-white/[0.02]
            px-3
            py-1.5
            text-xs
            text-zinc-500
          ">
            {transactions.length}{' '}
            transaction
            {transactions.length === 1
              ? ''
              : 's'}
          </div>

        </div>

        {transactions.length === 0 ? (
          <div className="
            rounded-xl
            border
            border-dashed
            border-line
            p-10
            text-center
            text-sm
            text-zinc-500
          ">
            No wallet transactions found.
          </div>
        ) : (
          <Table
            headers={[
              'Reference',
              'Type',
              'Direction',
              'Amount',
              'Before',
              'After',
              'Status',
              'Date',
            ]}
          >
            {transactions.map(
              (transaction) => {

                const transactionStatus =
                  transaction.status.toLowerCase();

                const statusTone =
                  [
                    'successful',
                    'success',
                    'completed',
                  ].includes(
                    transactionStatus,
                  )
                    ? 'green'
                    : transactionStatus ===
                        'failed'
                      ? 'red'
                      : 'gold';

                return (
                  <tr
                    key={transaction.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* REFERENCE */}
                    <Cell className="font-mono text-xs">
                      {transaction.reference ||
                        '—'}
                    </Cell>

                    {/* TYPE */}
                    <Cell>
                      {transaction.transaction_type ||
                        '—'}
                    </Cell>

                    {/* DIRECTION */}
                    <Cell>
                      <span
                        className={
                          transaction.direction
                            ?.toLowerCase() ===
                            'credit'
                            ? 'text-emerald-300'
                            : transaction.direction
                                  ?.toLowerCase() ===
                                'debit'
                              ? 'text-red-300'
                              : 'text-zinc-300'
                        }
                      >
                        {transaction.direction ||
                          '—'}
                      </span>
                    </Cell>

                    {/* AMOUNT */}
                    <Cell>
                      ₦
                      {Number(
                        transaction.amount || 0,
                      ).toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        },
                      )}
                    </Cell>

                    {/* BEFORE */}
                    <Cell>
                      ₦
                      {Number(
                        transaction.balance_before ||
                          0,
                      ).toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        },
                      )}
                    </Cell>

                    {/* AFTER */}
                    <Cell>
                      ₦
                      {Number(
                        transaction.balance_after ||
                          0,
                      ).toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        },
                      )}
                    </Cell>

                    {/* STATUS */}
                    <Cell>
                      <Badge
                        tone={statusTone}
                      >
                        {transaction.status}
                      </Badge>
                    </Cell>

                    {/* DATE */}
                    <Cell>
                      {new Date(
                        transaction.created_at,
                      ).toLocaleString()}
                    </Cell>

                  </tr>
                );
              },
            )}
          </Table>
        )}

      </Card>

    </div>
  );
}

/*
 * ==========================================
 * INFO ROW
 * ==========================================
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
      border-b
      border-line
      pb-3
    ">

      <div className="
        text-xs
        font-semibold
        uppercase
        tracking-wide
        text-zinc-600
      ">
        {label}
      </div>

      <div className="
        mt-1
        break-all
        text-sm
        text-zinc-200
      ">
        {value !== null &&
        value !== undefined &&
        String(value).trim() !== ''
          ? String(value)
          : '—'}
      </div>

    </div>
  );
}