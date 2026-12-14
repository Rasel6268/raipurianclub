"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Trash2,
  Download,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Users,
  Ticket,
  Wallet,
  Briefcase,
  User,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Copy,
  Check,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Loader2,
  ShieldCheck,
  CreditCard,
  FileText,
} from "lucide-react";
import api from "@/config/api";
import ProtectedRoute from "@/components/ProtectedRoute";

const ITEMS_PER_PAGE = 10;

const STATUS_TABS = [
  { key: "all", label: "All Requests" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "All Payments" },
  { value: "completed", label: "Paid / Completed" },
  { value: "pending", label: "Payment Pending" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

const REJECTION_PRESETS = [
  "Event capacity reached",
  "Payment verification pending or failed",
  "Duplicate booking request",
  "Incomplete attendee information",
];

function formatBDT(amount) {
  const num = Number(amount) || 0;
  if (num <= 0) return "Free";
  return `৳${num.toLocaleString("en-IN")}`;
}

function formatRevenueBDT(amount) {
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

function getStatusMeta(status) {
  switch (status) {
    case "approved":
      return {
        label: "Approved",
        icon: CheckCircle2,
        cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
      };
    case "rejected":
      return {
        label: "Rejected",
        icon: XCircle,
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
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

function getPaymentMeta(paymentStatus, amount) {
  if ((Number(amount) || 0) <= 0 && paymentStatus === "completed") {
    return {
      label: "Complimentary",
      cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
    };
  }
  switch (paymentStatus) {
    case "completed":
      return {
        label: "Paid",
        cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
      };
    case "refunded":
      return {
        label: "Refunded",
        cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
      };
    case "failed":
      return {
        label: "Failed",
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "pending":
    default:
      return {
        label: "Unpaid",
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
  }
}

function csvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

async function copyTextToClipboard(text) {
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

function getEventLocationShort(request) {
  const raw = request?.eventLocation || request?.eventId?.location || "";
  if (!raw.trim()) return "Venue TBA";
  return raw.split(",")[0].trim() || raw.trim();
}

function getEventDisplayDate(request) {
  if (request?.eventId?.targetDate) return formatDate(request.eventId.targetDate);
  if (request?.eventDate) return formatDate(request.eventDate);
  if (request?.eventId?.date) return formatDate(request.eventId.date);
  return "Date TBA";
}

// ── External Modal: Reject Request ────────────────────────────────────────────
function RejectRequestModal({ request, isSubmitting, onClose, onConfirm }) {
  const [reason, setReason] = useState(request?.rejectionReason || "");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  if (!request) return null;

  const isCurrentlyApproved = request.status === "approved";
  const seats = Number(request.numberOfTickets) || 1;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reject-request-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0B1412] text-white flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-red-400">
              Review Decision
            </p>
            <h2 id="reject-request-title" className="text-base font-semibold mt-0.5">
              Reject Event Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs">
            <p className="font-semibold text-slate-900 dark:text-white">
              {request.applicantName}
            </p>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
              {request.eventName || request.eventId?.title || "Club Event"} ·{" "}
              {seats} {seats === 1 ? "seat" : "seats"} · {formatBDT(request.amount)}
            </p>
          </div>

          {isCurrentlyApproved && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p>
                This booking is currently <strong>approved</strong>. Rejecting it
                will automatically return <strong>{seats}</strong>{" "}
                {seats === 1 ? "seat" : "seats"} back to the event&apos;s available
                capacity.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="rejection-reason-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Rejection Reason (optional)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {REJECTION_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                    reason === preset
                      ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <textarea
              id="rejection-reason-input"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a clear reason for rejecting this event booking..."
              className="w-full px-3 py-2.5 rounded-lg text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/30 focus:border-red-600"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() =>
              onConfirm(
                request._id,
                reason.trim() || "Request rejected by administrator"
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <XCircle className="w-3.5 h-3.5" />
            )}
            <span>Confirm Rejection</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── External Modal: Delete Confirmation ───────────────────────────────────────
function DeleteRequestModal({ request, isDeleting, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isDeleting]);

  if (!request) return null;

  const isApproved = request.status === "approved";
  const seats = Number(request.numberOfTickets) || 1;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-request-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200/80 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
            <Trash2 className="w-5 h-5" />
          </div>
          <h2
            id="delete-request-title"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Delete Event Request
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Permanently remove the request submitted by{" "}
            <strong className="text-slate-900 dark:text-white">
              {request.applicantName}
            </strong>{" "}
            for{" "}
            <strong className="text-slate-900 dark:text-white">
              {request.eventName || request.eventId?.title || "this event"}
            </strong>
            ? This action cannot be undone.
          </p>

          {isApproved && (
            <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                Because this request is approved, deleting it will automatically
                release <strong>{seats}</strong> reserved{" "}
                {seats === 1 ? "seat" : "seats"} back to event availability.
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
            onClick={() => onConfirm(request._id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>Delete Request</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── External Modal: Request Dossier & Controls ────────────────────────────────
function RequestDetailModal({
  request,
  isUpdating,
  suppressEscape,
  onClose,
  onUpdateStatus,
  onOpenReject,
  onOpenDelete,
}) {
  const [paymentStatus, setPaymentStatus] = useState(
    request?.paymentStatus || "pending"
  );
  const [transactionId, setTransactionId] = useState(
    request?.transactionId || ""
  );
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setPaymentStatus(request?.paymentStatus || "pending");
    setTransactionId(request?.transactionId || "");
  }, [request]);

  useEffect(() => {
    if (suppressEscape) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isUpdating) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isUpdating, suppressEscape]);

  if (!request) return null;

  const statusMeta = getStatusMeta(request.status);
  const StatusIcon = statusMeta.icon;
  const paymentMeta = getPaymentMeta(request.paymentStatus, request.amount);
  const guests = Array.isArray(request.additionalGuests)
    ? request.additionalGuests
    : [];
  const populatedEvent =
    request.eventId && typeof request.eventId === "object"
      ? request.eventId
      : null;
  const populatedUser =
    request.userId && typeof request.userId === "object"
      ? request.userId
      : null;

  const capacity = Number(populatedEvent?.capacity) || 0;
  const registeredCount = Number(populatedEvent?.registeredCount) || 0;
  const fillPercent =
    capacity > 0 ? Math.min(100, Math.round((registeredCount / capacity) * 100)) : 0;

  const paymentChanged =
    paymentStatus !== (request.paymentStatus || "pending") ||
    transactionId.trim() !== (request.transactionId || "");

  const handleCopyId = async () => {
    try {
      await copyTextToClipboard(request._id);
      setCopiedId(true);
      toast.success("Request ID copied");
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      toast.error("Unable to copy ID");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isUpdating && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-detail-title"
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Dark Masthead */}
        <div className="px-5 sm:px-6 py-5 bg-[#0B1412] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            {populatedUser?.profileImage ? (
              <img
                src={populatedUser.profileImage}
                alt={request.applicantName}
                className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-emerald-950 border border-emerald-800/70 text-emerald-300 font-semibold text-sm flex items-center justify-center shrink-0">
                {getInitials(request.applicantName)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                  Event Join Dossier
                </span>
                {populatedUser?.memberId && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/10 text-slate-200 border border-white/10">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    Member #{populatedUser.memberId}
                  </span>
                )}
              </div>
              <h2
                id="request-detail-title"
                className="text-lg sm:text-xl font-semibold text-white truncate mt-0.5"
              >
                {request.applicantName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 mt-1">
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors font-mono cursor-pointer"
                  title="Copy full request ID"
                >
                  <span>ID: {String(request._id).slice(-8).toUpperCase()}</span>
                  {copiedId ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
                <span>·</span>
                <span>Submitted {formatDateTime(request.createdAt)}</span>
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
              aria-label="Close details"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Rejection Banner if Rejected */}
          {request.status === "rejected" && request.rejectionReason && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/60 p-4 flex items-start gap-3">
              <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-700 dark:text-red-300">
                  Rejection Reason
                </p>
                <p className="text-sm text-red-900 dark:text-red-200 mt-0.5">
                  {request.rejectionReason}
                </p>
              </div>
            </div>
          )}

          {/* Event & Capacity Summary */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Requested Event
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                  {request.eventName || populatedEvent?.title || "Club Event"}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400 mt-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    {getEventDisplayDate(request)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    {request.eventLocation ||
                      populatedEvent?.location ||
                      "Raipur, Lakshmipur"}
                  </span>
                </div>
              </div>

              {capacity > 0 && (
                <div className="sm:text-right shrink-0 min-w-[140px]">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Event Capacity
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                    {registeredCount} / {capacity} seats
                  </p>
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        fillPercent >= 100
                          ? "bg-red-600"
                          : fillPercent >= 80
                          ? "bg-amber-500"
                          : "bg-emerald-600"
                      }`}
                      style={{ width: `${fillPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Two-Column Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Applicant Profile */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                Applicant Information
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Email</span>
                  <a
                    href={`mailto:${request.email}`}
                    className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline truncate"
                  >
                    {request.email}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">Phone</span>
                  <a
                    href={`tel:${request.phone}`}
                    className="font-medium text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 tabular-nums"
                  >
                    {request.phone}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Age &amp; Gender
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {request.age ? `${request.age} yrs` : "—"}
                    {request.gender ? ` · ${request.gender}` : ""}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">City</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {request.city || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">
                    Occupation
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white text-right">
                    {request.occupation || "—"}
                  </span>
                </div>
                {populatedUser?.membershipType && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400">
                      Club Tier
                    </span>
                    <span className="font-medium capitalize text-emerald-700 dark:text-emerald-400">
                      {populatedUser.membershipType} Member
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Ticket & Payment Reconciliation */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  Booking &amp; Payment
                </p>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${paymentMeta.cls}`}
                >
                  {paymentMeta.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-2.5 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Ticket Type
                  </p>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {request.ticketType || "Standard"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Seats
                  </p>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {request.numberOfTickets || 1}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Total
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                    {formatBDT(request.amount)}
                  </p>
                </div>
              </div>

              {/* Payment Reconciliation Controls */}
              <div className="space-y-2.5 pt-1">
                <div>
                  <label
                    htmlFor="modal-payment-status"
                    className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Payment Status
                  </label>
                  <div className="relative">
                    <select
                      id="modal-payment-status"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                      className="w-full appearance-none pl-3 pr-8 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                    >
                      <option value="pending">Pending (Unpaid)</option>
                      <option value="completed">Completed (Paid)</option>
                      <option value="refunded">Refunded</option>
                      <option value="failed">Failed</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modal-txn-id"
                    className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Transaction Reference (bKash / Bank / Receipt)
                  </label>
                  <input
                    id="modal-txn-id"
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="e.g. TXN-9A2B4C or bKash ID"
                    className="w-full px-3 py-1.5 rounded-lg text-xs font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>

                {paymentChanged && (
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() =>
                      onUpdateStatus(request._id, {
                        status: request.status,
                        paymentStatus,
                        transactionId: transactionId.trim(),
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Save Payment Update</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Additional Guests */}
          {guests.length > 0 && (
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                Accompanying Guests ({guests.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {guests.map((guest, idx) => (
                  <div
                    key={guest._id || `${guest.name}-${idx}`}
                    className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-900 dark:text-white truncate">
                      {guest.name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 shrink-0">
                      {[
                        guest.relationship,
                        guest.age ? `${guest.age} yrs` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Guest"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Application Notes & Context */}
          {(request.experience ||
            request.reasonForApplying ||
            request.specialRequests) && (
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                Applicant Notes
              </p>

              {request.reasonForApplying && (
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Reason for Attending
                  </p>
                  <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                    {request.reasonForApplying}
                  </p>
                </div>
              )}

              {request.experience && (
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Background / Experience
                  </p>
                  <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                    {request.experience}
                  </p>
                </div>
              )}

              {request.specialRequests && (
                <div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Special Requirements
                  </p>
                  <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                    {request.specialRequests}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Decision Footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onOpenDelete(request)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {request.status !== "pending" && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() =>
                  onUpdateStatus(request._id, {
                    status: "pending",
                    paymentStatus,
                    transactionId: transactionId.trim(),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Move to Pending</span>
              </button>
            )}

            {request.status !== "rejected" && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onOpenReject(request)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors cursor-pointer disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </button>
            )}

            {request.status !== "approved" && (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() =>
                  onUpdateStatus(request._id, {
                    status: "approved",
                    paymentStatus:
                      paymentStatus === "pending" ? "completed" : paymentStatus,
                    ...(transactionId.trim()
                      ? { transactionId: transactionId.trim() }
                      : {}),
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                <span>Approve Booking</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
function EventRequestsContent() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [activeRowId, setActiveRowId] = useState(null);
  const [copiedEmails, setCopiedEmails] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, statusFilter, paymentFilter, eventFilter]);

  // Fetch filtered event requests + global stats
  const {
    data: requestsPayload,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "admin-event-requests",
      {
        status: statusFilter,
        paymentStatus: paymentFilter,
        eventId: eventFilter,
        search: debouncedSearch,
      },
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (paymentFilter !== "all") params.append("paymentStatus", paymentFilter);
      if (eventFilter !== "all") params.append("eventId", eventFilter);
      if (debouncedSearch) params.append("search", debouncedSearch);

      const qs = params.toString();
      const res = await api.get(`/events/requests/all${qs ? `?${qs}` : ""}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to load event requests");
      }
      return {
        requests: Array.isArray(res.data?.data) ? res.data.data : [],
        stats: res.data?.stats || {
          total: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          totalRevenue: 0,
          totalTicketsSold: 0,
        },
      };
    },
    placeholderData: (previousData) => previousData,
  });

  // Fetch events for filter dropdown
  const { data: eventsList = [] } = useQuery({
    queryKey: ["admin-events-filter-list"],
    queryFn: async () => {
      const res = await api.get("/events");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
    staleTime: 60_000,
  });

  const requests = requestsPayload?.requests || [];
  const stats = requestsPayload?.stats || {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalRevenue: 0,
    totalTicketsSold: 0,
  };

  const invalidateAllCaches = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-event-requests"] });
    queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    queryClient.invalidateQueries({ queryKey: ["admin-events-filter-list"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  // Update request status / payment mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await api.put(`/events/requests/${id}`, payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to update request");
      }
      return res.data;
    },
    onMutate: ({ id }) => {
      setActiveRowId(id);
    },
    onSuccess: (res, variables) => {
      toast.success(res.message || "Event request updated");
      if (selectedRequest && selectedRequest._id === variables.id && res.data) {
        setSelectedRequest(res.data);
      }
      setRejectTarget(null);
      invalidateAllCaches();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not update event request"
      );
    },
    onSettled: () => {
      setActiveRowId(null);
    },
  });

  // Delete request mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/events/requests/${id}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to delete request");
      }
      return res.data;
    },
    onMutate: (id) => {
      setActiveRowId(id);
    },
    onSuccess: (res, id) => {
      toast.success(res.message || "Event request deleted");
      if (selectedRequest && selectedRequest._id === id) {
        setSelectedRequest(null);
      }
      setDeleteTarget(null);
      invalidateAllCaches();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not delete event request"
      );
    },
    onSettled: () => {
      setActiveRowId(null);
    },
  });

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(requests.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRequests = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return requests.slice(start, start + ITEMS_PER_PAGE);
  }, [requests, safePage]);

  const handleUpdateStatus = (id, payload) => {
    updateMutation.mutate({ id, payload });
  };

  const handleConfirmReject = (id, rejectionReason) => {
    updateMutation.mutate({
      id,
      payload: {
        status: "rejected",
        rejectionReason,
      },
    });
  };

  const handleConfirmDelete = (id) => {
    deleteMutation.mutate(id);
  };

  const handleCopyFilteredEmails = async () => {
    const uniqueEmails = Array.from(
      new Set(
        requests
          .map((r) => (r.email || "").trim().toLowerCase())
          .filter(Boolean)
      )
    );
    if (uniqueEmails.length === 0) {
      toast.error("No attendee emails in current view");
      return;
    }
    try {
      await copyTextToClipboard(uniqueEmails.join(", "));
      setCopiedEmails(true);
      toast.success(
        `Copied ${uniqueEmails.length} unique attendee email${
          uniqueEmails.length === 1 ? "" : "s"
        }`
      );
      setTimeout(() => setCopiedEmails(false), 2000);
    } catch {
      toast.error("Could not copy emails to clipboard");
    }
  };

  const handleExportCsv = () => {
    if (requests.length === 0) {
      toast.error("No event requests to export");
      return;
    }

    const headers = [
      "Request ID",
      "Applicant Name",
      "Email",
      "Phone",
      "Member ID",
      "Event",
      "Event Date",
      "Venue",
      "Ticket Type",
      "Seats",
      "Guests Count",
      "Amount (BDT)",
      "Payment Status",
      "Transaction ID",
      "Request Status",
      "Rejection Reason",
      "Submitted At",
    ];

    const rows = requests.map((req) => {
      const populatedUser =
        req.userId && typeof req.userId === "object" ? req.userId : null;
      const populatedEvent =
        req.eventId && typeof req.eventId === "object" ? req.eventId : null;

      return [
        req._id,
        req.applicantName || "",
        req.email || "",
        req.phone || "",
        populatedUser?.memberId || "",
        req.eventName || populatedEvent?.title || "",
        getEventDisplayDate(req),
        req.eventLocation || populatedEvent?.location || "",
        req.ticketType || "Standard",
        req.numberOfTickets || 1,
        Array.isArray(req.additionalGuests) ? req.additionalGuests.length : 0,
        Number(req.amount) || 0,
        req.paymentStatus || "pending",
        req.transactionId || "",
        req.status || "pending",
        req.rejectionReason || "",
        req.createdAt ? new Date(req.createdAt).toISOString() : "",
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
    link.download = `raipurian-event-requests-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${requests.length} event requests`);
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    eventFilter !== "all";

  const clearAllFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setEventFilter("all");
    setCurrentPage(1);
  };

  if (isLoading && !requestsPayload) {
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

  if (isError && !requestsPayload) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Event Requests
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

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Events Administration
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Event Join Requests
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review attendee bookings, manage live event seat capacity, and
            reconcile Bangladeshi Taka (৳) ticket collections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyFilteredEmails}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {copiedEmails ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Mail className="w-3.5 h-3.5" />
            )}
            <span>{copiedEmails ? "Emails Copied" : "Copy Emails"}</span>
          </button>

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
            aria-label="Refresh event requests"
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

          <Link
            href="/events/all"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Manage Events</span>
          </Link>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Total Requests
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.total}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.totalTicketsSold} approved{" "}
              {stats.totalTicketsSold === 1 ? "seat" : "seats"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Ticket className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Pending Review
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.pending}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.pending > 0 ? "Requires admin decision" : "Queue is clear"}
            </p>
          </div>
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              stats.pending > 0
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
              Approved
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.approved}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.rejected} rejected
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Collected Revenue
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1 truncate">
              {formatRevenueBDT(stats.totalRevenue)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              Paid &amp; approved bookings
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filters & Status Tabs */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const count =
                tab.key === "all"
                  ? stats.total
                  : stats[tab.key] !== undefined
                  ? stats[tab.key]
                  : 0;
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
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Search + Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="relative md:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, phone, event or TXN ID..."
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

          <div className="relative md:col-span-4">
            <select
              aria-label="Filter by event"
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              <option value="all">All Club Events</option>
              {eventsList.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title}
                  {ev.capacity
                    ? ` (${ev.registeredCount || 0}/${ev.capacity})`
                    : ""}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative md:col-span-3">
            <select
              aria-label="Filter by payment status"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              {PAYMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {requests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center">
          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto mb-3.5">
            <Ticket className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No Event Requests Found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {hasActiveFilters
              ? "No join requests match your active filters. Try clearing your search or selecting a different event."
              : "Member and guest event registration requests will appear here as soon as they are submitted."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          )}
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
                      Applicant
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Event &amp; Schedule
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Tickets
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Amount &amp; Payment
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Status
                    </th>
                    <th className="py-3 px-4 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {paginatedRequests.map((req) => {
                    const statusMeta = getStatusMeta(req.status);
                    const StatusIcon = statusMeta.icon;
                    const paymentMeta = getPaymentMeta(
                      req.paymentStatus,
                      req.amount
                    );
                    const populatedUser =
                      req.userId && typeof req.userId === "object"
                        ? req.userId
                        : null;
                    const populatedEvent =
                      req.eventId && typeof req.eventId === "object"
                        ? req.eventId
                        : null;
                    const guestsCount = Array.isArray(req.additionalGuests)
                      ? req.additionalGuests.length
                      : 0;
                    const isRowBusy = activeRowId === req._id;

                    return (
                      <tr
                        key={req._id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Applicant */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-start gap-3">
                            {populatedUser?.profileImage ? (
                              <img
                                src={populatedUser.profileImage}
                                alt={req.applicantName}
                                className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                {getInitials(req.applicantName)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRequest(req)}
                                  className="text-sm font-semibold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 text-left truncate cursor-pointer"
                                >
                                  {req.applicantName}
                                </button>
                                {populatedUser?.memberId && (
                                  <span
                                    title={`Club Member #${populatedUser.memberId}`}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/60 shrink-0"
                                  >
                                    Member
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {req.email}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                {req.phone}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Event & Schedule */}
                        <td className="py-3.5 px-4 align-top max-w-[260px]">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {req.eventName || populatedEvent?.title || "Club Event"}
                          </p>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{getEventDisplayDate(req)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">
                              {getEventLocationShort(req)}
                            </span>
                            {populatedEvent?.capacity ? (
                              <span className="text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                                · {populatedEvent.registeredCount || 0}/
                                {populatedEvent.capacity}
                              </span>
                            ) : null}
                          </div>
                        </td>

                        {/* Tickets */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                              {req.numberOfTickets || 1}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {req.ticketType || "Standard"}
                            </span>
                          </div>
                          {guestsCount > 0 && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                              +{guestsCount} named{" "}
                              {guestsCount === 1 ? "guest" : "guests"}
                            </p>
                          )}
                          {req.occupation && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 truncate max-w-[150px]">
                              <Briefcase className="w-3 h-3 shrink-0" />
                              <span className="truncate">{req.occupation}</span>
                            </p>
                          )}
                        </td>

                        {/* Amount & Payment */}
                        <td className="py-3.5 px-4 align-top">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
                            {formatBDT(req.amount)}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${paymentMeta.cls}`}
                            >
                              {paymentMeta.label}
                            </span>
                          </div>
                          {req.transactionId && (
                            <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500 mt-1 truncate max-w-[140px]">
                              {req.transactionId}
                            </p>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 align-top">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusMeta.cls}`}
                          >
                            <StatusIcon className="w-3.5 h-3.5" />
                            <span>{statusMeta.label}</span>
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                            {formatDate(req.createdAt)}
                          </p>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedRequest(req)}
                              title="Inspect request details"
                              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {req.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() =>
                                    handleUpdateStatus(req._id, {
                                      status: "approved",
                                    })
                                  }
                                  title="Approve booking"
                                  className="p-2 rounded-lg text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {isRowBusy ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="w-4 h-4" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  disabled={isRowBusy}
                                  onClick={() => setRejectTarget(req)}
                                  title="Reject booking"
                                  className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              disabled={isRowBusy}
                              onClick={() => setDeleteTarget(req)}
                              title="Delete request"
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
            {paginatedRequests.map((req) => {
              const statusMeta = getStatusMeta(req.status);
              const StatusIcon = statusMeta.icon;
              const paymentMeta = getPaymentMeta(req.paymentStatus, req.amount);
              const populatedUser =
                req.userId && typeof req.userId === "object" ? req.userId : null;
              const populatedEvent =
                req.eventId && typeof req.eventId === "object"
                  ? req.eventId
                  : null;
              const isRowBusy = activeRowId === req._id;

              return (
                <div
                  key={req._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {populatedUser?.profileImage ? (
                          <img
                            src={populatedUser.profileImage}
                            alt={req.applicantName}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0">
                            {getInitials(req.applicantName)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {req.applicantName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {req.email}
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

                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3 space-y-1.5">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {req.eventName || populatedEvent?.title || "Club Event"}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {getEventDisplayDate(req)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {getEventLocationShort(req)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {req.numberOfTickets || 1}{" "}
                          {(req.numberOfTickets || 1) === 1 ? "seat" : "seats"}
                        </span>
                        <span className="text-slate-400">·</span>
                        <span>{req.ticketType || "Standard"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatBDT(req.amount)}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${paymentMeta.cls}`}
                        >
                          {paymentMeta.label}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <a
                        href={`tel:${req.phone}`}
                        className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-emerald-400 tabular-nums"
                      >
                        <Phone className="w-3 h-3" />
                        {req.phone}
                      </a>
                      <span>{formatDate(req.createdAt)}</span>
                    </div>
                  </div>

                  {/* Mobile Actions */}
                  <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(req)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {req.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() =>
                              handleUpdateStatus(req._id, {
                                status: "approved",
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {isRowBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isRowBusy}
                            onClick={() => setRejectTarget(req)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => setDeleteTarget(req)}
                        aria-label="Delete request"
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

          {/* Pagination Footer */}
          {totalPages > 1 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Showing{" "}
                <span className="font-medium text-slate-900 dark:text-white">
                  {(safePage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                –
                <span className="font-medium text-slate-900 dark:text-white">
                  {Math.min(safePage * ITEMS_PER_PAGE, requests.length)}
                </span>{" "}
                of{" "}
                <span className="font-medium text-slate-900 dark:text-white">
                  {requests.length}
                </span>{" "}
                requests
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
      {selectedRequest && (
        <RequestDetailModal
          request={selectedRequest}
          isUpdating={
            updateMutation.isPending && activeRowId === selectedRequest._id
          }
          suppressEscape={Boolean(rejectTarget || deleteTarget)}
          onClose={() => setSelectedRequest(null)}
          onUpdateStatus={handleUpdateStatus}
          onOpenReject={(req) => setRejectTarget(req)}
          onOpenDelete={(req) => setDeleteTarget(req)}
        />
      )}

      {rejectTarget && (
        <RejectRequestModal
          request={rejectTarget}
          isSubmitting={
            updateMutation.isPending && activeRowId === rejectTarget._id
          }
          onClose={() => setRejectTarget(null)}
          onConfirm={handleConfirmReject}
        />
      )}

      {deleteTarget && (
        <DeleteRequestModal
          request={deleteTarget}
          isDeleting={
            deleteMutation.isPending && activeRowId === deleteTarget._id
          }
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}

export default function EventRequestsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <EventRequestsContent />
    </ProtectedRoute>
  );
}
