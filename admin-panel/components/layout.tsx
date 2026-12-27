"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  WalletCards,
  ArrowLeftRight,
  Settings,
  Tags,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Home,
  MessageCircle,
} from "lucide-react";

import { useEffect, useState } from "react";

const publicRoutes = [
  "/",
  "/about",
  "/services",
  "/security",
  "/contact",
  "/account",
  "/app",
  "/reset-password",
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pendingBeneficiaries, setPendingBeneficiaries] = useState(0);

  const isPublicRoute =
    pathname === "/" ||
    publicRoutes.some(
      (route) =>
        route !== "/" &&
        pathname.startsWith(route)
    );

  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (isPublicRoute || isLoginPage) return;
    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setAuthenticated(true);
  }, [isPublicRoute, isLoginPage, router]);

  useEffect(() => {
    if (!authenticated || isPublicRoute || isLoginPage) return;
    let active = true;
    const refresh = async () => {
      try {
        const counts = await api<{ pending_review: number }>("/admin/paystack/beneficiaries/counts");
        if (active) setPendingBeneficiaries(Math.max(0, counts.pending_review || 0));
      } catch {
        // Keep the navigation usable if this admin lacks the super-admin review permission.
      }
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 30000);
    return () => { active = false; window.clearInterval(interval); };
  }, [authenticated, isPublicRoute, isLoginPage]);

  /* =========================================================
     PUBLIC WEBSITE
  ========================================================== */

  if (isPublicRoute) {
    return <>{children}</>;
  }

  /* =========================================================
     ADMIN LOGIN
  ========================================================== */

  if (isLoginPage) {
    return <>{children}</>;
  }

  /* =========================================================
     ADMIN AUTH
  ========================================================== */

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-amber-400" />
      </div>
    );
  }

  const navigation = [
    { name: "Company finances", href: "/finance", icon: WalletCards },
    { name: "Payment providers", href: "/finance/payments", icon: Tags },
    { name: "Beneficiary review", href: "/finance/beneficiaries", icon: ShieldCheck },
    { name: "Referral Management", href: "/referrals", icon: Tags },
    { name: "Customer Support", href: "/support", icon: MessageCircle },
    { name: "Product pricing", href: "/pricing", icon: Tags },
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Users",
      href: "/users",
      icon: Users,
    },
    {
      name: "Wallets",
      href: "/wallets",
      icon: WalletCards,
    },
    {
      name: "Transactions",
      href: "/transactions",
      icon: ArrowLeftRight,
    },
    {
      name: "Security",
      href: "/audit",
      icon: ShieldCheck,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ];

  async function logout() {
    try { await api("/admin/logout", {method: "POST", signal: AbortSignal.timeout(3000)}); } catch { /* Clear local credentials even when offline. */ }
    localStorage.removeItem("admin_token");
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white">

      {/* =====================================================
          MOBILE OVERLAY
      ====================================================== */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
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
          w-72
          border-r
          border-white/10
          bg-[#0a0a0a]
          transition-transform
          duration-300
          lg:translate-x-0
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
        `}
      >

        <div className="flex h-full flex-col">

          {/* Logo */}

          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">

            <Link
              href="/dashboard"
              className="flex items-center gap-3"
            >

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-black">
                GA
              </div>

              <div>
                <div className="font-bold">
                  Galaxy Alpa
                </div>

                <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                  Admin Panel
                </div>
              </div>

            </Link>

            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <X size={20} />
            </button>

          </div>

          {/* Navigation */}

          <nav className="flex-1 space-y-1 overflow-y-auto p-4">

            {/* =================================================
                HOME BUTTON
            ================================================== */}

            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="
                mb-4
                flex
                items-center
                gap-3
                rounded-xl
                border
                border-amber-400/20
                bg-amber-400/[0.06]
                px-4
                py-3
                text-sm
                font-semibold
                text-amber-300
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-amber-400/40
                hover:bg-amber-400/10
                hover:text-amber-200
              "
            >
              <Home size={18} />

              <span>Home</span>
            </Link>

            {/* Admin links */}

            <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">
              Administration
            </div>

            {navigation.map((item) => {

              const Icon = item.icon;

              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    px-4
                    py-3
                    text-sm
                    transition-all
                    duration-200
                    ${
                      active
                        ? "bg-amber-400/10 text-amber-300"
                        : "text-zinc-500 hover:bg-white/[0.04] hover:text-white"
                    }
                  `}
                >

                  <Icon size={18} />

                  <span className="flex-1">{item.name}</span>
                  {item.href === "/finance/beneficiaries" && pendingBeneficiaries > 0 && (
                    <span aria-label={`${pendingBeneficiaries} beneficiaries awaiting ownership review`} className="rounded-full bg-amber-300 px-2 py-0.5 text-xs font-bold text-black">
                      {pendingBeneficiaries > 99 ? "99+" : pendingBeneficiaries}
                    </span>
                  )}

                </Link>
              );
            })}

          </nav>

          {/* Bottom */}

          <div className="border-t border-white/10 p-4">

            <button
              onClick={logout}
              className="
                flex
                w-full
                items-center
                gap-3
                rounded-xl
                px-4
                py-3
                text-sm
                text-zinc-500
                transition
                hover:bg-red-500/10
                hover:text-red-400
              "
            >

              <LogOut size={18} />

              Logout

            </button>

          </div>

        </div>

      </aside>

      {/* =====================================================
          MAIN ADMIN AREA
      ====================================================== */}

      <div className="lg:pl-72">

        {/* ADMIN HEADER */}

        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#080808]/90 px-5 backdrop-blur-xl lg:px-8">

          <div className="flex items-center gap-3">

            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-zinc-400 hover:text-white lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="hidden lg:block">
              <div className="text-sm font-semibold">
                Administration
              </div>

              <div className="text-xs text-zinc-600">
                Galaxy Alpa Control Center
              </div>
            </div>

          </div>

          {/* =================================================
              HEADER HOME BUTTON
          ================================================== */}

          <Link
            href="/"
            className="
              group
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-amber-400/20
              bg-amber-400/[0.05]
              px-4
              py-2.5
              text-sm
              font-semibold
              text-amber-300
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:border-amber-400/40
              hover:bg-amber-400/10
              hover:text-amber-200
            "
          >

            <Home
              size={17}
              className="transition-transform duration-300 group-hover:scale-110"
            />

            <span className="hidden sm:inline">
              Home
            </span>

          </Link>

        </header>

        {/* PAGE */}

        <main>
          {children}
        </main>

      </div>

    </div>
  );
}
