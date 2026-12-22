"use client";

import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";
import {
  ArrowRight,
  Globe2,
  Home,
  Menu,
  ShieldCheck,
  Sparkles,
  WalletCards,
  X,
} from "lucide-react";

/* =========================================================
   PUBLIC HEADER
========================================================= */

export function PublicHeader() {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  /* Prevent background scrolling while mobile menu is open */
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className="
        sticky
        top-0
        z-50
        border-b
        border-white/10
        bg-[#070707]/75
        backdrop-blur-2xl
      "
    >

      {/* Animated gold line */}

      <div
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-px
          w-full
          overflow-hidden
        "
      >
        <div className="header-gold-line h-full w-[35%]" />
      </div>

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8">

        {/* =================================================
            LOGO
        ================================================== */}

        <Link
          href="/"
          onClick={close}
          className="group flex shrink-0 items-center gap-3"
        >

          <div
            className="
              logo-glow
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-xl
              bg-gradient-to-br
              from-gold
              via-amber-400
              to-amber-600
              text-xs
              font-black
              text-black
              transition-all
              duration-500
              group-hover:scale-105
              group-hover:rotate-3
            "
          >
            GA
          </div>

          <div>

            <div className="text-xl font-black tracking-tight text-white">
              ALPA{" "}
              <span className="text-gradient-gold">
                GALAXY
              </span>
            </div>

            <div className="hidden text-[8px] font-semibold uppercase tracking-[0.3em] text-zinc-600 sm:block">
              Your financial galaxy
            </div>

          </div>

        </Link>

        {/* =================================================
            DESKTOP NAVIGATION
        ================================================== */}

        <nav className="hidden items-center gap-1 md:flex">

          <DesktopLink href="/">
            <Home size={15} />
            Home
          </DesktopLink>

          <DesktopLink href="/services">
            Services
          </DesktopLink>

          <DesktopLink href="/about">
            About
          </DesktopLink>

          <DesktopLink href="/security">
            Security
          </DesktopLink>

          <DesktopLink href="/contact">
            Contact
          </DesktopLink>

        </nav>

        {/* =================================================
            DESKTOP ACCOUNT ACTIONS
        ================================================== */}

        <div className="hidden items-center gap-2 md:flex">

          <Link
            href="/account/login"
            className="
              group
              rounded-xl
              px-4
              py-2.5
              text-sm
              font-semibold
              text-zinc-400
              transition-all
              duration-300
              hover:bg-white/[0.04]
              hover:text-white
            "
          >
            Login
          </Link>

          <Link
            href="/account/register"
            className="
              shine
              hover-lift
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-gold
              px-5
              py-2.5
              text-sm
              font-bold
              text-black
              shadow-lg
              shadow-gold/10
              transition-all
              duration-300
              hover:bg-gold2
            "
          >
            Get started

            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />

          </Link>

        </div>

        {/* =================================================
            MOBILE MENU BUTTON
        ================================================== */}

        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            border
            border-white/10
            bg-white/[0.03]
            text-zinc-300
            transition-all
            duration-300
            hover:border-gold/30
            hover:bg-gold/5
            hover:text-gold
            md:hidden
          "
        >
          <Menu size={20} />
        </button>

      </div>

      {/* =====================================================
          MOBILE MENU
      ====================================================== */}

      {open && (
        <div className="fixed inset-0 z-[60] md:hidden">

          {/* Backdrop */}

          <button
            aria-label="Close menu"
            onClick={close}
            className="
              absolute
              inset-0
              bg-black/80
              backdrop-blur-md
            "
          />

          {/* Mobile drawer */}

          <div
            className="
              mobile-menu-enter
              absolute
              right-0
              top-0
              flex
              h-full
              w-[88%]
              max-w-sm
              flex-col
              overflow-hidden
              border-l
              border-gold/10
              bg-[#090909]
              shadow-2xl
              shadow-black
            "
          >

            {/* Drawer atmosphere */}

            <div
              className="
                pointer-events-none
                absolute
                right-[-150px]
                top-[-100px]
                h-[350px]
                w-[350px]
                rounded-full
                bg-gold/10
                blur-[100px]
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                bottom-[-150px]
                left-[-150px]
                h-[300px]
                w-[300px]
                rounded-full
                bg-amber-500/5
                blur-[90px]
              "
            />

            {/* Drawer header */}

            <div className="relative flex h-[72px] items-center justify-between border-b border-white/10 px-6">

              <Link
                href="/"
                onClick={close}
                className="flex items-center gap-3"
              >

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold text-xs font-black text-black">
                  GA
                </div>

                <div className="text-lg font-black">
                  ALPA{" "}
                  <span className="text-gold">
                    GALAXY
                  </span>
                </div>

              </Link>

              <button
                type="button"
                onClick={close}
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-white/10
                  text-zinc-400
                  transition
                  hover:border-gold/30
                  hover:text-gold
                "
              >
                <X size={20} />
              </button>

            </div>

            {/* Navigation */}

            <nav className="relative flex-1 px-5 py-8">

              <div className="mb-4 px-2 text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-700">
                Explore
              </div>

              <div className="grid gap-2">

                <MobileLink
                  href="/"
                  onClick={close}
                  icon={<Home size={18} />}
                >
                  Home
                </MobileLink>

                <MobileLink
                  href="/services"
                  onClick={close}
                  icon={<WalletCards size={18} />}
                >
                  Services
                </MobileLink>

                <MobileLink
                  href="/about"
                  onClick={close}
                  icon={<Globe2 size={18} />}
                >
                  About
                </MobileLink>

                <MobileLink
                  href="/security"
                  onClick={close}
                  icon={<ShieldCheck size={18} />}
                >
                  Security
                </MobileLink>

                <MobileLink
                  href="/contact"
                  onClick={close}
                  icon={<ArrowRight size={18} />}
                >
                  Contact
                </MobileLink>

              </div>

              {/* Mobile account */}

              <div className="mt-10 border-t border-white/10 pt-8">

                <div className="mb-4 px-2 text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-700">
                  Your Account
                </div>

                <div className="grid gap-3">

                  <Link
                    href="/account/login"
                    onClick={close}
                    className="
                      rounded-xl
                      border
                      border-white/10
                      bg-white/[0.025]
                      px-4
                      py-3.5
                      text-center
                      text-sm
                      font-semibold
                      text-zinc-300
                      transition-all
                      hover:border-white/20
                      hover:bg-white/[0.05]
                      hover:text-white
                    "
                  >
                    Login
                  </Link>

                  <Link
                    href="/account/register"
                    onClick={close}
                    className="
                      shine
                      rounded-xl
                      bg-gold
                      px-4
                      py-3.5
                      text-center
                      text-sm
                      font-bold
                      text-black
                    "
                  >
                    Create account
                  </Link>

                </div>

              </div>

            </nav>

            {/* Drawer footer */}

            <div className="relative border-t border-white/10 p-6">

              <div className="flex items-center gap-3">

                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/10 text-gold">
                  <Sparkles size={16} />
                </div>

                <div>

                  <div className="text-xs font-semibold text-white">
                    ALPA GALAXY
                  </div>

                  <div className="text-[10px] text-zinc-600">
                    Building today. Connecting tomorrow.
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>
      )}

    </header>
  );
}

/* =========================================================
   DESKTOP NAV LINK
========================================================= */

function DesktopLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="
        group
        relative
        flex
        items-center
        gap-1.5
        rounded-xl
        px-3
        py-2.5
        text-sm
        text-zinc-500
        transition-all
        duration-300
        hover:bg-white/[0.035]
        hover:text-white
      "
    >

      {children}

      <span
        className="
          absolute
          bottom-1
          left-1/2
          h-px
          w-0
          -translate-x-1/2
          bg-gold
          shadow-[0_0_8px_rgba(212,175,55,0.7)]
          transition-all
          duration-300
          group-hover:w-1/2
        "
      />

    </Link>
  );
}

/* =========================================================
   MOBILE LINK
========================================================= */

function MobileLink({
  href,
  onClick,
  children,
  icon,
}: {
  href: string;
  onClick: () => void;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="
        group
        flex
        items-center
        gap-4
        rounded-2xl
        border
        border-transparent
        px-4
        py-4
        text-base
        font-semibold
        text-zinc-300
        transition-all
        duration-300
        hover:border-gold/10
        hover:bg-gold/[0.045]
        hover:text-white
      "
    >

      <span
        className="
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          bg-white/[0.035]
          text-zinc-500
          transition-all
          duration-300
          group-hover:bg-gold/10
          group-hover:text-gold
          group-hover:scale-105
        "
      >
        {icon}
      </span>

      <span className="flex-1">
        {children}
      </span>

      <ArrowRight
        size={16}
        className="
          text-zinc-700
          transition-all
          duration-300
          group-hover:translate-x-1
          group-hover:text-gold
        "
      />

    </Link>
  );
}

/* =========================================================
   PUBLIC FOOTER
========================================================= */

export function PublicFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050505]">

      {/* Gold atmosphere */}

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-[-180px]
          h-[400px]
          w-[650px]
          -translate-x-1/2
          rounded-full
          bg-gold/[0.045]
          blur-[120px]
        "
      />

      <div className="relative mx-auto max-w-7xl px-5 py-14 lg:px-8">

        <div className="grid gap-12 md:grid-cols-4">

          {/* Brand */}

          <div className="md:col-span-2">

            <Link
              href="/"
              className="group inline-flex items-center gap-3"
            >

              <div
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-xl
                  bg-gold
                  text-xs
                  font-black
                  text-black
                  transition-transform
                  duration-300
                  group-hover:scale-105
                "
              >
                GA
              </div>

              <div className="text-xl font-black">
                ALPA{" "}
                <span className="text-gradient-gold">
                  GALAXY
                </span>
              </div>

            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-zinc-500">
              A digital financial platform for managing your wallet,
              transactions and supported payment services from one place.
            </p>

            {/* Tagline */}

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/10 bg-gold/[0.035] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/80">

              <Sparkles size={12} />

              Your financial galaxy

            </div>

          </div>

          {/* Platform */}

          <div>

            <div className="text-sm font-bold text-white">
              Platform
            </div>

            <div className="mt-5 grid gap-3 text-sm text-zinc-500">

              <FooterLink href="/services">
                Services
              </FooterLink>

              <FooterLink href="/about">
                About
              </FooterLink>

              <FooterLink href="/security">
                Security
              </FooterLink>

              <FooterLink href="/contact">
                Contact
              </FooterLink>

            </div>

          </div>

          {/* Account */}

          <div>

            <div className="text-sm font-bold text-white">
              Account
            </div>

            <div className="mt-5 grid gap-3 text-sm text-zinc-500">

              <FooterLink href="/account/login">
                Login
              </FooterLink>

              <FooterLink href="/account/register">
                Register
              </FooterLink>

              <FooterLink href="/contact">
                Contact
              </FooterLink>

            </div>

          </div>

        </div>

        {/* Footer divider */}

        <div className="mt-14 border-t border-white/5 pt-7">

          <div className="flex flex-col gap-4 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">

            <div>
              © {new Date().getFullYear()} GALAXY ALPA LIMITED. All rights reserved.
            </div>

            <div className="flex items-center gap-2">

              <ShieldCheck
                size={13}
                className="text-gold/60"
              />

              Secure digital platform

            </div>

          </div>

        </div>

      </div>

    </footer>
  );
}

/* =========================================================
   FOOTER LINK
========================================================= */

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="
        group
        flex
        items-center
        gap-2
        transition-all
        duration-300
        hover:translate-x-1
        hover:text-white
      "
    >

      <span
        className="
          h-1
          w-1
          rounded-full
          bg-zinc-700
          transition-all
          duration-300
          group-hover:bg-gold
          group-hover:shadow-[0_0_7px_rgba(212,175,55,0.8)]
        "
      />

      {children}

    </Link>
  );
}

/* =========================================================
   PUBLIC SHELL
========================================================= */

export function PublicShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070707] text-white">

      {/* Global public gold atmosphere */}

      <div className="pointer-events-none fixed inset-0 -z-10">

        <div
          className="
            absolute
            left-1/2
            top-[-350px]
            h-[700px]
            w-[1000px]
            -translate-x-1/2
            rounded-full
            bg-gold/[0.045]
            blur-[150px]
          "
        />

        <div
          className="
            absolute
            right-[-200px]
            top-[35%]
            h-[500px]
            w-[500px]
            rounded-full
            bg-gold/[0.018]
            blur-[130px]
          "
        />

      </div>

      <PublicHeader />

      {children}

      <PublicFooter />

    </div>
  );
}

/* =========================================================
   FEATURE CARD
========================================================= */

export function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div
      className="
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-white/10
        bg-white/[0.025]
        p-6
        transition-all
        duration-500
        hover:-translate-y-2
        hover:border-gold/30
        hover:bg-gold/[0.025]
        hover:shadow-2xl
        hover:shadow-gold/[0.035]
      "
    >

      {/* Card glow */}

      <div
        className="
          pointer-events-none
          absolute
          -right-16
          -top-16
          h-40
          w-40
          rounded-full
          bg-gold/5
          blur-[60px]
          transition-all
          duration-700
          group-hover:scale-150
          group-hover:bg-gold/10
        "
      />

      {/* Icon */}

      <div
        className="
          relative
          mb-5
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-xl
          bg-gold/10
          text-gold
          transition-all
          duration-500
          group-hover:scale-110
          group-hover:rotate-3
          group-hover:bg-gold/15
        "
      >
        {icon}
      </div>

      <h3 className="relative font-bold text-white">
        {title}
      </h3>

      <p className="relative mt-2 text-sm leading-6 text-zinc-500">
        {description}
      </p>

      {/* Bottom animated line */}

      <div
        className="
          absolute
          bottom-0
          left-0
          h-px
          w-0
          bg-gradient-to-r
          from-gold
          to-transparent
          transition-all
          duration-700
          group-hover:w-full
        "
      />

    </div>
  );
}

/* =========================================================
   SECTION TITLE
========================================================= */

export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">

      {eyebrow && (
        <div className="reveal mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">

          <span className="h-px w-6 bg-gold/60" />

          {eyebrow}

        </div>
      )}

      <h2 className="reveal text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      {description && (
        <p className="reveal-delay-1 mt-4 text-sm leading-7 text-zinc-500 sm:text-base">
          {description}
        </p>
      )}

    </div>
  );
}