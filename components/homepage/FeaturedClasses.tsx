"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BookingLink from "@/components/BookingLink";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { formatNextSession, priceLabel } from "@/lib/homepage/data";
import { workshopCover } from "@/lib/homepage/photos";
import type { FeaturedClass } from "@/lib/homepage/featured";
import type { HomepageCity } from "@/lib/homepage/types";
import styles from "../HomePageClient.module.css";

export default function FeaturedClasses({ classes, city, now }: { classes: FeaturedClass[]; city: HomepageCity; now: number }) {
  const showFirstCup = city === "chicago" && now >= Date.parse("2026-12-23T00:00:00-06:00")
    && now < Date.parse("2027-01-01T14:30:00-06:00");
  // This studio reservation has no public booking slot in the active catalog.
  const cards: (FeaturedClass | "first-cup")[] = classes.filter(({ activity }) =>
    !showFirstCup || ![101137400, 101838938].includes(activity.appointmentTypeId));
  if (showFirstCup) cards.splice(1, 0, "first-cup");
  if (!cards.length) return null;
  return (
    <section className={styles.featured} aria-labelledby="featured-title" data-click-section="featured-classes">
      <div className={styles.resultsHeading}>
        <h2 id="featured-title">Featured classes</h2>
        <a href="#classes" className={styles.textLink} data-click-id="all-classes">See all classes <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <div className={styles.featuredGrid} role="group" aria-label="Featured class cards" tabIndex={0}>
        {cards.map((card, index) => {
          if (card === "first-cup") return (
            <article key="first-cup" className={styles.featuredCard} data-appointment-id="101838938">
              <div className={styles.featuredPhoto}>
                {/* The cup occupies the bottom-left 512px square. Extend only the blue edges. */}
                <svg role="img" aria-label="Orange striped ceramic cup on a pottery wheel"
                  viewBox="-112 536 718 350" preserveAspectRatio="xMidYMid slice"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
                  <defs>
                    <image id="first-cup-sheet" href="/occasions/new-year.webp" width="1536" height="1024" />
                  </defs>
                  <svg x="-112" y="536" width="113" height="350" viewBox="0 536 8 350" preserveAspectRatio="none" overflow="hidden">
                    <use href="#first-cup-sheet" />
                  </svg>
                  <svg x="0" y="536" width="511" height="350" viewBox="0 536 511 350" overflow="hidden">
                    <use href="#first-cup-sheet" />
                  </svg>
                  <svg x="510" y="536" width="96" height="350" viewBox="504 536 6 350" preserveAspectRatio="none" overflow="hidden">
                    <use href="#first-cup-sheet" />
                  </svg>
                </svg>
                <span style={{ position: "absolute", top: 12, left: 12, padding: "6px 13px", borderRadius: 24,
                  background: "#842917", color: "white", fontSize: 14, fontWeight: 700 }}>Sold out</span>
              </div>
              <div className={styles.featuredBody}>
                <h3>First Cup of the Year</h3>
                <p>New Year’s Day · Fri, Jan 1 · 1 PM CST</p>
                <div className={styles.featuredAction}>
                  <strong style={{ display: "flex", alignItems: "center", minHeight: 44 }}>$55</strong>
                </div>
              </div>
            </article>
          );
          const { activity, title, detailHref } = card;
          const photo = workshopCover(activity);
          const location = activity.city === "chicago" || activity.city === "eugene" ? activity.city : city;
          const appointmentId = activity.bookingVariantIds && activity.bookingVariantIds.length > 1
            ? undefined : String(activity.appointmentTypeId);
          return (
            <article key={activity.key} className={styles.featuredCard} data-activity={activity.key} data-appointment-id={appointmentId}>
              <div className={styles.featuredPhoto}>
                <Image src={photo.path} alt={photo.alt} width={photo.width} height={photo.height}
                  sizes="(min-width: 1300px) 400px, (min-width: 760px) 32vw, 76vw" style={{ objectPosition: photo.focalPosition }} />
              </div>
              <div className={styles.featuredBody}>
                {location !== city && <p className={styles.eyebrow}>{STUDIO_LOCATIONS[location].label}</p>}
                <h3>{title}</h3>
                <p>{formatNextSession(activity, new Date(now))}</p>
                <div className={styles.featuredAction}>
                  <strong>{priceLabel(activity)}</strong>
                  {detailHref ? (
                    <Link href={detailHref} className={styles.textLink} data-click-id="view-featured-class" aria-label={`View ${title}`}>
                      View class <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ) : (
                    <BookingLink href={activity.bookingUrl} target="_self" className={styles.textLink}
                      city={location} classNameText={title} appointmentTypeId={appointmentId}
                      classId={activity.analyticsContentId ?? String(activity.appointmentTypeId)} cardPosition={index + 1}
                      displayedPrice={activity.currentPrice ?? undefined}
                      ctaLocation="Featured classes" ariaLabel={`Book ${title}`}>
                      Book <ArrowRight size={15} aria-hidden="true" />
                    </BookingLink>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
