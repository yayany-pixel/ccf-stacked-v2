"use client";

import { useEffect, useRef, type RefObject } from "react";
import { metaContent, trackCardView } from "@/lib/analytics";
import { trackMetaViewContent } from "@/lib/metaPixel";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import type { StudioCity, StudioClass } from "@/lib/studio/schedule";

export function trackingFor(item: StudioClass, city: StudioCity, position: number, list: string) {
  return {
    city, class_name: item.title, class_id: String(item.id), appointment_type_id: String(item.id), class_category: item.craft,
    card_position: position, item_list_name: `${list} - ${STUDIO_LOCATIONS[city].label} Workshops`, displayed_price: item.price ?? undefined, mode: "in_studio",
  };
}

/** Counts a class as seen once a quarter of it has been on screen, and only with consent. */
export function useCardView(ref: RefObject<HTMLElement>, params: ReturnType<typeof trackingFor>) {
  const seen = useRef<string | null>(null);
  const latest = useRef(params);
  latest.current = params;
  const key = params.city + ":" + params.class_id;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let visible = false;
    const record = () => {
      if (currentPrivacyPreferences().analytics) {
        if (seen.current !== key) { seen.current = key; trackCardView(latest.current); }
      } else trackMetaViewContent(metaContent(latest.current));
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) record(); }, { threshold: 0.25 });
    const consent = () => { if (!currentPrivacyPreferences().analytics) seen.current = null; if (visible) record(); };
    observer.observe(node);
    window.addEventListener(PRIVACY_EVENT, consent);
    window.addEventListener("ccf-meta-consent", consent);
    return () => { observer.disconnect(); window.removeEventListener(PRIVACY_EVENT, consent); window.removeEventListener("ccf-meta-consent", consent); };
  }, [ref, key]);
}
