"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Calendar,
  MapPin,
  Ticket,
  Search,
  Award,
  CheckCircle2,
  Clock,
  XCircle,
  User,
  Mail,
  Phone,
  Briefcase,
  Droplets,
  ShieldCheck,
  Edit3,
  Save,
  X,
  Upload,
  Loader2,
  Wallet,
  ChevronDown,
  Home,
} from "lucide-react";
import api from "@/config/api";
import { useAuth } from "@/context/AuthContext";
import useImageUpload from "@/app/hooks/useImageUpload";
import { occupations } from "@/data/data";

const CLUB_TIERS = [
  {
    key: "patron",
    name: "Patron Member",
    fee: 1000000,
    term: "Lifetime",
    highlights: [
      "Voting Rights & Separate Honour Board",
      "Priority 1 Club Service & Unlimited Guests",
      "50% General & 25% Dining Discount",
      "Family Inheritance & Transferable",
    ],
  },
  {
    key: "donor",
    name: "Donor Member",
    fee: 600000,
    term: "Lifetime",
    highlights: [
      "Voting Rights & Separate Honour Board",
      "Priority 1 Club Service & Unlimited Guests",
      "45% General & 20% Dining Discount",
      "Family Inheritance",
    ],
  },
  {
    key: "life",
    name: "Life Member",
    fee: 400000,
    term: "Lifetime",
    highlights: [
      "Voting Rights & EC Eligibility",
      "Priority 2 Club Service & Up to 6 Guests",
      "35% General & 20% Dining Discount",
      "Family Inheritance & Transferable",
    ],
  },
  {
    key: "founder",
    name: "Founder Member",
    fee: 200000,
    term: "Lifetime",
    highlights: [
      "Voting Rights & EC Eligibility",
      "Priority 1 Service & Unlimited Guests",
      "40% General & 20% Dining Discount",
      "Separate Honour Board & Transferable",
    ],
  },
  {
    key: "general",
    name: "General / Permanent",
    fee: 200000,
    term: "Permanent",
    highlights: [
      "Priority 3 Club Service",
      "25% General & 20% Dining Discount",
      "Up to 4 Guests & Family Inheritance",
    ],
  },
  {
    key: "associate",
    name: "Associate / Use Member",
    fee: 50000,
    term: "Renewable",
    highlights: [
      "Priority 4 Club Service",
      "Clubhouse & Club Events Access",
      "Up to 4 Accompanying Guests",
    ],
  },
];

const DIRECTORY_TABS = [
  { key: "all", label: "All Members" },
  { key: "patron", label: "Patron" },
  { key: "donor", label: "Donor" },
  { key: "founding", label: "Founding" },
  { key: "managing", label: "Managing Committee" },
  { key: "general", label: "General" },
];

const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function formatBDT(amount) {
  const num = Number(amount) || 0;
  if (num <= 0) return "Free";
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

function getInitials(name) {
  if (!name) return "RC";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getOccupationLabel(value) {
  if (!value) return "—";
  const found = occupations?.find((o) => o.value === value);
  return found?.label || String(value).replace(/_/g, " ");
}

// ── Modal: Request Event Seat (In-Dashboard RSVP) ─────────────────────────────
function EventRsvpModal({ event, user, isSubmitting, onClose, onSubmit }) {
  const [numberOfTickets, setNumberOfTickets] = useState(1);
  const [specialRequests, setSpecialRequests] = useState("");
  const [reasonForApplying, setReasonForApplying] = useState("");

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, isSubmitting]);

  if (!event) return null;

  const unitPrice = Number(event.ticketPrice) || 0;
  const totalAmount = unitPrice * numberOfTickets;
  const remaining =
    event.capacity > 0
      ? Math.max(0, event.capacity - (event.registeredCount || 0))
      : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      eventId: event._id,
      applicantName: user?.name || "Club Member",
      email: user?.email || "",
      phone: user?.phone || "",
      city:
        user?.permanentAddress?.district ||
        user?.permanentAddress?.city ||
        "Raipur, Lakshmipur",
      occupation: getOccupationLabel(user?.occupation),
      ticketType: unitPrice > 0 ? "Member Pass" : "Complimentary",
      numberOfTickets,
      amount: totalAmount,
      specialRequests: specialRequests.trim(),
      reasonForApplying: reasonForApplying.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      onClick={() => !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rsvp-modal-title"
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0B1412] text-white flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
              Member Event RSVP
            </p>
            <h2
              id="rsvp-modal-title"
              className="text-base font-semibold truncate mt-0.5"
            >
              {event.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close RSVP modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs space-y-1">
            <p className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{formatDate(event.targetDate || event.date)}</span>
            </p>
            <p className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{event.location || "Raipur, Lakshmipur"}</span>
            </p>
            {remaining !== null && (
              <p className="text-slate-500 dark:text-slate-400">
                {remaining} seat{remaining === 1 ? "" : "s"} remaining
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="rsvp-seats"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Number of Seats
              </label>
              <input
                id="rsvp-seats"
                type="number"
                min={1}
                max={remaining !== null ? Math.min(10, Math.max(1, remaining)) : 10}
                value={numberOfTickets}
                onChange={(e) =>
                  setNumberOfTickets(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white tabular-nums"
              />
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Fee
              </span>
              <span className="text-base font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {formatBDT(totalAmount)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="rsvp-notes"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Special Requests / Dietary Notes (optional)
            </label>
            <input
              id="rsvp-notes"
              type="text"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g., Family seating or wheelchair access"
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>

          <div>
            <label
              htmlFor="rsvp-reason"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Note to Organizer (optional)
            </label>
            <textarea
              id="rsvp-reason"
              rows={2}
              value={reasonForApplying}
              onChange={(e) => setReasonForApplying(e.target.value)}
              placeholder="Any guest details or remarks..."
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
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
                <Ticket className="w-3.5 h-3.5" />
              )}
              <span>Confirm Seat Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── TAB: Events & My Bookings ─────────────────────────────────────────────────
export function MemberEventsTab({ user, eventRequests = [], onSwitchTab }) {
  const queryClient = useQueryClient();
  const [subTab, setSubTab] = useState("bookings");
  const [rsvpEvent, setRsvpEvent] = useState(null);

  const { data: eventsList = [], isLoading: loadingEvents } = useQuery({
    queryKey: ["member-portal-events"],
    queryFn: async () => {
      const res = await api.get("/events");
      const raw = Array.isArray(res.data?.data) ? res.data.data : [];
      return raw.filter((ev) => !ev.status || ev.status === "published");
    },
    staleTime: 60_000,
  });

  const rsvpMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/events/requests", payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Could not submit booking request");
      }
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "Seat request submitted!");
      setRsvpEvent(null);
      setSubTab("bookings");
      queryClient.invalidateQueries({ queryKey: ["member-portal-summary"] });
      queryClient.invalidateQueries({ queryKey: ["member-portal-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-event-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to complete booking request"
      );
    },
  });

  const bookedEventIds = useMemo(() => {
    return new Set(
      eventRequests
        .filter((r) => r.status !== "rejected")
        .map((r) => String(r.eventId?._id || r.eventId))
    );
  }, [eventRequests]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            Club Gatherings
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
            Events &amp; My Bookings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track your seat reservations and register for upcoming Raipurian
            Club events directly inside your portal.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setSubTab("bookings")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              subTab === "bookings"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            My Bookings ({eventRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("upcoming")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              subTab === "upcoming"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Upcoming Events ({eventsList.length})
          </button>
        </div>
      </div>

      {subTab === "bookings" ? (
        eventRequests.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              No Event Bookings Yet
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Browse upcoming club gatherings and reserve your seat right here.
            </p>
            <button
              type="button"
              onClick={() => setSubTab("upcoming")}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
            >
              Browse Upcoming Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eventRequests.map((req) => {
              const isApproved = req.status === "approved";
              const isRejected = req.status === "rejected";
              const isUnpaid =
                !isRejected &&
                (Number(req.amount) || 0) > 0 &&
                req.paymentStatus !== "completed";

              return (
                <div
                  key={req._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {req.eventName || req.eventId?.title || "Club Event"}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${
                          isApproved
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                            : isRejected
                            ? "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/60"
                            : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60"
                        }`}
                      >
                        {isApproved ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : isRejected ? (
                          <XCircle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        <span className="capitalize">{req.status}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        {formatDate(req.eventId?.targetDate || req.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        {req.eventLocation ||
                          req.eventId?.location ||
                          "Raipur, Lakshmipur"}
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300">
                        {req.numberOfTickets || 1} ×{" "}
                        {req.ticketType || "Standard"}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {formatBDT(req.amount)}
                      </span>
                    </div>

                    {isRejected && req.rejectionReason && (
                      <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
                        Reason: {req.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400 dark:text-slate-500 font-mono">
                      {req.transactionId || `Submitted ${formatDate(req.createdAt)}`}
                    </span>
                    {isUnpaid && (
                      <button
                        type="button"
                        onClick={() => onSwitchTab("payments")}
                        className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Settle Unpaid Fee</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : loadingEvents ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            />
          ))}
        </div>
      ) : eventsList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          No published club events are scheduled right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {eventsList.map((ev) => {
            const isSoldOut =
              ev.ticketAvailability === "sold_out" ||
              (ev.capacity > 0 && (ev.registeredCount || 0) >= ev.capacity);
            const alreadyRequested = bookedEventIds.has(String(ev._id));

            return (
              <div
                key={ev._id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-36 bg-[#0B1412] overflow-hidden">
                    {ev.bannerImage ? (
                      <img
                        src={ev.bannerImage}
                        alt={ev.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-emerald-500/40">
                        <Calendar className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white tabular-nums">
                      {formatBDT(ev.ticketPrice)}
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                      {ev.title}
                    </h3>
                    <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>{formatDate(ev.targetDate || ev.date)}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => setRsvpEvent(ev)}
                    className={`w-full py-2 rounded-lg text-xs font-medium transition-colors ${
                      isSoldOut
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                        : alreadyRequested
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                        : "bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                    }`}
                  >
                    {isSoldOut
                      ? "Sold Out"
                      : alreadyRequested
                      ? "Request Additional Seats"
                      : ev.buttonText || "Request Seat"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rsvpEvent && (
        <EventRsvpModal
          event={rsvpEvent}
          user={user}
          isSubmitting={rsvpMutation.isPending}
          onClose={() => setRsvpEvent(null)}
          onSubmit={(payload) => rsvpMutation.mutate(payload)}
        />
      )}
    </div>
  );
}

// ── TAB: In-Dashboard Member Directory ────────────────────────────────────────
export function MemberDirectoryTab() {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("all");

  const { data: directory = [], isLoading } = useQuery({
    queryKey: ["member-portal-directory"],
    queryFn: async () => {
      const res = await api.get("/member/directory");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
    staleTime: 60_000,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return directory.filter((m) => {
      if (tier !== "all" && m.memberType !== tier) return false;
      if (!q) return true;
      return (
        (m.name || "").toLowerCase().includes(q) ||
        (m.memberId || "").toLowerCase().includes(q) ||
        (m.position || "").toLowerCase().includes(q) ||
        (m.address?.city || "").toLowerCase().includes(q)
      );
    });
  }, [directory, search, tier]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
          Fellowship Network
        </p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] mt-1">
          Club Member Directory
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Browse verified Raipurian Club patrons, donors, founders, committee
          officers, and general members without leaving your dashboard.
        </p>

        <div className="mt-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by member name, Member ID, or position..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {DIRECTORY_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTier(t.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  tier === t.key
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-10 text-center text-xs text-slate-500 dark:text-slate-400">
          No directory members match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div
              key={m._id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-center gap-3.5"
            >
              {m.image ? (
                <img
                  src={m.image}
                  alt={m.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center justify-center shrink-0">
                  {getInitials(m.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {m.name}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60">
                    {m.position || m.memberType}
                  </span>
                  {m.memberId && (
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      #{m.memberId}
                    </span>
                  )}
                </div>
                {m.address?.city && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                    {m.address.city}
                    {m.address.state ? `, ${m.address.state}` : ""}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── TAB: Membership Standing & Club Tiers ─────────────────────────────────────
export function MemberMembershipTab({
  user,
  memberRoles = [],
  summary,
  onSwitchTab,
}) {
  const activeKey = String(user?.membership?.type || "").toLowerCase();
  const currentTier =
    CLUB_TIERS.find((t) => t.key === activeKey) || null;
  const perks =
    Array.isArray(user?.membership?.features) &&
    user.membership.features.length > 0
      ? user.membership.features
      : currentTier?.highlights || [
          "Access to Raipurian Club clubhouse & events",
          "Official Digital Member ID Card",
          "Verified listing in Club Member Directory",
        ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1412] text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400">
            Official Standing
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {user?.membership?.name || currentTier?.name || "Club Member"}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 capitalize">
              Account: {user?.status || "pending"}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 capitalize">
              Billing: {user?.membership?.status || "pending"}
            </span>
            {user?.memberId && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                ID: {user.memberId}
              </span>
            )}
          </div>
        </div>

        {(summary?.dueNowAmount || 0) > 0 && (
          <button
            type="button"
            onClick={() => onSwitchTab("payments")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer shrink-0"
          >
            <Wallet className="w-4 h-4" />
            <span>Pay {formatBDT(summary.dueNowAmount)} Balance</span>
          </button>
        )}
      </div>

      {/* Member's Official Roles & Included Perks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>Your Included Privileges</span>
          </h2>
          <ul className="space-y-2">
            {perks.map((perk) => (
              <li
                key={perk}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>Official Directory Roles</span>
          </h2>
          {memberRoles.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your account is registered under{" "}
              <strong className="text-slate-900 dark:text-white">
                {user?.membership?.name || "General Membership"}
              </strong>
              . Official Honour Board and Managing Committee designations are
              assigned by the Executive Committee.
            </p>
          ) : (
            <div className="space-y-2">
              {memberRoles.map((r) => (
                <div
                  key={r._id}
                  className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-slate-900 dark:text-white capitalize">
                    {r.position || `${r.memberType} Member`}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    Serial #{r.serial_num}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Club Membership Categories */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Raipurian Club Membership Categories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CLUB_TIERS.map((tier) => {
            const isCurrent = tier.key === activeKey;
            return (
              <div
                key={tier.key}
                className={`rounded-xl p-5 border flex flex-col justify-between gap-4 ${
                  isCurrent
                    ? "bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-600/70 dark:border-emerald-600"
                    : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {tier.name}
                    </h3>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-700 text-white">
                        Your Tier
                      </span>
                    )}
                  </div>
                  <p className="text-xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-2">
                    {formatBDT(tier.fee)}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400 ml-1">
                      / {tier.term}
                    </span>
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {tier.highlights.map((h) => (
                      <li
                        key={h}
                        className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── TAB: My Profile & Inline Account Editor ───────────────────────────────────
export function MemberProfileTab({ user }) {
  const { refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const { imageHandler, loading: uploadingPhoto } = useImageUpload();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    bloodGroup: "",
    gender: "",
    bio: "",
    occupation: "",
    companyName: "",
    position: "",
    raipurConnection: "",
    profileImage: "",
    villageOrArea: "",
    upazila: "",
    district: "",
    division: "",
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelation: "",
  });

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      phone: user.phone || "",
      bloodGroup: user.bloodGroup || "",
      gender: user.gender || "",
      bio: user.bio || "",
      occupation: user.occupation || "other",
      companyName: user.occupationDetails?.companyName || "",
      position: user.occupationDetails?.position || "",
      raipurConnection: user.raipurConnection || "",
      profileImage: user.profileImage || "",
      villageOrArea:
        user.permanentAddress?.villageOrArea ||
        user.permanentAddress?.street ||
        "",
      upazila: user.permanentAddress?.upazila || "",
      district:
        user.permanentAddress?.district || user.permanentAddress?.city || "",
      division:
        user.permanentAddress?.division || user.permanentAddress?.state || "",
      emergencyName: user.emergencyContact?.name || "",
      emergencyPhone: user.emergencyContact?.phone || "",
      emergencyRelation: user.emergencyContact?.relation || "",
    });
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put(`/auth/${user._id}`, payload);
      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to update profile");
      }
      return res.data;
    },
    onSuccess: async () => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
      if (refreshUser) await refreshUser();
      queryClient.invalidateQueries({ queryKey: ["member-portal-summary"] });
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Could not update profile"
      );
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }
    const uploaded = await imageHandler(e);
    e.target.value = "";
    const url = uploaded?.[0]?.url;
    if (url) {
      setForm((prev) => ({ ...prev, profileImage: url }));
      toast.success("Photo uploaded — click Save Profile to apply");
    } else {
      toast.error("Photo upload failed");
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    updateProfileMutation.mutate({
      name: form.name.trim(),
      phone: form.phone.trim(),
      bloodGroup: form.bloodGroup,
      gender: form.gender,
      bio: form.bio.trim(),
      occupation: form.occupation || "other",
      occupationDetails: {
        companyName: form.companyName.trim(),
        position: form.position.trim(),
      },
      raipurConnection: form.raipurConnection.trim(),
      profileImage: form.profileImage.trim(),
      permanentAddress: {
        villageOrArea: form.villageOrArea.trim(),
        street: form.villageOrArea.trim(),
        upazila: form.upazila.trim(),
        district: form.district.trim(),
        city: form.district.trim(),
        division: form.division.trim(),
        state: form.division.trim(),
        country: "Bangladesh",
      },
      emergencyContact: {
        name: form.emergencyName.trim(),
        phone: form.emergencyPhone.trim(),
        relation: form.emergencyRelation.trim(),
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {form.profileImage ? (
            <img
              src={form.profileImage}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-lg flex items-center justify-center shrink-0">
              {getInitials(user?.name)}
            </div>
          )}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
              Member Account
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
              {user?.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {user?.email}
              {user?.memberId ? ` · ID #${user.memberId}` : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors cursor-pointer shrink-0"
        >
          {isEditing ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Cancel Editing</span>
            </>
          ) : (
            <>
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </>
          )}
        </button>
      </div>

      {isEditing ? (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              {uploadingPhoto ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {uploadingPhoto ? "Uploading..." : "Upload New Profile Photo"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            <span className="text-xs text-slate-400">
              Shown on your Digital Member ID Card and Directory.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+880 1XXX-XXXXXX"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Blood Group
              </label>
              <div className="relative">
                <select
                  value={form.bloodGroup}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, bloodGroup: e.target.value }))
                  }
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg || "none"} value={bg}>
                      {bg || "Select blood group"}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Occupation
              </label>
              <div className="relative">
                <select
                  value={form.occupation}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, occupation: e.target.value }))
                  }
                  className="w-full appearance-none pl-3 pr-8 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  {(occupations || []).map((occ) => (
                    <option key={occ.value} value={occ.value}>
                      {occ.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Designation / Position
              </label>
              <input
                type="text"
                value={form.position}
                onChange={(e) =>
                  setForm((p) => ({ ...p, position: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Organization / Company
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, companyName: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Village / Road / Area
              </label>
              <input
                type="text"
                value={form.villageOrArea}
                onChange={(e) =>
                  setForm((p) => ({ ...p, villageOrArea: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                District
              </label>
              <input
                type="text"
                value={form.district}
                onChange={(e) =>
                  setForm((p) => ({ ...p, district: e.target.value }))
                }
                placeholder="Lakshmipur"
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Short Bio
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateProfileMutation.isPending || uploadingPhoto}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-50"
            >
              {updateProfileMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Personal Information
            </h2>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> Email
              </span>
              <span className="font-medium text-slate-900 dark:text-white truncate">
                {user?.email || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Phone
              </span>
              <span className="font-medium text-slate-900 dark:text-white tabular-nums">
                {user?.phone || "—"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5" /> Blood Group
              </span>
              <span className="font-medium text-slate-900 dark:text-white">
                {user?.bloodGroup || "Not set"}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Occupation
              </span>
              <span className="font-medium text-slate-900 dark:text-white text-right">
                {getOccupationLabel(user?.occupation)}
                {user?.occupationDetails?.companyName
                  ? ` · ${user.occupationDetails.companyName}`
                  : ""}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 space-y-3 text-xs">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              Address &amp; Raipur Connection
            </h2>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">
                Permanent Address
              </span>
              <span className="font-medium text-slate-900 dark:text-white text-right">
                {[
                  user?.permanentAddress?.villageOrArea ||
                    user?.permanentAddress?.street,
                  user?.permanentAddress?.upazila,
                  user?.permanentAddress?.district ||
                    user?.permanentAddress?.city,
                ]
                  .filter(Boolean)
                  .join(", ") || "Raipur, Lakshmipur"}
              </span>
            </div>
            {user?.raipurConnection && (
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">
                  Raipur Connection
                </span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {user.raipurConnection}
                </span>
              </div>
            )}
            {user?.bio && (
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block mb-1">
                  Biography
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {user.bio}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
