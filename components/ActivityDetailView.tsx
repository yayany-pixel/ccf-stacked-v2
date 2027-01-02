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
import PageCity from "@/components/studio/PageCity";
import type { NextTimes as Times } from "@/lib/studio/nextTimes";
import ClassBody, { eachPrice } from "@/components/studio/ClassBody";
import { spokenLength } from "@/lib/studio/schedule";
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
  firstTimes,
  minutes = {},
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
  /** Sent with the page, so that the next times can be booked before any script has run. */
  firstTimes?: Promise<Times | null>;
  /** Length of the class in each studio, from Acuity. */
  minutes?: Partial<Record<CityParam, number>>;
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
    admissionUnit === "for two" ? "One ticket covers two people" :
    admissionUnit === "per person" || !/date night|vip/i.test(activity.title) ? "One person per ticket" : "Confirm ticket coverage at checkout";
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

  const shownPrice = eachPrice(displayPricing.displayPrice, activity.title);
  const nextTimes = (ask: boolean) => !pricing.variants?.length && <NextTimes sources={calendarSources} city={preferredCity} title={activity.title} category={activity.categoryLabel} first={firstTimes} ask={ask} />;
  const facts: [string, string][] = [
    ["Duration", minutes[preferredCity] ? spokenLength(minutes[preferredCity]!) : activity.duration],
    ["Ticket", admissionText],
    ["Drinks", allowsByob ? "BYOB. Alcohol for guests 21 and over." : familyClass ? "Alcohol-free kids and family session." : "Live online. Join from home."],
    ...practicalInfo.map((info): [string, string] => [info.label, info.label === "Location" && (isDateNight || activity.slug === "ceramic-chess") ? STUDIO_LOCATIONS[preferredCity].address : info.text]),
  ];

  return (
    <>
      <PageCity city={preferredCity} />
      {!hasCalendar && !Object.values(pricing.destinations).some(Boolean) && <p role="status" className="mx-auto my-4 max-w-3xl px-5 text-center text-sm text-primary">This workshop’s registration is not currently verified. <Link href="/events" className="underline">Browse current workshops</Link> or <a href="mailto:support@colorcocktailfactory.com" className="underline">contact the studio</a>.</p>}
      <nav className={hero.crumbs} aria-label="Breadcrumb"><ol><li><Link href="/" prefetch={false}>Home</Link></li><li><Link href="/activities" prefetch={false}>Classes</Link></li><li aria-current="page">{activity.title}</li></ol></nav>

      {/* The class, what it costs, and the next times to book, before anything else. */}
      <section ref={top} className={hero.hero} aria-labelledby="class-title">
        <div className={hero.photo}>
          <Image src={photo.path} alt={photo.alt} width={photo.width ?? 1200} height={photo.height ?? 900} priority sizes="(min-width: 1000px) 58vw, 100vw" style={{ objectPosition: photo.focalPosition || "center" }} />
        </div>
        <div className={hero.panel}>
          <h1 id="class-title">{activity.heroTitle}</h1>
          <p className={hero.price}>
            {!isDateNight && displayPricing.wasPrice && displayPricing.displayPrice !== "See price at checkout" && <del aria-label="Original price">${displayPricing.wasPrice}</del>}
            <strong>{shownPrice}</strong>
            {!isDateNight && displayPricing.isFlashSale ? <span>{displayPricing.flashSaleLabel || "Current promotion"}</span> : !isDateNight && admissionNote && <span>{admissionNote}</span>}
          </p>
          {nextTimes(true)}
          {pricing.variants && pricing.variants.length > 1 && <ul className={hero.options}>{pricing.variants.map(option => <li key={option.id}>
            <span><b>{option.title}</b>{eachPrice(option.formattedPrice, `${activity.title} ${option.title}`)}</span><a href={option.bookingUrl} className="book-button">Book</a></li>)}</ul>}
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
            {allowsByob ? <li>Bring your own bottle, 21 and over</li> : familyClass ? <li>Alcohol-free</li> : null}
          </ul>
        </div>
        {activity.secondaryImage && <WorkshopCardPhoto photo={activity.secondaryImage} className={hero.second} sizes="(min-width: 1000px) 480px, 100vw" />}
      </section>

      <ActivityCalendar sources={calendarSources} preferredCity={preferredCity} onCityChange={setPreferredCity} />
      {terrariumArticles}
      {activity.slug === "mosaic" && (
        <div className="mx-auto max-w-5xl px-6 mt-8"><MosaicTrivetFeature /></div>
      )}

      <ClassBody activity={activity} city={preferredCity} facts={facts} related={relatedActivities.slice(0, 4)} guides={[...relatedGuides, ...visibleLocalGuides]}
        showFinishing={Boolean(activity.isPottery && !activity.finishingIncluded)} includesInstruction={activity.slug !== "open-studio"}
        end={<section className={hero.again} aria-labelledby="again-title">
          <h2 id="again-title">{isDateNight ? "Pick a night" : "Pick a time"}</h2>
          <p>{activity.title}, {shownPrice}</p>
          {nextTimes(false)}
          <div className={hero.actions}><button type="button" onClick={openBooking} className={pricing.variants?.length ? "book-button" : hero.more} {...bookingAttributes}>{pricing.variants?.length ? "See dates and book" : "All dates"}</button>
            {giftContext && <Link href={giftContext.href} className={hero.more} onClick={() => trackEvent("cta_click", {
              event_category: "CTA", cta_location: "Activity Detail Bottom Banner", cta_text: giftContext.label, cta_type: "secondary",
              city: giftContext.city, class_name: activity.title, class_id: activity.slug,
            })}>{giftContext.label}</Link>}</div>
        </section>} />

      {/* Mobile Sticky Booking Bar */}
      <div data-calendar-shortcut="" className={hero.bar} hidden={!pastHero}>
        <p><b>{activity.title}</b><span>{shownPrice}</span></p>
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
