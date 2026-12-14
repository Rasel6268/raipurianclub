"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  Users,
  Shield,
  ShieldCheck,
  Award,
  UserCheck,
  UserX,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  Upload,
  Loader2,
  AlertCircle,
  AlertTriangle,
  ListOrdered,
  LayoutList,
  Phone,
  MapPin,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import api from "@/config/api";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import useImageUpload from "@/app/hooks/useImageUpload";

const ITEMS_PER_PAGE = 12;

const MEMBER_TYPES = [
  {
    key: "patron",
    label: "Patron Member",
    shortLabel: "Patron",
    description: "Principal club benefactor and senior honour board patron.",
    badgeCls:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
  },
  {
    key: "donor",
    label: "Donor Member",
    shortLabel: "Donor",
    description: "Major contributor supporting club infrastructure & welfare.",
    badgeCls:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
  },
  {
    key: "founding",
    label: "Founding Member",
    shortLabel: "Founding",
    description: "Charter cohort member who established Raipurian Club.",
    badgeCls:
      "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700",
  },
  {
    key: "managing",
    label: "Managing Committee",
    shortLabel: "Managing",
    description: "Executive officer requiring an official committee position.",
    badgeCls:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border border-emerald-300/80 dark:border-emerald-700/70",
  },
  {
    key: "general",
    label: "General Member",
    shortLabel: "General",
    description: "Verified permanent or general club directory member.",
    badgeCls:
      "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700",
  },
];

const MANAGING_POSITIONS = [
  "Convener",
  "Chief Coordinator",
  "Assistant Chief Coordinator",
  "Member",
];

const ACCESS_ROLES = [
  {
    value: "member",
    label: "Member",
    desc: "Standard member portal access only",
  },
  {
    value: "admin",
    label: "Admin",
    desc: "Full admin console access (applications, events, fees, directory)",
  },
  {
    value: "super_admin",
    label: "Super Admin",
    desc: "Unrestricted administrative control including role promotion",
  },
];

function getTypeMeta(key) {
  return (
    MEMBER_TYPES.find((t) => t.key === key) || {
      key,
      label: key || "Member",
      shortLabel: key || "Member",
      description: "",
      badgeCls:
        "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
    }
  );
}

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getUserStatusBadge(status) {
  switch (status) {
    case "approved":
      return "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60";
    case "rejected":
    case "suspended":
      return "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60";
    case "review":
    case "pending":
    default:
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60";
  }
}

function getAccessRoleBadge(role) {
  switch (role) {
    case "super_admin":
      return "bg-[#0B1412] dark:bg-emerald-900/60 text-emerald-300 border border-emerald-700/60";
    case "admin":
      return "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60";
    case "member":
    default:
      return "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700";
  }
}

function getDefaultAddressFromUser(user) {
  const pref = user?.presentAddress?.district || user?.presentAddress?.city
    ? user.presentAddress
    : user?.permanentAddress || {};
  return {
    city: pref.district || pref.city || pref.upazila || "",
    state: pref.division || pref.state || "",
    country: pref.country || "Bangladesh",
  };
}

// ── External Modal: Add / Edit Directory Role ─────────────────────────────────
function RoleEditorModal({
  user,
  editingRecord,
  isSaving,
  onClose,
  onSave,
}) {
  const fileInputRef = useRef(null);
  const { imageHandler, loading: uploadingPhoto } = useImageUpload();

  const existingTypes = useMemo(
    () =>
      new Set(
        (user?.memberRecords || []).map((r) => r.memberType)
      ),
    [user]
  );

  const firstUnassignedType = useMemo(() => {
    const found = MEMBER_TYPES.find((t) => !existingTypes.has(t.key));
    return found?.key || "general";
  }, [existingTypes]);

  const [memberType, setMemberType] = useState(
    editingRecord?.memberType || firstUnassignedType
  );
  const [position, setPosition] = useState(editingRecord?.position || "");
  const [serialNum, setSerialNum] = useState(
    editingRecord?.serial_num ? String(editingRecord.serial_num) : ""
  );
  const [phone, setPhone] = useState(
    editingRecord?.phone || user?.phone || ""
  );
  const [image, setImage] = useState(
    editingRecord?.image || user?.profileImage || user?.image || ""
  );
  const [address, setAddress] = useState(
    editingRecord?.address
      ? {
          city: editingRecord.address.city || "",
          state: editingRecord.address.state || "",
          country: editingRecord.address.country || "Bangladesh",
        }
      : getDefaultAddressFromUser(user)
  );
  const [serialInfo, setSerialInfo] = useState({
    loading: false,
    nextSerial: null,
    takenSerials: [],
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSaving]);

  // Fetch next available serial & taken serials whenever memberType changes
  useEffect(() => {
    if (!memberType) return;
    let cancelled = false;

    const loadSerialInfo = async () => {
      setSerialInfo((prev) => ({ ...prev, loading: true }));
      try {
        const res = await api.get(`/member/next-serial/${memberType}`);
        if (!cancelled && res.data?.success && res.data.data) {
          const next = res.data.data.nextSerial;
          const taken = Array.isArray(res.data.data.takenSerials)
            ? res.data.data.takenSerials
            : [];
          setSerialInfo({
            loading: false,
            nextSerial: next,
            takenSerials: taken,
          });
          if (!editingRecord && next) {
            setSerialNum(String(next));
          }
        }
      } catch {
        if (!cancelled) {
          setSerialInfo({ loading: false, nextSerial: null, takenSerials: [] });
        }
      }
    };

    loadSerialInfo();
    return () => {
      cancelled = true;
    };
  }, [memberType, editingRecord]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP)");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Portrait image must be under 5MB");
      e.target.value = "";
      return;
    }
    const uploaded = await imageHandler(e);
    e.target.value = "";
    const url = uploaded?.[0]?.url;
    if (url) {
      setImage(url);
      toast.success("Directory portrait uploaded");
    } else {
      toast.error("Portrait upload failed");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedSerial = parseInt(serialNum, 10);
    if (Number.isNaN(parsedSerial) || parsedSerial < 1) {
      toast.error("Please enter a valid positive serial number (1 or higher)");
      return;
    }
    if (!phone.trim()) {
      toast.error("Contact phone number is required");
      return;
    }
    if (memberType === "managing" && !position) {
      toast.error("Please select a Managing Committee position");
      return;
    }

    const uid = user._id || user.id;
    const payload = {
      memberType,
      serial_num: parsedSerial,
      phone: phone.trim(),
      image: image.trim(),
      address: {
        city: address.city.trim(),
        state: address.state.trim(),
        country: address.country.trim() || "Bangladesh",
      },
      name: user.name,
      email: user.email,
      userId: uid,
      memberId: user.memberId || `RPC-${String(uid).slice(-6).toUpperCase()}`,
      ...(memberType === "managing" ? { position } : {}),
    };

    onSave({ editingId: editingRecord?._id || null, payload });
  };

  const typeMeta = getTypeMeta(memberType);
  const existingPatron =
    !editingRecord &&
    memberType === "patron" &&
    serialInfo.takenSerials.length > 0
      ? serialInfo.takenSerials[0]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isSaving && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-modal-title"
        className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Masthead */}
        <div className="px-5 sm:px-6 py-4 bg-[#0B1412] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {image ? (
              <img
                src={image}
                alt={user.name}
                className="w-11 h-11 rounded-xl object-cover border border-white/15 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-emerald-950 border border-emerald-800/70 text-emerald-300 font-semibold text-xs flex items-center justify-center shrink-0">
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
                {editingRecord ? "Edit Directory Role" : "Assign Directory Role"}
              </p>
              <h2
                id="role-modal-title"
                className="text-lg font-semibold text-white truncate mt-0.5"
              >
                {user.name}
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {user.email}
                {user.memberId ? ` · #${user.memberId}` : ""}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {/* Directory Tier + Position */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="role-member-type"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Directory Tier *
              </label>
              <div className="relative">
                <select
                  id="role-member-type"
                  value={memberType}
                  disabled={Boolean(editingRecord)}
                  onChange={(e) => {
                    setMemberType(e.target.value);
                    if (e.target.value !== "managing") setPosition("");
                  }}
                  className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {MEMBER_TYPES.map((t) => {
                    const alreadyHas =
                      !editingRecord && existingTypes.has(t.key);
                    return (
                      <option
                        key={t.key}
                        value={t.key}
                        disabled={alreadyHas}
                      >
                        {t.label}
                        {alreadyHas ? " (Already assigned)" : ""}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {editingRecord
                  ? "Tier is locked on edit. Remove and re-add to switch tier."
                  : typeMeta.description}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="role-serial-num"
                  className="text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Serial Number (#) *
                </label>
                {serialInfo.nextSerial && !editingRecord && (
                  <button
                    type="button"
                    onClick={() => setSerialNum(String(serialInfo.nextSerial))}
                    className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Use next (#{serialInfo.nextSerial})
                  </button>
                )}
              </div>
              <input
                id="role-serial-num"
                type="number"
                min={1}
                required
                value={serialNum}
                onChange={(e) => setSerialNum(e.target.value)}
                placeholder="Unique within this tier"
                className="w-full px-3 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Controls display order on the public Member Directory.
              </p>
            </div>
          </div>

          {/* Patron uniqueness reminder */}
          {existingPatron && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p>
                <strong>Patron Member</strong> is typically a unique singular
                honour. Currently{" "}
                <strong>
                  {existingPatron.name} (#{existingPatron.serial_num})
                </strong>{" "}
                holds the Patron spotlight.
              </p>
            </div>
          )}

          {/* Managing Committee Position */}
          {memberType === "managing" && (
            <div>
              <label
                htmlFor="role-position"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Committee Position *
              </label>
              <div className="relative">
                <select
                  id="role-position"
                  required
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full appearance-none pl-3 pr-8 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="">Select Executive Position</option>
                  {MANAGING_POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          )}

          {/* Occupied Serials Reference Strip */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Current {typeMeta.label} Serials
              </span>
              {serialInfo.loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              ) : (
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {serialInfo.takenSerials.length} occupied
                </span>
              )}
            </div>
            {serialInfo.takenSerials.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No members assigned in this tier yet — Serial #1 is open.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {serialInfo.takenSerials.map((s) => (
                  <span
                    key={`${s.serial_num}-${s.name}`}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                      editingRecord &&
                      Number(editingRecord.serial_num) === Number(s.serial_num)
                        ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <span className="font-mono font-semibold">
                      #{s.serial_num}
                    </span>{" "}
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Directory Portrait (optional — fixes required-image crash!) */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {image ? (
                <img
                  src={image}
                  alt="Directory portrait"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 text-xs font-semibold flex items-center justify-center shrink-0">
                  {getInitials(user.name)}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Directory Portrait (optional)
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Defaults to the member&apos;s profile photo if set.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{image ? "Replace" : "Upload Photo"}</span>
              </button>
              {image && (
                <button
                  type="button"
                  onClick={() => setImage("")}
                  aria-label="Clear portrait"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* Contact & Address */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="role-phone"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Directory Contact Phone *
              </label>
              <input
                id="role-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="role-city"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                City / District
              </label>
              <input
                id="role-city"
                type="text"
                value={address.city}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="Raipur, Lakshmipur"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="role-state"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Division / State
              </label>
              <input
                id="role-state"
                type="text"
                value={address.state}
                onChange={(e) =>
                  setAddress((p) => ({ ...p, state: e.target.value }))
                }
                placeholder="Chattogram"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || uploadingPhoto}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{editingRecord ? "Update Role" : "Assign Role"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── External Modal: Remove Directory Role Confirmation ────────────────────────
function DeleteRoleModal({ target, isDeleting, onClose, onConfirm }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isDeleting]);

  if (!target) return null;
  const meta = getTypeMeta(target.record.memberType);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-role-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200/80 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
            <Trash2 className="w-5 h-5" />
          </div>
          <h2
            id="delete-role-title"
            className="text-lg font-semibold text-slate-900 dark:text-white"
          >
            Remove Directory Role
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Remove{" "}
            <strong className="text-slate-900 dark:text-white">
              {meta.label} (#{target.record.serial_num})
            </strong>{" "}
            from{" "}
            <strong className="text-slate-900 dark:text-white">
              {target.userName}
            </strong>
            ? Their registered user account will remain intact.
          </p>
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(target.record._id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white cursor-pointer disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>Remove Role</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── External Modal: Super-Admin System Access Role Manager ────────────────────
function AccessRoleModal({
  targetUser,
  currentAdminId,
  isUpdating,
  onClose,
  onConfirm,
}) {
  const [role, setRole] = useState(targetUser?.role || "member");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isUpdating) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isUpdating]);

  if (!targetUser) return null;

  const targetId = targetUser._id || targetUser.id;
  const isSelf = String(targetId) === String(currentAdminId);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isUpdating && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="access-role-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0B1412] text-white flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Super Admin Access Control
            </p>
            <h2
              id="access-role-title"
              className="text-base font-semibold text-white mt-0.5"
            >
              Portal Permissions · {targetUser.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {isSelf && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 p-3 text-xs text-amber-900 dark:text-amber-200">
              You cannot change your own Super Admin access level to prevent
              accidental lockout.
            </div>
          )}

          {ACCESS_ROLES.map((opt) => {
            const active = role === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={isSelf}
                onClick={() => setRole(opt.value)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  active
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600/70"
                    : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {opt.label}
                  </span>
                  {active && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isUpdating}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSelf || isUpdating || role === targetUser.role}
            onClick={() => onConfirm(targetId, role)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Shield className="w-3.5 h-3.5" />
            )}
            <span>Update Access Role</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
function MemberManageContent() {
  const { user: currentUser, isSuperAdmin } = useAuth();
  const queryClient = useQueryClient();

  const [activeView, setActiveView] = useState("accounts"); // "accounts" | "roster"
  const [rosterTier, setRosterTier] = useState("managing");

  const [searchTerm, setSearchTerm] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("all"); // "all" | "assigned" | "unassigned"
  const [tierFilter, setTierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [roleModalState, setRoleModalState] = useState(null); // { user, editingRecord }
  const [deleteTarget, setDeleteTarget] = useState(null); // { record, userName }
  const [accessRoleTarget, setAccessRoleTarget] = useState(null);
  const [swappingId, setSwappingId] = useState(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, assignmentFilter, tierFilter, statusFilter]);

  // Fetch all registered users enriched with memberRecords[]
  const {
    data: users = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-all-members"],
    queryFn: async () => {
      const res = await api.get("/auth/all_users");
      const raw = res.data?.data || res.data?.users || [];
      return Array.isArray(raw) ? raw : [];
    },
    staleTime: 20_000,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-all-members"] });
    queryClient.invalidateQueries({ queryKey: ["users"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["member-portal-directory"] });
  };

  // Create or Update Directory Role
  const saveRoleMutation = useMutation({
    mutationFn: async ({ editingId, payload }) => {
      const res = editingId
        ? await api.put(`/member/${editingId}`, payload)
        : await api.post("/member", payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to save member role");
      }
      return res.data;
    },
    onSuccess: (res, vars) => {
      toast.success(
        res.message ||
          (vars.editingId
            ? "Directory role updated"
            : "Directory role assigned")
      );
      setRoleModalState(null);
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not save directory role"
      );
    },
  });

  // Delete Directory Role
  const deleteRoleMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/member/${id}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to remove role");
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Directory role removed");
      setDeleteTarget(null);
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not remove directory role"
      );
    },
  });

  // Swap Serial Order on Roster Board
  const swapSerialMutation = useMutation({
    mutationFn: async ({ firstId, secondId }) => {
      const res = await api.post("/member/swap-serial", { firstId, secondId });
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to reorder serials");
      }
      return res.data;
    },
    onMutate: ({ firstId }) => {
      setSwappingId(firstId);
    },
    onSuccess: (res) => {
      toast.success(res.message || "Roster order updated");
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not reorder roster"
      );
    },
    onSettled: () => {
      setSwappingId(null);
    },
  });

  // Super Admin: Change Portal Access Role
  const changeAccessRoleMutation = useMutation({
    mutationFn: async ({ userId, role }) => {
      const res = await api.put(`/auth/changeRole/${userId}`, { role });
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to update access role");
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Portal access role updated");
      setAccessRoleTarget(null);
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not update portal access role"
      );
    },
  });

  // Build flat roster records grouped by tier (with parent user reference for editing!)
  const { allRecords, rosterByTier, stats } = useMemo(() => {
    const byTier = {
      patron: [],
      donor: [],
      founding: [],
      managing: [],
      general: [],
    };
    const flat = [];
    let assignedUsersCount = 0;
    let adminAccountsCount = 0;

    users.forEach((u) => {
      if (u.role === "admin" || u.role === "super_admin") {
        adminAccountsCount += 1;
      }
      const recs = Array.isArray(u.memberRecords) ? u.memberRecords : [];
      if (recs.length > 0) assignedUsersCount += 1;
      recs.forEach((rec) => {
        const enriched = { ...rec, parentUser: u };
        flat.push(enriched);
        if (byTier[rec.memberType]) {
          byTier[rec.memberType].push(enriched);
        }
      });
    });

    Object.keys(byTier).forEach((k) => {
      byTier[k].sort((a, b) => (a.serial_num || 0) - (b.serial_num || 0));
    });

    return {
      allRecords: flat,
      rosterByTier: byTier,
      stats: {
        totalRoles: flat.length,
        assignedUsers: assignedUsersCount,
        unassignedUsers: Math.max(0, users.length - assignedUsersCount),
        managingCount: byTier.managing.length,
        patronDonorCount: byTier.patron.length + byTier.donor.length,
        adminAccounts: adminAccountsCount,
      },
    };
  }, [users]);

  // Filtered accounts for View 1
  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const recs = Array.isArray(u.memberRecords) ? u.memberRecords : [];

      if (assignmentFilter === "assigned" && recs.length === 0) return false;
      if (assignmentFilter === "unassigned" && recs.length > 0) return false;

      if (tierFilter !== "all") {
        if (!recs.some((r) => r.memberType === tierFilter)) return false;
      }

      if (statusFilter !== "all") {
        if (statusFilter === "pending_review") {
          if (u.status !== "pending" && u.status !== "review") return false;
        } else if (statusFilter === "restricted") {
          if (u.status !== "rejected" && u.status !== "suspended") return false;
        } else if (u.status !== statusFilter) {
          return false;
        }
      }

      if (!q) return true;
      return (
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q) ||
        (u.memberId || "").toLowerCase().includes(q) ||
        recs.some(
          (r) =>
            (r.position || "").toLowerCase().includes(q) ||
            (r.memberType || "").toLowerCase().includes(q)
        )
      );
    });
  }, [users, searchTerm, assignmentFilter, tierFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, safePage]);

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    assignmentFilter !== "all" ||
    tierFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchTerm("");
    setAssignmentFilter("all");
    setTierFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const activeTierRoster = rosterByTier[rosterTier] || [];

  if (isLoading && users.length === 0) {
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

  if (isError && users.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Member Roles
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
            Governance &amp; Directory
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Member Roles &amp; Roster
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Assign club directory tiers (multi-role supported), manage serial
            display order, and configure portal permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dual Workspace View Switcher */}
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveView("accounts")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeView === "accounts"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span>Accounts ({users.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView("roster")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                activeView === "roster"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Serial Board ({allRecords.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh member roles"
            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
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
            href="/member/all"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>All Members</span>
          </Link>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setActiveView("roster");
          }}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Directory Roles
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.totalRoles}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              Across {stats.assignedUsers} member
              {stats.assignedUsers === 1 ? "" : "s"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView("accounts");
            setAssignmentFilter("unassigned");
          }}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Unassigned Accounts
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.unassignedUsers}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              Click to filter &amp; assign
            </p>
          </div>
          <div
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
              stats.unassignedUsers > 0
                ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400"
                : "bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-500"
            }`}
          >
            <UserX className="w-4 h-4" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveView("roster");
            setRosterTier("managing");
          }}
          className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-600/50 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Managing Committee
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.managingCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {stats.patronDonorCount} patron &amp; donor
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Award className="w-4 h-4" />
          </div>
        </button>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
              Portal Admins
            </p>
            <p className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
              {stats.adminAccounts}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {isSuperAdmin ? "You can manage access" : "Admin & Super Admin"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ══ VIEW 1: MEMBER ACCOUNTS & ROLE ASSIGNMENT ═══════════════════════════ */}
      {activeView === "accounts" ? (
        <>
          {/* Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: "all", label: "All Accounts", count: users.length },
                  {
                    key: "assigned",
                    label: "Has Directory Role",
                    count: stats.assignedUsers,
                  },
                  {
                    key: "unassigned",
                    label: "Unassigned",
                    count: stats.unassignedUsers,
                  },
                ].map((tab) => {
                  const active = assignmentFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setAssignmentFilter(tab.key)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-emerald-700 text-white"
                          : "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {tab.count}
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
              <div className="relative md:col-span-6">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search member by name, email, phone, Member ID, or position..."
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
                  aria-label="Filter by directory tier"
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="all">All Directory Tiers</option>
                  {MEMBER_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>

              <div className="relative md:col-span-3">
                <select
                  aria-label="Filter by account status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full appearance-none pl-3 pr-9 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="all">All Account Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending_review">Pending / Under Review</option>
                  <option value="restricted">Rejected / Suspended</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center">
              <Users className="w-8 h-8 text-slate-400 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                No Matching Member Accounts
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Try adjusting your search query or clearing the active filters.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                >
                  Reset Filters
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
                          Member Account
                        </th>
                        <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          Standing &amp; Access
                        </th>
                        <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          Assigned Directory Roles
                        </th>
                        <th className="py-3 px-4 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                      {paginatedUsers.map((u) => {
                        const recs = Array.isArray(u.memberRecords)
                          ? u.memberRecords
                          : [];
                        const hasAllFive = recs.length >= MEMBER_TYPES.length;

                        return (
                          <tr
                            key={u._id || u.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                          >
                            <td className="py-3.5 px-4 align-top">
                              <div className="flex items-start gap-3">
                                {u.profileImage ? (
                                  <img
                                    src={u.profileImage}
                                    alt={u.name}
                                    className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0 mt-0.5"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0 mt-0.5">
                                    {getInitials(u.name)}
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                      {u.name}
                                    </p>
                                    {u.memberId && (
                                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                                        #{u.memberId}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                    {u.email}
                                  </p>
                                  {u.phone && (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                      {u.phone}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 align-top">
                              <div className="flex flex-col items-start gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${getUserStatusBadge(
                                    u.status
                                  )}`}
                                >
                                  {u.status || "pending"}
                                </span>
                                {isSuperAdmin ? (
                                  <button
                                    type="button"
                                    onClick={() => setAccessRoleTarget(u)}
                                    title="Manage portal access permissions"
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider cursor-pointer hover:opacity-85 transition-opacity ${getAccessRoleBadge(
                                      u.role
                                    )}`}
                                  >
                                    <Shield className="w-2.5 h-2.5" />
                                    <span>
                                      {(u.role || "member").replace("_", " ")}
                                    </span>
                                  </button>
                                ) : (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${getAccessRoleBadge(
                                      u.role
                                    )}`}
                                  >
                                    {(u.role || "member").replace("_", " ")}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 align-top">
                              {recs.length === 0 ? (
                                <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                                  No directory role assigned
                                </span>
                              ) : (
                                <div className="flex flex-wrap gap-2">
                                  {recs.map((rec) => {
                                    const meta = getTypeMeta(rec.memberType);
                                    return (
                                      <span
                                        key={rec._id}
                                        className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-xs font-medium ${meta.badgeCls}`}
                                      >
                                        <span>{meta.shortLabel}</span>
                                        {rec.position && (
                                          <span className="opacity-80">
                                            · {rec.position}
                                          </span>
                                        )}
                                        <span className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-mono text-[10px] font-semibold tabular-nums">
                                          #{rec.serial_num}
                                        </span>
                                        <button
                                          type="button"
                                          title="Edit directory role"
                                          onClick={() =>
                                            setRoleModalState({
                                              user: u,
                                              editingRecord: rec,
                                            })
                                          }
                                          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                        >
                                          <Edit3 className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          title="Remove directory role"
                                          onClick={() =>
                                            setDeleteTarget({
                                              record: rec,
                                              userName: u.name,
                                            })
                                          }
                                          className="p-1 rounded text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 align-top text-right">
                              <button
                                type="button"
                                disabled={hasAllFive}
                                onClick={() =>
                                  setRoleModalState({
                                    user: u,
                                    editingRecord: null,
                                  })
                                }
                                title={
                                  hasAllFive
                                    ? "All 5 directory tiers already assigned"
                                    : "Assign directory role"
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-950 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Assign Role</span>
                              </button>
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
                {paginatedUsers.map((u) => {
                  const recs = Array.isArray(u.memberRecords)
                    ? u.memberRecords
                    : [];
                  const hasAllFive = recs.length >= MEMBER_TYPES.length;

                  return (
                    <div
                      key={u._id || u.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3.5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {u.profileImage ? (
                              <img
                                src={u.profileImage}
                                alt={u.name}
                                className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0">
                                {getInitials(u.name)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                {u.name}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {u.email}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize shrink-0 ${getUserStatusBadge(
                              u.status
                            )}`}
                          >
                            {u.status || "pending"}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Assigned Directory Roles
                          </p>
                          {recs.length === 0 ? (
                            <p className="text-xs text-slate-400 italic">
                              No roles assigned
                            </p>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {recs.map((rec) => {
                                const meta = getTypeMeta(rec.memberType);
                                return (
                                  <span
                                    key={rec._id}
                                    className={`inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md text-[11px] font-medium ${meta.badgeCls}`}
                                  >
                                    <span>{meta.shortLabel}</span>
                                    <span className="font-mono text-[10px]">
                                      #{rec.serial_num}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setRoleModalState({
                                          user: u,
                                          editingRecord: rec,
                                        })
                                      }
                                      className="p-0.5 cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteTarget({
                                          record: rec,
                                          userName: u.name,
                                        })
                                      }
                                      className="p-0.5 text-red-600 dark:text-red-400 cursor-pointer"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                        {isSuperAdmin ? (
                          <button
                            type="button"
                            onClick={() => setAccessRoleTarget(u)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider cursor-pointer ${getAccessRoleBadge(
                              u.role
                            )}`}
                          >
                            <Shield className="w-3 h-3" />
                            <span>
                              {(u.role || "member").replace("_", " ")}
                            </span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400 capitalize">
                            {(u.role || "member").replace("_", " ")}
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={hasAllFive}
                          onClick={() =>
                            setRoleModalState({ user: u, editingRecord: null })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Assign Role</span>
                        </button>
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
                      {Math.min(safePage * ITEMS_PER_PAGE, filteredUsers.length)}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {filteredUsers.length}
                    </span>{" "}
                    accounts
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      ) : (
        /* ══ VIEW 2: DIRECTORY SERIAL ROSTER BOARD ═══════════════════════════ */
        <div className="space-y-5">
          {/* Tier Selector Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {MEMBER_TYPES.map((t) => {
                const count = (rosterByTier[t.key] || []).length;
                const active = rosterTier === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setRosterTier(t.key)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{t.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums ${
                        active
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

            <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Use arrows to swap public directory order
            </span>
          </div>

          {/* Ordered Roster List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {getTypeMeta(rosterTier).label} Roster
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {getTypeMeta(rosterTier).description}
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {activeTierRoster.length}{" "}
                {activeTierRoster.length === 1 ? "member" : "members"}
              </span>
            </div>

            {activeTierRoster.length === 0 ? (
              <div className="p-10 text-center">
                <Award className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  No Members Assigned to {getTypeMeta(rosterTier).label}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Switch to the Accounts tab to assign registered members to
                  this tier.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveView("accounts")}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign From Accounts</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {activeTierRoster.map((rec, index) => {
                  const isFirst = index === 0;
                  const isLast = index === activeTierRoster.length - 1;
                  const isBusy =
                    swapSerialMutation.isPending && swappingId === rec._id;

                  return (
                    <div
                      key={rec._id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#0B1412] text-emerald-300 font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                          #{rec.serial_num}
                        </div>

                        {rec.image || rec.parentUser?.profileImage ? (
                          <img
                            src={rec.image || rec.parentUser?.profileImage}
                            alt={rec.name}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0">
                            {getInitials(rec.name)}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {rec.name}
                            </p>
                            {rec.position && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                                {rec.position}
                              </span>
                            )}
                            {rec.memberId && (
                              <span className="text-[10px] font-mono text-slate-400">
                                #{rec.memberId}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {rec.phone && (
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="w-3 h-3" />
                                {rec.phone}
                              </span>
                            )}
                            {(rec.address?.city || rec.address?.state) && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {[rec.address?.city, rec.address?.state]
                                  .filter(Boolean)
                                  .join(", ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isFirst || swapSerialMutation.isPending}
                          onClick={() =>
                            swapSerialMutation.mutate({
                              firstId: rec._id,
                              secondId: activeTierRoster[index - 1]._id,
                            })
                          }
                          title="Move up in directory order"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <ArrowUp className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isLast || swapSerialMutation.isPending}
                          onClick={() =>
                            swapSerialMutation.mutate({
                              firstId: rec._id,
                              secondId: activeTierRoster[index + 1]._id,
                            })
                          }
                          title="Move down in directory order"
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRoleModalState({
                              user: rec.parentUser,
                              editingRecord: rec,
                            })
                          }
                          title="Edit role details"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              record: rec,
                              userName: rec.name,
                            })
                          }
                          title="Remove from tier"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {roleModalState && (
        <RoleEditorModal
          user={roleModalState.user}
          editingRecord={roleModalState.editingRecord}
          isSaving={saveRoleMutation.isPending}
          onClose={() => setRoleModalState(null)}
          onSave={(vars) => saveRoleMutation.mutate(vars)}
        />
      )}

      {deleteTarget && (
        <DeleteRoleModal
          target={deleteTarget}
          isDeleting={deleteRoleMutation.isPending}
          onClose={() => setDeleteTarget(null)}
          onConfirm={(id) => deleteRoleMutation.mutate(id)}
        />
      )}

      {accessRoleTarget && (
        <AccessRoleModal
          targetUser={accessRoleTarget}
          currentAdminId={currentUser?._id || currentUser?.id}
          isUpdating={changeAccessRoleMutation.isPending}
          onClose={() => setAccessRoleTarget(null)}
          onConfirm={(userId, role) =>
            changeAccessRoleMutation.mutate({ userId, role })
          }
        />
      )}
    </div>
  );
}

export default function MemberManagementPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <MemberManageContent />
    </ProtectedRoute>
  );
}
