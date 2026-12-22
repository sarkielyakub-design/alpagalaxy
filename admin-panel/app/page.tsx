import Link from "next/link";

import {
  ArrowLeftRight,
  Banknote,
  Bitcoin,
  CheckCircle2,
  ChevronRight,
  Database,
  Globe2,
  LockKeyhole,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserRound,
  WalletCards,
  Zap,
} from "lucide-react";

import {
  FeatureCard,
  PublicShell,
  SectionTitle,
} from "@/components/public-site";

export default function Home() {
  return (
    <PublicShell>
      <main className="overflow-hidden">

        {/* =========================================================
            HERO
        ========================================================== */}

        <section className="relative min-h-[760px] overflow-hidden border-b border-gold/10">

          {/* Gold atmosphere */}
          <div className="hero-gold-atmosphere" />

          <div className="gold-aurora" />

          {/* Gold particles */}
          <div
            className="gold-particle left-[10%] top-[20%]"
            style={{ animationDelay: "0s" }}
          />

          <div
            className="gold-particle left-[23%] top-[12%]"
            style={{ animationDelay: "1s" }}
          />

          <div
            className="gold-particle left-[42%] top-[28%]"
            style={{ animationDelay: "2s" }}
          />

          <div
            className="gold-particle right-[30%] top-[17%]"
            style={{ animationDelay: "1.5s" }}
          />

          <div
            className="gold-particle right-[14%] top-[35%]"
            style={{ animationDelay: "3s" }}
          />

          <div
            className="gold-particle right-[7%] top-[65%]"
            style={{ animationDelay: "4s" }}
          />

          {/* Gold orbit */}
          <div className="gold-orbit pointer-events-none left-1/2 top-[28%] h-[500px] w-[900px] -translate-x-1/2" />

          {/* Grid */}
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-40" />

          {/* Main glow */}
          <div className="animated-blob pointer-events-none absolute left-1/2 top-[-300px] h-[700px] w-[900px] -translate-x-1/2 rounded-full bg-gold/10 blur-[150px]" />

          {/* Right glow */}
          <div className="animated-blob pointer-events-none absolute right-[-180px] top-[180px] h-[450px] w-[450px] rounded-full bg-amber-500/5 blur-[130px]" />

          {/* Bottom glow */}
          <div className="float-slow pointer-events-none absolute bottom-[-150px] left-[-100px] h-[350px] w-[350px] rounded-full bg-gold/5 blur-[120px]" />

          {/* Decorative circle */}
          <div className="rotate-slow pointer-events-none absolute right-[8%] top-[15%] hidden h-32 w-32 rounded-full border border-gold/10 lg:block" />

          <div className="float pointer-events-none absolute left-[8%] top-[25%] hidden h-3 w-3 rounded-full bg-gold shadow-[0_0_25px_rgba(212,175,55,0.8)] lg:block" />

          <div className="float-slow pointer-events-none absolute right-[20%] top-[50%] hidden h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.8)] lg:block" />

          {/* Hero content */}
          <div className="relative mx-auto grid max-w-7xl gap-16 px-5 py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8 lg:py-28">

            {/* =====================================================
                LEFT
            ====================================================== */}

            <div className="relative z-10">

              <div className="reveal-delay-1 mb-6 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-gold2">

                <Sparkles
                  size={14}
                  className="animate-pulse"
                />

                The future of digital finance

              </div>

              <h1 className="reveal max-w-4xl text-5xl font-black leading-[0.98] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">

                Your money.

                <span className="text-gradient-gold block">
                  Your galaxy.
                </span>

              </h1>

              <p className="reveal-delay-1 mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
                A smarter financial platform for managing your wallet,
                transactions, digital services and more — all from one secure
                account.
              </p>

              {/* CTA */}
              <div className="reveal-delay-2 mt-9 flex flex-col gap-3 sm:flex-row">

                <Link
                  href="/account/register"
                  className="shine hover-lift group inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-7 py-4 text-sm font-bold text-black shadow-lg shadow-gold/10"
                >
                  Create free account

                  <ChevronRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/account/login"
                  className="hover-lift inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white"
                >
                  <UserRound size={17} />

                  Sign in
                </Link>

              </div>

              {/* Trust */}
              <div className="reveal-delay-3 mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-500">

                <TrustPoint text="Secure account" />

                <TrustPoint text="Digital wallet" />

                <TrustPoint text="Multiple services" />

              </div>

            </div>

            {/* =====================================================
                WALLET
            ====================================================== */}

            <div className="reveal-delay-2 relative mx-auto w-full max-w-[500px]">

              {/* Glow */}
              <div className="pulse-gold absolute inset-10 rounded-full bg-gold/10 blur-[90px]" />

              {/* Orbit */}
              <div className="rotate-slow pointer-events-none absolute -inset-8 rounded-[40px] border border-gold/5" />

              {/* Wallet */}
              <div className="float-card relative rounded-[32px] border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.02] p-3 shadow-2xl shadow-black/60">

                <div className="glass-gold rounded-[26px] bg-[#0c0c0c] p-6 sm:p-7">

                  <div className="flex items-center justify-between">

                    <div>

                      <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-600">
                        Alpa Galaxy
                      </div>

                      <div className="mt-1 text-sm font-semibold text-white">
                        Digital Wallet
                      </div>

                    </div>

                    <div className="pulse-gold flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">

                      <WalletCards
                        size={20}
                        className="text-gold"
                      />

                    </div>

                  </div>

                  <div className="mt-12">

                    <div className="text-xs text-zinc-600">
                      Available balance
                    </div>

                    <div className="counter mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">
                      ₦0.00
                    </div>

                    <div className="mt-2 text-xs text-zinc-600">
                      Nigerian Naira
                    </div>

                  </div>

                  {/* Status */}
                  <div className="shimmer mt-8 rounded-2xl border border-white/5 bg-white/[0.035] p-4">

                    <div className="flex items-center justify-between">

                      <span className="text-xs text-zinc-600">
                        Wallet status
                      </span>

                      <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">

                        <span className="relative flex h-2 w-2">

                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />

                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />

                        </span>

                        Active

                      </span>

                    </div>

                  </div>

                  {/* Wallet actions */}
                  <div className="mt-4 grid grid-cols-3 gap-3">

                    <WalletAction
                      icon={<Banknote size={18} />}
                      label="Fund"
                    />

                    <WalletAction
                      icon={<ArrowLeftRight size={18} />}
                      label="Transfer"
                    />

                    <WalletAction
                      icon={<Zap size={18} />}
                      label="Pay"
                    />

                  </div>

                </div>

              </div>

              {/* Security floating card */}
              <div className="float absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/10 bg-[#111]/95 p-4 shadow-xl backdrop-blur md:block">

                <div className="flex items-center gap-3">

                  <div className="pulse-gold flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10">

                    <ShieldCheck
                      size={20}
                      className="text-emerald-400"
                    />

                  </div>

                  <div>

                    <div className="text-xs font-semibold text-white">
                      Protected
                    </div>

                    <div className="text-[11px] text-zinc-600">
                      Secure account access
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* Explore */}
          <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-zinc-600 md:flex">

            <span className="text-[9px] uppercase tracking-[0.3em]">
              Explore
            </span>

            <div className="explore-line h-8 w-px bg-gradient-to-b from-gold to-transparent" />

          </div>

        </section>

        {/* =========================================================
            STATS
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10 bg-[#090909]">

          {/* Gold atmosphere */}
          <div className="pointer-events-none absolute left-1/2 top-[-180px] h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-gold/10 blur-[140px]" />

          <div className="pointer-events-none absolute left-[10%] top-1/2 h-[180px] w-[180px] -translate-y-1/2 rounded-full bg-amber-500/[0.04] blur-[90px]" />

          <div className="pointer-events-none absolute right-[8%] top-1/2 h-[220px] w-[220px] -translate-y-1/2 rounded-full bg-gold/[0.05] blur-[100px]" />

          {/* Moving light */}
          <div className="stats-light pointer-events-none absolute top-0 h-px w-[35%] bg-gradient-to-r from-transparent via-gold to-transparent opacity-70" />

          <div className="relative mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">

            <AnimatedStat
              value="24/7"
              label="Digital access"
              index={0}
            />

            <AnimatedStat
              value="1"
              label="Unified account"
              index={1}
            />

            <AnimatedStat
              value="100%"
              label="Digital experience"
              index={2}
            />

            <AnimatedStat
              value="∞"
              label="Built to grow"
              index={3}
            />

          </div>

        </section>

        {/* =========================================================
            SERVICES
        ========================================================== */}

        <section
          id="services"
          className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8"
        >

          <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/5 blur-[120px]" />

          <div className="relative">

            <SectionTitle
              eyebrow="One platform"
              title="Everything you need in one financial ecosystem."
              description="Access the services available through the Alpa Galaxy platform without jumping between disconnected systems."
            />

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <AnimatedFeature index={0}>
                <FeatureCard
                  icon={<WalletCards size={21} />}
                  title="Digital Wallet"
                  description="View your wallet balance, account information and financial activity from one secure dashboard."
                />
              </AnimatedFeature>

              <AnimatedFeature index={1}>
                <FeatureCard
                  icon={<ArrowLeftRight size={21} />}
                  title="Transactions"
                  description="Keep track of your wallet activity and transaction status with a clear digital history."
                />
              </AnimatedFeature>

              <AnimatedFeature index={2}>
                <FeatureCard
                  icon={<Bitcoin size={21} />}
                  title="Crypto Exchange"
                  description="Create and track supported cryptocurrency exchanges through the integrated ChangeNOW service."
                />
              </AnimatedFeature>

              <AnimatedFeature index={3}>
                <FeatureCard
                  icon={<Database size={21} />}
                  title="Data Services"
                  description="Access supported Bigisub data plans and digital services directly from your account."
                />
              </AnimatedFeature>

              <AnimatedFeature index={4}>
                <FeatureCard
                  icon={<Phone size={21} />}
                  title="Airtime"
                  description="Access supported airtime purchase services from your digital financial account."
                />
              </AnimatedFeature>

              <AnimatedFeature index={5}>
                <FeatureCard
                  icon={<Banknote size={21} />}
                  title="Electricity"
                  description="Access supported electricity payment services through the connected platform."
                />
              </AnimatedFeature>

              <AnimatedFeature index={6}>
                <FeatureCard
                  icon={<Zap size={21} />}
                  title="Digital Payments"
                  description="A growing ecosystem designed to make everyday digital transactions easier."
                />
              </AnimatedFeature>

              <AnimatedFeature index={7}>
                <FeatureCard
                  icon={<Globe2 size={21} />}
                  title="Global Access"
                  description="Built with a long-term vision for digital financial services and global connectivity."
                />
              </AnimatedFeature>

              <AnimatedFeature index={8}>
                <FeatureCard
                  icon={<ShieldCheck size={21} />}
                  title="Account Security"
                  description="Authenticated access, password recovery and transaction security support."
                />
              </AnimatedFeature>

            </div>

          </div>

        </section>

        {/* =========================================================
            WHY ALPA
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10 bg-white/[0.02]">

          <div className="animated-blob pointer-events-none absolute right-[-150px] top-[-100px] h-[500px] w-[500px] rounded-full bg-gold/5 blur-[130px]" />

          <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 lg:grid-cols-2 lg:items-center lg:px-8">

            <div className="slide-left">

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
                Why Alpa Galaxy
              </p>

              <h2 className="mt-4 max-w-xl text-4xl font-black tracking-tight text-white sm:text-5xl">
                Finance should feel simple.
              </h2>

              <p className="mt-6 max-w-xl leading-8 text-zinc-400">
                We are building a digital ecosystem where your financial
                services are easier to access, easier to understand and
                available from one place.
              </p>

              <div className="mt-9 space-y-5">

                <Benefit
                  title="One account"
                  text="Access your supported services through one customer account."
                />

                <Benefit
                  title="Designed for speed"
                  text="A clean digital experience designed around the things customers actually need."
                />

                <Benefit
                  title="Security first"
                  text="Authentication and account controls are built into the customer experience."
                />

                <Benefit
                  title="Built for the future"
                  text="The platform is designed to expand as new financial and digital services become available."
                />

              </div>

            </div>

            {/* Financial overview */}
            <div className="slide-right relative">

              <div className="float-card rounded-[30px] border border-white/10 bg-[#0b0b0b] p-6 shadow-2xl sm:p-8">

                <div className="flex items-center justify-between border-b border-white/10 pb-6">

                  <div>

                    <div className="text-xs uppercase tracking-[0.2em] text-zinc-600">
                      Financial overview
                    </div>

                    <div className="mt-2 text-xl font-bold text-white">
                      Your financial space
                    </div>

                  </div>

                  <div className="pulse-gold flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10">

                    <TrendingUp
                      className="text-gold"
                      size={24}
                    />

                  </div>

                </div>

                <div className="mt-8 grid grid-cols-2 gap-4">

                  <MiniCard
                    icon={<WalletCards size={19} />}
                    title="Wallet"
                    value="Active"
                  />

                  <MiniCard
                    icon={<LockKeyhole size={19} />}
                    title="Security"
                    value="Protected"
                  />

                  <MiniCard
                    icon={<ArrowLeftRight size={19} />}
                    title="Activity"
                    value="Tracked"
                  />

                  <MiniCard
                    icon={<Globe2 size={19} />}
                    title="Services"
                    value="Connected"
                  />

                </div>

                <div className="shimmer mt-5 rounded-2xl border border-gold/10 bg-gold/[0.04] p-5">

                  <div className="flex items-center gap-3">

                    <div className="pulse-gold flex h-11 w-11 items-center justify-center rounded-xl bg-gold/10">

                      <Sparkles
                        size={19}
                        className="text-gold"
                      />

                    </div>

                    <div>

                      <div className="text-sm font-semibold text-white">
                        One growing ecosystem
                      </div>

                      <div className="mt-1 text-xs text-zinc-600">
                        More services. One platform.
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            SECURITY
        ========================================================== */}

        <section className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="animated-blob pointer-events-none absolute left-[-200px] top-[100px] h-[400px] w-[400px] rounded-full bg-emerald-400/5 blur-[130px]" />

          <div className="relative overflow-hidden rounded-[32px] border border-emerald-400/10 bg-gradient-to-br from-emerald-400/[0.05] to-transparent p-8 sm:p-12">

            <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-center">

              <div className="slide-left">

                <div className="pulse-gold flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-400/10">

                  <ShieldCheck
                    size={28}
                    className="text-emerald-400"
                  />

                </div>

                <h2 className="mt-6 text-3xl font-black text-white sm:text-4xl">
                  Security is part of the experience.
                </h2>

                <p className="mt-5 leading-8 text-zinc-400">
                  Your financial account deserves strong protection. Alpa
                  Galaxy is designed around authenticated customer access and
                  account security.
                </p>

              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                <SecurityItem
                  title="Authenticated access"
                  text="Customer accounts use secure authenticated access."
                />

                <SecurityItem
                  title="Password recovery"
                  text="Recover your account when you need to reset your password."
                />

                <SecurityItem
                  title="Transaction controls"
                  text="Financial activity is connected to your authenticated account."
                />

                <SecurityItem
                  title="Protected sessions"
                  text="Customer access is separated from the administration system."
                />

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            HOW IT WORKS
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10 bg-white/[0.02]">

          <div className="hero-grid pointer-events-none absolute inset-0 opacity-20" />

          <div className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

            <SectionTitle
              eyebrow="Simple by design"
              title="Start your journey in three steps."
              description="Create your account, access your wallet and start using the services available to you."
            />

            <div className="mt-12 grid gap-5 md:grid-cols-3">

              <AnimatedStep
                number="01"
                icon={<UserRound size={22} />}
                title="Create your account"
                text="Register with the information required by the current Alpa Galaxy platform."
                delay="reveal-delay-1"
              />

              <AnimatedStep
                number="02"
                icon={<WalletCards size={22} />}
                title="Access your wallet"
                text="Sign in and view your wallet, account information and transaction activity."
                delay="reveal-delay-2"
              />

              <AnimatedStep
                number="03"
                icon={<Zap size={22} />}
                title="Use your services"
                text="Access supported wallet, crypto, airtime, data and other digital services."
                delay="reveal-delay-3"
              />

            </div>

          </div>

        </section>

        {/* =========================================================
            MOBILE APP
        ========================================================== */}

        <section className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="relative overflow-hidden rounded-[34px] border border-gold/20 bg-gradient-to-br from-gold/[0.10] via-white/[0.03] to-transparent p-8 sm:p-12 lg:p-16">

            <div className="animated-blob absolute right-[-100px] top-[-120px] h-[350px] w-[350px] rounded-full bg-gold/10 blur-[100px]" />

            <div className="relative grid gap-12 lg:grid-cols-[1fr_.8fr] lg:items-center">

              <div className="slide-left">

                <div className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-gold">

                  <Smartphone size={15} />

                  Take Alpa with you

                </div>

                <h2 className="mt-6 max-w-xl text-4xl font-black tracking-tight text-white sm:text-5xl">
                  Your financial galaxy, wherever you go.
                </h2>

                <p className="mt-5 max-w-xl leading-8 text-zinc-400">
                  Download the Alpa Galaxy mobile application and stay
                  connected to your financial services wherever you are.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                  <a
                    href="#"
                    className="shine hover-lift flex min-w-[190px] items-center gap-3 rounded-xl border border-white/10 bg-black px-5 py-3.5"
                  >

                    <AppleIcon />

                    <div>

                      <div className="text-[10px] text-zinc-500">
                        Download on the
                      </div>

                      <div className="text-lg font-semibold leading-5 text-white">
                        App Store
                      </div>

                    </div>

                  </a>

                  <a
                    href="#"
                    className="shine hover-lift flex min-w-[190px] items-center gap-3 rounded-xl border border-white/10 bg-black px-5 py-3.5"
                  >

                    <GooglePlayIcon />

                    <div>

                      <div className="text-[10px] text-zinc-500">
                        GET IT ON
                      </div>

                      <div className="text-lg font-semibold leading-5 text-white">
                        Google Play
                      </div>

                    </div>

                  </a>

                </div>

                <p className="mt-4 text-xs text-zinc-600">
                  Mobile applications coming soon.
                </p>

              </div>

              {/* Phone */}
              <div className="float-slow mx-auto w-full max-w-[270px]">

                <div className="relative rounded-[42px] border-[7px] border-zinc-800 bg-black p-2 shadow-2xl">

                  <div className="absolute left-1/2 top-1 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />

                  <div className="overflow-hidden rounded-[32px] bg-[#0d0d0d]">

                    <div className="px-5 pb-8 pt-10">

                      <div className="flex items-center justify-between">

                        <div>

                          <div className="text-[9px] uppercase tracking-[0.2em] text-zinc-600">
                            Alpa Galaxy
                          </div>

                          <div className="mt-1 text-sm font-bold text-white">
                            Good evening
                          </div>

                        </div>

                        <div className="pulse-gold flex h-8 w-8 items-center justify-center rounded-full bg-gold/10">

                          <WalletCards
                            size={15}
                            className="text-gold"
                          />

                        </div>

                      </div>

                      <div className="shimmer mt-8 rounded-2xl bg-gradient-to-br from-gold/20 to-gold/[0.03] p-5">

                        <div className="text-[9px] uppercase text-zinc-500">
                          Balance
                        </div>

                        <div className="mt-2 text-2xl font-black text-white">
                          ₦0.00
                        </div>

                      </div>

                      <div className="mt-4 grid grid-cols-3 gap-2">

                        <PhoneAction
                          icon={<Banknote size={15} />}
                          label="Fund"
                        />

                        <PhoneAction
                          icon={<ArrowLeftRight size={15} />}
                          label="Send"
                        />

                        <PhoneAction
                          icon={<Zap size={15} />}
                          label="Pay"
                        />

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            VISION
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10">

          <div className="animated-blob pointer-events-none absolute left-1/2 top-[-150px] h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-gold/5 blur-[130px]" />

          <div className="relative mx-auto max-w-7xl px-5 py-24 text-center lg:px-8">

            <div className="scale-in mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/20 bg-gold/5">

              <Globe2
                size={30}
                className="rotate-slow text-gold"
              />

            </div>

            <p className="reveal-delay-1 mt-7 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Our vision
            </p>

            <h2 className="reveal mx-auto mt-4 max-w-4xl text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Building a financial ecosystem without limits.
            </h2>

            <p className="reveal-delay-2 mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-400">
              Alpa Galaxy is built with a long-term vision: connecting
              technology, financial services and opportunities through one
              growing digital ecosystem.
            </p>

            <Link
              href="/about"
              className="reveal-delay-3 group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gold"
            >
              Learn more about us

              <ChevronRight
                size={17}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />

            </Link>

          </div>

        </section>

        {/* =========================================================
            FINAL CTA
        ========================================================== */}

        <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="animated-border relative overflow-hidden rounded-[34px] bg-gradient-to-r from-gold via-amber-400 to-gold2 px-7 py-16 text-center sm:px-12">

            <div className="shine pointer-events-none absolute inset-0" />

            <div className="animated-blob absolute -right-32 -top-32 h-80 w-80 rounded-full bg-white/20 blur-[90px]" />

            <div className="relative mx-auto max-w-3xl">

              <div className="reveal text-xs font-black uppercase tracking-[0.3em] text-black/60">
                Alpa Galaxy
              </div>

              <h2 className="reveal-delay-1 mt-4 text-4xl font-black tracking-tight text-black sm:text-5xl lg:text-6xl">
                Ready to enter your galaxy?
              </h2>

              <p className="reveal-delay-2 mx-auto mt-5 max-w-xl text-sm leading-7 text-black/65 sm:text-base">
                Create your account and start exploring the digital financial
                services available through Alpa Galaxy.
              </p>

              <div className="reveal-delay-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row">

                <Link
                  href="/account/register"
                  className="shine hover-lift inline-flex items-center justify-center gap-2 rounded-xl bg-black px-7 py-4 text-sm font-bold text-white"
                >
                  Create your account

                  <ChevronRight size={17} />

                </Link>

                <Link
                  href="/account/login"
                  className="hover-lift inline-flex items-center justify-center rounded-xl border border-black/20 bg-white/20 px-7 py-4 text-sm font-bold text-black"
                >
                  Sign in
                </Link>

              </div>

            </div>

          </div>

        </section>

      </main>
    </PublicShell>
  );
}

/* =========================================================
   TRUST POINT
========================================================= */

function TrustPoint({
  text,
}: {
  text: string;
}) {
  return (
    <span className="group flex items-center gap-2 transition hover:text-zinc-300">

      <CheckCircle2
        size={16}
        className="text-emerald-400 transition-transform duration-300 group-hover:scale-125"
      />

      {text}

    </span>
  );
}

/* =========================================================
   WALLET ACTION
========================================================= */

function WalletAction({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="hover-lift rounded-xl bg-white/[0.04] p-4 text-center">

      <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 text-gold transition-transform duration-300 hover:scale-110 hover:rotate-6">
        {icon}
      </div>

      <div className="mt-2 text-[11px] font-medium text-zinc-500">
        {label}
      </div>

    </div>
  );
}

/* =========================================================
   ANIMATED STAT
========================================================= */

function AnimatedStat({
  value,
  label,
  index,
}: {
  value: string;
  label: string;
  index: number;
}) {
  return (
    <div
      className={`
        stat-reveal
        stat-${index}
        group
        relative
        overflow-hidden
        px-5
        py-12
        text-center
        transition-all
        duration-500
        hover:bg-gold/[0.025]
      `}
    >

      {index > 0 && (
        <div className="absolute bottom-8 left-0 top-8 hidden w-px bg-gradient-to-b from-transparent via-white/10 to-transparent lg:block" />
      )}

      <div className="stat-line absolute left-1/2 top-0 h-px w-0 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold to-transparent transition-all duration-700 group-hover:w-3/4" />

      <div className="stat-number relative inline-block text-4xl font-black tracking-[-0.04em] text-white sm:text-5xl">

        <span className="absolute inset-0 -z-10 bg-gold/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

        <span>
          {value}
        </span>

      </div>

      <div className="mt-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-600 transition-colors duration-500 group-hover:text-gold/70 sm:text-xs">
        {label}
      </div>

      <div className="mx-auto mt-6 h-px w-8 overflow-hidden bg-white/5">

        <div className="stat-indicator h-full w-full -translate-x-full bg-gold transition-transform duration-700 group-hover:translate-x-0" />

      </div>

    </div>
  );
}

/* =========================================================
   ANIMATED FEATURE
========================================================= */

function AnimatedFeature({
  children,
  index,
}: {
  children: React.ReactNode;
  index: number;
}) {
  const delays = [
    "reveal-delay-1",
    "reveal-delay-2",
    "reveal-delay-3",
    "reveal-delay-1",
    "reveal-delay-2",
    "reveal-delay-3",
    "reveal-delay-1",
    "reveal-delay-2",
    "reveal-delay-3",
  ];

  return (
    <div className={`${delays[index]} hover-lift group`}>
      {children}
    </div>
  );
}

/* =========================================================
   BENEFIT
========================================================= */

function Benefit({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="group flex gap-4">

      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gold/10 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">

        <CheckCircle2
          size={17}
          className="text-gold"
        />

      </div>

      <div>

        <div className="font-semibold text-white">
          {title}
        </div>

        <div className="mt-1 text-sm leading-6 text-zinc-500">
          {text}
        </div>

      </div>

    </div>
  );
}

/* =========================================================
   MINI CARD
========================================================= */

function MiniCard({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="hover-lift group rounded-2xl border border-white/5 bg-white/[0.03] p-5">

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 text-gold transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
        {icon}
      </div>

      <div className="mt-5 text-xs text-zinc-600">
        {title}
      </div>

      <div className="mt-1 font-semibold text-white">
        {value}
      </div>

    </div>
  );
}

/* =========================================================
   SECURITY ITEM
========================================================= */

function SecurityItem({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="hover-lift group rounded-2xl border border-white/5 bg-black/20 p-5">

      <div className="flex items-center gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-400/10 transition-transform duration-300 group-hover:scale-110">
          <LockKeyhole
            size={18}
            className="text-emerald-400"
          />
        </div>

        <div className="font-semibold text-white">
          {title}
        </div>

      </div>

      <p className="mt-3 text-sm leading-6 text-zinc-500">
        {text}
      </p>

    </div>
  );
}

/* =========================================================
   ANIMATED STEP
========================================================= */

function AnimatedStep({
  number,
  icon,
  title,
  text,
  delay,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  delay: string;
}) {
  return (
    <div className={`${delay} hover-lift group relative rounded-3xl border border-white/10 bg-[#0a0a0a] p-7`}>

      <div className="flex items-center justify-between">

        <div className="pulse-gold flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 text-gold transition-transform duration-300 group-hover:scale-110">
          {icon}
        </div>

        <span className="text-sm font-black text-gold/50">
          {number}
        </span>

      </div>

      <h3 className="mt-7 text-xl font-bold text-white">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-zinc-500">
        {text}
      </p>

      <div className="absolute bottom-0 left-7 right-7 h-px origin-left scale-x-0 bg-gradient-to-r from-gold to-transparent transition-transform duration-500 group-hover:scale-x-100" />

    </div>
  );
}

/* =========================================================
   PHONE ACTION
========================================================= */

function PhoneAction({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="hover-lift rounded-xl bg-white/[0.04] p-3 text-center">

      <div className="mx-auto text-gold">
        {icon}
      </div>

      <div className="mt-2 text-[8px] text-zinc-500">
        {label}
      </div>

    </div>
  );
}

/* =========================================================
   APPLE ICON
========================================================= */

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8 fill-white"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25C11.88 5.02 13.69 3.18 15.83 3c.3 2.58-2.34 4.51-3.8 4.25z" />
    </svg>
  );
}

/* =========================================================
   GOOGLE PLAY ICON
========================================================= */

function GooglePlayIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-8 w-8"
      aria-hidden="true"
    >
      <path
        fill="#00D7FE"
        d="M5.44 3.06C4.54 4 4 5.45 4 7.25v33.5c0 1.8.54 3.25 1.44 4.19L27.65 24 5.44 3.06z"
      />

      <path
        fill="#FFCE00"
        d="M34.9 31.25 27.65 24 5.44 44.94c.95 1 2.47 1.18 4.05.3l25.41-14z"
      />

      <path
        fill="#FF3A44"
        d="m34.9 16.75-25.41-14C7.91 1.87 6.39 2.05 5.44 3.06L27.65 24l7.25-7.25z"
      />

      <path
        fill="#00F076"
        d="m34.9 16.75-7.25 7.25 7.25 7.25 8.08-4.46c2.29-1.27 2.29-4.31 0-5.58l-8.08-4.46z"
      />
    </svg>
  );
}