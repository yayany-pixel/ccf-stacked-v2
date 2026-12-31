"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowRight, CalendarDays, ChevronDown, Clock3, Images, MapPin, Menu, Search, X } from "lucide-react";
import PotteryDateFeature from "@/app/online-pottery-date-night/WorkshopFeature";
import { potteryDateKit } from "@/lib/potteryDateKit";
import ClassCarousel from "@/components/homepage/ClassCarousel";
import PartyRequest from "@/components/homepage/PartyRequest";
import MonthCalendar from "@/components/homepage/MonthCalendar";
import BookingLink from "@/components/BookingLink";
import BrandLogo from "@/components/BrandLogo";
import CeramicIllustration from "@/components/homepage/CeramicIllustration";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { formatNextSession, priceLabel, filterHomepageActivities, WHEEL_CLUB_KEY, type HomepageFilter } from "@/lib/homepage/data";
import { eugeneHomepageCards } from "@/lib/homepage/eugene";
import { compareHomepagePopularity, homepageShelfCards } from "@/lib/homepage/popularity";
import { workshopArtwork, workshopCategory } from "@/lib/homepage/artwork";
import { narrowHomepageVariants } from "@/lib/homepage/selection";
import { workshopCover } from "@/lib/homepage/photos";
import { homepageClockTime } from "@/lib/homepage/clock";
import { CLASS_FILTERS, DATE_FILTERS, matchesWorkshopDate, isAdultOnly } from "@/lib/workshopFilters";
import type { HomepageActivity, HomepageCity, HomepageData } from "@/lib/homepage/types";
import { trackEvent, trackBeginCheckout, trackCardView, trackCardSelect, trackCitySelection, metaContent } from "@/lib/analytics";
import { trackMetaViewContent } from "@/lib/metaPixel";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import styles from "./HomePageClient.module.css";

const editorial = localFont({ src: "../public/fonts/cormorant-garamond-latin.woff2", display: "swap", variable: "--font-ceramic", weight: "300 700" });
const PAGE_SIZE = 8;
const RETRY_MS = 15_000;
const REFRESH_MS = 120_000;
const SCHEDULE_GRACE_MS = 10 * 60_000;

function verifiedSchedule(data: HomepageData) {
  return data.catalogState === "verified" && data.availabilityState === "verified";
}
const categoryIcons = {
  "All classes": "studio", Pottery: "mug", "Wheel throwing": "wheel", Handbuilding: "handbuilding",
  "Pottery painting": "paint", Painting: "paint", "Glass & lamps": "lamp", Candles: "candle", Plants: "plant",
  "Soap & bath": "studio", "Date night": "date-night", "Kids & families": "kids", "Class series": "calendar",
} as const;
const categories = CLASS_FILTERS.map(label => ({ label, value: label === "All classes" ? "All workshops" as const : label, icon: categoryIcons[label] }));

function hideUnverifiedPrices(activity: HomepageActivity): HomepageActivity {
  return { ...activity, currentPrice: null, formerPrice: null, flashSale: false, flashSaleLabel: null, bookingVariants: activity.bookingVariants?.map(hideUnverifiedPrices) };
}

function clearLiveDetails(activity: HomepageActivity): HomepageActivity {
  return { ...activity, currentPrice: null, formerPrice: null, flashSale: false, flashSaleLabel: null, nextAvailability: null, upcomingSessions: [], filterSessions: [], filterSpots: [], calendarSlots: [], availabilityState: "unavailable", bookingVariants: activity.bookingVariants?.map(clearLiveDetails) };
}
function futureActivity(activity: HomepageActivity, now: number, dateWindow: string): HomepageActivity {
  const zone = STUDIO_LOCATIONS[activity.city === "eugene" ? "eugene" : "chicago"].timeZone;
  const upcomingSessions = (activity.filterSessions ?? activity.upcomingSessions ?? []).filter(time => matchesWorkshopDate(time, dateWindow, now, zone)).sort((a,b) => Date.parse(a) - Date.parse(b)).slice(0, 3);
  return { ...activity, upcomingSessions, nextAvailability: upcomingSessions[0] ?? null };
}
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

function clearFilterParameters() {
  const url = new URL(window.location.href);
  url.searchParams.delete("occasion");
  url.searchParams.delete("category");
  window.history.replaceState(window.history.state, "", url);
}

export function ActivityCard({ activity, position, city, now, placement = "Homepage" }: { activity: HomepageActivity; position: number; city: HomepageCity; now: number; placement?: "Homepage" | "Events" }) {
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

export default function HomePageClient({ initialData, initialCity = "chicago", eugenePage = false }: {
  initialData: HomepageData;
  initialCity?: HomepageCity;
  eugenePage?: boolean;
}) {
  const [city, setCity] = useState<HomepageCity>(initialCity);
  const [data, setData] = useState(initialData);
  const [filter, setFilter] = useState<HomepageFilter>("All workshops");
  const [search, setSearch] = useState("");
  const [dateWindow, setDateWindow] = useState("any");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("featured");
  const [budget, setBudget] = useState(false);
  const [audience, setAudience] = useState("any");
  const [byobOnly, setByobOnly] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const clockAnchor = useRef({ checkedAt: initialData.checkedAt, receivedAt: 0, verified: verifiedSchedule(initialData) });
  const currentTime = now ?? homepageClockTime(initialData.checkedAt, 0, Date.now());
  const cityRef = useRef(initialCity);
  const restored = useRef(false);
  const studio = STUDIO_LOCATIONS[city];
  const heroPhoto = FIRST_POTTERY_PHOTOS[city];
  const kidsHref = eugenePage ? "/eugene/kids-pottery-classes" : city === "chicago" ? "/kids" : "/?city=eugene&category=kids#classes";
  const partyHref = eugenePage ? "/eugene/private-parties" : `/private-events?city=${city}`;
  const giftHref = eugenePage ? "/eugene/gift-cards" : `/gift-cards?city=${city}`;

  const resetSelection = () => { setFilter("All workshops"); setSearch(""); setDateWindow("any"); setBudget(false); setAudience("any"); setByobOnly(false); setSortBy("featured");  clearFilterParameters(); };
  const selectCity = useCallback((nextCity: HomepageCity, remember = true, source = "homepage_finder") => {
    const previousCity = cityRef.current;
    if (eugenePage || (nextCity === "eugene" && source === "homepage_finder")) {
      if (previousCity !== nextCity) {
        trackCitySelection({ city: nextCity, previous_city: previousCity, placement: "homepage", selection_source: source });
        window.location.assign(nextCity === "eugene" ? "/eugene#workshops" : "/?city=chicago#workshops");
      }
      return;
    }
    if (previousCity !== nextCity) setPickedDate(null);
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
  }, [eugenePage]);

  useEffect(() => {
    const restoreCity = () => {
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get("city") || params.get("location") || window.location.pathname.match(/^\/(chicago|eugene)\/?$/)?.[1];
      let saved: string | null = null;
      try { saved = localStorage.getItem("preferredCity") || localStorage.getItem("ccf-city"); } catch { /* Optional preference. */ }
      const requested = explicit || (window.location.pathname === "/" ? null : saved);
      if (!eugenePage && (requested === "chicago" || requested === "eugene")) selectCity(requested, true, explicit ? "url_parameter" : "saved_preference");
      const category = params.get("category");
      if (category || params.get("occasion") === "date-night") setSortBy("soonest");
      if (params.get("occasion") === "date-night") setFilter("Date night");
      else if (category === "pottery") setFilter("Pottery");
      else if (category === "glass") setFilter("Glass & lamps");
      else if (category === "kids" || category === "families") setFilter("Kids & families");
      else if (category === "series") setFilter("Class series");
      else if (category === "under-40" || category === "lowest-prices") { setBudget(true); setSortBy("price"); }
      else if (["21-plus", "adults-only", "21-adults-only"].includes(category ?? "")) setAudience("adults");
    };
    if (!restored.current) { restored.current = true; restoreCity(); }
    clockAnchor.current = { checkedAt: initialData.checkedAt, receivedAt: performance.now(), verified: verifiedSchedule(initialData) };
    const updateClock = () => setNow(homepageClockTime(clockAnchor.current.checkedAt, performance.now() - clockAnchor.current.receivedAt, Date.now()));
    updateClock();
    const interval = setInterval(updateClock, 60000);
    window.addEventListener("popstate", restoreCity);
    return () => { clearInterval(interval); window.removeEventListener("popstate", restoreCity); };
  }, [eugenePage, selectCity, initialData]);

  useEffect(() => {
    let controller: AbortController | null = null;
    let active = true;
    let wake: number | undefined;
    let expiry: number | undefined;
    let failures = 0;
    const markUnavailable = () => {
      clockAnchor.current.verified = false;
      setData(previous => ({ ...previous, catalogState: "unavailable", availabilityState: "unavailable", activities: previous.activities.map(clearLiveDetails) }));
    };
    const refresh = async () => {
      if (document.hidden) return;
      window.clearTimeout(wake);
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const timeout = window.setTimeout(() => request.abort(), 20_000);
      try {
        const response = await fetch("/api/homepage", { signal: request.signal, cache: failures ? "no-store" : "default" });
        if (!response.ok) throw new Error("Homepage data unavailable");
        const nextData: HomepageData = await response.json();
        if (!active || controller !== request) return;
        if (!Array.isArray(nextData.activities) || !Number.isFinite(Date.parse(nextData.checkedAt))) throw new Error("Invalid homepage data");
        // The server page and API have independent caches. Keep the newer schedule.
        if (clockAnchor.current.verified && Date.parse(nextData.checkedAt) < Date.parse(clockAnchor.current.checkedAt)) return;
        if (!verifiedSchedule(nextData)) throw new Error("Incomplete homepage schedule");
        window.clearTimeout(expiry);
        expiry = undefined;
        failures = 0;
        clockAnchor.current = { checkedAt: nextData.checkedAt, receivedAt: performance.now(), verified: true };
        setData(eugenePage ? { ...nextData, activities: nextData.activities.filter(activity => activity.city === "eugene") } : nextData);
        setNow(homepageClockTime(nextData.checkedAt, 0, Date.now()));
        setRefreshFailed(false);
      } catch {
        if (!active || controller !== request) return;
        failures++;
        setRefreshFailed(true);
        // A failed poll must never promote an unverified schedule or extend its lifetime.
        if (clockAnchor.current.verified && expiry === undefined) {
          const elapsed = performance.now() - clockAnchor.current.receivedAt;
          expiry = window.setTimeout(markUnavailable, Math.max(0, SCHEDULE_GRACE_MS - elapsed));
        }
      } finally {
        window.clearTimeout(timeout);
        if (active && controller === request) {
          const delay = failures ? Math.min(REFRESH_MS, RETRY_MS * 2 ** (failures - 1)) : REFRESH_MS;
          wake = window.setTimeout(refresh, delay);
        }
      }
    };
    void refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(wake);
      window.clearTimeout(expiry);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [eugenePage]);

  const gallery = useMemo(() => city === "eugene" ? eugeneHomepageCards(data, currentTime) : data.activities, [city, data, currentTime]);
  const activities = useMemo(() => {
    const time = currentTime;
    const query = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const all = homepageShelfCards(gallery, city)
      .filter(activity => activity.city === city || (city === "chicago" && activity.appointmentTypeId === potteryDateKit.id && activity.mode === "online"))
      .map(activity => narrowHomepageVariants(activity, filter, query, time, dateWindow, budget))
      .filter((activity): activity is HomepageActivity => activity !== null)
      .map(activity => futureActivity(activity, time, dateWindow));
    const matches = filterHomepageActivities(all, filter).filter(activity => {
      const words = [activity.title, activity.acuityTitle, activity.description, activity.listingDescription ?? "", ...(activity.bookingVariants ?? []).map(item => item.title)].join(" ").toLowerCase();
      if (!query.every(word => words.includes(word))) return false;
      if (budget && !(activity.currentPrice !== null && activity.currentPrice < 40)) return false;
      if (audience === "adults" && !isAdultOnly(activity)) return false;
      if (byobOnly && !activity.byob) return false;
      return dateWindow === "any" || (activity.upcomingSessions ?? []).length > 0;
    });
    if (sortBy === "price") matches.sort((a, b) => (a.currentPrice ?? Infinity) - (b.currentPrice ?? Infinity) || a.priority - b.priority);
    else if (sortBy === "soonest") matches.sort((a, b) => (a.nextAvailability ? Date.parse(a.nextAvailability) : Infinity) - (b.nextAvailability ? Date.parse(b.nextAvailability) : Infinity) || a.priority - b.priority);
    else matches.sort(compareHomepagePopularity);
    return matches;
  }, [gallery, city, filter, search, budget, audience, byobOnly, dateWindow, sortBy, currentTime]);
  const [selection, setSelection] = useState(0);
  const showSoonest = () => {
    setSortBy("soonest");
    setSelection(n => n + 1);
  };
  const calendarActivities = useMemo(() => data.activities.filter(activity =>
    (!budget || (activity.currentPrice !== null && activity.currentPrice < 40)) &&
    (audience !== "adults" || isAdultOnly(activity)) &&
    (!byobOnly || activity.byob)
  ), [data.activities, budget, audience, byobOnly]);
  const filtered = filter !== "All workshops" || Boolean(search.trim()) || dateWindow !== "any" || budget || byobOnly || audience !== "any";
  const changeSearch = (value: string) => { setSearch(value); showSoonest(); };
  const changeFilter = (value: HomepageFilter) => { setFilter(value); showSoonest(); clearFilterParameters(); trackEvent("homepage_filter_selected", { city, placement: "homepage", class_category: value }); };


  return <div className={`studio-home cobalt-home ${styles.home} ${editorial.variable}`} data-homepage-theme="cobalt-and-clay">
    <header className={styles.header}><div className={styles.headerInner}>
      <Link href="/" className={styles.brand} aria-label="Color Cocktail Factory home"><BrandLogo className={styles.brandMark} /><span>Color Cocktail Factory<small>ART STUDIO &amp; CREATIVE WORKSHOPS</small></span></Link>
      <nav className={styles.desktopNav} aria-label="Main navigation"><a href="#workshops">Classes</a><a href="#class-calendar">View calendar</a><a href={kidsHref}>Kids &amp; families</a><a href="#private-party">Private parties</a><Link href={giftHref}>Gift cards</Link></nav>
      <div className={styles.headerActions}><a href="#workshops" className={styles.headerBook}>Find a class <ArrowRight size={16} aria-hidden="true" /></a>
        <details className={styles.menu}><summary aria-label="Open navigation menu"><Menu size={23} aria-hidden="true" /><span className="sr-only">Menu</span></summary><nav aria-label="More navigation" onClick={event => { if ((event.target as HTMLElement).closest("a")) event.currentTarget.closest("details")?.removeAttribute("open"); }}><a href="#workshops">Find a class</a><a href="#class-calendar">View calendar</a><a href={kidsHref}>Kids &amp; families</a><a href="#private-party">Private parties</a><Link href={giftHref}>Gift cards</Link><a href="#our-studios">Our studios</a><Link href="/events?city=virtual">Live online classes</Link><Link href="/blog">Studio journal</Link><Link href="/teach">Teach with us</Link></nav></details>
      </div>
    </div></header>
    <main id="main-content" tabIndex={-1} className={styles.main}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{eugenePage ? "Eugene, Oregon" : "A little time. Something handmade."}</p>
          <h1 id="hero-title">{eugenePage ? <>Pottery classes<br /><em>in Eugene</em></> : <>Make something<br /><em>beautiful.</em></>}</h1>
          <p className={styles.heroDescription}>{eugenePage
            ? "Try the pottery wheel for the first time, handbuild a piece from clay, or share a wheel on a creative date night."
            : <>Step into our {studio.label} studio. Slow down, try something new, and see what your hands can do.</>}</p>
          <div className={styles.heroActions}>
            <a href="#workshops" className={styles.primaryButton}>
              <span className={styles.longLabel}>{eugenePage ? "Browse Eugene classes" : "Find your next class"}</span>
              <span className={styles.shortLabel}>Find a class</span> <ArrowRight size={18} aria-hidden="true" /></a>
            <a href="#class-calendar" className={styles.calendarLink} data-click-id="hero-calendar"><CalendarDays size={17} aria-hidden="true" />View calendar</a>
          </div>
          {city === "chicago" && currentTime < Date.parse("2027-02-15T06:00:00Z") && (
            <a className={styles.valentineLink} href="/valentines-night/specials" data-click-id="valentines-specials">
              <span aria-hidden="true">♥</span> Valentine’s Night · Feb 14
            </a>
          )}
          <p className={styles.heroFootnote}>{eugenePage ? studio.address : "Pottery, glass, painting & more."}</p>
          <CeramicIllustration kind="sprig" className={styles.heroSprig} />
        </div>
        <div className={styles.heroPhoto}><Image src={heroPhoto.path} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} priority sizes="(min-width: 1400px) 740px, (min-width: 760px) 56vw, 100vw" style={{ objectPosition: heroPhoto.focalPosition }} /><span className={styles.heroCaption}><span />A moment at our {studio.label} studio</span></div>
      </section>

      {city === "chicago" && (
        <a href="/special-occasions" className={styles.occasionLink} data-click-id="special-occasions">
          <span className={styles.occasionTitle}>Special Occasions</span>
          <span>From the Museum of Mom to the Haunted Factory</span>
          <strong>Explore all themes <ArrowRight size={17} aria-hidden="true" /></strong>
        </a>
      )}

      <PartyRequest city={studio.label} href={partyHref} />

      <section id="workshops" className={styles.finder} aria-labelledby="finder-title">
        <div className={styles.finderHeading}><CeramicIllustration kind="sprig" /><h2 id="finder-title">Discover classes in {studio.label}</h2><span>ALL CLASS TIMES IN {studio.timeZoneLabel.toUpperCase()}</span></div>
        <form className={styles.finderFields} role="search" aria-label="Find a creative class" onSubmit={event => { event.preventDefault(); document.getElementById("classes")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
          <label className={styles.selectField}><MapPin size={18} aria-hidden="true" /><span className="sr-only">Studio</span><select aria-label="Studio" data-click-id="studio-select" value={city} onChange={event => selectCity(event.target.value as HomepageCity)}><option value="chicago">Chicago</option><option value="eugene">Eugene</option></select><ChevronDown size={15} aria-hidden="true" /></label>
          <label className={styles.selectField}><CalendarDays size={18} aria-hidden="true" /><span className="sr-only">When</span><select aria-label="When" data-click-id="date-filter" value={dateWindow} onChange={event => { setDateWindow(event.target.value); setPickedDate(null); showSoonest(); }}>{DATE_FILTERS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></label>
          <div className={styles.searchField}><Search size={18} aria-hidden="true" /><label className="sr-only" htmlFor="class-search">Find a class</label><input id="class-search" type="search" placeholder="Mug, mosaic, date night…" value={search} onChange={event => changeSearch(event.target.value)} /><button type="submit" data-click-id="class-search">Find classes <ArrowRight size={15} aria-hidden="true" /></button></div>
        </form>
        <div className={styles.categoryRow} role="group" aria-label="Choose a class type">{categories.map(category => <button type="button" key={category.value} data-click-id={`filter-${category.label.toLowerCase().replaceAll("&", "and").replaceAll(" ", "-")}`} aria-pressed={filter === category.value} onClick={() => changeFilter(category.value)}><span className={styles.ceramicTile}><CeramicIllustration kind={category.icon} /></span><span>{category.label}</span></button>)}</div>
      </section>

      <section id="classes" data-click-section="discover-classes" className={styles.classes} aria-label={`Browse ${studio.label} classes`}>
        <div className={styles.resultsHeading}><label className={styles.sortField}><span>Sort</span><select aria-label="Sort classes" data-click-id="sort-classes" value={sortBy} onChange={event => { setSortBy(event.target.value);  }}><option value="featured">Most popular</option><option value="soonest">Soonest available</option><option value="price">Lowest price</option></select><ChevronDown size={14} aria-hidden="true" /></label></div>
        <div className={styles.resultsToolbar}><p role="status">{activities.length} {activities.length === 1 ? "class" : "classes"}{filtered ? " found" : " to explore"}</p><div><button type="button" className={styles.smallFilter} data-click-id="filter-budget" aria-pressed={budget} onClick={() => { showSoonest(); setBudget(!budget);  clearFilterParameters(); }}>Under $40</button><button type="button" className={styles.smallFilter} data-click-id="filter-byob" aria-pressed={byobOnly} onClick={() => { setByobOnly(!byobOnly); showSoonest(); }}>BYOB</button><select className={styles.audienceSelect} aria-label="More class filters" data-click-id="filter-audience" value={audience} onChange={event => { setAudience(event.target.value); showSoonest();  }}><option value="any">More filters</option><option value="adults">21+ adults only</option></select>{filtered && <button type="button" className={styles.clearButton} onClick={resetSelection}>Clear <X size={13} aria-hidden="true" /></button>}</div></div>
        {budget && <p className={styles.filterNote}>Under $40 is based on the displayed booking price; check the admission details before booking.</p>}
        {(refreshFailed || data.catalogState === "unavailable" || data.availabilityState === "unavailable") && <p className={styles.dataNote}>We’re refreshing the schedule. Check current prices and availability in Acuity.</p>}
        {activities.length ? <ClassCarousel batchSize={PAGE_SIZE} count={activities.length} resetKey={`${selection}:${city}:${filter}:${search}:${dateWindow}:${sortBy}:${budget}:${audience}:${byobOnly}`}>{activities.map((activity, index) => <ActivityCard key={`${city}:${activity.key}`} activity={refreshFailed ? hideUnverifiedPrices(activity) : activity} position={index + 1} city={city} now={currentTime} />)}</ClassCarousel> : <div className={styles.empty}><CeramicIllustration kind="sprig" /><h3>A little more room to explore.</h3><p>No classes match these choices right now. Try another date or clear a filter.</p>{filter === "Class series" && <p><Link href="/pottery-membership">Explore our online pottery course and enrollment information</Link>.</p>}{city === "chicago" && filter === "Kids & families" && <p><Link href="/kids">Explore children’s workshops and family activities</Link>.</p>}<button type="button" className={styles.outlineButton} onClick={resetSelection}>See all {studio.label} classes <ArrowRight size={16} aria-hidden="true" /></button></div>}
        <Link href={`/events?city=${city}#workshop-catalog-heading`} prefetch={false} className={styles.textLink}>All {studio.label} workshops{city === "eugene" ? ", including those without dates" : ""} <ArrowRight size={16} aria-hidden="true" /></Link>
        <p role="status" className="sr-only">{announcement}</p>
      </section>

      {city === "chicago" && !filtered && <PotteryDateFeature />}
      <section className={styles.invitations} aria-label="More ways to create"><article className={styles.invitation}><div><p className={styles.eyebrow}>THE GIFT OF A LITTLE POSSIBILITY</p><h2>Give a creative moment.</h2><p>A gift card lets them choose what they want to make—and when.</p><Link href={giftHref} className={styles.textLink}>Explore gift cards <ArrowRight size={17} aria-hidden="true" /></Link></div><CeramicIllustration kind="gift" /></article><article className={styles.invitation}><div><p className={styles.eyebrow}>GOOD COMPANY. SOMETHING HANDMADE.</p><h2>Make it a gathering.</h2><p>Birthdays, team days, and just-because celebrations at the studio.</p><Link href="#private-party" className={styles.textLink}>Plan a private party <ArrowRight size={17} aria-hidden="true" /></Link></div><CeramicIllustration kind="community" /></article></section>
      {city === "chicago" && <div className={styles.kidsLink}><CeramicIllustration kind="kids" /><p>Big ideas. Little hands.<span>Creative classes and birthday parties for kids.</span></p><Link href="/kids">Explore kids &amp; birthdays <ArrowRight size={16} aria-hidden="true" /></Link></div>}

      <MonthCalendar key={city} city={city} now={currentTime} activities={calendarActivities}
        scheduleEnd={Date.parse(data.checkedAt) + data.availabilityWindowDays * 86_400_000}
        hasSchedule={verifiedSchedule(data)} refreshing={refreshFailed}
        pickedDate={pickedDate} onPickDate={date => { setDateWindow("any"); setPickedDate(date); }}
        filter={filter} search={search} dateWindow={dateWindow} filtered={filtered}
        onSearchChange={changeSearch} onFilterChange={changeFilter} onClearFilters={resetSelection} />

      {eugenePage ? (
        <section className={styles.studios} id="our-studios" aria-label="Eugene studio information">
          <article>
            <MapPin size={19} aria-hidden="true" />
            <h3>Visit the Eugene studio</h3>
            <p>{studio.streetAddress}<br />{studio.addressLocality}, {studio.addressRegion} {studio.postalCode}</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`} className={styles.textLink}>Get directions <ArrowRight size={16} aria-hidden="true" /></a>
            <p>Visiting from out of town? Pieces left for kiln firing need a later pickup. Check your class listing for finishing options and confirm the pickup date with your instructor.</p>
            <p><a href="/eugene/visit" className="underline underline-offset-4">Studio visit and pottery pickup</a></p>
          </article>
          <article>
            <CalendarDays size={19} aria-hidden="true" />
            <h3>Plan your class</h3>
            <p>Start with Cup Creations or Matcha Bowl for beginner wheel throwing. For two, choose <a className="underline underline-offset-4" href="/eugene/date-night-wheel">Date Night on the Wheel</a>. Each listing shows what your ticket covers.</p>
            <p>Compare <a className="underline underline-offset-4" href="/eugene/beginner-wheel">beginner wheel throwing</a> and <a className="underline underline-offset-4" href="/eugene/handbuilding">handbuilding</a>, or explore <a className="underline underline-offset-4" href="/eugene/painting">painting workshops</a> such as the <a className="underline underline-offset-4" href="/eugene/saturday-watercolor-club">Saturday Watercolor Club</a>.</p>
            <p>Planning a night out? See <a className="underline underline-offset-4" href="/eugene/date-night">all Eugene date-night workshops</a>.</p>
            <p>For younger makers, see our <a className="underline underline-offset-4" href="/eugene/kids-pottery-classes">kids pottery classes in Eugene</a>.</p>
            <a href="#class-calendar" className={styles.textLink}>See Eugene dates <ArrowRight size={16} aria-hidden="true" /></a>
          </article>
        </section>
      ) : (
        <section className={styles.studios} id="our-studios" aria-label="Our studios">{(["chicago", "eugene"] as const).map(place => (
          <article key={place}>
            <MapPin size={19} aria-hidden="true" />
            <h3>{STUDIO_LOCATIONS[place].label}<span>{place === "chicago" ? "Pilsen, Illinois" : "Oregon"}</span></h3>
            <p>{STUDIO_LOCATIONS[place].streetAddress}<br />{STUDIO_LOCATIONS[place].addressLocality}, {STUDIO_LOCATIONS[place].addressRegion} {STUDIO_LOCATIONS[place].postalCode}</p>
            {place === "eugene" ? (
              <a href="/eugene#workshops" className={styles.textLink} onClick={() => {
                if (city !== "eugene") trackCitySelection({ city: "eugene", previous_city: city, placement: "homepage", selection_source: "homepage_finder" });
              }}>Explore Eugene classes <ArrowRight size={16} aria-hidden="true" /></a>
            ) : (
              <button type="button" className={styles.textLink} onClick={() => { selectCity(place); document.getElementById("workshops")?.scrollIntoView({ behavior: "smooth" }); }}>Explore Chicago <ArrowRight size={16} aria-hidden="true" /></button>
            )}
          </article>
        ))}</section>
      )}
    </main>
    <footer className={styles.footer}><div className={styles.footerTop}><Link href="/" className={styles.brand}><BrandLogo className={styles.brandMark} /><span>Color Cocktail Factory<small>CREATE. CONNECT. UNWIND.</small></span></Link><nav aria-label="Footer navigation"><a href="#workshops">Find a class</a><a href="#class-calendar">View calendar</a>{!eugenePage && <a href="/eugene">Eugene pottery classes</a>}<Link href={giftHref}>Gift cards</Link><a href="#private-party">Private parties</a><Link href="/blog">Studio journal</Link><a href="mailto:support@colorcocktailfactory.com">Get in touch</a></nav><CeramicIllustration kind="studio" className={styles.footerDrawing} /></div><div className={styles.footerBottom}><p>Made for making memories.</p><div><a href="https://www.instagram.com/colorcocktailfactory" target="_blank" rel="noopener noreferrer">Instagram</a><PrivacyPreferencesButton /></div></div></footer>
  </div>;
}
