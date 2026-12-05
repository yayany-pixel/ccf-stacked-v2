"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { cityBookingUrl } from "@/lib/booking";

export default function StickyBookingCTA() {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedCity, setSelectedCity] = useState<"chicago" | "eugene">("chicago");

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky CTA after scrolling 600px
      setIsVisible(window.scrollY > 600);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isVisible) return null;

  const bookingUrl = cityBookingUrl(selectedCity);

  return (
    <div className="fixed bottom-4 right-4 z-40 hidden md:block">
      <div className="shimmer-drift rounded-2xl border border-border p-4 shadow-2xl shadow-soft backdrop-blur-xl">
        <div className="text-xs font-semibold uppercase tracking-wide text-primary/60">Book a Class</div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => setSelectedCity("chicago")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
              selectedCity === "chicago"
                ? "bg-btn text-primary shadow-lg shadow-soft"
                : "bg-surface-secondary text-primary/70 hover:bg-surface-secondary"
            }`}
          >
            Chicago
          </button>
          <button
            onClick={() => setSelectedCity("eugene")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
              selectedCity === "eugene"
                ? "bg-surface-secondary text-primary shadow-lg shadow-soft"
                : "bg-surface-secondary text-primary/70 hover:bg-surface-secondary"
            }`}
          >
            Eugene
          </button>
        </div>
        <Link
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 block rounded-lg px-4 py-2 text-center text-sm font-semibold text-primary shadow-lg shadow-soft transition-all hover:shadow-xl hover:shadow-soft"
        >
          View Calendar
        </Link>
      </div>
    </div>
  );
}
