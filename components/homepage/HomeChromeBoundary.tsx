"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** The homepages and invitations draw their own header and footer. */
export default function HomeChromeBoundary({ children }: { children: ReactNode }) {
  const pathname = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  return ["/", "/chicago", "/eugene"].includes(pathname) || pathname.startsWith("/yes/") ? null : <>{children}</>;
}
