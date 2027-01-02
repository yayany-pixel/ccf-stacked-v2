"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import BookingLink from "@/components/BookingLink";
import type { EventFilters, ListedEvent } from "@/lib/eventListing";
import { CLASS_FILTERS, DATE_FILTERS } from "@/lib/workshopFilters";
import { CRAFT_ICON } from "./craftIcons";
import EventRows from "./EventRows";
import { Icon } from "./Logo";
import styles from "./EventsBoard.module.css";

const CITIES = [["all", "Everywhere"], ["Chicago", "Chicago"], ["Eugene", "Eugene"], ["Virtual", "Online"]];

type Props = { events: ListedEvent[]; total: number; city: string; category: string; filters: EventFilters; page: number; pageSize: number; /** Shown between the filters and the list. */ children?: ReactNode };

/** Every session in the order it happens, like a departure board: the hour, the class, the price, the button. */
export default function EventsBoard(props: Props) {
  // A new choice starts a new list; "Load more" belongs to the old one.
  return <Sessions key={JSON.stringify([props.city, props.category, props.filters, props.page])} {...props} />;
}

function Sessions({ events: first, total, city, category, filters, page, pageSize, children }: Props) {
  const query = useSearchParams(), router = useRouter();
  const [search, setSearch] = useState(filters.q ?? "");
  const [tools, setTools] = useState(Boolean(filters.q || filters.byob === "1" || filters.budget === "1" || filters.audience === "adults"));
  const [events, setEvents] = useState(first);
  const [more, setMore] = useState(page * pageSize < total);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const end = useRef<HTMLDivElement>(null), request = useRef<AbortController | null>(null);
  const last = events[events.length - 1];

  useEffect(() => () => request.current?.abort(), []);

  const loadMore = useCallback(async () => {
    if (!last || !more || request.current) return;
    const controller = request.current = new AbortController();
    setStatus("loading");
    try {
      const params = new URLSearchParams({ city, category, after: last.startDate, id: last.id, when: filters.when || "any", byob: filters.byob || "0", audience: filters.audience || "any", budget: filters.budget || "0", q: filters.q || "" });
      const response = await fetch(`/api/events/more?${params}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Could not load classes");
      const batch: { events: ListedEvent[]; hasMore: boolean } = await response.json();
      if (controller.signal.aborted) return;
      setEvents(known => { const seen = new Set(known.map(event => event.id)); return [...known, ...batch.events.filter(event => !seen.has(event.id))]; });
      setMore(batch.hasMore);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      request.current = null;
    }
  }, [last, more, city, category, filters]);

  useEffect(() => {
    if (!more || status !== "idle" || !end.current) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) void loadMore(); }, { rootMargin: "300px" });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [more, loadMore, status]);

  const choose = (key: string, value: string) => {
    const next = new URLSearchParams(query.toString());
    if (["all", "any", "0", ""].includes(value)) next.delete(key); else next.set(key, value);
    if (key !== "page") next.delete("page");
    router.push(`/events${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const toggle = (key: "byob" | "budget" | "audience", on: string, label: string) =>
    <button type="button" aria-pressed={filters[key] === on} onClick={() => choose(key, filters[key] === on ? "0" : on)}>{label}</button>;

  const narrowed = city !== "all" || category !== "all" || filters.q || filters.byob === "1" || filters.budget === "1" || (filters.when && filters.when !== "any") || (filters.audience && !["any", "0"].includes(filters.audience));

  return (
    <div className={styles.board}>
      <div className={styles.cities} role="group" aria-label="Choose a studio">{CITIES.map(([value, label]) =>
        <button type="button" key={value} aria-pressed={city === value} onClick={() => choose("city", value)}>{label}</button>)}</div>
      <div className={styles.crafts} role="group" aria-label="Choose a craft">{CLASS_FILTERS.map(filter => { const value = filter === "All classes" ? "all" : filter;
        return <button type="button" key={filter} aria-pressed={category === value} onClick={() => choose("category", value)}><Icon name={CRAFT_ICON[filter] ?? "more"} size={32} />{value === "all" ? "All" : filter}</button>; })}</div>
      <div className={styles.summary}>
        <label><span className="sr-only">When</span><select value={filters.when || "any"} onChange={event => choose("when", event.target.value)}>{DATE_FILTERS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <p role="status">{total.toLocaleString("en-US")} {total === 1 ? "session" : "sessions"}</p>
        <button type="button" aria-expanded={tools} aria-controls="event-tools" aria-label="Search and filter" onClick={() => setTools(!tools)}><Icon name="search" size={24} /> Search</button>
      </div>
      <form id="event-tools" className={styles.tools} role="search" hidden={!tools} onSubmit={event => { event.preventDefault(); choose("q", search.trim()); }}>
        <label><span className="sr-only">Find a class</span><input type="search" enterKeyHint="search" placeholder="Mug, mosaic, bonsai…" value={search} onChange={event => setSearch(event.target.value)} /></label>
        <button type="submit">Find</button>
        {toggle("budget", "1", "Under $40")}{toggle("byob", "1", "BYOB")}{toggle("audience", "adults", "21+ only")}
      </form>
      {narrowed && <p className={styles.clear}><button type="button" onClick={() => router.push("/events", { scroll: false })}>Clear and see every session</button></p>}

      {children}
      {page > 1 && <p className={styles.clear}><button type="button" onClick={() => choose("page", String(page - 1))}>Earlier sessions</button></p>}
      <EventRows events={events} action={(event, position) =>
        <BookingLink href={event.bookingUrl} target="_self" city={event.city} classNameText={event.title} classId={event.slug} appointmentTypeId={String(event.appointmentTypeId ?? "")} classCategory={event.category}
          displayedPrice={event.price ?? undefined} cardPosition={position} ctaLocation="Events list" ariaLabel={`Book ${event.name}, ${event.day} at ${event.clock}`} className="book-button">Book</BookingLink>} />
      {events.length === 0 && <p className={styles.none}>Nothing matches that. Try another day, or clear the filters.</p>}
      <div ref={end} className={styles.end}>{more && <button type="button" onClick={loadMore} disabled={status === "loading"}>{status === "loading" ? "Loading…" : status === "error" ? "That did not load. Try again" : "Show later sessions"}</button>}</div>
    </div>
  );
}
