"use client";

import { useEffect, useState } from "react";
import type { StudioCity } from "@/lib/studio/schedule";

/**
 * Somebody sent an invitation and is waiting for an answer. Their own phone
 * remembers which class and time, so that the yes still has a Book button when
 * they come back. Nothing is sent anywhere.
 */
export type Asked = { id: number; ms: number; city: StudioCity };
const KEY = "ccf-asked", CHANGED = "ccf-asked";

export function rememberAsked(asked: Asked | null) {
  try { if (asked) localStorage.setItem(KEY, JSON.stringify(asked)); else localStorage.removeItem(KEY); } catch { /* private window */ }
  window.dispatchEvent(new Event(CHANGED));
}

export function useAsked(city: StudioCity, now: number): Asked | null {
  const [asked, setAsked] = useState<Asked | null>(null);
  useEffect(() => {
    const read = () => {
      try {
        const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Asked | null;
        setAsked(value && Number.isInteger(value.id) && Number.isFinite(value.ms) && (value.city === "chicago" || value.city === "eugene") ? value : null);
      } catch { setAsked(null); }
    };
    read();
    window.addEventListener(CHANGED, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(CHANGED, read); window.removeEventListener("storage", read); };
  }, []);
  return asked && asked.city === city && asked.ms > now ? asked : null;
}
