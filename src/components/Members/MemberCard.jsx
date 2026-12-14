import {
  Building2,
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

const isDisplayableValue = (val) =>
  typeof val === "string" &&
  val.trim() !== "" &&
  !val.includes("[EMAIL_ADDRESS]") &&
  val !== "XXXXXXX";

const MemberCard = ({ member, isManaging, expanded, onToggle }) => {
  const showEmail = isDisplayableValue(member.email);
  const showCompany = isDisplayableValue(member.company);

  return (
    <article
      className={`relative h-full flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-xs hover:shadow-md transition-all duration-200 overflow-hidden border ${
        isManaging
          ? "border-amber-300/75 dark:border-amber-600/40 hover:border-amber-400/90 dark:hover:border-amber-500/60"
          : "border-slate-200/85 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      {/* Main horizontal row: LEFT image | RIGHT info */}
      <div className="flex flex-row items-stretch flex-1">
        {/* LEFT: Member Portrait */}
        <div className="relative shrink-0 w-28 sm:w-36 min-h-[186px] bg-slate-100 dark:bg-slate-800 overflow-hidden border-r border-slate-100 dark:border-slate-800">
          <SafeImage
            src={member.image}
            alt={member.name}
            variant="member"
            accent={isManaging ? "amber" : "emerald"}
            fallbackTitle={member.name}
            className="absolute inset-0 w-full h-full object-cover object-top"
            fallbackClassName="absolute inset-0"
          />
        </div>

        {/* RIGHT: Member Information */}
        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2">
                {member.name}
              </h3>
              {isManaging && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60 text-[11px] font-medium rounded-full shrink-0">
                  <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                  Managing
                </span>
              )}
            </div>

            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 truncate">
              {member.position || member.memberType}
            </p>

            {member.memberId && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 mb-3 tabular-nums">
                {member.memberId}
              </p>
            )}

            {/* Contact info */}
            <div className="space-y-1.5">
              {showEmail && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate">{member.email}</span>
                </div>
              )}
              {member.phone && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate">{member.phone}</span>
                </div>
              )}
              {member.location && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate">{member.location}</span>
                </div>
              )}
              {showCompany && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span className="truncate">{member.company}</span>
                </div>
              )}
            </div>
          </div>

          {/* Expand/Collapse Button */}
          <button
            type="button"
            onClick={onToggle}
            className="mt-3.5 self-start inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors cursor-pointer"
          >
            <span>{expanded ? "Show less" : "View details"}</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3 animate-fade-down">
          {member.bio && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {member.bio}
            </p>
          )}

          {member.joinedDate && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Member since {member.joinedDate}</span>
            </div>
          )}

          {member.interests?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em] mb-1.5">
                Interests
              </p>
              <div className="flex flex-wrap gap-1.5">
                {member.interests.map((interest, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 text-xs rounded-md font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {member.contributions?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em] mb-1.5">
                Contributions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {member.contributions.map((contribution, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50 text-xs rounded-md font-medium"
                  >
                    {contribution}
                  </span>
                ))}
              </div>
            </div>
          )}

          {member.achievements?.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.12em] mb-1.5">
                Achievements
              </p>
              <div className="flex flex-wrap gap-1.5">
                {member.achievements.map((achievement, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 text-xs rounded-md font-medium"
                  >
                    <Trophy className="w-3 h-3 shrink-0" />
                    {achievement}
                  </span>
                ))}
              </div>
            </div>
          )}

          {member.social && Object.keys(member.social).length > 0 && (
            <div className="flex gap-3 pt-1">
              {member.social.linkedin && (
                <a
                  href={member.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <LiaLinkedin className="w-4 h-4" />
                </a>
              )}
              {member.social.twitter && (
                <a
                  href={member.social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X / Twitter"
                  className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              )}
              {member.social.website && (
                <a
                  href={member.social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Website"
                  className="text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default MemberCard;
