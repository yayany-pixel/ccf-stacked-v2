"use client";

import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { DATE_NIGHT_PHOTOS, FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import BrandLogo from "@/components/BrandLogo";
import { classImageLoader } from "@/lib/classImageLoader";
import Link from "next/link";
import { Coffee, Heart, Amphora, Gem, Flame, Palette, Sprout, Search, CalendarDays, MapPin, ArrowRight, Clock3, Gift, UsersRound } from "lucide-react";
import PrivateEventFormCard from "@/components/PrivateEventFormCard";
import { trackEvent, trackBeginCheckout, trackCardView, trackCardSelect, trackShowMore, trackCitySelection, metaContent } from "@/lib/analytics";
import { trackMetaViewContent } from "@/lib/metaPixel";
import { getCityByParam } from "@/lib/links";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { activitiesForCity, formatNextSession, priceLabel, HOMEPAGE_FILTERS, filterHomepageActivities, type HomepageFilter } from "@/lib/homepage/data";
import type { HomepageActivity, HomepageCity, HomepageData } from "@/lib/homepage/types";
import styles from "./HomePageClient.module.css";
import { HOMEPAGE_REVIEWS } from "@/lib/homepage/reviews";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";
import WorkshopSaleBanner from "@/components/WorkshopSaleBanner";
import { CHICAGO_MILESTONES } from "@/lib/studioMilestones";

function getActivityCardMeta(activity: HomepageActivity): {
  displayPrice: string;
  detailUrl: string;
} {
  const slug = (activity.detailUrl ? activity.detailUrl.replace(/^\/activities\//, "") : "") || activity.key.replace(/^(chicago|eugene|online)-/, "");

  return {
    displayPrice: priceLabel(activity),
    detailUrl: activity.detailUrl || `/activities/${slug}`
  };
}

function ActivityCard({ activity: rawActivity, position, listCity, first }: { activity: HomepageActivity; position: number; listCity: HomepageCity; first: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const upcomingSessions = rawActivity.upcomingSessions?.filter(time => new Date(time).getTime() > now) ?? [];
  const nextAvailability = upcomingSessions[0] ?? null;
  const activity = { ...rawActivity, upcomingSessions, nextAvailability };

  const photo = activity.image;
  const ref = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  const tracking = {city: listCity, class_name: activity.title, class_id: activity.analyticsContentId ?? String(activity.appointmentTypeId), appointment_type_id: activity.bookingVariantIds && activity.bookingVariantIds.length > 1 ? undefined : String(activity.appointmentTypeId), class_category: 'workshop', card_position: position, item_list_name: `Homepage - ${listCity === 'chicago' ? 'Chicago' : 'Eugene'} Workshops`, displayed_price: activity.currentPrice ?? undefined, mode: activity.mode === 'online' ? 'online' : 'in_studio', batch_number: Math.ceil(position / 10)};
  useEffect(() => {
    const node=ref.current; if(!node)return;
    const key=listCity + ':' + activity.key;
    const recordView = () => {
      if (currentPrivacyPreferences().analytics && !seen.current.has(key)) {
        seen.current.add(key);
        trackCardView(tracking);
      } else {
        trackMetaViewContent(metaContent(tracking));
      }
    };
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting && e.intersectionRatio>=0.25)) recordView();
    },{threshold:0.25});
    const consentChanged = (event: Event) => {
      if (!currentPrivacyPreferences().analytics) seen.current.delete(key);
      const box=node.getBoundingClientRect();
      const visibleHeight=Math.max(0,Math.min(box.bottom,window.innerHeight)-Math.max(box.top,0));
      if(box.height>0 && visibleHeight/box.height>=0.25) {
        if (event.type === PRIVACY_EVENT) recordView();
        else trackMetaViewContent(metaContent(tracking));
      }
    };
    window.addEventListener('ccf-meta-consent',consentChanged);
    window.addEventListener(PRIVACY_EVENT,consentChanged);
    observer.observe(node); return ()=>{observer.disconnect();window.removeEventListener('ccf-meta-consent',consentChanged);window.removeEventListener(PRIVACY_EVENT,consentChanged);};
  },[listCity,activity.key,activity.currentPrice,position]);
  if (!photo) return null;

  const cardMeta = getActivityCardMeta(activity);
  const detailHref = listCity === "eugene" && activity.city === "eugene"
    ? cardMeta.detailUrl + "?city=eugene"
    : cardMeta.detailUrl;

  return (
    <article ref={ref} onClick={event => {
      const target=event.target as HTMLElement;
      if (target.closest('[data-variant-booking]')) return;
      const click_target=target.closest('summary') ? 'details' : target.closest('img') ? 'image' : target.closest('h2') ? 'title' : target.closest('a') ? 'explore_class_dates' : 'card';
      trackCardSelect({...tracking,click_target, link_url: detailHref});
    }} className={styles.card} data-activity={activity.key} data-appointment-id={activity.bookingVariantIds?.length === 1 || !activity.bookingVariantIds ? activity.appointmentTypeId : undefined}>
      <div className={styles.photo}>
        {imageFailed ? <p className={styles.imageError}>This photograph is temporarily unavailable.</p> : (
          <Link href={detailHref} className={styles.photoLink} aria-label={`Explore ${activity.title}`} prefetch={false}>
            <Image src={photo.path} alt={photo.alt} width={photo.width} height={photo.height}
              loader={props => classImageLoader({ ...props, width: Math.min(props.width, photo.width) })}
              sizes="(min-width: 1200px) 375px, (min-width: 700px) 46vw, calc(100vw - 32px)"
              priority={first} loading={first ? "eager" : "lazy"}
              style={{ objectPosition: photo.focalPosition }} onError={() => setImageFailed(true)} />
          </Link>
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.badgeRow}>
          {activity.flashSale ? (
            <span className={styles.badgeSale}>⚡ {activity.flashSaleLabel || "Flash Sale — $25"}</span>
          ) : activity.formerPrice && activity.currentPrice !== null && activity.formerPrice.amount > activity.currentPrice ? (
            <span className={styles.badgeSale}>⚡ Limited-Time Sale</span>
          ) : null}
          {(activity.minimumAge === 21 || activity.adultThemed) && (
            <span className={styles.badgeAge || styles.badgeWeekend}>🔞 21+ Adults Only</span>
          )}
          {activity.byob && <span className={styles.badgeWeekend}>🥂 BYOB</span>}
          {activity.beginnerFriendly && <span className={styles.badgePopular}>✨ First-Timer Friendly</span>}
        </div>
        {activity.mode === "online" && <p className={styles.eyebrow}>Live Online · Join from home</p>}
        {(activity.minimumAge === 21 || activity.adultThemed) ? (
          <p className={styles.eyebrow}>🔞 Adults Only (21+) · {activity.ageRestriction ?? "Valid photo ID required"}</p>
        ) : null}
        <h2>
          <Link href={detailHref} className={styles.titleLink} prefetch={false}>
            {activity.title}
          </Link>
        </h2>
        <p className={styles.description}>{activity.description}</p>
        {activity.durationMinutes && <p className={styles.duration}><Clock3 size={14} aria-hidden="true"/> {activity.durationMinutes} min</p>}
        <div className={styles.facts} aria-live="polite">
          <p className={styles.price}>
            {activity.formerPrice && activity.currentPrice !== null && activity.formerPrice.amount > activity.currentPrice && activity.formerPrice.evidence && <del aria-label="Original price">${activity.formerPrice.amount} {activity.priceUnit} </del>}
            {cardMeta.displayPrice}
          </p>
          <p className={styles.nextDate}>{formatNextSession(activity)}</p>
        </div>
        <details className={styles.classDetails}>
          <summary>Workshop details{activity.bookingVariants ? " & options" : ""}</summary>
          {activity.durationMinutes && <p>{activity.durationMinutes} minutes</p>}
          {activity.beginnerFriendly && <p>Beginner-friendly</p>}
          {activity.byob && <p>BYOB · ages 21+ for alcohol</p>}
          {activity.ageRestriction && <p>{activity.ageRestriction}</p>}
          {activity.listingDescription && <p className={styles.listing}>{activity.listingDescription}</p>}
          {activity.pickupNotes?.map(note => <p key={note}>{note}</p>)}
          {(activity.upcomingSessions?.length ?? 0) > 1 && <><h3>Upcoming sessions</h3><ul>{activity.upcomingSessions!.map(time => <li key={time}>{formatNextSession({...activity, nextAvailability: time}).replace(/^Next: /, "")}</li>)}</ul></>}
          {activity.bookingVariants && activity.bookingVariants.length > 1 && (
            <div>
              <h3>Available styles &amp; pricing</h3>
              {activity.bookingVariants.map(variant => {
                const variantLabel =
                  variant.appointmentTypeId === 95416771
                    ? "Table Lamp"
                    : variant.appointmentTypeId === 79374537
                    ? "Hanging Lamp"
                    : variant.appointmentTypeId === 95894050
                    ? "Date Night for Two"
                    : variant.title.replace(/^chicago\s*-\s*/i, "").replace(/\s*-\s*Chicago$/i, "");
                const bookingUrl = variant.bookingUrl ?? `https://colorcocktailfactory.as.me/?appointmentType=${variant.appointmentTypeId}`;
                return (
                  <div key={variant.appointmentTypeId} className={styles.variant}>
                    <a
                      href={bookingUrl}
                      data-variant-booking=""
                      data-analytics-booking="true"
                      onClick={() => {
                        const vTracking = {
                          ...tracking,
                          class_name: variant.title,
                          class_id: String(variant.appointmentTypeId),
                          appointment_type_id: String(variant.appointmentTypeId),
                          displayed_price: variant.currentPrice ?? undefined,
                          click_target: "variant_booking",
                          link_url: bookingUrl,
                        };
                        trackCardSelect(vTracking);
                        trackBeginCheckout({
                          city: listCity,
                          class_name: variant.title,
                          class_id: String(variant.appointmentTypeId),
                          appointment_type_id: String(variant.appointmentTypeId),
                          link_url: bookingUrl,
                          displayed_price: variant.currentPrice ?? undefined,
                          click_target: "variant_booking",
                          booking_provider: "acuity",
                        });
                      }}
                    >
                      {variantLabel} — {priceLabel(variant)} →
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </details>
        <Link
          href={detailHref}
          className={styles.bookButton}
          aria-label={`Explore class & dates for ${activity.title}`}
        >
          Explore Class &amp; Dates <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default function HomePageClient({ initialData, initialCity = "chicago" }: { initialData: HomepageData; initialCity?: HomepageCity }) {
  const [city, setCity] = useState<HomepageCity>(initialCity);
  const [data, setData] = useState(initialData);
  const [visibleCount, setVisibleCount] = useState(10);
  const [filter, setFilter] = useState<HomepageFilter>("All workshops");
  const [search, setSearch] = useState("");
  const [dateWindow, setDateWindow] = useState("any");
  const [sortBy, setSortBy] = useState("featured");
  const [isPartyExpanded, setIsPartyExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const revealAnchor = useRef<string | null>(null);

  const cityRef = useRef(initialCity);
  const restored = useRef(false);
  const selectCity = useCallback((nextCity: HomepageCity, remember = true, source = "homepage_toggle") => {
    const previous_city = cityRef.current;
    cityRef.current = nextCity;
    trackCitySelection({city:nextCity,previous_city,placement:"homepage",selection_source:source});
    setCity(nextCity);
    setFilter("All workshops");
    setSearch(""); setDateWindow("any"); setSortBy("featured");
    setVisibleCount(10);
    setAnnouncement(`Showing ${STUDIO_LOCATIONS[nextCity].label} workshops.`);
    if (remember) {
      try { localStorage.setItem("preferredCity", nextCity); localStorage.setItem("ccf-city", nextCity); } catch {}
      const url = new URL(window.location.href);
      url.searchParams.set("location", nextCity);
      window.history.replaceState(window.history.state, "", url);
      window.dispatchEvent(new Event("ccf-city-change"));

    }
  }, []);

  useEffect(() => {
    const restoreCity = () => {
      const search = new URLSearchParams(window.location.search);
      const query = search.get("city") || search.get("location");
      if (query === "chicago" || query === "eugene") { selectCity(query, true, "url_parameter"); }
      
      const occasion = search.get("occasion");
      const category = search.get("category");
      let selectedFilter: HomepageFilter | null = null;
      if (occasion === "date-night") selectedFilter = "Date night";
      else if (category === "pottery") selectedFilter = "Pottery";
      else if (category === "glass") selectedFilter = "Glass & lamps";
      else if (category === "under-40" || category === "lowest-prices") selectedFilter = "Under $40";
      else if (category === "21-plus" || category === "adults-only" || category === "21-adults-only") selectedFilter = "21+ Adults Only";
      
      if (selectedFilter) {
        setFilter(selectedFilter);
        setTimeout(() => {
          document.getElementById("workshops")?.scrollIntoView({ behavior: "smooth" });
        }, 300);
      }
    };
    if (!restored.current) { restored.current = true; restoreCity(); }
    setHydrated(true);
    window.addEventListener("popstate", restoreCity);
    return () => window.removeEventListener("popstate", restoreCity);
  }, [selectCity]);

  useEffect(() => {
    let controller: AbortController | null = null;
    let active = true;
    const refresh = async () => {
      if (document.hidden) return;
      controller?.abort();
      controller = new AbortController();
      const requestController = controller;
      const timeout = window.setTimeout(() => requestController.abort(), 20000);
      setRefreshing(true);
      try {
        const response = await fetch("/api/homepage", { signal: requestController.signal });
        if (!response.ok) throw new Error("Homepage data unavailable");
        const nextData: HomepageData = await response.json();
        if (!Array.isArray(nextData.activities)) throw new Error("Invalid homepage data");
        if (active && controller === requestController) {
          setData(nextData);
          setRefreshFailed(nextData.catalogState === "unavailable" || nextData.availabilityState === "unavailable");
        }
      } catch {
        if (active && controller === requestController) {
          setRefreshFailed(true);
          setData(previous => ({ ...previous, activities: previous.activities.map(activity => ({ ...activity, currentPrice: null, nextAvailability: null, upcomingSessions: [], availabilityState: "unavailable" })) }));
        }
      } finally {
        window.clearTimeout(timeout);
        if (active && controller === requestController) setRefreshing(false);
      }
    };
    void refresh();
    const interval = window.setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => { active = false; controller?.abort(); window.clearInterval(interval); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  const cityActivities = activitiesForCity(data.activities, city);
  const now = Date.now();
  const windowHours = dateWindow === "48h" ? 48 : dateWindow === "7d" ? 168 : 0;
  const query = search.trim().toLowerCase();
  const activities = filterHomepageActivities(cityActivities, filter).filter(activity => {
    const searchable = [activity.title, activity.description, ...(activity.bookingVariants ?? []).map(v => v.title)].join(" ").toLowerCase();
    if (query && !query.split(/\s+/).every(word => searchable.includes(word))) return false;
    if (windowHours && !(activity.upcomingSessions ?? []).some(time => { const stamp = Date.parse(time); return stamp > now && stamp <= now + windowHours * 3600000; })) return false;
    return true;
  });
  if (sortBy === "soonest" && filter !== "Under $40") activities.sort((a,b) => (a.nextAvailability ? Date.parse(a.nextAvailability) : Infinity) - (b.nextAvailability ? Date.parse(b.nextAvailability) : Infinity) || a.priority - b.priority);
  if (sortBy === "price") activities.sort((a,b) => (a.currentPrice ?? Infinity) - (b.currentPrice ?? Infinity) || a.priority - b.priority);
  const visible = activities.slice(0, visibleCount);
  const studio = STUDIO_LOCATIONS[city];
  const heroPhoto = FIRST_POTTERY_PHOTOS[city];
  const changeFilter = (option: HomepageFilter, jump = false) => { setFilter(option); setVisibleCount(10); revealAnchor.current = null; setAnnouncement(`Showing ${option.toLowerCase()} in ${studio.label}.`); trackEvent("homepage_filter_selected", { city, placement: "homepage", class_category: option }); if (jump) document.getElementById("workshops")?.scrollIntoView({ behavior: "smooth" }); };
  const categoryTiles = [{ label: "Pottery", value: "Pottery", icon: Coffee }, { label: "Date night", value: "Date night", icon: Heart }, { label: "Wheel throwing", value: "Wheel throwing", icon: Amphora }, { label: "Handbuilding", value: "Handbuilding", icon: Palette }, { label: "Glass & lamps", value: "Glass & lamps", icon: Gem }, { label: "Candles", value: "Candles", icon: Flame }, { label: "Painting", value: "Painting", icon: Palette }, { label: "Bonsai & terrariums", value: "Plants", icon: Sprout }] as const;

  useEffect(() => {
    if (!revealAnchor.current) return;
    document.querySelector<HTMLElement>(`[data-activity="${revealAnchor.current}"]`)?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    revealAnchor.current = null;
  }, [visibleCount]);

  const showMore = () => {
    const count = Math.min(10, activities.length - visibleCount);
    revealAnchor.current = activities[visibleCount]?.key ?? null;
    setVisibleCount(previous => previous + count);
    setAnnouncement(`${count} more workshops added. ${Math.min(visibleCount + count, activities.length)} workshops shown.`);
    trackShowMore({ city, previous_visible_count: visibleCount, new_visible_count: visibleCount + count, batch_number: Math.ceil((visibleCount + count) / 10), total_available_classes: activities.length });
  };

  return (
    <div className={`studio-home ${styles.home} ${styles.editorial}`}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Color Cocktail Factory home">
            <BrandLogo className={styles.brandMark} />
            <span>Color Cocktail <span>Factory</span></span>
          </Link>
          <nav className={styles.desktopNav} aria-label="Main navigation"><a href="#classes">Classes</a><Link href="/kids">Kids &amp; Birthdays</Link><a href="#private-party">Private parties</a><Link href="/gift-cards">Gift cards</Link></nav>
          <div className={styles.headerActions}><a className={styles.headerBook} href="#workshops">Book a class <ArrowRight size={16} aria-hidden="true" /></a>
            <div className={styles.citySelector} role="group" aria-label="Choose your studio">
              {(["chicago", "eugene"] as const).map(option => <button key={option} type="button" disabled={!hydrated} aria-pressed={city === option} onClick={() => selectCity(option)}>{STUDIO_LOCATIONS[option].label}</button>)}
            </div>
            <details className={styles.menu}>
              <summary aria-label="Open navigation menu"><span aria-hidden="true">☰</span><span className={styles.menuLabel}>Menu</span></summary>
              <nav aria-label="More navigation" onClick={event => { if ((event.target as HTMLElement).closest("a")) event.currentTarget.closest("details")?.removeAttribute("open"); }}>
                <a href="#classes">All classes</a><Link href="/kids">Kids &amp; Birthdays</Link><a href="#private-party">Private parties</a><Link href="/gift-cards">Gift cards</Link>
                <Link href="/blog">Studio journal</Link><Link href="/teach">Teach with us</Link><Link href={`/${city}`}>{studio.label} studio</Link>
                <Link href={`/${city}/paper-pigment`}>Pigment Lab</Link><Link href="/activities/date-night-wheel">Date night pottery</Link><Link href="/activities/mosaic">Mosaics & glass</Link><Link href="/activities/bonsai">Bonsai</Link>
                <div id="home-help" />
              </nav>
            </details>
          </div>
        </div>
      </header>
      <main tabIndex={-1} id="main-content" className={styles.main}>
        <section className={styles.editorialHero} aria-labelledby="editorial-title">
          <div className={styles.heroCopy}>
            <p className={styles.heroKicker}>THE ART OF MAKING · {studio.label.toUpperCase()}</p>
            <h1 id="editorial-title">Make something<br /><em>beautiful.</em></h1>
            <p>Slow down, get your hands into something new, and make a little time for creativity. Pottery, glass, mosaics and more in {studio.label}.</p>
            <a href="#workshops" className={styles.heroButton}>Find your next class <ArrowRight size={19} aria-hidden="true" /></a>
            <span className={styles.heroNote}>Come as you are. Beginners welcome at eligible workshops.</span>
          </div>
          <div className={styles.heroVisual}>
            <Image src={heroPhoto.path} alt={heroPhoto.alt} width={heroPhoto.width} height={heroPhoto.height} loader={classImageLoader} priority sizes="(min-width: 900px) 660px, 100vw" />
            <div className={styles.heroArt} aria-hidden="true"><svg viewBox="0 0 240 240" fill="none"><circle cx="120" cy="120" r="113" fill="#eee5cf" stroke="#bfab8c" strokeWidth="2"/><circle cx="120" cy="120" r="101" stroke="#23496f" strokeWidth="1.5" strokeDasharray="2 6"/><circle cx="120" cy="120" r="88" stroke="#23496f" strokeWidth="1.2"/><g stroke="#23496f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M42 145 Q68 132 84 145 T128 141 T198 145 M44 152 Q70 140 95 153 T150 149 T197 153 M84 135 L84 104 L116 80 L148 103 L148 135 Z M80 108 L115 78 L153 108 M91 135 V113 H104 V135 M119 114 H136 V125 H119 Z M139 95 V83 H146 V101 M55 133 Q60 100 77 87 M58 120 Q44 112 46 102 Q60 102 58 120 M66 107 Q82 108 84 98 Q70 96 66 107 M60 129 Q73 124 78 131 M167 139 Q167 108 184 94 M172 122 Q157 114 159 104 Q172 105 172 122 M179 111 Q194 112 196 101 Q182 100 179 111 M48 160 L69 156 M84 161 L111 157 M134 164 L158 158 M177 162 L192 159"/><path d="M107 62 Q99 55 104 49 M116 65 Q108 57 114 52 M125 65 Q117 55 126 48" strokeWidth="1.4"/></g><text x="120" y="181" textAnchor="middle" fill="#23496f" fontFamily="Georgia, serif" fontSize="12" letterSpacing="2">MADE BY HAND</text></svg></div>
            <span className={styles.heroCaption}>A little time to make something of your own.</span>
          </div>
        </section>
        <section className={styles.browse} aria-labelledby="browse-title">
          <div className={styles.sectionHeading}><p className={styles.eyebrow}>FIND YOUR CREATIVE MOMENT</p><h2 id="browse-title">What would you like to make?</h2><p>Pick a studio, a workshop and a time that feels right.</p></div>
          <div className={styles.categoryTiles}>
            {categoryTiles.map(({label,value,icon:Icon}) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => changeFilter(value, true)}><span className={styles.tileIcon}><Icon size={29} strokeWidth={1.5} aria-hidden="true" /></span><span>{label}</span></button>)}
            <Link href="/kids"><span className={styles.tileIcon}><UsersRound size={29} strokeWidth={1.5} aria-hidden="true" /></span><span>Kids &amp; birthdays</span></Link>
          </div>
        </section>
        <section id="workshops" className={styles.finder} aria-labelledby="finder-title">
          <div className={styles.finderTop}><div><p className={styles.eyebrow}>THE WORKSHOP CALENDAR</p><h2 id="finder-title">Explore classes in {studio.label}</h2></div><Link href="/gift-cards" className={styles.quietLink}><Gift size={16} aria-hidden="true"/> Gift a class</Link></div>
          <div className={styles.finderFields}>
            <label><span><MapPin size={15} aria-hidden="true"/> Studio</span><select value={city} onChange={event=>selectCity(event.target.value as HomepageCity, true, "editorial_finder")}><option value="chicago">Chicago · Pilsen</option><option value="eugene">Eugene · Oregon</option></select></label>
            <label><span><CalendarDays size={15} aria-hidden="true"/> When</span><select value={dateWindow} onChange={event=>{setDateWindow(event.target.value);setVisibleCount(10)}}><option value="any">Any date</option><option value="48h">Next 48 hours</option><option value="7d">Next 7 days</option></select></label>
            <label><span><Search size={15} aria-hidden="true"/> Find a class</span><input type="search" value={search} onChange={event=>{setSearch(event.target.value);setVisibleCount(10)}} placeholder="Mug, mosaic, date night…" /></label>
            <label><span>Sort by</span><select value={sortBy} onChange={event=>{setSortBy(event.target.value);setVisibleCount(10)}}><option value="featured">Studio picks</option><option value="soonest">Soonest available</option><option value="price">Lowest price</option></select></label>
          </div>
          <div className={styles.filterTitle}><span>Filter by experience</span><button type="button" onClick={()=>{setSearch("");setDateWindow("any");setSortBy("featured");changeFilter("All workshops")}}>Clear filters</button></div>
        <div className={styles.filters} role="group" aria-label="Filter workshops">
          {HOMEPAGE_FILTERS.map(option => <button key={option} type="button" aria-pressed={filter === option} onClick={() => changeFilter(option)}>{option}</button>)}
        </div>
        </section>
        <p className={styles.filterCount} role="status">{filter === "Under $40" || filter === ("Lowest prices" as any)
          ? `${activities.length} workshops under $40 · ${studio.label} · Lowest to highest listed ticket price. Tickets may cover one or two people; check each card.`
          : filter === "21+ Adults Only"
          ? `${activities.length} 21+ adults-only workshops · ${studio.label}`
          : `${activities.length} ${filter === "All workshops" ? "workshops" : filter.toLowerCase() + " workshops"} · ${studio.label}`}</p>
        {!activities.length && <p className={styles.empty}>{filter === "Under $40" || filter === ("Lowest prices" as any) ? "Current prices are unavailable right now. Try All workshops to explore classes and check prices at booking." : "No matching workshops are listed right now. Try another filter or city."}</p>}
        <div className={styles.feed} id="classes" aria-label={`${studio.label} creative workshops`}>
          {visible.map((activity, index) => <ActivityCard key={activity.key} activity={activity} position={index + 1} listCity={city} first={index === 0} />)}
        </div>
        {visibleCount < activities.length && <div className={styles.more}><button type="button" disabled={!hydrated} onClick={showMore}>Show me more</button><p>{visible.length} of {activities.length} workshops</p></div>}
        <p role="status" className="sr-only">{announcement}</p>
        {city === "chicago" && <section className={styles.studioMilestones} aria-label="Our Chicago studio at a glance">
          <p><strong>{CHICAGO_MILESTONES.customers}</strong> customers served in Chicago</p>
          <p><strong>{CHICAGO_MILESTONES.rating}<span aria-hidden="true"> ★</span></strong> average rating</p>
          <p>Creating together since <strong>{CHICAGO_MILESTONES.since}</strong></p>
        </section>}
        <section className={styles.experienceStrip} aria-label="Ways to create"><Link href="#private-party"><UsersRound aria-hidden="true"/><div><h3>Make it a private party</h3><p>Celebrate and create together.</p></div><ArrowRight size={18} aria-hidden="true"/></Link><Link href="/gift-cards"><Gift aria-hidden="true"/><div><h3>Give a creative moment</h3><p>Let them choose their next class.</p></div><ArrowRight size={18} aria-hidden="true"/></Link></section>
        <aside className={styles.kidsCallout} aria-label="Kids pottery and birthdays"><strong>Big ideas. Little hands.</strong><span>Kids pottery &amp; creative birthday parties</span><Link href="/kids">Explore Kids &amp; Birthdays →</Link></aside>
          <section id="private-party" className={`${styles.party} ${isPartyExpanded ? styles.partyExpanded : styles.partyCollapsed}`} aria-labelledby="private-party-title">
            <div className={styles.partyIntro}>
              <div className={styles.partyHeaderRow}>
                <span className={styles.partyBadge}>🎉 Private Events</span>
                <span className={styles.partyGroupSize}>8–50+ Guests</span>
              </div>
              <h2 id="private-party-title">Make it a <em>private party.</em></h2>
              <p className={styles.partySummary}>Birthdays, team-building, bachelorettes, and creative get-togethers in {studio.label}.</p>
              <p className={styles.partyDetailText}>Planning for 8–50+ guests? Share your city, preferred date, group size, and activity. Studio staff confirm the space, options, and quote for your event.</p>
              <p className={styles.partyDetailText}><Link href="/group-pricing" className="underline underline-offset-4">See adult group prices for 10 or 20 guests →</Link></p>
              <div className={styles.partyToggleRow}>
                <button
                  type="button"
                  className={styles.partyToggleBtn}
                  onClick={() => setIsPartyExpanded(previous => !previous)}
                  aria-expanded={isPartyExpanded}
                  aria-controls="private-party-quote"
                >
                  {isPartyExpanded ? "Collapse inquiry form ↑" : "Request Private Party Quote ↓"}
                </button>
              </div>
            </div>
            <div id="private-party-quote" style={{ scrollMarginTop: "100px" }} className={isPartyExpanded ? styles.formVisible : styles.formHidden}>
              <PrivateEventFormCard city={getCityByParam(city)} timeWindows={[]} variant="homepage" onCityChange={selectCity} />
            </div>
          </section>
        {city === "chicago" && <Link href="/chicago/painting#calendar" className={styles.paintFeature}>
          <Image src="https://cdn-s.acuityscheduling.com/appointmentType-thumb-101137400.jpg" alt="Van Gogh Visits Chicago workshop painting" width={600} height={600} />
          <div><p className={styles.eyebrow}>Pilsen · Sip &amp; Paint</p>
            <h2>Van Gogh Visits Chicago</h2>
            <p>Paint the Chicago skyline with Van Gogh’s swirling brushstrokes.</p>
            <p>Third Tuesdays · 6:30–8:30 p.m. · $39 per person</p>
            <strong>See the Sip &amp; Paint calendar →</strong>
          </div>
        </Link>}
        <WorkshopSaleBanner />
        <div className={styles.saleCalloutRow}>
          <button
            type="button"
            onClick={() => {
              setFilter("Under $40");
              trackEvent("homepage_filter_selected", {city, placement: "sale_shortcut", class_category: "Under $40"});
              setVisibleCount(10);
              document.getElementById("workshops")?.scrollIntoView({ behavior: "smooth" });
            }}
            className={styles.saleLink}
          >
            Creative Workshops Starting at $25 →
          </button>
        </div>

        <section className={styles.enrichment} aria-labelledby="workshop-inspiration">
          <p className={styles.eyebrow}>From the studio</p><h2 id="workshop-inspiration">A little inspiration for your next creation.</h2>
          <div className={styles.gallery}>{cityActivities.filter(activity => /bonsai|cat vase|turkish/i.test(activity.title)).slice(0, 3).map(activity => <figure key={activity.key}>
            <Image src={activity.image!.path} alt={activity.image!.alt} width={activity.image!.width} height={activity.image!.height} loader={classImageLoader} sizes="(min-width: 680px) 320px, 85vw" loading="lazy" />
            <figcaption>{activity.title}</figcaption>
          </figure>)}</div>
          <p className={styles.dataStatus}>Workshop photos from our approved studio collection. Each guest’s creation is their own.</p>
        </section>
        {HOMEPAGE_REVIEWS.some(review => review.city === city) && <section className={styles.enrichment} aria-labelledby="guest-reviews">
          <p className={styles.eyebrow}>In our guests’ words</p><h2 id="guest-reviews">Made here. Remembered together.</h2>
          {HOMEPAGE_REVIEWS.filter(review => review.city === city).map(review => <figure className={styles.review} key={review.sourceUrl + review.attribution}>
            <blockquote>{review.quote}</blockquote><figcaption>{review.attribution} · {review.workshop} · <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer">{review.sourceLabel}</a></figcaption>
          </figure>)}
        </section>}
        <section className={styles.enrichment} aria-labelledby="before-visit">
          <p className={styles.eyebrow}>A few useful details</p><h2 id="before-visit">Before you visit {studio.label}</h2>
          {city === "chicago" && (
            <details>
              <summary>Where should we eat before or after our workshop in Pilsen?</summary>
              <p>Our Chicago studio is at 1142 W. 18th Street, surrounded by Pilsen’s restaurants, cafés, and bakeries. Whether you’re looking for tacos, coffee, a quick bite, or dinner after making art, our neighborhood guide has ideas to explore. Check each place’s current hours and leave enough time to arrive for your class.</p>
              <Link href="/blog/pilsen-student-guide">Explore our Pilsen food and neighborhood guide →</Link>
            </details>
          )}
          <details><summary>Where do I go, and where can I park?</summary><p>{studio.address}. Check local parking signs and allow time to arrive. For parking or accessibility guidance, contact the studio before your visit.</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`} target="_blank" rel="noopener noreferrer">Open studio map →</a></details>
          <details><summary>What’s included, and what do I take home?</summary><p>Open Workshop details on a card for the class listing. Materials, tools, finishing fees, and pickup arrangements vary. Pottery may need firing and a later pickup; a finished wheel-thrown piece is not guaranteed.</p></details>
          <details><summary>Can I bring drinks?</summary><p>Look for BYOB in the workshop details and confirm your class’s rules. Alcohol is for guests 21+ with valid ID. Bring your own cups, ice, and mixers, and keep drinks away from art-making surfaces.</p></details>
          <details><summary>Do I need experience? Can children attend?</summary><p>Look for the beginner-friendly note and check the age requirements on your chosen booking listing. Ask staff about suitability for children before booking; age requirements vary by workshop.</p></details>
          <details><summary>What if I need to cancel or change my date?</summary><p>Policies vary by booking. Refer to your booking confirmation and contact <a href="mailto:support@colorcocktailfactory.com">support@colorcocktailfactory.com</a> with your booking details. Staff handle cancellation and rescheduling requests.</p></details>
        </section>
        <section className={styles.enrichment} id="homepage-gift-cards" aria-labelledby="homepage-gift-heading">
          <p className={styles.eyebrow}>Give them something to look forward to</p>
          <h2 id="homepage-gift-heading">Gift a {studio.label} creative experience—let them choose the date.</h2>
          <div className={styles.giftGrid}>
            <article className={styles.giftFeatureCard}>
              <div>
                <WorkshopCardPhoto photo={DATE_NIGHT_PHOTOS[city]} className="mb-4 aspect-[2/1] rounded-lg" />
                <div className={styles.giftFeatureMeta}>
                  {city === "chicago" ? "$55 for two · Chicago — Pilsen" : "$50 for two · Eugene, OR"} · Covers 2 Guests (Shared Wheel)
                </div>
                <h3>Pottery Date Night for Two</h3>
                <p className={styles.giftFeatureCopy}>
                  “Give your favorite couple a little clay, a little laughter, and time together.”
                </p>
                <p className={styles.giftFeatureFacts}>
                  Includes 90-minute guided wheel session for 2 guests sharing 1 wheel, clay, tools, and cleanup. Optional kiln firing &amp; glazing extra.
                </p>
              </div>
              <Link
                href={`/gift-cards?city=${city}&gift=pottery-date-night-for-two&workshop=date-night-wheel#pottery-date-night-for-two`}
                className={styles.giftFeatureCta}
                onClick={() =>
                  trackEvent("cta_click", {
                    event_category: "CTA",
                    cta_location: "Homepage Gift Section",
                    cta_text: "Gift a Date Night",
                    cta_type: "primary",
                    city,
                    class_name: "Pottery Date Night for Two",
                    class_id: "pottery-date-night-for-two",
                  })
                }
              >
                <span>Gift a Date Night ({studio.label})</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>
            <article className={styles.giftFeatureCard}>
              <div>
                <WorkshopCardPhoto photo={FIRST_POTTERY_PHOTOS[city]} className="mb-4 aspect-[2/1] rounded-lg" />
                <div className={styles.giftFeatureMeta}>
                  {city === "chicago" ? "$45 per person · Chicago — Pilsen" : "$35 per person · Eugene, OR"} · Covers 1 Guest (Individual Wheel)
                </div>
                <h3>Their First Pottery Class (Beginner Pottery)</h3>
                <p className={styles.giftFeatureCopy}>
                  “For the person who keeps saying, ‘I’ve always wanted to try that.’”
                </p>
                <p className={styles.giftFeatureFacts}>
                  Includes 90-minute beginner wheel-throwing instruction for 1 guest, clay, tools, and cleanup. Optional kiln firing &amp; glazing extra.
                </p>
              </div>
              <Link
                href={`/gift-cards?city=${city}&gift=their-first-pottery-class&workshop=beginner-wheel#their-first-pottery-class`}
                className={styles.giftFeatureCta}
                onClick={() =>
                  trackEvent("cta_click", {
                    event_category: "CTA",
                    cta_location: "Homepage Gift Section",
                    cta_text: "Gift Their First Spin",
                    cta_type: "primary",
                    city,
                    class_name: "Their First Pottery Class",
                    class_id: "their-first-pottery-class",
                  })
                }
              >
                <span>Gift Their First Spin ({studio.label})</span>
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
          <div className={styles.giftCollectionRow}>
            <p className={styles.dataStatus} style={{ margin: 0 }}>
              Unsure which workshop they’ll pick? Explore flexible dollar-value certificates ($50–$250) and printable keepsake cards.
            </p>
            <Link
              href={`/gift-cards?city=${city}`}
              className={styles.giftCollectionLink}
              onClick={() =>
                trackEvent("cta_click", {
                  event_category: "CTA",
                  cta_location: "Homepage Gift Section",
                  cta_text: "Explore Full Gift Collection",
                  cta_type: "secondary",
                  city,
                })
              }
            >
              Explore the full {studio.label} gift collection →
            </Link>
          </div>
        </section>
        <section className={styles.studioInfo} aria-label="Selected studio">
          <p className={styles.eyebrow}>Meet us at the studio</p><h2>{studio.label}{city === "chicago" ? ", Pilsen" : ", Oregon"}</h2><p>{studio.address}</p>
          <p className={styles.dataStatus}>{refreshing ? "Checking current class details…" : refreshFailed || data.catalogState === "unavailable" || data.availabilityState === "unavailable" ? "Some live details are temporarily unavailable. Choose a date to check the studio’s current schedule." : "Prices and upcoming sessions come from the studio’s booking calendar. Your studio’s local time is shown."}</p>
          <Link href={`/gift-cards?city=${city}`}>Give a little creative time <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
    </div>
  );
}
