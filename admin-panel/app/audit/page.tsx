'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api, q } from '@/lib/api';
import {
  Badge,
  Button,
  Card,
  Cell,
  Empty,
  ErrorBox,
  Field,
  Loading,
  PageHeader,
  Pagination,
  Select,
  Table,
} from '@/components/ui';
import type { Audit, Page } from '@/types/api';

const PAGE_SIZE = 30;

function actionTone(action: string): 'default' | 'green' | 'red' | 'gold' | 'blue' {
  const value = action.toLowerCase();
  if (value.includes('delete') || value.includes('reject') || value.includes('suspend')) return 'red';
  if (value.includes('create') || value.includes('credit') || value.includes('approve')) return 'green';
  if (value.includes('update') || value.includes('change') || value.includes('adjust')) return 'gold';
  if (value.includes('login') || value.includes('logout')) return 'blue';
  return 'default';
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

export default function Audit() {
  const [data, setData] = useState<Page<Audit> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [action, setAction] = useState('');
  const [resourceType, setResourceType] = useState('');
  const [appliedAction, setAppliedAction] = useState('');
  const [appliedResourceType, setAppliedResourceType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await api<Page<Audit>>(
        `/admin/audit/logs${q({
          page,
          page_size: PAGE_SIZE,
          search: appliedSearch,
          action: appliedAction,
          resource_type: appliedResourceType,
        })}`,
      );
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, appliedAction, appliedResourceType]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitSearch = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setPage(1);
    setAppliedSearch(search.trim());
    setAppliedAction(action.trim());
    setAppliedResourceType(resourceType.trim());
  };

  const clearFilters = () => {
    setSearch('');
    setAction('');
    setResourceType('');
    setPage(1);
    setAppliedSearch('');
    setAppliedAction('');
    setAppliedResourceType('');
  };

  const hasFilters = Boolean(appliedSearch || appliedAction || appliedResourceType);

  return (
    <>
      <PageHeader
        title="Audit logs"
        subtitle="Immutable record of sensitive administrative actions"
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="gold">{data?.total ?? 0} events</Badge>
          {hasFilters && <Badge tone="blue">Filters active</Badge>}
        </div>
      </PageHeader>

      <Card className="mb-6">
        <form onSubmit={submitSearch} className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto] xl:items-end">
          <Field
            label="Search"
            placeholder="Action, resource, ID, description or admin"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Field
            label="Action"
            placeholder="e.g. wallet_credit"
            value={action}
            onChange={(event) => setAction(event.target.value)}
          />
          <Field
            label="Resource type"
            placeholder="e.g. wallet"
            value={resourceType}
            onChange={(event) => setResourceType(event.target.value)}
          />
          <Button type="submit" disabled={loading}>
            Search
          </Button>
          <Button type="button" variant="ghost" disabled={!hasFilters && !search && !action && !resourceType} onClick={clearFilters}>
            Clear
          </Button>
        </form>
      </Card>

      {error && (
        <div className="mb-6">
          <ErrorBox message={error} />
          <div className="mt-3">
            <Button onClick={() => void load()}>Retry</Button>
          </div>
        </div>
      )}

      {loading && !data ? (
        <Loading />
      ) : data ? (
        <>
          {data.items.length === 0 ? (
            <Empty text={hasFilters ? 'No audit events match the selected filters.' : 'No audit events have been recorded yet.'} />
          ) : (
            <Table headers={['Admin', 'Action', 'Resource', 'Description', 'IP address', 'Date', '']}>
              {data.items.map((audit) => (
                <tr key={audit.id} className="transition hover:bg-white/[0.02]">
                  <Cell>
                    <div className="min-w-[150px]">
                      <div className="font-medium text-white">{audit.admin_email || 'Unknown admin'}</div>
                      {(audit.admin_first_name || audit.admin_last_name) && (
                        <div className="mt-0.5 text-xs text-zinc-500">
                          {[audit.admin_first_name, audit.admin_last_name].filter(Boolean).join(' ')}
                        </div>
                      )}
                    </div>
                  </Cell>
                  <Cell>
                    <Badge tone={actionTone(audit.action)}>{audit.action}</Badge>
                  </Cell>
                  <Cell>
                    <div className="min-w-[140px]">
                      <div className="text-zinc-200">{audit.resource_type || '—'}</div>
                      {audit.resource_id && (
                        <div className="mt-0.5 max-w-[180px] truncate font-mono text-xs text-zinc-500" title={audit.resource_id}>
                          {audit.resource_id}
                        </div>
                      )}
                    </div>
                  </Cell>
                  <Cell className="max-w-[320px]">
                    <span className="block max-w-[320px] truncate" title={audit.description || undefined}>
                      {audit.description || '—'}
                    </span>
                  </Cell>
                  <Cell>
                    <span className="font-mono text-xs">{audit.ip_address || '—'}</span>
                  </Cell>
                  <Cell>
                    <span className="whitespace-nowrap text-xs text-zinc-400">{formatDate(audit.created_at)}</span>
                  </Cell>
                  <Cell>
                    <Button href={`/audit/${audit.id}`} variant="ghost">
                      View
                    </Button>
                  </Cell>
                </tr>
              ))}
            </Table>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-zinc-500">
              Showing {data.items.length} of {data.total} event{data.total === 1 ? '' : 's'}
            </span>
            <Pagination page={data.page} totalPages={data.total_pages} onChange={setPage} />
          </div>
        </>
      ) : null}
    </>
  );
}
