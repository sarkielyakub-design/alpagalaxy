'use client';

import { ReactNode } from 'react';

import {
  Badge,
  Card,
  PageHeader,
} from '@/components/ui';

export default function Settings() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:8000/api/v1';

  const isDevelopment =
    apiUrl.includes('localhost') ||
    apiUrl.includes('127.0.0.1');

  return (
    <div className="space-y-6">

      <PageHeader
        title="Settings"
        subtitle="Administration configuration and system information"
      />

      {/* System status */}
      <div className="
        grid
        gap-4
        sm:grid-cols-2
        lg:grid-cols-4
      ">

        <StatusCard
          title="Admin API"
          value="Connected"
          tone="green"
        />

        <StatusCard
          title="Authentication"
          value="JWT"
          tone="blue"
        />

        <StatusCard
          title="Environment"
          value={
            isDevelopment
              ? 'Development'
              : 'Production'
          }
          tone={
            isDevelopment
              ? 'gold'
              : 'green'
          }
        />

        <StatusCard
          title="API Base"
          value={apiUrl}
          tone="default"
        />

      </div>

      {/* Backend capabilities */}
      <Card>

        <div className="
          flex
          flex-col
          gap-3
          sm:flex-row
          sm:items-center
          sm:justify-between
        ">

          <div>
            <h2 className="
              font-semibold
              text-white
            ">
              Backend capabilities
            </h2>

            <p className="
              mt-1
              text-sm
              text-zinc-500
            ">
              Features currently exposed by the
              FastAPI admin API.
            </p>
          </div>

          <Badge tone="green">
            API Available
          </Badge>

        </div>

        <div className="
          mt-6
          grid
          gap-3
          sm:grid-cols-2
          lg:grid-cols-3
        ">

          <Capability
            title="Admin authentication"
            description="Admin login and authenticated API access."
          />

          <Capability
            title="Dashboard"
            description="Operational statistics and system overview."
          />

          <Capability
            title="Users"
            description="View and manage registered application users."
          />

          <Capability
            title="Wallets"
            description="View wallets, balances and wallet status."
          />

          <Capability
            title="Transactions"
            description="Central wallet ledger and transaction details."
          />

          <Capability
            title="Monnify"
            description="Monnify account information and management."
          />

          <Capability
            title="ChangeNOW"
            description="Crypto exchange records and status management."
          />

          <Capability
            title="Bigisub"
            description="Provider wallet and operational information."
          />

          <Capability
            title="Audit logs"
            description="Review privileged administrative activity."
          />

        </div>

      </Card>

      {/* Configuration and security */}
      <div className="
        grid
        gap-6
        lg:grid-cols-2
      ">

        <Card>

          <h2 className="
            font-semibold
            text-white
          ">
            Configuration controls
          </h2>

          <p className="
            mt-2
            text-sm
            leading-6
            text-zinc-500
          ">
            The supplied FastAPI backend does not
            currently expose administrator CRUD
            endpoints for these configuration areas.
          </p>

          <div className="
            mt-5
            space-y-3
          ">

            <Unavailable
              title="Administrators"
              description="No admin management CRUD endpoint exposed."
            />

            <Unavailable
              title="Fees"
              description="No fee configuration endpoint exposed."
            />

            <Unavailable
              title="Application settings"
              description="No application settings CRUD endpoint exposed."
            />

            <Unavailable
              title="Notification templates"
              description="No notification template endpoint exposed."
            />

          </div>

        </Card>

        <Card>

          <h2 className="
            font-semibold
            text-white
          ">
            Production security
          </h2>

          <p className="
            mt-2
            text-sm
            leading-6
            text-zinc-500
          ">
            Recommended security considerations for
            deploying the administration console.
          </p>

          <div className="
            mt-5
            space-y-3
          ">

            <SecurityItem>
              Use HTTPS in production.
            </SecurityItem>

            <SecurityItem>
              Keep provider secrets on the FastAPI server.
            </SecurityItem>

            <SecurityItem>
              Do not expose API keys or provider credentials
              in the Next.js frontend.
            </SecurityItem>

            <SecurityItem>
              Prefer an httpOnly secure cookie/session strategy
              before production.
            </SecurityItem>

            <SecurityItem>
              Keep wallet balance changes inside backend
              ledger services.
            </SecurityItem>

            <SecurityItem>
              Audit every privileged wallet or financial
              adjustment.
            </SecurityItem>

          </div>

        </Card>

      </div>

      {/* Admin session */}
      <Card>

        <h2 className="
          font-semibold
          text-white
        ">
          Admin session
        </h2>

        <div className="
          mt-5
          grid
          gap-4
          sm:grid-cols-2
          lg:grid-cols-3
        ">

          <InfoItem
            label="Authentication"
            value="Bearer token"
          />

          <InfoItem
            label="Storage"
            value="Browser localStorage"
          />

          <InfoItem
            label="Token key"
            value="admin_token"
            mono
          />

        </div>

        <div className="
          mt-5
          rounded-xl
          border
          border-amber-900/50
          bg-amber-950/20
          p-4
        ">

          <div className="
            text-sm
            font-semibold
            text-amber-300
          ">
            Production consideration
          </div>

          <p className="
            mt-1
            text-xs
            leading-5
            text-amber-200/70
          ">
            The current frontend stores the admin
            access token in localStorage. Before
            production, consider moving authentication
            to a secure httpOnly cookie/session
            architecture supported by the backend.
          </p>

        </div>

      </Card>

      {/* System information */}
      <Card>

        <h2 className="
          font-semibold
          text-white
        ">
          System information
        </h2>

        <div className="
          mt-5
          grid
          gap-3
          sm:grid-cols-2
        ">

          <InfoItem
            label="Frontend"
            value="Next.js"
          />

          <InfoItem
            label="UI"
            value="React + Tailwind CSS"
          />

          <InfoItem
            label="Backend"
            value="FastAPI"
          />

          <InfoItem
            label="API"
            value={apiUrl}
            mono
          />

        </div>

      </Card>

    </div>
  );
}

/* ==========================================
   STATUS CARD
========================================== */

function StatusCard({
  title,
  value,
  tone = 'default',
}: {
  title: string;
  value: string;
  tone?: 'default' | 'green' | 'gold' | 'blue';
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
        {title}
      </div>

      <div className="mt-3">
        <Badge tone={tone}>
          {value}
        </Badge>
      </div>

    </div>
  );
}

/* ==========================================
   CAPABILITY
========================================== */

function Capability({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div
      className="
        rounded-xl
        border
        border-line
        bg-black/20
        p-4
      "
    >
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />

        <span className="text-sm font-semibold text-white">{title}</span>
      </div>

      <p className="mt-2 text-xs leading-5 text-zinc-500">{description}</p>
    </div>
  );
}

/* ==========================================
   UNAVAILABLE SETTING
========================================== */

function Unavailable({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="
      flex
      items-center
      justify-between
      gap-4
      rounded-xl
      border
      border-line
      bg-black/20
      p-4
    ">

      <div>
        <div className="
          text-sm
          font-medium
          text-zinc-300
        ">
          {title}
        </div>

        <div className="
          mt-1
          text-xs
          text-zinc-600
        ">
          {description}
        </div>
      </div>

      <Badge>
        API unavailable
      </Badge>

    </div>
  );
}

/* ==========================================
   SECURITY ITEM
========================================== */

function SecurityItem({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className="
        flex
        gap-3
        rounded-xl
        border
        border-line
        bg-black/20
        p-3
      "
    >
      <span
        className="
          mt-1
          h-2
          w-2
          shrink-0
          rounded-full
          bg-gold
        "
      />

      <span
        className="
          text-sm
          leading-5
          text-zinc-400
        "
      >
        {children}
      </span>
    </div>
  );
}

/* ==========================================
   INFO ITEM
========================================== */

function InfoItem({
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
      rounded-xl
      border
      border-line
      bg-black/20
      p-4
    ">

      <div className="
        text-xs
        uppercase
        tracking-wide
        text-zinc-600
      ">
        {label}
      </div>

      <div
        className={`
          mt-2
          break-all
          text-sm
          text-zinc-300
          ${mono ? 'font-mono text-xs' : ''}
        `}
      >
        {value}
      </div>

    </div>
  );
}