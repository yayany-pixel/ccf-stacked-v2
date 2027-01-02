"use client";

import { usePathname } from "next/navigation";
import { menuFor } from "@/lib/studio/menu";
import Header from "./Header";

/** These sections carry a header of their own. */
const OWN_HEADER = ["/teach", "/analytics"];

/** The same header on every inner page. Class pages used to have neither a logo nor a menu. */
export default function SiteHeader() {
  const pathname = usePathname() ?? "/", city = pathname.split("/").includes("eugene") ? "eugene" : "chicago";
  if (OWN_HEADER.some(path => pathname === path || pathname.startsWith(path + "/"))) return null;
  return <Header city={city} links={menuFor(city)} />;
}
