"use client";

import MosaicTrivetFeature from "@/app/online-mosaic-workshop/WorkshopFeature";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import TagPill from "@/components/ui/TagPill";
import Reveal from "@/components/motion/Reveal";
import ActivityCalendar from "@/components/ActivityCalendar";
import type { ActivitySource } from "@/lib/activitySchedule";
import LocationModal from "@/components/LocationModal";

import PotteryFinishingSection from "@/components/PotteryFinishingSection";
import type { ActivityDetail } from "@/lib/activityRegistry";
import { isKidsFamily, isStudioByob } from "@/lib/workshopFilters";
import type { ActivityPricing } from "@/lib/pricing";
import type { CityParam } from "@/lib/config";
import { getClassGiftingContext } from "@/lib/gifts";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { trackEvent } from "@/lib/analytics";
import NextTimes from "@/components/studio/NextTimes";
import hero from "@/components/studio/ClassHero.module.css";

export type RelatedActivityWithPrice = ActivityDetail & {
  displayPrice: string;
  wasPrice?: number | null;
  hasSaleBadge?: boolean;
};

export type RelatedGuideCard = {
  slug: string;
  title: string;
  description: string;
};

export type RelatedLocalGuideCard = RelatedGuideCard & {
  city: "chicago" | "eugene" | null;
};

export default function ActivityDetailView({
  activity,
  photosByCity,
  pricing,
  relatedActivities = [],
  relatedGuides = [],
  relatedLocalGuides = [],
  initialCity,
  calendarSources,
  terrariumArticles,
}: {
  activity: ActivityDetail;
  photosByCity?: Record<CityParam, ActivityDetail["image"]>;
  pricing: ActivityPricing;
  relatedActivities?: RelatedActivityWithPrice[];
  relatedGuides?: RelatedGuideCard[];
  relatedLocalGuides?: RelatedLocalGuideCard[];
  initialCity?: CityParam;
  calendarSources: ActivitySource[];
  terrariumArticles: React.ReactNode;
}) {
  const isDateNight = activity.slug === "date-night-wheel";
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  // On phones a booking bar follows once the price and times at the top are out of sight.
  const top = useRef<HTMLElement>(null);
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    if (!top.current) return;
    const observer = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  const availableCities = useMemo<CityParam[]>(() => {
    const cities = calendarSources.map(source => source.city).filter((city): city is CityParam => city !== "online");
    return cities.length > 0 ? cities : ["chicago"];
  }, [calendarSources]);

  const [preferredCity, setPreferredCity] = useState<CityParam>(
    initialCity && availableCities.includes(initialCity)
      ? initialCity
      : (availableCities[0] ?? "chicago"),
  );

  const photo = photosByCity?.[preferredCity] ?? activity.image;
  const isPilsenMugClass = activity.slug === "mug-and-bowl" && preferredCity === "chicago";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlCity = params.get("city") || params.get("location");
    if (
      (urlCity === "chicago" || urlCity === "eugene") &&
      availableCities.includes(urlCity)
    ) {
      setPreferredCity(urlCity);
      return;
    }
    try {
      const stored =
        localStorage.getItem("preferredCity") ||
        localStorage.getItem("ccf-city");
      if (
        (stored === "chicago" || stored === "eugene") &&
        availableCities.includes(stored)
      ) {
        setPreferredCity(stored);
      }
    } catch {}
  }, [availableCities]);

  // Keep the hero and booking card aligned with the selected city's live price.
  // Multi-option workshops retain their aggregate "From" pricing.
  const cityPrice = pricing.variants?.length ? undefined : pricing.destinations[preferredCity];
  const displayPricing = cityPrice ? {
    ...pricing,
    displayPrice: cityPrice.formattedPrice,
    wasPrice: cityPrice.wasPrice,
    hasSaleBadge: cityPrice.wasPrice !== null || Boolean(cityPrice.isFlashSale),
    isFlashSale: cityPrice.isFlashSale,
    flashSaleLabel: cityPrice.flashSaleLabel,
  } : pricing;

  // Admission must agree with the selected booking product, not a static date-night label.
  const familyClass = isKidsFamily({ title: activity.title, category: activity.category, appointmentTypeId: activity.destinations[preferredCity]?.appointmentTypeId });
  const allowsByob = isStudioByob({ title: activity.title, category: activity.category, kidsFamily: familyClass, city: activity.locationsOffered === "Live online" ? "online" : preferredCity });
  const practicalInfo = activity.practicalInfo.filter(info => !/byob|drink|alcohol/i.test(info.label));
  const admissionUnit = pricing.variants?.length ? null :
    (activity.slug === "glass-fusion" ? "per person" :
      isDateNight ? "for two" :
      (cityPrice ?? pricing.destinations.online)?.priceUnit);
  const admissionText = pricing.variants?.length ? "Varies by option" :
    admissionUnit === "for two" ? "Admits 2 Guests" :
    admissionUnit === "per person" ? "1 Participant" : "Confirm ticket coverage at checkout";
  const admissionNote = admissionUnit === "for two" ? "One ticket covers two people" :
    admissionUnit === "per person" ? "One ticket admits one participant" : null;

  // Server-render links for the city in the URL so search crawlers and users
  // receive Eugene-only content immediately, without waiting for hydration.
  const visibleLocalGuides = relatedLocalGuides
    .filter((guide) => guide.city === null || guide.city === preferredCity)
    .slice(0, 6);

  const giftContext = useMemo(
    () =>
      getClassGiftingContext(activity.slug, preferredCity, availableCities),
    [activity.slug, preferredCity, availableCities],
  );

  const hasCalendar = calendarSources.length > 0;
  const bookingAttributes = hasCalendar ? { "aria-controls": "class-calendar" } : { "aria-haspopup": "dialog" as const };
  const openBooking = () => {
    const calendar = document.getElementById("class-calendar");
    if (calendar) {
      calendar.focus({ preventScroll: true });
      calendar.scrollIntoView({ block: "start" });
      return;
    }
    if (!Object.values(pricing.destinations).some(Boolean)) {
      window.location.href = "/events";
      return;
    }
    setIsLocationModalOpen(true);
  };

  return (
    <>
      {!hasCalendar && !Object.values(pricing.destinations).some(Boolean) && <p role="status" className="mx-auto my-4 max-w-3xl px-5 text-center text-sm text-primary">This workshop’s registration is not currently verified. <Link href="/events" className="underline">Browse current workshops</Link> or <a href="mailto:support@colorcocktailfactory.com" className="underline">contact the studio</a>.</p>}
      {/* Top Breadcrumb Navigation */}
      <nav className="border-b border-border bg-background/20 px-6 py-3" aria-label="Breadcrumb">
        <div className="mx-auto max-w-7xl">
          <ol className="flex items-center gap-2 text-sm text-primary/60">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            </li>
            <li aria-hidden="true">→</li>
            <li>
              <Link href="/activities" className="hover:text-primary transition-colors">Activities</Link>
            </li>
            <li aria-hidden="true">→</li>
            <li className="text-primary/90 font-medium truncate" aria-current="page">{activity.title}</li>
          </ol>
        </div>
      </nav>

      {/* The class, what it costs, and the next times to book, before anything else. */}
      <section ref={top} className={hero.hero} aria-labelledby="class-title">
        <div className={hero.photo}>
          <Image src={photo.path} alt={photo.alt} width={photo.width ?? 1200} height={photo.height ?? 900} priority sizes="(min-width: 1000px) 58vw, 100vw" style={{ objectPosition: photo.focalPosition || "center" }} />
        </div>
        <div className={hero.panel}>
          <h1 id="class-title">{activity.heroTitle}</h1>
          <p className={hero.price}>
            {!isDateNight && displayPricing.wasPrice && displayPricing.displayPrice !== "See price at checkout" && <del aria-label="Original price">${displayPricing.wasPrice}</del>}
            <strong>{displayPricing.displayPrice}</strong>
            {!isDateNight && displayPricing.isFlashSale ? <span>{displayPricing.flashSaleLabel || "Current promotion"}</span> : !isDateNight && admissionNote && <span>{admissionNote}</span>}
          </p>
          {!pricing.variants?.length && <NextTimes id={activity.destinations[preferredCity]?.appointmentTypeId} city={preferredCity} title={activity.title} category={activity.categoryLabel} />}
          {pricing.variants && pricing.variants.length > 1 && <ul className={hero.options}>{pricing.variants.map(option => <li key={option.id}>
            <span><b>{option.title}</b>{option.formattedPrice}</span><a href={option.bookingUrl} className="book-button">Book</a></li>)}</ul>}
          <div className={hero.actions}>
            <button type="button" onClick={openBooking} className={pricing.variants?.length ? "book-button" : hero.more} {...bookingAttributes}>{pricing.variants?.length ? "See dates and book" : "All dates"}</button>
            {giftContext && <Link href={giftContext.href} className={hero.more} onClick={() => trackEvent("cta_click", {
              event_category: "CTA", cta_location: "Activity Detail Hero", cta_text: giftContext.label, cta_type: "secondary",
              city: giftContext.city, class_name: activity.title, class_id: activity.slug,
            })}>{giftContext.label}</Link>}
          </div>
        </div>
        <div className={hero.words}>
          <p>{isPilsenMugClass
            ? "Make a cup for your next coffee. In our Pilsen studio, you’ll shape a mug and a bowl by hand, then add your own handle, texture and details. Beginners are welcome at 1142 W. 18th St."
            : activity.heroDescription}</p>
          {isPilsenMugClass && <p>Want to try the wheel? <Link href="/activities/beginner-wheel?city=chicago">Explore beginner wheel throwing in Pilsen</Link></p>}
          <ul className={hero.facts}>
            <li>{isDateNight ? (preferredCity === "chicago" ? "Pilsen, Chicago" : "Eugene, Oregon") : activity.locationsOffered}</li>
            {(activity.minimumAge === 21 || activity.adultThemed) && <li>21+ adults only</li>}
            {activity.beginnerFriendly && <li>Beginners welcome</li>}
            {allowsByob ? <li>BYOB, alcohol 21+</li> : familyClass ? <li>Alcohol-free</li> : null}
          </ul>
        </div>
        {activity.secondaryImage && <WorkshopCardPhoto photo={activity.secondaryImage} className={hero.second} sizes="(min-width: 1000px) 480px, 100vw" />}
      </section>

      <ActivityCalendar sources={calendarSources} preferredCity={preferredCity} onCityChange={setPreferredCity} />
      {terrariumArticles}
      {activity.slug === "mosaic" && (
        <div className="mx-auto max-w-5xl px-6 mt-8"><MosaicTrivetFeature /></div>
      )}

      {/* Main Content Layout */}
      <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
        <div className="grid gap-16 lg:grid-cols-12">
          {/* Left Column: Details & Practical Info */}
          <div className="lg:col-span-8 space-y-16">
            {/* Value Highlights */}
            <section aria-labelledby="highlights-heading">
              <h2 id="highlights-heading" className="sr-only">Workshop Highlights</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {activity.valueCards.map((card, idx) => (
                  <Reveal key={idx} delay={idx * 80}>
                    <GlassCard className="p-5 h-full flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-accent">
                          {card.label}
                        </div>
                        <h3 className="mt-2 font-serif text-lg font-bold text-primary">
                          {card.title}
                        </h3>
                        <p className="mt-2 text-sm text-primary/70 leading-relaxed">
                          {card.body}
                        </p>
                      </div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            </section>

            {/* What You Make / The Experience */}
            <section aria-labelledby="experience-heading" className="space-y-6">
              <div className="border-b border-border pb-4">
                <h2 id="experience-heading" className="font-serif text-2xl sm:text-3xl font-bold text-primary">
                  The Experience
                </h2>
                <p className="mt-2 text-base text-primary/75">
                  What to expect when you step into the studio for {activity.title.toLowerCase()}.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {activity.theExperience.map((item, idx) => (
                  <div key={idx} className="rounded-2xl border border-border bg-surface-secondary p-6">
                    <h3 className="font-serif text-lg font-bold text-primary">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-primary/80">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {activity.isPottery && !activity.finishingIncluded && !isDateNight && (
              <PotteryFinishingSection includesInstruction={activity.slug !== "open-studio"} />
            )}

            {/* Key Practical Info Grid */}
            {!isDateNight && <section aria-labelledby="practical-heading" className="space-y-6">
              <div className="border-b border-border pb-4">
                <h2 id="practical-heading" className="font-serif text-2xl sm:text-3xl font-bold text-primary">
                  Good to Know
                </h2>
                <p className="mt-2 text-base text-primary/75">
                  Essential details about admission, timing, drinks, and studio location.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Duration */}
                <div className="flex items-start gap-4 rounded-2xl border border-border bg-surface-secondary p-5">
                  <div className="rounded-xl bg-btn/20 p-3 text-accent text-xl shrink-0">⏱️</div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-primary/50">Duration</div>
                    <div className="mt-1 font-semibold text-primary text-sm sm:text-base">{activity.duration}</div>
                  </div>
                </div>

                {/* Admission */}
                <div className="flex items-start gap-4 rounded-2xl border border-border bg-surface-secondary p-5">
                  <div className="rounded-xl bg-btn/20 p-3 text-accent text-xl shrink-0">🎟️</div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-primary/50">Admission</div>
                    <div className="mt-1 font-semibold text-primary text-sm sm:text-base">
                      {admissionText}
                    </div>
                  </div>
                </div>

                {/* Studio policy is independent of the workshop description. */}
                <div className="rounded-2xl border border-border bg-surface-secondary p-5"><div className="text-xs font-semibold uppercase tracking-wider text-primary/50">Drinks</div><p className="mt-1 text-sm font-semibold">{allowsByob ? "BYOB — alcohol for guests 21+ only." : familyClass ? "Alcohol-free kids and family session." : "Live online — join from home."}</p></div>
                {/* Practical Info Items */}
                {practicalInfo.map((info, idx) => (
                  <div key={idx} className="flex items-start gap-4 rounded-2xl border border-border bg-surface-secondary p-5">
                    <div className="rounded-xl bg-surface-secondary p-3 text-accent text-xl shrink-0">
                      {info.label.toLowerCase().includes("byob") ? "🍷" : "📍"}
                    </div>
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-primary/50">{info.label}</div>
                      <div className="mt-1 text-sm text-primary/80 leading-relaxed">
                        {activity.slug === "ceramic-chess" && info.label === "Location"
                          ? STUDIO_LOCATIONS[preferredCity].address : info.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>}

            {/* Included in Workshop */}
            <section aria-labelledby="included-heading" className="space-y-4">
              <h2 id="included-heading" className="font-serif text-xl sm:text-2xl font-bold text-primary">
                What&apos;s Included
              </h2>
              <div className="rounded-2xl border border-border bg-surface-secondary p-6">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {activity.included.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm text-primary/80">
                      <span className="text-accent font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* FAQs */}
            {activity.faqs.length > 0 && (
              <section aria-labelledby="faqs-heading" className="space-y-6">
                <div className="border-b border-border pb-4">
                  <h2 id="faqs-heading" className="font-serif text-2xl sm:text-3xl font-bold text-primary">
                    {isDateNight ? "Good to know" : "Frequently Asked Questions"}
                  </h2>
                </div>
                {isDateNight && <div className="space-y-4">
                  <details className="rounded-2xl border border-border bg-surface-secondary p-6">
                    <summary className="cursor-pointer font-semibold">What are the finishing options?</summary>
                    <div className="mt-5"><PotteryFinishingSection /></div>
                  </details>
                  <details className="rounded-2xl border border-border bg-surface-secondary p-6">
                    <summary className="cursor-pointer font-semibold">Timing, admission and studio details</summary>
                    <div className="mt-4 space-y-3 text-sm text-primary/75">
                      <p><strong>Duration:</strong> {activity.duration}</p>
                      <p><strong>Admission:</strong> {admissionText}</p><p><strong>Drinks:</strong> {allowsByob ? "BYOB — alcohol 21+ only." : "Alcohol-free"}</p>
                      {practicalInfo.map(info => <p key={info.label}><strong>{info.label}:</strong> {info.label === "Location" ? (preferredCity === "chicago" ? "Pilsen, Chicago — 1142 W. 18th St." : "Eugene, Oregon — 3295 Cross St.") : info.text}</p>)}
                    </div>
                  </details>
                </div>}
                <div className="space-y-4">
                  {activity.faqs.map((faq, idx) => isDateNight ? (
                    <details key={idx} className="rounded-2xl border border-border bg-surface-secondary p-6">
                      <summary className="cursor-pointer font-semibold">{faq.q}</summary>
                      <p className="mt-3 text-sm leading-relaxed text-primary/75">{faq.a}</p>
                    </details>
                  ) : (
                    <div key={idx} className="rounded-2xl border border-border bg-surface-secondary p-6">
                      <h3 className="font-serif text-base sm:text-lg font-bold text-primary">
                        {faq.q}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-primary/75">
                        {faq.a}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Article cluster: five guides that link back to this exact activity. */}
            {relatedGuides.length > 0 && (
              <section aria-labelledby="activity-guide-heading" className="space-y-6">
                <div className="border-b border-border pb-4">
                  <h2 id="activity-guide-heading" className="font-serif text-2xl sm:text-3xl font-bold text-primary">
                    Ideas, Techniques &amp; Inspiration
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-primary/70">
                    Get inspired before your workshop with practical tips, design ideas, and creative guides.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedGuides.map((guide) => (
                    <Link
                      key={guide.slug}
                      href={`/blog/${guide.slug}`}
                      className="group block rounded-2xl border border-border bg-surface-secondary p-5 transition hover:border-border hover:bg-surface-secondary"
                    >
                      <h3 className="font-serif text-lg font-bold leading-snug text-primary group-hover:text-accent">{guide.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-primary/70">{guide.description}</p>
                      <span className="mt-4 inline-block text-sm font-semibold text-accent group-hover:text-accent">Read guide →</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Curated, place-specific content beyond the five class technique articles */}
            {visibleLocalGuides.length > 0 && (
              <section aria-labelledby="activity-local-guides" className="space-y-5">
                <div className="border-b border-border pb-4">
                  <h2 id="activity-local-guides" className="font-serif text-2xl sm:text-3xl font-bold text-primary">
                    Plan a Creative Outing
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-primary/70">
                    Explore local itineraries, celebrations, and practical ways to make the most of your workshop.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {visibleLocalGuides.map((guide) => (
                    <Link
                      key={guide.slug}
                      href={`/blog/${guide.slug}`}
                      className="group rounded-2xl border border-border bg-surface-secondary p-5 transition hover:border-border hover:bg-surface-secondary"
                    >
                      <h3 className="font-serif text-lg font-bold text-primary group-hover:text-accent">{guide.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-primary/70">{guide.description}</p>
                      <span className="mt-3 inline-block text-sm font-semibold text-accent">Read local guide →</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Final CTA Banner */}
            <section className="rounded-3xl border border-border p-8 text-center sm:p-12">
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-primary">
                Ready to Create?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-base text-primary/80">
                {isDateNight ? `Make time for a little clay and a lot of laughter. Pick your date in ${preferredCity === "chicago" ? "Pilsen, Chicago" : "Eugene, Oregon"}.` : "Pick your studio location and reserve your spot in minutes. Direct studio booking with zero convenience fees."}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <button
                  type="button"
                  onClick={openBooking}
                  className="book-button"
                  {...bookingAttributes}
                >
                  See Dates &amp; Book →
                </button>
                {giftContext && (
                  <Link
                    href={giftContext.href}
                    onClick={() =>
                      trackEvent("cta_click", {
                        event_category: "CTA",
                        cta_location: "Activity Detail Bottom Banner",
                        cta_text: giftContext.label,
                        cta_type: "secondary",
                        city: giftContext.city,
                        class_name: activity.title,
                        class_id: activity.slug,
                      })
                    }
                    className="rounded-full border border-border bg-surface-secondary px-6 py-4 font-semibold text-primary transition hover:bg-white/15"
                  >
                    🎁 {giftContext.label} →
                  </Link>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Related Workshops & Navigation */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-8">
              {/* Quick Booking Box */}
              <GlassCard className="p-6 text-center border-border shadow-lg">
                <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Join A Session
                </div>
                <h3 className="mt-2 font-serif text-xl font-bold text-primary">
                  {activity.title}
                </h3>
                <div className="mt-2 text-sm text-primary/75 flex items-center justify-center gap-2">
                  {!isDateNight && displayPricing.wasPrice && displayPricing.displayPrice !== "See price at checkout" && (
                    <del className="text-primary/50 text-xs" aria-label="Original price">${displayPricing.wasPrice}</del>
                  )}
                  <span className="font-semibold text-accent">{displayPricing.displayPrice}</span>
                </div>
                {!isDateNight && displayPricing.hasSaleBadge && (
                  <div className="mt-2">
                    <span className="inline-block rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-[11px] font-bold text-accent">
                      ⚡ Limited-Time Sale
                    </span>
                  </div>
                )}
                {pricing.variants && pricing.variants.length > 1 ? (
                  <div className="mt-4 space-y-2 text-left">
                    {pricing.variants.map((v) => (
                      <div key={v.id} className="rounded-xl border border-border bg-surface-secondary p-3 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-primary">{v.title}</div>
                          <div className="text-[11px] font-bold text-accent">{v.formattedPrice}</div>
                        </div>
                        <a
                          href={v.bookingUrl}
                          className="rounded-lg bg-btn px-3 py-1.5 text-xs font-bold text-primary hover:bg-btn transition shrink-0"
                        >
                          Book →
                        </a>
                      </div>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openBooking}
                    className="book-button mt-5 w-full"
                    {...bookingAttributes}
                  >
                    See Dates &amp; Book →
                  </button>
                )}
                {giftContext && (
                  <Link
                    href={giftContext.href}
                    onClick={() =>
                      trackEvent("cta_click", {
                        event_category: "CTA",
                        cta_location: "Activity Detail Quick Box",
                        cta_text: giftContext.label,
                        cta_type: "secondary",
                        city: giftContext.city,
                        class_name: activity.title,
                        class_id: activity.slug,
                      })
                    }
                    className="mt-3 w-full inline-flex items-center justify-center rounded-xl border border-border bg-surface-secondary px-4 py-2.5 text-xs font-semibold text-primary/90 transition hover:bg-surface-secondary"
                  >
                    🎁 {giftContext.label}
                  </Link>
                )}
              </GlassCard>

              {/* Related Activities */}
              {relatedActivities.length > 0 && (
                <div>
                  <h3 className="font-serif text-xl font-bold text-primary">More Workshops</h3>
                  <p className="mt-1 text-sm text-primary/60">You might also enjoy</p>
                  <div className="mt-4 space-y-3">
                    {relatedActivities.slice(0, 4).map((related) => (
                      <Link
                        key={related.slug}
                        href={`/activities/${related.slug}`}
                        className="group block"
                      >
                        <GlassCard className="p-4 transition hover:border-border hover:bg-surface-secondary">
                          <div className="flex items-center gap-3">
                            <WorkshopCardPhoto
                              photo={related.image}
                              className="h-16 w-20 shrink-0 rounded-lg"
                              sizes="80px"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold text-accent uppercase tracking-wide">
                                  {related.categoryLabel}
                                </span>
                                {related.adultThemed && (
                                  <span className="rounded bg-red-500/30 px-1 py-0.5 text-[10px] font-bold text-red-800">
                                    18+
                                  </span>
                                )}
                              </div>
                              <h4 className="mt-1 text-sm font-semibold text-primary group-hover:text-accent transition">
                                {related.title}
                              </h4>
                              <p className="mt-0.5 text-xs text-primary/60">
                                {related.wasPrice && <del className="text-primary/40 mr-1">${related.wasPrice}</del>}
                                {related.displayPrice}
                              </p>
                            </div>
                            <span className="text-primary/40 group-hover:text-primary transition">→</span>
                          </div>
                        </GlassCard>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4">
                    <Link
                      href="/activities"
                      className="block text-center text-xs text-primary/60 hover:text-primary underline"
                    >
                      View all workshops →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Bar */}
      <div data-calendar-shortcut="" className={hero.bar} hidden={!pastHero}>
        <p><b>{activity.title}</b><span>{displayPricing.displayPrice}</span></p>
        <button type="button" onClick={openBooking} className="book-button" {...bookingAttributes}>Dates</button>
      </div>

      {/* Location Selection Panel (Modal) */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        activityTitle={activity.title}
        activitySlug={activity.slug}
        locations={pricing.destinations}
        variants={pricing.variants}
        minimumAge={activity.minimumAge}
        isAdultThemed={activity.adultThemed}
      />
    </>
  );
}
