'use client';

import { useCallback, useEffect, useState } from 'react';

import { api, q } from '@/lib/api';

import {
  Badge,
  Button,
  Cell,
  ErrorBox,
  Field,
  Loading,
  PageHeader,
  Pagination,
  Select,
  Table,
} from '@/components/ui';

import type {
  MonnifyAccount,
  Page,
} from '@/types/api';

export default function Monnify() {
  const [data, setData] =
    useState<Page<MonnifyAccount> | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  /*
   * Load Monnify accounts
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result =
        await api<Page<MonnifyAccount>>(
          `/admin/monnify/accounts${q({
            page,
            page_size: 20,
            search: appliedSearch,
            status_filter: status,
          })}`,
        );

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load Monnify accounts',
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, appliedSearch]);

  /*
   * IMPORTANT:
   * Do not use:
   *
   * useEffect(load, [page, status]);
   *
   * because load() returns a Promise.
   */
  useEffect(() => {
    void load();
  }, [load]);

  /*
   * Search
   */
  const handleSearch = () => {
    setPage(1);

    /*
     * If we're already on page 1,
     * changing page won't trigger the effect.
     */
    if (page === 1 && appliedSearch === search) void load();
    setAppliedSearch(search);
  };

  /*
   * Status filter
   */
  const handleStatusChange = (
    value: string,
  ) => {
    setStatus(value);
    setPage(1);
  };

  /*
   * Enable / Disable account
   */
  const changeStatus = async (
    id: string,
    currentStatus: string,
  ) => {
    const newStatus =
      currentStatus === 'active'
        ? 'inactive'
        : 'active';

    try {
      setUpdatingId(id);
      setError('');

      await api(
        `/admin/monnify/accounts/${id}/status`,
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
          : 'Failed to update account status',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">

      {/* ==========================================
          HEADER
      ========================================== */}
      <PageHeader
        title="Monnify accounts"
        subtitle="Provider-linked collection accounts"
      >
        <div className="
          flex
          w-full
          flex-col
          gap-2
          sm:flex-row
          lg:w-auto
        ">

          <Field
            label=""
            placeholder="Search account/user"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <Select
            label=""
            value={status}
            onChange={(e) =>
              handleStatusChange(
                e.target.value,
              )
            }
          >
            <option value="">
              All statuses
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>

            <option value="pending">
              Pending
            </option>
          </Select>

          <Button
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Search'}
          </Button>

        </div>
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
      {loading && !data ? (
        <Loading />
      ) : data ? (
        <>
          {/* ========================================
              SUMMARY
          ======================================== */}
          <div className="
            grid
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
          ">

            <SummaryCard
              label="Total accounts"
              value={data.total}
            />

            <SummaryCard
              label="Current page"
              value={data.items.length}
            />

            <SummaryCard
              label="Page"
              value={`${data.page} / ${Math.max(
                data.total_pages,
                1,
              )}`}
            />

            <SummaryCard
              label="Filter"
              value={status || 'All statuses'}
            />

          </div>

          {/* ========================================
              TABLE
          ======================================== */}
          {data.items.length === 0 ? (
            <div className="
              rounded-2xl
              border
              border-dashed
              border-line
              p-12
              text-center
            ">
              <div className="text-sm font-medium text-zinc-300">
                No Monnify accounts found
              </div>

              <div className="mt-1 text-xs text-zinc-600">
                Try changing your search or status
                filter.
              </div>
            </div>
          ) : (
            <Table
              headers={[
                'Account',
                'User',
                'Bank',
                'Status',
                'Provider',
                'Created',
                'Actions',
              ]}
            >
              {data.items.map((account) => {

                const isUpdating =
                  updatingId === account.id;

                const statusTone =
                  account.status === 'active'
                    ? 'green'
                    : account.status === 'pending'
                      ? 'gold'
                      : 'red';

                return (
                  <tr
                    key={account.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* ACCOUNT */}
                    <Cell>
                      <div>
                        <Button
                          href={`/monnify/${account.id}`}
                          variant="ghost"
                        >
                          {account.account_number ||
                            account.account_reference}
                        </Button>
                      </div>

                      <div className="
                        mt-1
                        text-xs
                        text-zinc-600
                      ">
                        {account.account_reference ||
                          '—'}
                      </div>
                    </Cell>

                    {/* USER */}
                    <Cell>
                      <span className="text-zinc-200">
                        {account.user_email ||
                          '—'}
                      </span>
                    </Cell>

                    {/* BANK */}
                    <Cell>
                      {account.bank_name ||
                        '—'}
                    </Cell>

                    {/* STATUS */}
                    <Cell>
                      <Badge tone={statusTone}>
                        {account.status}
                      </Badge>
                    </Cell>

                    {/* PROVIDER */}
                    <Cell>
                      {account.provider ||
                        '—'}
                    </Cell>

                    {/* CREATED */}
                    <Cell>
                      {new Date(
                        account.created_at,
                      ).toLocaleString()}
                    </Cell>

                    {/* ACTIONS */}
                    <Cell>
                      <Button
                        variant="ghost"
                        disabled={isUpdating}
                        onClick={() =>
                          changeStatus(
                            account.id,
                            account.status,
                          )
                        }
                      >
                        {isUpdating
                          ? 'Updating...'
                          : account.status ===
                              'active'
                            ? 'Disable'
                            : 'Enable'}
                      </Button>
                    </Cell>

                  </tr>
                );
              })}
            </Table>
          )}

          {/* ========================================
              PAGINATION
          ======================================== */}
          <div className="pt-2">
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              onChange={setPage}
            />
          </div>
        </>
      ) : null}

    </div>
  );
}

/*
 * Summary card
 */
function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="
      rounded-2xl
      border
      border-line
      bg-panel
      p-5
      shadow-xl
      shadow-black/10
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
        mt-2
        text-xl
        font-bold
        text-white
      ">
        {value}
      </div>
    </div>
  );
}