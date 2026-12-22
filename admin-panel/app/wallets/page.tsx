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
  Page,
  Wallet,
} from '@/types/api';

export default function Wallets() {
  const [data, setData] =
    useState<Page<Wallet> | null>(null);

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * ==========================================
   * LOAD WALLETS
   * ==========================================
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result =
        await api<Page<Wallet>>(
          `/admin/wallets${q({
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
          : 'Failed to load wallets',
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, appliedSearch]);

  /*
   * IMPORTANT:
   *
   * Do NOT use:
   *
   * useEffect(load, [page, status]);
   *
   * because load() returns a Promise.
   */
  useEffect(() => {
    void load();
  }, [load]);

  /*
   * ==========================================
   * SEARCH
   * ==========================================
   */
  const handleSearch = () => {
    setPage(1);

    /*
     * If already on page 1, changing the page
     * won't trigger the effect.
     */
    if (page === 1 && appliedSearch === search) void load();
    setAppliedSearch(search);
  };

  /*
   * ==========================================
   * STATUS FILTER
   * ==========================================
   */
  const handleStatusChange = (
    value: string,
  ) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Wallets"
        subtitle="Internal application wallets and balances"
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
            placeholder="Search user"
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
          </Select>

          <Button
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Search'}
          </Button>

        </div>
      </PageHeader>

      {/* ========================================
          ERROR
      ======================================== */}
      {error && (
        <ErrorBox message={error} />
      )}

      {/* ========================================
          INITIAL LOADING
      ======================================== */}
      {loading && !data ? (
        <Loading />
      ) : data ? (
        <>
          {/* ====================================
              SUMMARY
          ==================================== */}
          <div className="
            grid
            gap-4
            sm:grid-cols-2
            lg:grid-cols-4
          ">

            <SummaryCard
              label="Total wallets"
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
              value={
                status || 'All statuses'
              }
            />

          </div>

          {/* ====================================
              EMPTY STATE
          ==================================== */}
          {data.items.length === 0 ? (
            <div className="
              rounded-2xl
              border
              border-dashed
              border-line
              p-12
              text-center
            ">
              <div className="
                text-sm
                font-medium
                text-zinc-300
              ">
                No wallets found
              </div>

              <div className="
                mt-1
                text-xs
                text-zinc-600
              ">
                Try changing your search or
                status filter.
              </div>
            </div>
          ) : (
            /* ==================================
               WALLET TABLE
            ================================== */
            <Table
              headers={[
                'User',
                'Balance',
                'Currency',
                'Status',
                'Created',
                '',
              ]}
            >
              {data.items.map((wallet) => {

                const userName = [
                  wallet.user_first_name,
                  wallet.user_last_name,
                ]
                  .filter(Boolean)
                  .join(' ');

                const statusTone =
                  wallet.status === 'active'
                    ? 'green'
                    : 'red';

                return (
                  <tr
                    key={wallet.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* USER */}
                    <Cell>
                      <div className="
                        font-semibold
                        text-white
                      ">
                        {userName ||
                          'Unnamed'}
                      </div>

                      <div className="
                        mt-0.5
                        text-xs
                        text-zinc-600
                      ">
                        {wallet.user_email ||
                          '—'}
                      </div>
                    </Cell>

                    {/* BALANCE */}
                    <Cell className="font-semibold">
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
                    </Cell>

                    {/* CURRENCY */}
                    <Cell>
                      {wallet.currency ||
                        '—'}
                    </Cell>

                    {/* STATUS */}
                    <Cell>
                      <Badge
                        tone={statusTone}
                      >
                        {wallet.status}
                      </Badge>
                    </Cell>

                    {/* CREATED */}
                    <Cell>
                      {new Date(
                        wallet.created_at,
                      ).toLocaleString()}
                    </Cell>

                    {/* VIEW */}
                    <Cell>
                      <Button
                        href={`/wallets/${wallet.id}`}
                        variant="ghost"
                      >
                        View
                      </Button>
                    </Cell>

                  </tr>
                );
              })}
            </Table>
          )}

          {/* ====================================
              PAGINATION
          ==================================== */}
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
 * ==========================================
 * SUMMARY CARD
 * ==========================================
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