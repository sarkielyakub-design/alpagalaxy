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

import type { Exchange, Page } from '@/types/api';

export default function ChangeNow() {
  const [data, setData] = useState<Page<Exchange> | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * Load exchanges
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result = await api<Page<Exchange>>(
        `/admin/changenow/exchanges${q({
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
          : 'Failed to load crypto exchanges',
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
   * Search
   */
  const handleSearch = () => {
    setPage(1);

    /*
     * If already on page 1, changing page won't trigger
     * the effect, so manually load the current search.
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

  return (
    <div className="space-y-6">

      {/* ==========================================
          HEADER
      ========================================== */}
      <PageHeader
        title="Crypto exchanges"
        subtitle="ChangeNOW exchange operations"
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
            placeholder="Search user/reference"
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

            <option value="waiting">
              waiting
            </option>

            <option value="confirming">
              confirming
            </option>

            <option value="exchanging">
              exchanging
            </option>

            <option value="finished">
              finished
            </option>

            <option value="failed">
              failed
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
              label="Total exchanges"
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
                No crypto exchanges found
              </div>

              <div className="mt-1 text-xs text-zinc-600">
                Try changing your search or status
                filter.
              </div>
            </div>
          ) : (
            <Table
              headers={[
                'User',
                'Pair',
                'Amount',
                'Status',
                'Provider ID',
                'Created',
              ]}
            >
              {data.items.map((exchange) => {

                const userName = [
                  exchange.user_first_name,
                  exchange.user_last_name,
                ]
                  .filter(Boolean)
                  .join(' ');

                const statusTone =
                  exchange.status ===
                    'finished' ||
                  exchange.status ===
                    'completed'
                    ? 'green'
                    : exchange.status ===
                        'failed'
                      ? 'red'
                      : 'gold';

                return (
                  <tr
                    key={exchange.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* USER */}
                    <Cell>
                      <div className="text-white">
                        {userName ||
                          'Unnamed'}
                      </div>

                      <div className="
                        mt-0.5
                        text-xs
                        text-zinc-600
                      ">
                        {exchange.user_email ||
                          '—'}
                      </div>
                    </Cell>

                    {/* PAIR */}
                    <Cell>
                      <Button
                        href={`/changenow/${exchange.id}`}
                        variant="ghost"
                      >
                        {exchange.from_currency ||
                          '—'}{' '}
                        →
                        {' '}
                        {exchange.to_currency ||
                          '—'}
                      </Button>
                    </Cell>

                    {/* AMOUNT */}
                    <Cell>
                      <div className="font-medium text-zinc-200">
                        {Number(
                          exchange.from_amount,
                        ).toLocaleString()}
                      </div>

                      <div className="text-xs text-zinc-600">
                        {exchange.from_currency ||
                          '—'}
                      </div>
                    </Cell>

                    {/* STATUS */}
                    <Cell>
                      <Badge
                        tone={statusTone}
                      >
                        {exchange.status}
                      </Badge>
                    </Cell>

                    {/* PROVIDER ID */}
                    <Cell>
                      <span
                        className="
                          max-w-[220px]
                          truncate
                          block
                          text-xs
                          text-zinc-400
                        "
                        title={
                          exchange.provider_transaction_id ||
                          ''
                        }
                      >
                        {exchange.provider_transaction_id ||
                          '—'}
                      </span>
                    </Cell>

                    {/* CREATED */}
                    <Cell>
                      {new Date(
                        exchange.created_at,
                      ).toLocaleString()}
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