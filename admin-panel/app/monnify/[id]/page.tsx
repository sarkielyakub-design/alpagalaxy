'use client';

import { useEffect, useState } from 'react';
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

type Transaction = {
  id: string;
  reference: string;
  transaction_type: string;
  amount: string | number;
  status: string;
  created_at: string;
};

type MonnifyAccount = {
  id: string;

  account_name?: string | null;
  account_number?: string | null;
  bank_name?: string | null;
  bank_code?: string | null;

  status?: string | null;
  provider?: string | null;

  account_reference?: string | null;
  reservation_reference?: string | null;

  user_email?: string | null;
  wallet_id?: string | null;
  wallet_balance?: string | number | null;
  wallet_currency?: string | null;
  wallet_status?: string | null;

  transactions?: Transaction[] | null;
};

export default function MonnifyDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [account, setAccount] =
    useState<MonnifyAccount | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * Load account
   */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const data =
          await api<MonnifyAccount>(
            `/admin/monnify/accounts/${id}`,
          );

        if (!cancelled) {
          setAccount(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load Monnify account',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  /*
   * Loading
   */
  if (loading) {
    return <Loading />;
  }

  /*
   * Error
   */
  if (error && !account) {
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

  if (!account) {
    return (
      <ErrorBox message="Monnify account not found." />
    );
  }

  /*
   * Status
   */
  const accountStatus =
    account.status?.toLowerCase() || 'unknown';

  const statusTone =
    accountStatus === 'active'
      ? 'green'
      : accountStatus === 'pending'
        ? 'gold'
        : 'red';

  /*
   * Transactions
   */
  const transactions =
    account.transactions || [];

  return (
    <div className="space-y-6">

      {error && (
        <ErrorBox message={error} />
      )}

      {/* ==========================================
          HEADER
      ========================================== */}
      <PageHeader
        title="Monnify account"
        subtitle={
          account.account_reference ||
          'Account details'
        }
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          Back
        </Button>
      </PageHeader>

      {/* ==========================================
          ACCOUNT + WALLET
      ========================================== */}
      <div className="
        grid
        gap-6
        lg:grid-cols-2
      ">

        {/* ACCOUNT */}
        <Card>

          <div className="
            flex
            items-center
            justify-between
            gap-3
          ">
            <h2 className="font-semibold text-white">
              Account
            </h2>

            <Badge tone={statusTone}>
              {account.status || 'Unknown'}
            </Badge>
          </div>

          <div className="mt-5 space-y-3 text-sm">

            <Info
              label="Account name"
              value={account.account_name}
            />

            <Info
              label="Account number"
              value={account.account_number}
            />

            <Info
              label="Bank"
              value={account.bank_name}
            />

            <Info
              label="Bank code"
              value={account.bank_code}
            />

            <Info
              label="Status"
              value={account.status}
            />

            <Info
              label="Provider"
              value={account.provider}
            />

            <Info
              label="Reference"
              value={account.account_reference}
            />

            <Info
              label="Reservation"
              value={
                account.reservation_reference
              }
            />

          </div>
        </Card>

        {/* LINKED WALLET */}
        <Card>

          <h2 className="font-semibold text-white">
            Linked wallet
          </h2>

          <div className="mt-5 space-y-3 text-sm">

            <Info
              label="User"
              value={account.user_email}
            />

            <Info
              label="Wallet"
              value={account.wallet_id}
            />

            <Info
              label="Balance"
              value={
                account.wallet_balance !==
                  null &&
                account.wallet_balance !==
                  undefined
                  ? `₦${Number(
                      account.wallet_balance,
                    ).toLocaleString(
                      undefined,
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      },
                    )}`
                  : '—'
              }
            />

            <Info
              label="Currency"
              value={account.wallet_currency}
            />

            <Info
              label="Wallet status"
              value={account.wallet_status}
            />

          </div>
        </Card>

      </div>

      {/* ==========================================
          TRANSACTIONS
      ========================================== */}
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
              Related transactions
            </h2>

            <p className="mt-1 text-xs text-zinc-600">
              Transactions associated with this
              Monnify account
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
            {transactions.length} transaction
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
            No related transactions found.
          </div>
        ) : (
          <Table
            headers={[
              'Reference',
              'Type',
              'Amount',
              'Status',
              'Date',
            ]}
          >
            {transactions.map(
              (transaction) => {
                const transactionStatus =
                  transaction.status.toLowerCase();

                const transactionTone =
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

                    <Cell>
                      <span className="font-medium text-zinc-200">
                        {transaction.reference ||
                          '—'}
                      </span>
                    </Cell>

                    <Cell>
                      {transaction.transaction_type ||
                        '—'}
                    </Cell>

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

                    <Cell>
                      <Badge
                        tone={transactionTone}
                      >
                        {transaction.status}
                      </Badge>
                    </Cell>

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

      <span className="
        text-xs
        font-medium
        uppercase
        tracking-wide
        text-zinc-600
      ">
        {label}
      </span>

      <span className="
        max-w-full
        break-all
        text-sm
        text-zinc-200
        sm:max-w-[65%]
        sm:text-right
      ">
        {value !== null &&
        value !== undefined &&
        String(value).trim() !== ''
          ? String(value)
          : '—'}
      </span>

    </div>
  );
}