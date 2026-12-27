'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

import { api } from '@/lib/api';
import type { VerificationCapabilities } from '@/lib/verification';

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

type UserWallet = {
  id: string;
  balance: string | number;
  currency?: string | null;
  status?: string | null;
};

type UserTransaction = {
  id: string;
  reference: string;
  transaction_type: string;
  direction: string;
  amount: string | number;
  status: string;
  created_at: string;
};

type UserDetails = {
  id: string;

  email: string;
  phone?: string | null;

  first_name?: string | null;
  last_name?: string | null;

  is_active: boolean;
  is_verified: boolean;

  created_at: string;

  wallet?: UserWallet | null;

  transactions?: UserTransaction[] | null;
};

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [user, setUser] =
    useState<UserDetails | null>(null);

  const [capabilities, setCapabilities] = useState<VerificationCapabilities>();
  const [canReview, setCanReview] = useState(false);
  const [attempts, setAttempts] = useState<{id: string; status: string; environment: string; created_at: string}[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /*
   * ==========================================
   * LOAD USER
   * ==========================================
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const data = await api<UserDetails>(
        `/admin/users/${id}`,
      );

      setUser(data);
      const [status, admin, verificationHistory] = await Promise.all([
        api<VerificationCapabilities>('/admin/users/' + id + '/capabilities'),
        api<{role: string}>('/admin/me'),
        api<{id: string; status: string; environment: string; created_at: string}[]>('/kyc/users/' + id + '/attempts'),
      ]);
      setCapabilities(status);
      setCanReview(admin.role === 'super_admin');
      setAttempts(verificationHistory);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load user',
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
   * TOGGLE USER STATUS
   * ==========================================
   */
  const toggle = async () => {
    if (!user) return;

    try {
      setUpdating(true);
      setError('');

      await api(
        `/admin/users/${id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            is_active: !user.is_active,
          }),
        },
      );

      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to update user status',
      );
    } finally {
      setUpdating(false);
    }
  };

  /*
   * ==========================================
   * INITIAL LOADING
   * ==========================================
   */
  if (loading && !user) {
    return <Loading />;
  }

  /*
   * ==========================================
   * ERROR
   * ==========================================
   */
  async function reviewWallet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canReview || updating) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setUpdating(true);
    setError('');
    try {
      await api('/admin/users/' + id + '/ngn-eligibility', {method: 'POST', body: JSON.stringify({
        approved: fields.get('decision') === 'approve',
        evidence_reference: fields.get('evidence_reference'),
      })});
      form.reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The NGN decision could not be saved.');
    } finally {
      setUpdating(false);
    }
  }

  if (error && !user) {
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

  if (!user) {
    return (
      <ErrorBox message="User not found." />
    );
  }

  const transactions =
    user.transactions || [];

  const fullName = [
    user.first_name,
    user.last_name,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-6">

      {/* ========================================
          ERROR
      ======================================== */}
      {error && (
        <ErrorBox message={error} />
      )}

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="User details"
        subtitle={user.email}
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
              user.is_active
                ? 'danger'
                : 'primary'
            }
            onClick={toggle}
            disabled={updating}
          >
            {updating
              ? 'Updating...'
              : user.is_active
                ? 'Deactivate'
                : 'Activate'}
          </Button>

        </div>
      </PageHeader>
      <section className="rounded-xl border border-amber-500/20 p-4" aria-label="Verification domains">
        <h2 className="mb-2 font-semibold text-amber-300">Verification domains</h2>
        {capabilities ? <dl className="grid gap-2 sm:grid-cols-2">
          <div><dt>Account</dt><dd>{capabilities.account_status}</dd></div>
          <div><dt>Email verification</dt><dd>{capabilities.email_verified === null ? 'No verified evidence' : capabilities.email_verified ? 'Verified' : 'Unverified'}</dd></div>
          <div><dt>NGN wallet</dt><dd>{capabilities.ngn_wallet_status.replaceAll('_', ' ')}</dd></div>
          <div><dt>NGN wallet eligible</dt><dd>{capabilities.ngn_wallet_eligible ? 'Eligible' : 'Restricted'}</dd></div>
          <div><dt>NGN BytID requirement</dt><dd>{capabilities.ngn_bytid_required ? 'Required by policy' : 'Not required by policy'}</dd></div>
          <div><dt>BytID cryptocurrency verification</dt><dd>{capabilities.crypto_verification_status.replaceAll('_', ' ')}</dd></div>
          <div><dt>Deposits</dt><dd>{capabilities.deposit_eligible ? 'Eligible' : 'Restricted'}</dd></div>
          <div><dt>Withdrawals</dt><dd>{capabilities.withdrawal_eligible ? 'Eligible' : 'Restricted'}</dd></div>
          <div><dt>Cryptocurrency orders</dt><dd>{capabilities.crypto_trading_eligible ? 'Eligible' : 'Restricted'}</dd></div>
          <div><dt>Restrictions</dt><dd>{capabilities.restrictions.map(item => item.replaceAll('_', ' ')).join(', ') || 'None'}</dd></div>
        </dl> : <p>Verification information unavailable.</p>}
        {canReview && <form onSubmit={reviewWallet} className="mt-4 flex flex-wrap items-end gap-2">
          <label>Verified NGN evidence reference<input className="block rounded border bg-black p-2" name="evidence_reference" required minLength={5} maxLength={100} /></label>
          <label>Decision<select className="block rounded border bg-black p-2" name="decision" required defaultValue="">
            <option value="">Select decision</option><option value="approve">Approve NGN eligibility</option><option value="revoke">Revoke NGN eligibility</option>
          </select></label>
          <button type="submit" disabled={updating} className="rounded bg-amber-400 px-3 py-2 text-black">Save NGN decision</button>
        </form>}
        <h3 className="mt-4 font-semibold">BytID cryptocurrency verification attempts</h3>
        {attempts.length ? <ul className="mt-2 space-y-1 text-sm">{attempts.map(attempt =>
          <li key={attempt.id}>{new Date(attempt.created_at).toLocaleString()} · {attempt.environment} · {attempt.status}</li>
        )}</ul> : <p className="text-sm">No verification attempts</p>}
      </section>

      {/* ========================================
          USER + WALLET
      ======================================== */}
      <div className="
        grid
        gap-6
        lg:grid-cols-3
      ">

        {/* PROFILE */}
        <Card>
          <div className="
            flex
            items-center
            justify-between
            gap-3
          ">
            <h2 className="font-semibold text-white">
              Profile
            </h2>

            <Badge
              tone={
                user.is_active
                  ? 'green'
                  : 'red'
              }
            >
              {user.is_active
                ? 'Active'
                : 'Inactive'}
            </Badge>
          </div>

          <div className="mt-5 space-y-3 text-sm">

            <Info
              label="Name"
              value={
                fullName || '—'
              }
            />

            <Info
              label="Email"
              value={user.email}
            />

            <Info
              label="Phone"
              value={user.phone}
            />

            <Info
              label="Status"
              value={
                user.is_active
                  ? 'Active'
                  : 'Inactive'
              }
            />

            <Info
              label="Verification"
              value={
                user.is_verified
                  ? 'Verified'
                  : 'Unverified'
              }
            />

            <Info
              label="Created"
              value={
                new Date(
                  user.created_at,
                ).toLocaleString()
              }
            />

          </div>
        </Card>

        {/* WALLET */}
        <Card className="lg:col-span-2">

          <div className="
            flex
            items-center
            justify-between
            gap-3
          ">
            <h2 className="font-semibold text-white">
              Wallet
            </h2>

            {user.wallet && (
              <Badge
                tone={
                  user.wallet.status ===
                  'active'
                    ? 'green'
                    : 'red'
                }
              >
                {user.wallet.status ||
                  'Unknown'}
              </Badge>
            )}

          </div>

          {user.wallet ? (
            <div className="mt-5">

              <div className="
                rounded-xl
                border
                border-line
                bg-black/30
                p-5
              ">

                <div className="
                  text-xs
                  font-semibold
                  uppercase
                  tracking-wide
                  text-zinc-600
                ">
                  Available balance
                </div>

                <div className="
                  mt-2
                  text-3xl
                  font-black
                  text-gold
                ">
                  ₦
                  {Number(
                    user.wallet.balance || 0,
                  ).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    },
                  )}
                </div>

              </div>

              <div className="
                mt-5
                grid
                gap-4
                sm:grid-cols-2
              ">

                <Info
                  label="Balance"
                  value={`₦${Number(
                    user.wallet.balance || 0,
                  ).toLocaleString(
                    undefined,
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    },
                  )}`}
                />

                <Info
                  label="Currency"
                  value={
                    user.wallet.currency
                  }
                />

                <Info
                  label="Status"
                  value={
                    user.wallet.status
                  }
                />

                <Info
                  label="Wallet ID"
                  value={
                    user.wallet.id
                  }
                />

              </div>

            </div>
          ) : (
            <div className="
              mt-5
              rounded-xl
              border
              border-dashed
              border-line
              p-10
              text-center
              text-sm
              text-zinc-500
            ">
              No wallet linked.
            </div>
          )}

        </Card>

      </div>

      {/* ========================================
          RECENT TRANSACTIONS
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
              Recent transactions
            </h2>

            <p className="mt-1 text-xs text-zinc-600">
              Recent activity for this user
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
            No recent transactions found.
          </div>
        ) : (
          <Table
            headers={[
              'Reference',
              'Type',
              'Direction',
              'Amount',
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

                    <Cell className="font-mono text-xs">
                      {transaction.reference ||
                        '—'}
                    </Cell>

                    <Cell>
                      {transaction.transaction_type ||
                        '—'}
                    </Cell>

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
                        tone={statusTone}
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
