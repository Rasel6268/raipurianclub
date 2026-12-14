"use client";
import React from "react";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
  Trophy,
} from "lucide-react";
import { LiaLinkedin } from "react-icons/lia";
import SafeImage from "@/components/SafeImage";

const PatronSpotlightCard = ({ member, expanded, onToggle }) => {
  const designation = [member.title, member.profession].filter(Boolean).join(" · ");

  return (
    <article className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-amber-300/80 dark:border-amber-500/35 ring-1 ring-amber-400/15 dark:ring-amber-400/10 shadow-md shadow-amber-950/5 dark:shadow-black/35 overflow-hidden transition-shadow duration-200 hover:shadow-lg">
      <div className="p-5 sm:p-7 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-7">
        {/* Left Portrait */}
        <div className="relative w-full sm:w-44 md:w-48 h-64 sm:h-44 md:h-48 rounded-xl overflow-hidden shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/80">
          <SafeImage
            src={member.image}
            alt={member.name}
            variant="member"
            accent="amber"
            fallbackTitle={member.name}
            loading="eager"
            className="w-full h-full object-cover object-top"
            fallbackClassName="absolute inset-0"
          />
        </div>

        {/* Right Details */}
        <div className="flex-1 min-w-0 w-full text-left flex flex-col justify-between">
          <div>
            {/* Patron Badge */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />
                Patron Member
              </span>
              {member.memberId && (
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                  {member.memberId}
                </span>
              )}
            </div>

            {/* Name & Designation */}
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-3 leading-snug">
              {member.name}
            </h3>
            {designation && (
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                {designation}
              </p>
            )}

            {/* Bio / Message */}
            {member.bio && (
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                {member.bio}
              </p>
            )}
          </div>

          {/* Metadata & Expand Row */}
          <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              {member.social?.linkedin && (
                <a
                  href={member.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} LinkedIn`}
                  className="text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <LiaLinkedin className="w-4 h-4" />
                </a>
              )}
              {member.email && (
                <a
                  href={`mailto:${member.email}`}
                  aria-label={`Email ${member.name}`}
                  className="text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                </a>
              )}
              {member.social?.website && (
                <a
                  href={member.social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} Website`}
                  className="text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                </a>
              )}
              {member.location && (
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span>{member.location}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggle}
              className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-200 transition-colors cursor-pointer"
            >
              <span>{expanded ? "Show less" : "View details"}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Full Details */}
      {expanded && (
        <div className="px-5 sm:px-7 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-4 animate-fade-down">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            {member.email && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {member.email}
              </span>
            )}
            {member.phone && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {member.phone}
              </span>
            )}
            {member.joinedDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                Member since {member.joinedDate}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {member.contributions?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-2">
                  Contributions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {member.contributions.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {member.achievements?.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-2">
                  Recognitions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {member.achievements.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
                    >
                      <Trophy className="w-3 h-3 text-amber-500 shrink-0" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
};

export default PatronSpotlightCard;
