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

type AuditLog = {
  id: string;

  admin_id: string;
  admin_email: string | null;
  admin_first_name?: string | null;
  admin_last_name?: string | null;

  action: string;
  resource_type: string;
  resource_id: string | null;

  description: string | null;

  ip_address: string | null;
  user_agent?: string | null;

  extra_data: Record<string, unknown> | null;

  created_at: string;
};

export default function AuditDetail() {
  const { id } =
    useParams<{ id: string }>();

  const router = useRouter();

  const [audit, setAudit] =
    useState<AuditLog | null>(null);

  const [error, setError] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  /*
   * ==========================================
   * LOAD AUDIT EVENT
   * ==========================================
   */
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError('');

        const result =
          await api<AuditLog>(
            `/admin/audit/logs/${id}`,
          );

        if (!cancelled) {
          setAudit(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load audit event',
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
   * NOT FOUND
   * ==========================================
   */
  if (!audit) {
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
          Audit event not found.
        </div>

      </div>
    );
  }

  const adminName = [
    audit.admin_first_name,
    audit.admin_last_name,
  ]
    .filter(Boolean)
    .join(' ');

  const metadata =
    audit.extra_data || {};

  return (
    <div className="space-y-6">

      {/* ========================================
          HEADER
      ======================================== */}
      <PageHeader
        title="Audit event"
        subtitle={audit.action}
      >
        <Button
          variant="ghost"
          onClick={() => router.back()}
        >
          ← Back
        </Button>
      </PageHeader>

      {/* ========================================
          EVENT SUMMARY
      ======================================== */}
      <div className="
        flex
        flex-col
        gap-3
        rounded-2xl
        border
        border-line
        bg-panel
        p-5
        sm:flex-row
        sm:items-center
        sm:justify-between
      ">

        <div>

          <div className="
            text-xs
            uppercase
            tracking-wide
            text-zinc-600
          ">
            Action
          </div>

          <div className="
            mt-1
            text-lg
            font-bold
            text-white
          ">
            {audit.action}
          </div>

        </div>

        <div className="flex flex-wrap gap-2">

          <Badge tone="gold">
            {audit.resource_type}
          </Badge>

          {audit.resource_id && (
            <Badge tone="blue">
              Resource: {audit.resource_id}
            </Badge>
          )}

        </div>

      </div>

      {/* ========================================
          MAIN DETAILS
      ======================================== */}
      <div className="
        grid
        gap-6
        lg:grid-cols-2
      ">

        {/* ======================================
            EVENT INFORMATION
        ====================================== */}
        <Card>

          <h2 className="
            font-semibold
            text-white
          ">
            Event information
          </h2>

          <div className="
            mt-5
            space-y-3
            text-sm
          ">

            <Info
              label="Admin"
              value={
                adminName
                  ? `${adminName} (${audit.admin_email || '—'})`
                  : audit.admin_email || '—'
              }
            />

            <Info
              label="Admin ID"
              value={audit.admin_id}
              mono
            />

            <Info
              label="Action"
              value={audit.action}
            />

            <Info
              label="Resource"
              value={audit.resource_type}
            />

            <Info
              label="Resource ID"
              value={
                audit.resource_id || '—'
              }
              mono
            />

            <Info
              label="Created"
              value={formatDate(
                audit.created_at,
              )}
            />

          </div>

        </Card>

        {/* ======================================
            REQUEST INFORMATION
        ====================================== */}
        <Card>

          <h2 className="
            font-semibold
            text-white
          ">
            Request information
          </h2>

          <div className="
            mt-5
            space-y-3
            text-sm
          ">

            <Info
              label="IP address"
              value={
                audit.ip_address || '—'
              }
              mono
            />

            <Info
              label="User agent"
              value={
                audit.user_agent || '—'
              }
            />

            <Info
              label="Timestamp"
              value={formatDate(
                audit.created_at,
              )}
            />

          </div>

        </Card>

      </div>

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
          {audit.description ||
            'No description provided.'}
        </div>

      </Card>

      {/* ========================================
          METADATA
      ======================================== */}
      <Card>

        <div className="
          flex
          flex-col
          gap-2
          sm:flex-row
          sm:items-center
          sm:justify-between
        ">

          <div>
            <h2 className="
              font-semibold
              text-white
            ">
              Metadata
            </h2>

            <p className="
              mt-1
              text-xs
              text-zinc-600
            ">
              Additional information recorded
              with this audit event.
            </p>
          </div>

          <Badge>
            {Object.keys(metadata).length}{' '}
            {Object.keys(metadata).length === 1
              ? 'field'
              : 'fields'}
          </Badge>

        </div>

        {Object.keys(metadata).length === 0 ? (
          <div className="
            mt-5
            rounded-xl
            border
            border-dashed
            border-line
            p-8
            text-center
            text-sm
            text-zinc-600
          ">
            No additional metadata recorded.
          </div>
        ) : (
          <pre className="
            mt-5
            max-h-[500px]
            overflow-auto
            rounded-xl
            border
            border-line
            bg-black
            p-4
            text-xs
            leading-6
            text-zinc-300
          ">
            {JSON.stringify(
              metadata,
              null,
              2,
            )}
          </pre>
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
        sm:max-w-[68%]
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