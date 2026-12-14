import { Users } from "lucide-react";
import React from "react";
import { CLUB_STATS } from "@/data/clubStats";

const HeroProp = ({ title, heading1, heading2, content, Icon = Users }) => {
  const stats = [
    { value: CLUB_STATS.members.display, label: CLUB_STATS.members.shortLabel },
    { value: CLUB_STATS.moments.display, label: CLUB_STATS.moments.shortLabel },
    { value: CLUB_STATS.projects.display, label: CLUB_STATS.projects.shortLabel },
    { value: CLUB_STATS.tiers.display, label: CLUB_STATS.tiers.shortLabel },
  ];

  return (
    <section className="relative overflow-hidden w-full mb-10 bg-slate-800 border-b border-slate-800/80">
      {/* Background Photo with Deep Editorial Scrim */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop"
          alt="Community gathering"
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#071612]/40 via-slate-950/45 to-slate-950/45 z-10" />
      </div>

      {/* Hero Content */}
      <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16">
        <div className="text-center max-w-3xl mx-auto">
          {/* Editorial Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.07] border border-white/12 mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200">
              {title}
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white mb-4 leading-[1.12] tracking-[-0.025em]">
            {heading1}{" "}
            <span className="text-emerald-300">{heading2}</span>
          </h1>

          <p className="text-sm sm:text-base md:text-[17px] text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {content}
          </p>

          {/* Architectural Hairline Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 sm:divide-x divide-white/10 max-w-2xl mx-auto mt-9 pt-6 border-t border-white/10">
            {stats.map((stat, idx) => (
              <div key={idx} className="px-3 text-center">
                <div className="text-xl sm:text-2xl font-semibold text-white tracking-tight tabular-nums leading-tight">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroProp;
