// components/LifetimeMembership.jsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Crown,
  Star,
  Users,
  Gift,
  Medal,
  Infinity,
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import ScrollSlideIn from "@/components/ScrollSlideIn";

const MEMBERSHIP_CATEGORIES = [
  {
    id: "patron",
    name: "Patron Member",
    icon: Crown,
    fee: "৳10,00,000",
    summary: "Senior benefactor tier with highest priority and honour board recognition.",
    features: {
      age: "60+ years",
      education: "Post Graduation",
      location: "Raipurian",
      profession: "Professional",
      politics: "Not actively involved",
      voting: "Yes",
      servicePriority: "Priority 1",
      generalDiscount: "50%",
      foodDiscount: "25%",
      beverageDiscount: "Not applicable",
      maxGuests: "Unlimited",
      inheritance: "Yes",
      transferability: "Yes",
      honourBoard: "Separate Honour Board",
      execCommittee: "Meetings only",
      monthlySubscription: "Not applicable",
    },
  },
  {
    id: "donor",
    name: "Donor Member",
    icon: Gift,
    fee: "৳6,00,000",
    summary: "Dedicated contributor tier supporting club infrastructure and community funds.",
    features: {
      age: "45+ years",
      education: "Graduate",
      location: "Raipurian",
      profession: "Professional/Established",
      politics: "Not actively involved",
      voting: "Yes",
      servicePriority: "Priority 1",
      generalDiscount: "45%",
      foodDiscount: "20%",
      beverageDiscount: "Not applicable",
      maxGuests: "Unlimited",
      inheritance: "Yes",
      transferability: "No",
      honourBoard: "Separate Honour Board",
      execCommittee: "Meetings only",
      monthlySubscription: "Not applicable",
    },
  },
  {
    id: "life",
    name: "Life Member",
    icon: Infinity,
    popular: true,
    fee: "৳4,00,000",
    summary: "Permanent club standing with voting rights, committee eligibility, and family inheritance.",
    features: {
      age: "18+ years",
      education: "Graduate",
      location: "Raipurian",
      profession: "Professional/Established",
      politics: "Not actively in Raipur",
      voting: "Yes",
      servicePriority: "Priority 2",
      generalDiscount: "35%",
      foodDiscount: "20%",
      beverageDiscount: "Not applicable",
      maxGuests: "Up to 6",
      inheritance: "Yes",
      transferability: "Yes",
      honourBoard: "Not applicable",
      execCommittee: "Eligible for Committee",
      monthlySubscription: "Applicable first year",
    },
  },
  {
    id: "founder",
    name: "Founder Member",
    icon: Star,
    fee: "৳2,00,000",
    summary: "Charter cohort establishing Raipurian Club with priority privileges and honour board listing.",
    features: {
      age: "18+ years",
      education: "Graduate",
      location: "Raipurian",
      profession: "Professionally established",
      politics: "Not actively in Raipur",
      voting: "Yes",
      servicePriority: "Priority 1",
      generalDiscount: "40%",
      foodDiscount: "20%",
      beverageDiscount: "Not applicable",
      maxGuests: "Unlimited",
      inheritance: "Yes",
      transferability: "Yes",
      honourBoard: "Separate Honour Board",
      execCommittee: "Eligible for Committee",
      monthlySubscription: "Applicable first year",
    },
  },
  {
    id: "general",
    name: "General Member",
    icon: Users,
    fee: "৳2,00,000",
    summary: "Full club access for established Raipurians with dining discounts and family inheritance.",
    features: {
      age: "18+ years",
      education: "HSC",
      location: "Raipurian",
      profession: "Well-established",
      politics: "Any ideology accepted",
      voting: "No",
      servicePriority: "Priority 3",
      generalDiscount: "25%",
      foodDiscount: "20%",
      beverageDiscount: "Not applicable",
      maxGuests: "Up to 4",
      inheritance: "Yes",
      transferability: "Yes",
      honourBoard: "Not applicable",
      execCommittee: "Not applicable",
      monthlySubscription: "Applicable",
    },
  },
  {
    id: "associate",
    name: "Associate Member",
    icon: Users,
    fee: "৳50,000",
    summary: "Accessible entry tier granting clubhouse fellowship, guest access, and community participation.",
    features: {
      age: "18+ years",
      education: "HSC",
      location: "Not specified",
      profession: "Not specified",
      politics: "Not specified",
      voting: "No",
      servicePriority: "Priority 4",
      generalDiscount: "Not applicable",
      foodDiscount: "Not applicable",
      beverageDiscount: "Not applicable",
      maxGuests: "Up to 4",
      inheritance: "No",
      transferability: "No",
      honourBoard: "Not applicable",
      execCommittee: "Not applicable",
      monthlySubscription: "Applicable",
    },
  },
  {
    id: "honorary",
    name: "Honorary Member",
    icon: Medal,
    fee: "No Fee",
    summary: "By special appointment for distinguished figures contributing to society and Raipur.",
    features: {
      age: "35+ years",
      education: "Post Graduation",
      location: "Not specified",
      profession: "Special Appointments",
      politics: "Not specified",
      voting: "No",
      servicePriority: "Priority 1",
      generalDiscount: "Not applicable",
      foodDiscount: "10%",
      beverageDiscount: "Not applicable",
      maxGuests: "Unlimited",
      inheritance: "No",
      transferability: "No",
      honourBoard: "Not applicable",
      execCommittee: "Not applicable",
      monthlySubscription: "Not applicable",
    },
  },
];

const FEATURE_CATEGORIES = [
  {
    category: "Eligibility & Status",
    features: ["age", "education", "location", "profession", "politics"],
  },
  {
    category: "Privileges & Discounts",
    features: [
      "voting",
      "servicePriority",
      "generalDiscount",
      "foodDiscount",
      "maxGuests",
    ],
  },
  {
    category: "Asset Rights & Governance",
    features: [
      "inheritance",
      "transferability",
      "honourBoard",
      "execCommittee",
      "monthlySubscription",
    ],
  },
];

const FEATURE_LABELS = {
  age: "Minimum Age",
  education: "Education Requirement",
  location: "Locality Eligibility",
  profession: "Professional Standing",
  politics: "Political Involvement",
  voting: "Voting Rights",
  servicePriority: "Club Service Priority",
  generalDiscount: "Service Discounts",
  foodDiscount: "Dining Discount",
  beverageDiscount: "Beverage Discount",
  maxGuests: "Guest Allowance",
  inheritance: "Family Inheritance",
  transferability: "Transferable Rights",
  honourBoard: "Honour Board Listing",
  execCommittee: "Executive Committee Eligibility",
  monthlySubscription: "Monthly Subscription",
};

const MembershipCompare = () => {
  const [selectedTier, setSelectedTier] = useState("life");
  const [viewMode, setViewMode] = useState("cards"); // "cards" | "table"
  const [pillScroll, setPillScroll] = useState({ left: false, right: true });
  const pillsContainerRef = useRef(null);
  const pillRefs = useRef({});

  const updatePillScrollState = () => {
    const container = pillsContainerRef.current;
    if (!container) return;
    setPillScroll({
      left: container.scrollLeft > 8,
      right:
        container.scrollLeft + container.clientWidth <
        container.scrollWidth - 8,
    });
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tierParam = params.get("tier");
    const validIds = MEMBERSHIP_CATEGORIES.map((c) => c.id);
    if (tierParam && validIds.includes(tierParam)) {
      setSelectedTier(tierParam);
    }
  }, []);

  useEffect(() => {
    const container = pillsContainerRef.current;
    const activePill = pillRefs.current[selectedTier];
    if (container && activePill) {
      const targetLeft =
        activePill.offsetLeft -
        container.clientWidth / 2 +
        activePill.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
    const timer = setTimeout(updatePillScrollState, 350);
    updatePillScrollState();
    window.addEventListener("resize", updatePillScrollState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePillScrollState);
    };
  }, [selectedTier]);

  const nudgePills = (direction) => {
    const container = pillsContainerRef.current;
    if (!container) return;
    container.scrollBy({ left: direction * 200, behavior: "smooth" });
  };

  const currentCategory =
    MEMBERSHIP_CATEGORIES.find((c) => c.id === selectedTier) ||
    MEMBERSHIP_CATEGORIES[0];
  const CurrentIcon = currentCategory.icon;

  const getValueTone = (value) => {
    if (
      value === "Yes" ||
      value === "Unlimited" ||
      (typeof value === "string" && value.includes("Eligible"))
    ) {
      return "text-emerald-700 dark:text-emerald-400 font-semibold";
    }
    if (
      value === "No" ||
      value === "Not applicable" ||
      value === "Not specified"
    ) {
      return "text-slate-400 dark:text-slate-500 font-normal";
    }
    return "text-slate-900 dark:text-slate-100 font-medium";
  };

  return (
    <section
      id="membership-compare"
      className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-16 sm:py-20 scroll-mt-20 overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header + Mode Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <ScrollSlideIn direction="left" distance={48} className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
              Membership Structure
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
              Compare Club Membership Tiers
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Review eligibility criteria, fee schedules, and governance rights across all seven official tiers.
            </p>
          </ScrollSlideIn>

          <ScrollSlideIn
            direction="right"
            distance={48}
            delay={0.08}
            className="self-start md:self-auto shrink-0"
          >
            <div
              role="tablist"
              aria-label="Membership view mode"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "cards"}
                onClick={() => setViewMode("cards")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Plan Card View
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "table"}
                onClick={() => setViewMode("table")}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Full Comparison Matrix
              </button>
            </div>
          </ScrollSlideIn>
        </div>

        {/* Unified Tier Selector Strip (shown in Card View) */}
        {viewMode === "cards" && (
          <div className="relative mb-7">
            <div
              ref={pillsContainerRef}
              onScroll={updatePillScrollState}
              className="flex items-center gap-2 overflow-x-auto pb-2 pt-0.5 no-scrollbar scroll-smooth"
            >
              {MEMBERSHIP_CATEGORIES.map((member) => {
                const Icon = member.icon;
                const isSelected = selectedTier === member.id;
                return (
                  <button
                    key={member.id}
                    ref={(el) => {
                      pillRefs.current[member.id] = el;
                    }}
                    type="button"
                    onClick={() => setSelectedTier(member.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl shrink-0 transition-colors border cursor-pointer ${
                      isSelected
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-slate-50/70 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected
                          ? "text-emerald-200"
                          : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    />
                    <div className="text-left">
                      <p className="text-xs font-semibold leading-tight whitespace-nowrap">
                        {member.name}
                      </p>
                      <p
                        className={`text-[11px] tabular-nums whitespace-nowrap mt-0.5 ${
                          isSelected
                            ? "text-emerald-100"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {member.fee}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {pillScroll.left && (
              <button
                type="button"
                aria-label="Scroll tiers left"
                onClick={() => nudgePills(-1)}
                className="lg:hidden absolute left-1 top-1/2 -translate-y-1/2 -mt-1 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            {pillScroll.right && (
              <button
                type="button"
                aria-label="Scroll tiers right"
                onClick={() => nudgePills(1)}
                className="lg:hidden absolute right-1 top-1/2 -translate-y-1/2 -mt-1 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* CARD VIEW */}
        {viewMode === "cards" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Selected Tier Details */}
            <ScrollSlideIn
              direction="left"
              className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <CurrentIcon className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                        {currentCategory.name}
                      </h3>
                      {currentCategory.popular && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          Most Selected
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                      Contribution Fee: {currentCategory.fee}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-lg">
                      {currentCategory.summary}
                    </p>
                  </div>
                </div>

                <Link
                  href={
                    currentCategory.id === "honorary"
                      ? "/interest"
                      : `/register?tier=${currentCategory.id}`
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-sm transition-colors shrink-0"
                >
                  <span>
                    {currentCategory.id === "honorary"
                      ? "Submit Nomination"
                      : "Apply for Tier"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Crisp Hairline Specification Matrix */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 mt-4">
                {Object.entries(currentCategory.features).map(([key, val]) => (
                  <div
                    key={key}
                    className="py-3 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4"
                  >
                    <dt className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400">
                      {FEATURE_LABELS[key] || key}
                    </dt>
                    <dd
                      className={`text-xs sm:text-[13px] text-right tabular-nums ${getValueTone(
                        val
                      )}`}
                    >
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            </ScrollSlideIn>

            {/* Right Architectural Sidebar */}
            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-4 space-y-5"
            >
              <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 p-6 sm:p-7 text-white">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-300 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Member Privileges
                </div>
                <h4 className="text-lg font-semibold tracking-tight mb-2">
                  Enduring Club Standing
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">
                  Every membership tier opens access to Raipurian Club’s clubhouse facilities, dining lounge, community forums, and member directory.
                </p>
                <ul className="space-y-2.5 pt-4 border-t border-white/10 text-xs text-slate-200">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Exclusive clubhouse lounge &amp; residential amenities</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Voting &amp; committee rights on senior tiers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Guest dining privileges &amp; family inheritance options</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5">
                  Need Guidance?
                </p>
                <h5 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                  Review Charter &amp; Eligibility
                </h5>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                  Read full membership terms or submit an inquiry to connect with the Membership Secretary.
                </p>
                <div className="flex flex-col gap-2.5">
                  <Link
                    href="/terms"
                    className="inline-flex items-center justify-center w-full py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-medium text-xs sm:text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    View Full Policy
                  </Link>
                  <Link
                    href="/interest"
                    className="inline-flex items-center justify-center w-full py-2.5 rounded-lg text-emerald-700 dark:text-emerald-400 font-medium text-xs sm:text-sm hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                  >
                    Contact Membership Desk
                  </Link>
                </div>
              </div>
            </ScrollSlideIn>
          </div>
        ) : (
          /* FULL COMPARISON MATRIX VIEW */
          <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 dark:bg-slate-800 text-white">
                    <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.08em] sticky left-0 bg-slate-900 dark:bg-slate-800 min-w-[180px] border-r border-white/10">
                      Features &amp; Benefits
                    </th>
                    {MEMBERSHIP_CATEGORIES.map((member) => (
                      <th
                        key={member.id}
                        className="px-3 py-4 text-center text-xs font-semibold min-w-[110px]"
                      >
                        <p className="text-[11px] text-emerald-300 font-medium tabular-nums">
                          {member.fee}
                        </p>
                        <p className="mt-0.5 text-white">
                          {member.name.split(" ")[0]}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {FEATURE_CATEGORIES.map((category) => (
                    <React.Fragment key={category.category}>
                      <tr className="bg-slate-50 dark:bg-slate-950/60">
                        <td
                          colSpan={MEMBERSHIP_CATEGORIES.length + 1}
                          className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400"
                        >
                          {category.category}
                        </td>
                      </tr>
                      {category.features.map((featureKey) => (
                        <tr
                          key={featureKey}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-4 py-3 text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-300 sticky left-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800">
                            {FEATURE_LABELS[featureKey] || featureKey}
                          </td>
                          {MEMBERSHIP_CATEGORIES.map((member) => {
                            const value = member.features[featureKey] || "—";
                            return (
                              <td
                                key={`${member.id}-${featureKey}`}
                                className="px-3 py-3 text-center text-xs tabular-nums"
                              >
                                <span className={getValueTone(value)}>
                                  {value}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default MembershipCompare;
