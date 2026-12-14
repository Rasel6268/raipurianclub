// components/Hero2.jsx
"use client";

import Link from "next/link";
import { ArrowRight, Building2, Calendar, Compass, Users } from "lucide-react";
import SafeImage from "@/components/SafeImage";

const PILLARS = [
  {
    icon: Users,
    title: "Member Fellowship",
    detail: "Founding, life & family network",
  },
  {
    icon: Building2,
    title: "Clubhouse & Amenities",
    detail: "Residences, aquatics & dining",
  },
  {
    icon: Calendar,
    title: "Gatherings & Events",
    detail: "Annual meets & cultural evenings",
  },
  {
    icon: Compass,
    title: "Raipur Heritage",
    detail: "Welfare, education & progress",
  },
];

const Hero2 = () => {
  return (
    <section className="relative min-h-[82vh] sm:min-h-[86vh] flex items-end sm:items-center overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
      {/* Vivid Background Photography with Dark-to-Light Directional Scrim */}
      <div className="absolute inset-0 z-0">
        <SafeImage
          src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1800&auto=format&fit=crop"
          alt="Raipurian Club evening community gathering"
          variant="hero"
          loading="eager"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35 sm:via-slate-950/50 sm:to-slate-950/12" />
        <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-slate-950/85 via-slate-950/35 to-transparent" />
      </div>

      {/* Main Editorial Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-32 pb-14 sm:pt-36 sm:pb-16">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            Raipur, Lakshmipur · Est. 2026
          </p>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-white mb-5 leading-[1.08] tracking-[-0.03em] drop-shadow-xs">
            Where <span className="text-emerald-300">Raipur</span> Meets Progress
          </h1>

          <p className="text-base sm:text-lg text-slate-100/90 max-w-xl mb-8 leading-relaxed">
            A private community club for Raipur’s citizens—bringing together lifelong fellowship, modern clubhouse amenities, cultural gatherings, and collective social progress.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <Link
              href="/register"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-sm sm:text-[15px] transition-colors flex items-center justify-center gap-2 group"
            >
              <span>Become a Member</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/members"
              className="px-6 py-3 bg-slate-950/50 hover:bg-slate-950/75 border border-white/25 text-white rounded-lg font-medium text-sm sm:text-[15px] backdrop-blur-[2px] transition-colors flex items-center justify-center"
            >
              Meet the Members
            </Link>
          </div>
        </div>

        {/* Architectural Pillar Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x divide-white/20 mt-14 sm:mt-16 pt-7 border-t border-white/20">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={idx === 0 ? "lg:pr-6" : "lg:px-6"}
              >
                <div className="flex items-center gap-2 text-white font-medium text-sm">
                  <Icon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>{pillar.title}</span>
                </div>
                <p className="text-xs text-slate-200/85 mt-1 leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Hero2;
