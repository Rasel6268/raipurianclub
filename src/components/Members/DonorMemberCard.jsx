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

const isValidEmail = (email) =>
  typeof email === "string" && email.includes("@") && !email.includes("[EMAIL_ADDRESS]");

const DonorMemberCard = ({ member, expanded, onToggle }) => {
  const roleLine = [member.profession, member.company].filter(Boolean).join(" · ");
  const hasEmail = isValidEmail(member.email);

  return (
    <article className="h-full flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/85 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 overflow-hidden">
      {/* Inset Square Portrait Frame — preserves natural portrait framing without cropping chin/head */}
      <div className="p-4 pb-0">
        <div className="relative aspect-square w-full rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200/70 dark:border-slate-700/80">
          <SafeImage
            src={member.image}
            alt={member.name}
            variant="member"
            accent="amber"
            fallbackTitle={member.name}
            loading="eager"
            className="w-full h-full object-cover object-center"
            fallbackClassName="absolute inset-0"
          />
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 pt-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Donor Badge & ID */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500 shrink-0" />
              Donor Member
            </span>
            {member.memberId && (
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                {member.memberId}
              </span>
            )}
          </div>

          {/* Name & Profession */}
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight mt-2.5 leading-snug">
            {member.name}
          </h3>
          {roleLine && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
              {roleLine}
            </p>
          )}
        </div>

        {/* Footer Metadata & Expand */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5 min-w-0">
            {member.social?.linkedin && (
              <a
                href={member.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} LinkedIn`}
                className="text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors shrink-0"
              >
                <LiaLinkedin className="w-4 h-4" />
              </a>
            )}
            {hasEmail && (
              <a
                href={`mailto:${member.email}`}
                aria-label={`Email ${member.name}`}
                className="text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors shrink-0"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            )}
            {member.location && (
              <span className="inline-flex items-center gap-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="truncate">{member.location}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggle}
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors shrink-0 cursor-pointer"
          >
            <span>{expanded ? "Less" : "Details"}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Details */}
      {expanded && (
        <div className="px-5 pb-5 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3 text-xs animate-fade-down">
          {member.bio && (
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {member.bio}
            </p>
          )}

          <div className="space-y-1.5 text-slate-500 dark:text-slate-400">
            {member.donorLevel && (
              <p className="font-medium text-amber-700 dark:text-amber-300">
                {member.donorLevel}
              </p>
            )}
            {member.phone && (
              <div className="flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{member.phone}</span>
              </div>
            )}
            {member.joinedDate && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Member since {member.joinedDate}</span>
              </div>
            )}
            {member.social?.website && (
              <a
                href={member.social.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Website</span>
              </a>
            )}
          </div>

          {member.contributions?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {member.contributions.map((item, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          {member.achievements?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {member.achievements.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 font-medium"
                >
                  <Trophy className="w-3 h-3 shrink-0" />
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default DonorMemberCard;
