"use client";
import React from "react";
import {
  BookUser,
  Building2,
  Calendar,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  HandHeart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { LiaLinkedin } from "react-icons/lia";
import { FaFacebookF } from "react-icons/fa";
import SafeImage from "@/components/SafeImage";

const isValidEmail = (email) =>
  typeof email === "string" && email.includes("@") && !email.includes("[EMAIL_ADDRESS]");

const DreamerCard = ({ member, expanded, onToggle }) => {
  const hasEmail = isValidEmail(member.email);
  const telHref = member.phone ? `tel:${member.phone.replace(/\s+/g, "")}` : null;

  return (
    <article className="w-full max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-amber-300/80 dark:border-amber-500/35 ring-1 ring-amber-400/15 dark:ring-amber-400/10 shadow-md shadow-amber-950/5 dark:shadow-black/35 overflow-hidden transition-shadow duration-200 hover:shadow-lg">
      {/* Responsive Grid:
          - Mobile: Portrait (1) -> Bio/Details (2) -> Direct Contact + Actions (3)
          - Desktop (md+): Left Col [Portrait Row 1, Direct Contact Row 2] | Right Col [Bio/Details spanning Rows 1-2] */}
      <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[288px_1fr] lg:grid-cols-[312px_1fr] gap-5 md:gap-x-7 md:gap-y-4">
        {/* 1. Left Top: Framed Portrait */}
        <div className="order-1 md:col-start-1 md:row-start-1 relative w-full aspect-[4/4.2] md:aspect-auto md:h-[312px] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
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
          <div className="hidden dark:block absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* 2. Right Column: Badge, Identity, How It Started & Institutional Foundation */}
        <div className="order-2 md:col-start-2 md:row-start-1 md:row-span-2 min-w-0 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Top Badge & ID */}
            <div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                  <HandHeart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  Club Dreamer · Conceived Raipurian Club
                </span>
                {member.memberId && (
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                    {member.memberId}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-3 leading-tight">
                {member.name}
              </h3>
              <p className="text-sm sm:text-[15px] font-medium text-amber-700 dark:text-amber-400 mt-0.5">
                {member.role || "Chief Convener & Visionary Architect"}
              </p>

              {/* Calm Metadata Row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 text-xs text-slate-500 dark:text-slate-400">
                {member.profession && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{member.profession}</span>
                  </span>
                )}
                {member.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>{member.location}</span>
                  </span>
                )}
                {member.joinedDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Active since {member.joinedDate}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Origin Story Box */}
            <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40">
              <div className="flex items-center gap-2 mb-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-900 dark:text-amber-300">
                  How It Started
                </h4>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {member.howStarted || member.bio}
              </p>
            </div>
          </div>

          {/* Institutional Foundation Box — aligns flush with left Direct Contact box bottom */}
          {member.builderNote && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60">
              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-1">
                  Institutional Foundation
                </p>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {member.builderNote}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3. Left Bottom (Mobile Bottom): Direct Contact Card + Social Icons & Milestones Toggle */}
        <div className="order-3 md:col-start-1 md:row-start-2 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/75 dark:border-amber-800/45 p-4 flex flex-col justify-between gap-3.5">
          {/* Contact Info */}
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-900/80 dark:text-amber-300/90 mb-2.5">
              <BookUser className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>Direct Contact</span>
            </div>

            <div className="space-y-2 text-[13px]">
              {member.phone && (
                <a
                  href={telHref}
                  className="flex items-center gap-2.5 font-medium text-slate-800 dark:text-slate-100 hover:text-amber-800 dark:hover:text-amber-300 transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>{member.phone}</span>
                </a>
              )}
              {member.location && (
                <div className="flex items-center gap-2.5 font-medium text-slate-700 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span>{member.location}</span>
                </div>
              )}
              {hasEmail && (
                <a
                  href={`mailto:${member.email}`}
                  className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300 hover:text-amber-800 dark:hover:text-amber-300 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </a>
              )}
            </div>
          </div>

          {/* Subtle Divider + Action Row */}
          <div className="pt-3 border-t border-amber-200/70 dark:border-amber-800/45 flex items-center justify-between gap-2">
            {/* Social Media Square Buttons */}
            <div className="flex items-center gap-1.5">
              {member.social?.linkedin && (
                <a
                  href={member.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-800 dark:hover:border-amber-500/60 dark:hover:text-amber-300 transition-colors shrink-0"
                >
                  <LiaLinkedin className="w-4 h-4" />
                </a>
              )}
              {member.social?.facebook && (
                <a
                  href={member.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-800 dark:hover:border-amber-500/60 dark:hover:text-amber-300 transition-colors shrink-0"
                >
                  <FaFacebookF className="w-3.5 h-3.5" />
                </a>
              )}
              {member.social?.website && (
                <a
                  href={member.social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Website"
                  className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-800 dark:hover:border-amber-500/60 dark:hover:text-amber-300 transition-colors shrink-0"
                >
                  <Globe className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {/* Warm Amber Toggle Button */}
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{expanded ? "Hide milestones" : "Contact & milestones"}</span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Expandable About & Milestones Panel */}
      {expanded && (
        <div className="px-5 sm:px-7 pb-6 pt-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 animate-fade-down">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* About / Bio */}
            {member.bio && (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                  Leadership Profile
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {member.bio}
                </p>
              </div>
            )}

            {/* Key Details & Milestones */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                Milestones & Credentials
              </p>
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {member.memberId && (
                  <div className="flex items-center gap-2 tabular-nums">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Member ID: {member.memberId}</span>
                  </div>
                )}
                {member.joinedDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Initiated Raipurian Club in {member.joinedDate}</span>
                  </div>
                )}
                {hasEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <a href={`mailto:${member.email}`} className="hover:underline truncate">
                      {member.email}
                    </a>
                  </div>
                )}
              </div>

              {member.contributions?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {member.contributions.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default DreamerCard;
