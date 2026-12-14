"use client";

import React, { useState, useEffect, useRef } from "react";
import { Image as ImageIcon, User } from "lucide-react";

const BROKEN_URL_PATTERNS = [
  "res.cloudinary.com/doumlnejx/",
  "images.unsplash.com/photo-1513267048331-5610a5b6bbd9",
  "images.unsplash.com/photo-1525942594751-6acc56b4408f",
  "images.unsplash.com/photo-1581235725076-5a2b6f6a6a3c",
];

export function isUnavailableImageUrl(src) {
  if (!src || typeof src !== "string") return true;
  const trimmed = src.trim();
  if (!trimmed) return true;
  return BROKEN_URL_PATTERNS.some((pattern) => trimmed.includes(pattern));
}

function getInitials(name) {
  if (!name || typeof name !== "string") return "RC";
  const parts = name
    .replace(/^(Md\.?|Dr\.?|Engr\.?|Lion|Barrister|Lt\.?|Commander)\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "RC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function SafeImage({
  src,
  alt = "",
  className = "",
  fallbackClassName = "",
  variant = "media", // "member" | "media" | "hero"
  accent = "emerald", // "emerald" | "amber"
  fallbackGradient = "from-emerald-700 via-teal-700 to-cyan-800",
  FallbackIcon = null,
  fallbackTitle = "",
  fallbackSubtitle = "",
  loading = "lazy",
  onLoad,
  onError,
  onFallback,
}) {
  const unavailableInitially = isUnavailableImageUrl(src);
  const [failed, setFailed] = useState(unavailableInitially);
  const imgRef = useRef(null);

  useEffect(() => {
    const nextUnavailable = isUnavailableImageUrl(src);
    setFailed(nextUnavailable);
    if (nextUnavailable && onFallback) {
      onFallback();
    }
  }, [src]);

  useEffect(() => {
    if (failed) return;
    const img = imgRef.current;
    if (!img || !img.complete) return;
    if (img.naturalWidth > 0) {
      if (onLoad) onLoad();
    } else {
      setFailed(true);
      if (onFallback) onFallback();
    }
  }, [src, failed]);

  if (failed) {
    if (variant === "hero") {
      return null;
    }

    if (variant === "member") {
      const initials = getInitials(fallbackTitle || alt);
      const isAmber = accent === "amber";
      return (
        <div
          role="img"
          aria-label={alt || fallbackTitle || "Member"}
          className={`w-full h-full flex flex-col items-center justify-center select-none px-2 text-center ${
            isAmber
              ? "bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 dark:from-amber-950/60 dark:via-slate-800 dark:to-orange-950/50 text-amber-800 dark:text-amber-300"
              : "bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 dark:from-emerald-950/60 dark:via-slate-800 dark:to-teal-950/50 text-emerald-800 dark:text-emerald-300"
          } ${fallbackClassName}`}
        >
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center font-extrabold text-lg tracking-wide shadow-sm border ${
              isAmber
                ? "bg-amber-500/15 dark:bg-amber-400/15 border-amber-300/60 dark:border-amber-700/60 text-amber-700 dark:text-amber-300"
                : "bg-emerald-500/15 dark:bg-emerald-400/15 border-emerald-300/60 dark:border-emerald-700/60 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {initials}
          </div>
          <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-75">
            <User className="w-3 h-3" />
            Raipurian
          </span>
        </div>
      );
    }

    const IconComponent = FallbackIcon || ImageIcon;
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || "Raipurian Club"}
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center text-white bg-gradient-to-br ${fallbackGradient} relative overflow-hidden select-none ${fallbackClassName}`}
      >
        <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-36 h-36 rounded-full bg-black/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center max-w-[85%]">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center mb-3 shadow-md">
            <IconComponent className="w-6 h-6 text-white" />
          </div>
          {(fallbackTitle || alt) && (
            <p className="font-bold text-sm sm:text-base text-white leading-snug line-clamp-2 drop-shadow-xs">
              {fallbackTitle || alt}
            </p>
          )}
          {fallbackSubtitle && (
            <p className="text-[11px] sm:text-xs text-white/80 mt-1 line-clamp-1">
              {fallbackSubtitle}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={loading}
      className={className}
      onLoad={onLoad}
      onError={(e) => {
        setFailed(true);
        if (onFallback) onFallback();
        if (onError) onError(e);
      }}
    />
  );
}
