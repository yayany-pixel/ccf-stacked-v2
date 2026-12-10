"use client";

import { useEffect } from "react";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import { CLICK_BATCH_SIZE, clickDestination, clickPage, type SiteClick } from "@/lib/siteClicks";

const CONTROL = "a[href],button,summary,input,select,textarea,label,[role=button],[role=link],[role=tab]";

function contextOf(target: Element): string {
  const section = target.closest<HTMLElement>("[data-click-section]")?.dataset.clickSection;
  if (section) return section;
  if (target.closest("nav")) return "navigation";
  if (target.closest("header")) return "header";
  if (target.closest("footer")) return "footer";
  if (target.closest("form")) return "form";
  return "page";
}

export default function SiteClicks() {
  useEffect(() => {
    let clicks: SiteClick[] = [];
    let timer: number | undefined;

    const flush = () => {
      window.clearTimeout(timer);
      timer = undefined;
      const batch = clicks;
      clicks = [];
      if (!batch.length || !currentPrivacyPreferences().analytics) return;
      const body = JSON.stringify({ clicks: batch });
      if (navigator.sendBeacon?.("/api/site-clicks", new Blob([body], { type: "application/json" }))) return;
      void fetch("/api/site-clicks", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    };

    const capture = (event: MouseEvent) => {
      if (!event.isTrusted || !currentPrivacyPreferences().analytics || !(event.target instanceof Element)) return;
      if (event.type === "auxclick" && event.button !== 1) return;
      const element = event.target;
      if (element.closest("[data-click-private]")) return;
      const control = element.closest<HTMLElement>(CONTROL);
      // The native click forwarded from a label is recorded on its associated field.
      if (control instanceof HTMLLabelElement && control.control) return;
      const link = control instanceof HTMLAnchorElement ? control : null;
      const id = control?.dataset.clickId;
      const kind = link ? "link" : control?.matches("button,[role=button],[role=tab]") ? "button"
        : control?.matches("summary") ? "disclosure" : control ? "field" : "surface";
      clicks.push({
        page: clickPage(location.pathname),
        section: contextOf(element),
        action: id ?? (link?.hasAttribute("data-analytics-booking") ? "book" : kind),
        activity: element.closest<HTMLElement>("[data-activity]")?.dataset.activity ?? null,
        target: link ? clickDestination(link.getAttribute("href") ?? "", location.origin) : null,
      });
      if (clicks.length >= CLICK_BATCH_SIZE) flush();
      else timer ??= window.setTimeout(flush, 1250);
    };

    const onVisibility = () => { if (document.visibilityState === "hidden") flush(); };
    const onPrivacyChange = () => { if (!currentPrivacyPreferences().analytics) { clicks = []; flush(); } };
    document.addEventListener("click", capture, true);
    document.addEventListener("auxclick", capture, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    window.addEventListener(PRIVACY_EVENT, onPrivacyChange);
    return () => {
      document.removeEventListener("click", capture, true);
      document.removeEventListener("auxclick", capture, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener(PRIVACY_EVENT, onPrivacyChange);
      window.clearTimeout(timer);
    };
  }, []);
  return null;
}
