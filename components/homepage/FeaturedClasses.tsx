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
  if (!classes.length) return null;
  return (
    <section className={styles.featured} aria-labelledby="featured-title" data-click-section="featured-classes">
      <div className={styles.resultsHeading}>
        <h2 id="featured-title">Featured classes</h2>
        <a href="#classes" className={styles.textLink} data-click-id="all-classes">See all classes <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <div className={styles.featuredGrid} role="group" aria-label="Featured class cards" tabIndex={0}>
        {classes.map(({ activity, title, detailHref }, index) => {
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
