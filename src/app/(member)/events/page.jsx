"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  MapPin,
  Music,
  Laptop,
  Heart,
  Coffee,
  Users,
  Clock,
  ArrowRight,
  Bell,
  PartyPopper,
  Gift,
  Flame,
  Mountain,
  Microscope,
  Palette,
  Loader2,
  AlertCircle,
  X,
  CheckCircle2,
  Send,
  UserPlus,
  Search,
  Ticket,
} from "lucide-react";
import SafeImage from "@/components/SafeImage";
import api from "@/config/api";
import { toast } from "react-hot-toast";

const EVENT_TYPE_META = {
  music: {
    icon: Music,
    label: "Music",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1000&auto=format&fit=crop",
  },
  tech: {
    icon: Laptop,
    label: "Tech",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1000&auto=format&fit=crop",
  },
  wellness: {
    icon: Heart,
    label: "Wellness",
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop",
  },
  food: {
    icon: Coffee,
    label: "Dining",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop",
  },
  charity: {
    icon: Gift,
    label: "Welfare",
    image:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1000&auto=format&fit=crop",
  },
  party: {
    icon: PartyPopper,
    label: "Gathering",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1000&auto=format&fit=crop",
  },
  sports: {
    icon: Flame,
    label: "Sports",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop",
  },
  art: {
    icon: Palette,
    label: "Culture",
    image:
      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=1000&auto=format&fit=crop",
  },
  nature: {
    icon: Mountain,
    label: "Excursion",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1000&auto=format&fit=crop",
  },
  science: {
    icon: Microscope,
    label: "Forum",
    image:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1000&auto=format&fit=crop",
  },
};

const DEFAULT_EVENT_META = {
  icon: Calendar,
  label: "Club Event",
  image:
    "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1000&auto=format&fit=crop",
};

function calculateTimeLeft(targetDate) {
  if (!targetDate) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: "no_date" };
  }
  const now = new Date();
  const startDate = new Date(targetDate);
  if (Number.isNaN(startDate.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, status: "no_date" };
  }
  const difference = startDate.getTime() - now.getTime();
  if (difference <= 0) {
    const sameDay =
      now.getFullYear() === startDate.getFullYear() &&
      now.getMonth() === startDate.getMonth() &&
      now.getDate() === startDate.getDate();
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      status: sameDay ? "today" : "past",
    };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((difference % (1000 * 60)) / 1000),
    status: "upcoming",
  };
}

function formatDate(dateString) {
  if (!dateString) return "Date TBA";
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return String(dateString);
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getTicketBadge(availability) {
  const badges = {
    available: {
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
      label: "Open",
    },
    limited: {
      cls: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
      label: "Limited Spots",
    },
    sold_out: {
      cls: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
      label: "Sold Out",
    },
    coming_soon: {
      cls: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
      label: "Coming Soon",
    },
  };
  return badges[availability] || badges.available;
}

function EventCard({ event, onRequestJoin }) {
  const [timeLeft, setTimeLeft] = useState(() =>
    calculateTimeLeft(event.targetDate)
  );

  const meta = EVENT_TYPE_META[event.eventType] || DEFAULT_EVENT_META;
  const IconComponent = meta.icon;
  const ticketBadge = getTicketBadge(event.ticketAvailability);
  const coverSrc = event.bannerImage || meta.image;
  const isSoldOut = event.ticketAvailability === "sold_out";
  const isFree = !event.ticketPrice || Number(event.ticketPrice) === 0;

  useEffect(() => {
    if (!event.targetDate) return;
    setTimeLeft(calculateTimeLeft(event.targetDate));
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(event.targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [event.targetDate]);

  const pad = (num) => String(num).padStart(2, "0");

  return (
    <article
      data-event-card
      className="group flex flex-col h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-all duration-200"
    >
      {/* Clean Photographic Cover */}
      <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <SafeImage
          src={coverSrc}
          alt={event.title}
          variant="media"
          FallbackIcon={IconComponent}
          fallbackGradient="from-slate-800 to-slate-900"
          fallbackTitle={event.title}
          fallbackSubtitle={meta.label}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Category Pill */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium tracking-wide backdrop-blur-[2px]">
          <IconComponent className="w-3 h-3 text-emerald-300" />
          {meta.label}
        </span>

        {/* Price Tag */}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-semibold tabular-nums backdrop-blur-[2px]">
          {isFree ? "Free Entry" : `৳${Number(event.ticketPrice).toLocaleString()}`}
        </span>
      </div>

      {/* Content Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            {formatDate(event.date || event.targetDate)}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border text-[11px] font-medium shrink-0 ${ticketBadge.cls}`}
          >
            {ticketBadge.label}
          </span>
        </div>

        <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
          {event.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5 mb-3">
          <span className="inline-flex items-center gap-1 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{event.location || "Venue TBA"}</span>
          </span>
          {event.capacity && (
            <span className="inline-flex items-center gap-1 tabular-nums shrink-0">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {event.capacity} seats
            </span>
          )}
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 mb-5">
          {event.description || "Join fellow Raipurian Club members for this scheduled club gathering."}
        </p>

        {/* Live Countdown or Quiet Status Strip */}
        <div className="mt-auto space-y-4">
          {event.targetDate && timeLeft.status === "upcoming" ? (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
                  Countdown
                </span>
                <span>Until Start</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { val: pad(timeLeft.days), unit: "Days" },
                  { val: pad(timeLeft.hours), unit: "Hrs" },
                  { val: pad(timeLeft.minutes), unit: "Mins" },
                  { val: pad(timeLeft.seconds), unit: "Secs" },
                ].map((slot) => (
                  <div
                    key={slot.unit}
                    className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 py-1.5"
                  >
                    <div className="text-base font-semibold text-slate-900 dark:text-white tabular-nums leading-tight">
                      {slot.val}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {slot.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {timeLeft.status === "today"
                  ? "Happening today"
                  : timeLeft.status === "past"
                    ? "Scheduled session concluded"
                    : "Date to be announced"}
              </span>
              {event.registeredCount > 0 && (
                <span className="tabular-nums text-slate-400">
                  {event.registeredCount} registered
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onRequestJoin(event)}
            disabled={isSoldOut}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              isSoldOut
                ? "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                : "bg-emerald-700 hover:bg-emerald-800 text-white"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {isSoldOut
                ? "Sold Out"
                : event.buttonText ||
                  (!isFree
                    ? `Request to Join · ৳${Number(event.ticketPrice).toLocaleString()}`
                    : "Request to Join")}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleEvents, setVisibleEvents] = useState(6);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  // Join request modal state
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joiningEvent, setJoiningEvent] = useState(null);
  const [joinSubmitting, setJoinSubmitting] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState(false);
  const [joinForm, setJoinForm] = useState({
    applicantName: "",
    email: "",
    phone: "",
    age: "",
    gender: "",
    city: "",
    occupation: "",
    reasonForApplying: "",
    numberOfTickets: 1,
    ticketType: "Standard",
    specialRequests: "",
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!showJoinModal) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowJoinModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showJoinModal]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/events");
      const eventsData =
        response.data?.events?.data ?? response.data?.data ?? [];
      setEvents(eventsData);
    } catch (err) {
      console.error("Error fetching events:", err);
      setError("Failed to load events. Please try again.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribing(true);
    try {
      toast.success("Subscribed successfully!");
      setEmail("");
    } catch {
      toast.error("Subscription failed. Please try again.");
    } finally {
      setSubscribing(false);
    }
  };

  const handleOpenJoinModal = (event) => {
    setJoiningEvent(event);
    setJoinSuccess(false);
    setJoinForm({
      applicantName: "",
      email: "",
      phone: "",
      age: "",
      gender: "",
      city: "",
      occupation: "",
      reasonForApplying: "",
      numberOfTickets: 1,
      ticketType: event.ticketPrice > 0 ? "Standard" : "Free",
      specialRequests: "",
    });
    setShowJoinModal(true);
  };

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    if (!joinForm.applicantName || !joinForm.email || !joinForm.phone) {
      toast.error("Please fill in your name, email, and phone number.");
      return;
    }
    setJoinSubmitting(true);
    try {
      const payload = {
        ...joinForm,
        eventId: joiningEvent._id || joiningEvent.id,
        numberOfTickets: parseInt(joinForm.numberOfTickets, 10) || 1,
        age: joinForm.age ? parseInt(joinForm.age, 10) : undefined,
        amount:
          (joiningEvent.ticketPrice || 0) *
          (parseInt(joinForm.numberOfTickets, 10) || 1),
      };
      const res = await api.post("/events/requests", payload);
      if (res.data?.success) {
        setJoinSuccess(true);
        toast.success(
          "Join request submitted! You will be notified upon approval."
        );
      } else {
        toast.error(res.data?.message || "Failed to submit request.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to submit join request."
      );
    } finally {
      setJoinSubmitting(false);
    }
  };

  const summary = useMemo(() => {
    let upcoming = 0;
    let free = 0;
    const types = new Set();
    for (const ev of events) {
      if (calculateTimeLeft(ev.targetDate).status === "upcoming") upcoming++;
      if (!ev.ticketPrice || Number(ev.ticketPrice) === 0) free++;
      if (ev.eventType) types.add(ev.eventType);
    }
    return {
      total: events.length,
      upcoming,
      free,
      types: Array.from(types),
    };
  }, [events]);

  const filterTabs = useMemo(() => {
    const base = [
      { id: "all", label: "All Events", count: events.length },
      { id: "free", label: "Free Entry", count: summary.free },
    ];
    for (const typeKey of summary.types) {
      const meta = EVENT_TYPE_META[typeKey];
      if (!meta) continue;
      base.push({
        id: `type:${typeKey}`,
        label: meta.label,
        count: events.filter((e) => e.eventType === typeKey).length,
      });
    }
    return base;
  }, [events, summary.free, summary.types]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (activeFilter === "free" && Number(ev.ticketPrice) > 0) return false;
      if (
        activeFilter.startsWith("type:") &&
        ev.eventType !== activeFilter.slice(5)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (ev.title || "").toLowerCase().includes(q) ||
        (ev.location || "").toLowerCase().includes(q) ||
        (ev.description || "").toLowerCase().includes(q)
      );
    });
  }, [events, activeFilter, searchQuery]);

  const visibleEventsList = filteredEvents.slice(0, visibleEvents);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Dark-to-Light Photographic Hero */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1800&auto=format&fit=crop"
            alt="Raipurian Club keynote and community gathering"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/62 to-slate-950/35 sm:via-slate-950/50 sm:to-slate-950/15" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/75 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Club Calendar
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Events &amp; Gatherings
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              Reserve your place at seasonal meetups, sports tournaments, cultural evenings, and leadership forums hosted for Raipurian Club members.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              {
                value: loading ? "—" : String(summary.total),
                label: "Published Events",
              },
              {
                value: loading ? "—" : String(summary.free),
                label: "Complimentary Entry",
              },
              {
                value: loading ? "—" : String(summary.types.length || 1),
                label: "Program Categories",
              },
              {
                value: "Raipur & Dhaka",
                label: "Club Venues",
              },
            ].map((stat, idx) => (
              <div
                key={stat.label}
                className={idx === 0 ? "sm:pr-6" : "sm:px-6"}
              >
                <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums drop-shadow-xs">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-200/90 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter events"
              className="flex flex-wrap items-center gap-1.5"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setVisibleEvents(6);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-emerald-700 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive
                          ? "text-emerald-100"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event title or venue..."
                aria-label="Search events"
                className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear event search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Events Listing */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
            Program Directory
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
            Scheduled Club Programs
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-xl">
            Submit a join request directly from any card below to reserve member or guest seating.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-emerald-700 dark:text-emerald-400 animate-spin" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading club events…
            </p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/20 py-14 px-6 text-center">
            <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <p className="text-sm font-medium text-rose-700 dark:text-rose-300 mb-4">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchEvents}
              className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Events Grid / Empty State */}
        {!loading && !error && (
          <>
            {filteredEvents.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-16 px-6 text-center">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-5 h-5 text-slate-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
                  {events.length === 0
                    ? "No scheduled events yet"
                    : "No events match your filter"}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {events.length === 0
                    ? "Subscribe below to receive announcements when new programs open."
                    : "Reset your search or category tab to view all published listings."}
                </p>
                {events.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("all");
                      setSearchQuery("");
                    }}
                    className="mt-5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleEventsList.map((event) => (
                    <EventCard
                      key={event._id || event.id}
                      event={event}
                      onRequestJoin={handleOpenJoinModal}
                    />
                  ))}
                </div>

                {visibleEvents < filteredEvents.length && (
                  <div className="text-center mt-10">
                    <button
                      type="button"
                      onClick={() => setVisibleEvents((prev) => prev + 6)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                    >
                      <span>Load More Events</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </section>

      {/* Architectural Event Announcements Band */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 px-6 py-10 sm:px-12 sm:py-11">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-3">
                  <Bell className="w-3.5 h-3.5" />
                  Event Announcements
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
                  Receive upcoming calendar alerts
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
                  Get concise email notices when seasonal gatherings, sports meets, and registration windows open.
                </p>
              </div>

              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[400px]"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for event alerts"
                  required
                  className="flex-1 px-4 py-2.5 rounded-lg bg-white/[0.08] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400 transition-colors"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                >
                  {subscribing ? "Subscribing…" : "Subscribe"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Join Request Modal */}
      {showJoinModal && joiningEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="join-modal-title"
          onClick={() => setShowJoinModal(false)}
        >
          <div
            className="animate-fade-up bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h2
                  id="join-modal-title"
                  className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight"
                >
                  Request to Join
                </h2>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium mt-0.5">
                  {joiningEvent.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                aria-label="Close join request modal"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {joinSuccess ? (
              <div className="px-6 py-12 text-center">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Request Submitted
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 max-w-sm mx-auto leading-relaxed">
                  Your join request for{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {joiningEvent.title}
                  </strong>{" "}
                  has been received. You will be notified once it is reviewed.
                </p>
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleJoinSubmit}
                className="px-6 py-5 space-y-4"
              >
                {/* Event Summary Bar */}
                <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <Ticket className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {joiningEvent.title}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {formatDate(joiningEvent.date || joiningEvent.targetDate)}{" "}
                      · {joiningEvent.location || "Venue TBA"}
                    </p>
                  </div>
                  {joiningEvent.ticketPrice > 0 && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold text-xs tabular-nums shrink-0">
                      ৳{Number(joiningEvent.ticketPrice).toLocaleString()}/ticket
                    </span>
                  )}
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={joinForm.applicantName}
                      onChange={(e) =>
                        setJoinForm((p) => ({
                          ...p,
                          applicantName: e.target.value,
                        }))
                      }
                      placeholder="Your full name"
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={joinForm.email}
                      onChange={(e) =>
                        setJoinForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="your@email.com"
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Phone & Age */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={joinForm.phone}
                      onChange={(e) =>
                        setJoinForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      placeholder="+880..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Age
                    </label>
                    <input
                      type="number"
                      value={joinForm.age}
                      onChange={(e) =>
                        setJoinForm((p) => ({ ...p, age: e.target.value }))
                      }
                      placeholder="Age"
                      min={1}
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Gender & City */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Gender
                    </label>
                    <select
                      value={joinForm.gender}
                      onChange={(e) =>
                        setJoinForm((p) => ({ ...p, gender: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={joinForm.city}
                      onChange={(e) =>
                        setJoinForm((p) => ({ ...p, city: e.target.value }))
                      }
                      placeholder="Raipur / Dhaka"
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Number of Tickets & Ticket Type */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      No. of Tickets
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={joinForm.numberOfTickets}
                      onChange={(e) =>
                        setJoinForm((p) => ({
                          ...p,
                          numberOfTickets: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Ticket Type
                    </label>
                    <select
                      value={joinForm.ticketType}
                      onChange={(e) =>
                        setJoinForm((p) => ({
                          ...p,
                          ticketType: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                    >
                      <option value="Free">Free</option>
                      <option value="Standard">Standard</option>
                      <option value="VIP">VIP</option>
                      <option value="Premium">Premium</option>
                    </select>
                  </div>
                </div>

                {/* Reason */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Reason for Joining
                  </label>
                  <textarea
                    rows={2}
                    value={joinForm.reasonForApplying}
                    onChange={(e) =>
                      setJoinForm((p) => ({
                        ...p,
                        reasonForApplying: e.target.value,
                      }))
                    }
                    placeholder="Why do you want to attend this event?"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 resize-none"
                  />
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Special Requests
                  </label>
                  <textarea
                    rows={2}
                    value={joinForm.specialRequests}
                    onChange={(e) =>
                      setJoinForm((p) => ({
                        ...p,
                        specialRequests: e.target.value,
                      }))
                    }
                    placeholder="Any dietary or seating requirements?"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 resize-none"
                  />
                </div>

                {/* Amount Preview */}
                {joiningEvent.ticketPrice > 0 && (
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3">
                    <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Total ({joinForm.numberOfTickets} ticket
                      {Number(joinForm.numberOfTickets) > 1 ? "s" : ""})
                    </span>
                    <span className="text-base font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      ৳
                      {(
                        joiningEvent.ticketPrice *
                        (parseInt(joinForm.numberOfTickets, 10) || 1)
                      ).toLocaleString()}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={joinSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {joinSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>
                    {joinSubmitting ? "Submitting…" : "Submit Join Request"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
