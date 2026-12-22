import { ShieldCheck, LockKeyhole, Server } from 'lucide-react';
import { FeatureCard, PublicShell, SectionTitle } from '@/components/public-site';

export default function SecurityPage() {
  return (
    <PublicShell>
      <main className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <SectionTitle
          eyebrow="Security"
          title="Security is part of the platform design."
          description="The current Alpa Galaxy backend uses authenticated customer endpoints, password hashing and protected wallet/service operations."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <FeatureCard icon={<ShieldCheck size={21} />} title="Authenticated access" description="Customer wallet and service endpoints require an authenticated user." />
          <FeatureCard icon={<LockKeyhole size={21} />} title="Protected credentials" description="The backend handles password verification and token-based customer sessions." />
          <FeatureCard icon={<Server size={21} />} title="Backend services" description="Provider credentials and integrations remain behind the FastAPI backend." />
        </div>
      </main>
    </PublicShell>
  );
}
