"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Wallet,
  IdCard,
  Calendar,
  Users,
  Award,
  User,
  Bell,
  Menu,
  X,
  ChevronRight,
  LogOut,
  ExternalLink,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import api from "@/config/api";

const NAV_ITEMS = [
  {
    key: "overview",
    name: "Overview",
    href: "/member/dashboard",
    icon: LayoutDashboard,
    description: "Summary, status & quick access",
  },
  {
    key: "payments",
    name: "Payments & Dues",
    href: "/member/dashboard?tab=payments",
    icon: Wallet,
    description: "All unpaid amounts & receipts",
  },
  {
    key: "id-card",
    name: "Digital ID Card",
    href: "/member/dashboard?tab=id-card",
    icon: IdCard,
    description: "Official QR card & print",
  },
  {
    key: "events",
    name: "Events & Bookings",
    href: "/member/dashboard?tab=events",
    icon: Calendar,
    description: "Upcoming gatherings & RSVPs",
  },
  {
    key: "directory",
    name: "Member Directory",
    href: "/member/dashboard?tab=directory",
    icon: Users,
    description: "Verified club fellowship",
  },
  {
    key: "membership",
    name: "Membership & Perks",
    href: "/member/dashboard?tab=membership",
    icon: Award,
    description: "Tier privileges & categories",
  },
  {
    key: "profile",
    name: "My Profile",
    href: "/member/dashboard?tab=profile",
    icon: User,
    description: "Personal details & settings",
  },
];

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
}

function MemberShellInner({ children }) {
  const { user, logout, loading, isAdmin, isSuperAdmin } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  // Redirect unauthenticated visitors cleanly in useEffect
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Close mobile drawer whenever tab changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifications(false);
  }, [activeTab]);

  // Close notifications dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Fetch live member summary for sidebar badges & topbar notifications
  const { data: portalData } = useQuery({
    queryKey: ["member-portal-summary"],
    queryFn: async () => {
      const res = await api.get("/payment/my-summary");
      return res.data?.data || null;
    },
    enabled: Boolean(user?._id),
    staleTime: 25_000,
    retry: 1,
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            Loading member portal...
          </p>
        </div>
      </div>
    );
  }

  const liveUser = portalData?.user || user;
  const summary = portalData?.summary || {
    totalUnpaidAmount: 0,
    dueNowAmount: 0,
    unpaidCount: 0,
    dueNowCount: 0,
    eventBookingsCount: 0,
  };
  const notifications = Array.isArray(portalData?.notifications)
    ? portalData.notifications
    : [];

  const activeNavItem =
    NAV_ITEMS.find((item) => item.key === activeTab) || NAV_ITEMS[0];

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Member Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex flex-col shrink-0 transition-transform duration-200 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand + Mobile Close */}
        <div className="h-16 px-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <Link
            href="/member/dashboard"
            scroll={false}
            className="flex items-center gap-2.5 min-w-0"
          >
            <img
              src="/logo.png"
              alt="Raipurian Club"
              className="w-8 h-8 rounded-lg object-contain bg-white border border-slate-200 p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight truncate">
                Raipurian Club
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Member Portal
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Member Profile Strip */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
          <Link
            href="/member/dashboard?tab=profile"
            scroll={false}
            className="flex items-center gap-3 p-2 -m-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            {liveUser?.profileImage ? (
              <img
                src={liveUser.profileImage}
                alt={liveUser.name}
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                {getInitials(liveUser?.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {liveUser?.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {liveUser?.memberId
                  ? `ID #${liveUser.memberId}`
                  : liveUser?.email}
              </p>
            </div>
          </Link>
        </div>

        {/* In-Layout Dashboard Navigation */}
        <nav
          aria-label="Member dashboard navigation"
          className="flex-1 overflow-y-auto p-3 space-y-1"
        >
          <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;

            let badge = null;
            if (item.key === "payments") {
              if (summary.unpaidCount > 0) {
                badge = (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 tabular-nums shrink-0">
                    {summary.unpaidCount} due
                  </span>
                );
              } else {
                badge = (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 shrink-0">
                    Clear
                  </span>
                );
              }
            } else if (
              item.key === "events" &&
              summary.eventBookingsCount > 0
            ) {
              badge = (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                  {summary.eventBookingsCount}
                </span>
              );
            }

            return (
              <Link
                key={item.key}
                href={item.href}
                scroll={false}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl transition-colors ${
                  isActive
                    ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.description}
                    </p>
                  </div>
                </div>
                {badge}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Utility Links & Sign Out */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1 shrink-0">
          {(isAdmin || isSuperAdmin) && (
            <Link
              href="/dashboard"
              className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Console</span>
              </span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          )}

          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Club Website</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
                Member Portal
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {activeNavItem.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Unpaid Balance Pill */}
            {summary.totalUnpaidAmount > 0 && (
              <Link
                href="/member/dashboard?tab=payments"
                scroll={false}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950/80 transition-colors tabular-nums"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Unpaid: {formatBDT(summary.totalUnpaidAmount)}</span>
              </Link>
            )}

            <ThemeToggle />

            {/* Real Notifications Popover */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Member notifications"
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                      Member Updates
                    </p>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {notifications.length}
                    </span>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="p-6 text-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto mb-1.5" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        You&apos;re all caught up!
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={
                            n.tab === "overview"
                              ? "/member/dashboard"
                              : `/member/dashboard?tab=${n.tab}`
                          }
                          scroll={false}
                          onClick={() => setShowNotifications(false)}
                          className="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {n.description}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Member Avatar Link to Profile Tab */}
            <Link
              href="/member/dashboard?tab=profile"
              scroll={false}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {liveUser?.profileImage ? (
                <img
                  src={liveUser.profileImage}
                  alt={liveUser.name}
                  className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center">
                  {getInitials(liveUser?.name)}
                </div>
              )}
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight max-w-[120px] truncate">
                  {liveUser?.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                  {liveUser?.status || "member"}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Main Active Tab View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function MemberLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-emerald-700 animate-spin" />
        </div>
      }
    >
      <MemberShellInner>{children}</MemberShellInner>
    </Suspense>
  );
}
