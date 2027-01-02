"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The homepage has its own quiet footer and in-page private-party invitation. */
export default function HomeChromeBoundary({ children }: { children: ReactNode }) {
  const pathname = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  return ["/", "/chicago", "/eugene", "/design-preview/frame"].includes(pathname) || pathname.startsWith("/yes/") ? null : <>{children}</>;
}

export function HideOnDesignPreview({ children }: { children: ReactNode }) {
  return usePathname()?.startsWith("/design-preview") ? null : <>{children}</>;
}
