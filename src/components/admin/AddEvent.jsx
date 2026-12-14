"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Calendar,
  MapPin,
  Ticket,
  Image as ImageIcon,
  X,
  Upload,
  Tag,
  Users,
  Star,
  Save,
  RotateCcw,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Loader2,
  Globe,
  Mic,
  FileText,
  ChevronDown,
  Link2,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import useImageUpload from "@/app/hooks/useImageUpload";
import api from "@/config/api";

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

const TICKET_AVAILABILITY_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "limited", label: "Limited Spots" },
  { value: "coming_soon", label: "Coming Soon" },
  { value: "sold_out", label: "Sold Out" },
];

const CTA_PRESETS = ["GET TICKETS", "REGISTER NOW", "RSVP FREE", "JOIN EVENT"];

const INITIAL_FORM_STATE = {
  title: "",
  date: "",
  targetDate: "",
  description: "",
  location: "",
  eventType: "music",
  buttonText: "GET TICKETS",
  bannerImage: "",
  venueDetails: "",
  capacity: "",
  organizerName: "",
  organizerEmail: "",
  organizerPhone: "",
  ticketPrice: "",
  ticketAvailability: "available",
  featuredSpeaker: "",
  agenda: "",
  status: "published",
  isFeatured: false,
  socialLinks: {
    website: "",
    instagram: "",
    facebook: "",
    twitter: "",
  },
  tags: [],
};

function formatBDT(value) {
  const num = Number(value);
  if (!num || Number.isNaN(num) || num <= 0) return "Free";
  return `৳${num.toLocaleString("en-IN")}`;
}

function getTypeName(id) {
  return EVENT_TYPES.find((t) => t.id === id)?.name || "Club Event";
}

function formatPreviewDate(targetDate, fallbackDate) {
  if (targetDate) {
    const dt = new Date(targetDate);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }
  if (fallbackDate) {
    const dt = new Date(fallbackDate);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
    return fallbackDate;
  }
  return "Schedule not set";
}

function getAvailabilityBadgeClass(availability) {
  switch (availability) {
    case "limited":
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60";
    case "sold_out":
      return "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60";
    case "coming_soon":
      return "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700";
    case "available":
    default:
      return "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60";
  }
}

function normalizeOptionalUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const AddEventPage = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [dateManuallyEdited, setDateManuallyEdited] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [createdEvent, setCreatedEvent] = useState(null);
  const [submittingMode, setSubmittingMode] = useState(null);

  const {
    imageHandler,
    loading: uploadingImage,
    setImages: setUploadImages,
  } = useImageUpload();

  const createEventMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/events/create", payload);
      if (!res.data?.success && res.status !== 201) {
        throw new Error(res.data?.message || "Failed to create event");
      }
      return res.data;
    },
    onMutate: (variables) => {
      setSubmittingMode(variables.status || "published");
    },
    onSuccess: (res, variables) => {
      const saved = res?.event || res?.data || { title: variables.title, status: variables.status };
      setCreatedEvent(saved);
      toast.success(
        res?.message ||
          (variables.status === "draft"
            ? "Event saved as draft"
            : "Event published successfully")
      );
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-events-filter-list"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      resetForm(false);
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create event. Please check your inputs."
      );
    },
    onSettled: () => {
      setSubmittingMode(null);
    },
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "date") {
      setDateManuallyEdited(true);
    }

    if (name === "targetDate") {
      setFormData((prev) => {
        const nextDate =
          !dateManuallyEdited && value ? value.split("T")[0] : prev.date;
        return {
          ...prev,
          targetDate: value,
          date: nextDate,
        };
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setFormData((prev) => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [platform]: value,
      },
    }));
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP)");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Banner image must be smaller than 5MB");
      e.target.value = "";
      return;
    }

    const uploaded = await imageHandler(e);
    const url = uploaded?.[0]?.url;
    e.target.value = "";
    if (url) {
      setFormData((prev) => ({ ...prev, bannerImage: url }));
      toast.success("Banner image uploaded");
    } else {
      toast.error(
        "Image upload failed. Check Cloudinary config or paste an image URL."
      );
    }
  };

  const removeBannerImage = () => {
    setFormData((prev) => ({ ...prev, bannerImage: "" }));
    setUploadImages([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const commitTagsFromString = (raw) => {
    const parts = String(raw || "")
      .split(",")
      .map((s) => s.trim().replace(/^#/, ""))
      .filter(Boolean);

    if (parts.length === 0) return;

    setFormData((prev) => {
      const existingLower = new Set(prev.tags.map((t) => t.toLowerCase()));
      const additions = [];
      for (const item of parts) {
        if (!existingLower.has(item.toLowerCase())) {
          existingLower.add(item.toLowerCase());
          additions.push(item);
        }
      }
      if (additions.length === 0) return prev;
      return { ...prev, tags: [...prev.tags, ...additions] };
    });
    setTagInput("");
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitTagsFromString(tagInput);
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const resetForm = (clearBannerNotice = true) => {
    setFormData(INITIAL_FORM_STATE);
    setDateManuallyEdited(false);
    setTagInput("");
    setUploadImages([]);
    if (clearBannerNotice) setCreatedEvent(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const submitEvent = (overrideStatus) => {
    const title = formData.title.trim();
    const description = formData.description.trim();
    const location = formData.location.trim();
    const targetDate = formData.targetDate.trim();
    const date =
      formData.date.trim() || (targetDate ? targetDate.split("T")[0] : "");

    if (!title) {
      toast.error("Event title is required");
      return;
    }
    if (!targetDate && !date) {
      toast.error("Please select an event start date and time");
      return;
    }
    if (!location) {
      toast.error("Event location is required");
      return;
    }
    if (!description) {
      toast.error("Event description is required");
      return;
    }

    const emailTrimmed = formData.organizerEmail.trim();
    if (emailTrimmed && !/^\S+@\S+\.\S+$/.test(emailTrimmed)) {
      toast.error("Please enter a valid organizer email address");
      return;
    }

    if (formData.capacity !== "" && Number(formData.capacity) < 0) {
      toast.error("Capacity cannot be negative");
      return;
    }

    if (formData.ticketPrice !== "" && Number(formData.ticketPrice) < 0) {
      toast.error("Ticket price cannot be negative");
      return;
    }

    // Merge any un-committed text sitting in the tag input
    let finalTags = [...formData.tags];
    if (tagInput.trim()) {
      const extra = tagInput
        .split(",")
        .map((s) => s.trim().replace(/^#/, ""))
        .filter(Boolean);
      const lower = new Set(finalTags.map((t) => t.toLowerCase()));
      extra.forEach((item) => {
        if (!lower.has(item.toLowerCase())) {
          lower.add(item.toLowerCase());
          finalTags.push(item);
        }
      });
    }

    const finalStatus = overrideStatus || formData.status || "published";

    const payload = {
      title,
      date,
      targetDate: targetDate || date,
      description,
      location,
      eventType: formData.eventType,
      buttonText: formData.buttonText.trim() || "GET TICKETS",
      bannerImage: formData.bannerImage.trim() || null,
      venueDetails: formData.venueDetails.trim(),
      capacity:
        formData.capacity !== "" && Number(formData.capacity) > 0
          ? parseInt(formData.capacity, 10)
          : null,
      organizerName: formData.organizerName.trim(),
      organizerEmail: emailTrimmed,
      organizerPhone: formData.organizerPhone.trim(),
      ticketPrice:
        formData.ticketPrice !== "" ? parseFloat(formData.ticketPrice) : 0,
      ticketAvailability: formData.ticketAvailability,
      featuredSpeaker: formData.featuredSpeaker.trim(),
      agenda: formData.agenda.trim(),
      status: finalStatus,
      isFeatured: Boolean(formData.isFeatured),
      socialLinks: {
        website: normalizeOptionalUrl(formData.socialLinks.website),
        instagram: normalizeOptionalUrl(formData.socialLinks.instagram),
        facebook: normalizeOptionalUrl(formData.socialLinks.facebook),
        twitter: normalizeOptionalUrl(formData.socialLinks.twitter),
      },
      tags: finalTags,
    };

    createEventMutation.mutate(payload);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitEvent();
  };

  const readinessItems = [
    { label: "Event title", ok: Boolean(formData.title.trim()) },
    {
      label: "Start date & time",
      ok: Boolean(formData.targetDate || formData.date),
    },
    { label: "Venue location", ok: Boolean(formData.location.trim()) },
    { label: "Event description", ok: Boolean(formData.description.trim()) },
    {
      label: "Banner artwork (optional)",
      ok: Boolean(formData.bannerImage.trim()),
      optional: true,
    },
  ];

  const isBusy = createEventMutation.isPending || uploadingImage;
  const availabilityLabel =
    TICKET_AVAILABILITY_OPTIONS.find(
      (o) => o.value === formData.ticketAvailability
    )?.label || "Available";

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Events Administration
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Create New Event
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Publish a club gathering, cultural evening, or seminar directly to
            the live Raipurian Club events calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/events/all"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Events</span>
          </Link>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => resetForm(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => submitEvent("draft")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {createEventMutation.isPending && submittingMode === "draft" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>
              {createEventMutation.isPending && submittingMode === "draft"
                ? "Saving Draft..."
                : "Save Draft"}
            </span>
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => submitEvent("published")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            {createEventMutation.isPending && submittingMode !== "draft" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5" />
            )}
            <span>
              {createEventMutation.isPending && submittingMode !== "draft"
                ? "Publishing..."
                : "Publish Event"}
            </span>
          </button>
        </div>
      </div>

      {/* Post-Create Confirmation Banner */}
      {createdEvent && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
                &ldquo;{createdEvent.title}&rdquo; has been{" "}
                {createdEvent.status === "draft" ? "saved as a draft" : "published"}.
              </p>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                The form has been cleared so you can add another event, or jump
                to the events manager to review it.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/events/all"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
            >
              <span>Manage Events</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setCreatedEvent(null)}
              aria-label="Dismiss notification"
              className="p-1.5 rounded-lg text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
      >
        {/* Left Form Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* 1. Core Event Information */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Core Event Details</span>
              </h2>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                * Required fields
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="event-title"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Event Title *
                  </label>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {formData.title.length}/200
                  </span>
                </div>
                <input
                  id="event-title"
                  type="text"
                  name="title"
                  maxLength={200}
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Annual Raipurian Reunion & Cultural Evening"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="event-target-date"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Start Date &amp; Time *
                </label>
                <input
                  id="event-target-date"
                  type="datetime-local"
                  name="targetDate"
                  value={formData.targetDate}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="event-date"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Calendar Date *
                </label>
                <input
                  id="event-date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  required
                />
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  Auto-fills when you pick Start Date &amp; Time.
                </p>
              </div>

              <div>
                <label
                  htmlFor="event-type"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Event Category *
                </label>
                <div className="relative">
                  <select
                    id="event-type"
                    name="eventType"
                    value={formData.eventType}
                    onChange={handleInputChange}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="event-location"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Location *
                </label>
                <input
                  id="event-location"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., Raipurian Club Grounds, Raipur, Lakshmipur"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="event-venue-details"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Venue Details (Hall, Floor, Entry Instructions)
                </label>
                <input
                  id="event-venue-details"
                  type="text"
                  name="venueDetails"
                  value={formData.venueDetails}
                  onChange={handleInputChange}
                  placeholder="e.g., Main Auditorium, 2nd Floor · Member parking at North Gate"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="event-description"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Description *
                </label>
                <textarea
                  id="event-description"
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe the event highlights, dress code, dining arrangements, and what members should expect..."
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 resize-y"
                  required
                />
              </div>
            </div>
          </section>

          {/* 2. Event Banner Artwork */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Event Banner Artwork</span>
              </h2>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                16:9 recommended · PNG/JPG/WebP up to 5MB
              </span>
            </div>

            {formData.bannerImage ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 aspect-video max-h-72 w-full">
                <img
                  src={formData.bannerImage}
                  alt="Event banner preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-950/80 hover:bg-slate-950 text-white backdrop-blur-xs cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={removeBannerImage}
                    aria-label="Remove banner image"
                    className="p-1.5 rounded-lg bg-red-600/90 hover:bg-red-700 text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center bg-slate-50/60 dark:bg-slate-950/60">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto mb-3 text-emerald-700 dark:text-emerald-400">
                  {uploadingImage ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {uploadingImage
                    ? "Uploading banner to Cloudinary..."
                    : "Upload an event cover banner"}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Displayed on the public Events directory and ticket booking page.
                </p>
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Image</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleBannerUpload}
              className="hidden"
            />

            <div>
              <label
                htmlFor="banner-url"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Or paste an image URL directly
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="banner-url"
                  type="url"
                  name="bannerImage"
                  value={formData.bannerImage}
                  onChange={handleInputChange}
                  placeholder="https://res.cloudinary.com/..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>
            </div>
          </section>

          {/* 3. Ticketing, Capacity & CTA */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Ticketing &amp; Capacity</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="ticket-price"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Ticket Price (৳ BDT)
                  </label>
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatBDT(formData.ticketPrice)}
                  </span>
                </div>
                <input
                  id="ticket-price"
                  type="number"
                  min="0"
                  step="any"
                  name="ticketPrice"
                  value={formData.ticketPrice}
                  onChange={handleInputChange}
                  placeholder="0 for complimentary / free entry"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="event-capacity"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Maximum Capacity (Seats)
                </label>
                <input
                  id="event-capacity"
                  type="number"
                  min="0"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  placeholder="Leave blank for unlimited seats"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="ticket-availability"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Ticket Availability
                </label>
                <div className="relative">
                  <select
                    id="ticket-availability"
                    name="ticketAvailability"
                    value={formData.ticketAvailability}
                    onChange={handleInputChange}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    {TICKET_AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="button-text"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  CTA Button Label
                </label>
                <input
                  id="button-text"
                  type="text"
                  name="buttonText"
                  value={formData.buttonText}
                  onChange={handleInputChange}
                  placeholder="GET TICKETS"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CTA_PRESETS.map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, buttonText: label }))
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-medium border transition-colors cursor-pointer ${
                        formData.buttonText === label
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 4. Program, Chief Guest & Agenda */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Mic className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Program &amp; Featured Guests</span>
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="featured-speaker"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Featured Speaker / Chief Guest
                </label>
                <input
                  id="featured-speaker"
                  type="text"
                  name="featuredSpeaker"
                  value={formData.featuredSpeaker}
                  onChange={handleInputChange}
                  placeholder="e.g., Chief Guest & Keynote Speaker names"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="event-agenda"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Event Agenda / Schedule
                </label>
                <textarea
                  id="event-agenda"
                  name="agenda"
                  rows={3}
                  value={formData.agenda}
                  onChange={handleInputChange}
                  placeholder={"5:00 PM – Guest Registration & Welcome Tea\n6:00 PM – Opening Address\n7:30 PM – Cultural Program & Club Dinner"}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 resize-y"
                />
              </div>
            </div>
          </section>

          {/* 5. Organizer Contact Information */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Organizer &amp; Coordinator Contact</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="organizer-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Organizer Name
                </label>
                <input
                  id="organizer-name"
                  type="text"
                  name="organizerName"
                  value={formData.organizerName}
                  onChange={handleInputChange}
                  placeholder="e.g., Cultural Committee"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="organizer-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Organizer Email
                </label>
                <input
                  id="organizer-email"
                  type="email"
                  name="organizerEmail"
                  value={formData.organizerEmail}
                  onChange={handleInputChange}
                  placeholder="events@raipurianclub.com"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="organizer-phone"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Organizer Phone
                </label>
                <input
                  id="organizer-phone"
                  type="tel"
                  name="organizerPhone"
                  value={formData.organizerPhone}
                  onChange={handleInputChange}
                  placeholder="+880 1XXX-XXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>
            </div>
          </section>

          {/* 6. Tags & Social Links */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Tags &amp; Social Links</span>
              </h2>
            </div>

            {/* Tags */}
            <div>
              <label
                htmlFor="event-tags-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Discovery Tags
              </label>
              <div className="flex gap-2">
                <input
                  id="event-tags-input"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press Enter or comma (e.g., reunion, family, gala)"
                  className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => commitTagsFromString(tagInput)}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
                >
                  Add Tag
                </button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Social Links */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <span>Event Links (optional)</span>
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="social-website"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Website
                  </label>
                  <input
                    id="social-website"
                    type="url"
                    placeholder="https://raipurianclub.com/..."
                    value={formData.socialLinks.website}
                    onChange={(e) =>
                      handleSocialLinkChange("website", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="social-facebook"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Facebook Event / Page
                  </label>
                  <input
                    id="social-facebook"
                    type="url"
                    placeholder="https://facebook.com/..."
                    value={formData.socialLinks.facebook}
                    onChange={(e) =>
                      handleSocialLinkChange("facebook", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="social-instagram"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Instagram
                  </label>
                  <input
                    id="social-instagram"
                    type="url"
                    placeholder="https://instagram.com/..."
                    value={formData.socialLinks.instagram}
                    onChange={(e) =>
                      handleSocialLinkChange("instagram", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="social-twitter"
                    className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1"
                  >
                    Twitter / X
                  </label>
                  <input
                    id="social-twitter"
                    type="url"
                    placeholder="https://x.com/..."
                    value={formData.socialLinks.twitter}
                    onChange={(e) =>
                      handleSocialLinkChange("twitter", e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Column: Publishing Settings + Live Preview */}
        <aside className="xl:col-span-4 space-y-6 xl:sticky xl:top-6">
          {/* Publishing Settings */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>Publishing Settings</span>
            </h2>

            {/* Status Selector */}
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Visibility Status
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    value: "published",
                    label: "Published",
                    desc: "Live on /events",
                  },
                  {
                    value: "draft",
                    label: "Draft",
                    desc: "Admin only",
                  },
                ].map((opt) => {
                  const active = formData.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, status: opt.value }))
                      }
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600/70 dark:border-emerald-600"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <p
                        className={`text-xs font-semibold ${
                          active
                            ? "text-emerald-800 dark:text-emerald-300"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {opt.label}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Featured Toggle */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 cursor-pointer">
              <div className="flex items-start gap-2.5">
                <Star
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    formData.isFeatured
                      ? "text-amber-500 fill-amber-500"
                      : "text-slate-400"
                  }`}
                />
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Featured Event
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Highlight this event in club spotlights
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleInputChange}
                className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
              />
            </label>

            {/* Readiness Checklist */}
            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                Readiness Checklist
              </p>
              <ul className="space-y-1.5">
                {readinessItems.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 text-xs"
                  >
                    {item.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" />
                    )}
                    <span
                      className={
                        item.ok
                          ? "text-slate-700 dark:text-slate-200"
                          : "text-slate-500 dark:text-slate-400"
                      }
                    >
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary Submit Action */}
            <button
              type="submit"
              disabled={isBusy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {createEventMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving Event...</span>
                </>
              ) : uploadingImage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading Banner...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>
                    {formData.status === "draft"
                      ? "Save as Draft"
                      : "Publish Event"}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Live Card Preview */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Live Member Preview
              </p>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${getAvailabilityBadgeClass(
                  formData.ticketAvailability
                )}`}
              >
                {availabilityLabel}
              </span>
            </div>

            {/* Banner Preview */}
            <div className="relative aspect-video bg-[#0B1412] overflow-hidden">
              {formData.bannerImage ? (
                <img
                  src={formData.bannerImage}
                  alt="Preview banner"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                  <ImageIcon className="w-7 h-7 text-emerald-500/60 mb-1.5" />
                  <p className="text-[11px] text-slate-400">
                    Event banner preview appears here
                  </p>
                </div>
              )}

              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-950/80 text-white backdrop-blur-xs">
                  {getTypeName(formData.eventType)}
                </span>
                {formData.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold bg-amber-500 text-slate-950">
                    <Star className="w-3 h-3 fill-slate-950" />
                    Featured
                  </span>
                )}
              </div>

              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md text-xs font-semibold bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white shadow-xs tabular-nums">
                {formatBDT(formData.ticketPrice)}
              </div>
            </div>

            {/* Preview Body */}
            <div className="p-4 space-y-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                  {formData.title.trim() || "Untitled Club Event"}
                </h3>
                {formData.featuredSpeaker.trim() && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-1 truncate">
                    Guest: {formData.featuredSpeaker.trim()}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">
                    {formatPreviewDate(formData.targetDate, formData.date)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="truncate">
                    {formData.location.trim() || "Raipur, Lakshmipur"}
                  </span>
                </div>
                {formData.capacity && Number(formData.capacity) > 0 && (
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="tabular-nums">
                      Capacity: {Number(formData.capacity).toLocaleString("en-IN")} seats
                    </span>
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                {formData.description.trim() ||
                  "Add a compelling description so members know what to expect at this event."}
              </p>

              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {formData.tags.slice(0, 6).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <div className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 text-white text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5" />
                  <span>{formData.buttonText.trim() || "GET TICKETS"}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default AddEventPage;
