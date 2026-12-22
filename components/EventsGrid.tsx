'use client';

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import NextImage from "next/image";
import { classImageLoader } from "@/lib/classImageLoader";
import GlassCard from "@/components/ui/GlassCard";
import ButtonPill from "@/components/ui/ButtonPill";
import BookingLink from "@/components/BookingLink";
import type { ListedEvent, EventFilters } from "@/lib/eventListing";
import { DATE_FILTERS } from "@/lib/workshopFilters";
import type { HomepageData } from "@/lib/homepage/types";
import EventsCatalog from "@/components/EventsCatalog";

interface EventsGridProps {
  events: ListedEvent[];
  totalEvents: number;
  cityOptions: string[];
  categoryOptions: string[];
  selectedCity: string;
  selectedCategory: string;
  filters: EventFilters;
  currentPage: number;
  pageSize: number;
  catalogData?: HomepageData;
}

type ViewMode = "grid" | "timeline";

export default function EventsGrid(props: EventsGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("timeline");
  return <EventResults key={JSON.stringify([props.selectedCity, props.selectedCategory, props.filters, props.currentPage])}
    {...props} viewMode={viewMode} setViewMode={setViewMode} />;
}

function EventResults({ events: initialEvents, totalEvents, cityOptions, categoryOptions, selectedCity,
  selectedCategory, filters, currentPage, pageSize, catalogData, viewMode, setViewMode }: EventsGridProps & {
    viewMode: ViewMode; setViewMode: (mode: ViewMode) => void;
  }) {
  const query = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState(filters.q || "");
  const [events, setEvents] = useState(initialEvents);
  const [total, setTotal] = useState(totalEvents);
  const [hasMore, setHasMore] = useState(currentPage * pageSize < totalEvents);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const boundary = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const last = events[events.length - 1];

  useEffect(() => () => request.current?.abort(), []);

  const loadMore = useCallback(async () => {
    if (!last || !hasMore || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      const params = new URLSearchParams({ city: selectedCity, category: selectedCategory, after: last.startDate, id: last.id, when: filters.when || "any", byob: filters.byob || "0", audience: filters.audience || "any", budget: filters.budget || "0", q: filters.q || "" });
      const response = await fetch(`/api/events/more?${params}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Could not load events");
      const batch: { events: ListedEvent[]; hasMore: boolean; total: number } = await response.json();
      if (controller.signal.aborted) return;
      setEvents(previous => {
        const seen = new Set(previous.map(event => event.id));
        const added = batch.events.filter(event => !seen.has(event.id));
        return [...previous, ...added];
      });
      setTotal(batch.total);
      setHasMore(batch.hasMore);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      request.current = null;
    }
  }, [last, hasMore, selectedCity, selectedCategory, filters]);

  useEffect(() => {
    if (!hasMore || status !== "idle") return;
    let frame = 0;
    const check = () => {
      frame = 0;
      if (boundary.current && boundary.current.getBoundingClientRect().top <= window.innerHeight + 160) void loadMore();
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [hasMore, loadMore, status]);
  const cities = ["all", ...cityOptions];
  const categories = ["all", ...categoryOptions];
  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(query.toString());
    if (["all", "any", "0", ""].includes(value)) next.delete(key); else next.set(key, value);
    if (key !== "page") next.delete("page");
    router.push(`/events${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const groupedEvents = useMemo(() => {
    const groups = new Map<string, ListedEvent[]>();
    for (const event of events) {
      const group = groups.get(event.dateGroup);
      if (group) group.push(event);
      else groups.set(event.dateGroup, [event]);
    }
    return Array.from(groups);
  }, [events]);

  return (
    <>
      {/* Filters */}
      <div className="mb-8 space-y-4">
        {/* View Toggle */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <p className="text-sm text-primary/60">
            Showing {total ? (currentPage - 1) * pageSize + 1 : 0}–{(currentPage - 1) * pageSize + events.length} of {Math.max(total, (currentPage - 1) * pageSize + events.length)} matching events
          </p>
          <div className="flex gap-2">
            <button
              aria-pressed={viewMode === "timeline"}
              onClick={() => setViewMode("timeline")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                viewMode === "timeline"
                  ? "bg-btn/30 text-accent"
                  : "bg-surface-secondary text-primary/60 hover:bg-surface-secondary"
              }`}
            >
              📅 Timeline
            </button>
            <button
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                viewMode === "grid"
                  ? "bg-btn/30 text-accent"
                  : "bg-surface-secondary text-primary/60 hover:bg-surface-secondary"
              }`}
            >
              ⊞ Grid
            </button>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="space-y-3">
          {/* City Filter */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-primary/80">Location</label>
            <div className="flex flex-wrap gap-2">
              {cities.map(city => (
                <button
                  key={city}
                  onClick={() => updateFilter("city", city)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedCity === city
                      ? "bg-surface-secondary text-accent ring-1 ring-cyan-400/50"
                      : "bg-surface-secondary text-primary/60 hover:bg-surface-secondary"
                  }`}
                >
                  {city === "all" ? "All Locations" : city}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-semibold">When
              <select aria-label="When" value={filters.when || "any"} onChange={e => updateFilter("when", e.target.value)} className="mt-1 block rounded-xl border border-border bg-surface-secondary px-3 py-2">
                {DATE_FILTERS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <button type="button" aria-pressed={filters.byob === "1"} onClick={() => updateFilter("byob", filters.byob === "1" ? "0" : "1")} className={"rounded-full border border-border px-4 py-2 text-sm font-semibold " + (filters.byob === "1" ? "bg-btn/30 text-accent" : "bg-surface-secondary")}>BYOB</button>
            <button type="button" aria-pressed={filters.budget === "1"} onClick={() => updateFilter("budget", filters.budget === "1" ? "0" : "1")} className={"rounded-full border border-border px-4 py-2 text-sm font-semibold " + (filters.budget === "1" ? "bg-btn/30 text-accent" : "bg-surface-secondary")}>Under $40</button>
            <label className="text-sm font-semibold">More filters
              <select aria-label="More filters" value={filters.audience || "any"} onChange={e => updateFilter("audience", e.target.value)} className="mt-1 block rounded-xl border border-border bg-surface-secondary px-3 py-2">
                <option value="any">All workshops</option><option value="adults">21+ adults only</option><option value="online">Live online</option>
              </select>
            </label>
            <form className="flex gap-2" role="search" onSubmit={e => { e.preventDefault(); updateFilter("q", search.trim()); }}>
              <input aria-label="Find a class" placeholder="Mug, mosaic, date night…" type="search" value={search} onChange={e => setSearch(e.target.value)} className="min-w-0 rounded-xl border border-border bg-surface-secondary px-3 py-2 text-sm"/>
              <button type="submit" className="rounded-xl border border-border px-3 py-2 text-sm font-semibold">Search</button>
            </form>
            {(selectedCity !== "all" || selectedCategory !== "all" || (filters.when && filters.when !== "any") || filters.byob === "1" || filters.budget === "1" || (filters.audience && filters.audience !== "any") || filters.q) && <button type="button" onClick={() => router.push("/events", { scroll: false })} className="text-sm font-semibold underline">Clear filters</button>}
          </div>
          {filters.budget === "1" && <p className="text-sm text-primary/70">Under $40 is based on the displayed booking price; check admission details before booking.</p>}
          <div role="group" aria-label="Class type">
            <div className="mb-2 text-sm font-semibold text-primary/80">Class type</div>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={() => updateFilter("category", category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? "bg-btn/30 text-accent ring-1 ring-purple-400/50"
                      : "bg-surface-secondary text-primary/60 hover:bg-surface-secondary"
                  }`}
                >
                  {category === "all" ? "All classes" : category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {catalogData && <EventsCatalog data={catalogData} city={selectedCity} category={selectedCategory} when={filters.when} budget={filters.budget} audience={filters.audience} byob={filters.byob} query={filters.q} />}
      <h2 className="mb-4 text-2xl font-semibold">Upcoming available sessions</h2>
      {/* Timeline View */}
      {viewMode === "timeline" && (
        <div className="space-y-8">
          {groupedEvents.map(([groupName, groupEvents]) => (
            <div key={groupName}>
              {/* Group Header */}
              <div className="mb-4 flex items-center gap-3">
                <h2 className="text-2xl font-bold text-accent">
                  {groupName}
                </h2>
                <div className="h-px flex-1 to-transparent" />
                <span className="text-sm text-primary/40">
                  {groupEvents.length} event{groupEvents.length !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Events List */}
              <div className="space-y-4">
                {groupEvents.map((event) => (
                  <GlassCard key={event.id} className="overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                      {/* Event Image */}
                      {event.imageUrl && (
                        <div className="md:w-48 h-48 md:h-auto flex-shrink-0 relative">
                          <NextImage
                            src={event.imageUrl}
                            loader={classImageLoader}
                            alt={event.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 192px"
                            className="object-cover"
                          />
                        </div>
                      )}

                      {/* Event Content */}
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="flex-1">
                            {/* Category & City Badges */}
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-btn/20 px-3 py-1 text-xs font-semibold text-accent">
                                {event.category}{event.byob ? " · BYOB (alcohol 21+)" : event.kidsFamily ? " · Alcohol-free" : ""}
                              </span>
                              <span className="rounded-full bg-surface-secondary px-3 py-1 text-xs font-semibold text-accent">
                                📍 {event.city}
                              </span>
                              {event.price === 0 && (
                                <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-semibold text-green-300">
                                  Free
                                </span>
                              )}
                            </div>

                            {/* Event Title */}
                            <h3 className="mb-2 text-xl font-bold text-primary">
                              {event.title}
                            </h3>

                            {/* Event Time & Location */}
                            <div className="mb-3 space-y-1 text-sm text-primary/70">
                              <div className="flex items-center gap-2">
                                <span className="text-accent">🕒</span>
                                <time dateTime={event.startDate}>{event.timelineDate}</time>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-accent">📍</span>
                                <span>{event.venueName}</span>
                              </div>
                            </div>

                            {/* Description */}
                            <p className="line-clamp-2 text-sm text-primary/60">
                              {event.description}
                            </p>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-row md:flex-col gap-2 md:w-40">
                            <BookingLink
                              href={event.bookingUrl}
                              city={event.city}
                              classNameText={event.title}
                              classId={event.slug}
                              appointmentTypeId={String(event.appointmentTypeId ?? "")}
                              className="btn-interactive inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-white/20 flex-1 md:w-full border-0 text-primary shadow-lg shadow-soft hover:shadow-soft"
                            >
                              Book Now
                            </BookingLink>
                            <ButtonPill
                              href={`/events/${event.slug}`}
                              variant="ghost"
                              className="flex-1 md:w-full text-sm"
                            >
                              Details
                            </ButtonPill>
                          </div>
                        </div>

                        {/* Price & Source */}
                        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                          {event.formattedPrice ? (
                            <span className="text-sm font-semibold text-accent">
                              {event.formattedPrice}
                            </span>
                          ) : event.price !== null && event.price > 0 ? (
                            <span className="text-sm font-semibold text-accent">
                              ${event.price.toFixed(2)} {event.ticketUnit || "per ticket"}
                            </span>
                          ) : null}
                          <span className="ml-auto text-xs text-primary/40">
                            via Acuity
                          </span>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grid View */}
      {viewMode === "grid" && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <GlassCard key={event.id} className="flex h-full flex-col">
              <div className="p-6">
                {/* Event Image */}
                {event.imageUrl && (
                  <div className="mb-4 overflow-hidden rounded-lg relative h-48">
                    <NextImage
                      src={event.imageUrl}
                      loader={classImageLoader}
                      alt={event.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}

                {/* Category Badge */}
                <div className="mb-2 flex items-center gap-2">
                  <span className="rounded-full bg-btn/20 px-3 py-1 text-xs font-semibold text-accent">
                    {event.category}{event.byob ? " · BYOB (alcohol 21+)" : event.kidsFamily ? " · Alcohol-free" : ""}
                  </span>
                  <span className="rounded-full bg-surface-secondary px-3 py-1 text-xs font-semibold text-accent">
                    {event.city}
                  </span>
                </div>

                {/* Event Title */}
                <h2 className="mb-2 text-xl font-bold text-primary">
                  {event.title}
                </h2>

                {/* Event Details */}
                <div className="mb-4 space-y-2 text-sm text-primary/70">
                  <div className="flex items-start gap-2">
                    <span className="text-accent">📅</span>
                    <time dateTime={event.startDate}>{event.gridDate}</time>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-accent">📍</span>
                    <span>{event.venueName}</span>
                  </div>
                  {event.price !== null && (
                    <div className="flex items-start gap-2">
                      <span className="text-accent">💰</span>
                      <span>
                        {event.formattedPrice || (event.price === 0 ? 'Free' : `$${event.price.toFixed(2)} ${event.ticketUnit || "per ticket"}`)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="mb-4 line-clamp-3 text-sm text-primary/60">
                  {event.description}
                </p>

                {/* Actions */}
                <div className="mt-auto flex gap-2">
                  <ButtonPill
                    href={event.bookingUrl}
                    variant="primary"
                    className="flex-1"
                  >
                    Book Now
                  </ButtonPill>
                  <ButtonPill
                    href={`/events/${event.slug}`}
                    variant="ghost"
                  >
                    Details
                  </ButtonPill>
                </div>

                {/* Source Badge */}
                <div className="mt-3 text-xs text-primary/40">
                  via Acuity
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <div ref={boundary} className="mt-8 flex items-center justify-center gap-4">
        {currentPage > 1 && <button onClick={() => updateFilter("page", String(currentPage - 1))}
          className="rounded-full border border-border px-5 py-3 font-semibold">Previous</button>}
        {hasMore && <button onClick={loadMore} disabled={status === "loading"}
          className="rounded-full border border-border bg-btn/20 px-5 py-3 font-semibold">
          {status === "loading" ? "Loading events…" : status === "error" ? "Retry loading events" : "Load more events"}
        </button>}
        <span role="status" className={status === "error" ? "text-sm" : "sr-only"}>
          {status === "error" ? "More events could not be loaded." : `${events.length} events shown.`}
        </span>
      </div>

      {/* Empty Filtered State */}
      {events.length === 0 && (
        <GlassCard className="p-12 text-center">
          <p className="text-primary/70">
            No events match your selected filters. Try adjusting your selection.
          </p>
          <button
            onClick={() => {
              router.push("/events", { scroll: false });
            }}
            className="mt-4 text-accent hover:text-accent underline"
          >
            Clear all filters
          </button>
        </GlassCard>
      )}
    </>
  );
}
