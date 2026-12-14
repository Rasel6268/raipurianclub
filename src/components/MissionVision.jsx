// components/MissionVision.jsx
"use client";

import Link from "next/link";
import {
  Target,
  Eye,
  Heart,
  Lightbulb,
  Globe,
  Shield,
  ArrowRight,
  Handshake,
  Star,
  Check,
} from "lucide-react";
import ScrollSlideIn from "@/components/ScrollSlideIn";

const CORE_VALUES = [
  {
    icon: Heart,
    title: "Community First",
    description:
      "We put the well-being and unity of our members at the center of every initiative.",
  },
  {
    icon: Handshake,
    title: "Trust & Integrity",
    description:
      "Building lasting bonds through transparency, mutual respect, and ethical standards.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "Fostering progressive ideas, modern infrastructure, and practical problem solving.",
  },
  {
    icon: Globe,
    title: "Inclusivity",
    description:
      "Creating a welcoming fellowship where every citizen’s voice is respected and heard.",
  },
  {
    icon: Shield,
    title: "Sustainability",
    description:
      "Building resilient social and institutional assets that endure for generations.",
  },
  {
    icon: Star,
    title: "Excellence",
    description:
      "Upholding high institutional standards across club amenities, events, and governance.",
  },
];

const VISION_POINTS = [
  "আধুনিক ও মানসম্মত আবাসন ও বিনোদন ব্যবস্থা সম্বলিত ক্লাব কমপ্লেক্স স্থাপন",
  "অভিজাত ব্যক্তিবর্গের নিয়মিত যোগাযোগের সুবিধার্থে মিলনস্থল হিসেবে সুসংগঠিত ক্লাব স্থাপন",
  "বিভিন্ন শ্রেণির ব্যক্তিবর্গের মধ্যে সমন্বিত বন্ধনের উপযোগী প্ল্যাটফর্ম তৈরি",
  "দেশি ও বিদেশি ব্যবসায়িক কার্যক্রমের জন্য আধুনিক অবকাঠামো ও সুযোগ-সুবিধা নিশ্চিতকরণ",
  "বৃত্তি ও সহযোগিতা কার্যক্রমের মাধ্যমে শিক্ষা ব্যবস্থার উন্নতি ও ছাত্রদের উচ্চ শিক্ষায় উৎসাহ প্রদান",
  "প্রয়োজনীয় চিকিৎসাযোগ্য উপকরণসহ আধুনিক স্বাস্থ্য সুবিধা নিশ্চিতকরণ",
  "যুব ও তরুণ সমাজকে দক্ষ জনশক্তি হিসেবে গড়ে তোলার মাধ্যমে কর্মসংস্থানের সুযোগ সৃষ্টি",
  "সামাজিক, সাংস্কৃতিক ও ক্রীড়া কার্যক্রমের মাধ্যমে সামাজিক ঐক্য ও সংস্কৃতি চর্চা",
];

const MissionVision = () => {
  return (
    <section
      id="mission-vision"
      className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 py-16 sm:py-20 scroll-mt-20 overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <ScrollSlideIn direction="left" distance={48} className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400 mb-2">
              Guiding Principles
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-[-0.02em]">
              Mission, Objectives &amp; Core Values
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              Driven by shared purpose and civic responsibility—building an enduring institutional home for Raipurians.
            </p>
          </ScrollSlideIn>
          <ScrollSlideIn
            direction="right"
            distance={48}
            delay={0.08}
            className="shrink-0 self-start md:self-auto"
          >
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium transition-colors"
            >
              <span>Join Our Mission</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </ScrollSlideIn>
        </div>

        {/* Mission & Vision Two-Column Editorial Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-14">
          {/* 01 — Mission Card */}
          <ScrollSlideIn
            direction="left"
            className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl p-7 sm:p-8 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  <Target className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 tabular-nums">
                  01 · Purpose
                </span>
              </div>

              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mb-4">
                আমাদের লক্ষ্য
              </h3>

              <p className="text-slate-700 dark:text-slate-300 text-base leading-[1.8] font-normal">
                রায়পুরের সামাজিক ও জীবনমানের সার্বিক উন্নয়ন সাধনের উদ্দেশ্যে একটি অত্যাধুনিক, সুসংগঠিত ও বহুমুখী ক্লাব কমপ্লেক্স প্রতিষ্ঠা করা; যেখানে সকল শ্রেণি-পেশার মানুষের যোগাযোগ, সুস্থ বিনোদন, শিক্ষা, স্বাস্থ্য ও সাংস্কৃতিক কার্যক্রমের মাধ্যমে একটি সমৃদ্ধ ও ঐক্যবদ্ধ সমাজ গড়ে উঠবে।
              </p>
            </div>

            <div className="pt-5 mt-8 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Making a lasting difference for Raipur, together.
            </div>
          </ScrollSlideIn>

          {/* 02 — Objectives Card */}
          <ScrollSlideIn
            direction="right"
            delay={0.1}
            className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-7 sm:p-8 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 tabular-nums">
                  02 · Eight Charter Objectives
                </span>
              </div>

              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight mb-5">
                উদ্দেশ্যসমূহ
              </h3>

              <ul className="space-y-3">
                {VISION_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-1" />
                    <span className="text-slate-700 dark:text-slate-300 text-sm sm:text-[15px] leading-relaxed">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 mt-8 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 text-xs">
              <span className="font-medium text-slate-500 dark:text-slate-400">
                Raipurian Club Institutional Charter
              </span>
              <Link
                href="/projects"
                className="font-medium text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
              >
                View Initiatives
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </ScrollSlideIn>
        </div>

        {/* Core Values Grid */}
        <div className="pt-4">
          <ScrollSlideIn direction="left" distance={48} className="mb-7">
            <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white tracking-tight">
              Our Core Values
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              The standards that guide leadership, fellowship, and community stewardship.
            </p>
          </ScrollSlideIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {CORE_VALUES.map((value, idx) => {
              const Icon = value.icon;
              return (
                <ScrollSlideIn
                  key={value.title}
                  direction={idx % 2 === 0 ? "left" : "right"}
                  distance={48}
                  delay={(idx % 3) * 0.08}
                  className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  </div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight mb-1.5">
                    {value.title}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {value.description}
                  </p>
                </ScrollSlideIn>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionVision;
