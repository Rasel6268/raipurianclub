// app/(member)/terms/page.jsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Crown,
  Gift,
  Star,
  Infinity,
  Users,
  Medal,
  Printer,
  Copy,
  Check,
  ArrowRight,
  ChevronDown,
  Scale,
  AlertCircle,
} from "lucide-react";
import SafeImage from "@/components/SafeImage";

const SECTIONS = [
  { id: "general", num: "01", label: "General Terms" },
  { id: "membership-categories", num: "02", label: "Membership Categories" },
  { id: "fees", num: "03", label: "Membership Fees" },
  { id: "eligibility", num: "04", label: "Eligibility & Qualification" },
  { id: "application", num: "05", label: "Application & Approval" },
  { id: "rights", num: "06", label: "Rights & Privileges" },
  { id: "responsibilities", num: "07", label: "Code of Conduct" },
  { id: "transfer", num: "08", label: "Transfer & Termination" },
  { id: "guest", num: "09", label: "Guest & Associate Policy" },
  { id: "management", num: "10", label: "Club Management" },
  { id: "disciplinary", num: "11", label: "Disciplinary Actions" },
  { id: "amendment", num: "12", label: "Amendment & Authority" },
];

const APPLICATION_CATEGORIES = [
  {
    name: "Patron Member",
    icon: Crown,
    fee: "৳10,00,000",
    standing: "Senior benefactor standing · Transferable",
    paymentType: "One-time contribution",
  },
  {
    name: "Donor Member",
    icon: Gift,
    fee: "৳6,00,000",
    standing: "Endowment benefactor · Non-transferable",
    paymentType: "One-time contribution",
  },
  {
    name: "Founder Member",
    icon: Star,
    fee: "৳2,00,000",
    standing: "Charter cohort · Full EC eligibility",
    paymentType: "One-time contribution",
  },
  {
    name: "Life Member",
    icon: Infinity,
    fee: "৳4,00,000",
    standing: "Permanent standing · Transferable",
    paymentType: "One-time contribution",
  },
  {
    name: "General/Permanent Member",
    icon: Users,
    fee: "৳2,00,000",
    standing: "Standard permanent standing · Transferable",
    paymentType: "One-time contribution",
  },
  {
    name: "Associate/Use Member",
    icon: Users,
    fee: "৳50,000",
    standing: "Facility access standing · Non-transferable",
    paymentType: "One-time contribution",
  },
];

const HONORARY_CATEGORY = {
  name: "Honorary Member",
  icon: Medal,
  fee: "No Fee",
  standing: "Conferred by Executive Committee appointment · Non-transferable",
  paymentType: "By invitation",
};

const ALL_CATEGORIES = [...APPLICATION_CATEGORIES, HONORARY_CATEGORY];

const MEMBER_RIGHTS = [
  "Access to Club facilities and services",
  "Discounts on eligible Club services",
  "Food discounts where applicable",
  "Guest access according to the applicable guest limit",
  "Voting rights where applicable",
  "Priority access to selected Club services",
  "Eligibility for Executive Committee positions where applicable",
  "Inheritance rights where applicable",
  "Transfer rights where specifically allowed",
  "Recognition through an Honour Board where applicable",
];

const MEMBER_RESPONSIBILITIES = [
  "Respect the Club, its members, employees, management, and visitors.",
  "Maintain appropriate behavior within Club premises and during Club activities.",
  "Follow all Club rules, regulations, safety instructions, and administrative decisions.",
  "Pay all applicable fees, subscriptions, bills, and charges on time.",
  "Not misuse Club facilities, property, membership privileges, or identification.",
  "Not engage in violence, harassment, threats, discrimination, abuse, or disruptive behavior.",
  "Not damage Club property.",
  "Not use the Club for unlawful activities.",
  "Not make unauthorized commitments or representations on behalf of the Club.",
  "Maintain confidentiality regarding sensitive internal matters of the Club.",
  "Avoid conduct that may damage the reputation or unity of The Raipur Club Limited.",
];

const GUEST_LIMITS = [
  ["Patron Member", "Unlimited"],
  ["Donor Member", "Unlimited"],
  ["Founder Member", "Unlimited"],
  ["Life Member", "Maximum 6"],
  ["General/Permanent Member", "Maximum 4"],
  ["Associate/Use Member", "Maximum 4"],
  ["Honorary Member", "Unlimited"],
];

const EXECUTIVE_COMMITTEE = [
  { position: "President", eligibility: "Founder Members" },
  { position: "Director of Administration", eligibility: "Founder Members" },
  { position: "Director of Human Resource", eligibility: "Founder Members" },
  {
    position: "Director of Infrastructure & Development",
    eligibility: "Founder/Life Members",
  },
  { position: "Director of Finance", eligibility: "Founder Members" },
  {
    position: "Director of Branding & Promotions",
    eligibility: "Life Members",
  },
  { position: "Director of Program & Media", eligibility: "Life Members" },
  { position: "Director of Legal Affairs", eligibility: "Life Members" },
  { position: "Director of Entertainment", eligibility: "Founder Members" },
  {
    position: "Director of Food & Beverage",
    eligibility: "Founder/Life Members",
  },
  { position: "Director of Business", eligibility: "Founder Members" },
  {
    position: "Director of Project & Welfare",
    eligibility: "Founder Members",
  },
];

const DISCIPLINARY_ACTIONS = [
  "Verbal warning",
  "Written warning",
  "Temporary restriction of facilities",
  "Suspension of membership",
  "Removal from a Club position",
  "Financial recovery for damage or loss",
  "Cancellation of membership",
  "Permanent expulsion from the Club",
];

function ArticleHeader({ num, title }) {
  return (
    <div className="mb-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 tabular-nums">
        Article {num}
      </p>
      <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mt-1">
        {title}
      </h2>
    </div>
  );
}

function Clause({ num, children }) {
  return (
    <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
      <span className="font-semibold text-slate-900 dark:text-white tabular-nums mr-2">
        {num}
      </span>
      {children}
    </p>
  );
}

export default function TermsPage() {
  const [activeSection, setActiveSection] = useState("general");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    );
    if (!elements.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const copyToClipboard = async () => {
    const contentEl = document.querySelector(".terms-content");
    if (!contentEl) return;
    const text = contentEl.innerText;

    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const HonoraryIcon = HONORARY_CATEGORY.icon;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Architectural Dark-to-Light Photographic Hero */}
      <section className="relative overflow-hidden bg-slate-950 border-b border-slate-200 dark:border-slate-800/80 print:hidden">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1517502884422-41eaead166d4?q=80&w=1800&auto=format&fit=crop"
            alt="The Raipur Club Limited executive governance boardroom"
            variant="hero"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-r from-slate-950/92 via-slate-950/68 to-slate-950/38 sm:via-slate-950/55 sm:to-slate-950/18" />
          <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-slate-950/65 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-32 sm:pb-16">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300 mb-4">
              Official Governance & Policy
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.025em] leading-[1.12] mb-4 drop-shadow-xs">
              Membership Terms & Conditions
            </h1>
            <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed max-w-2xl">
              The Raipur Club Limited — official membership charter, fee schedule,
              code of conduct, and governance policy. Please review carefully
              before applying for membership.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-white/20 mt-10 pt-7 border-t border-white/20">
            {[
              { value: "March 2026", label: "Last Updated" },
              { value: "Version 1.0", label: "Policy Edition" },
              { value: "12 Articles", label: "Governing Scope" },
              { value: "7 Tiers", label: "Membership Classes" },
            ].map((meta, idx) => (
              <div
                key={meta.label}
                className={idx === 0 ? "sm:pr-6" : "sm:px-6"}
              >
                <div className="text-lg sm:text-xl font-semibold text-white tracking-tight tabular-nums drop-shadow-xs">
                  {meta.value}
                </div>
                <div className="text-xs text-slate-200/90 mt-1">
                  {meta.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Document Utility Bar */}
      <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Desktop Meta / Mobile Section Jumper */}
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <Scale className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>The Raipur Club Limited</span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span>Official Policy Document</span>
              </div>

              <div className="relative lg:hidden w-full sm:w-64">
                <label htmlFor="mobile-article-select" className="sr-only">
                  Jump to policy article
                </label>
                <select
                  id="mobile-article-select"
                  value={activeSection}
                  onChange={(e) => scrollToSection(e.target.value)}
                  className="w-full appearance-none pl-3.5 pr-9 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-700"
                >
                  {SECTIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.num}. {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={copyToClipboard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Text"}</span>
              </button>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-emerald-700 hover:bg-emerald-800 text-white transition-colors"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Legal Document Layout */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          {/* Desktop Sticky Table of Contents */}
          <aside className="hidden lg:block lg:w-64 shrink-0 sticky top-24 print:hidden">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-3 px-3">
              Table of Contents
            </p>
            <nav
              aria-label="Terms and Conditions sections"
              className="border-l border-slate-200 dark:border-slate-800 space-y-0.5"
            >
              {SECTIONS.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={`w-full flex items-baseline gap-2.5 pl-3.5 pr-3 py-2 text-left text-[13px] transition-colors cursor-pointer -ml-px border-l-2 ${
                      isActive
                        ? "border-emerald-700 dark:border-emerald-400 text-emerald-800 dark:text-emerald-300 font-medium bg-emerald-50/50 dark:bg-emerald-950/30 rounded-r-md"
                        : "border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`text-[11px] tabular-nums shrink-0 ${
                        isActive
                          ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {section.num}
                    </span>
                    <span className="leading-snug">{section.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800 px-3 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                Related Pages
              </p>
              <div className="flex flex-col gap-2 text-xs">
                <Link
                  href="/membership"
                  className="text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors inline-flex items-center justify-between"
                >
                  <span>Membership Plans</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/#membership-compare"
                  className="text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors inline-flex items-center justify-between"
                >
                  <span>Compare All Tiers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/register"
                  className="text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors inline-flex items-center justify-between"
                >
                  <span>Online Application</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Policy Articles */}
          <div className="flex-1 min-w-0 terms-content">
            {/* Print-Only Formal Header */}
            <div className="hidden print:block pb-6 mb-8 border-b border-slate-300">
              <p className="text-xs uppercase tracking-widest text-slate-500">
                Official Governance & Policy · Version 1.0 · March 2026
              </p>
              <h1 className="text-3xl font-bold text-slate-900 mt-1">
                The Raipur Club Limited — Membership Terms & Conditions
              </h1>
            </div>

            {/* Article 01: General Terms */}
            <section
              id="general"
              className="scroll-mt-24 pb-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="01" title="General Terms & Conditions" />
              <div className="space-y-4">
                <Clause num="1.1.">
                  The Raipur Club Limited shall operate as a membership-based
                  social, cultural, professional, welfare, and community
                  organization.
                </Clause>
                <Clause num="1.2.">
                  Membership shall be granted only to individuals who satisfy
                  the eligibility criteria applicable to their selected
                  membership category.
                </Clause>
                <Clause num="1.3.">
                  Membership approval shall remain subject to verification of
                  the applicant&apos;s information and approval by the
                  appropriate authority of the Club.
                </Clause>
                <div>
                  <Clause num="1.4.">Every member shall comply with:</Clause>
                  <ul className="mt-2.5 ml-6 space-y-2 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                    <li>
                      The Memorandum and Articles of Association of the Club,
                      where applicable;
                    </li>
                    <li>These Membership Terms &amp; Conditions;</li>
                    <li>Club rules, regulations, policies, and decisions;</li>
                    <li>
                      Decisions of the Executive Committee and other authorized
                      committees.
                    </li>
                  </ul>
                </div>
                <Clause num="1.5.">
                  The Club reserves the right to revise its rules, facilities,
                  service policies, and operational procedures from time to
                  time.
                </Clause>
                <Clause num="1.6.">
                  Membership privileges shall depend on the member&apos;s
                  category and shall not automatically be transferable to
                  another person unless specifically permitted under this
                  policy.
                </Clause>
                <Clause num="1.7.">
                  All members shall maintain respectful conduct and shall not
                  engage in activities that damage the reputation, safety,
                  unity, or interests of the Club.
                </Clause>
                <Clause num="1.8.">
                  The Club may maintain membership records, payment records,
                  contact information, and other necessary administrative
                  information for official Club purposes.
                </Clause>
                <Clause num="1.9.">
                  Membership fees, subscriptions, service charges, and other
                  applicable charges shall be payable according to the rules
                  determined by the Club.
                </Clause>
              </div>
            </section>

            {/* Article 02: Membership Categories */}
            <section
              id="membership-categories"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="02" title="Membership Categories" />
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-6">
                The Raipur Club Limited shall have the following seven official
                membership categories:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3.5">
                {APPLICATION_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <div
                      key={cat.name}
                      className="flex items-start justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {cat.standing}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                        {cat.fee}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Honorary Member full-width row — avoids orphan 7th grid slot */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 mb-6">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <HonoraryIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {HONORARY_CATEGORY.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {HONORARY_CATEGORY.standing}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 self-start sm:self-center shrink-0">
                  {HONORARY_CATEGORY.fee}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Each category shall have separate eligibility requirements,
                fees, privileges, service priority, voting rights,
                transferability, and other benefits as defined by the Club.
              </p>
            </section>

            {/* Article 03: Membership Fees */}
            <section
              id="fees"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="03" title="Membership Fees" />

              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden mb-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          Membership Category
                        </th>
                        <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                          Contribution Basis
                        </th>
                        <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                          Membership Fee
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 bg-white dark:bg-slate-950">
                      {ALL_CATEGORIES.map((cat) => (
                        <tr
                          key={cat.name}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                        >
                          <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                            {cat.name}
                          </td>
                          <td className="px-4 py-3 text-slate-500 dark:text-slate-400 hidden sm:table-cell">
                            {cat.paymentType}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-white tabular-nums">
                            {cat.fee}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3.5">
                <Clause num="3.1.">
                  Membership fees shall be paid according to the payment
                  procedure determined by the Club.
                </Clause>
                <Clause num="3.2.">
                  The Club may introduce monthly subscriptions, service charges,
                  event charges, or other applicable charges.
                </Clause>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 border-l-2 border-l-emerald-700 dark:border-l-emerald-500">
                  <Clause num="3.3.">
                    Membership fees shall generally be non-refundable unless
                    otherwise decided by the Club&apos;s authorized authority.
                  </Clause>
                </div>
                <Clause num="3.4.">
                  Any applicable subscription or additional payment must be paid
                  within the specified period.
                </Clause>
              </div>
            </section>

            {/* Article 04: Eligibility & Qualification */}
            <section
              id="eligibility"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="04" title="Eligibility & Qualification" />
              <div className="space-y-4">
                <Clause num="4.1.">
                  An applicant must meet the minimum eligibility requirements
                  for the relevant membership category.
                </Clause>
                <Clause num="4.2.">
                  The applicant must provide accurate and complete information
                  and supporting documents when requested.
                </Clause>
                <Clause num="4.3.">
                  Providing false, misleading, or fraudulent information may
                  result in rejection or cancellation of membership.
                </Clause>
                <Clause num="4.4.">
                  Applicants must comply with the age, education, location,
                  profession, and other qualification requirements of the
                  selected membership category.
                </Clause>
                <Clause num="4.5.">
                  The Club may verify an applicant&apos;s identity, professional
                  background, location, references, and other relevant
                  information.
                </Clause>
                <Clause num="4.6.">
                  Meeting the minimum qualifications does not automatically
                  guarantee membership approval.
                </Clause>
              </div>
            </section>

            {/* Article 05: Application & Approval */}
            <section
              id="application"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="05" title="Membership Application & Approval" />
              <div className="space-y-4">
                <Clause num="5.1.">
                  An applicant shall submit the official membership application
                  form prescribed by the Club.
                </Clause>
                <div>
                  <Clause num="5.2.">The applicant shall provide:</Clause>
                  <ul className="mt-2.5 ml-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                    <li>Full name;</li>
                    <li>Photograph;</li>
                    <li>National identification or valid identity document;</li>
                    <li>Contact information;</li>
                    <li>Address;</li>
                    <li>Educational qualifications;</li>
                    <li>Profession or occupation;</li>
                    <li>Other information required by the Club.</li>
                  </ul>
                </div>
                <Clause num="5.3.">
                  The applicant must select an appropriate membership category.
                </Clause>
                <Clause num="5.4.">
                  The application may be reviewed by the Membership Committee or
                  other authorized body.
                </Clause>
                <Clause num="5.5.">
                  Final approval shall be given by the authority authorized
                  under the Club&apos;s governing documents and policies.
                </Clause>
                <div>
                  <Clause num="5.6.">The Club reserves the right to:</Clause>
                  <ul className="mt-2.5 ml-6 space-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                    <li>Approve an application;</li>
                    <li>Reject an application;</li>
                    <li>Request additional information;</li>
                    <li>Recommend a different membership category.</li>
                  </ul>
                </div>
                <Clause num="5.7.">
                  Membership shall become effective only after approval and
                  completion of the required payment process.
                </Clause>
              </div>
            </section>

            {/* Article 06: Member Rights & Privileges */}
            <section
              id="rights"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="06" title="Member Rights & Privileges" />
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-5">
                Subject to the member&apos;s category, members may receive:
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {MEMBER_RIGHTS.map((right) => (
                  <li
                    key={right}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800/80 text-sm text-slate-700 dark:text-slate-300 leading-snug"
                  >
                    <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{right}</span>
                  </li>
                ))}
              </ul>
              <Clause num="6.11.">
                Members shall not claim privileges that are not applicable to
                their membership category.
              </Clause>
            </section>

            {/* Article 07: Member Responsibilities */}
            <section
              id="responsibilities"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader
                num="07"
                title="Member Responsibilities & Code of Conduct"
              />
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-5">
                Every member shall uphold the following standards of conduct:
              </p>
              <ol className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-y border-slate-200/80 dark:border-slate-800">
                {MEMBER_RESPONSIBILITIES.map((item, idx) => (
                  <li
                    key={item}
                    className="py-3 flex items-baseline gap-3.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums shrink-0 w-7">
                      7.{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Article 08: Transfer, Cancellation & Termination */}
            <section
              id="transfer"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader
                num="08"
                title="Membership Transfer, Cancellation & Termination"
              />

              <div className="space-y-7">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                    8.1 Transfer
                  </h3>
                  <div className="space-y-3">
                    <Clause num="8.1.1.">
                      Membership transfer shall be allowed only for categories
                      where transferability is specifically permitted.
                    </Clause>
                    <Clause num="8.1.2.">
                      Patron, Founder, Life, and General/Permanent Memberships
                      may be transferable subject to applicable Club rules.
                    </Clause>
                    <Clause num="8.1.3.">
                      Donor, Associate/Use, and Honorary Memberships shall not
                      be transferable.
                    </Clause>
                    <Clause num="8.1.4.">
                      Any transfer must be approved by the appropriate authority
                      of the Club.
                    </Clause>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                    8.2 Cancellation by Member
                  </h3>
                  <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                    A member may request cancellation of membership by
                    submitting written notice to the Club.
                  </p>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                    8.3 Termination by Club
                  </h3>
                  <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-3">
                    The Club may suspend or terminate membership for:
                  </p>
                  <ul className="ml-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                    <li>Serious violation of Club rules;</li>
                    <li>Non-payment of applicable dues;</li>
                    <li>Fraud or misrepresentation;</li>
                    <li>Criminal or unlawful conduct;</li>
                    <li>Damage to Club property;</li>
                    <li>Serious misconduct;</li>
                    <li>Conduct damaging to the reputation of the Club;</li>
                    <li>Repeated violation of policies.</li>
                  </ul>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <Clause num="8.4.">
                    Where appropriate, the member may be given an opportunity to
                    explain or respond before final disciplinary action.
                  </Clause>
                  <Clause num="8.5.">
                    Termination of membership shall not automatically entitle
                    the member to a refund of membership fees.
                  </Clause>
                </div>
              </div>
            </section>

            {/* Article 09: Guest & Associate Policy */}
            <section
              id="guest"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="09" title="Guest & Associate Usage Policy" />
              <div className="space-y-4">
                <Clause num="9.1.">
                  Members may bring guests according to the guest limits
                  applicable to their membership category.
                </Clause>

                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden my-5">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800">
                        <tr>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                            Membership Category
                          </th>
                          <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                            Maximum Guests
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 bg-white dark:bg-slate-950">
                        {GUEST_LIMITS.map(([category, limit]) => (
                          <tr
                            key={category}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                              {category}
                            </td>
                            <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300 font-medium tabular-nums">
                              {limit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <Clause num="9.3.">
                  Members shall remain responsible for the conduct of their
                  guests.
                </Clause>
                <Clause num="9.4.">
                  Guests must comply with all Club rules and regulations.
                </Clause>
                <Clause num="9.5.">
                  Guest access does not automatically create membership rights.
                </Clause>
                <Clause num="9.6.">
                  The Club may restrict or refuse guest access for security,
                  capacity, operational, or disciplinary reasons.
                </Clause>
                <Clause num="9.7.">
                  Associate/Use Members shall enjoy only the facilities and
                  services specifically approved for their membership category.
                </Clause>
              </div>
            </section>

            {/* Article 10: Club Management */}
            <section
              id="management"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader
                num="10"
                title="Club Management & Decision-Making Policy"
              />
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-6">
                The Club shall be managed through a defined Executive and
                Advisory governance structure.
              </p>

              <div className="space-y-8">
                {/* Consolidated 10.1 Executive Committee & 10.2 Election Eligibility */}
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                    10.1 &amp; 10.2 Executive Committee &amp; Election
                    Eligibility
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                    The Executive Committee consists of{" "}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      1 President
                    </strong>{" "}
                    and{" "}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      11 Directors
                    </strong>{" "}
                    (12 seats total). Each position and its corresponding
                    election eligibility are specified below:
                  </p>

                  <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800">
                          <tr>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400 w-12">
                              No.
                            </th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                              Executive Position
                            </th>
                            <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500 dark:text-slate-400">
                              Election Eligibility
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 bg-white dark:bg-slate-950">
                          {EXECUTIVE_COMMITTEE.map((item, idx) => (
                            <tr
                              key={item.position}
                              className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                            >
                              <td className="px-4 py-2.5 text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                                {String(idx + 1).padStart(2, "0")}
                              </td>
                              <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                                {item.position}
                              </td>
                              <td className="px-4 py-2.5 text-right">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-medium ${
                                    item.eligibility === "Founder Members"
                                      ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60"
                                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700"
                                  }`}
                                >
                                  {item.eligibility}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* 10.3 Advisory Committee */}
                <div className="p-5 rounded-xl bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                    10.3 Advisory Committee
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-slate-700 dark:text-slate-300">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                        Composition
                      </p>
                      <ul className="ml-4 space-y-1.5 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                        <li>1 Chief Advisor (elected from Patron Members)</li>
                        <li>5 Advisors</li>
                      </ul>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400 mb-2">
                        Advisory Portfolios
                      </p>
                      <ul className="ml-4 space-y-1.5 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                        <li>Administration &amp; Human Resource;</li>
                        <li>Finance &amp; Business;</li>
                        <li>Other areas determined by the Club.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <Clause num="10.4.">
                    Club decisions shall be taken by the authorized governing
                    body in accordance with the Club&apos;s governing documents.
                  </Clause>
                  <Clause num="10.5.">
                    Voting rights shall be limited to membership categories that
                    have voting privileges.
                  </Clause>
                  <Clause num="10.6.">
                    The Executive Committee may establish subcommittees for
                    administration, finance, legal affairs, welfare,
                    entertainment, infrastructure, and other Club activities.
                  </Clause>
                </div>
              </div>
            </section>

            {/* Article 11: Disciplinary Actions */}
            <section
              id="disciplinary"
              className="scroll-mt-24 py-10 border-b border-slate-200/80 dark:border-slate-800/80"
            >
              <ArticleHeader num="11" title="Disciplinary Actions" />
              <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300 mb-5">
                Depending on the seriousness of the violation, the Club may take
                one or more of the following progressive disciplinary measures:
              </p>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {DISCIPLINARY_ACTIONS.map((action, idx) => (
                  <li
                    key={action}
                    className="flex items-center gap-3 p-3.5 rounded-lg bg-slate-50/80 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200"
                  >
                    <span className="w-6 h-6 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-semibold tabular-nums flex items-center justify-center shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ol>

              <div className="space-y-3.5">
                <Clause num="11.1.">
                  The severity of the disciplinary action shall depend on the
                  nature and seriousness of the violation.
                </Clause>
                <Clause num="11.2.">
                  Serious misconduct may result in immediate temporary
                  suspension pending investigation.
                </Clause>
                <Clause num="11.3.">
                  A member may be given an opportunity to provide an explanation
                  where appropriate.
                </Clause>
                <Clause num="11.4.">
                  The decision of the authorized disciplinary or governing body
                  shall be final, subject to the Club&apos;s governing documents
                  and applicable law.
                </Clause>
              </div>
            </section>

            {/* Article 12: Amendment & Final Authority */}
            <section id="amendment" className="scroll-mt-24 pt-10 pb-2">
              <ArticleHeader num="12" title="Amendment & Final Authority" />
              <div className="space-y-4">
                <Clause num="12.1.">
                  The Club reserves the right to amend, revise, add, remove, or
                  update these Terms &amp; Conditions and Membership Policies.
                </Clause>
                <div>
                  <Clause num="12.2.">
                    Amendments may be made to reflect:
                  </Clause>
                  <ul className="mt-2.5 ml-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 list-disc marker:text-slate-400 dark:marker:text-slate-600">
                    <li>Changes in law;</li>
                    <li>Changes in Club operations;</li>
                    <li>Changes in membership structure;</li>
                    <li>Changes in fees;</li>
                    <li>Changes in facilities and privileges;</li>
                    <li>Decisions of the authorized governing body.</li>
                  </ul>
                </div>
                <Clause num="12.3.">
                  Any amendment shall be approved by the appropriate authority
                  according to the governing documents of The Raipur Club
                  Limited.
                </Clause>
                <Clause num="12.4.">
                  In the event of any conflict between this policy and the
                  legally governing documents of the Club, the legally governing
                  documents shall prevail.
                </Clause>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-1" />
                  <Clause num="12.5.">
                    The final authority for interpretation and implementation of
                    this policy shall rest with the authorized governing body of
                    The Raipur Club Limited, subject to applicable law.
                  </Clause>
                </div>
              </div>

              {/* Formal Document Record Footer */}
              <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  The Raipur Club Limited — Official Membership Charter
                </span>
                <span className="tabular-nums">
                  Version 1.0 · Last Updated March 2026
                </span>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Closing Architectural Dark CTA Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 print:hidden">
        <div className="bg-[#0B1412] dark:bg-slate-900 border border-slate-800 rounded-2xl p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-400 mb-2.5">
              Membership Application
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-snug">
              Ready to Apply Under These Terms?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2.5 leading-relaxed">
              Review all seven membership tiers side-by-side or submit your
              official application to The Raipur Club Limited.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors"
            >
              <span>Apply for Membership</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/membership"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium transition-colors"
            >
              <span>Membership Plans</span>
            </Link>
            <Link
              href="/#membership-compare"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-slate-300 hover:text-white text-sm font-medium transition-colors"
            >
              <span>Compare Tiers</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
