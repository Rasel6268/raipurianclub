// components/UpcomingEvents.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import api from "@/config/api";
import SafeImage from "@/components/SafeImage";
import ScrollSlideIn from "@/components/ScrollSlideIn";

const FALLBACK_IMAGES = {
  music:
    "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1000&auto=format&fit=crop",
  tech:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1000&auto=format&fit=crop",
  wellness:
    "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop",
  food:
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop",
  charity:
    "https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1000&auto=format&fit=crop",
  party:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1000&auto=format&fit=crop",
  sports:
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop",
  art:
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=1000&auto=format&fit=crop",
  nature:
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=1000&auto=format&fit=crop",
  science:
    "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=1000&auto=format&fit=crop",
  default:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1000&auto=format&fit=crop",
};

const UpcomingEvents = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const autoPlayRef = useRef(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const res = await api.get("/events");
        const raw = res.data?.events?.data ?? res.data?.data ?? [];
        const published = raw
          .filter((e) => !e.status || e.status === "published")
          .sort(
            (a, b) =>
              new Date(a.targetDate || a.date) -
              new Date(b.targetDate || b.date)
          );
        setEvents(published);
      } catch (err) {
        console.error("UpcomingEvents fetch error:", err);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const formatEventDate = (rawDate) => {
    if (!rawDate) return "Date TBA";
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime()) && /^\d{4}-\d{2}-\d{2}/.test(String(rawDate))) {
      return parsed.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    return rawDate;
  };

  const normalise = (evt) => {
    const location = (evt.location || "Location TBA").trim();
    const rawTime = (evt.venueDetails || "").trim();
    const time =
      rawTime && rawTime.toLowerCase() !== location.toLowerCase()
        ? rawTime
        : "";
    return {
      id: evt._id || evt.id,
      title: evt.title || "Untitled Event",
      description: evt.description || "",
      date: formatEventDate(evt.date || evt.targetDate),
      time,
      location,
      image:
        evt.bannerImage ||
        FALLBACK_IMAGES[evt.eventType] ||
        FALLBACK_IMAGES.default,
      category: evt.eventType
        ? evt.eventType.charAt(0).toUpperCase() + evt.eventType.slice(1)
        : "Event",
      attendees: Number(evt.registeredCount) || 0,
      featured: evt.isFeatured || false,
    };
  };

  const normalisedEvents = events.map(normalise);
  const featuredEvent =
    normalisedEvents.find((e) => e.featured) || normalisedEvents[0];
  const regularEvents = normalisedEvents.filter(
    (e) => e.id !== featuredEvent?.id
  );

  useEffect(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    if (!isHovering && regularEvents.length > 1) {
      autoPlayRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % regularEvents.length);
      }, 6000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isHovering, regularEvents.length]);

  const nextSlide = () =>
    setActiveIndex((prev) => (prev + 1) % regularEvents.length);
  const prevSlide = () =>
    setActiveIndex(
      (prev) => (prev - 1 + regularEvents.length) % regularEvents.length
    );
  const currentEvent = regularEvents[activeIndex] || regularEvents[0];

  return (
    <section className="bg-white dark:bg-slate-950 py-16 sm:py-20 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <ScrollSlideIn direction="left" distance={48}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
              Community Calendar
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
              Upcoming Club Events
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-xl">
              Seasonal gatherings, leadership forums, and cultural evenings hosted for Raipurian Club members.
            </p>
          </ScrollSlideIn>
          <ScrollSlideIn
            direction="right"
            distance={48}
            delay={0.08}
            className="shrink-0"
          >
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
            >
              <span>View Full Calendar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </ScrollSlideIn>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-6 h-6 text-emerald-700 dark:text-emerald-400 animate-spin" />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Loading scheduled events…
            </p>
          </div>
        )}

        {/* Dignified Architectural Empty State */}
        {!loading && normalisedEvents.length === 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-7 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                    Next seasonal schedule is being finalized
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    There are no open registrations at the moment. Explore past gatherings in the visual archive or register your interest to receive early announcements.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                >
                  Browse Archive
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/interest"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                >
                  Get Notified
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Featured Event Card */}
        {!loading && featuredEvent && (
          <div className="mb-10">
            <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <ScrollSlideIn
                direction="left"
                className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-slate-100 dark:bg-slate-800 overflow-hidden"
              >
                <SafeImage
                  src={featuredEvent.image}
                  alt={featuredEvent.title}
                  variant="media"
                  fallbackGradient="from-slate-800 to-slate-900"
                  fallbackTitle={featuredEvent.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-slate-950/80 text-white text-[11px] font-medium uppercase tracking-wide">
                  Featured · {featuredEvent.category}
                </span>
              </ScrollSlideIn>

              <ScrollSlideIn
                direction="right"
                delay={0.1}
                className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 mb-2">
                    {featuredEvent.date}
                  </p>
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mb-2.5">
                    {featuredEvent.title}
                  </h3>
                  {featuredEvent.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-5">
                      {featuredEvent.description}
                    </p>
                  )}

                  <div className="space-y-2.5 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    {featuredEvent.time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>{featuredEvent.time}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">{featuredEvent.location}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>
                        {featuredEvent.attendees > 0
                          ? `${featuredEvent.attendees}+ attending`
                          : "Open for registration"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200/80 dark:border-slate-800">
                  <Link
                    href="/events"
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                  >
                    <span>Register for Event</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </ScrollSlideIn>
            </article>
          </div>
        )}

        {/* Additional Scheduled Events */}
        {!loading && regularEvents.length > 0 && (
          <div
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                More Scheduled Events
              </h3>
              {regularEvents.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous event"
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next event"
                    className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {regularEvents.length === 1 ? (
              <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <ScrollSlideIn
                  direction="left"
                  className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-[240px] bg-slate-100 dark:bg-slate-800 overflow-hidden"
                >
                  <SafeImage
                    src={currentEvent.image}
                    alt={currentEvent.title}
                    variant="media"
                    fallbackGradient="from-slate-800 to-slate-900"
                    fallbackTitle={currentEvent.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium">
                    {currentEvent.category}
                  </span>
                </ScrollSlideIn>
                <ScrollSlideIn
                  direction="right"
                  delay={0.1}
                  className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 mb-1.5">
                      {currentEvent.date}
                    </p>
                    <h4 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight mb-2">
                      {currentEvent.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                      {currentEvent.description}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {currentEvent.time && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          {currentEvent.time}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        {currentEvent.location}
                      </span>
                    </div>
                    <Link
                      href="/events"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors shrink-0"
                    >
                      <span>Reserve Your Spot</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </ScrollSlideIn>
              </article>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Active Preview Card */}
                <ScrollSlideIn
                  direction="left"
                  className="lg:col-span-6 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <SafeImage
                      src={currentEvent.image}
                      alt={currentEvent.title}
                      variant="media"
                      fallbackGradient="from-slate-800 to-slate-900"
                      fallbackTitle={currentEvent.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-[11px] font-medium">
                      {currentEvent.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 mb-1.5">
                      {currentEvent.date}
                    </p>
                    <h4 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                      {currentEvent.title}
                    </h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-4">
                      {currentEvent.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-5">
                      {currentEvent.time && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                          {currentEvent.time}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        {currentEvent.location}
                      </span>
                    </div>
                    <Link
                      href="/events"
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
                    >
                      <span>Reserve Your Spot</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </ScrollSlideIn>

                {/* Event Selector List */}
                <ScrollSlideIn
                  direction="right"
                  delay={0.1}
                  className="lg:col-span-6 space-y-2.5"
                >
                  {regularEvents.map((event, idx) => {
                    const isSelected = activeIndex === idx;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`w-full text-left flex gap-3.5 p-3.5 rounded-xl border transition-colors items-center ${
                          isSelected
                            ? "bg-slate-50 dark:bg-slate-900 border-emerald-700 dark:border-emerald-500"
                            : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                      >
                        <div className="w-20 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800">
                          <SafeImage
                            src={event.image}
                            alt={event.title}
                            variant="media"
                            fallbackGradient="from-slate-800 to-slate-900"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-700 dark:text-emerald-400">
                            {event.category} · {event.date}
                          </p>
                          <h5 className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                            {event.title}
                          </h5>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                            {event.attendees > 0
                              ? `${event.attendees}+ registered`
                              : event.location}
                          </p>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 shrink-0 ${
                            isSelected
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      </button>
                    );
                  })}
                </ScrollSlideIn>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingEvents;
