"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Camera,
  Calendar,
  MapPin,
  Heart,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Share2,
  Download,
  Users,
  Search,
  LayoutGrid,
  Grid3X3,
  Check,
  ArrowRight,
  Image as ImageIcon,
} from "lucide-react";
import SafeImage from "./SafeImage";

const GALLERY_ITEMS = [
  {
    id: 1,
    title: "Annual Community Meet 2026",
    date: "March 15, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Raipurian Club Hall, Dhaka",
    attendees: 450,
    description:
      "Founding, lifetime, and associate members gathered under warm evening lights to celebrate community milestones and welcome newly inducted families.",
    image:
      "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1400&auto=format&fit=crop",
    likes: 234,
    photographer: "Club Media Desk",
  },
  {
    id: 2,
    title: "Altaf Master Ghat Riverfront Excursion",
    date: "February 22, 2026",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Altaf Master Ghat, Raipur",
    attendees: 180,
    description:
      "Members spent an unhurried winter afternoon overlooking the Meghna River with local refreshments and riverside conversations.",
    image: "https://ik.imagekit.io/4j8cdjgsk/altaf_master_ghat.jpg",
    likes: 312,
    photographer: "Raipur Chapter Archive",
  },
  {
    id: 3,
    title: "Dalal Bazar Heritage Walk",
    date: "February 08, 2026",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Dalal Bazar Zamindar Bari, Lakshmipur",
    attendees: 115,
    description:
      "A guided architectural morning exploring the historic colonnaded courtyards and colonial brickwork of Dalal Bazar.",
    image: "https://ik.imagekit.io/4j8cdjgsk/dalalbajar.jpeg",
    likes: 248,
    photographer: "Heritage Documentation Team",
  },
  {
    id: 4,
    title: "Keynote Session with Community Leaders",
    date: "March 15, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Raipurian Club Hall, Dhaka",
    attendees: 320,
    description:
      "Leadership address outlining educational scholarships, youth mentorship, and regional welfare priorities for 2026.",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1400&auto=format&fit=crop",
    likes: 189,
    photographer: "Club Media Desk",
  },
  {
    id: 5,
    title: "Executive Fellowship Dinner",
    date: "March 15, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Tejgaon Member Lounge, Dhaka",
    attendees: 140,
    description:
      "Seated evening dinner bringing together senior patrons, donors, and managing committee coordinators.",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1400&auto=format&fit=crop",
    likes: 156,
    photographer: "Club Media Desk",
  },
  {
    id: 6,
    title: "Family Table & Reunion Afternoon",
    date: "March 04, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Raipur Club Courtyard, Dhaka",
    attendees: 210,
    description:
      "Generations of Raipurian families reconnecting over tea, conversation, and candid moments.",
    image:
      "https://images.unsplash.com/photo-1528605105345-5344ea20e269?q=80&w=1400&auto=format&fit=crop",
    likes: 174,
    photographer: "Member Contributor",
  },
  {
    id: 7,
    title: "Golden Hour Along the Meghna",
    date: "February 22, 2026",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Altaf Master Ghat, Raipur",
    attendees: 180,
    description:
      "Sunset views over the calm winter river as members gathered along the wooden jetty before returning to town.",
    image: "https://ik.imagekit.io/4j8cdjgsk/altaf%20master%20ghat.jpg",
    likes: 267,
    photographer: "Raipur Chapter Archive",
  },
  {
    id: 8,
    title: "Winter Picnic Lunch Gathering",
    date: "January 30, 2026",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Raipur Upazila Grounds, Lakshmipur",
    attendees: 290,
    description:
      "Shared traditional Bengali midday feast hosted for visiting members and local families.",
    image:
      "https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=1400&auto=format&fit=crop",
    likes: 198,
    photographer: "Club Media Desk",
  },
  {
    id: 9,
    title: "Youth Mentorship & Career Workshop",
    date: "February 14, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Tejgaon Club Office, Dhaka",
    attendees: 95,
    description:
      "Interactive planning session pairing university students from Raipur with industry mentors across engineering and finance.",
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1400&auto=format&fit=crop",
    likes: 215,
    photographer: "Youth Wing",
  },
  {
    id: 10,
    title: "Raipur Innovation & Tech Forum",
    date: "February 10, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Dhaka Convention Auditorium",
    attendees: 420,
    description:
      "Main-stage presentations on digital transformation, remote software careers, and entrepreneurship for Raipur youth.",
    image:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1400&auto=format&fit=crop",
    likes: 345,
    photographer: "Tech Committee",
  },
  {
    id: 11,
    title: "Student Hackathon & Builder Showcase",
    date: "February 11, 2026",
    category: "event",
    categoryLabel: "Event",
    location: "Dhaka Convention Auditorium",
    attendees: 160,
    description:
      "Student teams prototyping civic and education tools during our weekend innovation challenge.",
    image:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1400&auto=format&fit=crop",
    likes: 278,
    photographer: "Tech Committee",
  },
  {
    id: 12,
    title: "Winter Cultural Evening & Concert",
    date: "January 25, 2026",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipur Central Field, Lakshmipur",
    attendees: 950,
    description:
      "An open-air night of Bengali folk music, recitation, and live acoustic performances celebrating Raipur's cultural roots.",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1400&auto=format&fit=crop",
    likes: 467,
    photographer: "Cultural Wing",
  },
  {
    id: 13,
    title: "Classical & Folk Dance Recital",
    date: "January 25, 2026",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipur Central Field, Lakshmipur",
    attendees: 950,
    description:
      "Choreographed ensemble performance by youth artists during the annual cultural showcase.",
    image:
      "https://images.unsplash.com/photo-1535525153412-5a42439a210d?q=80&w=1400&auto=format&fit=crop",
    likes: 319,
    photographer: "Cultural Wing",
  },
  {
    id: 14,
    title: "Festive Evening & Member Portraits",
    date: "January 25, 2026",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipur Central Field, Lakshmipur",
    attendees: 340,
    description:
      "Warm candid portraits of friends and alumni celebrating backstage before the closing ceremony.",
    image:
      "https://images.unsplash.com/photo-1532635241-17e820acc59f?q=80&w=1400&auto=format&fit=crop",
    likes: 234,
    photographer: "Member Contributor",
  },
  {
    id: 15,
    title: "Inner Courtyard of Zamindar Bari",
    date: "February 08, 2026",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Dalal Bazar, Lakshmipur",
    attendees: 115,
    description:
      "Architectural detail captured during our club's documentation walk through Lakshmipur's historic heritage estate.",
    image: "https://ik.imagekit.io/4j8cdjgsk/dalal.jpg",
    likes: 221,
    photographer: "Heritage Documentation Team",
  },
  {
    id: 16,
    title: "Winter Warmth & Welfare Drive",
    date: "December 20, 2025",
    category: "event",
    categoryLabel: "Event",
    location: "Raipur Upazila, Lakshmipur",
    attendees: 260,
    description:
      "Volunteers distributing winter blankets and essential supplies to underserved families across rural unions.",
    image:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=1400&auto=format&fit=crop",
    likes: 412,
    photographer: "Welfare Committee",
  },
  {
    id: 17,
    title: "Traditional Pitha & Feast Table",
    date: "December 12, 2025",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipurian Club Hall, Dhaka",
    attendees: 310,
    description:
      "Seasonal culinary showcase featuring handmade Bengali winter dishes and regional delicacies.",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1400&auto=format&fit=crop",
    likes: 289,
    photographer: "Hospitality Team",
  },
  {
    id: 18,
    title: "Annual Athletics & Track Meet",
    date: "October 20, 2025",
    category: "sports",
    categoryLabel: "Sports",
    location: "Raipur Upazila Stadium, Lakshmipur",
    attendees: 620,
    description:
      "Relay sprints and friendly track competitions bringing together junior and senior club athletes.",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1400&auto=format&fit=crop",
    likes: 378,
    photographer: "Sports Desk",
  },
  {
    id: 19,
    title: "Raipurian Invitational Cricket Match",
    date: "October 21, 2025",
    category: "sports",
    categoryLabel: "Sports",
    location: "Raipur Upazila Stadium, Lakshmipur",
    attendees: 540,
    description:
      "Morning turf match between the Founding XI and Youth XI during the autumn sports festival.",
    image:
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?q=80&w=1400&auto=format&fit=crop",
    likes: 389,
    photographer: "Sports Desk",
  },
  {
    id: 20,
    title: "Morning Community Cycling Rally",
    date: "October 21, 2025",
    category: "sports",
    categoryLabel: "Sports",
    location: "Raipur–Lakshmipur Highway",
    attendees: 145,
    description:
      "Early-morning endurance ride promoting active living and road-safety awareness among members.",
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1400&auto=format&fit=crop",
    likes: 267,
    photographer: "Sports Desk",
  },
  {
    id: 21,
    title: "Quiet Riverbanks of Raipur",
    date: "September 18, 2025",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Meghna Riverfront, Raipur",
    attendees: 90,
    description:
      "Late-monsoon river excursion capturing calm open skies and working boats along the Meghna basin.",
    image: "https://ik.imagekit.io/4j8cdjgsk/altaf%20master.jpeg",
    likes: 254,
    photographer: "Raipur Chapter Archive",
  },
  {
    id: 22,
    title: "Green Canopy Nature Walk",
    date: "September 12, 2025",
    category: "picnic",
    categoryLabel: "Picnic",
    location: "Rural Raipur Groves, Lakshmipur",
    attendees: 130,
    description:
      "Guided early-morning walking trail beneath shaded village trees and rural orchards.",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1400&auto=format&fit=crop",
    likes: 198,
    photographer: "Nature Club",
  },
  {
    id: 23,
    title: "Year-End Evening & Sparkler Toast",
    date: "December 31, 2025",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipurian Club Terrace, Dhaka",
    attendees: 410,
    description:
      "Members welcoming 2026 together with evening lights, reflections, and fellowship.",
    image:
      "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?q=80&w=1400&auto=format&fit=crop",
    likes: 492,
    photographer: "Club Media Desk",
  },
  {
    id: 24,
    title: "Closing Gala Celebration",
    date: "December 31, 2025",
    category: "cultural",
    categoryLabel: "Cultural",
    location: "Raipurian Club Terrace, Dhaka",
    attendees: 410,
    description:
      "Finale moments from the annual year-end celebration closing out an unforgettable club year.",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1400&auto=format&fit=crop",
    likes: 438,
    photographer: "Club Media Desk",
  },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "event", label: "Events" },
  { id: "picnic", label: "Picnics" },
  { id: "cultural", label: "Cultural" },
  { id: "sports", label: "Sports" },
];

function PhotoLightbox({
  items,
  activeId,
  onSelectId,
  onClose,
  likedIds,
  onToggleLike,
}) {
  const [copied, setCopied] = useState(false);

  const currentIndex = items.findIndex((img) => img.id === activeId);
  const current = items[currentIndex] || items[0];

  const goPrev = useCallback(() => {
    if (!items.length) return;
    const prevIdx = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
    onSelectId(items[prevIdx].id);
  }, [currentIndex, items, onSelectId]);

  const goNext = useCallback(() => {
    if (!items.length) return;
    const nextIdx = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
    onSelectId(items[nextIdx].id);
  }, [currentIndex, items, onSelectId]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, goPrev, goNext]);

  useEffect(() => {
    setCopied(false);
  }, [activeId]);

  if (!current) return null;

  const isLiked = likedIds.has(current.id);
  const displayLikes = current.likes + (isLiked ? 1 : 0);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/gallery#moment-${current.id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      {/* Top Exhibition Bar */}
      <div
        className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-3 border-b border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span className="font-mono tabular-nums text-white">
            {String(currentIndex + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
          <span className="text-slate-600">·</span>
          <span className="uppercase tracking-[0.14em] text-emerald-300 font-semibold">
            {current.categoryLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLike(current.id)}
            aria-label={isLiked ? "Remove appreciation" : "Appreciate photo"}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isLiked
                ? "bg-emerald-600/20 border-emerald-500/40 text-emerald-300"
                : "bg-white/[0.06] border-white/10 text-slate-200 hover:bg-white/[0.12]"
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                isLiked ? "fill-emerald-400 text-emerald-400" : ""
              }`}
            />
            <span className="tabular-nums">{displayLikes}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Share</span>
              </>
            )}
          </button>

          <a
            href={current.image}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Original</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="w-8 h-8 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] text-white flex items-center justify-center transition-colors ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="absolute left-0 sm:left-2 z-10 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-white flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="max-h-full max-w-full px-12 sm:px-16 flex items-center justify-center">
          <SafeImage
            src={current.image}
            alt={current.title}
            variant="media"
            fallbackGradient="from-slate-800 to-slate-900"
            fallbackTitle={current.title}
            fallbackSubtitle={current.date}
            className="max-h-[62vh] max-w-full w-auto object-contain rounded-lg border border-white/10"
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="absolute right-0 sm:right-2 z-10 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-white/15 text-white flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption & Metadata Strip */}
      <div
        className="max-w-6xl w-full mx-auto pt-4 border-t border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
              {current.title}
            </h2>
            {current.description && (
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                {current.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              {current.date}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              {current.location}
            </span>
            {current.attendees && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                {current.attendees} attendees
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              {current.photographer}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("editorial"); // "editorial" | "compact"
  const [selectedId, setSelectedId] = useState(null);
  const [likedIds, setLikedIds] = useState(() => new Set());

  const categoryCounts = useMemo(() => {
    const counts = { all: GALLERY_ITEMS.length };
    for (const item of GALLERY_ITEMS) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      const matchesCat =
        activeFilter === "all" || item.category === activeFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeFilter, searchQuery]);

  const toggleLike = (id, e) => {
    if (e) e.stopPropagation();
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const showFeaturedLayout =
    viewMode === "editorial" &&
    activeFilter === "all" &&
    searchQuery.trim() === "" &&
    filteredItems.length >= 4;

  const featuredLead = showFeaturedLayout ? filteredItems[0] : null;
  const secondaryPair = showFeaturedLayout ? filteredItems.slice(1, 3) : [];
  const gridItems = showFeaturedLayout ? filteredItems.slice(3) : filteredItems;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Dark-to-Light Photographic Hero (matches /amenities & /beauty) */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1800&auto=format&fit=crop"
            alt="Raipurian Club annual community gathering"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/88 via-slate-950/60 to-slate-950/35 sm:via-slate-950/48 sm:to-slate-950/15" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/75 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Visual Archive
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Club Moments &amp; Gatherings
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              Photographs from annual community meets, Meghna riverfront excursions, cultural evenings, and member fellowships across Raipur and Dhaka.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: `${GALLERY_ITEMS.length}`, label: "Curated Photographs" },
              { value: "4", label: "Archive Collections" },
              { value: "2025–2026", label: "Chronicle Span" },
              { value: "Raipur & Dhaka", label: "Featured Venues" },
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

      {/* Curated Archive Toolbar */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter photographs by collection"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                const count = categoryCounts[filter.id] || 0;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-emerald-700 text-white"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200/80 dark:border-slate-800"
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive
                          ? "text-emerald-100"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & View Switcher */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 sm:w-64 lg:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, venue, or date..."
                  aria-label="Search gallery photographs"
                  className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div
                className="inline-flex items-center p-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0"
                role="group"
                aria-label="Gallery layout view"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("editorial")}
                  aria-pressed={viewMode === "editorial"}
                  aria-label="Editorial view"
                  title="Editorial Grid"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "editorial"
                      ? "bg-slate-900 dark:bg-slate-700 text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("compact")}
                  aria-pressed={viewMode === "compact"}
                  aria-label="Contact sheet view"
                  title="Contact Sheet"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "compact"
                      ? "bg-slate-900 dark:bg-slate-700 text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Gallery Exhibition Canvas */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 px-6 rounded-2xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800">
            <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto mb-4">
              <ImageIcon className="w-5 h-5 text-slate-400" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              No matching photographs
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Try a different venue, month, or reset the collection filter to view all {GALLERY_ITEMS.length} moments.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("all");
                setSearchQuery("");
              }}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors"
            >
              Reset Archive Filters
            </button>
          </div>
        ) : viewMode === "compact" ? (
          /* Contact Sheet Mode: crisp 4-column photo-first grid (24 / 4 = 6 even rows) */
          <div
            data-gallery-grid="compact"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5"
          >
            {filteredItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                data-gallery-item
                onClick={() => setSelectedId(item.id)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  variant="media"
                  loading={idx < 8 ? "eager" : "lazy"}
                  fallbackGradient="from-slate-800 to-slate-900"
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <p className="text-xs font-medium text-white line-clamp-1">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                    {item.date} · {item.location}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Editorial Exhibition View: Lead Story (1) + Duo Highlights (2) + Balanced 3-Column Plates (21) */
          <div data-gallery-grid="editorial" className="space-y-12">
            {/* Row 0: Featured Lead Story Plate */}
            {featuredLead && (
              <article
                data-gallery-item
                onClick={() => setSelectedId(featuredLead.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(featuredLead.id);
                  }
                }}
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
              >
                <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={featuredLead.image}
                    alt={featuredLead.title}
                    variant="media"
                    loading="eager"
                    fallbackGradient="from-slate-800 to-slate-900"
                    fallbackTitle={featuredLead.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-3">
                      Featured Moment · {featuredLead.date}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em] group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {featuredLead.title}
                    </h2>
                    <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                      {featuredLead.description}
                    </p>

                    <dl className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-slate-200/80 dark:border-slate-800 text-xs">
                      <div>
                        <dt className="text-slate-400 dark:text-slate-500 uppercase tracking-[0.08em] text-[10px] font-semibold">
                          Venue
                        </dt>
                        <dd className="text-slate-800 dark:text-slate-200 font-medium mt-0.5">
                          {featuredLead.location}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400 dark:text-slate-500 uppercase tracking-[0.08em] text-[10px] font-semibold">
                          Attendance
                        </dt>
                        <dd className="text-slate-800 dark:text-slate-200 font-medium mt-0.5 tabular-nums">
                          {featuredLead.attendees} members
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-200/80 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      Open Fullscreen
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleLike(featuredLead.id, e)}
                      aria-label={`Appreciate ${featuredLead.title}`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                        likedIds.has(featuredLead.id)
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          likedIds.has(featuredLead.id)
                            ? "fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400"
                            : ""
                        }`}
                      />
                      <span className="tabular-nums">
                        {featuredLead.likes +
                          (likedIds.has(featuredLead.id) ? 1 : 0)}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Row 1: Two Wide Raipur Highlight Plates */}
            {secondaryPair.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {secondaryPair.map((item) => {
                  const isLiked = likedIds.has(item.id);
                  return (
                    <article
                      key={item.id}
                      data-gallery-item
                      onClick={() => setSelectedId(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(item.id);
                        }
                      }}
                      className="group cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                        <SafeImage
                          src={item.image}
                          alt={item.title}
                          variant="media"
                          loading="eager"
                          fallbackGradient="from-slate-800 to-slate-900"
                          fallbackTitle={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      <div className="pt-3.5 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                            {item.categoryLabel} · {item.date}
                          </p>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight mt-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                            <span className="truncate">{item.location}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => toggleLike(item.id, e)}
                          aria-label={`Appreciate ${item.title}`}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border transition-colors shrink-0 mt-1 ${
                            isLiked
                              ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                          }`}
                        >
                          <Heart
                            className={`w-3 h-3 ${
                              isLiked
                                ? "fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400"
                                : ""
                            }`}
                          />
                          <span className="tabular-nums">
                            {item.likes + (isLiked ? 1 : 0)}
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Rows 2–8: Balanced 3-Column Uniform Exhibition Plates (21 = 7 exact rows) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {gridItems.map((item, idx) => {
                const isLiked = likedIds.has(item.id);
                return (
                  <article
                    key={item.id}
                    data-gallery-item
                    onClick={() => setSelectedId(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(item.id);
                      }
                    }}
                    className="group cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        variant="media"
                        loading={idx < 6 ? "eager" : "lazy"}
                        fallbackGradient="from-slate-800 to-slate-900"
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="pt-3 flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {item.categoryLabel}
                          </span>
                          {" · "}
                          {item.date}
                        </p>
                        <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white tracking-tight mt-1 line-clamp-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                          <span className="truncate">{item.location}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => toggleLike(item.id, e)}
                        aria-label={`Appreciate ${item.title}`}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border transition-colors shrink-0 mt-0.5 ${
                          isLiked
                            ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                        }`}
                      >
                        <Heart
                          className={`w-3 h-3 ${
                            isLiked
                              ? "fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400"
                              : ""
                          }`}
                        />
                        <span className="tabular-nums">
                          {item.likes + (isLiked ? 1 : 0)}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Architectural Archive Submission CTA */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 px-6 py-10 sm:px-12 sm:py-11">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-3">
                  <Camera className="w-3.5 h-3.5" />
                  Member Contributions
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
                  Have photographs from a club gathering?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
                  Help preserve Raipurian Club’s shared history. Share high-resolution moments from regional excursions, reunions, and community drives with our media desk.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/interest"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  Submit Photos
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 text-sm font-medium transition-colors"
                >
                  Upcoming Events
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedId !== null && (
        <PhotoLightbox
          items={filteredItems}
          activeId={selectedId}
          onSelectId={setSelectedId}
          onClose={() => setSelectedId(null)}
          likedIds={likedIds}
          onToggleLike={toggleLike}
        />
      )}
    </div>
  );
}
