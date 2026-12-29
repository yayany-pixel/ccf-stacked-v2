"use client";
import StudioSymbol from "@/components/StudioSymbol";

import { trackEvent } from "@/lib/analytics";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

interface PrivatePartyCTAProps {
  variant?: "header" | "footer" | "sticky";
  className?: string;
}

/**
 * Global Private Party Request CTA
 * Tracks clicks via Google Analytics if available
 */
export default function PrivatePartyCTA({ variant = "header", className = "" }: PrivatePartyCTAProps) {
  const pathname = usePathname();
  const destination = pathname === "/" ? "#private-party" : "/private-events";
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (variant === "sticky") {
      // Show sticky button after scrolling 100px
      const handleScroll = () => {
        setIsVisible(window.scrollY > 100);
      };
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    } else {
      setIsVisible(true);
    }
  }, [variant]);

  const handleClick = () => {
    trackEvent("private_party_cta_click", {placement:variant});
  };

  if (!isVisible || ((pathname === "/" || pathname === "/gift-cards" || pathname === "/workshops/chicago/van-gogh" || pathname === "/valentines-night" || pathname === "/online-terrarium-workshop" || pathname.startsWith("/online-terrarium-workshop/") || pathname === "/online-mosaic-workshop" || pathname.startsWith("/online-mosaic-frame-workshop") || pathname === "/online-bonsai-workshop" || pathname.startsWith("/online-bonsai-workshop/")) && variant === "sticky")) return null;

  // Header variant (compact)
  if (variant === "header") {
    return (
      <Link
        href={destination}
        onClick={handleClick}
        data-analytics-private-party="true"
        className={`inline-flex items-center gap-2 rounded-full border border-border bg-btn/10 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-btn/20 ${className}`}
        aria-label="Request a private party"
      >
        <span className="hidden sm:inline"><StudioSymbol symbol="🎉" /></span>
        <span>Private Party</span>
      </Link>
    );
  }

  // Footer variant (prominent)
  if (variant === "footer") {
    return (
      <div className={`text-center ${className}`}>
        <Link
          href={destination}
          onClick={handleClick}
        data-analytics-private-party="true"
          className="inline-flex items-center gap-3 rounded-2xl border border-border px-8 py-4 text-lg font-bold transition hover:scale-105 hover:border-border"
          aria-label="Plan Your Private Event"
        >
          <span className="text-2xl"><StudioSymbol symbol="🎉" /></span>
          <span>Plan Your Private Event →</span>
        </Link>
        <p className="mt-3 text-sm text-primary/60">
          Team building • Birthdays • Bachelorettes • Corporate events
        </p>
      </div>
    );
  }

  // Sticky mobile button (bottom-right)
  if (variant === "sticky") {
    return (
      <div
        data-calendar-shortcut=""
        className={`fixed bottom-6 right-6 z-40 animate-bounce ${className}`}
        style={{ animation: "bounce 2s infinite" }}
      >
        <Link
          href={destination}
          onClick={handleClick}
        data-analytics-private-party="true"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-border text-2xl shadow-2xl transition hover:scale-110 sm:h-auto sm:w-auto sm:gap-2 sm:px-6 sm:py-3"
          aria-label="Request a private party"
        >
          <span><StudioSymbol symbol="🎉" /></span>
          <span className="hidden text-sm font-bold sm:inline">Private Party</span>
        </Link>
      </div>
    );
  }

  return null;
}
