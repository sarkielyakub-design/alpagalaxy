'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { api } from '@/lib/api';

import {
  Badge,
  Button,
  Card,
  ErrorBox,
  Loading,
  PageHeader,
} from '@/components/ui';

type Transaction = {
  id: string;
  wallet_id: string;
  user_id: string;

  reference: string;
  transaction_type: string;
  direction: string;

  amount: string | number;
  balance_before: string | number;
  balance_after: string | number;

  currency: string;
  status: string;

  provider: string | null;
  provider_reference: string | null;
  description: string | null;

  created_at: string;

  user_email: string;
  user_phone?: string | null;

  wallet_status?: string | null;
};

export default function TransactionDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [transaction, setTransaction] =
    useState<Transaction | null>(null);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * ==========================================
   * LOAD TRANSACTION
   * ==========================================
   */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const result =
          await api<Transaction>(
            `/admin/transactions/${id}`,
          );

        if (!cancelled) {
          setTransaction(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load transaction',
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      load();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */
  if (loading) {
    return <Loading />;
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */
  if (error) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          ← Back
        </Button>

        <ErrorBox message={error} />
      </div>
    );
  }

  /*
   * ==========================================
   * NO TRANSACTION
   * ==========================================
   */
  if (!transaction) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          ← Back
        </Button>

        <div className="
          rounded-2xl
          border
          border-dashed
          border-line
          p-12
          text-center
          text-sm
          text-zinc-500
        ">
          Transaction not found.
        </div>
      </div>
    );
  }

  const t = transaction;

  const amount = Number(t.amount);
  const balanceBefore = Number(t.balance_before);
  const balanceAfter = Number(t.balance_after);

  const isCredit =
    t.direction?.toLowerCase() === 'credit';

  const statusTone =
    t.status?.toLowerCase() === 'successful' ||
    t.status?.toLowerCase() === 'success' ||
    t.status?.toLowerCase() === 'completed'
      ? 'green'
      : t.status?.toLowerCase() === 'failed'
        ? 'red'
        : 'gold';

  const currency = t.currency || 'NGN';

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Transaction details"
        subtitle={t.reference}
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          ← Back
        </Button>
      </PageHeader>

      {/* ========================================
          MAIN INFORMATION
      ======================================== */}
      <div className="
        grid
        gap-6
        lg:grid-cols-2
      ">

        {/* ======================================
            TRANSACTION SUMMARY
        ====================================== */}
        <Card>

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
                Transaction amount
              </div>

              <div className={`
                mt-2
                text-3xl
                font-black
                sm:text-4xl
                ${isCredit
                  ? 'text-emerald-300'
                  : 'text-white'}
              `}>
                {isCredit ? '+' : '-'}
                {currency}{' '}
                {amount.toLocaleString(
                  undefined,
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  },
                )}
              </div>
            </div>

            <Badge tone={statusTone}>
              {t.status}
            </Badge>

          </div>

          <div className="
            mt-8
            space-y-3
            text-sm
          ">

            <Info
              label="Reference"
              value={t.reference}
              mono
            />

            <Info
              label="Transaction type"
              value={t.transaction_type}
            />

            <Info
              label="Direction"
              value={t.direction}
            />

            <Info
              label="Currency"
              value={currency}
            />

            <Info
              label="Status"
              value={t.status}
            />

            <Info
              label="Provider"
              value={t.provider || '—'}
            />

            <Info
              label="Provider reference"
              value={
                t.provider_reference || '—'
              }
              mono
            />

            <Info
              label="Created"
              value={formatDate(t.created_at)}
            />

          </div>
        </Card>

        {/* ======================================
            BALANCE IMPACT
        ====================================== */}
        <Card>

          <h2 className="
            font-semibold
            text-white
          ">
            Balance impact
          </h2>

          <div className="
            mt-5
            space-y-3
            text-sm
          ">

            <Info
              label="Balance before"
              value={`${currency} ${balanceBefore.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                },
              )}`}
            />

            <Info
              label="Transaction amount"
              value={`${isCredit ? '+' : '-'}${currency} ${amount.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                },
              )}`}
            />

            <Info
              label="Balance after"
              value={`${currency} ${balanceAfter.toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                },
              )}`}
            />

            <Info
              label="Wallet ID"
              value={t.wallet_id}
              mono
            />

            <Info
              label="Wallet status"
              value={t.wallet_status || '—'}
            />

          </div>

        </Card>
      </div>

      {/* ========================================
          USER INFORMATION
      ======================================== */}
      <Card>

        <h2 className="
          font-semibold
          text-white
        ">
          Customer information
        </h2>

        <div className="
          mt-5
          grid
          gap-3
          text-sm
          md:grid-cols-2
        ">

          <Info
            label="User ID"
            value={t.user_id}
            mono
          />

          <Info
            label="Email"
            value={t.user_email}
          />

          <Info
            label="Phone"
            value={t.user_phone || '—'}
          />

          <Info
            label="Wallet ID"
            value={t.wallet_id}
            mono
          />

        </div>

      </Card>

      {/* ========================================
          DESCRIPTION
      ======================================== */}
      <Card>

        <h2 className="
          font-semibold
          text-white
        ">
          Description
        </h2>

        <div className="
          mt-4
          rounded-xl
          border
          border-line
          bg-black/30
          p-4
          text-sm
          leading-6
          text-zinc-300
        ">
          {t.description || 'No description provided.'}
        </div>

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
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="
      flex
      flex-col
      gap-1
      border-b
      border-line
      pb-2
      sm:flex-row
      sm:items-start
      sm:justify-between
      sm:gap-4
    ">
      <span className="
        shrink-0
        text-zinc-500
      ">
        {label}
      </span>

      <span className={`
        max-w-full
        break-all
        text-left
        text-zinc-200
        sm:max-w-[65%]
        sm:text-right
        ${mono ? 'font-mono text-xs' : ''}
      `}>
        {value}
      </span>
    </div>
  );
}

/*
 * ==========================================
 * DATE FORMATTER
 * ==========================================
 */
function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}