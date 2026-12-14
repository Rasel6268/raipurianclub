"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Search,
  Download,
  Eye,
  Users,
  Calendar,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Clock,
  XCircle,
  Wallet,
  Banknote,
  Smartphone,
  Building2,
  ArrowUpDown,
  Plus,
  RefreshCw,
  Trash2,
  X,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  FileText,
  Phone,
  Ban,
} from "lucide-react";
import api from "@/config/api";
import ProtectedRoute from "@/components/ProtectedRoute";

const ITEMS_PER_PAGE = 10;

const STATUS_TABS = [
  { key: "all", label: "All Payments" },
  { key: "success", label: "Completed" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
  { key: "cancelled", label: "Cancelled" },
];

const PAYMENT_METHODS = [
  { value: "bkash", label: "bKash", icon: Smartphone },
  { value: "nagad", label: "Nagad", icon: Smartphone },
  { value: "rocket", label: "Rocket", icon: Wallet },
  { value: "bank", label: "Bank Transfer", icon: Building2 },
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "sslcommerz", label: "SSLCommerz", icon: CreditCard },
  { value: "card", label: "Card", icon: CreditCard },
];

const FEE_CATEGORIES = [
  { value: "membership", label: "Membership Fee" },
  { value: "annual_subscription", label: "Annual Subscription" },
  { value: "quarterly_dues", label: "Quarterly Dues" },
  { value: "monthly_dues", label: "Monthly Dues" },
  { value: "donation", label: "Club Donation" },
  { value: "other", label: "Other Fee" },
];

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
}

function formatDate(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function normalizeMethodKey(raw = "") {
  const key = String(raw || "").trim().toLowerCase();
  if (key === "bikash") return "bkash";
  if (key === "nogod") return "nagad";
  return key || "sslcommerz";
}

function getMethodMeta(raw) {
  const key = normalizeMethodKey(raw);
  const found = PAYMENT_METHODS.find((m) => m.value === key);
  if (found) return found;
  return {
    value: key,
    label: raw ? String(raw) : "Online",
    icon: CreditCard,
  };
}

function getCategoryLabel(cat) {
  return (
    FEE_CATEGORIES.find((c) => c.value === cat)?.label || "Membership Fee"
  );
}

function getStatusMeta(status) {
  switch (status) {
    case "success":
      return {
        label: "Completed",
        icon: CheckCircle2,
        cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
      };
    case "failed":
      return {
        label: "Failed",
        icon: XCircle,
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        icon: Ban,
        cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
      };
    case "pending":
    default:
      return {
        label: "Pending",
        icon: Clock,
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
  }
}

function formatUserAddress(user) {
  const addr = user?.permanentAddress;
  if (!addr) return "Raipur, Lakshmipur";
  const parts = [
    addr.villageOrArea || addr.street,
    addr.upazila || addr.city,
    addr.district || addr.state,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Raipur, Lakshmipur";
}

function csvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

async function copyToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}

// ── External Modal: Record Manual Payment ─────────────────────────────────────
function RecordPaymentModal({ members, isSubmitting, onClose, onSubmit }) {
  const currentYear = new Date().getFullYear();
  const todayIso = new Date().toISOString().slice(0, 10);

  const [memberSearch, setMemberSearch] = useState("");
  const [userId, setUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [status, setStatus] = useState("success");
  const [feeCategory, setFeeCategory] = useState("annual_subscription");
  const [feeYear, setFeeYear] = useState(String(currentYear));
  const [feePeriod, setFeePeriod] = useState(`FY ${currentYear}`);
  const [tranId, setTranId] = useState("");
  const [paidAt, setPaidAt] = useState(todayIso);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return members.slice(0, 50);
    return members
      .filter((m) => {
        return (
          (m.name || "").toLowerCase().includes(q) ||
          (m.email || "").toLowerCase().includes(q) ||
          (m.phone || "").toLowerCase().includes(q) ||
          (m.memberId || "").toLowerCase().includes(q)
        );
      })
      .slice(0, 50);
  }, [members, memberSearch]);

  const selectedMemberObj = useMemo(
    () => members.find((m) => m._id === userId) || null,
    [members, userId]
  );

  const handleSelectMember = (member) => {
    setUserId(member._id);
    if (!amount && member.membership?.amount > 0 && feeCategory === "membership") {
      setAmount(String(member.membership.amount));
    }
  };

  const handleCategoryChange = (nextCat) => {
    setFeeCategory(nextCat);
    if (nextCat === "membership") {
      setFeePeriod("Membership Contribution");
      if (selectedMemberObj?.membership?.amount > 0 && !amount) {
        setAmount(String(selectedMemberObj.membership.amount));
      }
    } else if (nextCat === "annual_subscription") {
      setFeePeriod(`FY ${feeYear || currentYear}`);
    } else if (nextCat === "quarterly_dues") {
      const q = Math.ceil((new Date().getMonth() + 1) / 3);
      setFeePeriod(`Q${q} ${feeYear || currentYear}`);
    } else if (nextCat === "monthly_dues") {
      const mLabel = new Date().toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      setFeePeriod(mLabel);
    } else {
      setFeePeriod("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userId) {
      toast.error("Please select a club member");
      return;
    }
    const parsedAmount = Number(amount);
    if (!parsedAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Enter a valid payment amount in BDT");
      return;
    }

    onSubmit({
      userId,
      amount: parsedAmount,
      paymentMethod,
      status,
      feeCategory,
      feeYear: feeYear ? parseInt(feeYear, 10) : currentYear,
      feePeriod: feePeriod.trim(),
      tranId: tranId.trim(),
      paidAt: paidAt || todayIso,
      membershipType: selectedMemberObj?.membership?.type || "general",
      membershipName:
        feeCategory === "membership" && selectedMemberObj?.membership?.name
          ? selectedMemberObj.membership.name
          : getCategoryLabel(feeCategory),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-payment-title"
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#0B1412] text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Treasury Ledger
            </p>
            <h2
              id="record-payment-title"
              className="text-lg font-semibold text-white mt-0.5"
            >
              Record Member Fee Payment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {/* Member Picker */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Select Registered Member *
            </label>

            {selectedMemberObj ? (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {getInitials(selectedMemberObj.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {selectedMemberObj.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {selectedMemberObj.email}
                      {selectedMemberObj.memberId
                        ? ` · #${selectedMemberObj.memberId}`
                        : ""}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUserId("")}
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 cursor-pointer"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search member by name, email, phone, or Member ID..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
                <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800 bg-white dark:bg-slate-950">
                  {filteredMembers.length === 0 ? (
                    <p className="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                      No matching registered accounts found.
                    </p>
                  ) : (
                    filteredMembers.map((member) => (
                      <button
                        key={member._id}
                        type="button"
                        onClick={() => handleSelectMember(member)}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-900 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {member.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {member.email} · {member.phone || "No phone"}
                          </p>
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 capitalize">
                          {member.memberId || member.membership?.type || "Member"}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payment Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="record-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fee Category
              </label>
              <div className="relative">
                <select
                  id="record-category"
                  value={feeCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                >
                  {FEE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="record-amount"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Amount (৳ BDT) *
                </label>
                {Number(amount) > 0 && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatBDT(amount)}
                  </span>
                )}
              </div>
              <input
                id="record-amount"
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g., 5000"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="record-method"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Payment Method
              </label>
              <div className="relative">
                <select
                  id="record-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="record-status"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Verification Status
              </label>
              <div className="relative">
                <select
                  id="record-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                >
                  <option value="success">Completed (Verified)</option>
                  <option value="pending">Pending Verification</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="record-period"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fee Period / Label
              </label>
              <input
                id="record-period"
                type="text"
                value={feePeriod}
                onChange={(e) => setFeePeriod(e.target.value)}
                placeholder="e.g., FY 2026, Q4 2026, Lifetime"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="record-year"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fee Year
              </label>
              <input
                id="record-year"
                type="number"
                min="2015"
                max="2100"
                value={feeYear}
                onChange={(e) => setFeeYear(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="record-tranid"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Transaction / Receipt ID
              </label>
              <input
                id="record-tranid"
                type="text"
                value={tranId}
                onChange={(e) => setTranId(e.target.value)}
                placeholder="Leave blank to auto-generate"
                className="w-full px-3 py-2 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="record-date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Payment Date
              </label>
              <input
                id="record-date"
                type="date"
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="record-notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Treasurer Notes (optional)
            </label>
            <textarea
              id="record-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Receipt book number, sender mobile digits, or bank branch note..."
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Record Payment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── External Modal: Delete Confirmation ───────────────────────────────────────
function DeletePaymentModal({ payment, isDeleting, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isDeleting]);

  if (!payment) return null;

  const memberName = payment.userId?.name || "this member";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-payment-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200/80 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
            <Trash2 className="w-5 h-5" />
          </div>
          <h2
            id="delete-payment-title"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Delete Payment Record
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Permanently delete transaction{" "}
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {payment.tranId}
            </span>{" "}
            ({formatBDT(payment.amount)}) for{" "}
            <strong className="text-slate-900 dark:text-white">
              {memberName}
            </strong>
            ?
          </p>

          {payment.status === "success" && (
            <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                This payment is currently marked <strong>Completed</strong>.
                Deleting it will also remove it from club revenue totals and the
                member&apos;s payment history.
              </span>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(payment._id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>Delete Record</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── External Modal: Payment Dossier & Reconciliation ──────────────────────────
function PaymentDetailModal({
  payment,
  isUpdating,
  suppressEscape,
  onClose,
  onSaveUpdate,
  onOpenDelete,
}) {
  const [status, setStatus] = useState(payment?.status || "pending");
  const [amount, setAmount] = useState(String(payment?.amount ?? ""));
  const [paymentMethod, setPaymentMethod] = useState(
    normalizeMethodKey(payment?.paymentMethod)
  );
  const [feeCategory, setFeeCategory] = useState(
    payment?.feeCategory || "membership"
  );
  const [feePeriod, setFeePeriod] = useState(payment?.feePeriod || "");
  const [feeYear, setFeeYear] = useState(
    payment?.feeYear ? String(payment.feeYear) : ""
  );
  const [tranId, setTranId] = useState(payment?.tranId || "");
  const [notes, setNotes] = useState(payment?.notes || "");
  const [copiedTran, setCopiedTran] = useState(false);

  useEffect(() => {
    setStatus(payment?.status || "pending");
    setAmount(String(payment?.amount ?? ""));
    setPaymentMethod(normalizeMethodKey(payment?.paymentMethod));
    setFeeCategory(payment?.feeCategory || "membership");
    setFeePeriod(payment?.feePeriod || "");
    setFeeYear(payment?.feeYear ? String(payment.feeYear) : "");
    setTranId(payment?.tranId || "");
    setNotes(payment?.notes || "");
  }, [payment]);

  useEffect(() => {
    if (suppressEscape) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isUpdating) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isUpdating, suppressEscape]);

  if (!payment) return null;

  const user =
    payment.userId && typeof payment.userId === "object" ? payment.userId : null;
  const statusMeta = getStatusMeta(payment.status);
  const StatusIcon = statusMeta.icon;

  const hasChanges =
    status !== payment.status ||
    Number(amount) !== Number(payment.amount) ||
    paymentMethod !== normalizeMethodKey(payment.paymentMethod) ||
    feeCategory !== (payment.feeCategory || "membership") ||
    feePeriod.trim() !== (payment.feePeriod || "") ||
    (feeYear ? Number(feeYear) : null) !== (payment.feeYear || null) ||
    tranId.trim() !== (payment.tranId || "") ||
    notes.trim() !== (payment.notes || "");

  const handleCopyTran = async () => {
    try {
      await copyToClipboard(payment.tranId);
      setCopiedTran(true);
      toast.success("Transaction ID copied");
      setTimeout(() => setCopiedTran(false), 1800);
    } catch {
      toast.error("Unable to copy transaction ID");
    }
  };

  const handleSave = () => {
    const parsedAmount = Number(amount);
    if (!parsedAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Amount must be greater than 0 BDT");
      return;
    }
    onSaveUpdate(payment._id, {
      status,
      amount: parsedAmount,
      paymentMethod,
      feeCategory,
      feePeriod: feePeriod.trim(),
      feeYear: feeYear ? parseInt(feeYear, 10) : null,
      tranId: tranId.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isUpdating && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-detail-title"
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Dark Masthead */}
        <div className="px-5 sm:px-6 py-5 bg-[#0B1412] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-800/70 text-emerald-300 font-semibold text-sm flex items-center justify-center shrink-0">
                {getInitials(user?.name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                  Payment Receipt
                </span>
                {user?.memberId && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/10 text-slate-200 border border-white/10">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    #{user.memberId}
                  </span>
                )}
              </div>
              <h2
                id="payment-detail-title"
                className="text-lg sm:text-xl font-semibold text-white truncate mt-0.5"
              >
                {user?.name || "Registered Member"}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                <button
                  type="button"
                  onClick={handleCopyTran}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors font-mono cursor-pointer"
                >
                  <span>{payment.tranId}</span>
                  {copiedTran ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
                <span>·</span>
                <span>{formatDateTime(payment.paidAt || payment.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusMeta.cls}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              <span>{statusMeta.label}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Member & Audit Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Member Details
              </p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Email</span>
                {user?.email ? (
                  <a
                    href={`mailto:${user.email}`}
                    className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline truncate"
                  >
                    {user.email}
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Phone</span>
                {user?.phone ? (
                  <a
                    href={`tel:${user.phone}`}
                    className="font-medium text-slate-900 dark:text-white tabular-nums"
                  >
                    {user.phone}
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Tier</span>
                <span className="font-medium capitalize text-slate-900 dark:text-white">
                  {user?.membership?.name ||
                    user?.membership?.type ||
                    payment.membershipName ||
                    "Club Member"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  Address
                </span>
                <span className="font-medium text-slate-900 dark:text-white text-right truncate max-w-[200px]">
                  {formatUserAddress(user)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Audit &amp; Gateway Info
              </p>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  Recorded On
                </span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {formatDateTime(payment.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  Paid At
                </span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {payment.paidAt ? formatDateTime(payment.paidAt) : "Not paid"}
                </span>
              </div>
              {payment.recordedBy?.name && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Recorded By
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {payment.recordedBy.name}
                  </span>
                </div>
              )}
              {payment.verifiedBy?.name && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Verified By
                  </span>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">
                    {payment.verifiedBy.name}
                  </span>
                </div>
              )}
              {payment.bankTranId && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Bank Ref
                  </span>
                  <span className="font-mono text-slate-900 dark:text-white truncate max-w-[160px]">
                    {payment.bankTranId}
                  </span>
                </div>
              )}
              {payment.cardType && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Card / Channel
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {payment.cardType}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Reconciliation Editor */}
          <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Reconciliation &amp; Ledger Details
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="edit-status"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Status
                </label>
                <div className="relative">
                  <select
                    id="edit-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    <option value="success">Completed (Verified)</option>
                    <option value="pending">Pending Verification</option>
                    <option value="failed">Failed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-amount"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Amount (৳ BDT)
                </label>
                <input
                  id="edit-amount"
                  type="number"
                  min="1"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-method"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Payment Method
                </label>
                <div className="relative">
                  <select
                    id="edit-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Fee Category
                </label>
                <div className="relative">
                  <select
                    id="edit-category"
                    value={feeCategory}
                    onChange={(e) => setFeeCategory(e.target.value)}
                    className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    {FEE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-period"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Fee Period
                </label>
                <input
                  id="edit-period"
                  type="text"
                  value={feePeriod}
                  onChange={(e) => setFeePeriod(e.target.value)}
                  placeholder="e.g., FY 2026"
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-year"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Fee Year
                </label>
                <input
                  id="edit-year"
                  type="number"
                  min="2015"
                  max="2100"
                  value={feeYear}
                  onChange={(e) => setFeeYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-tranid"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Transaction / Receipt ID
                </label>
                <input
                  id="edit-tranid"
                  type="text"
                  value={tranId}
                  onChange={(e) => setTranId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="edit-notes"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Treasurer Notes
                </label>
                <textarea
                  id="edit-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add verification reference or internal note..."
                  className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onOpenDelete(payment)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {payment.status === "pending" && !hasChanges && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() =>
                  onSaveUpdate(payment._id, { status: "success" })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Verify &amp; Mark Completed</span>
              </button>
            )}

            {hasChanges && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>Save Changes</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
function MemberFeeContent() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  const [showRecordModal, setShowRecordModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeRowId, setActiveRowId] = useState(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Reset pagination on filter/sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    debouncedSearch,
    statusFilter,
    methodFilter,
    categoryFilter,
    yearFilter,
    sortBy,
    sortOrder,
  ]);

  // Fetch filtered member fee payments + global stats
  const {
    data: paymentsPayload,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "admin-member-fees",
      {
        status: statusFilter,
        paymentMethod: methodFilter,
        feeCategory: categoryFilter,
        year: yearFilter,
        search: debouncedSearch,
      },
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (methodFilter !== "all") params.append("paymentMethod", methodFilter);
      if (categoryFilter !== "all") params.append("feeCategory", categoryFilter);
      if (yearFilter !== "all") params.append("year", yearFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const qs = params.toString();
      const res = await api.get(`/payment/all${qs ? `?${qs}` : ""}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to load fee payments");
      }
      return {
        payments: Array.isArray(res.data?.data) ? res.data.data : [],
        stats: res.data?.stats || {
          totalCollected: 0,
          pendingAmount: 0,
          totalTransactions: 0,
          uniquePayers: 0,
          successCount: 0,
          pendingCount: 0,
          failedCount: 0,
          cancelledCount: 0,
          availableYears: [],
        },
      };
    },
    placeholderData: (prev) => prev,
  });

  // Fetch registered members for the Record Payment picker
  const { data: usersPayload } = useQuery({
    queryKey: ["admin-all-members"],
    queryFn: async () => {
      const res = await api.get("/auth/all_users");
      return res.data;
    },
    staleTime: 60_000,
  });

  const membersList = useMemo(() => {
    const raw =
      usersPayload?.data ||
      usersPayload?.users ||
      (Array.isArray(usersPayload) ? usersPayload : []);
    return [...raw].sort((a, b) =>
      String(a.name || "").localeCompare(String(b.name || ""))
    );
  }, [usersPayload]);

  const rawPayments = paymentsPayload?.payments || [];
  const stats = paymentsPayload?.stats || {
    totalCollected: 0,
    pendingAmount: 0,
    totalTransactions: 0,
    uniquePayers: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
    cancelledCount: 0,
    availableYears: [],
  };

  // Client-side sort on the filtered dataset
  const sortedPayments = useMemo(() => {
    const copy = [...rawPayments];
    copy.sort((a, b) => {
      if (sortBy === "amount") {
        const diff = (Number(a.amount) || 0) - (Number(b.amount) || 0);
        return sortOrder === "desc" ? -diff : diff;
      }
      if (sortBy === "name") {
        const nameA = a.userId?.name || "";
        const nameB = b.userId?.name || "";
        const cmp = nameA.localeCompare(nameB);
        return sortOrder === "desc" ? -cmp : cmp;
      }
      const dateA = new Date(a.paidAt || a.createdAt || 0).getTime();
      const dateB = new Date(b.paidAt || b.createdAt || 0).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });
    return copy;
  }, [rawPayments, sortBy, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedPayments.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPayments = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return sortedPayments.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedPayments, safePage]);

  const invalidateAllCaches = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-member-fees"] });
    queryClient.invalidateQueries({ queryKey: ["admin-all-members"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const recordMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/payment/record", payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to record payment");
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Payment recorded");
      setShowRecordModal(false);
      invalidateAllCaches();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not record payment"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await api.put(`/payment/${id}`, payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to update payment");
      }
      return res.data;
    },
    onMutate: ({ id }) => {
      setActiveRowId(id);
    },
    onSuccess: (res, variables) => {
      toast.success(res.message || "Payment updated");
      if (selectedPayment && selectedPayment._id === variables.id && res.data) {
        setSelectedPayment(res.data);
      }
      invalidateAllCaches();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not update payment"
      );
    },
    onSettled: () => {
      setActiveRowId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/payment/${id}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to delete payment");
      }
      return res.data;
    },
    onMutate: (id) => {
      setActiveRowId(id);
    },
    onSuccess: (res, id) => {
      toast.success(res.message || "Payment record deleted");
      if (selectedPayment && selectedPayment._id === id) {
        setSelectedPayment(null);
      }
      setDeleteTarget(null);
      invalidateAllCaches();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not delete payment record"
      );
    },
    onSettled: () => {
      setActiveRowId(null);
    },
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const handleExportCsv = () => {
    if (sortedPayments.length === 0) {
      toast.error("No fee payments to export");
      return;
    }

    const headers = [
      "Transaction ID",
      "Member Name",
      "Member ID",
      "Email",
      "Phone",
      "Fee Category",
      "Description",
      "Period",
      "Year",
      "Amount (BDT)",
      "Payment Method",
      "Status",
      "Paid Date",
      "Notes",
    ];

    const rows = sortedPayments.map((p) => {
      const u = p.userId && typeof p.userId === "object" ? p.userId : null;
      return [
        p.tranId || "",
        u?.name || "",
        u?.memberId || "",
        u?.email || "",
        u?.phone || "",
        getCategoryLabel(p.feeCategory),
        p.membershipName || "",
        p.feePeriod || "",
        p.feeYear ||
          new Date(p.paidAt || p.createdAt).getFullYear() ||
          "",
        Number(p.amount) || 0,
        getMethodMeta(p.paymentMethod).label,
        getStatusMeta(p.status).label,
        p.paidAt
          ? new Date(p.paidAt).toISOString()
          : p.createdAt
          ? new Date(p.createdAt).toISOString()
          : "",
        p.notes || "",
      ]
        .map(csvCell)
        .join(",");
    });

    const csvContent = [headers.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `raipurian-member-fees-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${sortedPayments.length} fee records`);
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    statusFilter !== "all" ||
    methodFilter !== "all" ||
    categoryFilter !== "all" ||
    yearFilter !== "all";

  const clearFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setMethodFilter("all");
    setCategoryFilter("all");
    setYearFilter("all");
    setCurrentPage(1);
  };

  const getTabCount = (key) => {
    switch (key) {
      case "success":
        return stats.successCount;
      case "pending":
        return stats.pendingCount;
      case "failed":
        return stats.failedCount;
      case "cancelled":
        return stats.cancelledCount;
      case "all":
      default:
        return stats.totalTransactions;
    }
  };

  if (isLoading && !paymentsPayload) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            />
          ))}
        </div>
        <div className="h-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800" />
      </div>
    );
  }

  if (isError && !paymentsPayload) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Member Fee Ledger
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          {error?.response?.data?.message ||
            error?.message ||
            "Please check your backend server and try again."}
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

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Treasury &amp; Subscriptions
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Member Fee Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Monitor membership contributions, verify MFS and bank transfers, and
            record Raipurian Club dues in Bangladeshi Taka (৳).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh ledger"
            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                isFetching
                  ? "animate-spin text-emerald-700 dark:text-emerald-400"
                  : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowRecordModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Total Collected
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1 truncate">
              {formatBDT(stats.totalCollected)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.successCount} verified{" "}
              {stats.successCount === 1 ? "payment" : "payments"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Verified Payers
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.uniquePayers}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.totalTransactions} total ledger entries
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Pending Review
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.pendingCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate tabular-nums">
              {stats.pendingAmount > 0
                ? `${formatBDT(stats.pendingAmount)} pending`
                : "No pending dues"}
            </p>
          </div>
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              stats.pendingCount > 0
                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400"
                : "bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-500 dark:text-slate-400"
            }`}
          >
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Failed / Cancelled
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.failedCount + stats.cancelledCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.failedCount} failed · {stats.cancelledCount} cancelled
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0">
            <XCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filters & Status Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {getTabCount(tab.key)}
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search member, email, phone, Member ID, or TXN ID..."
              className="w-full pl-9 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="relative md:col-span-3">
            <select
              aria-label="Filter by payment method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              <option value="all">All Payment Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative md:col-span-2">
            <select
              aria-label="Filter by fee category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              <option value="all">All Categories</option>
              {FEE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative md:col-span-2">
            <select
              aria-label="Filter by fee year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              <option value="all">All Years</option>
              {(stats.availableYears || []).map((yr) => (
                <option key={yr} value={String(yr)}>
                  {yr}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {sortedPayments.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto mb-3.5">
            <Wallet className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No Member Fee Payments Found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {hasActiveFilters
              ? "No transactions match your current filters. Clear filters to view all recorded payments."
              : "Online SSLCommerz membership checkouts and manually recorded club dues will appear here."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowRecordModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record First Payment</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-950/70 border-b border-slate-200/80 dark:border-slate-800">
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => handleSort("name")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <span>Member</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Fee &amp; Period
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => handleSort("amount")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <span>Amount</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Method &amp; Ref
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      <button
                        type="button"
                        onClick={() => handleSort("date")}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <span>Status &amp; Date</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {paginatedPayments.map((payment) => {
                    const user =
                      payment.userId && typeof payment.userId === "object"
                        ? payment.userId
                        : null;
                    const methodMeta = getMethodMeta(payment.paymentMethod);
                    const MethodIcon = methodMeta.icon;
                    const statusMeta = getStatusMeta(payment.status);
                    const StatusIcon = statusMeta.icon;
                    const isRowBusy = activeRowId === payment._id;
                    const displayYear =
                      payment.feeYear ||
                      new Date(payment.paidAt || payment.createdAt).getFullYear();

                    return (
                      <tr
                        key={payment._id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Member */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-start gap-3">
                            {user?.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt={user.name}
                                className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                {getInitials(user?.name)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPayment(payment)}
                                  className="text-sm font-semibold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 text-left truncate cursor-pointer"
                                >
                                  {user?.name || "Registered Member"}
                                </button>
                                {user?.memberId && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                                    #{user.memberId}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {user?.email || "—"}
                              </p>
                              {user?.phone && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                  {user.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Fee & Period */}
                        <td className="py-3.5 px-4 align-top">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {payment.membershipName ||
                              getCategoryLabel(payment.feeCategory)}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {getCategoryLabel(payment.feeCategory)}
                            {payment.feePeriod
                              ? ` · ${payment.feePeriod}`
                              : displayYear
                              ? ` · ${displayYear}`
                              : ""}
                          </p>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-4 align-top">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                            {formatBDT(payment.amount)}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                            {payment.currency || "BDT"}
                          </p>
                        </td>

                        {/* Method & Ref */}
                        <td className="py-3.5 px-4 align-top">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                            <MethodIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>{methodMeta.label}</span>
                          </span>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 truncate max-w-[180px]">
                            {payment.tranId}
                          </p>
                        </td>

                        {/* Status & Date */}
                        <td className="py-3.5 px-4 align-top">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusMeta.cls}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span>{statusMeta.label}</span>
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                            {formatDate(payment.paidAt || payment.createdAt)}
                          </p>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedPayment(payment)}
                              title="Inspect & reconcile payment"
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {payment.status === "pending" && (
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() =>
                                  updateMutation.mutate({
                                    id: payment._id,
                                    payload: { status: "success" },
                                  })
                                }
                                title="Verify & mark completed"
                                className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer disabled:opacity-50"
                              >
                                {isRowBusy ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4" />
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => setDeleteTarget(payment)}
                              title="Delete payment record"
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:hidden">
            {paginatedPayments.map((payment) => {
              const user =
                payment.userId && typeof payment.userId === "object"
                  ? payment.userId
                  : null;
              const methodMeta = getMethodMeta(payment.paymentMethod);
              const MethodIcon = methodMeta.icon;
              const statusMeta = getStatusMeta(payment.status);
              const StatusIcon = statusMeta.icon;
              const isRowBusy = activeRowId === payment._id;

              return (
                <div
                  key={payment._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {user?.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt={user.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0">
                            {getInitials(user?.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {user?.name || "Registered Member"}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {user?.email || "—"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${statusMeta.cls}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3 grid grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Amount
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          {formatBDT(payment.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Method
                        </p>
                        <p className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                          <MethodIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          <span>{methodMeta.label}</span>
                        </p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Transaction ID
                        </p>
                        <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300 truncate mt-0.5">
                          {payment.tranId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      {user?.phone ? (
                        <a
                          href={`tel:${user.phone}`}
                          className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-400 tabular-nums"
                        >
                          <Phone className="w-3 h-3" />
                          {user.phone}
                        </a>
                      ) : (
                        <span className="truncate">
                          {getCategoryLabel(payment.feeCategory)}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3" />
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(payment)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {payment.status === "pending" && (
                        <button
                          type="button"
                          disabled={isRowBusy}
                          onClick={() =>
                            updateMutation.mutate({
                              id: payment._id,
                              payload: { status: "success" },
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isRowBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>Verify</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => setDeleteTarget(payment)}
                        aria-label="Delete payment"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Showing{" "}
                <span className="font-medium text-slate-900 dark:text-white">
                  {(safePage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                –
                <span className="font-medium text-slate-900 dark:text-white">
                  {Math.min(safePage * ITEMS_PER_PAGE, sortedPayments.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-slate-900 dark:text-white">
                  {sortedPayments.length}
                </span>{" "}
                records
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                <span className="px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage === totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {showRecordModal && (
        <RecordPaymentModal
          members={membersList}
          isSubmitting={recordMutation.isPending}
          onClose={() => setShowRecordModal(false)}
          onSubmit={(payload) => recordMutation.mutate(payload)}
        />
      )}

      {selectedPayment && (
        <PaymentDetailModal
          payment={selectedPayment}
          isUpdating={
            updateMutation.isPending && activeRowId === selectedPayment._id
          }
          suppressEscape={Boolean(deleteTarget)}
          onClose={() => setSelectedPayment(null)}
          onSaveUpdate={(id, payload) => updateMutation.mutate({ id, payload })}
          onOpenDelete={(p) => setDeleteTarget(p)}
        />
      )}

      {deleteTarget && (
        <DeletePaymentModal
          payment={deleteTarget}
          isDeleting={
            deleteMutation.isPending && activeRowId === deleteTarget._id
          }
          onClose={() => setDeleteTarget(null)}
          onConfirm={(id) => deleteMutation.mutate(id)}
        />
      )}
    </div>
  );
}

export default function MemberFeePage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <MemberFeeContent />
    </ProtectedRoute>
  );
}
