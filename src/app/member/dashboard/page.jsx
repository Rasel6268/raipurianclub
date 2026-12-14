"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Wallet,
  IdCard,
  Calendar,
  Users,
  Award,
  User,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Loader2,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/config/api";
import DigitalIdCardSection from "@/components/DigitalIdCardSection";
import MemberPaymentsTab from "@/components/member/MemberPaymentsTab";
import {
  MemberEventsTab,
  MemberDirectoryTab,
  MemberMembershipTab,
  MemberProfileTab,
} from "@/components/member/MemberSubTabs";

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
}

function formatDate(dateVal) {
  if (!dateVal) return "Date TBA";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MemberDashboardInner() {
  const { user: authUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const switchTab = (tabKey) => {
    const target =
      tabKey === "overview"
        ? "/member/dashboard"
        : `/member/dashboard?tab=${tabKey}`;
    router.replace(target, { scroll: false });
  };

  const {
    data: portalData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["member-portal-summary"],
    queryFn: async () => {
      const res = await api.get("/payment/my-summary");
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to load member dashboard");
      }
      return res.data.data;
    },
    enabled: Boolean(authUser?._id),
    staleTime: 25_000,
  });

  const { data: upcomingEvents = [] } = useQuery({
    queryKey: ["member-portal-events"],
    queryFn: async () => {
      const res = await api.get("/events");
      const raw = Array.isArray(res.data?.data) ? res.data.data : [];
      return raw.filter((ev) => !ev.status || ev.status === "published");
    },
    enabled: Boolean(authUser?._id),
    staleTime: 60_000,
  });

  if (isLoading && !portalData) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800" />
      </div>
    );
  }

  if (isError && !portalData) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-8">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Member Data
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          {error?.response?.data?.message ||
            error?.message ||
            "Please check your connection and try again."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const freshUser = portalData?.user || authUser;
  const summary = portalData?.summary || {
    totalUnpaidAmount: 0,
    dueNowAmount: 0,
    pendingVerificationAmount: 0,
    totalPaidAmount: 0,
    unpaidCount: 0,
    dueNowCount: 0,
    pendingVerificationCount: 0,
    paidCount: 0,
    eventBookingsCount: 0,
    approvedEventsCount: 0,
  };
  const unpaidItems = portalData?.unpaidItems || [];
  const payments = portalData?.payments || [];
  const eventRequests = portalData?.eventRequests || [];
  const memberRoles = portalData?.memberRoles || [];

  // Route to active in-layout tab without ever leaving MemberLayout
  if (activeTab === "payments") {
    return (
      <MemberPaymentsTab
        user={freshUser}
        summary={summary}
        unpaidItems={unpaidItems}
        payments={payments}
        gateway={portalData?.gateway || null}
      />
    );
  }

  if (activeTab === "id-card") {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Official Credentials
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Digital Member ID Card
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Preview, print, or share your verified Raipurian Club identification
            credentials directly inside your portal.
          </p>
        </div>

        <DigitalIdCardSection memberData={freshUser} />
      </div>
    );
  }

  if (activeTab === "events") {
    return (
      <MemberEventsTab
        user={freshUser}
        eventRequests={eventRequests}
        onSwitchTab={switchTab}
      />
    );
  }

  if (activeTab === "directory") {
    return <MemberDirectoryTab />;
  }

  if (activeTab === "membership") {
    return (
      <MemberMembershipTab
        user={freshUser}
        memberRoles={memberRoles}
        summary={summary}
        onSwitchTab={switchTab}
      />
    );
  }

  if (activeTab === "profile") {
    return <MemberProfileTab user={freshUser} />;
  }

  // Default Tab: Overview
  const statusBadgeText =
    freshUser?.status === "approved"
      ? "Approved Member"
      : freshUser?.status === "review"
      ? "Under EC Review"
      : freshUser?.status === "rejected"
      ? "Application Rejected"
      : "Pending Approval";

  const quickTabs = [
    {
      key: "payments",
      title: "Payments & Unpaid Dues",
      desc:
        summary.totalUnpaidAmount > 0
          ? `${formatBDT(summary.totalUnpaidAmount)} total unpaid across ${summary.unpaidCount} item(s)`
          : "All dues settled · View receipts",
      icon: Wallet,
      highlight: summary.dueNowAmount > 0,
    },
    {
      key: "id-card",
      title: "Digital Member ID Card",
      desc: "Official QR card & printable PVC view",
      icon: IdCard,
    },
    {
      key: "events",
      title: "Club Events & Bookings",
      desc: `${summary.eventBookingsCount} booking(s) · Browse upcoming gatherings`,
      icon: Calendar,
    },
    {
      key: "directory",
      title: "Member Directory",
      desc: "Connect with verified Raipurian Club members",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Dark Masthead Banner */}
      <section className="rounded-2xl bg-[#0B1412] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              {statusBadgeText}
            </span>
            {freshUser?.memberId && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/10 text-slate-200 border border-white/15">
                ID: {freshUser.memberId}
              </span>
            )}
            {freshUser?.membership?.name && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/10 text-slate-200 border border-white/15">
                {freshUser.membership.name}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Welcome back, {freshUser?.name || "Member"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Manage your club dues, inspect unpaid balances, reserve event seats,
            and access your official digital credentials — all inside one
            unified dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => switchTab("payments")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            <span>
              {summary.totalUnpaidAmount > 0
                ? `Unpaid (${formatBDT(summary.totalUnpaidAmount)})`
                : "Payments & Dues"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => switchTab("profile")}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-colors cursor-pointer"
          >
            <User className="w-4 h-4" />
            <span>My Profile</span>
          </button>
        </div>
      </section>

      {/* Unpaid Balance Callout Banner (only when unpaid items exist) */}
      {summary.totalUnpaidAmount > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
                You have {formatBDT(summary.totalUnpaidAmount)} in unpaid /
                outstanding items
              </p>
              <p className="text-xs text-amber-900/80 dark:text-amber-200/80 mt-0.5">
                {summary.dueNowAmount > 0
                  ? `${formatBDT(summary.dueNowAmount)} due now`
                  : ""}
                {summary.dueNowAmount > 0 &&
                summary.pendingVerificationAmount > 0
                  ? " · "
                  : ""}
                {summary.pendingVerificationAmount > 0
                  ? `${formatBDT(summary.pendingVerificationAmount)} awaiting treasurer verification`
                  : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => switchTab("payments")}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer shrink-0"
          >
            <span>View All Unpaid Amounts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 Live Clickable KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => switchTab("payments")}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Unpaid Amount
            </p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1 truncate">
              {formatBDT(summary.totalUnpaidAmount)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {summary.unpaidCount > 0
                ? `${summary.unpaidCount} item(s) · Tap to view`
                : "All dues settled"}
            </p>
          </div>
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              summary.totalUnpaidAmount > 0
                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400"
                : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            <Wallet className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => switchTab("payments")}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Total Paid
            </p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1 truncate">
              {formatBDT(summary.totalPaidAmount)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {summary.paidCount} verified receipt(s)
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => switchTab("events")}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Event Bookings
            </p>
            <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {summary.eventBookingsCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {summary.approvedEventsCount} confirmed seat(s)
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => switchTab("membership")}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Membership Tier
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight mt-1 truncate">
              {freshUser?.membership?.name || "Club Member"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 capitalize truncate">
              Billing: {freshUser?.membership?.status || "pending"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Award className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Quick In-Layout Workspace Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickTabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => switchTab(item.key)}
              className={`text-left group p-4 rounded-xl border transition-colors cursor-pointer ${
                item.highlight
                  ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/70 hover:border-amber-400"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Two-Column Live Overview Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Unpaid / Payments Preview */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>
                {unpaidItems.length > 0 ? "Unpaid Dues Snapshot" : "Recent Payments"}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => switchTab("payments")}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Open Payments Tab
            </button>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800 flex-1">
            {unpaidItems.length > 0 ? (
              unpaidItems.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                      {formatBDT(item.amount)}
                    </p>
                    <span className="text-[10px] font-medium text-amber-700 dark:text-amber-400 capitalize">
                      {item.status === "pending" ? "In Review" : item.status}
                    </span>
                  </div>
                </div>
              ))
            ) : payments.length > 0 ? (
              payments.slice(0, 4).map((p) => (
                <div
                  key={p._id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {p.membershipName || "Club Fee Payment"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {formatDate(p.paidAt || p.createdAt)} · {p.tranId}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatBDT(p.amount)}
                    </p>
                    <span className="text-[10px] capitalize text-slate-500">
                      {p.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No payment transactions recorded yet.
              </div>
            )}
          </div>
        </section>

        {/* Live Upcoming Events Preview */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Upcoming Club Events</span>
            </h2>
            <button
              type="button"
              onClick={() => switchTab("events")}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View All Events
            </button>
          </div>

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800 flex-1">
            {upcomingEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No upcoming club events published yet.
              </div>
            ) : (
              upcomingEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev._id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {ev.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5 truncate">
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" />
                        {formatDate(ev.targetDate || ev.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchTab("events")}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950 shrink-0 cursor-pointer"
                  >
                    {Number(ev.ticketPrice) > 0
                      ? formatBDT(ev.ticketPrice)
                      : "Free"}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function MemberDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-emerald-700 animate-spin" />
        </div>
      }
    >
      <MemberDashboardInner />
    </Suspense>
  );
}
