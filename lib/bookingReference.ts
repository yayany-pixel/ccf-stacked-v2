import { currentPrivacyPreferences, PRIVACY_EVENT } from "./privacy";
import { metaMatchContext } from "./metaPixel";
import { browserOpenAIAttribution, OPENAI_READY } from "./openaiPixel";

type Reference = { reference: string; fieldId: string; refreshAt: number; marketing: boolean; analytics: boolean; contextKey: string; googleReady: boolean; gclid?: string | null };
let reference: Reference | null = null;
let knownFieldId: string | undefined;
let revision = 0;
let generation = 0;
let pending: Promise<void> | null = null;
let nextAttempt = 0;
export const GOOGLE_BOOKING_READY = "ccf-google-booking-ready";
const listeners = new Set<() => void>();
export const referenceRevision = () => revision;
export const subscribeBookingReference = (listener: () => void) => {
  listeners.add(listener); return () => { listeners.delete(listener); };
};
function changed() { revision++; listeners.forEach(listener => listener()); }

/** Only our Acuity scheduler and our server booking redirect may carry a reference. */
export function decorateBookingUrl(raw: string, value: Reference | null, origin: string, fieldId = value?.fieldId): string {
  try {
    const url = new URL(raw, origin);
    const internal = url.origin === origin && /^\/book\/(chicago|eugene|online)\//.test(url.pathname);
    const acuity = url.origin === "https://colorcocktailfactory.as.me" && !url.username && !url.password;
    if (!internal && !acuity) return raw;
    url.searchParams.delete("ccf_booking_ref");
    if (fieldId) url.searchParams.delete(`field:${fieldId}`);
    url.searchParams.delete("fbclid");
    if (value) url.searchParams.set(internal ? "ccf_booking_ref" : `field:${value.fieldId}`, value.reference);
    // gtag's configured cross-domain linker adds _gl at navigation time.
    if (!value?.analytics) url.searchParams.delete("_gl");
    if (!value?.marketing) {
      for (const key of ["gclid", "gbraid", "wbraid"]) url.searchParams.delete(key);
    } else if (value.gclid) url.searchParams.set("gclid", value.gclid);
    return raw.startsWith("/") && !raw.startsWith("//")
      ? url.pathname + url.search + url.hash : url.toString();
  } catch { return raw; }
}

export function bookingReferenceHref(raw: string): string {
  if (typeof window === "undefined") return raw;
  const preferences = currentPrivacyPreferences();
  const active = (preferences.analytics || preferences.marketing) && reference && reference.analytics === preferences.analytics && reference.marketing === preferences.marketing &&
    reference.refreshAt > Date.now() ? reference : null;
  return decorateBookingUrl(raw, active, window.location.origin, knownFieldId);
}

function googleValue(field: "client_id" | "session_id"): Promise<string | null> {
  return new Promise(resolve => {
    const ga = process.env.NEXT_PUBLIC_GA_ID_1;
    // @ts-ignore
    if (!ga || !window.gtag || !currentPrivacyPreferences().analytics) return resolve(null);
    let finished = false;
    const finish = (value: unknown) => {
      if (finished) return; finished = true; clearTimeout(timeout);
      resolve(typeof value === "string" || typeof value === "number" ? String(value) : null);
    };
    const timeout = window.setTimeout(() => finish(null), 1200);
    try {
      // @ts-ignore
      const get = window.gtag as unknown as
        (command: "get", id: string, field: string, callback: (value: unknown) => void) => void;
      get("get", ga, field, finish);
    } catch { finish(null); }
  });
}

function getGclid(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const click = new URLSearchParams(window.location.search).get("gclid");
    const saved = document.cookie.match(/(?:^|;)\s*_gcl_aw=([^;]+)/)?.[1].split(".").pop();
    return [click, saved].find(v => v && /^[A-Za-z0-9_-]{1,256}$/.test(v)) || null;
  } catch { return null; }
}

export async function refreshBookingReference(): Promise<void> {
  if (typeof window === "undefined") return;
  const preferences = currentPrivacyPreferences();
  if (!preferences.analytics && !preferences.marketing) return;
  const openai = browserOpenAIAttribution();
  // Only detect changes here. The issuer reads validated first-party cookies
  // from its own request, never raw Meta identifiers from a URL or POST body.
  const meta = preferences.marketing ? metaMatchContext() : null;
  const gclid = preferences.marketing ? getGclid() : null;
  const contextKey = JSON.stringify([openai, meta?.fbp, meta?.fbc, gclid]);
  if (reference && reference.refreshAt > Date.now() && reference.marketing === preferences.marketing &&
    reference.analytics === preferences.analytics && reference.contextKey === contextKey &&
    (!preferences.analytics || reference.googleReady)) return;
  if (pending) return pending;
  if (Date.now() < nextAttempt) return;
  nextAttempt = Date.now() + 900;
  const version = generation;
  pending = (async () => {
    const [clientId, sessionId] = await Promise.all([googleValue("client_id"), googleValue("session_id")]);
    if ((!clientId || !sessionId) && ((!openai && !meta) || (reference?.contextKey === contextKey && reference.refreshAt > Date.now()))) return;
    if (version !== generation) return;
    const response = await fetch("/.netlify/functions/booking-reference", {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, sessionId, marketing: preferences.marketing, openai }),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return;
    const data = await response.json();
    const current = currentPrivacyPreferences();
    if (version !== generation || (!current.analytics && !current.marketing) || current.marketing !== preferences.marketing || current.analytics !== preferences.analytics ||
      typeof data.reference !== "string" || !/^ccf1\.[A-Za-z0-9_-]{80,4096}$/.test(data.reference) ||
      typeof data.fieldId !== "string" || !/^\d+$/.test(data.fieldId) ||
      !Number.isFinite(data.refreshAt) || data.refreshAt <= Date.now()) return;
    knownFieldId = data.fieldId;
    reference = { reference: data.reference, fieldId: data.fieldId,
      refreshAt: Math.min(data.refreshAt, Date.now() + 20 * 60 * 1000), marketing: preferences.marketing,
      analytics: preferences.analytics, googleReady: Boolean(clientId && sessionId), contextKey, gclid };
    changed();
  })().catch(() => {}).finally(() => { if (version === generation) pending = null; });
  return pending;
}

/** Prepares links without delaying checkout or replacing existing click/age guards. */
export function startBookingReferences(): () => void {
  let active = true;
  const decorate = () => {
    if (!active) return;
    document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(link => {
      const raw = link.getAttribute("href");
      if (!raw) return;
      const href = bookingReferenceHref(raw);
      if (href !== raw) link.setAttribute("href", href);
    });
  };
  const consent = () => {
    generation++; reference = null; pending = null; nextAttempt = 0; changed();
    void refreshBookingReference();
  };
  const prepare = () => { decorate(); void refreshBookingReference(); };
  const ready = () => { nextAttempt = 0; void refreshBookingReference(); };
  const unsubscribe = subscribeBookingReference(decorate);
  const observer = new MutationObserver(decorate);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  window.addEventListener(PRIVACY_EVENT, consent);
  window.addEventListener(OPENAI_READY, ready);
  window.addEventListener(GOOGLE_BOOKING_READY, ready);
  window.addEventListener("pageshow", prepare);
  document.addEventListener("pointerdown", prepare, { passive: true, capture: true });
  document.addEventListener("pointerover", prepare, { passive: true });
  document.addEventListener("focusin", prepare);
  // Retry while the tags start, then refresh on interaction.
  let attempts = 0;
  const retry = window.setInterval(() => { prepare(); if (++attempts >= 12) clearInterval(retry); }, 1000);
  prepare();
  return () => {
    active = false; generation++; reference = null; pending = null; nextAttempt = 0; changed();
    clearInterval(retry); observer.disconnect(); unsubscribe();
    window.removeEventListener(PRIVACY_EVENT, consent);
    window.removeEventListener(OPENAI_READY, ready);
    window.removeEventListener(GOOGLE_BOOKING_READY, ready);
    window.removeEventListener("pageshow", prepare);
    document.removeEventListener("pointerdown", prepare, true);
    document.removeEventListener("pointerover", prepare);
    document.removeEventListener("focusin", prepare);
  };
}
