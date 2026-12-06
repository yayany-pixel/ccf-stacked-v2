"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowRight, CalendarDays, ChevronDown, Clock3, Images, MapPin, Menu, Search, X } from "lucide-react";
import ClassCarousel from "@/components/homepage/ClassCarousel";
import BookingLink from "@/components/BookingLink";
import BrandLogo from "@/components/BrandLogo";
import CeramicIllustration from "@/components/homepage/CeramicIllustration";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { activitiesForCity, formatNextSession, priceLabel, filterHomepageActivities, type HomepageFilter } from "@/lib/homepage/data";
import { studioPickRank, workshopArtwork, workshopCategory } from "@/lib/homepage/artwork";
import { narrowHomepageVariants } from "@/lib/homepage/selection";
import { homepageClockTime } from "@/lib/homepage/clock";
import { DATE_FILTERS, matchesWorkshopDate, isAdultOnly } from "@/lib/workshopFilters";
import type { HomepageActivity, HomepageCity, HomepageData } from "@/lib/homepage/types";
import { trackEvent, trackBeginCheckout, trackCardView, trackCardSelect, trackCitySelection, metaContent } from "@/lib/analytics";
import { trackMetaViewContent } from "@/lib/metaPixel";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import styles from "./HomePageClient.module.css";

const editorial = localFont({ src: "../public/fonts/cormorant-garamond-latin.woff2", display: "swap", variable: "--font-ceramic", weight: "300 700" });
const PAGE_SIZE = 8; // Retains analytics position batches while the shelf scrolls natively.
const categories = [
  { label: "All classes", value: "All workshops", icon: "studio" },
  { label: "Pottery", value: "Pottery", icon: "mug" },
  { label: "Date night", value: "Date night", icon: "date-night" },
  { label: "Wheel throwing", value: "Wheel throwing", icon: "wheel" },
  { label: "Handbuilding", value: "Handbuilding", icon: "handbuilding" },
  { label: "Glass & lamps", value: "Glass & lamps", icon: "lamp" },
  { label: "Candles", value: "Candles", icon: "candle" },
  { label: "Painting", value: "Painting", icon: "paint" },
  { label: "Plants", value: "Plants", icon: "plant" },
  { label: "Soap & bath", value: "Soap & bath", icon: "studio" },
  { label: "Kids & families", value: "Kids & families", icon: "kids" },
  { label: "Class series", value: "Class series", icon: "calendar" },
  { label: "Other crafts", value: "Other crafts", icon: "studio" },
] as const;

function clearLiveDetails(activity: HomepageActivity): HomepageActivity {
  return { ...activity, currentPrice: null, formerPrice: null, flashSale: false, flashSaleLabel: null, nextAvailability: null, upcomingSessions: [], filterSessions: [], availabilityState: "unavailable", bookingVariants: activity.bookingVariants?.map(clearLiveDetails) };
}
function futureActivity(activity: HomepageActivity, now: number, dateWindow: string): HomepageActivity {
  const zone = STUDIO_LOCATIONS[activity.city === "eugene" ? "eugene" : "chicago"].timeZone;
  const upcomingSessions = (activity.filterSessions ?? activity.upcomingSessions ?? []).filter(time => matchesWorkshopDate(time, dateWindow, now, zone)).sort((a,b) => Date.parse(a) - Date.parse(b)).slice(0, 3);
  return { ...activity, upcomingSessions, nextAvailability: upcomingSessions[0] ?? null };
}
function detailHref(activity: HomepageActivity, city: HomepageCity) {
  const path = activity.detailUrl;
  if (!path) return activity.bookingUrl || `mailto:support@colorcocktailfactory.com?subject=${encodeURIComponent("Dates for " + activity.title)}`;
  return activity.city === "chicago" || activity.city === "eugene" ? `${path}?city=${activity.city}` : path;
}
function durationLabel(minutes: number) {
  return minutes % 60 === 0 ? `${minutes / 60} hr` : minutes > 60 ? `${Math.floor(minutes / 60)} hr ${minutes % 60} min` : `${minutes} min`;
}

function clearFilterParameters() {
  const url = new URL(window.location.href);
  url.searchParams.delete("occasion");
  url.searchParams.delete("category");
  window.history.replaceState(window.history.state, "", url);
}

export function ActivityCard({ activity, position, city, now, placement = "Homepage" }: { activity: HomepageActivity; position: number; city: HomepageCity; now: number; placement?: "Homepage" | "Events" }) {
  const [imageFailure, setImageFailure] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [secondSelected, setSecondSelected] = useState(false);
  const [secondReady, setSecondReady] = useState(false);
  const [secondFailed, setSecondFailed] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  // Use the actual, city-specific Acuity booking listing image for shared-wheel date night.
  // Retain the approved local studio photo as a fallback, never generated artwork.
  const acuityPhoto = activity.key === "chicago-date-night-wheel"
    ? "https://cdn-s.acuityscheduling.com/appointmentType-thumb-79006071.jpeg?1791231298"
    : activity.key === "eugene-date-night-wheel"
    ? "https://cdn-s.acuityscheduling.com/appointmentType-thumb-91935746.jpeg?1791232332"
    : null;
  const artwork = acuityPhoto ? null : workshopArtwork(activity);
  const shownArtwork = imageFailure === 0 ? artwork : null;
  const shownAcuityPhoto = imageFailure === 0 ? acuityPhoto : null;
  const photo = activity.image;
  // All cards can reveal a second photo. Artwork-led cards use the existing
  // approved workshop image; Cat Vase Making uses the owner's supplied photo.
  // The Chicago terrarium entry borrows the Eugene date-night studio photo.
  const usesBorrowedStudioPhoto = activity.key === "chicago-terrarium";
  const usesMugBowlInspiration = activity.key === "chicago-mug-and-bowl" || activity.key === "eugene-mug-and-bowl";
  const secondaryLabel = usesMugBowlInspiration ? "Creative inspiration" : "Studio photo";
  const secondaryPhoto = activity.secondaryImage ?? (usesMugBowlInspiration ? {
    path: "/images/classes/mug-bowl-creative-inspiration.webp",
    alt: "Creative inspiration: an unfinished handbuilt clay mug with carved leaves and a bowl with scalloped carvings on a pottery worktable. AI-created image.",
    width: 1536, height: 1024, focalPosition: "50% 50%",
    contain: true,
  } : activity.key === "chicago-cat-vase" ? {
    path: "/images/classes/cat-vase-studio-couple.webp",
    alt: "Two smiling studio guests holding their two handbuilt clay cat vases.",
    width: 1536, height: 1404, focalPosition: "50% 50%",
    contain: true,
  } : !usesBorrowedStudioPhoto && shownArtwork && photo && shownArtwork.path !== photo.path ? {
    ...photo, contain: false,
  } : null);
  const canReveal = Boolean(secondaryPhoto && !secondFailed && imageFailure < 2);
  const showSecondary = canReveal && secondReady && (hovered || secondSelected);
  const href = detailHref(activity, city);
  const tracking = { city, class_name: activity.title, class_id: activity.analyticsContentId ?? String(activity.appointmentTypeId), appointment_type_id: activity.bookingVariantIds && activity.bookingVariantIds.length > 1 ? undefined : String(activity.appointmentTypeId), class_category: workshopCategory(activity), card_position: position, item_list_name: `${placement} - ${activity.city === "unknown" ? "Location to be confirmed" : activity.mode === "online" ? "Online" : STUDIO_LOCATIONS[city].label} Workshops`, displayed_price: activity.currentPrice ?? undefined, mode: activity.mode === "online" ? "online" : "in_studio", batch_number: Math.ceil(position / PAGE_SIZE) };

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
      const shelf = node.closest("#class-shelf")?.getBoundingClientRect();
      const height = Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(box.top, 0));
      const width = Math.max(0, Math.min(box.right, innerWidth, shelf?.right ?? innerWidth) - Math.max(box.left, 0, shelf?.left ?? 0));
      if (box.height > 0 && box.width > 0 && (height * width) / (box.height * box.width) >= .25) record();
    };
    observer.observe(node);
    window.addEventListener(PRIVACY_EVENT, consentChanged);
    window.addEventListener("ccf-meta-consent", consentChanged);
    return () => { observer.disconnect(); window.removeEventListener(PRIVACY_EVENT, consentChanged); window.removeEventListener("ccf-meta-consent", consentChanged); };
  }, [city, activity.key, activity.currentPrice, position]);

  if (!photo) return null;
  const frameFirePhoto = activity.key === "chicago-date-night-on-fire" && imageFailure <= 1;
  const cropTerrariumPhoto = activity.key === "chicago-terrarium" && shownArtwork !== null;
  const imageSizes = "(min-width: 1400px) 310px, (min-width: 1000px) 23vw, (min-width: 640px) 46vw, calc(100vw - 40px)";
  const coverImageSizes = cropTerrariumPhoto
    ? "(min-width: 1400px) 620px, (min-width: 1000px) 46vw, (min-width: 640px) 92vw, calc(200vw - 80px)"
    : imageSizes;
  const session = !activity.bookingUrl ? "Booking needs confirmation" : activity.nextAvailability ? formatNextSession(activity, new Date(now)).replace(/^Next: /, "") : activity.availabilityState === "unavailable" ? "Check current dates in Acuity" : "No dates in the next 60 days";
  const [date, time] = session.split(" · ");
  const adult = isAdultOnly(activity);
  const label = activity.flashSale && activity.flashSaleLabel ? activity.flashSaleLabel : adult ? "Ages 21+" : activity.beginnerFriendly ? "Beginners welcome" : workshopCategory(activity);
  const select = (target: string) => trackCardSelect({ ...tracking, click_target: target, link_url: href });

  return <article ref={ref} className={styles.card} data-activity={activity.key} data-appointment-id={activity.bookingVariantIds && activity.bookingVariantIds.length > 1 ? undefined : activity.appointmentTypeId}>
    <div className={styles.cardPhoto} onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}>
    <Link href={href} className={[styles.photoLink, frameFirePhoto && styles.firePhotoFrame, cropTerrariumPhoto && styles.terrariumPhotoCrop].filter(Boolean).join(" ")} prefetch={false} aria-label={`Explore ${activity.title}`} onClick={() => select("image")}>
      {imageFailure > 1 ? <div className={styles.imageFallback}><CeramicIllustration kind="studio" /><span>See the class for more inspiration</span></div> : <>
        {frameFirePhoto && (
          <span className={styles.firePhotoBackdrop} aria-hidden="true">
            <Image src={photo.path} alt="" width={photo.width} height={photo.height} sizes={imageSizes} />
          </span>
        )}
        <Image
          src={shownAcuityPhoto ?? shownArtwork?.path ?? photo.path}
          aria-hidden={showSecondary}
          alt={shownAcuityPhoto ? `${activity.title} — ${STUDIO_LOCATIONS[city].label} Acuity booking photo` : shownArtwork?.alt ?? photo.alt}
          width={shownArtwork?.width ?? photo.width}
          height={shownArtwork?.height ?? photo.height}
          sizes={coverImageSizes}
          style={{ objectPosition: frameFirePhoto ? "50% 20%" : shownArtwork ? "50% 52%" : photo.focalPosition }}
          onError={() => setImageFailure(value => (artwork || acuityPhoto) && value === 0 ? 1 : 2)}
        />
      </>}
      {secondaryPhoto && canReveal && <span className={styles.secondPhoto} data-visible={showSecondary} aria-hidden={!showSecondary}>
        <Image src={secondaryPhoto.path} alt={secondaryPhoto.alt} width={secondaryPhoto.width} height={secondaryPhoto.height}
          sizes={imageSizes} style={{ objectPosition: secondaryPhoto.focalPosition, objectFit: secondaryPhoto.contain ? "contain" : "cover" }}
          onLoad={() => setSecondReady(true)} onError={() => { setSecondFailed(true); setSecondSelected(false); }} />
      </span>}
      <span className={styles.photoBadge}>{label}</span>
      {shownArtwork && !showSecondary && <span className={styles.inspirationLabel}>{shownArtwork.disclosure?.label ?? "Creative inspiration"}</span>}
      {showSecondary && <span className={styles.inspirationLabel}>{secondaryLabel}</span>}
    </Link>
    {canReveal && <button type="button" className={styles.photoSwitch} aria-label={`${secondSelected || showSecondary ? "Show cover photo" : usesMugBowlInspiration ? "Show second inspiration image" : "Show second studio photo"} for ${activity.title}`} aria-pressed={secondSelected || showSecondary} onClick={() => { setHovered(false); setSecondSelected(!(secondSelected || showSecondary)); }}>
      <Images size={14} aria-hidden="true" /><span>{showSecondary ? "2 / 2" : "1 / 2"}</span>
    </button>}
    </div>
    <div className={styles.cardBody}>
      <p className={styles.cardCategory}>{workshopCategory(activity)}{activity.mode === "online" ? " · Join from home" : activity.city === "unknown" ? " · Location to be confirmed" : placement === "Events" ? ` · ${STUDIO_LOCATIONS[city].label}` : ""}</p>
      <h3><Link href={href} prefetch={false} onClick={() => select("title")}>{activity.title}</Link></h3>
      <p className={styles.cardDescription}>{activity.description}</p>
      <div className={styles.cardSchedule}><CalendarDays size={15} aria-hidden="true" /><p>{date}{time && <small>{time}</small>}</p>{activity.durationMinutes ? <span><Clock3 size={14} aria-hidden="true" />{durationLabel(activity.durationMinutes)}</span> : null}</div>
      <div className={styles.priceRow}><p>{activity.formerPrice && activity.currentPrice !== null && activity.formerPrice.amount > activity.currentPrice ? <del>${activity.formerPrice.amount}</del> : null}<strong>{priceLabel(activity)}</strong></p>{activity.byob ? <span>{adult ? "Adults only · BYOB" : "BYOB · Alcohol 21+"}</span> : activity.kidsFamily ? <span>Alcohol-free</span> : null}</div>
      <details className={styles.classDetails}>
        <summary onClick={() => select("details")}>{activity.bookingVariants && activity.bookingVariants.length > 1 ? "Class details & lamp options" : "Class details"}<ChevronDown size={14} aria-hidden="true" /></summary>
        <div>
          {activity.beginnerFriendly && <p>Beginner-friendly instruction.</p>}
          {activity.ageRestriction && <p>{activity.ageRestriction}</p>}
          {activity.listingDescription && <p>{activity.listingDescription}</p>}
          {activity.pickupNotes?.map(note => <p key={note}>{note}</p>)}
          {shownArtwork && <p className={styles.artworkNote}>{shownArtwork.disclosure?.details ?? "AI-created image for creative inspiration. Your piece will be your own; class details explain the materials and finishes available."}</p>}
          {activity.bookingVariants && activity.bookingVariants.length > 1 && <div className={styles.variants}>{activity.bookingVariants.map(variant => {
            const url = variant.bookingUrl;
            if (!url) return null;
            const name = variant.appointmentTypeId === 95416771 ? "Table lamp" : variant.appointmentTypeId === 79374537 ? "Hanging lamp" : variant.appointmentTypeId === 95894050 ? "Date night lamp" : variant.title;
            return <a key={variant.key} href={url} data-variant-booking="" data-analytics-booking="true" onClick={() => { const params = { ...tracking, class_name: variant.title, class_id: String(variant.appointmentTypeId), appointment_type_id: String(variant.appointmentTypeId), displayed_price: variant.currentPrice ?? undefined, click_target: "variant_booking", link_url: url }; trackCardSelect(params); trackBeginCheckout({ ...params, booking_provider: "acuity" }); }}>{name}<span>{priceLabel(variant)} <ArrowRight size={14} aria-hidden="true" /></span></a>;
          })}</div>}
        </div>
      </details>
      {activity.bookingUrl && !(adult && activity.detailUrl) ? <BookingLink href={activity.bookingUrl} target="_self" className={styles.cardButton} city={activity.city} classNameText={activity.title} classId={tracking.class_id} appointmentTypeId={tracking.appointment_type_id} displayedPrice={tracking.displayed_price} classCategory={tracking.class_category} cardPosition={position} ctaLocation={placement + " workshop card"} ariaLabel={`View dates and book ${activity.title}`} onClick={() => trackCardSelect({ ...tracking, click_target: "explore_class_dates", link_url: activity.bookingUrl! })}>View dates &amp; book <ArrowRight size={16} aria-hidden="true" /></BookingLink> :
        <Link href={href} className={styles.cardButton} prefetch={false} onClick={() => select("explore_class_dates")}>{activity.bookingUrl ? "View class & dates" : "Contact us about dates"} <ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  </article>;
}

export default function HomePageClient({ initialData, initialCity = "chicago" }: { initialData: HomepageData; initialCity?: HomepageCity }) {
  const [city, setCity] = useState<HomepageCity>(initialCity);
  const [data, setData] = useState(initialData);
  const [filter, setFilter] = useState<HomepageFilter>("All workshops");
  const [search, setSearch] = useState("");
  const [dateWindow, setDateWindow] = useState("any");
  const [sortBy, setSortBy] = useState("featured");
  const [budget, setBudget] = useState(false);
  const [audience, setAudience] = useState("any");
  const [byobOnly, setByobOnly] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const clockAnchor = useRef({ checkedAt: initialData.checkedAt, receivedAt: 0 });
  const currentTime = now ?? homepageClockTime(initialData.checkedAt, 0, Date.now());
  const cityRef = useRef(initialCity);
  const restored = useRef(false);
  const studio = STUDIO_LOCATIONS[city];
  const heroPhoto = FIRST_POTTERY_PHOTOS[city];

  const resetSelection = () => { setFilter("All workshops"); setSearch(""); setDateWindow("any"); setBudget(false); setAudience("any"); setByobOnly(false); setSortBy("featured");  clearFilterParameters(); };
  const selectCity = useCallback((nextCity: HomepageCity, remember = true, source = "homepage_finder") => {
    const previousCity = cityRef.current;
    cityRef.current = nextCity;
    setCity(nextCity);
    setFilter("All workshops"); setSearch(""); setDateWindow("any"); setBudget(false); setAudience("any"); setByobOnly(false); setSortBy("featured");
    if (previousCity !== nextCity) trackCitySelection({ city: nextCity, previous_city: previousCity, placement: "homepage", selection_source: source });
    if (remember) {
      try { localStorage.setItem("preferredCity", nextCity); localStorage.setItem("ccf-city", nextCity); } catch { /* Private browsing still works. */ }
      const url = new URL(window.location.href);
      url.searchParams.set("city", nextCity); url.searchParams.delete("location");
      if (source !== "url_parameter" && source !== "saved_preference") { url.searchParams.delete("occasion"); url.searchParams.delete("category"); }
      if (/^\/(chicago|eugene)\/?$/.test(url.pathname)) url.pathname = "/";
      window.history.replaceState(window.history.state, "", url);
      window.dispatchEvent(new Event("ccf-city-change"));
    }
    setAnnouncement(`Showing ${STUDIO_LOCATIONS[nextCity].label} workshops.`);
  }, []);

  useEffect(() => {
    const restoreCity = () => {
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get("city") || params.get("location") || window.location.pathname.match(/^\/(chicago|eugene)\/?$/)?.[1];
      let saved: string | null = null;
      try { saved = localStorage.getItem("preferredCity") || localStorage.getItem("ccf-city"); } catch { /* Optional preference. */ }
      const requested = explicit || saved;
      if (requested === "chicago" || requested === "eugene") selectCity(requested, true, explicit ? "url_parameter" : "saved_preference");
      const category = params.get("category");
      if (params.get("occasion") === "date-night") setFilter("Date night");
      else if (category === "pottery") setFilter("Pottery");
      else if (category === "glass") setFilter("Glass & lamps");
      else if (category === "kids" || category === "families") setFilter("Kids & families");
      else if (category === "series") setFilter("Class series");
      else if (category === "under-40" || category === "lowest-prices") { setBudget(true); setSortBy("price"); }
      else if (["21-plus", "adults-only", "21-adults-only"].includes(category ?? "")) setAudience("adults");
    };
    if (!restored.current) { restored.current = true; restoreCity(); }
    clockAnchor.current = { checkedAt: initialData.checkedAt, receivedAt: performance.now() };
    const updateClock = () => setNow(homepageClockTime(clockAnchor.current.checkedAt, performance.now() - clockAnchor.current.receivedAt, Date.now()));
    updateClock();
    const interval = setInterval(updateClock, 60000);
    window.addEventListener("popstate", restoreCity);
    return () => { clearInterval(interval); window.removeEventListener("popstate", restoreCity); };
  }, [selectCity, initialData.checkedAt]);

  useEffect(() => {
    let controller: AbortController | null = null;
    let active = true;
    const refresh = async () => {
      if (document.hidden) return;
      controller?.abort(); controller = new AbortController();
      const request = controller;
      const timeout = window.setTimeout(() => request.abort(), 20000);
      try {
        const response = await fetch("/api/homepage", { signal: request.signal });
        if (!response.ok) throw new Error("Homepage data unavailable");
        const nextData: HomepageData = await response.json();
        if (!Array.isArray(nextData.activities)) throw new Error("Invalid homepage data");
        if (active && controller === request) {
          clockAnchor.current = { checkedAt: nextData.checkedAt, receivedAt: performance.now() };
          setData(nextData);
          setNow(homepageClockTime(nextData.checkedAt, 0, Date.now()));
          setRefreshFailed(nextData.catalogState === "unavailable" || nextData.availabilityState === "unavailable");
        }
      } catch {
        if (active && controller === request) { setRefreshFailed(true); setData(previous => ({ ...previous, catalogState: "unavailable", availabilityState: "unavailable", activities: previous.activities.map(clearLiveDetails) })); }
      } finally { window.clearTimeout(timeout); }
    };
    void refresh();
    const interval = window.setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => { active = false; controller?.abort(); window.clearInterval(interval); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  const activities = useMemo(() => {
    const time = currentTime;
    const query = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const all = activitiesForCity(data.activities, city)
      .map(activity => narrowHomepageVariants(activity, filter, query, time, dateWindow, budget))
      .filter((activity): activity is HomepageActivity => activity !== null)
      .map(activity => futureActivity(activity, time, dateWindow));
    const matches = filterHomepageActivities(all, filter).filter(activity => {
      const words = [activity.title, activity.acuityTitle, activity.description, activity.listingDescription ?? "", ...(activity.bookingVariants ?? []).map(item => item.title)].join(" ").toLowerCase();
      if (!query.every(word => words.includes(word))) return false;
      if (budget && !(activity.currentPrice !== null && activity.currentPrice < 40)) return false;
      if (audience === "adults" && !isAdultOnly(activity)) return false;
      if (byobOnly && !activity.byob) return false;
      if (audience === "online" && activity.mode !== "online") return false;
      return dateWindow === "any" || (activity.upcomingSessions ?? []).length > 0;
    });
    if (sortBy === "price") matches.sort((a, b) => (a.currentPrice ?? Infinity) - (b.currentPrice ?? Infinity) || a.priority - b.priority);
    else if (sortBy === "soonest") matches.sort((a, b) => (a.nextAvailability ? Date.parse(a.nextAvailability) : Infinity) - (b.nextAvailability ? Date.parse(b.nextAvailability) : Infinity) || a.priority - b.priority);
    else matches.sort((a, b) => studioPickRank(a) - studioPickRank(b) || a.priority - b.priority);
    return matches;
  }, [data, city, filter, search, budget, audience, byobOnly, dateWindow, sortBy, currentTime]);
  const visible = activities;
  const filtered = filter !== "All workshops" || Boolean(search.trim()) || dateWindow !== "any" || budget || byobOnly || audience !== "any";
  const changeFilter = (value: HomepageFilter) => { setFilter(value);   clearFilterParameters(); trackEvent("homepage_filter_selected", { city, placement: "homepage", class_category: value }); };


  return <div className={`studio-home cobalt-home ${styles.home} ${editorial.variable}`} data-homepage-theme="cobalt-and-clay">
    <header className={styles.header}><div className={styles.headerInner}>
      <Link href="/" className={styles.brand} aria-label="Color Cocktail Factory home"><BrandLogo className={styles.brandMark} /><span>Color Cocktail Factory<small>ART STUDIO &amp; CREATIVE WORKSHOPS</small></span></Link>
      <nav className={styles.desktopNav} aria-label="Main navigation"><a href="#workshops">Classes</a><Link href="/kids">Kids &amp; families</Link><Link href={`/private-events?city=${city}`}>Private parties</Link><Link href={`/gift-cards?city=${city}`}>Gift cards</Link></nav>
      <div className={styles.headerActions}><a href="#workshops" className={styles.headerBook}>Find a class <ArrowRight size={16} aria-hidden="true" /></a>
        <details className={styles.menu}><summary aria-label="Open navigation menu"><Menu size={23} aria-hidden="true" /><span className="sr-only">Menu</span></summary><nav aria-label="More navigation" onClick={event => { if ((event.target as HTMLElement).closest("a")) event.currentTarget.closest("details")?.removeAttribute("open"); }}><a href="#workshops">Find a class</a><Link href="/kids">Kids &amp; families</Link><Link href={`/private-events?city=${city}`}>Private parties</Link><Link href={`/gift-cards?city=${city}`}>Gift cards</Link><a href="#our-studios">Our studios</a><Link href="/blog">Studio journal</Link><Link href="/teach">Teach with us</Link><div id="home-help" /></nav></details>
      </div>
    </div></header>
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}><p className={styles.eyebrow}>A little time. Something handmade.</p><h1 id="hero-title">Make something<br /><em>beautiful.</em></h1><p className={styles.heroDescription}>Step into our {studio.label} studio. Slow down, try something new, and see what your hands can do.</p><a href="#workshops" className={styles.primaryButton}>Find your next class <ArrowRight size={18} aria-hidden="true" /></a><p className={styles.heroFootnote}>Pottery, glass, painting &amp; more.</p><CeramicIllustration kind="sprig" className={styles.heroSprig} /></div>
        <div className={styles.heroPhoto}><Image src={heroPhoto.path} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} priority sizes="(min-width: 1400px) 740px, (min-width: 760px) 56vw, 100vw" style={{ objectPosition: heroPhoto.focalPosition }} /><span className={styles.heroCaption}><span />A moment at our {studio.label} studio</span></div>
      </section>

      <section id="workshops" className={styles.finder} aria-labelledby="finder-title">
        <div className={styles.finderHeading}><CeramicIllustration kind="sprig" /><h2 id="finder-title">Find your next creative class.</h2><span>MAKE A LITTLE TIME FOR YOU</span></div>
        <form className={styles.finderFields} role="search" aria-label="Find a creative class" onSubmit={event => { event.preventDefault(); document.getElementById("classes")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
          <label className={styles.selectField}><MapPin size={18} aria-hidden="true" /><span className="sr-only">Studio</span><select aria-label="Studio" value={city} onChange={event => selectCity(event.target.value as HomepageCity)}><option value="chicago">Chicago</option><option value="eugene">Eugene</option></select><ChevronDown size={15} aria-hidden="true" /></label>
          <label className={styles.selectField}><CalendarDays size={18} aria-hidden="true" /><span className="sr-only">When</span><select aria-label="When" value={dateWindow} onChange={event => { setDateWindow(event.target.value);  }}>{DATE_FILTERS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></label>
          <div className={styles.searchField}><Search size={18} aria-hidden="true" /><label className="sr-only" htmlFor="class-search">Find a class</label><input id="class-search" type="search" placeholder="Mug, mosaic, date night…" value={search} onChange={event => { setSearch(event.target.value);  }} /><button type="submit">Find classes <ArrowRight size={15} aria-hidden="true" /></button></div>
        </form>
        <div className={styles.categoryRow} role="group" aria-label="Choose a class type">{categories.map(category => <button type="button" key={category.value} aria-pressed={filter === category.value} onClick={() => changeFilter(category.value)}><span className={styles.ceramicTile}><CeramicIllustration kind={category.icon} /></span><span>{category.label}</span></button>)}</div>
      </section>

      <section id="classes" className={styles.classes} aria-labelledby="classes-title">
        <div className={styles.resultsHeading}><div><p className={styles.eyebrow}>A SEAT AT THE STUDIO</p><h2 id="classes-title">{filter === "All workshops" ? "Discover" : filter} classes in {studio.label}</h2></div><label className={styles.sortField}><span>Sort</span><select aria-label="Sort classes" value={sortBy} onChange={event => { setSortBy(event.target.value);  }}><option value="featured">Studio picks</option><option value="soonest">Soonest available</option><option value="price">Lowest price</option></select><ChevronDown size={14} aria-hidden="true" /></label></div>
        <div className={styles.resultsToolbar}><p role="status">{activities.length} {activities.length === 1 ? "class" : "classes"}{filtered ? " found" : " to explore"}</p><div><button type="button" className={styles.smallFilter} aria-pressed={budget} onClick={() => { if (!budget) setSortBy("price"); setBudget(!budget);  clearFilterParameters(); }}>Under $40</button><button type="button" className={styles.smallFilter} aria-pressed={byobOnly} onClick={() => setByobOnly(!byobOnly)}>BYOB</button><select className={styles.audienceSelect} aria-label="More class filters" value={audience} onChange={event => { setAudience(event.target.value);  }}><option value="any">More filters</option><option value="adults">21+ adults only</option><option value="online">Live online</option></select>{filtered && <button type="button" className={styles.clearButton} onClick={resetSelection}>Clear <X size={13} aria-hidden="true" /></button>}</div></div>
        {budget && <p className={styles.filterNote}>Under $40 is based on the displayed booking price; check the admission details before booking.</p>}
        {(refreshFailed || data.catalogState === "unavailable" || data.availabilityState === "unavailable") && <p className={styles.dataNote}>Some live details are taking a little longer. Open a class to check current prices and dates.</p>}
        {activities.length ? <ClassCarousel count={activities.length} resetKey={`${city}:${filter}:${search}:${dateWindow}:${sortBy}:${budget}:${audience}:${byobOnly}`}>{visible.map((activity, index) => <ActivityCard key={`${city}:${activity.key}`} activity={activity} position={index + 1} city={city} now={currentTime} />)}</ClassCarousel> : <div className={styles.empty}><CeramicIllustration kind="sprig" /><h3>A little more room to explore.</h3><p>No classes match these choices right now. Try another date or clear a filter.</p>{filter === "Class series" && <p><Link href="/pottery-membership">Explore our online pottery course and enrollment information</Link>.</p>}{filter === "Kids & families" && <p><Link href="/kids">Explore children’s workshops and family activities</Link>.</p>}<button type="button" className={styles.outlineButton} onClick={resetSelection}>See all {studio.label} classes <ArrowRight size={16} aria-hidden="true" /></button></div>}
        <p role="status" className="sr-only">{announcement}</p>
      </section>

      <section className={styles.howItWorks} aria-labelledby="how-title"><div className={styles.howIntro}><p className={styles.eyebrow}>COME AS YOU ARE</p><h2 id="how-title">A little less scrolling.<br /><em>A little more making.</em></h2></div><div className={styles.step}><CeramicIllustration kind="calendar" /><span>01</span><h3>Find your thing</h3><p>Choose a class, a studio, and a date that works for you.</p></div><div className={styles.step}><CeramicIllustration kind="handbuilding" /><span>02</span><h3>Make it your own</h3><p>Get hands-on, with an instructor to help you along the way.</p></div><div className={styles.step}><CeramicIllustration kind="mug" /><span>03</span><h3>Keep the feeling</h3><p>Take your work home, or collect it after firing. Check your class for details.</p></div></section>

      <section className={styles.invitations} aria-label="More ways to create"><article className={styles.invitation}><div><p className={styles.eyebrow}>THE GIFT OF A LITTLE POSSIBILITY</p><h2>Give a creative moment.</h2><p>A gift card lets them choose what they want to make—and when.</p><Link href={`/gift-cards?city=${city}`} className={styles.textLink}>Explore gift cards <ArrowRight size={17} aria-hidden="true" /></Link></div><CeramicIllustration kind="gift" /></article><article className={styles.invitation} id="private-party"><div><p className={styles.eyebrow}>GOOD COMPANY. SOMETHING HANDMADE.</p><h2>Make it a gathering.</h2><p>Birthdays, team days, and just-because celebrations at the studio.</p><Link href={`/private-events?city=${city}`} className={styles.textLink}>Plan a private party <ArrowRight size={17} aria-hidden="true" /></Link></div><CeramicIllustration kind="community" /></article></section>
      <div className={styles.kidsLink}><CeramicIllustration kind="kids" /><p>Big ideas. Little hands.<span>Creative classes and birthday parties for kids.</span></p><Link href="/kids">Explore kids &amp; birthdays <ArrowRight size={16} aria-hidden="true" /></Link></div>

      <section className={styles.studios} id="our-studios" aria-label="Our studios">{(["chicago", "eugene"] as const).map(place => <article key={place}><MapPin size={19} aria-hidden="true" /><h3>{STUDIO_LOCATIONS[place].label}<span>{place === "chicago" ? "Pilsen, Illinois" : "Oregon"}</span></h3><p>{STUDIO_LOCATIONS[place].streetAddress}<br />{STUDIO_LOCATIONS[place].addressLocality}, {STUDIO_LOCATIONS[place].addressRegion} {STUDIO_LOCATIONS[place].postalCode}</p><button type="button" className={styles.textLink} onClick={() => { selectCity(place); document.getElementById("workshops")?.scrollIntoView({ behavior: "smooth" }); }}>Explore {STUDIO_LOCATIONS[place].label} <ArrowRight size={16} aria-hidden="true" /></button></article>)}</section>
    </main>
    <footer className={styles.footer}><div className={styles.footerTop}><Link href="/" className={styles.brand}><BrandLogo className={styles.brandMark} /><span>Color Cocktail Factory<small>CREATE. CONNECT. UNWIND.</small></span></Link><nav aria-label="Footer navigation"><a href="#workshops">Find a class</a><Link href="/gift-cards">Gift cards</Link><Link href="/private-events">Private parties</Link><Link href="/blog">Studio journal</Link><a href="mailto:support@colorcocktailfactory.com">Get in touch</a></nav><CeramicIllustration kind="studio" className={styles.footerDrawing} /></div><div className={styles.footerBottom}><p>Made for making memories.</p><div><a href="https://www.instagram.com/colorcocktailfactory" target="_blank" rel="noopener noreferrer">Instagram</a><PrivacyPreferencesButton /></div></div></footer>
  </div>;
}
