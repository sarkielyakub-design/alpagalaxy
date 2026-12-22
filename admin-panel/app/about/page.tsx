import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Lightbulb,
  Leaf,
  Network,
  Quote,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  WalletCards,
} from "lucide-react";

import {
  PublicShell,
  SectionTitle,
} from "@/components/public-site";

export default function AboutPage() {
  return (
    <PublicShell>
      <main className="overflow-hidden">

        {/* =========================================================
            ABOUT HERO
        ========================================================== */}

        <section className="relative min-h-[650px] overflow-hidden border-b border-gold/10">

          {/* Same gold atmosphere as homepage */}
          <div className="hero-gold-atmosphere" />

          <div className="gold-aurora" />

          {/* Animated particles */}
          <div
            className="gold-particle left-[10%] top-[20%]"
            style={{ animationDelay: "0s" }}
          />

          <div
            className="gold-particle left-[25%] top-[15%]"
            style={{ animationDelay: "1s" }}
          />

          <div
            className="gold-particle left-[48%] top-[28%]"
            style={{ animationDelay: "2s" }}
          />

          <div
            className="gold-particle right-[25%] top-[18%]"
            style={{ animationDelay: "1.5s" }}
          />

          <div
            className="gold-particle right-[10%] top-[40%]"
            style={{ animationDelay: "3s" }}
          />

          {/* Orbit */}
          <div className="gold-orbit pointer-events-none left-1/2 top-[25%] h-[480px] w-[900px] -translate-x-1/2" />

          {/* Grid */}
          <div className="hero-grid pointer-events-none absolute inset-0 opacity-30" />

          {/* Extra glows */}
          <div className="animated-blob pointer-events-none absolute right-[-200px] top-[150px] h-[500px] w-[500px] rounded-full bg-gold/5 blur-[130px]" />

          <div className="animated-blob pointer-events-none absolute bottom-[-150px] left-[-150px] h-[400px] w-[400px] rounded-full bg-amber-500/5 blur-[120px]" />

          {/* Hero content */}
          <div className="relative mx-auto flex min-h-[650px] max-w-7xl items-center px-5 py-24 lg:px-8">

            <div className="max-w-4xl">

              {/* Eyebrow */}
              <div className="reveal-delay-1 mb-6 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">

                <Sparkles
                  size={14}
                  className="animate-pulse"
                />

                About Galaxy Alpa

              </div>

              {/* Heading */}
              <h1 className="reveal max-w-4xl text-5xl font-black leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">

                Building today.

                <span className="text-gradient-gold block">
                  Connecting tomorrow.
                </span>

              </h1>

              {/* Description */}
              <p className="reveal-delay-1 mt-7 max-w-3xl text-base leading-8 text-zinc-400 sm:text-lg">
                GALAXY ALPA LIMITED is a modern Nigerian company focused on
                technology, innovation, agriculture, and global trade. Our
                vision is to build solutions that connect people, businesses,
                and opportunities while creating long-term value.
              </p>

              {/* Hero buttons */}
              <div className="reveal-delay-2 mt-9 flex flex-col gap-3 sm:flex-row">

                <Link
                  href="/contact"
                  className="shine hover-lift inline-flex items-center justify-center gap-2 rounded-xl bg-gold px-7 py-4 text-sm font-bold text-black"
                >
                  Connect with us

                  <ArrowRight size={17} />

                </Link>

                <Link
                  href="/services"
                  className="hover-lift inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white"
                >
                  Explore our services
                </Link>

              </div>

              {/* Trust points */}
              <div className="reveal-delay-3 mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm text-zinc-500">

                <TrustPoint text="Technology" />

                <TrustPoint text="Innovation" />

                <TrustPoint text="Agriculture" />

                <TrustPoint text="Global Trade" />

              </div>

            </div>

          </div>

          {/* Explore */}
          <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-zinc-600 md:flex">

            <span className="text-[9px] uppercase tracking-[0.3em]">
              Discover our story
            </span>

            <div className="explore-line h-8 w-px bg-gradient-to-b from-gold to-transparent" />

          </div>

        </section>

        {/* =========================================================
            COMPANY INTRODUCTION
        ========================================================== */}

        <section className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-gold/5 blur-[120px]" />

          <div className="relative">

            <SectionTitle
              eyebrow="Who We Are"
              title="A company built for the future."
              description="We combine technology, innovation and business opportunities to create practical solutions for individuals and organizations."
            />

            <div className="mt-12 grid gap-5 md:grid-cols-3">

              <Info
                icon={<WalletIcon />}
                title="One Account"
                text="A single customer account gives you access to the wallet and supported services exposed by the platform."
                index={0}
              />

              <Info
                icon={<Network size={21} />}
                title="Connected Services"
                text="Our digital platform connects to the existing FastAPI services rather than creating separate mock systems."
                index={1}
              />

              <Info
                icon={<TrendingUp size={21} />}
                title="Built for Growth"
                text="Galaxy Alpa is designed to grow alongside our wallet, payment, digital service and business capabilities."
                index={2}
              />

            </div>

          </div>

        </section>

        {/* =========================================================
            COMPANY FOCUS
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10 bg-white/[0.02]">

          <div className="animated-blob pointer-events-none absolute left-[-180px] top-[-100px] h-[450px] w-[450px] rounded-full bg-gold/5 blur-[130px]" />

          <div className="animated-blob pointer-events-none absolute right-[-180px] bottom-[-100px] h-[450px] w-[450px] rounded-full bg-amber-400/5 blur-[130px]" />

          <div className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

            <SectionTitle
              eyebrow="Our Focus"
              title="Four areas driving our journey."
              description="Our ambition is built around technology, innovation, agriculture and global trade."
            />

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              <FocusCard
                icon={<Network size={23} />}
                title="Technology"
                text="Building digital solutions that connect people, businesses and opportunities."
                index={0}
              />

              <FocusCard
                icon={<Lightbulb size={23} />}
                title="Innovation"
                text="Finding new ways to solve real problems and create meaningful value."
                index={1}
              />

              <FocusCard
                icon={<Leaf size={23} />}
                title="Agriculture"
                text="Exploring opportunities that connect agriculture with modern business and technology."
                index={2}
              />

              <FocusCard
                icon={<Globe2 size={23} />}
                title="Global Trade"
                text="Creating connections between Nigerian businesses, markets and wider opportunities."
                index={3}
              />

            </div>

          </div>

        </section>

        {/* =========================================================
            FOUNDER
        ========================================================== */}

        <section className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="grid items-center gap-14 lg:grid-cols-[.9fr_1.1fr]">

            {/* Founder image */}
            <div className="slide-left relative">

              <div className="absolute -inset-5 rounded-[38px] bg-gold/10 blur-[50px]" />

              <div className="float-card relative overflow-hidden rounded-[30px] border border-gold/15 bg-[#0b0b0b] p-2 shadow-2xl">

                <div className="relative overflow-hidden rounded-[24px]">

                  <Image
                    src="/images/founder.jpeg"
                    alt="Muhammad Sani Shehu - Founder and Owner of Galaxy Alpa Limited"
                    width={1100}
                    height={1300}
                    className="h-auto w-full object-cover transition-transform duration-1000 hover:scale-105"
                    priority
                  />

                  {/* Image gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  {/* Image badge */}
                  <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/10 bg-black/60 p-4 backdrop-blur-md">

                    <div className="flex items-center gap-3">

                      <div className="pulse-gold flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10">

                        <ShieldCheck
                          size={19}
                          className="text-gold"
                        />

                      </div>

                      <div>

                        <div className="text-sm font-semibold text-white">
                          Galaxy Alpa Limited
                        </div>

                        <div className="text-xs text-zinc-500">
                          Building with vision
                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* Founder text */}
            <div className="slide-right">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">

                <Users size={14} />

                Meet Our Founder

              </div>

              <h2 className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                Muhammad Sani Shehu
              </h2>

              <p className="mt-3 text-lg font-semibold text-gold">
                Founder & Owner, GALAXY ALPA LIMITED
              </p>

              <div className="mt-8 space-y-5 text-base leading-8 text-zinc-400">

                <p>
                  A visionary entrepreneur driven by technology, innovation,
                  agriculture, and global trade, Muhammad Sani Shehu founded
                  GALAXY ALPA LIMITED with a clear ambition — to build a modern
                  Nigerian company with a global outlook.
                </p>

                <p>
                  Through Galaxy Alpa, he is focused on creating innovative
                  solutions, connecting businesses to opportunities, and
                  building a trusted brand designed for long-term impact.
                </p>

              </div>

              {/* Quote */}
              <div className="shimmer mt-8 rounded-2xl border border-gold/10 bg-gold/[0.035] p-6">

                <Quote
                  size={28}
                  className="text-gold/60"
                />

                <blockquote className="mt-3 text-xl font-semibold leading-8 text-white">
                  “Building today. Connecting tomorrow. Creating our own
                  galaxy.”
                </blockquote>

              </div>

              {/* Tags */}
              <div className="mt-7 flex flex-wrap gap-3">

                {[
                  "Technology",
                  "Innovation",
                  "Agriculture",
                  "Global Trade",
                ].map((item, index) => (
                  <span
                    key={item}
                    className={`reveal-delay-${(index % 3) + 1} rounded-full border border-gold/20 bg-gold/5 px-4 py-2 text-sm font-medium text-gold`}
                  >
                    {item}
                  </span>
                ))}

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            CEO MESSAGE
        ========================================================== */}

        <section className="relative overflow-hidden border-y border-white/10 bg-white/[0.02]">

          <div className="hero-grid pointer-events-none absolute inset-0 opacity-20" />

          <div className="animated-blob pointer-events-none absolute right-[-180px] top-[-180px] h-[500px] w-[500px] rounded-full bg-gold/10 blur-[140px]" />

          <div className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

            <div className="animated-border relative overflow-hidden rounded-[34px] border border-amber-400/15 bg-gradient-to-br from-[#111] via-[#090909] to-black p-8 shadow-2xl sm:p-12 lg:p-16">

              {/* Gold glow */}
              <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-gold/10 blur-[100px]" />

              <div className="relative grid gap-12 lg:grid-cols-[.25fr_1fr]">

                {/* Icon */}
                <div>

                  <div className="pulse-gold flex h-16 w-16 items-center justify-center rounded-2xl bg-gold/10">

                    <Quote
                      size={30}
                      className="text-gold"
                    />

                  </div>

                </div>

                {/* Message */}
                <div>

                  <p className="text-sm font-bold uppercase tracking-[0.25em] text-gold">
                    Message From The CEO
                  </p>

                  <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
                    Our vision is bigger than today.
                  </h2>

                  <div className="mt-8 space-y-5 text-base leading-8 text-zinc-400">

                    <p>
                      At GALAXY ALPA LIMITED, we believe that the future belongs
                      to businesses that are willing to innovate, adapt, and
                      create meaningful solutions.
                    </p>

                    <p>
                      Our journey is driven by a commitment to excellence,
                      innovation, trust, and sustainable growth. We are building
                      a company that does not only participate in the future but
                      actively contributes to creating it.
                    </p>

                    <p>
                      From technology and digital solutions to agriculture and
                      global trade, our goal is to identify opportunities, solve
                      real problems, and create platforms that connect people
                      and businesses to a wider world.
                    </p>

                    <p>
                      We are grateful to every customer, partner, investor, and
                      member of our team who believes in the Galaxy Alpa vision.
                      Together, we will continue to build, connect, innovate,
                      and create lasting impact.
                    </p>

                  </div>

                  {/* Signature */}
                  <div className="mt-10 border-t border-white/10 pt-8">

                    <p className="text-xl font-bold text-white">
                      Muhammad Sani Shehu
                    </p>

                    <p className="mt-1 text-sm font-medium text-gold">
                      Founder & CEO
                    </p>

                    <p className="mt-3 text-sm italic text-zinc-600">
                      GALAXY ALPA LIMITED
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            MISSION / VISION
        ========================================================== */}

        <section className="relative mx-auto max-w-7xl px-5 py-24 lg:px-8">

          <div className="grid gap-6 md:grid-cols-2">

            {/* Mission */}
            <div className="hover-lift group relative overflow-hidden rounded-[30px] border border-white/10 bg-[#0b0b0b] p-8 sm:p-10">

              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/5 blur-[80px]" />

              <div className="relative">

                <div className="pulse-gold flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10">

                  <Target
                    size={26}
                    className="text-gold"
                  />

                </div>

                <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Our Mission
                </p>

                <h3 className="mt-4 text-2xl font-black text-white sm:text-3xl">
                  Creating practical solutions.
                </h3>

                <p className="mt-5 leading-8 text-zinc-400">
                  To develop innovative products, services, and business
                  opportunities that solve real problems, empower people, and
                  connect businesses to new possibilities.
                </p>

                <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-gold">

                  <CheckCircle2 size={17} />

                  Purpose driven

                </div>

              </div>

            </div>

            {/* Vision */}
            <div className="hover-lift group relative overflow-hidden rounded-[30px] border border-gold/15 bg-gradient-to-br from-gold/[0.07] to-transparent p-8 sm:p-10">

              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/10 blur-[80px]" />

              <div className="relative">

                <div className="pulse-gold flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10">

                  <Globe2
                    size={26}
                    className="text-gold"
                  />

                </div>

                <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-gold">
                  Our Vision
                </p>

                <h3 className="mt-4 text-2xl font-black text-white sm:text-3xl">
                  Creating our own galaxy.
                </h3>

                <p className="mt-5 leading-8 text-zinc-400">
                  To build a globally respected Nigerian company recognized
                  for innovation, technology, trusted services, strategic
                  partnerships, and sustainable business growth.
                </p>

                <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-gold">

                  <CheckCircle2 size={17} />

                  Global ambition

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =========================================================
            CLOSING CTA
        ========================================================== */}

        <section className="relative overflow-hidden">

          <div className="hero-gold-atmosphere opacity-40" />

          <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-8 text-center lg:px-8">

            <div className="scale-in mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/20 bg-gold/5">

              <Sparkles
                size={28}
                className="text-gold"
              />

            </div>

            <p className="reveal-delay-1 mt-7 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Galaxy Alpa
            </p>

            <h2 className="reveal mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
              Welcome to Galaxy Alpa.
            </h2>

            <p className="reveal-delay-2 mx-auto mt-5 max-w-2xl text-base leading-8 text-zinc-400">
              A company with a vision for today, a strategy for tomorrow, and
              the ambition to create its own galaxy.
            </p>

            <div className="reveal-delay-3 mt-8 flex justify-center">

              <Link
                href="/contact"
                className="shine hover-lift inline-flex items-center gap-2 rounded-xl bg-gold px-7 py-4 text-sm font-bold text-black"
              >
                Connect with Galaxy Alpa

                <ArrowRight size={17} />

              </Link>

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
    <span className="group flex items-center gap-2 transition-colors duration-300 hover:text-zinc-300">

      <CheckCircle2
        size={16}
        className="text-emerald-400 transition-transform duration-300 group-hover:scale-125"
      />

      {text}

    </span>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function Info({
  icon,
  title,
  text,
  index,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  index: number;
}) {
  const delays = [
    "reveal-delay-1",
    "reveal-delay-2",
    "reveal-delay-3",
  ];

  return (
    <div
      className={`${delays[index]} hover-lift group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0b] p-7`}
    >

      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gold/5 blur-[60px] transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </div>

        <h3 className="mt-6 text-xl font-bold text-white">
          {title}
        </h3>

        <p className="mt-3 leading-7 text-zinc-500">
          {text}
        </p>

        <div className="absolute bottom-[-28px] left-0 h-px w-0 bg-gold transition-all duration-700 group-hover:w-full" />

      </div>

    </div>
  );
}

/* =========================================================
   FOCUS CARD
========================================================= */

function FocusCard({
  icon,
  title,
  text,
  index,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  index: number;
}) {
  const delays = [
    "reveal-delay-1",
    "reveal-delay-2",
    "reveal-delay-3",
    "reveal-delay-1",
  ];

  return (
    <div
      className={`${delays[index]} hover-lift group relative overflow-hidden rounded-3xl border border-white/10 bg-[#090909] p-7`}
    >

      <div className="absolute right-[-50px] top-[-50px] h-40 w-40 rounded-full bg-gold/5 blur-[60px]" />

      <div className="relative">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/10 bg-gold/5 text-gold transition-all duration-500 group-hover:scale-110 group-hover:bg-gold/10">
          {icon}
        </div>

        <h3 className="mt-6 text-lg font-bold text-white">
          {title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-zinc-500">
          {text}
        </p>

        <div className="mt-6 h-px w-8 bg-gold transition-all duration-500 group-hover:w-16" />

      </div>

    </div>
  );
}

/* =========================================================
   WALLET ICON
========================================================= */

function WalletIcon() {
  return <WalletCards size={21} />;
}