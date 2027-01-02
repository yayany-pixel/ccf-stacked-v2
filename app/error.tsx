"use client";

import { useEffect } from "react";
import Link from "next/link";
import Lost from "@/components/studio/Lost";
import { STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/studio/proof";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Error boundary caught:", error); }, [error]);
  return <Lost title="That one collapsed.">
    <p>Something went wrong on our side, not yours. Trying again usually works. If you were booking, call <a href={STUDIO_PHONE.href}>{STUDIO_PHONE.shown}</a> or write to <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>.</p>
    {process.env.NODE_ENV === "development" && <pre>{error.message}</pre>}
    <nav aria-label="What next"><button type="button" onClick={reset}>Try again</button><Link href="/">Go to the homepage</Link></nav>
  </Lost>;
}
