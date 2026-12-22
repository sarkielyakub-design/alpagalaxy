'use client';

import { useCallback, useEffect, useState } from 'react';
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

type Exchange = {
  id: string;
  user_email?: string | null;

  provider_transaction_id?: string | null;

  from_currency?: string | null;
  to_currency?: string | null;

  from_amount?: string | number | null;
  to_amount?: string | number | null;

  status: string;

  rate_id?: string | null;

  destination_address?: string | null;
  refund_address?: string | null;
  deposit_address?: string | null;
  deposit_extra_id?: string | null;

  provider_response?: string | null;
  payin_hash?: string | null;
  payout_hash?: string | null;
  refund_hash?: string | null;
  checked_at?: string | null;
};

export default function ExchangeDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /*
   * Load exchange
   */
  const load = useCallback(async () => {
    try {
      setError('');

      const data = await api<Exchange>(
        `/admin/changenow/exchanges/${id}`,
      );

      setExchange(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load exchange',
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  /*
   * IMPORTANT:
   * Do not use:
   *
   * useEffect(load, [id]);
   *
   * because load() is async and returns a Promise.
   */
  useEffect(() => {
    void load();
  }, [load]);

  /*
   * Update status
   */
  const changeStatus = async () => {
    if (!exchange) return;

    try {
      setUpdating(true);
      setError('');
      if (exchange.status === 'creation_unknown' && !exchange.provider_transaction_id) {
        const reference = window.prompt('Enter the ChangeNOW provider reference for this intent')?.trim();
        if (!reference) return;
        await api(`/admin/changenow/exchanges/${id}/recover`, {
          method: 'POST',
          body: JSON.stringify({ provider_transaction_id: reference }),
        });
      } else {
        await api(`/admin/changenow/exchanges/${id}/reconcile`, { method: 'POST' });
      }

      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Update failed',
      );
    } finally {
      setUpdating(false);
    }
  };

  /*
   * Loading
   */
  if (loading) {
    return <Loading />;
  }

  /*
   * Error
   */
  if (error && !exchange) {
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

  if (!exchange) {
    return (
      <ErrorBox message="Exchange record not found." />
    );
  }

  /*
   * Status badge
   */
  const statusTone =
    exchange.status === 'completed' ||
    exchange.status === 'successful'
      ? 'green'
      : exchange.status === 'failed' ||
          exchange.status === 'cancelled'
        ? 'red'
        : exchange.status === 'pending'
          ? 'gold'
          : 'default';

  return (
    <div className="space-y-6">

      {error && (
        <ErrorBox message={error} />
      )}

      <PageHeader
        title="Crypto exchange"
        subtitle={
          exchange.provider_transaction_id ||
          String(exchange.id)
        }
      >
        <div className="flex flex-wrap gap-2">

          <Button
            variant="ghost"
            onClick={() => router.back()}
          >
            Back
          </Button>

          <Button
            onClick={changeStatus}
            disabled={updating}
          >
            {updating
              ? 'Updating...'
              : (exchange.status === 'creation_unknown' && !exchange.provider_transaction_id ? 'Verify provider reference' : 'Reconcile with ChangeNOW')}
          </Button>

        </div>
      </PageHeader>

      {/* Exchange information */}
      <div className="grid gap-6 lg:grid-cols-2">

        <Card>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-white">
              Exchange
            </h2>

            <Badge tone={statusTone}>
              {exchange.status}
            </Badge>
          </div>

          <div className="mt-5 space-y-3 text-sm">

            <Info
              label="User"
              value={exchange.user_email}
            />

            <Info
              label="Pair"
              value={`${exchange.from_currency || '—'} → ${
                exchange.to_currency || '—'
              }`}
            />

            <Info
              label="From amount"
              value={
                exchange.from_amount !== null &&
                exchange.from_amount !== undefined
                  ? `${exchange.from_amount} ${
                      exchange.from_currency || ''
                    }`
                  : '—'
              }
            />

            <Info
              label="To amount"
              value={
                exchange.to_amount !== null &&
                exchange.to_amount !== undefined
                  ? `${exchange.to_amount} ${
                      exchange.to_currency || ''
                    }`
                  : '—'
              }
            />

            <Info
              label="Status"
              value={exchange.status}
            />

            <Info
              label="Rate ID"
              value={exchange.rate_id}
            />

          </div>
        </Card>

        {/* Addresses */}
        <Card>
          <h2 className="font-semibold text-white">
            Addresses
          </h2>

          <div className="mt-5 space-y-3 text-sm">

            <Info
              label="Destination"
              value={exchange.destination_address}
            />

            <Info
              label="Refund"
              value={exchange.refund_address}
            />

            <Info
              label="Deposit"
              value={exchange.deposit_address}
            />

            <Info
              label="Extra ID"
              value={exchange.deposit_extra_id}
            />

            <Info
              label="Provider response"
              value={exchange.provider_response}
            />
            <Info label="Deposit hash" value={exchange.payin_hash} />
            <Info label="Payout hash" value={exchange.payout_hash} />
            <Info label="Refund hash" value={exchange.refund_hash} />
            <Info label="Provider checked" value={exchange.checked_at ? new Date(exchange.checked_at).toLocaleString() : null} />


          </div>
        </Card>

      </div>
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
    <div className="border-b border-line pb-2 last:border-b-0">

      <div className="text-xs font-medium uppercase tracking-wide text-zinc-600">
        {label}
      </div>

      <div className="mt-1 break-all text-zinc-200">
        {value !== null &&
        value !== undefined &&
        String(value).trim() !== ''
          ? String(value)
          : '—'}
      </div>

    </div>
  );
}