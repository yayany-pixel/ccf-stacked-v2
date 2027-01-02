import type { ReactNode } from "react";

/**
 * This used to hide its content until it scrolled into view, and hide it again
 * afterwards: blank panels for anyone who scrolls fast, and nothing at all
 * without JavaScript. The content is now simply there.
 */
export default function Reveal({ children, className = "" }: {
  children: ReactNode; className?: string; delay?: number; once?: boolean;
  variant?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "scale" | "rotate";
}) {
  return className ? <div className={className}>{children}</div> : <div>{children}</div>;
}
