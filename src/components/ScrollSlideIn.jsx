"use client";

import { motion, useReducedMotion } from "framer-motion";

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

/**
 * Reusable Framer Motion scroll-triggered horizontal slide-in wrapper.
 *
 * IMPORTANT: Always add `overflow-x-hidden` (or `overflow-x-clip` if a section
 * contains `position: sticky` elements) on the immediate parent `<section>` or
 * wrapper container so off-axis `x: ±distance` starting positions never cause
 * horizontal scrollbars on mobile or desktop.
 *
 * @param {object} props
 * @param {import("react").ReactNode} props.children
 * @param {"left" | "right"} [props.direction="left"] - Edge to slide in from ("left" slides L→R, "right" slides R→L).
 * @param {number} [props.delay=0] - Transition delay in seconds.
 * @param {number} [props.distance=80] - Starting horizontal offset in pixels.
 * @param {boolean} [props.once=false] - Whether to animate only once (`false` repeats cleanly on scroll).
 * @param {number | "some" | "all"} [props.amount=0.25] - Portion of the element visible before triggering.
 * @param {string} [props.className=""] - Additional classes (put Tailwind grid col-span classes here).
 */
export default function ScrollSlideIn({
  children,
  direction = "left",
  delay = 0,
  distance = 80,
  once = false,
  amount = 0.25,
  className = "",
}) {
  const shouldReduceMotion = useReducedMotion();
  const offsetX = shouldReduceMotion
    ? 0
    : direction === "right"
      ? distance
      : -distance;

  return (
    <motion.div
      initial={{ x: offsetX, opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      viewport={{ once, amount }}
      transition={
        shouldReduceMotion
          ? { duration: 0.2, delay }
          : { duration: 0.75, delay, ease: SMOOTH_EASE }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
