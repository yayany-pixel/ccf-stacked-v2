"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown, Clock3, Images } from "lucide-react";
import BookingLink from "@/components/BookingLink";
import CeramicIllustration from "@/components/homepage/CeramicIllustration";
import { metaContent, trackBeginCheckout, trackCardSelect, trackCardView } from "@/lib/analytics";
import { formatNextSession, priceLabel, WHEEL_CLUB_KEY } from "@/lib/homepage/data";
import { workshopArtwork, workshopCategory } from "@/lib/homepage/artwork";
import { workshopCover } from "@/lib/homepage/photos";
import type { HomepageActivity, HomepageCity } from "@/lib/homepage/types";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { trackMetaViewContent } from "@/lib/metaPixel";
import { potteryDateKit } from "@/lib/potteryDateKit";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import { isAdultOnly } from "@/lib/workshopFilters";
import styles from "./ActivityCard.module.css";

const BATCH = 8;

function detailHref(activity: HomepageActivity, city: HomepageCity) {
  if (activity.appointmentTypeId === potteryDateKit.id) return potteryDateKit.path;
  const path = activity.detailUrl;
  if (path?.startsWith("/workshops/") || path?.startsWith("/eugene/")) return path;
  if (!path) return activity.bookingUrl || `mailto:support@colorcocktailfactory.com?subject=${encodeURIComponent("Dates for " + activity.title)}`;
  return activity.city === "chicago" || activity.city === "eugene" ? `${path}?city=${activity.city}` : path;
}
function durationLabel(minutes: number) {
  return minutes % 60 === 0 ? `${minutes / 60} hr` : minutes > 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min` : `${minutes} min`;
}

/** One class on the events page: photograph, next date, price, and its details in place. */
export default function ActivityCard({ activity, position, city, now, placement = "Events" }: { activity: HomepageActivity; position: number; city: HomepageCity; now: number; placement?: "Homepage" | "Events" }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [secondSelected, setSecondSelected] = useState(false);
  const [secondReady, setSecondReady] = useState(false);
  const [secondFailed, setSecondFailed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  const photo = workshopCover(activity);
  const artwork = workshopArtwork(activity);
  const secondaryPhoto = [activity.secondaryImage, activity.image, artwork]
    .find(candidate => candidate && candidate.path !== photo.path && !candidate.path.endsWith("workshop-placeholder.svg"));
  const canReveal = Boolean(secondaryPhoto && !secondFailed);
  const showSecondary = canReveal && secondReady && secondSelected;
  const href = detailHref(activity, city);
  const tracking = { city, class_name: activity.title, class_id: activity.analyticsContentId ?? String(activity.appointmentTypeId), appointment_type_id: activity.bookingVariantIds && activity.bookingVariantIds.length > 1 ? undefined : String(activity.appointmentTypeId), class_category: workshopCategory(activity), card_position: position, item_list_name: `${placement} - ${activity.city === "unknown" ? "Location to be confirmed" : activity.mode === "online" ? "Online" : STUDIO_LOCATIONS[city].label} Workshops`, displayed_price: activity.currentPrice ?? undefined, mode: activity.mode === "online" ? "online" : "in_studio", batch_number: Math.ceil(position / BATCH) };

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const key = city + ":" + activity.key;
    const record = () => {
      if (currentPrivacyPreferences().analytics && !seen.current.has(key)) {
        seen.current.add(key); trackCardView(tracking);
      } else trackMetaViewContent(metaContent(tracking));
    };
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .25)) record(); }, { threshold: .25 });
    const consentChanged = () => {
      if (!currentPrivacyPreferences().analytics) seen.current.delete(key);
      const box = node.getBoundingClientRect();
      const shelf = node.closest("[data-class-shelf]")?.getBoundingClientRect();
      const height = Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(box.top, 0));
      const width = Math.max(0, Math.min(box.right, innerWidth, shelf?.right ?? innerWidth) - Math.max(box.left, 0, shelf?.left ?? 0));
      if (box.height > 0 && box.width > 0 && (height * width) / (box.height * box.width) >= .25) record();
    };
    observer.observe(node);
    window.addEventListener(PRIVACY_EVENT, consentChanged);
    window.addEventListener("ccf-meta-consent", consentChanged);
    return () => { observer.disconnect(); window.removeEventListener(PRIVACY_EVENT, consentChanged); window.removeEventListener("ccf-meta-consent", consentChanged); };
  }, [city, activity.key, activity.currentPrice, position]);

  const imageSizes = "(min-width: 1400px) 310px, (min-width: 1000px) 23vw, (min-width: 640px) 46vw, calc(100vw - 40px)";
  const wheelClub = activity.key === WHEEL_CLUB_KEY;
  const hasOptions = (activity.bookingVariants?.length ?? 0) > 1;
  const dateKit = activity.appointmentTypeId === potteryDateKit.id;
  const session = dateKit ? "Live online for two" : !activity.bookingUrl ? "Booking needs confirmation" : activity.nextAvailability ? formatNextSession(activity, new Date(now)).replace(/^Next: /, "") : wheelClub ? "See course dates" : activity.availabilityState === "unavailable" ? "Check current dates in Acuity" : "No dates in the next 60 days";
  const [date, time] = session.split(" · ");
  const adult = isAdultOnly(activity);
  const label = activity.flashSale && activity.flashSaleLabel ? activity.flashSaleLabel : adult ? "Ages 21+" : activity.beginnerFriendly ? "Beginners welcome" : workshopCategory(activity);
  const select = (target: string) => trackCardSelect({ ...tracking, click_target: target, link_url: href });

  return <article ref={ref} className={styles.card} data-activity={activity.key} data-appointment-id={activity.bookingVariantIds && activity.bookingVariantIds.length > 1 ? undefined : activity.appointmentTypeId}>
    <div className={styles.cardPhoto}>
    <Link href={href} className={styles.photoLink} data-photo-crop={activity.key === "chicago-date-night-on-fire" ? "fire" : undefined} prefetch={false} aria-label={`Explore ${activity.title}`} data-click-id="class-cover" onClick={() => select("image")}>
      {imageFailed ? <div className={styles.imageFallback}><CeramicIllustration kind="studio" /><span>See the class for more inspiration</span></div> :
        <Image src={photo.path} aria-hidden={showSecondary} alt={photo.alt} width={photo.width} height={photo.height}
          sizes={imageSizes} style={{ objectPosition: photo.focalPosition }} onError={() => setImageFailed(true)} />}
      {secondaryPhoto && canReveal && <span className={styles.secondPhoto} data-visible={showSecondary} aria-hidden={!showSecondary}>
        <Image src={secondaryPhoto.path} alt={secondaryPhoto.alt} width={secondaryPhoto.width} height={secondaryPhoto.height}
          sizes={imageSizes} style={{ objectPosition: secondaryPhoto.focalPosition, objectFit: "contain" in secondaryPhoto && secondaryPhoto.contain ? "contain" : "cover" }}
          onLoad={() => setSecondReady(true)} onError={() => { setSecondFailed(true); setSecondSelected(false); }} />
      </span>}
      <span className={styles.photoBadge}>{label}</span>
    </Link>
    {canReveal && <button type="button" className={styles.photoSwitch} data-click-id="class-photo-toggle" aria-label={`${secondSelected || showSecondary ? "Show cover photo" : "Show second photo"} for ${activity.title}`} aria-pressed={secondSelected || showSecondary} onClick={() => setSecondSelected(selected => !selected)}>
      <Images size={14} aria-hidden="true" /><span>{showSecondary ? "2 / 2" : "1 / 2"}</span>
    </button>}
    </div>
    <div className={styles.cardBody}>
      <p className={styles.cardCategory}>{workshopCategory(activity)}{activity.mode === "online" ? " · Join from home" : activity.city === "unknown" ? " · Location to be confirmed" : placement === "Events" ? ` · ${STUDIO_LOCATIONS[city].label}` : ""}</p>
      <h3><Link href={href} prefetch={false} data-click-id="class-title" onClick={() => select("title")}>{activity.title}</Link></h3>
      <p className={styles.cardDescription}>{activity.description}</p>
      <div className={styles.cardSchedule}><CalendarDays size={15} aria-hidden="true" /><p>{date}{time && <small>{time}</small>}</p>{wheelClub || activity.durationMinutes ? <span><Clock3 size={14} aria-hidden="true" />{wheelClub ? "4 weeks" : durationLabel(activity.durationMinutes!)}</span> : null}</div>
      <div className={styles.priceRow}><p>{activity.formerPrice && activity.currentPrice !== null && activity.formerPrice.amount > activity.currentPrice ? <del>${activity.formerPrice.amount}</del> : null}<strong>{priceLabel(activity)}</strong></p>{activity.byob ? <span>{adult ? "Adults only · BYOB" : "BYOB · Alcohol 21+"}</span> : activity.kidsFamily ? <span>Alcohol-free</span> : null}</div>
      <details className={styles.classDetails}>
        <summary data-click-id="class-details" onClick={() => select("details")}>{hasOptions ? (wheelClub ? "Class details & dates" : "Class details & lamp options") : "Class details"}<ChevronDown size={14} aria-hidden="true" /></summary>
        <div>
          {activity.beginnerFriendly && <p>Beginner-friendly instruction.</p>}
          {activity.ageRestriction && <p>{activity.ageRestriction}</p>}
          {activity.listingDescription && <p>{activity.listingDescription}</p>}
          {activity.pickupNotes?.map(note => <p key={note}>{note}</p>)}
          {activity.bookingVariants && activity.bookingVariants.length > 1 && <div className={styles.variants}>{activity.bookingVariants.map(variant => {
            const url = variant.bookingUrl;
            if (!url) return null;
            const name = wheelClub ? variant.title.split("|").slice(-1)[0].trim()
              : variant.appointmentTypeId === 95416771 ? "Table lamp" : variant.appointmentTypeId === 79374537 ? "Hanging lamp" : variant.appointmentTypeId === 95894050 ? "Date night lamp" : variant.title;
            return <a key={variant.key} href={url} data-variant-booking="" data-analytics-booking="true" onClick={() => { const params = { ...tracking, class_name: variant.title, class_id: String(variant.appointmentTypeId), appointment_type_id: String(variant.appointmentTypeId), displayed_price: variant.currentPrice ?? undefined, click_target: "variant_booking", link_url: url }; trackCardSelect(params); trackBeginCheckout({ ...params, booking_provider: "acuity" }); }}>{name}<span>{priceLabel(variant)} <ArrowRight size={14} aria-hidden="true" /></span></a>;
          })}</div>}
        </div>
      </details>
      {dateKit ? <Link href={href} className={styles.cardButton} prefetch={false} onClick={() => select("explore_class_dates")}>Explore the kit &amp; dates <ArrowRight size={16} aria-hidden="true" /></Link> :
       activity.bookingUrl && !(adult && activity.detailUrl) ? <BookingLink href={activity.bookingUrl} target="_self" className={styles.cardButton} city={activity.city} classNameText={activity.title} classId={tracking.class_id} appointmentTypeId={tracking.appointment_type_id} displayedPrice={tracking.displayed_price} classCategory={tracking.class_category} cardPosition={position} ctaLocation={placement + " workshop card"} ariaLabel={`View dates and book ${activity.title}`} onClick={() => trackCardSelect({ ...tracking, click_target: "explore_class_dates", link_url: activity.bookingUrl! })}>View dates &amp; book <ArrowRight size={16} aria-hidden="true" /></BookingLink> :
        <Link href={href} className={styles.cardButton} prefetch={false} onClick={() => select("explore_class_dates")}>{activity.bookingUrl ? "View class & dates" : "Contact us about dates"} <ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  </article>;
}
