"use client";

import Link from "next/link";
import {
  ReactNode,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  ArrowLeftRight,
  Bitcoin,
  Bell,
  Database,
  Globe2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  UserCircle,
  MessageCircle,
  WalletCards,
  X,
} from "lucide-react";

import {
  customerApi,
  clearCustomerToken,
  getCustomerToken,
} from "@/lib/customer-api";

/* =========================================================
   CUSTOMER NAVIGATION
========================================================= */

const nav = [
  ["/app", "Dashboard", LayoutDashboard],
  ["/app/wallet", "Wallet", WalletCards],
  ["/app/transactions", "Transactions", ArrowLeftRight],
  ["/app/support", "Customer Support", MessageCircle],
  ["/app/changenow", "ChangeNOW", Bitcoin],
  ["/app/utilities", "Utilities", Database],
  ["/app/bigisub/data", "Data catalogue", Database],
  ["/app/notifications", "Notifications", Bell],
  ["/app/referrals", "Refer and Earn", UserCircle],
  ["/app/profile", "Profile", UserCircle],
] as const;

/* =========================================================
   CUSTOMER LAYOUT
========================================================= */

export function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!getCustomerToken()) return;
      void customerApi<{ unread_count: number }>("/notifications?limit=1")
        .then((page) => { if (active) setUnread(page.unread_count); }).catch(() => undefined);
    };
    refresh();
    window.addEventListener("notifications-changed", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.removeEventListener("notifications-changed", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [pathname]);

  const [open, setOpen] = useState(false);

  const [user, setUser] = useState<{
    email: string;
    first_name: string | null;
    last_name: string | null;
  } | null>(null);

  /* =======================================================
     AUTHENTICATION
  ======================================================== */

  useEffect(() => {
    if (!getCustomerToken()) {
      router.replace("/account/login");
      return;
    }

    let cancelled = false;

    customerApi<{
      email: string;
      first_name: string | null;
      last_name: string | null;
    }>("/auth/me")
      .then((data) => {
        if (!cancelled) {
          setUser(data);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [router]);

  /* =======================================================
     CLOSE MOBILE MENU WHEN ROUTE CHANGES
  ======================================================== */

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /* =======================================================
     LOGOUT
  ======================================================== */

  async function logout() {
    try { await customerApi("/auth/logout", {method: "POST", signal: AbortSignal.timeout(3000)}); } catch { /* Clear local credentials even when offline. */ }
    clearCustomerToken();
    router.replace("/account/login");
  }

  const fullName =
    [user?.first_name, user?.last_name]
      .filter(Boolean)
      .join(" ") || "Customer";

  const initials =
    [user?.first_name, user?.last_name]
      .filter(Boolean)
      .map((name) => name?.charAt(0).toUpperCase())
      .join("")
      .slice(0, 2) || "CU";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070707] text-white">

      {/* =====================================================
          GLOBAL CUSTOMER BACKGROUND
      ====================================================== */}

      <div className="pointer-events-none fixed inset-0 -z-10">

        {/* Gold atmosphere */}
        <div
          className="
            absolute
            left-1/2
            top-[-300px]
            h-[650px]
            w-[900px]
            -translate-x-1/2
            rounded-full
            bg-gold/[0.055]
            blur-[140px]
            animate-pulse
          "
        />

        {/* Side glow */}
        <div
          className="
            absolute
            right-[-200px]
            top-[25%]
            h-[450px]
            w-[450px]
            rounded-full
            bg-amber-500/[0.025]
            blur-[120px]
          "
        />

        {/* Bottom glow */}
        <div
          className="
            absolute
            bottom-[-200px]
            left-[-150px]
            h-[400px]
            w-[400px]
            rounded-full
            bg-gold/[0.025]
            blur-[120px]
          "
        />

        {/* Grid */}
        <div
          className="
            absolute
            inset-0
            opacity-[0.18]
            [background-image:linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)]
            [background-size:50px_50px]
          "
        />

      </div>

      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}

      {open && (
        <button
          aria-label="Close navigation"
          className="
            fixed
            inset-0
            z-40
            bg-black/70
            backdrop-blur-sm
            lg:hidden
          "
          onClick={() => setOpen(false)}
        />
      )}

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          w-72
          flex-col
          border-r
          border-white/10
          bg-[#090909]/95
          shadow-2xl
          backdrop-blur-2xl
          transition-transform
          duration-500
          ease-out
          lg:translate-x-0
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        {/* Sidebar gold glow */}

        <div
          className="
            pointer-events-none
            absolute
            left-1/2
            top-[-120px]
            h-[250px]
            w-[350px]
            -translate-x-1/2
            rounded-full
            bg-gold/[0.06]
            blur-[90px]
          "
        />

        {/* =================================================
            LOGO
        ================================================== */}

        <div className="relative flex h-20 items-center justify-between border-b border-white/10 px-5">

          <Link
            href="/"
            className="group flex items-center gap-3"
          >

            <div
              className="
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-gold
                to-amber-600
                text-sm
                font-black
                text-black
                shadow-lg
                shadow-gold/10
                transition-all
                duration-300
                group-hover:scale-105
                group-hover:rotate-3
              "
            >
              GA
            </div>

            <div>

              <div className="text-sm font-black tracking-wide">
                ALPA{" "}
                <span className="text-gold">
                  GALAXY
                </span>
              </div>

              <div className="mt-0.5 text-[9px] uppercase tracking-[0.22em] text-zinc-600">
                Customer Portal
              </div>

            </div>

          </Link>

          <button
            className="
              rounded-xl
              border
              border-white/10
              p-2
              text-zinc-500
              transition
              hover:bg-white/5
              hover:text-white
              lg:hidden
            "
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>

        </div>

        {/* =================================================
            NAVIGATION
        ================================================== */}

        <nav className="relative flex-1 space-y-1 overflow-y-auto p-4">

          {/* Public Home */}

          <Link
            href="/"
            className="
              group
              mb-4
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-gold/20
              bg-gold/[0.055]
              px-3
              py-3
              text-sm
              font-semibold
              text-gold2
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:border-gold/40
              hover:bg-gold/10
            "
          >

            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                bg-gold/10
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              <Home size={17} />
            </div>

            <div className="flex-1">
              <div>Home</div>

              <div className="text-[10px] font-normal text-zinc-600">
                Public website
              </div>
            </div>

          </Link>

          {/* Section title */}

          <div className="mb-3 px-3 pt-1 text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-700">
            My Account
          </div>

          {/* Customer routes */}

          {nav.map(([href, label, Icon]) => {

            const active =
              pathname === href ||
              pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                className={`
                  group
                  relative
                  flex
                  items-center
                  gap-3
                  overflow-hidden
                  rounded-xl
                  px-3
                  py-3
                  text-sm
                  font-medium
                  transition-all
                  duration-300
                  ${
                    active
                      ? "bg-gold/10 text-gold2"
                      : "text-zinc-500 hover:bg-white/[0.04] hover:text-white"
                  }
                `}
              >

                {/* Active indicator */}

                {active && (
                  <span
                    className="
                      absolute
                      bottom-2
                      left-0
                      top-2
                      w-[3px]
                      rounded-r-full
                      bg-gold
                      shadow-[0_0_12px_rgba(212,175,55,0.6)]
                    "
                  />
                )}

                <div
                  className={`
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-lg
                    transition-all
                    duration-300
                    ${
                      active
                        ? "bg-gold/10 text-gold"
                        : "bg-white/[0.025] text-zinc-500 group-hover:bg-white/[0.06] group-hover:text-zinc-200"
                    }
                    group-hover:scale-105
                  `}
                >
                  <Icon size={18} />
                </div>

                <span className="flex-1">
                  {label}{href === "/app/notifications" && unread > 0 && <span className="ml-2 text-amber-300">{unread}</span>}
                </span>

                {active && (
                  <span
                    className="
                      h-1.5
                      w-1.5
                      rounded-full
                      bg-gold
                      shadow-[0_0_10px_rgba(212,175,55,0.8)]
                      animate-pulse
                    "
                  />
                )}

              </Link>
            );
          })}

        </nav>

        {/* =================================================
            USER / LOGOUT
        ================================================== */}

        <div className="relative border-t border-white/10 p-4">

          {/* User card */}

          <Link
            href="/app/profile"
            className="
              group
              mb-3
              flex
              items-center
              gap-3
              rounded-xl
              border
              border-white/5
              bg-white/[0.025]
              p-3
              transition-all
              duration-300
              hover:border-gold/15
              hover:bg-white/[0.045]
            "
          >

            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-gradient-to-br
                from-gold/20
                to-gold/5
                text-xs
                font-bold
                text-gold
                ring-1
                ring-gold/10
                transition-transform
                duration-300
                group-hover:scale-105
              "
            >
              {initials}
            </div>

            <div className="min-w-0">

              <div className="truncate text-sm font-semibold text-white">
                {fullName}
              </div>

              <div className="mt-1 truncate text-[11px] text-zinc-600">
                {user?.email || "Account"}
              </div>

            </div>

          </Link>

          {/* Logout */}

          <button
            onClick={logout}
            className="
              group
              flex
              w-full
              items-center
              gap-3
              rounded-xl
              px-3
              py-3
              text-sm
              text-zinc-500
              transition-all
              duration-300
              hover:bg-red-500/10
              hover:text-red-300
            "
          >

            <div
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                bg-white/[0.025]
                transition-transform
                duration-300
                group-hover:scale-110
              "
            >
              <LogOut size={17} />
            </div>

            Sign out

          </button>

        </div>

      </aside>

      {/* =====================================================
          MAIN
      ====================================================== */}

      <div className="lg:pl-72">

        {/* ===================================================
            HEADER
        ==================================================== */}

        <header
          className="
            sticky
            top-0
            z-30
            flex
            h-20
            items-center
            justify-between
            border-b
            border-white/10
            bg-[#080808]/80
            px-4
            backdrop-blur-2xl
            md:px-8
          "
        >

          {/* Header gold line */}

          <div
            className="
              pointer-events-none
              absolute
              bottom-0
              left-0
              h-px
              w-full
              bg-gradient-to-r
              from-transparent
              via-gold/30
              to-transparent
            "
          />

          {/* Mobile menu */}

          <button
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
              text-zinc-400
              transition-all
              duration-300
              hover:bg-gold/10
              hover:text-gold
              lg:hidden
            "
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          {/* Desktop page information */}

          <div className="hidden sm:block">

            <div className="flex items-center gap-2">

              <Sparkles
                size={14}
                className="text-gold"
              />

              <span className="text-sm font-semibold text-white">
                Customer Portal
              </span>

            </div>

            <div className="mt-1 text-[11px] text-zinc-600">
              Your financial galaxy
            </div>

          </div>

          {/* Header actions */}

          <div className="flex items-center gap-2">

            {/* Home */}

            <Link
              href="/"
              className="
                group
                flex
                items-center
                gap-2
                rounded-xl
                border
                border-gold/20
                bg-gold/[0.045]
                px-3
                py-2.5
                text-xs
                font-semibold
                text-gold2
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-gold/40
                hover:bg-gold/10
              "
            >

              <Home
                size={16}
                className="transition-transform duration-300 group-hover:scale-110"
              />

              <span className="hidden sm:inline">
                Home
              </span>

            </Link>

            {/* Public Website */}

            <Link
              href="/"
              className="
                hidden
                items-center
                gap-2
                rounded-xl
                border
                border-white/10
                bg-white/[0.025]
                px-3
                py-2.5
                text-xs
                font-medium
                text-zinc-500
                transition-all
                duration-300
                hover:border-white/20
                hover:bg-white/[0.05]
                hover:text-white
                md:flex
              "
            >

              <Globe2 size={15} />

              Public website

            </Link>

          </div>

        </header>

        {/* ===================================================
            PAGE CONTENT
        ==================================================== */}

        <main className="relative min-h-[calc(100vh-80px)] p-4 md:p-8">

          {/* Content glow */}

          <div
            className="
              pointer-events-none
              absolute
              left-1/2
              top-0
              h-64
              w-96
              -translate-x-1/2
              rounded-full
              bg-gold/[0.025]
              blur-[100px]
            "
          />

          <div className="relative">
            {children}
          </div>

        </main>

      </div>

    </div>
  );
}
