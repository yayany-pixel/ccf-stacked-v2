"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isKidsPath } from "@/lib/kids";

/** The kids pages have a header and footer of their own. Kept apart from them, so that their styles stay there too. */
export default function HideOnKids({ children }: { children: ReactNode }) {
  return isKidsPath(usePathname() ?? "") ? null : <>{children}</>;
}
