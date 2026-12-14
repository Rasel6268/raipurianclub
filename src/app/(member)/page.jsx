// app/page.js
"use client";

import Hero2 from "@/components/Hero2";
import LifetimeMembership from "@/components/LifetimeMembership";
import MissionVision from "@/components/MissionVision";
import UpcomingEvents from "@/components/UpcomingEvents";

import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-fade-in-up");
        }
      });
    }, observerOptions);

    const sections = document.querySelectorAll(".scroll-animate");
    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen">
      <Hero2 />
      <UpcomingEvents />
      <MissionVision />
      <LifetimeMembership />
    </div>
  );
}
