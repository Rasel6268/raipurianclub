"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Wallet,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Smartphone,
  Building2,
  Banknote,
  Copy,
  Check,
  Printer,
  X,
  Plus,
  Loader2,
  Receipt,
  Calendar,
  ChevronDown,
  Ban,
  ArrowUpRight,
  ShieldCheck,
  Lock,
  RefreshCw,
} from "lucide-react";
import api from "@/config/api";
import { useAuth } from "@/context/AuthContext";

const HISTORY_FILTERS = [
  { key: "all", label: "All Records" },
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
  { value: "cash", label: "Club Office Cash", icon: Banknote },
];

const FEE_CATEGORY_OPTIONS = [
  { value: "membership", label: "Membership Contribution" },
  { value: "annual_subscription", label: "Annual Subscription" },
  { value: "quarterly_dues", label: "Quarterly Dues" },
  { value: "monthly_dues", label: "Monthly Club Dues" },
  { value: "donation", label: "Club Welfare Donation" },
  { value: "other", label: "Other Club Fee" },
];

const SSL_CHANNELS = [
  "bKash",
  "Nagad",
  "Rocket",
  "VISA",
  "MasterCard",
  "AMEX",
  "Bank",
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

function getCategoryLabel(cat) {
  if (cat === "event_ticket") return "Event Ticket";
  if (cat === "bundle") return "Combined Dues";
  return (
    FEE_CATEGORY_OPTIONS.find((c) => c.value === cat)?.label ||
    "Club Contribution"
  );
}

function getMethodMeta(raw = "") {
  const key = String(raw || "").trim().toLowerCase();
  const normalized =
    key === "bikash" ? "bkash" : key === "nogod" ? "nagad" : key;
  const found = PAYMENT_METHODS.find((m) => m.value === normalized);
  if (found) return found;
  if (normalized === "sslcommerz") {
    return { value: "sslcommerz", label: "SSLCommerz", icon: CreditCard };
  }
  if (normalized === "card") {
    return { value: "card", label: "Card (SSLCommerz)", icon: CreditCard };
  }
  return {
    value: normalized || "online",
    label: raw ? String(raw) : "Online",
    icon: CreditCard,
  };
}

function getUnpaidStatusBadge(status) {
  switch (status) {
    case "overdue":
      return {
        label: "Overdue",
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "failed":
      return {
        label: "Failed · Retry",
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "pending":
      return {
        label: "Pending Verification",
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
    case "unpaid":
    default:
      return {
        label: "Unpaid",
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
  }
}

function getHistoryStatusMeta(status) {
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

async function copyText(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(el);
  return ok;
}

// ── External Modal: SSLCommerz Production Checkout Confirmation ───────────────
function SSLCommerzCheckoutModal({
  config,
  gateway,
  isRedirecting,
  onClose,
  onConfirm,
}) {
  const currentYear = new Date().getFullYear();
  const isCustom = config?.payMode === "custom";

  const [customAmount, setCustomAmount] = useState("");
  const [customCategory, setCustomCategory] = useState("annual_subscription");
  const [customPeriod, setCustomPeriod] = useState(`FY ${currentYear}`);
  const [customNotes, setCustomNotes] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isRedirecting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isRedirecting]);

  if (!config) return null;

  const isSandbox = (gateway?.mode || "sandbox") !== "live";
  const items = Array.isArray(config.items) ? config.items : [];
  const totalAmount = isCustom
    ? Number(customAmount) || 0
    : items.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isCustom) {
      const parsed = Number(customAmount);
      if (!parsed || Number.isNaN(parsed) || parsed < 10) {
        toast.error("Minimum SSLCommerz online payment amount is ৳10");
        return;
      }
      onConfirm({
        payMode: "custom",
        amount: parsed,
        feeCategory: customCategory,
        feePeriod: customPeriod.trim(),
        feeYear: currentYear,
        membershipName: getCategoryLabel(customCategory),
        notes: customNotes.trim(),
      });
      return;
    }

    if (config.payMode === "all_unpaid") {
      onConfirm({ payMode: "all_unpaid" });
      return;
    }

    onConfirm({
      payMode: "item",
      itemId: config.itemId,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isRedirecting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ssl-checkout-title"
        className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Masthead */}
        <div className="px-5 sm:px-6 py-4 bg-[#0B1412] text-white flex items-start justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                SSLCommerz Gateway
              </span>
              {isSandbox && (
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Sandbox Mode
                </span>
              )}
            </div>
            <h2
              id="ssl-checkout-title"
              className="text-lg font-semibold text-white mt-0.5"
            >
              {config.title || "Online Payment Checkout"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isRedirecting}
            aria-label="Close checkout"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {isCustom ? (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="ssl-custom-cat"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Payment Category
                  </label>
                  <div className="relative">
                    <select
                      id="ssl-custom-cat"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                      className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                    >
                      {FEE_CATEGORY_OPTIONS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ssl-custom-amount"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Amount (৳ BDT) *
                  </label>
                  <input
                    id="ssl-custom-amount"
                    type="number"
                    min="10"
                    max="5000000"
                    step="any"
                    required
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Minimum ৳10"
                    className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ssl-custom-period"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Period / Reference
                </label>
                <input
                  id="ssl-custom-period"
                  type="text"
                  value={customPeriod}
                  onChange={(e) => setCustomPeriod(e.target.value)}
                  placeholder={`e.g., FY ${currentYear}`}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="ssl-custom-notes"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Note (optional)
                </label>
                <input
                  id="ssl-custom-notes"
                  type="text"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Optional remark for club treasury"
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                    {formatBDT(item.amount)}
                  </span>
                </div>
              ))}
              <div className="px-4 py-3 flex items-center justify-between bg-white dark:bg-slate-900/60">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Server-Verified Total
                </span>
                <span className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {formatBDT(totalAmount)}
                </span>
              </div>
            </div>
          )}

          {/* Accepted Channels & Security Assurance */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
              <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>256-bit SSL Encrypted Hosted Checkout</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(gateway?.channels || SSL_CHANNELS).map((ch) => (
                <span
                  key={ch}
                  className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {ch}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              You will be redirected to SSLCommerz to complete your payment, then
              returned directly to your Member Dashboard Payments tab with an
              verified instant receipt.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isRedirecting}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isRedirecting || (isCustom && totalAmount < 10)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {isRedirecting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Connecting to SSLCommerz...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>
                    Proceed to SSLCommerz
                    {totalAmount > 0 ? ` (${formatBDT(totalAmount)})` : ""}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── External Modal: Submit Manual Payment Proof ───────────────────────────────
function SubmitPaymentModal({ initialItem, isSubmitting, onClose, onSubmit }) {
  const currentYear = new Date().getFullYear();

  const mappedCategory =
    initialItem?.category === "event_ticket"
      ? "other"
      : FEE_CATEGORY_OPTIONS.some((c) => c.value === initialItem?.category)
      ? initialItem.category
      : "membership";

  const [amount, setAmount] = useState(
    initialItem?.amount ? String(initialItem.amount) : ""
  );
  const [feeCategory, setFeeCategory] = useState(mappedCategory);
  const [feePeriod, setFeePeriod] = useState(
    initialItem?.feePeriod || `FY ${currentYear}`
  );
  const [paymentMethod, setPaymentMethod] = useState("bkash");
  const [tranId, setTranId] = useState("");
  const [notes, setNotes] = useState(
    initialItem?.title ? `Settlement for: ${initialItem.title}` : ""
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || Number.isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid payment amount in BDT");
      return;
    }
    if (!tranId.trim()) {
      toast.error("Please enter your bKash/Nagad/Bank Transaction ID");
      return;
    }

    onSubmit({
      amount: numAmount,
      feeCategory,
      feePeriod: feePeriod.trim(),
      feeYear: initialItem?.feeYear || currentYear,
      paymentMethod,
      tranId: tranId.trim(),
      membershipName: initialItem?.title || getCategoryLabel(feeCategory),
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
        aria-labelledby="submit-payment-title"
        className="w-full max-w-lg max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 bg-[#0B1412] text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Manual Transfer Verification
            </p>
            <h2
              id="submit-payment-title"
              className="text-lg font-semibold text-white mt-0.5"
            >
              Submit Payment Proof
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

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4"
        >
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-semibold text-slate-900 dark:text-white">
              Offline / Direct Transfer Proof
            </p>
            <p className="leading-relaxed">
              Already sent funds directly via bKash, Nagad, Rocket, or Bank
              Deposit? Submit your Transaction ID here for treasurer verification.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="member-pay-amount"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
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
                id="member-pay-amount"
                type="number"
                min="1"
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g., 5000"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="member-pay-method"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Payment Method *
              </label>
              <div className="relative">
                <select
                  id="member-pay-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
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
                htmlFor="member-pay-category"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Fee Category
              </label>
              <div className="relative">
                <select
                  id="member-pay-category"
                  value={feeCategory}
                  onChange={(e) => setFeeCategory(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {FEE_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="member-pay-period"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Period / Purpose
              </label>
              <input
                id="member-pay-period"
                type="text"
                value={feePeriod}
                onChange={(e) => setFeePeriod(e.target.value)}
                placeholder={`e.g., FY ${currentYear}`}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="member-pay-tranid"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Transaction ID / Bank Slip Number *
            </label>
            <input
              id="member-pay-tranid"
              type="text"
              required
              value={tranId}
              onChange={(e) => setTranId(e.target.value)}
              placeholder="e.g., BKS9X8K2M1 or Bank Deposit Ref"
              className="w-full px-3 py-2 rounded-lg text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:font-sans"
            />
          </div>

          <div>
            <label
              htmlFor="member-pay-notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Sender Number / Note (optional)
            </label>
            <textarea
              id="member-pay-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sender mobile last 4 digits or bank branch..."
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>Submit for Verification</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── External Modal: Official Payment Receipt ──────────────────────────────────
function PaymentReceiptModal({ payment, user, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!payment) return null;

  const statusMeta = getHistoryStatusMeta(payment.status);
  const StatusIcon = statusMeta.icon;
  const methodMeta = getMethodMeta(payment.paymentMethod);
  const settledItems = Array.isArray(payment.settlementItems)
    ? payment.settlementItems
    : [];

  const handleCopy = async () => {
    try {
      await copyText(payment.tranId);
      setCopied(true);
      toast.success("Transaction ID copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        className="w-full max-w-md max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#0B1412] text-white flex items-start justify-between gap-3 shrink-0">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Raipurian Club Treasury
            </p>
            <h2
              id="receipt-modal-title"
              className="text-lg font-semibold text-white mt-0.5"
            >
              Official Payment Receipt
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {formatDateTime(payment.paidAt || payment.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="text-center py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <p className="text-[11px] uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 font-semibold">
              Total Amount
            </p>
            <p className="text-3xl font-semibold text-slate-900 dark:text-white tabular-nums mt-1">
              {formatBDT(payment.amount)}
            </p>
            <span
              className={`mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusMeta.cls}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              <span>{statusMeta.label}</span>
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Member</span>
              <span className="font-medium text-slate-900 dark:text-white text-right">
                {user?.name || "Club Member"}
                {user?.memberId ? ` (#${user.memberId})` : ""}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Purpose</span>
              <span className="font-medium text-slate-900 dark:text-white text-right">
                {payment.membershipName || getCategoryLabel(payment.feeCategory)}
              </span>
            </div>
            {payment.feePeriod && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Period</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {payment.feePeriod}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Channel</span>
              <span className="font-medium text-slate-900 dark:text-white text-right">
                {payment.cardType || methodMeta.label}
                {payment.gatewayMode === "sandbox" ? " (Sandbox)" : ""}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">
                Transaction ID
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 font-mono font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <span className="truncate max-w-[170px]">{payment.tranId}</span>
                {copied ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
            {payment.bankTranId && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  Bank Reference
                </span>
                <span className="font-mono text-slate-800 dark:text-slate-200 truncate max-w-[175px]">
                  {payment.bankTranId}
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
          </div>

          {settledItems.length > 1 && (
            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Itemized Breakdown
              </p>
              {settledItems.map((si, idx) => (
                <div
                  key={`${si.title}-${idx}`}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-slate-600 dark:text-slate-300 truncate pr-2">
                    {si.title}
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white tabular-nums shrink-0">
                    {formatBDT(si.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {payment.notes && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
              <span className="text-slate-500 dark:text-slate-400 block mb-0.5">
                Notes
              </span>
              <p className="text-slate-700 dark:text-slate-300">
                {payment.notes}
              </p>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Payments & Unpaid Dues Tab (with Full SSLCommerz Lifecycle) ──────────
export default function MemberPaymentsTab({
  user,
  summary,
  unpaidItems = [],
  payments = [],
  gateway = null,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  const returnStatus = searchParams.get("payment_status");
  const returnTranId = searchParams.get("tran_id");
  const returnReason = searchParams.get("reason");

  const [historyFilter, setHistoryFilter] = useState("all");
  const [checkoutConfig, setCheckoutConfig] = useState(null);
  const [proofModalItem, setProofModalItem] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const [verifiedCallbackTx, setVerifiedCallbackTx] = useState(null);
  const [verifyingCallback, setVerifyingCallback] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const lastVerifiedTranRef = useRef(null);

  // Verify SSLCommerz return callback against MongoDB (never trust URL params alone!)
  useEffect(() => {
    if (!returnStatus) return;
    const key = `${returnStatus}:${returnTranId || "none"}`;
    if (lastVerifiedTranRef.current === key) return;
    lastVerifiedTranRef.current = key;
    setBannerDismissed(false);

    let cancelled = false;
    const verifyReturn = async () => {
      if (returnTranId) {
        setVerifyingCallback(true);
        try {
          const res = await api.get(
            `/payment/verify/${encodeURIComponent(returnTranId)}`
          );
          if (!cancelled && res.data?.success) {
            setVerifiedCallbackTx(res.data.data);
          }
        } catch {
          // Transaction could not be verified — banner handles gracefully
        } finally {
          if (!cancelled) setVerifyingCallback(false);
        }
      }

      // Sync dashboard, member summary, admin fees & user profile
      queryClient.invalidateQueries({ queryKey: ["member-portal-summary"] });
      queryClient.invalidateQueries({ queryKey: ["admin-member-fees"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      if (returnStatus === "success" && refreshUser) {
        await refreshUser();
      }
    };

    verifyReturn();
    return () => {
      cancelled = true;
    };
  }, [returnStatus, returnTranId, queryClient, refreshUser]);

  const dismissReturnBanner = () => {
    setBannerDismissed(true);
    setVerifiedCallbackTx(null);
    router.replace("/member/dashboard?tab=payments", { scroll: false });
  };

  // SSLCommerz Checkout Initiation Mutation
  const sslInitiateMutation = useMutation({
    mutationFn: async (payload) => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const res = await api.post("/payment/initiate", {
        ...payload,
        returnOrigin: origin,
        returnPath: "/member/dashboard",
      });
      if (!res.data?.success || !res.data?.paymentUrl) {
        throw new Error(
          res.data?.message || "SSLCommerz gateway did not return a checkout URL"
        );
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success("Redirecting to SSLCommerz secure checkout...");
      window.location.assign(res.paymentUrl);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not start SSLCommerz checkout. Try again or submit manual transfer proof."
      );
    },
  });

  // Manual Payment Proof Submission Mutation
  const submitProofMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/payment/submit-manual", payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to submit payment proof");
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Payment submitted for verification");
      setShowSubmitModal(false);
      setProofModalItem(null);
      queryClient.invalidateQueries({ queryKey: ["member-portal-summary"] });
      queryClient.invalidateQueries({ queryKey: ["admin-member-fees"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not submit payment proof"
      );
    },
  });

  const handleOpenProofModal = (item = null) => {
    setProofModalItem(item);
    setShowSubmitModal(true);
  };

  const handleCopyTranId = async (tranId) => {
    try {
      await copyText(tranId);
      setCopiedId(tranId);
      toast.success("Transaction ID copied");
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast.error("Could not copy ID");
    }
  };

  const filteredPayments = useMemo(() => {
    if (historyFilter === "all") return payments;
    return payments.filter((p) => p.status === historyFilter);
  }, [payments, historyFilter]);

  const dueNowItems = useMemo(
    () =>
      unpaidItems.filter(
        (item) => item.status !== "pending" && Number(item.amount) > 0
      ),
    [unpaidItems]
  );

  const dueNowAmount = Number(summary?.dueNowAmount) || 0;
  const pendingVerifyAmount = Number(summary?.pendingVerificationAmount) || 0;
  const totalUnpaidAmount = Number(summary?.totalUnpaidAmount) || 0;
  const totalPaidAmount = Number(summary?.totalPaidAmount) || 0;
  const isGatewayReady = gateway?.configured !== false;

  // Never display "Verified" from URL query string alone — require server-verified DB status!
  const effectiveReturnStatus =
    verifiedCallbackTx?.status === "success"
      ? "success"
      : returnStatus === "success" && !verifyingCallback
      ? "unverified"
      : returnStatus;

  return (
    <div className="space-y-6">
      {/* SSLCommerz Return Status Verification Banner */}
      {returnStatus && !bannerDismissed && (
        <div
          className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            effectiveReturnStatus === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70"
              : effectiveReturnStatus === "cancelled" ||
                effectiveReturnStatus === "unverified"
              ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70"
              : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/70"
          }`}
        >
          <div className="flex items-start gap-3">
            {verifyingCallback ? (
              <Loader2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 animate-spin shrink-0 mt-0.5" />
            ) : effectiveReturnStatus === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : effectiveReturnStatus === "cancelled" ||
              effectiveReturnStatus === "unverified" ? (
              <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            )}

            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {verifyingCallback
                  ? "Verifying transaction with SSLCommerz..."
                  : effectiveReturnStatus === "success"
                  ? `Payment Verified — ${formatBDT(
                      verifiedCallbackTx?.amount || 0
                    )} Received`
                  : effectiveReturnStatus === "cancelled"
                  ? "SSLCommerz Checkout Cancelled"
                  : effectiveReturnStatus === "unverified"
                  ? "Transaction Confirmation Pending"
                  : "SSLCommerz Payment Could Not Be Completed"}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {effectiveReturnStatus === "success" ? (
                  <>
                    Transaction{" "}
                    <span className="font-mono font-semibold">
                      {verifiedCallbackTx?.tranId || returnTranId}
                    </span>
                    {verifiedCallbackTx?.cardType
                      ? ` via ${verifiedCallbackTx.cardType}`
                      : ""}{" "}
                    has been confirmed and applied to your club account.
                  </>
                ) : effectiveReturnStatus === "cancelled" ? (
                  "No funds were charged. You can resume checkout whenever you are ready."
                ) : effectiveReturnStatus === "unverified" ? (
                  "We could not yet confirm this transaction ID on the server. If you were charged, please refresh in a moment or contact the club treasurer."
                ) : (
                  returnReason ||
                  "The bank or mobile wallet declined this attempt. Please retry or submit manual transfer proof."
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {effectiveReturnStatus === "success" && verifiedCallbackTx && (
              <button
                type="button"
                onClick={() => setReceiptPayment(verifiedCallbackTx)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>View Receipt</span>
              </button>
            )}
            {effectiveReturnStatus !== "success" && dueNowAmount >= 10 && (
              <button
                type="button"
                onClick={() =>
                  setCheckoutConfig({
                    payMode: "all_unpaid",
                    title: "Retry Unpaid Dues via SSLCommerz",
                    items: dueNowItems,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Payment</span>
              </button>
            )}
            <button
              type="button"
              onClick={dismissReturnBanner}
              aria-label="Dismiss payment banner"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
              Member Billing &amp; Dues
            </p>
            {isGatewayReady && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                <Lock className="w-2.5 h-2.5 text-emerald-700 dark:text-emerald-400" />
                SSLCommerz {gateway?.mode === "live" ? "Live" : "Sandbox"}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Payments &amp; Unpaid Amounts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            View every unpaid club contribution and event balance, pay instantly
            via SSLCommerz (bKash, Nagad, Cards, Bank), or submit transfer proof.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenProofModal(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Submit Manual Proof</span>
          </button>

          {isGatewayReady && (
            <button
              type="button"
              onClick={() =>
                dueNowAmount >= 10
                  ? setCheckoutConfig({
                      payMode: "all_unpaid",
                      title: "Pay All Unpaid Club Dues",
                      items: dueNowItems,
                    })
                  : setCheckoutConfig({
                      payMode: "custom",
                      title: "Pay Club Contribution Online",
                      items: [],
                    })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>
                {dueNowAmount >= 10
                  ? `Pay All Due (${formatBDT(dueNowAmount)})`
                  : "Pay Online via SSLCommerz"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Balance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className={`rounded-xl p-5 border flex items-start justify-between gap-3 ${
            dueNowAmount > 0
              ? "bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/70"
              : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800"
          }`}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-600 dark:text-slate-400">
              Unpaid Balance (Due Now)
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {formatBDT(dueNowAmount)}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {summary?.dueNowCount > 0
                ? `${summary.dueNowCount} unpaid ${
                    summary.dueNowCount === 1 ? "item" : "items"
                  } payable online`
                : "No immediate unpaid dues"}
            </p>
          </div>
          <div
            className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
              dueNowAmount > 0
                ? "bg-amber-100 dark:bg-amber-900/50 border-amber-300/70 dark:border-amber-700 text-amber-800 dark:text-amber-300"
                : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {dueNowAmount > 0 ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Pending Verification
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {formatBDT(pendingVerifyAmount)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {summary?.pendingVerificationCount > 0
                ? `${summary.pendingVerificationCount} awaiting confirmation`
                : "No pending verifications"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Total Verified Paid
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {formatBDT(totalPaidAmount)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {summary?.paidCount || 0} verified{" "}
              {(summary?.paidCount || 0) === 1 ? "receipt" : "receipts"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ALL UNPAID AMOUNTS SECTION */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>All Unpaid &amp; Outstanding Amounts</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Membership balances, monthly dues, pending verifications, and
              unpaid event bookings.
            </p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums ${
              totalUnpaidAmount > 0
                ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60"
                : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
            }`}
          >
            Total Unpaid: {formatBDT(totalUnpaidAmount)}
          </span>
        </div>

        {unpaidItems.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              All Dues Settled — ৳0 Unpaid
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              You have no unpaid membership contributions, subscription arrears,
              or unpaid event bookings at this time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {unpaidItems.map((item) => {
              const badge = getUnpaidStatusBadge(item.status);

              return (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {getCategoryLabel(item.category)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      {item.tranId && (
                        <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                          {item.tranId}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </p>
                    {item.dueDate && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 inline-flex items-center gap-1 pt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(item.dueDate)}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 shrink-0">
                    <div className="lg:text-right">
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Amount Due
                      </p>
                      <p className="text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatBDT(item.amount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.status === "pending" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>In Review</span>
                        </span>
                      ) : (
                        <>
                          {item.canSubmitProof && (
                            <button
                              type="button"
                              onClick={() => handleOpenProofModal(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Smartphone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              <span>Manual Proof</span>
                            </button>
                          )}
                          {item.canPayOnline && isGatewayReady && (
                            <button
                              type="button"
                              onClick={() =>
                                setCheckoutConfig({
                                  payMode: "item",
                                  itemId: item.id,
                                  title: item.title,
                                  items: [item],
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              <span>Pay with SSLCommerz</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* PAYMENT HISTORY & RECEIPTS */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Payment History &amp; Receipts</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Complete audit history of SSLCommerz checkouts and verified club
              transfers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {HISTORY_FILTERS.map((f) => {
              const active = historyFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setHistoryFilter(f.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No payment records match the selected filter.
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-950/70 border-b border-slate-200/80 dark:border-slate-800">
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Purpose &amp; Period
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Transaction ID
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Channel
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Amount
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Status &amp; Date
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Receipt
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {filteredPayments.map((p) => {
                    const statusMeta = getHistoryStatusMeta(p.status);
                    const StatusIcon = statusMeta.icon;
                    const methodMeta = getMethodMeta(p.paymentMethod);
                    const MethodIcon = methodMeta.icon;

                    return (
                      <tr
                        key={p._id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {p.membershipName || getCategoryLabel(p.feeCategory)}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {getCategoryLabel(p.feeCategory)}
                            {p.feePeriod ? ` · ${p.feePeriod}` : ""}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => handleCopyTranId(p.tranId)}
                            className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
                            title="Copy Transaction ID"
                          >
                            <span className="truncate max-w-[165px]">
                              {p.tranId}
                            </span>
                            {copiedId === p.tranId ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-400" />
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            <MethodIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>{p.cardType || methodMeta.label}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatBDT(p.amount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${statusMeta.cls}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusMeta.label}</span>
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {formatDate(p.paidAt || p.createdAt)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setReceiptPayment(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200/70 dark:divide-slate-800">
              {filteredPayments.map((p) => {
                const statusMeta = getHistoryStatusMeta(p.status);
                const StatusIcon = statusMeta.icon;
                const methodMeta = getMethodMeta(p.paymentMethod);

                return (
                  <div key={p._id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {p.membershipName || getCategoryLabel(p.feeCategory)}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {p.tranId}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${statusMeta.cls}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {p.cardType || methodMeta.label} ·{" "}
                        {formatDate(p.paidAt || p.createdAt)}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatBDT(p.amount)}
                      </span>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setReceiptPayment(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View Receipt</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Modals */}
      {checkoutConfig && (
        <SSLCommerzCheckoutModal
          config={checkoutConfig}
          gateway={gateway}
          isRedirecting={sslInitiateMutation.isPending}
          onClose={() => setCheckoutConfig(null)}
          onConfirm={(payload) => sslInitiateMutation.mutate(payload)}
        />
      )}

      {showSubmitModal && (
        <SubmitPaymentModal
          initialItem={proofModalItem}
          isSubmitting={submitProofMutation.isPending}
          onClose={() => {
            setShowSubmitModal(false);
            setProofModalItem(null);
          }}
          onSubmit={(payload) => submitProofMutation.mutate(payload)}
        />
      )}

      {receiptPayment && (
        <PaymentReceiptModal
          payment={receiptPayment}
          user={user}
          onClose={() => setReceiptPayment(null)}
        />
      )}
    </div>
  );
}
