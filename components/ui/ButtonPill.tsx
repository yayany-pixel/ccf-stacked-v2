"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { bookingReferenceHref, referenceRevision, subscribeBookingReference } from "@/lib/bookingReference";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "romanceCta";

export default function ButtonPill({
  href,
  children,
  variant = "secondary",
  className,
  full,
  trackingData
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  full?: boolean;
  trackingData?: {
    activityName: string;
    city: string;
  };
}) {
  useSyncExternalStore(subscribeBookingReference, referenceRevision, () => 0);
  const referencedHref = bookingReferenceHref(href);
  const base =
    "btn-interactive inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/20";

  const styles: Record<Variant, string> = {
    primary: "bg-btn !text-btn-text border-0     text-primary shadow-lg shadow-soft hover:shadow-soft",
    secondary: "border border-border bg-surface-secondary text-primary/85 hover:bg-surface-secondary",
    ghost: "border border-border bg-transparent text-primary/75 hover:bg-surface-secondary",
    romanceCta: "bg-btn !text-btn-text font-serif px-8 py-3 text-base font-light tracking-wider border border-border     text-primary shadow-lg shadow-soft backdrop-blur-sm hover:shadow-xl hover:shadow-soft hover:-translate-y-0.5 hover:border-border active:translate-y-0 transition-all duration-300 focus:ring-purple-300/40"
  };

  // Check if external link (starts with http)
  const isExternal = href.startsWith('http');


  return (
    <Link
      href={referencedHref}
      className={cn(base, styles[variant], full ? "w-full" : "", className)}
      data-class-name={trackingData?.activityName}
      data-city={trackingData?.city}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </Link>
  );
}

