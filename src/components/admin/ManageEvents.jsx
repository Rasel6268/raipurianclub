// components/admin/ManageEvents.jsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Calendar,
  MapPin,
  Eye,
  Edit3,
  Trash2,
  Plus,
  Search,
  X,
  Save,
  AlertCircle,
  Clock,
  Users,
  Ticket,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  LayoutGrid,
  List,
  Upload,
  CheckCircle2,
  UserPlus,
  Star,
} from "lucide-react";
import api from "@/config/api";
import SafeImage from "@/components/SafeImage";
import useImageUpload from "@/app/hooks/useImageUpload";

const EVENT_TYPES = [
  { id: "music", name: "Music & Cultural" },
  { id: "tech", name: "Tech & Innovation" },
  { id: "wellness", name: "Wellness & Health" },
  { id: "food", name: "Food & Dining" },
  { id: "charity", name: "Charity & Welfare" },
  { id: "party", name: "Social & Gala" },
  { id: "sports", name: "Sports & Athletics" },
  { id: "art", name: "Art & Exhibition" },
  { id: "nature", name: "Nature & Excursion" },
  { id: "science", name: "Science & Seminar" },
];

const STATUS_TABS = [
  { id: "all", label: "All Events" },
  { id: "upcoming", label: "Upcoming" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

function getTypeLabel(typeId) {
  return (
    EVENT_TYPES.find((t) => t.id === typeId)?.name ||
    (typeId ? typeId.charAt(0).toUpperCase() + typeId.slice(1) : "Event")
  );
}

function getAvailabilityMeta(availability) {
  switch (availability) {
    case "limited":
      return {
        label: "Limited Spots",
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
    case "sold_out":
      return {
        label: "Sold Out",
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "coming_soon":
      return {
        label: "Coming Soon",
        cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
      };
    case "available":
    default:
      return {
        label: "Available",
        cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
      };
  }
}

function getStatusMeta(status) {
  switch (status) {
    case "published":
      return {
        label: "Published",
        cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60",
      };
    case "completed":
      return {
        label: "Completed",
        cls: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        cls: "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60",
      };
    case "draft":
    default:
      return {
        label: "Draft",
        cls: "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60",
      };
  }
}

function formatEventDate(targetDate, fallbackDate) {
  const raw = targetDate || fallbackDate;
  if (!raw) return "Date TBA";
  const dt = new Date(raw);
  if (!Number.isNaN(dt.getTime())) {
    return dt.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }
  return String(fallbackDate || "Date TBA");
}

function formatEventTime(targetDate) {
  if (!targetDate) return "Time TBA";
  const dt = new Date(targetDate);
  if (Number.isNaN(dt.getTime())) return "Time TBA";
  return dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(price) {
  const n = Number(price) || 0;
  return n > 0 ? `৳${n.toLocaleString("en-IN")}` : "Free";
}

function toDateInputValue(raw) {
  if (!raw) return "";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toISOString().split("T")[0];
}

function toDateTimeLocalValue(raw) {
  if (!raw) return "";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
}

function ViewEventModal({ event, onClose, onEdit }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!event) return null;

  const statusMeta = getStatusMeta(event.status || "published");
  const availMeta = getAvailabilityMeta(event.ticketAvailability);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-event-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Architectural Dark Header */}
        <div className="bg-[#0B1412] text-white px-5 sm:px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                {getTypeLabel(event.eventType)}
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${statusMeta.cls}`}
              >
                {statusMeta.label}
              </span>
              {event.isFeatured && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Star className="w-3 h-3" />
                  Featured
                </span>
              )}
            </div>
            <h2
              id="view-event-title"
              className="text-xl sm:text-2xl font-semibold text-white leading-snug"
            >
              {event.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close event preview"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {event.bannerImage && (
            <div className="relative h-56 sm:h-64 bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <SafeImage
                src={event.bannerImage}
                alt={event.title}
                variant="event"
                fallbackTitle={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-5 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Event Date &amp; Time
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {formatEventDate(event.targetDate, event.date)} ·{" "}
                    {formatEventTime(event.targetDate)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Venue / Location
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5">
                    {event.location || "TBA"}
                  </p>
                  {event.venueDetails && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {event.venueDetails}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-start gap-3">
                <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Attendance &amp; Capacity
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {event.registeredCount || 0} registered
                    {event.capacity
                      ? ` / ${event.capacity} capacity`
                      : " (Unlimited)"}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Ticket className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Ticket Fee
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                      {formatPrice(event.ticketPrice)}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${availMeta.cls}`}
                >
                  {availMeta.label}
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-2">
                Description
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {(event.featuredSpeaker || event.agenda) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {event.featuredSpeaker && (
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">
                      Featured Speaker / Guest
                    </p>
                    <p className="text-sm text-slate-900 dark:text-white">
                      {event.featuredSpeaker}
                    </p>
                  </div>
                )}
                {event.agenda && (
                  <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">
                      Agenda
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                      {event.agenda}
                    </p>
                  </div>
                )}
              </div>
            )}

            {(event.organizerName ||
              event.organizerEmail ||
              event.organizerPhone) && (
              <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1.5">
                  Organizer Details
                </p>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {event.organizerName || "Club Committee"}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 mt-1">
                  {event.organizerEmail && <span>{event.organizerEmail}</span>}
                  {event.organizerPhone && (
                    <span className="tabular-nums">{event.organizerPhone}</span>
                  )}
                </div>
              </div>
            )}

            {Array.isArray(event.tags) && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-md text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onEdit(event)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Event</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function EditEventModal({ event, onClose, onSave, isSaving }) {
  const { imageHandler, loading: uploadingBanner } = useImageUpload();

  const [formData, setFormData] = useState(() => ({
    title: event?.title || "",
    date: toDateInputValue(event?.date || event?.targetDate),
    targetDate: toDateTimeLocalValue(event?.targetDate || event?.date),
    location: event?.location || "",
    venueDetails: event?.venueDetails || "",
    description: event?.description || "",
    eventType: event?.eventType || "music",
    status: event?.status || "published",
    isFeatured: Boolean(event?.isFeatured),
    ticketPrice: event?.ticketPrice ?? 0,
    capacity: event?.capacity ?? "",
    ticketAvailability: event?.ticketAvailability || "available",
    buttonText: event?.buttonText || "Request Seat",
    bannerImage: event?.bannerImage || "",
    featuredSpeaker: event?.featuredSpeaker || "",
    organizerName: event?.organizerName || "",
    organizerEmail: event?.organizerEmail || "",
    organizerPhone: event?.organizerPhone || "",
    tagsText: Array.isArray(event?.tags) ? event.tags.join(", ") : "",
  }));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isSaving]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleBannerUpload = async (e) => {
    const uploaded = await imageHandler(e);
    if (uploaded && uploaded.length > 0 && uploaded[0]?.url) {
      setFormData((prev) => ({ ...prev, bannerImage: uploaded[0].url }));
      toast.success("Banner image uploaded.");
    } else {
      toast.error("Failed to upload banner image.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (
      !formData.title.trim() ||
      !formData.location.trim() ||
      !formData.description.trim() ||
      !formData.date
    ) {
      toast.error(
        "Title, Date, Location, and Description are required fields."
      );
      return;
    }

    const tags = formData.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      date: formData.date,
      targetDate: formData.targetDate || formData.date,
      location: formData.location.trim(),
      venueDetails: formData.venueDetails.trim(),
      description: formData.description.trim(),
      eventType: formData.eventType,
      status: formData.status,
      isFeatured: formData.isFeatured,
      ticketPrice: Number(formData.ticketPrice) || 0,
      capacity:
        formData.capacity !== "" && formData.capacity !== null
          ? Number(formData.capacity)
          : null,
      ticketAvailability: formData.ticketAvailability,
      buttonText: formData.buttonText.trim() || "Request Seat",
      bannerImage: formData.bannerImage.trim() || null,
      featuredSpeaker: formData.featuredSpeaker.trim(),
      organizerName: formData.organizerName.trim(),
      organizerEmail: formData.organizerEmail.trim(),
      organizerPhone: formData.organizerPhone.trim(),
      tags,
    };

    onSave(event._id, payload);
  };

  const inputCls =
    "w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 disabled:opacity-50";
  const labelCls =
    "block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-event-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="edit-event-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              Edit Event
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes persist immediately to the live Events collection
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close edit modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4"
        >
          <div>
            <label htmlFor="edit-title" className={labelCls}>
              Event Title <span className="text-red-500">*</span>
            </label>
            <input
              id="edit-title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              disabled={isSaving}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-date" className={labelCls}>
                Event Date <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-date"
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="edit-target-date" className={labelCls}>
                Start Date &amp; Time
              </label>
              <input
                id="edit-target-date"
                type="datetime-local"
                name="targetDate"
                value={formData.targetDate}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-location" className={labelCls}>
                Location <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-location"
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="edit-venue" className={labelCls}>
                Venue / Hall Details
              </label>
              <input
                id="edit-venue"
                type="text"
                name="venueDetails"
                value={formData.venueDetails}
                onChange={handleChange}
                disabled={isSaving}
                placeholder="e.g., Main Banquet Hall, 2nd Floor"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-desc" className={labelCls}>
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="edit-desc"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              disabled={isSaving}
              className={`${inputCls} resize-none`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="edit-type" className={labelCls}>
                Category
              </label>
              <select
                id="edit-type"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-status" className={labelCls}>
                Publication Status
              </label>
              <select
                id="edit-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label htmlFor="edit-avail" className={labelCls}>
                Ticket Availability
              </label>
              <select
                id="edit-avail"
                name="ticketAvailability"
                value={formData.ticketAvailability}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              >
                <option value="available">Available</option>
                <option value="limited">Limited Spots</option>
                <option value="sold_out">Sold Out</option>
                <option value="coming_soon">Coming Soon</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="edit-price" className={labelCls}>
                Ticket Price (BDT ৳)
              </label>
              <input
                id="edit-price"
                type="number"
                min="0"
                name="ticketPrice"
                value={formData.ticketPrice}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="edit-cap" className={labelCls}>
                Capacity (blank = unlimited)
              </label>
              <input
                id="edit-cap"
                type="number"
                min="0"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="edit-btn" className={labelCls}>
                Action Button Label
              </label>
              <input
                id="edit-btn"
                type="text"
                name="buttonText"
                value={formData.buttonText}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
          </div>

          {/* Banner Image URL + Direct Upload */}
          <div>
            <label htmlFor="edit-banner" className={labelCls}>
              Banner Image
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="edit-banner"
                type="text"
                name="bannerImage"
                value={formData.bannerImage}
                onChange={handleChange}
                disabled={isSaving}
                placeholder="https://..."
                className={`${inputCls} flex-1`}
              />
              <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0">
                {uploadingBanner ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploadingBanner ? "Uploading..." : "Upload"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
                  disabled={uploadingBanner || isSaving}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Featured Toggle & Speaker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label htmlFor="edit-speaker" className={labelCls}>
                Featured Speaker / Chief Guest
              </label>
              <input
                id="edit-speaker"
                type="text"
                name="featuredSpeaker"
                value={formData.featuredSpeaker}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
            <label className="flex items-center gap-2.5 sm:mt-5 cursor-pointer">
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleChange}
                disabled={isSaving}
                className="w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
              />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Highlight as featured event
              </span>
            </label>
          </div>

          {/* Organizer Info */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="edit-org-name" className={labelCls}>
                Organizer Name
              </label>
              <input
                id="edit-org-name"
                type="text"
                name="organizerName"
                value={formData.organizerName}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edit-org-email" className={labelCls}>
                Organizer Email
              </label>
              <input
                id="edit-org-email"
                type="email"
                name="organizerEmail"
                value={formData.organizerEmail}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="edit-org-phone" className={labelCls}>
                Organizer Phone
              </label>
              <input
                id="edit-org-phone"
                type="text"
                name="organizerPhone"
                value={formData.organizerPhone}
                onChange={handleChange}
                disabled={isSaving}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-tags" className={labelCls}>
              Tags (comma-separated)
            </label>
            <input
              id="edit-tags"
              type="text"
              name="tagsText"
              value={formData.tagsText}
              onChange={handleChange}
              disabled={isSaving}
              placeholder="reunion, networking, raipur"
              className={inputCls}
            />
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteEventModal({ event, onClose, onConfirm, isDeleting }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isDeleting]);

  if (!event) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-event-title"
      className="fixed inset-0 bg-slate-950/65 z-50 flex items-center justify-center p-4"
      onClick={() => !isDeleting && onClose()}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-11 h-11 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-5 h-5" />
        </div>
        <h3
          id="delete-event-title"
          className="text-lg font-semibold text-slate-900 dark:text-white"
        >
          Delete Event
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
          Are you sure you want to permanently delete{" "}
          <strong className="font-medium text-slate-900 dark:text-white">
            &ldquo;{event.title}&rdquo;
          </strong>
          ? Any associated event join requests will also be removed.
        </p>

        <div className="flex items-center justify-end gap-2.5 mt-6">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => onConfirm(event._id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>{isDeleting ? "Deleting..." : "Delete Event"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

const ManageEventsPage = () => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "table"
  const [currentPage, setCurrentPage] = useState(1);

  const [viewingEvent, setViewingEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);

  const itemsPerPage = viewMode === "cards" ? 9 : 12;

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["admin-events"],
    queryFn: async () => {
      const res = await api.get("/events");
      return res.data?.events?.data ?? res.data?.data ?? [];
    },
    staleTime: 15_000,
  });

  const events = useMemo(() => (Array.isArray(data) ? data : []), [data]);

  const updateMutation = useMutation({
    mutationFn: async ({ eventId, payload }) => {
      const res = await api.put(`/events/${eventId}`, payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Event updated successfully.");
      setEditingEvent(null);
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Failed to update event."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (eventId) => {
      const res = await api.delete(`/events/${eventId}`);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Event deleted successfully.");
      setDeletingEvent(null);
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message || "Failed to delete event."
      );
    },
  });

  const stats = useMemo(() => {
    const now = new Date();
    const upcoming = events.filter(
      (e) =>
        (!e.status || e.status === "published") &&
        new Date(e.targetDate || e.date) >= now
    ).length;
    const totalRegistrations = events.reduce(
      (sum, e) => sum + (Number(e.registeredCount) || 0),
      0
    );
    const draftsOrPast = events.filter(
      (e) =>
        e.status === "draft" ||
        e.status === "completed" ||
        new Date(e.targetDate || e.date) < now
    ).length;
    return {
      total: events.length,
      upcoming,
      totalRegistrations,
      draftsOrPast,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const now = new Date();

    return events.filter((evt) => {
      if (q) {
        const hay = [
          evt.title,
          evt.location,
          evt.venueDetails,
          evt.description,
          evt.organizerName,
          ...(evt.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedType !== "all" && evt.eventType !== selectedType) {
        return false;
      }

      const evtStatus = evt.status || "published";
      if (statusFilter === "upcoming") {
        if (
          evtStatus !== "published" ||
          new Date(evt.targetDate || evt.date) < now
        ) {
          return false;
        }
      } else if (statusFilter !== "all" && evtStatus !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [events, searchTerm, selectedType, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedType, statusFilter, viewMode]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / itemsPerPage)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageEvents = filteredEvents.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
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
          Unable to Load Club Events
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
            Manage Club Events
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create, edit, publish, and monitor attendance across Raipurian Club
            gatherings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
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

          <Link
            href="/events/requests"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Join Requests</span>
          </Link>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label="Refresh events"
            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin text-emerald-700 dark:text-emerald-400" : ""}`}
            />
          </button>

          <Link
            href="/events/add"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </Link>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Events", value: stats.total, icon: Calendar },
          {
            label: "Upcoming Published",
            value: stats.upcoming,
            icon: CheckCircle2,
          },
          {
            label: "Registered Seats",
            value: stats.totalRegistrations,
            icon: Users,
          },
          { label: "Drafts & Past", value: stats.draftsOrPast, icon: Clock },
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

      {/* Filters & Search */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search events by title, venue, organizer, or tag..."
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

          <div className="md:w-56 relative">
            <select
              aria-label="Filter by event category"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full pl-3.5 pr-9 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 appearance-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {EVENT_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div
            role="tablist"
            aria-label="Filter by event status"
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
            Showing {filteredEvents.length} of {events.length}
          </p>
        </div>
      </div>

      {/* Results */}
      {pageEvents.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl py-16 px-4 text-center">
          <Calendar className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            No matching events found
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {searchTerm || selectedType !== "all" || statusFilter !== "all"
              ? "Try clearing your search or category/status filters."
              : "Schedule your first club gathering to get started."}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {(searchTerm ||
              selectedType !== "all" ||
              statusFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedType("all");
                  setStatusFilter("all");
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
            <Link
              href="/events/add"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Event</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {pageEvents.map((evt) => {
                const statusMeta = getStatusMeta(evt.status || "published");
                const availMeta = getAvailabilityMeta(evt.ticketAvailability);
                const regCount = Number(evt.registeredCount) || 0;
                const cap = Number(evt.capacity) || 0;
                const fillPct =
                  cap > 0 ? Math.min(100, Math.round((regCount / cap) * 100)) : 0;

                return (
                  <article
                    key={evt._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col hover:border-emerald-700/40 dark:hover:border-emerald-500/40 transition-colors"
                  >
                    {/* 16:9 Media Header */}
                    <div className="relative aspect-[16/9] bg-[#0B1412] overflow-hidden border-b border-slate-200/80 dark:border-slate-800">
                      {evt.bannerImage ? (
                        <SafeImage
                          src={evt.bannerImage}
                          alt={evt.title}
                          variant="event"
                          fallbackTitle={evt.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[#0B1412]">
                          <Calendar className="w-7 h-7 text-emerald-400/70 mb-2" />
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300/80">
                            {getTypeLabel(evt.eventType)}
                          </span>
                        </div>
                      )}

                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${statusMeta.cls}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${availMeta.cls}`}
                        >
                          {availMeta.label}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-400 mb-1.5">
                        <span className="truncate">
                          {getTypeLabel(evt.eventType)}
                        </span>
                        <span className="text-slate-900 dark:text-white font-semibold tabular-nums shrink-0">
                          {formatPrice(evt.ticketPrice)}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                        {evt.title}
                      </h3>

                      <div className="mt-3.5 mb-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                        <p className="flex items-center gap-2 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {formatEventDate(evt.targetDate, evt.date)}
                          </span>
                        </p>
                        <p className="flex items-center gap-2 truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {evt.location || "Venue TBA"}
                          </span>
                        </p>
                        <p className="flex items-center gap-2 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {regCount}
                            {cap > 0 ? ` / ${cap} seats filled` : " registered"}
                          </span>
                        </p>
                      </div>

                      {cap > 0 && (
                        <div className="mb-4 w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-700 dark:bg-emerald-500 rounded-full"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      )}

                      {/* Action Footer */}
                      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewingEvent(evt)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingEvent(evt)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEvent(evt)}
                          aria-label={`Delete ${evt.title}`}
                          className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300 dark:hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* Table View */
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50/80 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Event
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Date &amp; Venue
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Seats &amp; Fee
                      </th>
                      <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {pageEvents.map((evt) => {
                      const statusMeta = getStatusMeta(
                        evt.status || "published"
                      );
                      return (
                        <tr
                          key={evt._id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-slate-900 dark:text-white truncate max-w-[230px]">
                              {evt.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {getTypeLabel(evt.eventType)}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            <p className="text-slate-800 dark:text-slate-200 tabular-nums">
                              {formatEventDate(evt.targetDate, evt.date)}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 truncate max-w-[200px] mt-0.5">
                              {evt.location || "Venue TBA"}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs tabular-nums">
                            <p className="font-medium text-slate-900 dark:text-white">
                              {formatPrice(evt.ticketPrice)}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {evt.registeredCount || 0}
                              {evt.capacity ? ` / ${evt.capacity}` : ""} seats
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${statusMeta.cls}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingEvent(evt)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                title="View"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingEvent(evt)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                                title="Edit"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingEvent(evt)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300 cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* Modals */}
      {viewingEvent && (
        <ViewEventModal
          event={viewingEvent}
          onClose={() => setViewingEvent(null)}
          onEdit={(evt) => {
            setViewingEvent(null);
            setEditingEvent(evt);
          }}
        />
      )}

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          isSaving={updateMutation.isPending}
          onClose={() => setEditingEvent(null)}
          onSave={(eventId, payload) =>
            updateMutation.mutate({ eventId, payload })
          }
        />
      )}

      {deletingEvent && (
        <DeleteEventModal
          event={deletingEvent}
          isDeleting={deleteMutation.isPending}
          onClose={() => setDeletingEvent(null)}
          onConfirm={(eventId) => deleteMutation.mutate(eventId)}
        />
      )}
    </div>
  );
};

export default ManageEventsPage;
