"use client";

import { ActivityCard } from "./HomePageClient";
import ClassCarousel from "./homepage/ClassCarousel";
import AdultWorkshopsCard from "./homepage/AdultWorkshopsCard";
import { useMemo } from "react";
import { studioPickRank } from "@/lib/homepage/artwork";
import { matchesClassFilter, matchesWorkshopDate, isAdultOnly, matchesWorkshopAudience } from "@/lib/workshopFilters";
import type { HomepageData } from "@/lib/homepage/types";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import styles from "./HomePageClient.module.css";

/** Same cards as the home page, one card per appointment type on Events.
 * Unlike the date timeline, the catalog includes unscheduled workshops. */
export default function EventsCatalog({ data, city, category, when, budget, audience, byob, query }: {
  data: HomepageData; city: string; category: string; when?: string; budget?: string; audience?: string; byob?: string; query?: string;
}) {
  const now = Date.parse(data.checkedAt);
  const activities = useMemo(() => {
    const words = (query || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
    return data.activities.filter(item => item.offeringState === "active" && item.image)
      .filter(item => city === "all" || item.city === city.toLowerCase() || (city.toLowerCase() === "virtual" && item.city === "online"))
      .filter(item => matchesClassFilter(item, category) && (budget !== "1" || item.currentPrice !== null && item.currentPrice < 40)
        && matchesWorkshopAudience(item, audience) && (audience !== "online" || item.city === "online")
        && (byob !== "1" || item.byob) && words.every(word => `${item.title} ${item.acuityTitle} ${item.description} ${item.listingDescription ?? ""}`.toLowerCase().includes(word)))
      .map(item => {
        const zone = STUDIO_LOCATIONS[item.city === "eugene" ? "eugene" : "chicago"].timeZone;
        const upcomingSessions = (item.filterSessions ?? []).filter(time => matchesWorkshopDate(time, when || "any", now, zone)).slice(0,3);
        return { ...item, upcomingSessions, nextAvailability: upcomingSessions[0] ?? null };
      }).filter(item => !when || when === "any" || item.upcomingSessions.length > 0)
      .sort((a,b) => studioPickRank(a) - studioPickRank(b) || a.priority - b.priority || a.appointmentTypeId - b.appointmentTypeId);
  }, [data, city, category, when, budget, audience, byob, query, now]);
  const showAdultCard = (!audience || audience === "any") && (category === "all" || category === "All classes") && (!when || when === "any") && budget !== "1" && byob !== "1" && !query?.trim() && data.activities.some(item => item.offeringState === "active" && isAdultOnly(item) && (city === "all" || item.city === city.toLowerCase()));
  const cards = activities.map((item, index) => <ActivityCard key={item.appointmentTypeId} activity={item} position={index+1} city={item.city === "eugene" ? "eugene" : "chicago"} now={now} placement="Events" />);
  const cardCount = cards.length + (showAdultCard ? 1 : 0);
  return <section aria-labelledby="workshop-catalog-heading" className={`${styles.home} rounded-2xl p-4 mb-10`}>
    <div className="mb-4 space-y-2">
      <h2 id="workshop-catalog-heading">{audience === "adults" ? "Explore adult workshops" : "Explore all workshops"}</h2>
      <p>All public classes from Acuity, including classes with no upcoming sessions. {activities.length} matching workshops.</p>
    </div>
    {cardCount ? <ClassCarousel count={cardCount} resetKey={[city,category,when,budget,audience,byob,query].join(":")}>
      {cards.slice(0, 6)}{showAdultCard && <AdultWorkshopsCard city={city} />}{cards.slice(6)}
    </ClassCarousel> : <p>No public workshops match these filters. Try another location or category.</p>}
  </section>;
}
