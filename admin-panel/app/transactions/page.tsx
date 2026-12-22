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
  Tx,
} from '@/types/api';

export default function Transactions() {
  const [data, setData] =
    useState<Page<Tx> | null>(null);

  const [page, setPage] = useState(1);

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [direction, setDirection] = useState('');
  const [provider, setProvider] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * ==========================================
   * LOAD TRANSACTIONS
   * ==========================================
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result =
        await api<Page<Tx>>(
          `/admin/transactions${q({
            page,
            page_size: 20,
            search: appliedSearch,
            status_filter: status,
            transaction_type: type,
            direction,
            provider,
          })}`,
        );

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load transactions',
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, type, direction, provider, appliedSearch]);

  /*
   * IMPORTANT:
   *
   * Do not use:
   *
   * useEffect(load, [...])
   *
   * because load() is async and returns a Promise.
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
     * If we're already on page 1,
     * changing page won't trigger the effect.
     */
    if (page === 1 && appliedSearch === search) void load();
    setAppliedSearch(search);
  };

  /*
   * ==========================================
   * CLEAR FILTERS
   * ==========================================
   */
  const clearFilters = () => {
    setSearch('');
    setAppliedSearch('');
    setStatus('');
    setType('');
    setDirection('');
    setProvider('');
    setPage(1);

    /*
     * The page change/filter changes will
     * trigger the effect.
     */
  };

  const hasFilters =
    Boolean(
      search ||
      status ||
      type ||
      direction ||
      provider,
    );

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Transactions"
        subtitle="Central wallet ledger"
      >
        <div className="
          grid
          w-full
          gap-2
          sm:grid-cols-2
          lg:grid-cols-3
          xl:grid-cols-6
          lg:w-auto
        ">

          {/* SEARCH */}
          <Field
            label=""
            placeholder="Search reference/user"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
          />

          {/* STATUS */}
          <Select
            label=""
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">
              Status
            </option>

            <option value="pending">
              pending
            </option>

            <option value="successful">
              successful
            </option>

            <option value="failed">
              failed
            </option>

            <option value="completed">
              completed
            </option>
          </Select>

          {/* TYPE */}
          <Select
            label=""
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">
              Type
            </option>

            <option value="credit">
              credit
            </option>

            <option value="debit">
              debit
            </option>

            <option value="deposit">
              deposit
            </option>

            <option value="withdrawal">
              withdrawal
            </option>
          </Select>

          {/* DIRECTION */}
          <Select
            label=""
            value={direction}
            onChange={(e) => {
              setDirection(e.target.value);
              setPage(1);
            }}
          >
            <option value="">
              Direction
            </option>

            <option value="credit">
              credit
            </option>

            <option value="debit">
              debit
            </option>
          </Select>

          {/* PROVIDER */}
          <Select
            label=""
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setPage(1);
            }}
          >
            <option value="">
              Provider
            </option>

            <option value="monnify">
              Monnify
            </option>

            <option value="bigisub">
              Bigisub
            </option>

            <option value="changenow">
              ChangeNOW
            </option>

            <option value="system">
              System
            </option>
          </Select>

          {/* SEARCH */}
          <Button
            onClick={handleSearch}
            disabled={loading}
          >
            {loading
              ? 'Loading...'
              : 'Search'}
          </Button>

        </div>
      </PageHeader>

      {/* ========================================
          ACTIVE FILTERS
      ======================================== */}
      {hasFilters && (
        <div className="
          flex
          flex-wrap
          items-center
          gap-2
        ">

          <span className="
            text-xs
            text-zinc-500
          ">
            Filters:
          </span>

          {search && (
            <Badge>
              Search: {search}
            </Badge>
          )}

          {status && (
            <Badge tone="blue">
              Status: {status}
            </Badge>
          )}

          {type && (
            <Badge tone="blue">
              Type: {type}
            </Badge>
          )}

          {direction && (
            <Badge tone="blue">
              Direction: {direction}
            </Badge>
          )}

          {provider && (
            <Badge tone="blue">
              Provider: {provider}
            </Badge>
          )}

          <Button
            variant="ghost"
            onClick={clearFilters}
          >
            Clear
          </Button>

        </div>
      )}

      {/* ========================================
          ERROR
      ======================================== */}
      {error && (
        <ErrorBox message={error} />
      )}

      {/* ========================================
          LOADING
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
            lg:grid-cols-3
          ">

            <SummaryCard
              label="Total transactions"
              value={data.total}
            />

            <SummaryCard
              label="Transactions shown"
              value={data.items.length}
            />

            <SummaryCard
              label="Current page"
              value={`${data.page} / ${Math.max(
                data.total_pages,
                1,
              )}`}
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
                No transactions found
              </div>

              <div className="
                mt-1
                text-xs
                text-zinc-600
              ">
                Try changing your search or
                transaction filters.
              </div>

            </div>
          ) : (
            /* ==================================
               TRANSACTION TABLE
            ================================== */
            <Table
              headers={[
                'Reference',
                'User',
                'Type',
                'Direction',
                'Amount',
                'Status',
                'Provider',
                'Date',
              ]}
            >
              {data.items.map((transaction) => {

                const userName = [
                  transaction.user_first_name,
                  transaction.user_last_name,
                ]
                  .filter(Boolean)
                  .join(' ');

                const statusValue =
                  transaction.status?.toLowerCase();

                const statusTone =
                  [
                    'successful',
                    'success',
                    'completed',
                  ].includes(statusValue)
                    ? 'green'
                    : statusValue === 'failed'
                      ? 'red'
                      : 'gold';

                const isCredit =
                  transaction.direction?.toLowerCase() ===
                  'credit';

                return (
                  <tr
                    key={transaction.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* REFERENCE */}
                    <Cell>
                      <Button
                        href={`/transactions/${transaction.id}`}
                        variant="ghost"
                      >
                        <span className="font-mono text-xs">
                          {transaction.reference}
                        </span>
                      </Button>
                    </Cell>

                    {/* USER */}
                    <Cell>
                      <div className="
                        font-medium
                        text-white
                      ">
                        {userName ||
                          'Unnamed'}
                      </div>

                      <div className="
                        mt-0.5
                        max-w-[220px]
                        truncate
                        text-xs
                        text-zinc-600
                      ">
                        {transaction.user_email}
                      </div>
                    </Cell>

                    {/* TYPE */}
                    <Cell>
                      {transaction.transaction_type}
                    </Cell>

                    {/* DIRECTION */}
                    <Cell>
                      <Badge
                        tone={
                          isCredit
                            ? 'green'
                            : 'default'
                        }
                      >
                        {transaction.direction}
                      </Badge>
                    </Cell>

                    {/* AMOUNT */}
                    <Cell className="font-semibold">
                      <span
                        className={
                          isCredit
                            ? 'text-emerald-300'
                            : 'text-white'
                        }
                      >
                        {isCredit
                          ? '+'
                          : '-'}
                        {transaction.currency ||
                          'NGN'}{' '}
                        {Number(
                          transaction.amount,
                        ).toLocaleString(
                          undefined,
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          },
                        )}
                      </span>
                    </Cell>

                    {/* STATUS */}
                    <Cell>
                      <Badge tone={statusTone}>
                        {transaction.status}
                      </Badge>
                    </Cell>

                    {/* PROVIDER */}
                    <Cell>
                      {transaction.provider ||
                        '—'}
                    </Cell>

                    {/* DATE */}
                    <Cell>
                      {formatDate(
                        transaction.created_at,
                      )}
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