// app/(admin)/member/all/page.jsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  Search,
  RefreshCw,
  Download,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,
  Shield,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Eye,
  X,
  Copy,
  Check,
  LayoutGrid,
  List,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  Home,
  Droplets,
  ArrowUpRight,
  Ban,
} from "lucide-react";
import api from "@/config/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { occupations } from "@/data/data";

const DIRECTORY_ROLE_OPTIONS = [
  { value: "all", label: "All Directory Roles" },
  { value: "patron", label: "Patron" },
  { value: "donor", label: "Donor" },
  { value: "founding", label: "Founding Member" },
  { value: "managing", label: "Managing Committee" },
  { value: "general", label: "General Member" },
  { value: "none", label: "No Directory Role" },
];

const TIER_OPTIONS = [
  { value: "all", label: "All Membership Tiers" },
  { value: "patron", label: "Patron Member" },
  { value: "donor", label: "Donor Member" },
  { value: "life", label: "Life Member" },
  { value: "founder", label: "Founder Member" },
  { value: "general", label: "General / Permanent" },
  { value: "associate", label: "Associate / Use" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "approved", label: "Approved" },
  { value: "pending_review", label: "Pending / Review" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
];

const DIRECTORY_TYPE_LABELS = {
  patron: "Patron",
  donor: "Donor",
  founding: "Founding",
  managing: "Managing",
  general: "General",
};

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

function formatOccupation(val) {
  if (!val) return "Not specified";
  const found = occupations.find((o) => o.value === val);
  if (found) return found.label;
  return String(val)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(iso) {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatAddressFull(addr) {
  if (!addr) return "";
  return [
    addr.villageOrArea || addr.street,
    addr.upazila,
    addr.district || addr.city,
    addr.division || addr.state,
    addr.postalCode,
    addr.country,
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean)
    .join(", ");
}

function formatLocationShort(member) {
  const addr = member.presentAddress?.district
    ? member.presentAddress
    : member.permanentAddress;
  if (!addr) return "Bangladesh";
  const parts = [
    addr.upazila,
    addr.district || addr.city,
    addr.country && addr.country !== "Bangladesh" ? addr.country : "",
  ]
    .map((v) => String(v || "").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : addr.country || "Bangladesh";
}

function formatBDT(amount) {
  const num = Number(amount) || 0;
  return `৳${num.toLocaleString("en-IN")}`;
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

function getMemberPhoto(member) {
  if (member.profileImage) return member.profileImage;
  const recWithImg = (member.memberRecords || []).find((r) => r.image);
  return recWithImg?.image || "";
}

function InfoTile({ label, value, mono = false }) {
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

function MemberProfileModal({ member, onClose }) {
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!member) return null;

  const statusMeta = getStatusMeta(member.status);
  const StatusIcon = statusMeta.icon;
  const photo = getMemberPhoto(member);
  const age = formatAge(member.dateOfBirth);
  const permAddress = formatAddressFull(member.permanentAddress);
  const presAddress = member.presentAddress?.sameAsPermanent
    ? "Same as permanent address"
    : formatAddressFull(member.presentAddress);
  const eduList = Array.isArray(member.educationalQualification)
    ? member.educationalQualification
    : [];
  const occDetails = member.occupationDetails || {};
  const emergency = member.emergencyContact || {};
  const memberRecords = Array.isArray(member.memberRecords)
    ? member.memberRecords
    : [];

  const handleCopyId = async () => {
    if (!member.memberId) return;
    try {
      await navigator.clipboard.writeText(member.memberId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      toast.error("Could not copy Member ID");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-detail-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural Dark Masthead */}
        <div className="bg-[#0B1412] text-white px-5 sm:px-6 py-5 border-b border-slate-800 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-800 border border-white/15 overflow-hidden flex items-center justify-center shrink-0">
                {photo ? (
                  <img
                    src={photo}
                    alt={member.name || "Member"}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-lg font-semibold text-emerald-300">
                    {getInitials(member.name)}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="member-detail-title"
                    className="text-lg sm:text-xl font-semibold text-white truncate"
                  >
                    {member.name || "Unnamed Member"}
                  </h2>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${statusMeta.cls}`}
                  >
                    <StatusIcon className="w-3 h-3" />
                    <span>{statusMeta.label}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 mt-1">
                  {member.memberId && (
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="inline-flex items-center gap-1 font-mono text-emerald-300 hover:underline cursor-pointer"
                    >
                      <span>{member.memberId}</span>
                      {copiedId ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3 opacity-75" />
                      )}
                    </button>
                  )}
                  <span>·</span>
                  <span>{formatOccupation(member.occupation)}</span>
                  <span>·</span>
                  <span>Joined {formatDate(member.createdAt)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close member profile"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Profile Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Membership Tier & Official Directory Roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                Membership Standing
              </p>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-base font-semibold text-slate-900 dark:text-white">
                  {member.membership?.name || "Not selected"}
                </p>
                {member.membership?.amount > 0 && (
                  <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatBDT(member.membership.amount)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 capitalize">
                Payment status: {member.membership?.status || "pending"} · System
                role: {String(member.role || "member").replace("_", " ")}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                Official Directory Roles ({memberRecords.length})
              </p>
              {memberRecords.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No official public directory role assigned yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {memberRecords.map((rec) => (
                    <span
                      key={rec._id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                    >
                      <span>
                        {DIRECTORY_TYPE_LABELS[rec.memberType] || rec.memberType}
                        {rec.position ? ` · ${rec.position}` : ""}
                      </span>
                      {rec.serial_num !== undefined && (
                        <span className="text-[10px] opacity-75 tabular-nums">
                          #{rec.serial_num}
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Personal & Identity */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Personal &amp; Contact Record</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <InfoTile label="Email Address" value={member.email} />
              <InfoTile label="Phone Number" value={member.phone} mono />
              <InfoTile
                label="National ID / Passport"
                value={member.nidNumber}
                mono
              />
              <InfoTile
                label="Date of Birth"
                value={
                  member.dateOfBirth
                    ? `${formatDate(member.dateOfBirth)}${age !== null ? ` (${age} yrs)` : ""}`
                    : "—"
                }
              />
              <InfoTile
                label="Gender & Blood Group"
                value={[
                  member.gender
                    ? member.gender.charAt(0).toUpperCase() +
                      member.gender.slice(1)
                    : "",
                  member.bloodGroup || "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              />
              <InfoTile
                label="Connection to Raipur"
                value={member.raipurConnection}
              />
              <InfoTile label="Father's Name" value={member.fatherName} />
              <InfoTile label="Mother's Name" value={member.motherName} />
              <InfoTile
                label="Proposer / Reference"
                value={member.referenceMember}
              />
            </div>

            {member.bio && (
              <div className="mt-3 p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Member Bio
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {member.bio}
                </p>
              </div>
            )}
          </div>

          {/* Addresses & Emergency */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
              <Home className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>Addresses &amp; Emergency Contact</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <InfoTile
                label="Permanent Address"
                value={permAddress || "Not provided"}
              />
              <InfoTile
                label="Present / Current Address"
                value={presAddress || "Not provided"}
              />
            </div>
            {(emergency.name || emergency.phone || emergency.relation) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <InfoTile label="Emergency Contact" value={emergency.name} />
                <InfoTile
                  label="Emergency Phone"
                  value={emergency.phone}
                  mono
                />
                <InfoTile label="Relationship" value={emergency.relation} />
              </div>
            )}
          </div>

          {/* Education & Profession */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Education</span>
              </h3>
              {eduList.length === 0 ? (
                <InfoTile label="Qualifications" value="Not provided" />
              ) : (
                <div className="space-y-2">
                  {eduList.map((edu, idx) => (
                    <div
                      key={edu._id || idx}
                      className="p-3 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800"
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {edu.degree || "Degree"}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {edu.institution || "Institution"}
                        {edu.currentlyStudying
                          ? " · Currently studying"
                          : edu.yearOfPassing
                            ? ` · ${edu.yearOfPassing}`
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
                <span>Profession</span>
              </h3>
              <div className="space-y-2">
                <InfoTile
                  label="Occupation"
                  value={formatOccupation(member.occupation)}
                />
                {(occDetails.position || occDetails.companyName) && (
                  <InfoTile
                    label="Role & Organization"
                    value={[
                      occDetails.position,
                      occDetails.companyName,
                      occDetails.yearsOfExperience
                        ? `${occDetails.yearsOfExperience} yrs exp`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {member.phone && (
              <a
                href={`tel:${member.phone}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Call</span>
              </a>
            )}
            {member.email && (
              <a
                href={`mailto:${member.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>Email</span>
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/member_manage"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
            >
              <span>Manage Roles</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AllMembersContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [directoryFilter, setDirectoryFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "table"
  const [selectedMember, setSelectedMember] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = viewMode === "cards" ? 12 : 15;

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["admin-all-members"],
    queryFn: async () => {
      const res = await api.get("/auth/all_users");
      return res.data;
    },
    staleTime: 20_000,
  });

  const members = useMemo(() => {
    const raw = data?.data || data?.users || (Array.isArray(data) ? data : []);
    return [...raw].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [data]);

  const stats = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return {
      total: members.length,
      approved: members.filter((m) => m.status === "approved").length,
      withDirectoryRole: members.filter(
        (m) => Array.isArray(m.memberRecords) && m.memberRecords.length > 0
      ).length,
      joinedRecent: members.filter(
        (m) => m.createdAt && new Date(m.createdAt) >= thirtyDaysAgo
      ).length,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return members.filter((m) => {
      if (q) {
        const hay = [
          m.name,
          m.email,
          m.phone,
          m.memberId,
          m.bloodGroup,
          m.nidNumber,
          formatOccupation(m.occupation),
          m.membership?.name,
          formatLocationShort(m),
          ...(m.memberRecords || []).map((r) => `${r.memberType} ${r.position || ""}`),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (directoryFilter === "none") {
        if ((m.memberRecords || []).length > 0) return false;
      } else if (directoryFilter !== "all") {
        const hasType = (m.memberRecords || []).some(
          (r) => r.memberType === directoryFilter
        );
        if (!hasType) return false;
      }

      if (tierFilter !== "all") {
        const mTier = String(m.membership?.type || "").toLowerCase();
        if (mTier !== tierFilter) return false;
      }

      if (statusFilter === "pending_review") {
        if (m.status !== "pending" && m.status !== "review") return false;
      } else if (statusFilter !== "all" && m.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [members, searchTerm, directoryFilter, tierFilter, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, directoryFilter, tierFilter, statusFilter, viewMode]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageMembers = filteredMembers.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const handleExportCsv = () => {
    if (filteredMembers.length === 0) {
      toast.error("No members to export.");
      return;
    }

    const headers = [
      "Member ID",
      "Full Name",
      "Email",
      "Phone",
      "Status",
      "Membership Tier",
      "Directory Roles",
      "Occupation",
      "Blood Group",
      "Location",
      "Joined Date",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

    const rows = filteredMembers.map((m) =>
      [
        m.memberId || "",
        m.name || "",
        m.email || "",
        m.phone || "",
        m.status || "pending",
        m.membership?.name || "Not selected",
        (m.memberRecords || [])
          .map(
            (r) =>
              `${DIRECTORY_TYPE_LABELS[r.memberType] || r.memberType}${r.position ? ` (${r.position})` : ""}`
          )
          .join("; "),
        formatOccupation(m.occupation),
        m.bloodGroup || "",
        formatLocationShort(m),
        formatDate(m.createdAt),
      ]
        .map(esc)
        .join(",")
    );

    const csv = [headers.map(esc).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `raipur-club-members-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredMembers.length} member(s).`);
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Member Directory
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

  const hasActiveFilters =
    searchTerm ||
    directoryFilter !== "all" ||
    tierFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Member Directory
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            All Club Members
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Live directory of registered member accounts, membership tiers, and
            official club standings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Cards / Table Switch */}
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card grid view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table list view"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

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
            aria-label="Refresh directory"
            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin text-emerald-700 dark:text-emerald-400" : ""}`}
            />
          </button>

          <Link
            href="/member_manage"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Assign Roles</span>
          </Link>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Accounts", value: stats.total, icon: Users },
          {
            label: "Approved Members",
            value: stats.approved,
            icon: CheckCircle2,
          },
          {
            label: "Directory Roles",
            value: stats.withDirectoryRole,
            icon: Shield,
          },
          {
            label: "Joined (30 Days)",
            value: stats.joinedRecent,
            icon: Calendar,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </p>
                <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                  {kpi.value}
                </p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search name, email, phone, ID, blood group, city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-8 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-3 relative">
            <select
              aria-label="Filter by directory role"
              value={directoryFilter}
              onChange={(e) => setDirectoryFilter(e.target.value)}
              className="w-full pl-3 pr-8 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 appearance-none cursor-pointer"
            >
              {DIRECTORY_ROLE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="md:col-span-2 relative">
            <select
              aria-label="Filter by membership tier"
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="w-full pl-3 pr-8 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 appearance-none cursor-pointer"
            >
              {TIER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="md:col-span-2 relative">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-3 pr-8 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 appearance-none cursor-pointer"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {filteredMembers.length} of {members.length} member
            {members.length === 1 ? "" : "s"}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setDirectoryFilter("all");
                setTierFilter("all");
                setStatusFilter("all");
              }}
              className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Results Area */}
      {pageMembers.length > 0 ? (
        <>
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {pageMembers.map((member) => {
                const statusMeta = getStatusMeta(member.status);
                const StatusIcon = statusMeta.icon;
                const photo = getMemberPhoto(member);
                const records = member.memberRecords || [];

                return (
                  <article
                    key={member._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-700/40 dark:hover:border-emerald-500/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                            {photo ? (
                              <img
                                src={photo}
                                alt={member.name || "Member"}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                                {getInitials(member.name)}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {member.name || "Unnamed Member"}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {formatOccupation(member.occupation)}
                            </p>
                            {member.memberId && (
                              <code className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                                {member.memberId}
                              </code>
                            )}
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${statusMeta.cls}`}
                        >
                          <StatusIcon className="w-3 h-3" />
                          <span>{statusMeta.label}</span>
                        </span>
                      </div>

                      {/* Badges: Membership Tier + Official Directory Roles + Blood Group */}
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {member.membership?.name && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                            {member.membership.name}
                          </span>
                        )}
                        {records.map((rec) => (
                          <span
                            key={rec._id}
                            className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60"
                          >
                            {DIRECTORY_TYPE_LABELS[rec.memberType] ||
                              rec.memberType}
                            {rec.position ? ` · ${rec.position}` : ""}
                          </span>
                        ))}
                        {member.bloodGroup && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800">
                            <Droplets className="w-3 h-3 text-red-500" />
                            <span>{member.bloodGroup}</span>
                          </span>
                        )}
                      </div>

                      {/* Contact & Location */}
                      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <p className="flex items-center gap-2 truncate">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{member.email}</span>
                        </p>
                        <p className="flex items-center gap-2 tabular-nums">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{member.phone || "—"}</span>
                        </p>
                        <p className="flex items-center gap-2 truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {formatLocationShort(member)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        Joined {formatDate(member.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedMember(member)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Profile</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Dense Table View */
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Member
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Tier &amp; Directory Role
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Contact &amp; Location
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pageMembers.map((member) => {
                      const statusMeta = getStatusMeta(member.status);
                      const StatusIcon = statusMeta.icon;
                      const photo = getMemberPhoto(member);
                      const records = member.memberRecords || [];

                      return (
                        <tr
                          key={member._id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                                {photo ? (
                                  <img
                                    src={photo}
                                    alt={member.name || "Member"}
                                    className="w-full h-full object-cover object-top"
                                  />
                                ) : (
                                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                    {getInitials(member.name)}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-slate-900 dark:text-white truncate max-w-[190px]">
                                  {member.name || "Unnamed"}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                                  {member.memberId || "—"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-3.5 text-xs">
                            <p className="font-medium text-slate-900 dark:text-white">
                              {member.membership?.name || "Not selected"}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {records.length > 0
                                ? records
                                    .map(
                                      (r) =>
                                        DIRECTORY_TYPE_LABELS[r.memberType] ||
                                        r.memberType
                                    )
                                    .join(", ")
                                : "No directory role"}
                            </p>
                          </td>

                          <td className="px-5 py-3.5 text-xs">
                            <p className="text-slate-800 dark:text-slate-200 tabular-nums">
                              {member.phone || "—"}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 truncate max-w-[200px] mt-0.5">
                              {formatLocationShort(member)}
                            </p>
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
                            <button
                              type="button"
                              onClick={() => setSelectedMember(member)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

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
            No matching members found
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {hasActiveFilters
              ? "Try adjusting your search or filter criteria."
              : "Registered Raipurian Club members will appear here."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setDirectoryFilter("all");
                setTierFilter("all");
                setStatusFilter("all");
              }}
              className="mt-4 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Member Profile Modal */}
      {selectedMember && (
        <MemberProfileModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
}

export default function AdminAllMembersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <AllMembersContent />
    </ProtectedRoute>
  );
}
