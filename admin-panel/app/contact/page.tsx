import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Sparkles,
} from 'lucide-react';

import { PublicShell, SectionTitle } from '@/components/public-site';

const contactInfo = [
  {
    icon: Mail,
    label: 'Email',
    value: 'galaxyalpa001@gmail.com',
    href: 'mailto:galaxyalpa001@gmail.com',
    description: 'For general enquiries and support',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+234 706 773 9291',
    href: 'tel:+2347067739291',
    description: 'Speak directly with our team',
  },
  {
    icon: Globe2,
    label: 'Country',
    value: 'Nigeria',
    description: 'Serving customers across Nigeria',
  },
  {
    icon: MapPin,
    label: 'Location',
    value: 'Zaria, Kaduna State',
    description: 'Galaxy Alpa Limited',
  },
];

export default function ContactPage() {
  return (
    <PublicShell>
      <main className="relative overflow-hidden">
        {/* =========================================================
            BACKGROUND ATMOSPHERE
        ========================================================= */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-[8%] top-20 h-72 w-72 rounded-full bg-gold/10 blur-[120px] animate-pulse" />
          <div className="absolute right-[5%] top-[35%] h-96 w-96 rounded-full bg-amber-500/5 blur-[140px]" />
          <div className="absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/5 blur-[120px]" />

          <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(212,175,55,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.8)_1px,transparent_1px)] [background-size:60px_60px]" />
        </div>

        {/* =========================================================
            HERO
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 pb-14 pt-20 lg:px-8 lg:pt-28">
          <div className="mx-auto max-w-4xl text-center">
            <div className="reveal inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <Sparkles size={14} />
              Contact Galaxy Alpa
            </div>

            <h1 className="reveal-delay-1 mt-7 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-7xl">
              Let&apos;s build the
              <span className="text-gradient-gold"> future together.</span>
            </h1>

            <p className="reveal-delay-2 mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
              Whether you need support, want to learn more about our
              technology, or want to connect with Galaxy Alpa Limited,
              our team is ready to hear from you.
            </p>

            <div className="reveal-delay-3 mt-8 flex flex-wrap justify-center gap-3">
              <a
                href="mailto:galaxyalpa001@gmail.com"
                className="shine hover-lift inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-black shadow-[0_0_30px_rgba(212,175,55,0.15)]"
              >
                <Mail size={17} />
                Email us
              </a>

              <a
                href="tel:+2347067739291"
                className="hover-lift inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white hover:border-gold/30 hover:bg-gold/[0.05]"
              >
                <Phone size={17} className="text-gold" />
                Call us
              </a>
            </div>
          </div>
        </section>

        {/* =========================================================
            CONTACT CARDS
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className={`group reveal-delay-${Math.min(
                    index + 1,
                    3
                  )} relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-500 hover:-translate-y-2 hover:border-gold/30 hover:bg-gold/[0.04] hover:shadow-[0_20px_70px_rgba(212,175,55,0.08)]`}
                >
                  {/* animated glow */}
                  <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/20 bg-gold/[0.07] text-gold transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3">
                      <Icon size={21} />
                    </div>

                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                      {item.label}
                    </p>

                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-2 block break-words text-base font-bold text-white transition-colors hover:text-gold"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-2 text-base font-bold text-white">
                        {item.value}
                      </p>
                    )}

                    <p className="mt-2 text-sm leading-6 text-zinc-500">
                      {item.description}
                    </p>
                  </div>

                  <div className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-transparent via-gold to-transparent transition-all duration-500 group-hover:w-full" />
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================
            MAIN CONTACT + MAP
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Contact information */}
            <div className="reveal">
              <SectionTitle
                eyebrow="Galaxy Alpa Limited"
                title="Find us in Zaria"
                description="Our location is in Zaria, Kaduna State, Nigeria. Connect with our team using the contact details below."
              />

              <div className="mt-8 overflow-hidden rounded-3xl border border-gold/15 bg-gradient-to-br from-gold/[0.08] via-white/[0.025] to-transparent p-7 shadow-[0_20px_80px_rgba(212,175,55,0.06)]">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold text-black shadow-[0_0_25px_rgba(212,175,55,0.18)]">
                    <Navigation size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                      Office location
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-white">
                      Zaria, Kaduna State
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-zinc-400">
                      Nigeria
                    </p>
                  </div>
                </div>

                <div className="my-7 h-px bg-white/10" />

                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <CheckCircle2 size={17} className="text-gold" />
                    Technology
                  </div>

                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <CheckCircle2 size={17} className="text-gold" />
                    Innovation
                  </div>

                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <CheckCircle2 size={17} className="text-gold" />
                    Agriculture
                  </div>

                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <CheckCircle2 size={17} className="text-gold" />
                    Global Trade
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    href="mailto:galaxyalpa001@gmail.com"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-white transition hover:border-gold/30 hover:text-gold"
                  >
                    <Mail size={16} />
                    Send email
                  </a>

                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Zaria%2C%20Kaduna%20State%2C%20Nigeria"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shine inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-black"
                  >
                    <MapPin size={16} />
                    Open in Maps
                  </a>
                </div>
              </div>
            </div>

            {/* =====================================================
                MAP
            ===================================================== */}
            <div className="reveal-delay-2">
              <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-2 shadow-[0_25px_100px_rgba(0,0,0,0.35)]">
                {/* gold animated border */}
                <div className="pointer-events-none absolute inset-0 rounded-3xl border border-gold/0 transition duration-700 group-hover:border-gold/20" />

                <div className="relative h-[420px] overflow-hidden rounded-2xl bg-zinc-900">
                  <iframe
                    title="Galaxy Alpa Limited - Zaria, Kaduna State"
                    src="https://www.google.com/maps?q=Zaria%2C%20Kaduna%20State%2C%20Nigeria&output=embed"
                    width="100%"
                    height="100%"
                    style={{
                      border: 0,
                      filter: 'grayscale(0.8) contrast(1.05)',
                    }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />

                  {/* map overlay branding */}
                  <div className="pointer-events-none absolute left-5 top-5">
                    <div className="rounded-2xl border border-gold/20 bg-black/80 px-4 py-3 shadow-2xl backdrop-blur-xl">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-xs font-black text-black">
                          GA
                        </div>

                        <div>
                          <p className="text-sm font-bold text-white">
                            Galaxy Alpa Limited
                          </p>
                          <p className="text-xs text-zinc-400">
                            Zaria, Kaduna State
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* animated map pulse */}
                  <div className="pointer-events-none absolute bottom-5 right-5">
                    <div className="relative flex h-12 w-12 items-center justify-center">
                      <span className="absolute inset-0 animate-ping rounded-full bg-gold/20" />
                      <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-black/80 text-gold backdrop-blur">
                        <MapPin size={17} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-zinc-600">
                Zaria, Kaduna State, Nigeria
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================
            CONTACT CTA
        ========================================================= */}
        <section className="relative mx-auto max-w-7xl px-5 pb-24 pt-8 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-r from-gold/[0.12] via-white/[0.03] to-transparent p-8 sm:p-10 lg:p-12">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-[90px]" />
            <div className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-amber-500/10 blur-[90px]" />

            <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Ready to connect?
                </p>

                <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">
                  Let&apos;s create something extraordinary.
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-zinc-400">
                  Reach out to Galaxy Alpa Limited for enquiries,
                  partnerships, support, and opportunities.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href="mailto:galaxyalpa001@gmail.com"
                  className="shine inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-black"
                >
                  <Mail size={17} />
                  Contact us
                  <ArrowRight size={16} />
                </a>

                <Link
                  href="/account/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-5 py-3 text-sm font-semibold text-white hover:border-gold/30 hover:text-gold"
                >
                  <MessageCircle size={17} />
                  Customer account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}