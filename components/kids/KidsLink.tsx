"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { CityParam } from "@/lib/config";
import { trackEvent } from "@/lib/analytics";

export function KidsLink({ href, children, className, city }: { href: string; children: ReactNode; className?: string; city?: CityParam }) {
  return <Link href={href} className={className} onClick={() => trackEvent("kids_cta_click", { city: city ?? "global", link_url: href, placement: "kids_campaign" })}>{children}</Link>;
}
