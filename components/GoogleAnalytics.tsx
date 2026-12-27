"use client";
import Script from "next/script";
import { GOOGLE_BOOKING_READY } from "@/lib/bookingReference";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { reportWebVitals, trackPageView, safeUrl } from "@/lib/analytics";
import { currentPrivacyPreferences, googleConsentState, PRIVACY_EVENT, DENIED_PREFERENCES } from "@/lib/privacy";
let initialized = false;
let vitals = false;
let analyticsConfigured = false;
let adsConfigured = false;
function GoogleAnalyticsInner() {
  const path = usePathname();
  const search = useSearchParams();
  const ga = process.env.NEXT_PUBLIC_GA_ID_1;
  const ads = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  const [load, setLoad] = useState(false);
  const id = ga || ads;
  useEffect(() => {
    if (!id) return;
    window.dataLayer ||= [];
    window.gtag ||= function () {
      window.dataLayer!.push(arguments);
    };
    if (!initialized) {
      initialized = true;
      const initialPreferences = DENIED_PREFERENCES;
      window.gtag("consent", "default", {
        ...googleConsentState(initialPreferences),
        wait_for_update: 500,
      });
      window.gtag("js", new Date());
    }
    const sync = () => {
      const preferences = currentPrivacyPreferences();
      window.gtag!("consent", "update", googleConsentState(preferences));
      setLoad(Boolean((ga && preferences.analytics) || (ads && preferences.marketing)));
      if (ga && preferences.analytics && !analyticsConfigured) {
        analyticsConfigured = true;
        window.gtag!("config", ga, {
          send_page_view: false,
          page_location: safeUrl(window.location.href, true),
          page_referrer: safeUrl(document.referrer),
          allow_google_signals: false, linker: { domains: ["colorcocktailfactory.as.me"] },
        });
      }
      if (ads && preferences.marketing && !adsConfigured) {
        adsConfigured = true;
        window.gtag!("config", ads, { send_page_view: false, linker: { domains: ["colorcocktailfactory.as.me"] } });
      }
      if (ga && preferences.analytics) {
        trackPageView(window.location.href);
        const exp = document.documentElement.getAttribute("data-theme");
        if ((exp === "earthy" || exp === "cyberpunk") && !sessionStorage.getItem("exp_exposed")) {
          sessionStorage.setItem("exp_exposed", "true");
          window.gtag!("event", "experiment_impression", {
            test_name: "site_theme_v1",
            variant: exp,
            non_interaction: true
          });
        }
      }
      if (ga && preferences.analytics && !vitals) {
        vitals = true;
        import("web-vitals")
          .then((metrics) => {
            metrics.onCLS(reportWebVitals);
            metrics.onLCP(reportWebVitals);
            metrics.onINP(reportWebVitals);
            metrics.onFCP(reportWebVitals);
            metrics.onTTFB(reportWebVitals);
          })
          .catch(() => {});
      }
    };
    sync();
    window.addEventListener(PRIVACY_EVENT, sync);
    return () => window.removeEventListener(PRIVACY_EVENT, sync);
  }, [id, ga, ads, path, search]);
  return id && load ? (
    <Script
      id="google-tag"
      src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
      strategy="afterInteractive"
      onReady={() => { window.dispatchEvent(new Event(GOOGLE_BOOKING_READY)); }}
    />
  ) : null;
}
export default function GoogleAnalytics() {
  return (
    <Suspense fallback={null}>
      <GoogleAnalyticsInner />
    </Suspense>
  );
}
