// components/admin/ClubDashboard.jsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  Calendar,
  DollarSign,
  Heart,
  UserCheck,
  UserPlus,
  Clock,
  Check,
  X,
  RefreshCw,
  Plus,
  CalendarDays,
  Shield,
  ChevronRight,
  ArrowRight,
  MapPin,
  AlertCircle,
  Loader2,
  FileCheck,
} from "lucide-react";
import api from "@/config/api";
import { useAuth } from "@/context/AuthContext";

const RANGE_OPTIONS = [
  { id: "today", label: "Today" },
  { id: "week", label: "7 Days" },
  { id: "month", label: "30 Days" },
  { id: "year", label: "1 Year" },
  { id: "all", label: "All Time" },
];

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
}

function formatRelativeTime(iso) {
  if (!iso) return "";
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatEventDateParts(targetDate, fallbackDate) {
  const dt = targetDate ? new Date(targetDate) : fallbackDate ? new Date(fallbackDate) : null;
  if (dt && !Number.isNaN(dt.getTime())) {
    return {
      month: dt.toLocaleDateString("en-US", { month: "short" }),
      day: String(dt.getDate()).padStart(2, "0"),
    };
  }
  const parts = String(fallbackDate || "TBA").split(" ");
  return {
    month: (parts[0] || "TBA").slice(0, 3),
    day: (parts[1] || "--").replace(",", ""),
  };
}

const ACTIVITY_ICONS = {
  application: UserCheck,
  member: Shield,
  payment: DollarSign,
  event: Calendar,
  event_request: UserPlus,
  interest: Heart,
};

const ClubDashboard = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [timeRange, setTimeRange] = useState("month");
  const [queueTab, setQueueTab] = useState("applications"); // "applications" | "eventRequests" | "interests"
  const [breakdownView, setBreakdownView] = useState("directory"); // "directory" | "tiers"
  const [busyActionId, setBusyActionId] = useState(null);

  const {
    data: summary,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-dashboard", "summary", timeRange],
    queryFn: async () => {
      const res = await api.get(`/dashboard/summary?range=${timeRange}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to load dashboard data");
      }
      return res.data.data;
    },
    staleTime: 20_000,
    retry: 1,
  });

  // Live inline Approve / Reject for pending Membership Applications
  const reviewApplicationMutation = useMutation({
    mutationFn: async ({ userId, status }) => {
      const res = await api.put(`/auth/review-user/${userId}`, {
        status,
        reviewedAt: new Date().toISOString(),
        reviewedBy: user?._id || "",
        reviewedName: user?.name || "Admin",
      });
      return res.data;
    },
    onMutate: ({ userId }) => setBusyActionId(`app-${userId}`),
    onSuccess: (_, { status }) => {
      toast.success(
        status === "approved"
          ? "Membership application approved."
          : "Membership application rejected."
      );
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Could not update application status."
      );
    },
    onSettled: () => setBusyActionId(null),
  });

  // Live inline Approve / Reject for pending Event Join Requests
  const reviewEventRequestMutation = useMutation({
    mutationFn: async ({ requestId, status }) => {
      const res = await api.put(`/events/requests/${requestId}`, { status });
      return res.data;
    },
    onMutate: ({ requestId }) => setBusyActionId(`evreq-${requestId}`),
    onSuccess: (_, { status }) => {
      toast.success(
        status === "approved"
          ? "Event join request approved."
          : "Event join request rejected."
      );
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Could not update event request."
      );
    },
    onSettled: () => setBusyActionId(null),
  });

  const handleRefresh = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard", "shell"] });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse" />
          <div className="lg:col-span-4 h-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !summary) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Live Dashboard Data
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
          {error?.response?.data?.message ||
            error?.message ||
            "Could not connect to the dashboard analytics endpoint. Ensure your backend server is running and restarted with the latest /dashboard route."}
        </p>
        <button
          type="button"
          onClick={handleRefresh}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const {
    kpis,
    directoryBreakdown,
    registeredTierBreakdown,
    monthlyRevenue,
    upcomingEvents,
    pendingApplicationsQueue,
    pendingEventRequestsQueue,
    recentInterestsQueue,
    recentActivity,
    generatedAt,
  } = summary;

  const activeRangeLabel =
    RANGE_OPTIONS.find((r) => r.id === timeRange)?.label || "30 Days";

  const maxMonthlyRevenue = Math.max(
    ...monthlyRevenue.map((m) => m.total),
    1
  );
  const totalSixMonthRevenue = monthlyRevenue.reduce(
    (sum, m) => sum + m.total,
    0
  );

  const activeBreakdownRows =
    breakdownView === "directory"
      ? directoryBreakdown
      : registeredTierBreakdown;

  const quickOperations = [
    {
      title: "Review Applications",
      desc: `${kpis.applications.pending} awaiting decision`,
      icon: FileCheck,
      href: "/application",
    },
    {
      title: "Members Management",
      desc: `${kpis.members.officialDirectoryCount} directory records`,
      icon: Shield,
      href: "/member_manage",
    },
    {
      title: "Interest CRM",
      desc: `${kpis.interests.newCount} new inquiries`,
      icon: Heart,
      href: "/interest-persons",
    },
    {
      title: "Create Club Event",
      desc: `${kpis.events.upcoming} scheduled upcoming`,
      icon: CalendarDays,
      href: "/events/add",
    },
  ];

  const totalPendingReviews =
    kpis.applications.pending + kpis.events.pendingRequests;

  return (
    <div className="space-y-6">
      {/* Executive Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
              Administration · Live Database Overview
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
              Executive Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Synced from MongoDB ·{" "}
              {generatedAt
                ? new Date(generatedAt).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Live"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Functional Time Range Selector */}
            <div
              role="group"
              aria-label="Filter dashboard time period"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-x-auto max-w-full"
            >
              {RANGE_OPTIONS.map((opt) => {
                const isActive = timeRange === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeRange(opt.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isFetching}
              title="Refresh live statistics"
              aria-label="Refresh live statistics"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isFetching ? "animate-spin text-emerald-700 dark:text-emerald-400" : ""}`}
              />
            </button>

            <Link
              href="/events/add"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Event</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Primary Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Registered Members & Directory */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Registered Accounts
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
              {kpis.members.totalUsers}
            </span>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
              +{kpis.members.newInRange} ({activeRangeLabel})
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {kpis.members.approvedUsers} approved ·{" "}
              {kpis.members.officialDirectoryCount} directory
            </span>
            <Link
              href="/member_manage"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Manage <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 2: Live Fee Collection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Fee Collection
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 min-w-0">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
              {formatBDT(kpis.finance.totalRevenue)}
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums truncate">
              {formatBDT(kpis.finance.periodRevenue)} in {activeRangeLabel.toLowerCase()} ·{" "}
              {kpis.finance.successCount} paid
            </span>
            <Link
              href="/member-fee"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 shrink-0 ml-2"
            >
              Ledger <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 3: Live Events */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Club Events
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
              {kpis.events.upcoming}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              upcoming / {kpis.events.total} total
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {kpis.events.totalRegistrations} seats · {kpis.events.pendingRequests} pending
            </span>
            <Link
              href="/events/all"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Events <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* KPI 4: Pending Reviews & Leads */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Pending Reviews
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
              {totalPendingReviews}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              + {kpis.interests.newCount} new leads
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {kpis.applications.pending} apps · {kpis.events.pendingRequests} event reqs
            </span>
            <Link
              href="/application"
              className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              Review <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Operations Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {quickOperations.map((op) => {
          const Icon = op.icon;
          return (
            <Link
              key={op.href}
              href={op.href}
              className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-700/40 dark:hover:border-emerald-500/40 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {op.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {op.desc}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors shrink-0" />
            </Link>
          );
        })}
      </div>

      {/* Main 12-Column Analytics & Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Action Queues, Revenue Trend, Upcoming Events */}
        <div className="lg:col-span-8 space-y-6">
          {/* Actionable Pending Review Queues */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Action Queues
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Review live database submissions directly from the console
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Admin action queues"
                className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 self-start sm:self-auto"
              >
                {[
                  {
                    id: "applications",
                    label: "Applications",
                    count: kpis.applications.pending,
                  },
                  {
                    id: "eventRequests",
                    label: "Event Requests",
                    count: kpis.events.pendingRequests,
                  },
                  {
                    id: "interests",
                    label: "Join Leads",
                    count: kpis.interests.newCount,
                  },
                ].map((tab) => {
                  const active = queueTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setQueueTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="text-[11px] tabular-nums text-slate-400 dark:text-slate-500">
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab 1: Pending Membership Applications */}
            {queueTab === "applications" && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingApplicationsQueue.length === 0 ? (
                  <div className="p-8 text-center">
                    <UserCheck className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No pending membership applications
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      New member registrations from /register will appear here automatically.
                    </p>
                  </div>
                ) : (
                  pendingApplicationsQueue.map((app) => {
                    const isRowBusy = busyActionId === `app-${app.id}`;
                    return (
                      <div
                        key={app.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {app.name}
                            </p>
                            {app.memberId && (
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {app.memberId}
                              </span>
                            )}
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
                              {app.membershipName}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                            {app.email} · {app.phone} ·{" "}
                            {formatRelativeTime(app.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() =>
                              reviewApplicationMutation.mutate({
                                userId: app.id,
                                status: "approved",
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {isRowBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() =>
                              reviewApplicationMutation.mutate({
                                userId: app.id,
                                status: "rejected",
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
                <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-950/40 flex justify-end">
                  <Link
                    href="/application"
                    className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open Full Applications Queue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Tab 2: Pending Event Join Requests */}
            {queueTab === "eventRequests" && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingEventRequestsQueue.length === 0 ? (
                  <div className="p-8 text-center">
                    <Calendar className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No pending event join requests
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Member requests submitted from /events will show up here.
                    </p>
                  </div>
                ) : (
                  pendingEventRequestsQueue.map((reqItem) => {
                    const isRowBusy = busyActionId === `evreq-${reqItem.id}`;
                    return (
                      <div
                        key={reqItem.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {reqItem.applicantName}
                            </p>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                              {reqItem.numberOfTickets} seat
                              {reqItem.numberOfTickets > 1 ? "s" : ""}
                            </span>
                            {reqItem.amount > 0 && (
                              <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {formatBDT(reqItem.amount)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                            {reqItem.eventName} ·{" "}
                            {formatRelativeTime(reqItem.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() =>
                              reviewEventRequestMutation.mutate({
                                requestId: reqItem.id,
                                status: "approved",
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {isRowBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() =>
                              reviewEventRequestMutation.mutate({
                                requestId: reqItem.id,
                                status: "rejected",
                              })
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
                <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-950/40 flex justify-end">
                  <Link
                    href="/events/requests"
                    className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Manage All Event Requests</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Tab 3: Interest to Join Leads */}
            {queueTab === "interests" && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentInterestsQueue.length === 0 ? (
                  <div className="p-8 text-center">
                    <Heart className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No active join inquiries
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Prospective member inquiries submitted at /interest appear here.
                    </p>
                  </div>
                ) : (
                  recentInterestsQueue.map((lead) => (
                    <div
                      key={lead.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {lead.name}
                          </p>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 capitalize">
                            {lead.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                          {lead.profession || "Prospective member"} · {lead.email}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {formatRelativeTime(lead.createdAt)}
                      </span>
                    </div>
                  ))
                )}
                <div className="px-5 py-3 bg-slate-50/60 dark:bg-slate-950/40 flex justify-end">
                  <Link
                    href="/interest-persons"
                    className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open Interest CRM</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* 6-Month Live Fee Collection Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Monthly Revenue Trend
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Completed SSLCommerz &amp; contribution payments over the last 6 months
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                  {formatBDT(totalSixMonthRevenue)}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  6-month completed total
                </p>
              </div>
            </div>

            {totalSixMonthRevenue === 0 ? (
              <div className="py-10 rounded-xl bg-slate-50/80 dark:bg-slate-950/50 border border-dashed border-slate-200 dark:border-slate-800 text-center">
                <DollarSign className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No completed payments recorded in the last 6 months
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {kpis.finance.pendingCount > 0
                    ? `${kpis.finance.pendingCount} pending transaction(s) totaling ${formatBDT(kpis.finance.pendingAmount)}.`
                    : "Completed member fee transactions will populate this chart automatically."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
                {monthlyRevenue.map((bucket) => {
                  const pct = Math.max(
                    bucket.total > 0 ? Math.round((bucket.total / maxMonthlyRevenue) * 100) : 4,
                    4
                  );
                  return (
                    <div
                      key={bucket.key}
                      className="flex flex-col items-center h-full justify-end gap-2 group"
                    >
                      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums truncate max-w-full">
                        {bucket.total > 0 ? formatBDT(bucket.total) : "৳0"}
                      </span>
                      <div className="w-full max-w-[44px] flex-1 flex items-end bg-slate-100 dark:bg-slate-800/60 rounded-t-md overflow-hidden">
                        <div
                          className={`w-full rounded-t-md transition-all duration-300 ${
                            bucket.total > 0
                              ? "bg-emerald-700 dark:bg-emerald-500"
                              : "bg-slate-200 dark:bg-slate-700"
                          }`}
                          style={{ height: `${pct}%` }}
                          title={`${bucket.label} ${bucket.year}: ${formatBDT(bucket.total)} (${bucket.count} payments)`}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {bucket.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Club Events */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Upcoming Club Events
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Published upcoming gatherings from the Events database
                </p>
              </div>
              <Link
                href="/events/all"
                className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingEvents.length === 0 ? (
                <div className="p-8 text-center">
                  <Calendar className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    No upcoming published events
                  </p>
                  <Link
                    href="/events/add"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline mt-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Schedule a new event</span>
                  </Link>
                </div>
              ) : (
                upcomingEvents.map((evt) => {
                  const { month, day } = formatEventDateParts(
                    evt.targetDate,
                    evt.date
                  );
                  return (
                    <div
                      key={evt.id}
                      className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] font-semibold uppercase text-emerald-700 dark:text-emerald-400 leading-none">
                            {month}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5 leading-none">
                            {day}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {evt.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            <span className="inline-flex items-center gap-1 truncate max-w-[220px]">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{evt.location}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Users className="w-3 h-3 shrink-0" />
                              <span>
                                {evt.registeredCount}
                                {evt.capacity ? ` / ${evt.capacity}` : ""} registered
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-medium capitalize bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {evt.eventType}
                        </span>
                        <Link
                          href="/events/all"
                          className="px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          Manage
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Live Membership Distribution & Real Activity Timeline */}
        <div className="lg:col-span-4 space-y-6">
          {/* Dynamic Membership Breakdown */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Member Distribution
              </h2>
              <div className="inline-flex p-0.5 rounded-md bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setBreakdownView("directory")}
                  className={`px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
                    breakdownView === "directory"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Directory
                </button>
                <button
                  type="button"
                  onClick={() => setBreakdownView("tiers")}
                  className={`px-2 py-1 rounded font-medium transition-colors cursor-pointer ${
                    breakdownView === "tiers"
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  Tiers
                </button>
              </div>
            </div>

            <div className="space-y-3.5">
              {activeBreakdownRows.map((row) => (
                <div key={row.key}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {row.label}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {row.count}
                      </strong>{" "}
                      ({row.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-700 dark:bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {breakdownView === "directory"
                  ? `${kpis.members.officialDirectoryCount} assigned directory roles`
                  : `${kpis.members.totalUsers} total accounts`}
              </span>
              <Link
                href="/member_manage"
                className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                Directory →
              </Link>
            </div>
          </div>

          {/* Live Recent Club Activity Feed */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Recent Club Activity
              </h2>
              <span className="text-[11px] text-slate-400">Live log</span>
            </div>

            {recentActivity.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                No recent activity recorded yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {recentActivity.map((act) => {
                  const Icon = ACTIVITY_ICONS[act.category] || Users;
                  return (
                    <Link
                      key={act.id}
                      href={act.href}
                      className="flex items-start gap-3 group"
                    >
                      <div className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-xs font-medium text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {act.title}
                          </p>
                          <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                            {formatRelativeTime(act.timestamp)}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {act.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClubDashboard;
