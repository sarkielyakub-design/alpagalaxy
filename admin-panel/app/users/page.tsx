'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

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
  Table,
} from '@/components/ui';

import type {
  Page,
  User,
} from '@/types/api';

export default function Users() {
  const [data, setData] =
    useState<Page<User> | null>(null);

  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [ngn, setNgn] = useState('');
  const [page, setPage] = useState(1);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  /*
   * ==========================================
   * LOAD USERS
   * ==========================================
   */
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result =
        await api<Page<User>>(
          `/admin/users${q({
            page,
            page_size: 20,
            search: appliedSearch,
            ngn_approved: ngn || undefined,
          })}`,
        );

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load users',
      );
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, ngn]);

  /*
   * IMPORTANT:
   *
   * Do NOT use:
   *
   * useEffect(load, [page]);
   *
   * because load() is async and returns
   * a Promise.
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
   * ENTER KEY SEARCH
   * ==========================================
   */
  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Users"
        subtitle="Manage registered application users"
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
            placeholder="Search name, phone or email"
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            onKeyDown={handleKeyDown}
          />

          <Button
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Search'}
          </Button>

        </div>
      </PageHeader>
      <label className="flex flex-wrap items-center gap-2 text-sm">
        NGN wallet eligibility
        <select className="rounded-lg border border-amber-500/30 bg-black p-2" value={ngn}
          onChange={(event) => { setPage(1); setNgn(event.target.value); }}>
          <option value="">All customers</option>
          <option value="true">Eligible</option>
          <option value="false">Restricted or review required</option>
        </select>
      </label>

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
              label="Total users"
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
                No users found
              </div>

              <div className="
                mt-1
                text-xs
                text-zinc-600
              ">
                Try a different name, phone number,
                or email.
              </div>
            </div>
          ) : (
            /* ==================================
               USERS TABLE
            ================================== */
            <Table
              headers={[
                'User',
                'Phone',
                'Status',
                'Verification',
                'Created',
                '',
              ]}
            >
              {data.items.map((user) => {

                const userName = [
                  user.first_name,
                  user.last_name,
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <tr
                    key={user.id}
                    className="
                      transition-colors
                      hover:bg-white/[0.02]
                    "
                  >

                    {/* USER */}
                    <Cell>
                      <Link
                        className="
                          font-semibold
                          text-white
                          transition
                          hover:text-gold2
                        "
                        href={`/users/${user.id}`}
                      >
                        {userName ||
                          'Unnamed'}
                      </Link>

                      <div className="
                        mt-0.5
                        text-xs
                        text-zinc-600
                      ">
                        {user.email ||
                          '—'}
                      </div>
                    </Cell>

                    {/* PHONE */}
                    <Cell>
                      {user.phone ||
                        '—'}
                    </Cell>

                    {/* STATUS */}
                    <Cell>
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
                    </Cell>

                    {/* VERIFICATION */}
                    <Cell>
                      <Badge
                        tone={
                          user.is_verified
                            ? 'green'
                            : 'default'
                        }
                      >
                        {user.is_verified
                          ? 'Verified'
                          : 'Unverified'}
                      </Badge>
                    </Cell>

                    {/* CREATED */}
                    <Cell>
                      {new Date(
                        user.created_at,
                      ).toLocaleString()}
                    </Cell>

                    {/* VIEW */}
                    <Cell>
                      <Button
                        href={`/users/${user.id}`}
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