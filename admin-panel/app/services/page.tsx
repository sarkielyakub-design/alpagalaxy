import Link from 'next/link';
import {
  ArrowRight,
  Bitcoin,
  Cable,
  CheckCircle2,
  Database,
  Globe2,
  Landmark,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WalletCards,
  Zap,
} from 'lucide-react';

import {
  FeatureCard,
  PublicShell,
  SectionTitle,
} from '@/components/public-site';

const services = [
  {
    icon: WalletCards,
    title: 'Digital Wallet',
    description:
      'Manage your digital wallet, view your balance, monitor account activity and access your virtual account information from one secure platform.',
    tag: 'Core Platform',
  },
  {
    icon: Bitcoin,
    title: 'Crypto Exchange',
    description:
      'Access supported cryptocurrency exchange services through the ChangeNOW integration and track your exchange activity.',
    tag: 'Crypto',
  },
  {
    icon: Database,
    title: 'Mobile Data',
    description:
      'Explore available mobile data plans through the Bigisub integration and choose a suitable plan for your connectivity needs.',
    tag: 'Connectivity',
  },
  {
    icon: Smartphone,
    title: 'Airtime',
    description:
      'Purchase mobile airtime through supported services and keep your communication connected whenever you need it.',
    tag: 'Utilities',
  },
  {
    icon: Cable,
    title: 'Cable TV',
    description:
      'Access supported cable television services and manage your subscriptions conveniently from your digital platform.',
    tag: 'Entertainment',
  },
  {
    icon: Zap,
    title: 'Electricity',
    description:
      'Access supported electricity bill payment services through the platform for a convenient digital payment experience.',
    tag: 'Utilities',
  },
];

export default function ServicesPage() {
  return (
    <PublicShell>
      <main className="relative overflow-hidden">
        {/* =========================================================
            BACKGROUND ATMOSPHERE
        ========================================================= */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-[5%] top-20 h-80 w-80 rounded-full bg-gold/10 blur-[130px] animate-pulse" />

          <div className="absolute right-[0%] top-[25%] h-96 w-96 rounded-full bg-amber-500/5 blur-[150px]" />

          <div className="absolute bottom-[10%] left-[35%] h-72 w-72 rounded-full bg-gold/5 blur-[120px]" />

          <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(212,175,55,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.8)_1px,transparent_1px)] [background-size:60px_60px]" />
        </div>

        {/* =========================================================
            HERO
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-20 lg:px-8 lg:pt-28">
          <div className="mx-auto max-w-4xl text-center">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <Sparkles size={14} />
              Galaxy Alpa Services
            </div>

            <h1 className="reveal-delay-1 mt-7 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-7xl">
              One platform.
              <span className="text-gradient-gold">
                {' '}
                Multiple possibilities.
              </span>
            </h1>

            <p className="reveal-delay-2 mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
              Galaxy Alpa brings digital financial services, connectivity,
              utilities and modern technology together in one growing
              digital ecosystem.
            </p>

            <div className="reveal-delay-3 mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/account/register"
                className="shine inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-black shadow-[0_0_35px_rgba(212,175,55,0.15)]"
              >
                Get started
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-white transition hover:border-gold/30 hover:bg-gold/[0.04] hover:text-gold"
              >
                Contact us
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================
            SERVICE STATS
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-8 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="reveal rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07] text-gold">
                <Globe2 size={21} />
              </div>

              <p className="mt-4 text-2xl font-black text-white">
                Digital
              </p>

              <p className="mt-1 text-sm text-zinc-500">
                Connected services
              </p>
            </div>

            <div className="reveal-delay-1 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07] text-gold">
                <ShieldCheck size={21} />
              </div>

              <p className="mt-4 text-2xl font-black text-white">
                Secure
              </p>

              <p className="mt-1 text-sm text-zinc-500">
                Built with security in mind
              </p>
            </div>

            <div className="reveal-delay-2 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07] text-gold">
                <Zap size={21} />
              </div>

              <p className="mt-4 text-2xl font-black text-white">
                Simple
              </p>

              <p className="mt-1 text-sm text-zinc-500">
                Designed for everyday use
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================
            SERVICES
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <SectionTitle
            eyebrow="What we offer"
            title="Services designed around your digital life."
            description="Explore the services currently represented across the Galaxy Alpa customer platform."
          />

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <div
                  key={service.title}
                  className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-gold/30 hover:bg-gold/[0.04] hover:shadow-[0_25px_80px_rgba(212,175,55,0.08)] reveal-delay-${Math.min(
                    (index % 3) + 1,
                    3
                  )}`}
                >
                  {/* glow */}
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gold/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" />

                  {/* animated top line */}
                  <div className="absolute left-0 top-0 h-px w-0 bg-gradient-to-r from-transparent via-gold to-transparent transition-all duration-700 group-hover:w-full" />

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/20 bg-gold/[0.07] text-gold transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-gold group-hover:text-black">
                        <Icon size={24} />
                      </div>

                      <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500 transition-colors group-hover:border-gold/20 group-hover:text-gold">
                        {service.tag}
                      </span>
                    </div>

                    <h3 className="mt-7 text-xl font-bold text-white">
                      {service.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-zinc-500 transition-colors group-hover:text-zinc-400">
                      {service.description}
                    </p>

                    <div className="mt-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-gold opacity-70 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                      Explore service
                      <ArrowRight size={14} />
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-transparent via-gold to-transparent transition-all duration-700 group-hover:w-full" />
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================
            PLATFORM EXPERIENCE
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-16">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Wallet */}
            <div className="group relative overflow-hidden rounded-3xl border border-gold/15 bg-gradient-to-br from-gold/[0.09] via-white/[0.03] to-transparent p-8">
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-[90px]" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold text-black">
                  <WalletCards size={21} />
                </div>

                <h2 className="mt-6 text-2xl font-black text-white">
                  Your digital wallet, your control.
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-400">
                  Keep track of your wallet information, account status,
                  virtual account details and transaction activity from one
                  convenient customer experience.
                </p>

                <div className="mt-7 space-y-3">
                  {[
                    'Wallet balance',
                    'Virtual account information',
                    'Transaction activity',
                    'Customer account management',
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 text-sm text-zinc-300"
                    >
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-gold"
                      />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Utilities */}
            <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-gold/10 blur-[90px]" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07] text-gold">
                  <Landmark size={21} />
                </div>

                <h2 className="mt-6 text-2xl font-black text-white">
                  Everyday digital services.
                </h2>

                <p className="mt-4 max-w-lg text-sm leading-7 text-zinc-400">
                  Galaxy Alpa is designed to bring useful digital services
                  together, making everyday transactions and digital
                  activities easier to access.
                </p>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  {[
                    ['Airtime', Phone],
                    ['Data', Database],
                    ['Cable TV', Cable],
                    ['Electricity', Zap],
                  ].map(([name, Icon]) => {
                    const ServiceIcon = Icon as typeof Phone;

                    return (
                      <div
                        key={name as string}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-zinc-300 transition hover:border-gold/20 hover:text-gold"
                      >
                        <ServiceIcon
                          size={16}
                          className="text-gold"
                        />
                        {name as string}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            TECHNICAL AVAILABILITY
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-500/20 bg-amber-500/[0.05] text-amber-400">
                <Database size={18} />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Current service availability
                </h3>

                <p className="mt-2 text-sm leading-7 text-zinc-500">
                  The current backend exposes Bigisub airtime and
                  electricity purchase services. Bigisub data-plan
                  listing is also available. A customer-facing data
                  purchase endpoint is not currently exposed by the
                  supplied API.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            CTA
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 pb-24 pt-12 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-r from-gold/[0.12] via-white/[0.03] to-transparent p-8 sm:p-10 lg:p-14">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/10 blur-[100px]" />

            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Join Galaxy Alpa
                </p>

                <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
                  Your digital journey starts here.
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
                  Create your customer account and experience the services
                  currently available on the Galaxy Alpa platform.
                </p>
              </div>

              <Link
                href="/account/register"
                className="shine inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-bold text-black shadow-[0_0_35px_rgba(212,175,55,0.15)]"
              >
                Create account
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}