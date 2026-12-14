// components/FloatingSponsorWidgetMinimal.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, ArrowUpRight, Star, Shield, Headphones, Ticket, X } from "lucide-react";

const FloatingSponsorWidgetMinimal = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const timeoutRef = useRef(null);
  const widgetRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;

      if (scrollPosition + windowHeight >= documentHeight - 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsExpanded(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsExpanded(false);
    }, 200);
  };

  const features = [
    { icon: Star, label: "Best Deals" },
    { icon: Ticket, label: "E-Tickets" },
    { icon: Headphones, label: "24/7 Support" },
    { icon: Shield, label: "Trusted" },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <div
          ref={widgetRef}
          className="fixed right-4 bottom-6 z-40 hidden lg:block"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="relative">
            {/* Collapsed Pill */}
            <motion.button
              type="button"
              aria-label="Open TripSatisfy flight offers"
              onClick={() => setIsExpanded(true)}
              className={`
                relative flex items-center gap-2 px-3.5 py-2
                bg-white/95 dark:bg-slate-900/95 backdrop-blur-md
                border border-slate-200/90 dark:border-slate-800 rounded-full
                shadow-sm hover:border-slate-300 dark:hover:border-slate-700
                transition-colors duration-150 cursor-pointer
                ${isExpanded ? "opacity-0 pointer-events-none" : "opacity-100"}
              `}
              animate={{ opacity: isExpanded ? 0 : 1 }}
              transition={{ duration: 0.15 }}
            >
              <Plane className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="text-xs font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap">
                Fly
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            </motion.button>

            {/* Expanded Card */}
            <motion.div
              className={`
                absolute right-0 bottom-0
                w-[244px] bg-white dark:bg-slate-900
                rounded-xl shadow-lg dark:shadow-black/50
                border border-slate-200/90 dark:border-slate-800 overflow-hidden
                ${isExpanded ? "block" : "hidden"}
              `}
              initial={{ y: 8, opacity: 0 }}
              animate={{
                y: isExpanded ? 0 : 8,
                opacity: isExpanded ? 1 : 0,
              }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <div className="p-3.5 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-900 flex items-center justify-center shrink-0">
                      <Plane className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
                        TripSatisfy
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Official Travel Partner
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close sponsor card"
                    onClick={() => setIsExpanded(false)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  {features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800"
                    >
                      <feature.icon className="w-3 h-3 shrink-0 text-slate-500 dark:text-slate-400" />
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        {feature.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  className="w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  onClick={() => window.open("https://www.tripsatisfy.com/", "_blank")}
                >
                  <span>Book Flights</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default FloatingSponsorWidgetMinimal;
