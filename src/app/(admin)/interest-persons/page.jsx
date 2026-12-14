// app/(admin)/interest-persons/page.jsx
"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  Search,
  Eye,
  MessageSquare,
  X,
  Download,
  Trash2,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  PhoneCall,
  FileText,
  Loader2,
  PhoneOutgoing,
  PhoneIncoming,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Calendar,
} from "lucide-react";
import api from "@/config/api";
import { useAuth } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

const STATUS_META = {
  new: {
    label: "New",
    icon: UserPlus,
    cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
  },
  contacted: {
    label: "Contacted",
    icon: PhoneCall,
    cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700",
  },
  ongoing: {
    label: "Ongoing",
    icon: MessageSquare,
    cls: "bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50",
  },
  converted: {
    label: "Converted",
    icon: CheckCircle2,
    cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
  },
  "not-interested": {
    label: "Not Interested",
    icon: X,
    cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
  },
};

const PIPELINE_STAGES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "ongoing", label: "Ongoing" },
  { id: "converted", label: "Converted" },
  { id: "not-interested", label: "Not Interested" },
];

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(iso, withTime = false) {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function normalizeLead(doc) {
  if (!doc) return null;
  return {
    id: doc._id,
    name: doc.name || "Unnamed Lead",
    email: doc.email || "",
    phone: doc.contactInfo?.mobile || "",
    permanentAddress: doc.contactInfo?.permanentAddress || "",
    temporaryAddress: doc.contactInfo?.temporaryAddress || "",
    locationShort:
      doc.contactInfo?.permanentAddress?.split(",")[0]?.trim() ||
      "Not specified",
    education: doc.education || "",
    profession: doc.profession || "",
    interestedToJoin: doc.interestedToJoin || "",
    questions: doc.questions || "",
    status: doc.status || "new",
    callHistory: Array.isArray(doc.callHistory) ? doc.callHistory : [],
    notes: Array.isArray(doc.notes) ? doc.notes : [],
    convertedToMember: doc.convertedToMember || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function LeadCrmModal({
  lead,
  initialTab,
  onClose,
  onStatusChange,
  onLogCall,
  onAddNote,
  onDelete,
  isMutating,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || "overview");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [callForm, setCallForm] = useState({
    type: "outgoing",
    duration: "",
    summary: "",
    followUp: "",
  });
  const [noteContent, setNoteContent] = useState("");

  useEffect(() => {
    setActiveTab(initialTab || "overview");
    setConfirmDelete(false);
  }, [lead?.id, initialTab]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!lead) return null;

  const statusMeta = STATUS_META[lead.status] || STATUS_META.new;
  const StatusIcon = statusMeta.icon;

  const handleCallSubmit = (e) => {
    e.preventDefault();
    if (!callForm.summary.trim()) {
      toast.error("Please enter a call summary.");
      return;
    }
    onLogCall(lead.id, callForm, () => {
      setCallForm({ type: "outgoing", duration: "", summary: "", followUp: "" });
    });
  };

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteContent.trim()) {
      toast.error("Please enter a note.");
      return;
    }
    onAddNote(lead.id, noteContent.trim(), () => {
      setNoteContent("");
    });
  };

  const sortedCalls = [...lead.callHistory].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );
  const sortedNotes = [...lead.notes].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );

  const fieldCls =
    "w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-crm-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center shrink-0">
              {getInitials(lead.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="lead-crm-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white truncate"
                >
                  {lead.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${statusMeta.cls}`}
                >
                  <StatusIcon className="w-3 h-3" />
                  <span>{statusMeta.label}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                {[lead.profession, lead.education].filter(Boolean).join(" · ") ||
                  "Prospective member"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lead modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pipeline Stage Bar + Tabs */}
        <div className="px-5 sm:px-6 py-3.5 bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
              Pipeline Stage
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PIPELINE_STAGES.map((stage) => {
                const isCurrent = lead.status === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={isMutating || isCurrent}
                    onClick={() => onStatusChange(lead.id, stage.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer disabled:cursor-default ${
                      isCurrent
                        ? "bg-emerald-700 text-white"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-700/50 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modal Sub-Tabs */}
          <div
            role="tablist"
            className="flex items-center gap-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800"
          >
            {[
              { id: "overview", label: "Inquiry Details" },
              { id: "calls", label: `Call Log (${lead.callHistory.length})` },
              { id: "notes", label: `Internal Notes (${lead.notes.length})` },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 dark:bg-emerald-700 text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Email Address
                  </p>
                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                      className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline mt-0.5 inline-flex items-center gap-1.5 break-all"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>{lead.email}</span>
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                      —
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Mobile Phone
                  </p>
                  {lead.phone ? (
                    <a
                      href={`tel:${lead.phone}`}
                      className="text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline mt-0.5 inline-flex items-center gap-1.5 tabular-nums"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{lead.phone}</span>
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                      —
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Profession
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                    {lead.profession || "—"}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Education
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                    {lead.education || "—"}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 sm:col-span-2">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Permanent Address
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                    {lead.permanentAddress || "Not provided"}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 sm:col-span-2">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Temporary / Present Address
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                    {lead.temporaryAddress || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1.5">
                    Interest &amp; Motivation to Join
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {lead.interestedToJoin || "Not provided"}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1.5">
                    Questions / Message
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {lead.questions || "No message provided"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 tabular-nums">
                <span>Submitted: {formatDate(lead.createdAt, true)}</span>
                {lead.convertedToMember && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    Converted: {formatDate(lead.convertedToMember, true)}
                  </span>
                )}
              </div>
            </>
          )}

          {activeTab === "calls" && (
            <div className="space-y-5">
              {/* Inline Log Call Form */}
              <form
                onSubmit={handleCallSubmit}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3.5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">
                  Log New Call
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="call-type"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Call Direction
                    </label>
                    <select
                      id="call-type"
                      value={callForm.type}
                      onChange={(e) =>
                        setCallForm((p) => ({ ...p, type: e.target.value }))
                      }
                      className={fieldCls}
                    >
                      <option value="outgoing">Outgoing Call</option>
                      <option value="incoming">Incoming Call</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="call-duration"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Duration (Optional)
                    </label>
                    <input
                      id="call-duration"
                      type="text"
                      value={callForm.duration}
                      onChange={(e) =>
                        setCallForm((p) => ({ ...p, duration: e.target.value }))
                      }
                      placeholder="e.g., 8 min"
                      className={fieldCls}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="call-summary"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Call Summary <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="call-summary"
                    rows={2}
                    value={callForm.summary}
                    onChange={(e) =>
                      setCallForm((p) => ({ ...p, summary: e.target.value }))
                    }
                    placeholder="Key points discussed with prospective member..."
                    className={`${fieldCls} resize-none`}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label
                      htmlFor="call-followup"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Next Follow-Up Action (Optional)
                    </label>
                    <input
                      id="call-followup"
                      type="text"
                      value={callForm.followUp}
                      onChange={(e) =>
                        setCallForm((p) => ({ ...p, followUp: e.target.value }))
                      }
                      placeholder="e.g., Share membership brochure on Friday"
                      className={fieldCls}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors min-h-[38px] disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {isMutating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <PhoneCall className="w-3.5 h-3.5" />
                    )}
                    <span>Save Call Record</span>
                  </button>
                </div>
              </form>

              {/* Call History Timeline */}
              {sortedCalls.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No call records logged yet for {lead.name}.
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedCalls.map((call, idx) => (
                    <div
                      key={call.id || idx}
                      className="p-4 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-900 dark:text-white">
                          {call.type === "incoming" ? (
                            <PhoneIncoming className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <PhoneOutgoing className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                          )}
                          <span>
                            {call.type === "incoming" ? "Incoming" : "Outgoing"}{" "}
                            Call
                          </span>
                          {call.duration && (
                            <span className="text-slate-400">
                              · {call.duration}
                            </span>
                          )}
                          {call.author && (
                            <span className="text-slate-400">
                              · by {call.author}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {formatDate(call.date, true)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {call.summary}
                      </p>
                      {call.followUp && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
                          Follow-up: {call.followUp}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "notes" && (
            <div className="space-y-5">
              {/* Inline Note Form */}
              <form
                onSubmit={handleNoteSubmit}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <label
                  htmlFor="crm-note-text"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300"
                >
                  Add Internal Note
                </label>
                <textarea
                  id="crm-note-text"
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write internal membership desk notes..."
                  className={`${fieldCls} resize-none`}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isMutating}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isMutating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    <span>Save Note</span>
                  </button>
                </div>
              </form>

              {sortedNotes.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  No internal notes added yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedNotes.map((note, idx) => (
                    <div
                      key={note.id || idx}
                      className="p-4 rounded-xl bg-white dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {note.author || "Admin"}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {formatDate(note.date, true)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {note.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Lead</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                Permanently delete?
              </span>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => onDelete(lead.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function InterestPersonsContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [filterStatus, setFilterStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedLead, setSelectedLead] = useState(null);
  const [modalInitialTab, setModalInitialTab] = useState("overview");

  const itemsPerPage = 10;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["interest-persons", currentPage, filterStatus, debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(itemsPerPage),
      });
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await api.get(`/Interestforjoin/all?${params.toString()}`);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to load inquiries");
      }
      return res.data;
    },
    staleTime: 15_000,
  });

  const leads = (data?.data || []).map(normalizeLead).filter(Boolean);
  const pagination = data?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalItems: leads.length,
  };
  const stats = data?.stats || {
    total: pagination.totalItems || leads.length,
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    ongoing: leads.filter((l) => l.status === "ongoing").length,
    converted: leads.filter((l) => l.status === "converted").length,
    notInterested: leads.filter((l) => l.status === "not-interested").length,
  };

  const syncAfterMutation = (updatedDoc) => {
    if (updatedDoc) {
      setSelectedLead(normalizeLead(updatedDoc));
    }
    queryClient.invalidateQueries({ queryKey: ["interest-persons"] });
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      if (status === "converted") {
        const res = await api.post(`/Interestforjoin/convert/${id}`, {
          convertedDate: new Date().toISOString(),
        });
        return res.data;
      }
      const res = await api.patch(`/Interestforjoin/update-status/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: (res, { status }) => {
      toast.success(
        status === "converted"
          ? "Lead marked as converted."
          : `Status updated to ${STATUS_META[status]?.label || status}.`
      );
      syncAfterMutation(res?.data);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not update status.");
    },
  });

  const callMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await api.post(`/Interestforjoin/add-call-record/${id}`, {
        ...payload,
        date: new Date().toISOString(),
      });
      return res.data;
    },
    onSuccess: (res, { onDone }) => {
      toast.success("Call record saved.");
      if (onDone) onDone();
      syncAfterMutation(res?.data);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Could not save call record."
      );
    },
  });

  const noteMutation = useMutation({
    mutationFn: async ({ id, content }) => {
      const res = await api.post(`/Interestforjoin/add-note/${id}`, {
        content,
        date: new Date().toISOString(),
        author: user?.name || "Admin",
      });
      return res.data;
    },
    onSuccess: (res, { onDone }) => {
      toast.success("Internal note added.");
      if (onDone) onDone();
      syncAfterMutation(res?.data);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not save note.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/Interestforjoin/delete/${id}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Inquiry deleted.");
      setSelectedLead(null);
      queryClient.invalidateQueries({ queryKey: ["interest-persons"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Could not delete entry.");
    },
  });

  const isMutating =
    statusMutation.isPending ||
    callMutation.isPending ||
    noteMutation.isPending ||
    deleteMutation.isPending;

  const openLeadModal = (lead, tab = "overview") => {
    setModalInitialTab(tab);
    setSelectedLead(lead);
  };

  const handleExportCsv = () => {
    if (leads.length === 0) {
      toast.error("No inquiries on this view to export.");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Phone",
      "Profession",
      "Education",
      "Permanent Address",
      "Status",
      "Calls Logged",
      "Notes",
      "Submitted Date",
      "Converted Date",
    ];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

    const rows = leads.map((l) =>
      [
        l.name,
        l.email,
        l.phone,
        l.profession,
        l.education,
        l.permanentAddress,
        l.status,
        l.callHistory.length,
        l.notes.length,
        formatDate(l.createdAt),
        l.convertedToMember ? formatDate(l.convertedToMember) : "",
      ]
        .map(esc)
        .join(",")
    );

    const csv = [headers.map(esc).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `raipur-club-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${leads.length} inquiry record(s).`);
  };

  if (isError) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-xl mx-auto my-10">
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Unable to Load Join Inquiries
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
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Membership Desk CRM
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Interest to Join Inquiries
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track prospective members, log outreach calls, record committee
            notes, and manage conversions.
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

      {/* 6-Card Interactive Pipeline Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { id: "all", label: "Total Leads", value: stats.total },
          { id: "new", label: "New", value: stats.new },
          { id: "contacted", label: "Contacted", value: stats.contacted },
          { id: "ongoing", label: "Ongoing", value: stats.ongoing },
          { id: "converted", label: "Converted", value: stats.converted },
          {
            id: "not-interested",
            label: "Not Interested",
            value: stats.notInterested,
          },
        ].map((card) => {
          const active = filterStatus === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setFilterStatus(card.id)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? "bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-700 dark:border-emerald-500 ring-1 ring-emerald-700/20"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 truncate">
                {card.label}
              </p>
              <p className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums mt-1">
                {card.value}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search across MongoDB by name, email, phone, profession, or address..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
          {pagination.totalItems} matching record
          {pagination.totalItems === 1 ? "" : "s"}
        </p>
      </div>

      {/* Main Leads List */}
      {isLoading ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-emerald-700 dark:text-emerald-400 animate-spin" />
        </div>
      ) : leads.length > 0 ? (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Prospective Member
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Contact &amp; Location
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      CRM Activity
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Stage
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Submitted
                    </th>
                    <th className="px-5 py-3 text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.1em]">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {leads.map((lead) => {
                    const statusMeta =
                      STATUS_META[lead.status] || STATUS_META.new;
                    const StatusIcon = statusMeta.icon;
                    return (
                      <tr
                        key={lead.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                              {getInitials(lead.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 dark:text-white truncate max-w-[200px]">
                                {lead.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                                {lead.profession || "—"}
                                {lead.education ? ` · ${lead.education}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-xs">
                          <p className="text-slate-800 dark:text-slate-200 tabular-nums">
                            {lead.phone || "—"}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 truncate max-w-[210px] mt-0.5">
                            {lead.email} · {lead.locationShort}
                          </p>
                        </td>

                        <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          <span>{lead.callHistory.length} calls</span>
                          <span className="mx-1.5 text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span>{lead.notes.length} notes</span>
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${statusMeta.cls}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusMeta.label}</span>
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDate(lead.createdAt)}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openLeadModal(lead, "calls")}
                              title="Log Call"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <PhoneCall className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openLeadModal(lead, "notes")}
                              title="Add Note"
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openLeadModal(lead, "overview")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Open</span>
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
            {leads.map((lead) => {
              const statusMeta = STATUS_META[lead.status] || STATUS_META.new;
              const StatusIcon = statusMeta.icon;
              return (
                <div
                  key={lead.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {lead.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate flex items-center gap-1 mt-0.5">
                        <Briefcase className="w-3 h-3 shrink-0" />
                        <span>{lead.profession || "—"}</span>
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
                    <span className="inline-flex items-center gap-1.5 tabular-nums truncate">
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{lead.phone || "—"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{lead.locationShort}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <GraduationCap className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{lead.education || "—"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{formatDate(lead.createdAt)}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openLeadModal(lead, "calls")}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Log Call ({lead.callHistory.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openLeadModal(lead, "overview")}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open CRM</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Server Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Page {pagination.currentPage} of {pagination.totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={!pagination.hasPrevPage}
                  aria-label="Previous page"
                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(p + 1, pagination.totalPages)
                    )
                  }
                  disabled={!pagination.hasNextPage}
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
            No matching inquiries
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {filterStatus !== "all" || debouncedSearch
              ? "Try clearing your search query or selecting All Leads."
              : "Prospective member submissions from /interest will appear here."}
          </p>
          {(filterStatus !== "all" || searchInput) && (
            <button
              type="button"
              onClick={() => {
                setFilterStatus("all");
                setSearchInput("");
              }}
              className="mt-4 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Unified Lead CRM Modal */}
      {selectedLead && (
        <LeadCrmModal
          lead={selectedLead}
          initialTab={modalInitialTab}
          onClose={() => setSelectedLead(null)}
          onStatusChange={(id, status) =>
            statusMutation.mutate({ id, status })
          }
          onLogCall={(id, payload, onDone) =>
            callMutation.mutate({ id, payload, onDone })
          }
          onAddNote={(id, content, onDone) =>
            noteMutation.mutate({ id, content, onDone })
          }
          onDelete={(id) => deleteMutation.mutate(id)}
          isMutating={isMutating}
        />
      )}
    </div>
  );
}

export default function AdminInterestManagementPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
      <InterestPersonsContent />
    </ProtectedRoute>
  );
}
