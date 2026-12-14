// app/(member)/membership/page.jsx
"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Crown,
  Star,
  Check,
  Minus,
  ArrowRight,
  Users,
  Gift,
  Infinity,
  Medal,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import SafeImage from "@/components/SafeImage";
import ScrollSlideIn from "@/components/ScrollSlideIn";

const APPLICATION_TIERS = [
  {
    id: "patron",
    name: "Patron Member",
    icon: Crown,
    fee: "৳10,00,000",
    period: "One-time contribution",
    badge: "Patron",
    description:
      "The highest benefactor standing for distinguished senior Raipurians.",
    voting: true,
    inheritable: true,
    noMonthlyFee: true,
    features: [
      { name: "Voting Rights", included: true },
      { name: "Priority 1 Club Service", included: true },
      { name: "50% General Discount", included: true },
      { name: "25% Dining Discount", included: true },
      { name: "Unlimited Guests", included: true },
      { name: "Family Inheritance & Transferable", included: true },
      { name: "Separate Honour Board", included: true },
      { name: "Beverage Discount", included: false },
    ],
    eligibility: [
      "Minimum age: 60+ years",
      "Education: Post Graduation",
      "Must be a Raipurian",
      "Must be a Professional",
      "Not actively involved in politics",
    ],
    popular: false,
  },
  {
    id: "donor",
    name: "Donor Member",
    icon: Gift,
    fee: "৳6,00,000",
    period: "One-time contribution",
    badge: "Benefactor",
    description:
      "For generous contributors strengthening the club’s long-term endowment.",
    voting: true,
    inheritable: true,
    noMonthlyFee: true,
    features: [
      { name: "Voting Rights", included: true },
      { name: "Priority 1 Club Service", included: true },
      { name: "45% General Discount", included: true },
      { name: "20% Dining Discount", included: true },
      { name: "Unlimited Guests", included: true },
      { name: "Family Inheritance", included: true },
      { name: "Separate Honour Board", included: true },
      { name: "Transferable Rights", included: false },
    ],
    eligibility: [
      "Minimum age: 45+ years",
      "Education: Graduate",
      "Must be a Raipurian",
      "Professional or well-established",
      "Not actively involved in politics",
    ],
    popular: false,
  },
  {
    id: "founder",
    name: "Founder Member",
    icon: Star,
    fee: "৳2,00,000",
    period: "One-time contribution",
    badge: "Most Popular",
    description:
      "Charter cohort establishing Raipurian Club with full governance eligibility.",
    voting: true,
    inheritable: true,
    noMonthlyFee: false,
    features: [
      { name: "Voting Rights & EC Eligibility", included: true },
      { name: "Priority 1 Club Service", included: true },
      { name: "40% General Discount", included: true },
      { name: "20% Dining Discount", included: true },
      { name: "Unlimited Guests", included: true },
      { name: "Family Inheritance & Transferable", included: true },
      { name: "Separate Honour Board", included: true },
      { name: "Beverage Discount", included: false },
    ],
    eligibility: [
      "Minimum age: 18+ years",
      "Education: Graduate",
      "Must be a Raipurian",
      "Professionally established",
      "Not actively involved in Raipur politics",
      "Monthly subscription applicable first year",
    ],
    popular: true,
  },
  {
    id: "life",
    name: "Life Member",
    icon: Infinity,
    fee: "৳4,00,000",
    period: "One-time contribution",
    badge: "Lifetime",
    description:
      "Permanent club standing with committee eligibility and family inheritance.",
    voting: true,
    inheritable: true,
    noMonthlyFee: false,
    features: [
      { name: "Voting Rights & EC Eligibility", included: true },
      { name: "Priority 2 Club Service", included: true },
      { name: "35% General Discount", included: true },
      { name: "20% Dining Discount", included: true },
      { name: "Up to 6 Guests", included: true },
      { name: "Family Inheritance & Transferable", included: true },
      { name: "Separate Honour Board", included: false },
      { name: "Beverage Discount", included: false },
    ],
    eligibility: [
      "Minimum age: 18+ years",
      "Education: Graduate",
      "Must be a Raipurian",
      "Professional or well-established",
      "Not actively involved in Raipur politics",
      "Monthly subscription applicable first year",
    ],
    popular: false,
  },
  {
    id: "general",
    name: "General / Permanent Member",
    icon: Users,
    fee: "৳2,00,000",
    period: "One-time contribution",
    badge: "Standard",
    description:
      "Permanent community membership with dining privileges and inheritance.",
    voting: false,
    inheritable: true,
    noMonthlyFee: false,
    features: [
      { name: "Priority 3 Club Service", included: true },
      { name: "25% General Discount", included: true },
      { name: "20% Dining Discount", included: true },
      { name: "Up to 4 Guests", included: true },
      { name: "Family Inheritance & Transferable", included: true },
      { name: "Voting Rights", included: false },
      { name: "Separate Honour Board", included: false },
      { name: "Beverage Discount", included: false },
    ],
    eligibility: [
      "Minimum age: 18+ years",
      "Education: HSC",
      "Must be a Raipurian",
      "Well-established standing",
      "Any political ideology accepted",
      "Monthly subscription applicable",
    ],
    popular: false,
  },
  {
    id: "associate",
    name: "Associate / Use Member",
    icon: Users,
    fee: "৳50,000",
    period: "One-time contribution",
    badge: "Entry Access",
    description:
      "Accessible clubhouse fellowship and guest access for everyday participation.",
    voting: false,
    inheritable: false,
    noMonthlyFee: false,
    features: [
      { name: "Priority 4 Club Service", included: true },
      { name: "Up to 4 Guests", included: true },
      { name: "Clubhouse & Events Access", included: true },
      { name: "Voting Rights", included: false },
      { name: "General & Dining Discounts", included: false },
      { name: "Family Inheritance", included: false },
      { name: "Transferable Rights", included: false },
      { name: "Beverage Discount", included: false },
    ],
    eligibility: [
      "Minimum age: 18+ years",
      "Education: HSC",
      "Location: Open to all regions",
      "Profession: Not restricted",
      "Monthly subscription applicable",
    ],
    popular: false,
  },
];

const HONORARY_TIER = {
  id: "honorary",
  name: "Honorary Member",
  icon: Medal,
  fee: "No Fee",
  period: "By Special Appointment",
  badge: "Distinction",
  description:
    "Conferred upon distinguished figures recognized for exceptional public service, scholarship, or lasting contributions to Raipur and society.",
  voting: false,
  inheritable: false,
  noMonthlyFee: true,
  features: [
    { name: "Priority 1 Club Service", included: true },
    { name: "Unlimited Guests", included: true },
    { name: "10% Dining Discount", included: true },
    { name: "No Monthly Subscription", included: true },
    { name: "Voting Rights", included: false },
    { name: "Inheritance / Transferable", included: false },
  ],
  eligibility: [
    "Minimum age: 35+ years",
    "Education: Post Graduation",
    "Special executive appointment based on position, contribution, or service",
  ],
};

const FILTER_TABS = [
  { id: "all", label: "All Tiers" },
  { id: "voting", label: "Voting Rights" },
  { id: "inheritable", label: "Family Inheritance" },
  { id: "noMonthlyFee", label: "No Monthly Subscription" },
];

const FAQ_DATA = [
  {
    id: "faq-1",
    question: "How do I know which membership tier is right for me?",
    answer:
      "Consider your eligibility criteria, governance interest, and preferred level of privileges. Use the filter tabs above or open the side-by-side Comparison Matrix on the home page to inspect every attribute.",
  },
  {
    id: "faq-2",
    question: "Can I upgrade my membership later?",
    answer:
      "Yes. You may upgrade to a higher tier at any time by paying the contribution difference between your current and desired tier, subject to meeting the higher tier's eligibility criteria.",
  },
  {
    id: "faq-3",
    question: "What payment methods are accepted?",
    answer:
      "We accept bKash, Nagad, Rocket, bank transfers, and credit or debit cards. For corporate or institutional contributions, company checks and wire transfers are also accepted.",
  },
  {
    id: "faq-4",
    question: "Is there a refund policy for membership fees?",
    answer:
      "Membership contributions are generally non-refundable unless otherwise decided by the Club's authorized authority. Exceptional cases are reviewed individually by the Executive Committee.",
  },
  {
    id: "faq-5",
    question: "How long does the membership application process take?",
    answer:
      "Standard applications are reviewed within 5–7 business days, including document verification, eligibility review, and committee approval. You will receive email confirmation once approved.",
  },
  {
    id: "faq-6",
    question: "Can I bring guests to club facilities?",
    answer:
      "Yes. Guest allowances range from up to 4 guests for Associate and General members to up to 6 for Life members and unlimited guests for Patron, Donor, Founder, and Honorary members.",
  },
  {
    id: "faq-7",
    question: "What are the benefits of voting rights?",
    answer:
      "Voting rights let you participate in club governance—electing Executive Committee leaders, voting on major resolutions, and shaping long-term club policy.",
  },
  {
    id: "faq-8",
    question: "Is membership transferable to family members?",
    answer:
      "Patron, Founder, Life, and General memberships are transferable to eligible family members under club bylaws. Donor, Associate, and Honorary memberships are non-transferable.",
  },
];

function TierCard({ tier }) {
  const [showAllEligibility, setShowAllEligibility] = useState(false);
  const Icon = tier.icon;
  const visibleEligibility = showAllEligibility
    ? tier.eligibility
    : tier.eligibility.slice(0, 4);

  return (
    <article
      data-tier-card
      className={`flex flex-col h-full rounded-2xl p-6 sm:p-7 transition-colors ${
        tier.popular
          ? "bg-white dark:bg-slate-900 border-2 border-emerald-700 dark:border-emerald-500 shadow-sm"
          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
        </div>
        <span
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-[0.08em] ${
            tier.popular
              ? "bg-emerald-700 text-white"
              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700"
          }`}
        >
          {tier.badge}
        </span>
      </div>

      <h3 className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
        {tier.name}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed min-h-[42px]">
        {tier.description}
      </p>

      {/* Price Block */}
      <div className="mt-5 pt-5 pb-5 border-y border-slate-100 dark:border-slate-800">
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
            {tier.fee}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {tier.period}
        </p>
      </div>

      {/* Key Benefits */}
      <div className="py-5">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
          Included Privileges
        </h4>
        <ul className="space-y-2.5">
          {tier.features.map((feature) => (
            <li key={feature.name} className="flex items-start gap-2.5 text-sm">
              {feature.included ? (
                <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Minus className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
              )}
              <span
                className={
                  feature.included
                    ? "text-slate-700 dark:text-slate-200"
                    : "text-slate-400 dark:text-slate-500"
                }
              >
                {feature.name}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Eligibility */}
      <div className="pt-5 border-t border-slate-100 dark:border-slate-800 mb-6">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2.5">
          Eligibility Criteria
        </h4>
        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          {visibleEligibility.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500 mt-1.5 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        {tier.eligibility.length > 4 && (
          <button
            type="button"
            onClick={() => setShowAllEligibility((prev) => !prev)}
            className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {showAllEligibility
              ? "Show fewer conditions"
              : `+ ${tier.eligibility.length - 4} more ${
                  tier.eligibility.length - 4 === 1 ? "condition" : "conditions"
                }`}
          </button>
        )}
      </div>

      {/* Actions pinned flush to bottom */}
      <div className="mt-auto pt-2 flex flex-col gap-2.5">
        <Link
          href={`/register?tier=${tier.id}`}
          className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium text-center transition-colors inline-flex items-center justify-center gap-2 ${
            tier.popular
              ? "bg-emerald-700 hover:bg-emerald-800 text-white"
              : "bg-slate-900 hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white"
          }`}
        >
          <span>Apply Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href={`/?tier=${tier.id}#membership-compare`}
          className="w-full py-2.5 px-4 rounded-lg text-xs sm:text-sm font-medium text-center border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Compare Full Details
        </Link>
      </div>
    </article>
  );
}

export default function MembershipPlansPage() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [openFaqs, setOpenFaqs] = useState({ "faq-1": true });

  const allSeven = [...APPLICATION_TIERS, HONORARY_TIER];

  const filterCounts = useMemo(
    () => ({
      all: allSeven.length,
      voting: allSeven.filter((t) => t.voting).length,
      inheritable: allSeven.filter((t) => t.inheritable).length,
      noMonthlyFee: allSeven.filter((t) => t.noMonthlyFee).length,
    }),
    []
  );

  const visibleApplicationTiers = useMemo(() => {
    if (activeFilter === "all") return APPLICATION_TIERS;
    return APPLICATION_TIERS.filter((t) => t[activeFilter]);
  }, [activeFilter]);

  const showHonorary =
    activeFilter === "all" || Boolean(HONORARY_TIER[activeFilter]);

  const toggleFaq = (faqId) => {
    setOpenFaqs((prev) => ({
      ...prev,
      [faqId]: !prev[faqId],
    }));
  };

  const HonoraryIcon = HONORARY_TIER.icon;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Dark-to-Light Photographic Hero */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1800&auto=format&fit=crop"
            alt="Raipurian Club member hospitality and dining lounge"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35 sm:via-slate-950/52 sm:to-slate-950/15" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Membership Plans
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Membership Built for Lasting Fellowship
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              Seven official membership tiers structured around contribution, eligibility, and governance—from patron and lifetime standing to associate and honorary appointments.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: "7", label: "Official Tiers" },
              { value: "৳50k – ৳10L", label: "Contribution Range" },
              { value: "5–7 Days", label: "Review Timeline" },
              { value: "Lifetime", label: "Senior Standing" },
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

      {/* Filter Toolbar */}
      <section className="border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter membership tiers"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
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
                      {filterCounts[tab.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/#membership-compare"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
            >
              <span>Side-by-Side Comparison Matrix</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Membership Tiers Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 overflow-x-hidden">
        <ScrollSlideIn direction="left" distance={48} className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
            Application Tiers
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
            Choose Your Club Standing
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1.5 max-w-2xl">
            Every tier includes member directory verification, clubhouse fellowship, and event invitations. Compare governance rights, discounts, and eligibility below.
          </p>
        </ScrollSlideIn>

        {/* 6 Application Tiers -> Exact 2x3 Symmetrical Grid (Zero Orphan Slot) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleApplicationTiers.map((tier, idx) => (
            <ScrollSlideIn
              key={tier.id}
              direction={idx % 2 === 0 ? "left" : "right"}
              distance={48}
              delay={(idx % 3) * 0.08}
              className="h-full"
            >
              <TierCard tier={tier} />
            </ScrollSlideIn>
          ))}
        </div>

        {/* Honorary Member — Dedicated Full-Width Appointment Spotlight (Eliminates Row 3 Orphan) */}
        {showHonorary && (
          <ScrollSlideIn direction="left" distance={64} className="mt-10">
            <article
              data-tier-card
              className="rounded-2xl bg-slate-50/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Identity & Fee */}
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                      <HonoraryIcon className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-600 dark:text-slate-300">
                      {HONORARY_TIER.badge}
                    </span>
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                    {HONORARY_TIER.name}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {HONORARY_TIER.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                    <span className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                      {HONORARY_TIER.fee}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 ml-2">
                      · {HONORARY_TIER.period}
                    </span>
                  </div>
                </div>

                {/* Middle Privileges & Criteria */}
                <div className="lg:col-span-5 lg:border-x lg:border-slate-200/80 lg:dark:border-slate-800 lg:px-8 space-y-5">
                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-3">
                      Key Privileges
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                      {HONORARY_TIER.features.map((feat) => (
                        <li
                          key={feat.name}
                          className="flex items-start gap-2 text-xs sm:text-[13px]"
                        >
                          {feat.included ? (
                            <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Minus className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={
                              feat.included
                                ? "text-slate-700 dark:text-slate-200"
                                : "text-slate-400 dark:text-slate-500"
                            }
                          >
                            {feat.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                    <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                      Appointment Criteria
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {HONORARY_TIER.eligibility.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="lg:col-span-3 flex flex-col gap-2.5">
                  <Link
                    href="/interest"
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium text-center transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Inquire / Nominate</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/?tier=${HONORARY_TIER.id}#membership-compare`}
                    className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-center transition-colors"
                  >
                    Compare Full Details
                  </Link>
                </div>
              </div>
            </article>
          </ScrollSlideIn>
        )}
      </section>

      {/* Editorial FAQ Section (Two-Column Sticky Layout — overflow-x-clip preserves lg:sticky) */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 py-16 sm:py-20 overflow-x-clip">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Sticky Left Heading */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <ScrollSlideIn direction="left" distance={56}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
                  Membership FAQ
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
                  Frequently Asked Questions
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                  Answers on eligibility, upgrades, payment channels, guest allowances, and governance rights.
                </p>
                <div className="mt-6 pt-6 border-t border-slate-200/80 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    Need direct guidance from the Membership Secretary?
                  </p>
                  <Link
                    href="/#contact-office"
                    className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <span>Contact Membership Office</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </ScrollSlideIn>
            </div>

            {/* Right Clean Hairline Accordion */}
            <ScrollSlideIn
              direction="right"
              delay={0.1}
              className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200/80 dark:divide-slate-800"
            >
              {FAQ_DATA.map((faq) => {
                const isOpen = Boolean(openFaqs[faq.id]);
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <span className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-emerald-700 dark:text-emerald-400" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-5 pt-0">
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </ScrollSlideIn>
          </div>
        </div>
      </section>

      {/* Architectural Closing CTA Band */}
      <section className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="rounded-2xl bg-[#0B1412] dark:bg-slate-900 border border-slate-800 px-6 py-10 sm:px-12 sm:py-11">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <ScrollSlideIn direction="left" distance={56} className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Begin Your Application
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-[-0.02em]">
                  Ready to join Raipurian Club?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
                  Complete your online membership application in minutes or review our institutional terms and governance bylaws before applying.
                </p>
              </ScrollSlideIn>

              <ScrollSlideIn
                direction="right"
                distance={56}
                delay={0.1}
                className="flex flex-wrap items-center gap-3 shrink-0"
              >
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
                >
                  Apply for Membership
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 text-sm font-medium transition-colors"
                >
                  Read Club Policy
                </Link>
              </ScrollSlideIn>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
