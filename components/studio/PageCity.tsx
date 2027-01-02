"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { StudioCity } from "@/lib/studio/schedule";

/**
 * Which studio the page on screen is about, for the header above it. Most
 * addresses say so themselves. A class page with a studio switch and a page for
 * one session do not, so they tell it here.
 */
let city: StudioCity | null = null;
const listeners = new Set<() => void>();
const set = (next: StudioCity | null) => { if (next !== city) { city = next; listeners.forEach(listener => listener()); } };

export function usePageCity(): StudioCity | null {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, () => city, () => null);
}

export default function PageCity({ city: about }: { city: StudioCity }) {
  useEffect(() => { set(about); return () => set(null); }, [about]);
  return null;
}
