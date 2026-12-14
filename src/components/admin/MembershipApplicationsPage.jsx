// components/admin/MembershipApplicationsPage.jsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Calendar,
  Phone,
  Briefcase,
  User,
  CreditCard,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  X,
  Shield,
  Home,
  GraduationCap,
  Check,
  Download,
  FileText,
  Ban,
} from "lucide-react";
import api from "@/config/api";
import { useAuth } from "@/context/AuthContext";
import { occupations } from "@/data/data";

const TIER_FILTER_OPTIONS = [
  { value: "all", label: "All Tiers" },
  { value: "patron", label: "Patron Member" },
  { value: "donor", label: "Donor Member" },
  { value: "life", label: "Life Member" },
  { value: "founder", label: "Founder Member" },
  { value: "general", label: "General / Permanent" },
  { value: "associate", label: "Associate / Use" },
  { value: "unassigned", label: "Not Selected" },
];

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending_review", label: "Pending Review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "suspended", label: "Suspended" },
];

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
    case "suspended":
      return {
        label: "Suspended",
        icon: Ban,
        cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
      };
    case "review":
      return {
        label: "Under Review",
        icon: Clock,
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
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

function getMembershipMeta(membership) {
  if (!membership || (!membership.type && !membership.name)) {
    return {
      hasTier: false,
      typeKey: "unassigned",
      label: "Not selected",
      amount: 0,
      status: "pending",
    };
  }

  const rawType = String(membership.type || "").toLowerCase();
  const labelMap = {
    patron: "Patron Member",
    donor: "Donor Member",
    life: "Life Member",
    founder: "Founder Member",
    general: "General / Permanent",
    associate: "Associate / Use",
    lifetime: "Lifetime Member",
  };

  return {
    hasTier: true,
    typeKey: labelMap[rawType] ? rawType : "other",
    label: membership.name || labelMap[rawType] || rawType || "Member",
    amount: Number(membership.amount) || 0,
    status: membership.status || "pending",
  };
}

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
}

function formatDate(dateString, withTime = false) {
  if (!dateString) return "—";
  const dt = new Date(dateString);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function formatAge(dobString) {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age >= 0 ? age : null;
}

function formatAddress(addr) {
  if (!addr) return "";
  const street = addr.villageOrArea || addr.street || "";
  const upazila = addr.upazila || "";
  const district = addr.district || addr.city || "";
  const division = addr.division || addr.state || "";
  const postal = addr.postalCode || "";
  const country = addr.country || "";
  return [street, upazila, district, division, postal, country]
    .map((v) => String(v || "").trim())
    .filter(Boolean)
    .join(", ");
}

function formatOccupation(occupationValue) {
  if (!occupationValue) return "Not specified";
  if (typeof occupationValue === "object") {
    return occupationValue.type || "Not specified";
  }
  const found = occupations.find((o) => o.value === occupationValue);
  if (found) return found.label;
  return String(occupationValue)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function DetailField({ label, value, mono = false }) {
  return (
    <div className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p
        className={`text-sm font-medium text-slate-900 dark:text-white mt-0.5 break-words ${
          mono ? "font-mono tabular-nums" : ""
        }`}
      >
        {value || "—"}
      </p>
    </div>
  );
}

function ApplicationReviewModal({
  application,
  reviewStatus,
  setReviewStatus,
  reviewNotes,
  setReviewNotes,
  isSubmitting,
  onSubmit,
  onClose,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!application) return null;

  const statusMeta = getStatusMeta(application.status);
  const StatusIcon = statusMeta.icon;
  const tierMeta = getMembershipMeta(application.membership);
  const age = formatAge(application.dateOfBirth);
  const permanentAddrStr = formatAddress(application.permanentAddress);
  const presentAddrStr = application.presentAddress?.sameAsPermanent
    ? "Same as permanent address"
    : formatAddress(application.presentAddress);

  const eduList = Array.isArray(application.educationalQualification)
    ? application.educationalQualification
    : [];
  const occDetails = application.occupationDetails || {};
  const emergency = application.emergencyContact || {};
  const hasEmergency = emergency.name || emergency.phone || emergency.relation;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              {application.profileImage ? (
                <img
                  src={application.profileImage}
                  alt={application.name || "Applicant"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  {getInitials(application.name)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="review-modal-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white truncate"
                >
                  {application.name || "Unnamed Applicant"}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${statusMeta.cls}`}
                >
                  <StatusIcon className="w-3 h-3" />
                  <span>{statusMeta.label}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {application.memberId ? `${application.memberId} · ` : ""}
                Applied {formatDate(application.createdAt, true)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close application review modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Dossier Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Membership Standing Strip */}
          <div className="p-4 rounded-xl bg-[#0B1412] dark:bg-slate-950 border border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-emerald-300" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                  Requested Membership Category
                </p>
                <p className="text-base font-semibold text-white">
                  {tierMeta.label}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 sm:text-right">
              <div>
                <p className="text-[11px] text-slate-400">Contribution Fee</p>
                <p className="text-base font-semibold text-white tabular-nums">
                  {tierMeta.amount > 0 ? formatBDT(tierMeta.amount) : "—"}
                </p>
              </div>
              <div className="pl-5 border-l border-white/15">
                <p className="text-[11px] text-slate-400">Payment Standing</p>
                <p className="text-xs font-medium text-emerald-300 capitalize mt-0.5">
                  {tierMeta.status}
                </p>
              </div>
            </div>
          </div>

          {/* 1. Personal & Identity Details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Personal &amp; Identity Record</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <DetailField label="Email Address" value={application.email} />
              <DetailField label="Phone Number" value={application.phone} mono />
              <DetailField
                label="National ID / Passport"
                value={application.nidNumber}
                mono
              />
              <DetailField
                label="Date of Birth"
                value={
                  application.dateOfBirth
                    ? `${formatDate(application.dateOfBirth)}${age !== null ? ` (${age} yrs)` : ""}`
                    : "—"
                }
              />
              <DetailField
                label="Gender & Blood Group"
                value={[
                  application.gender
                    ? application.gender.charAt(0).toUpperCase() +
                      application.gender.slice(1)
                    : "",
                  application.bloodGroup || "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
              <DetailField
                label="Connection to Raipur"
                value={application.raipurConnection}
              />
              <DetailField
                label="Father's Name"
                value={application.fatherName}
              />
              <DetailField
                label="Mother's Name"
                value={application.motherName}
              />
              <DetailField
                label="Proposer / Reference"
                value={application.referenceMember}
              />
            </div>

            {application.bio && (
              <div className="mt-3 p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Applicant Bio / Introduction
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {application.bio}
                </p>
              </div>
            )}
          </div>

          {/* 2. Addresses & Emergency Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <Home className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Addresses &amp; Emergency Contact</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <DetailField
                label="Permanent Address"
                value={permanentAddrStr || "Not provided"}
              />
              <DetailField
                label="Present / Current Address"
                value={presentAddrStr || "Not provided"}
              />
            </div>
            {hasEmergency && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <DetailField
                  label="Emergency Contact Name"
                  value={emergency.name}
                />
                <DetailField
                  label="Emergency Phone"
                  value={emergency.phone}
                  mono
                />
                <DetailField
                  label="Relationship"
                  value={emergency.relation}
                />
              </div>
            )}
          </div>

          {/* 3. Education & Occupation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Educational Qualifications</span>
              </h3>
              {eduList.length === 0 ? (
                <DetailField label="Education" value="Not provided" />
              ) : (
                <div className="space-y-2.5">
                  {eduList.map((edu, idx) => (
                    <div
                      key={edu._id || idx}
                      className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800"
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {edu.degree || "Degree not specified"}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {edu.institution || "Institution not specified"}
                        {edu.currentlyStudying
                          ? " · Currently studying"
                          : edu.yearOfPassing
                            ? ` · Class of ${edu.yearOfPassing}`
                            : ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Occupation &amp; Experience</span>
              </h3>
              <div className="space-y-2.5">
                <DetailField
                  label="Occupation Type"
                  value={formatOccupation(application.occupation)}
                />
                {(occDetails.companyName ||
                  occDetails.position ||
                  occDetails.yearsOfExperience) && (
                  <div className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 text-xs space-y-1">
                    {occDetails.position && (
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {occDetails.position}
                      </p>
                    )}
                    {occDetails.companyName && (
                      <p className="text-slate-600 dark:text-slate-400">
                        {occDetails.companyName}
                      </p>
                    )}
                    {occDetails.yearsOfExperience !== undefined &&
                      occDetails.yearsOfExperience !== null &&
                      occDetails.yearsOfExperience !== "" && (
                        <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {occDetails.yearsOfExperience} years of experience
                        </p>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Payment History (if any) */}
          {Array.isArray(application.payments) &&
            application.payments.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>Payment Records</span>
                </h3>
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
                        <tr>
                          <th className="px-3.5 py-2.5 text-left font-semibold text-slate-500">
                            Type
                          </th>
                          <th className="px-3.5 py-2.5 text-left font-semibold text-slate-500">
                            Method
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold text-slate-500">
                            Amount
                          </th>
                          <th className="px-3.5 py-2.5 text-right font-semibold text-slate-500">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {application.payments.map((p, idx) => (
                          <tr key={p._id || idx}>
                            <td className="px-3.5 py-2.5 capitalize text-slate-800 dark:text-slate-200">
                              {p.paymentType || p.type || "Membership"}
                            </td>
                            <td className="px-3.5 py-2.5 uppercase text-slate-600 dark:text-slate-400">
                              {p.paymentMethod || "—"}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-medium text-slate-900 dark:text-white tabular-nums">
                              {formatBDT(p.amount)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right capitalize font-medium text-slate-700 dark:text-slate-300">
                              {p.status || "pending"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          {/* Previous Review Audit Trail */}
          {(application.reviewedName || application.reviewedAt || application.reviewNotes) && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Previous Review Record</span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Reviewed by{" "}
                <strong className="font-medium text-slate-900 dark:text-white">
                  {application.reviewedName || "Administrator"}
                </strong>
                {application.reviewedAt
                  ? ` on ${formatDate(application.reviewedAt, true)}`
                  : ""}
              </p>
              {application.reviewNotes && (
                <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                  &ldquo;{application.reviewNotes}&rdquo;
                </p>
              )}
            </div>
          )}

          {/* Committee Decision Controls */}
          <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Committee Decision
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  id: "approved",
                  label: "Approve",
                  icon: CheckCircle2,
                  activeCls: "bg-emerald-700 border-emerald-700 text-white",
                },
                {
                  id: "review",
                  label: "Under Review",
                  icon: Clock,
                  activeCls: "bg-amber-600 border-amber-600 text-white",
                },
                {
                  id: "rejected",
                  label: "Reject",
                  icon: XCircle,
                  activeCls: "bg-red-600 border-red-600 text-white",
                },
                {
                  id: "suspended",
                  label: "Suspend",
                  icon: Ban,
                  activeCls: "bg-slate-800 border-slate-800 text-white",
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = reviewStatus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setReviewStatus(opt.id)}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? opt.activeCls
                        : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="review-notes-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Committee Review Notes (Optional)
              </label>
              <textarea
                id="review-notes-input"
                rows={2}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Add verification notes, eligibility remarks, or reason for decision..."
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Sticky Modal Action Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!reviewStatus || isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Decision...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Save Decision</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

const MembershipApplicationsPage = () => {
  const { user: currentAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [quickBusyId, setQuickBusyId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["applications"],
    queryFn: async () => {
      const res = await api.get("/auth/all_users");
      return res.data;
    },
    staleTime: 20_000,
  });

  const applications = useMemo(() => {
    const raw = data?.data || data?.users || (Array.isArray(data) ? data : []);
    return [...raw].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [data]);

  const reviewMutation = useMutation({
    mutationFn: async ({ userId, reviewData }) => {
      const res = await api.put(`/auth/review-user/${userId}`, reviewData);
      return res.data;
    },
    onSuccess: (_, variables) => {
      toast.success(
        `Application marked as ${variables.reviewData.status}.`
      );
      setSelectedApplication(null);
      setReviewStatus("");
      setReviewNotes("");
      setQuickBusyId(null);
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      setQuickBusyId(null);
      toast.error(
        err?.response?.data?.message || "Failed to submit application review."
      );
    },
  });

  const stats = useMemo(() => {
    const total = applications.length;
    const pendingReview = applications.filter(
      (a) => a.status === "pending" || a.status === "review"
    ).length;
    const approved = applications.filter((a) => a.status === "approved").length;
    const rejectedOrSuspended = applications.filter(
      (a) => a.status === "rejected" || a.status === "suspended"
    ).length;
    return { total, pendingReview, approved, rejectedOrSuspended };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      if (q) {
        const hay = [
          app.name,
          app.email,
          app.phone,
          app.memberId,
          app.nidNumber,
          app.membership?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (statusFilter === "pending_review") {
        if (app.status !== "pending" && app.status !== "review") return false;
      } else if (statusFilter !== "all" && app.status !== statusFilter) {
        return false;
      }

      if (tierFilter !== "all") {
        const tierMeta = getMembershipMeta(app.membership);
        if (tierMeta.typeKey !== tierFilter) return false;
      }

      return true;
    });
  }, [applications, searchTerm, statusFilter, tierFilter]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, tierFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * itemsPerPage;
  const currentApplications = filteredApplications.slice(
    startIdx,
    startIdx + itemsPerPage
  );

  const openReviewModal = (app) => {
    setSelectedApplication(app);
    setReviewStatus(app.status || "approved");
    setReviewNotes(app.reviewNotes || "");
  };

  const handleModalSubmit = () => {
    if (!selectedApplication || !reviewStatus) {
      toast.error("Please select a decision.");
      return;
    }

    reviewMutation.mutate({
      userId: selectedApplication._id,
      reviewData: {
        status: reviewStatus,
        reviewNotes: reviewNotes.trim(),
        reviewedAt: new Date().toISOString(),
        reviewedBy: currentAdmin?._id || "",
        reviewedName: currentAdmin?.name || "Admin",
      },
    });
  };

  const handleQuickApprove = (app) => {
    setQuickBusyId(app._id);
    reviewMutation.mutate({
      userId: app._id,
      reviewData: {
        status: "approved",
        reviewedAt: new Date().toISOString(),
        reviewedBy: currentAdmin?._id || "",
        reviewedName: currentAdmin?.name || "Admin",
      },
    });
  };

  const handleExportCsv = () => {
    if (filteredApplications.length === 0) {
      toast.error("No applications to export.");
      return;
    }

    const headers = [
      "Member ID",
      "Full Name",
      "Email",
      "Phone",
      "Membership Tier",
      "Contribution (BDT)",
      "Status",
      "NID / Passport",
      "Blood Group",
      "Occupation",
      "Applied Date",
    ];

    const escapeCell = (val) =>
      `"${String(val ?? "").replace(/"/g, '""')}"`;

    const rows = filteredApplications.map((app) => {
      const tier = getMembershipMeta(app.membership);
      return [
        app.memberId || "",
        app.name || "",
        app.email || "",
        app.phone || "",
        tier.label,
        tier.amount,
        app.status || "pending",
        app.nidNumber || "",
        app.bloodGroup || "",
        formatOccupation(app.occupation),
        formatDate(app.createdAt),
      ]
        .map(escapeCell)
        .join(",");
    });

    const csvContent = [headers.map(escapeCell).join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `raipur-club-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredApplications.length} application(s).`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
        <div className="h-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Failed to Load Membership Applications
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          {error?.response?.data?.message ||
            error?.message ||
            "Please check your connection and try again."}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Membership Admissions
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Membership Applications
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Inspect applicant credentials, requested membership tiers, and record
            committee decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Balanced KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Applications",
            value: stats.total,
            icon: Users,
            tone: "text-emerald-700 dark:text-emerald-400",
          },
          {
            label: "Pending Review",
            value: stats.pendingReview,
            icon: Clock,
            tone: "text-amber-700 dark:text-amber-400",
          },
          {
            label: "Approved Members",
            value: stats.approved,
            icon: CheckCircle2,
            tone: "text-emerald-700 dark:text-emerald-400",
          },
          {
            label: "Rejected / Suspended",
            value: stats.rejectedOrSuspended,
            icon: XCircle,
            tone: "text-slate-600 dark:text-slate-400",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 ${card.tone}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name, email, phone, member ID, or NID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:w-52 relative">
            <select
              aria-label="Filter by membership tier"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full pl-3.5 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 appearance-none cursor-pointer"
            >
              {TIER_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div
            role="tablist"
            aria-label="Filter by application status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {filteredApplications.length} of {applications.length}
          </p>
        </div>
      </div>

      {/* Applications List */}
      {filteredApplications.length > 0 ? (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Applicant
                    </th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Requested Tier
                    </th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Member ID &amp; Phone
                    </th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Applied
                    </th>
                    <th className="text-left px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Status
                    </th>
                    <th className="text-right px-5 py-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {currentApplications.map((app) => {
                    const statusMeta = getStatusMeta(app.status);
                    const StatusIcon = statusMeta.icon;
                    const tierMeta = getMembershipMeta(app.membership);
                    const isPending =
                      app.status === "pending" || app.status === "review";
                    const isRowBusy = quickBusyId === app._id;

                    return (
                      <tr
                        key={app._id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                              {app.profileImage ? (
                                <img
                                  src={app.profileImage}
                                  alt={app.name || "Applicant"}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                  {getInitials(app.name)}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 dark:text-white truncate max-w-[200px]">
                                {app.name || "Unnamed"}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                                {app.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="text-xs font-medium text-slate-900 dark:text-white">
                            {tierMeta.label}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                            {tierMeta.amount > 0
                              ? formatBDT(tierMeta.amount)
                              : "Fee not assigned"}
                          </p>
                        </td>

                        <td className="px-5 py-3.5">
                          <code className="text-xs font-mono text-slate-700 dark:text-slate-300 block">
                            {app.memberId || "—"}
                          </code>
                          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            {app.phone || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDate(app.createdAt)}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${statusMeta.cls}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusMeta.label}</span>
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isPending && (
                              <button
                                type="button"
                                disabled={isRowBusy}
                                onClick={() => handleQuickApprove(app)}
                                title="Quick approve application"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
                              >
                                {isRowBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                <span>Approve</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openReviewModal(app)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Review</span>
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
          <div className="lg:hidden space-y-3">
            {currentApplications.map((app) => {
              const statusMeta = getStatusMeta(app.status);
              const StatusIcon = statusMeta.icon;
              const tierMeta = getMembershipMeta(app.membership);
              const isPending =
                app.status === "pending" || app.status === "review";
              const isRowBusy = quickBusyId === app._id;

              return (
                <div
                  key={app._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {app.name || "Unnamed"}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {app.email}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${statusMeta.cls}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Tier
                      </span>
                      <span className="font-medium text-slate-900 dark:text-white">
                        {tierMeta.label}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Contribution
                      </span>
                      <span className="font-medium text-slate-900 dark:text-white tabular-nums">
                        {tierMeta.amount > 0 ? formatBDT(tierMeta.amount) : "—"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="tabular-nums truncate">
                        {app.phone || "—"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="tabular-nums">
                        {formatDate(app.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {isPending && (
                      <button
                        type="button"
                        disabled={isRowBusy}
                        onClick={() => handleQuickApprove(app)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {isRowBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        <span>Approve</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openReviewModal(app)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Full Dossier</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Page {safePage} of {totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (safePage <= 3) pageNum = i + 1;
                  else if (safePage >= totalPages - 2)
                    pageNum = totalPages - 4 + i;
                  else pageNum = safePage - 2 + i;

                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                        safePage === pageNum
                          ? "bg-emerald-700 text-white"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={safePage === totalPages}
                  aria-label="Next page"
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl py-16 px-4 text-center">
          <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No matching applications
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {searchTerm || statusFilter !== "all" || tierFilter !== "all"
              ? "Try clearing your search or tier/status filters."
              : "New membership applications submitted at /register will appear here."}
          </p>
          {(searchTerm || statusFilter !== "all" || tierFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
                setTierFilter("all");
              }}
              className="mt-4 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Application Dossier & Decision Modal */}
      {selectedApplication && (
        <ApplicationReviewModal
          application={selectedApplication}
          reviewStatus={reviewStatus}
          setReviewStatus={setReviewStatus}
          reviewNotes={reviewNotes}
          setReviewNotes={setReviewNotes}
          isSubmitting={reviewMutation.isPending}
          onSubmit={handleModalSubmit}
          onClose={() => setSelectedApplication(null)}
        />
      )}
    </div>
  );
};

export default MembershipApplicationsPage;
