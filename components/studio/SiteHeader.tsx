"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { menuFor } from "@/lib/studio/menu";
import type { StudioCity } from "@/lib/studio/schedule";
import Header from "./Header";
import { usePageCity } from "./PageCity";

/** These sections carry a header of their own. */
const OWN_HEADER = ["/teach", "/analytics"];

/** The same header on every inner page. Class pages used to have neither a logo nor a menu. */
export default function SiteHeader() {
  const pathname = usePathname() ?? "/", told = usePageCity();
  const [asked, setAsked] = useState<StudioCity | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search), value = (params.get("city") ?? params.get("location") ?? "").toLowerCase();
    setAsked(value === "eugene" || value === "chicago" ? value : null);
  }, [pathname]);
  const city = told ?? asked ?? (pathname.split("/").includes("eugene") ? "eugene" : "chicago");
  if (OWN_HEADER.some(path => pathname === path || pathname.startsWith(path + "/"))) return null;
  return <Header city={city} links={menuFor(city)} />;
}
