import Link from "next/link";
import type { ReactNode } from "react";
import type { ListedEvent } from "@/lib/eventListing";
import { isAdultOnly } from "@/lib/workshopFilters";
import { eachPrice } from "./ClassBody";
import styles from "./EventsBoard.module.css";

/** Sessions under the day they happen on: the hour, the class, the price, and whatever the page lets you do with it. */
export default function EventRows({ events, action }: { events: ListedEvent[]; action: (event: ListedEvent, position: number) => ReactNode }) {
  const days = new Map<string, ListedEvent[]>();
  for (const event of events) days.set(event.date, [...(days.get(event.date) ?? []), event]);
  return <>{[...days].map(([date, list]) => <section key={date} aria-label={list[0].day}>
    <h2>{list[0].near && <span>{list[0].near}</span>} {list[0].day}</h2>
    <ul>{list.map((event, index) => {
      const price = event.formattedPrice ?? (event.price ? `$${event.price} ${event.ticketUnit || "per ticket"}` : null);
      return <li key={event.id}>
        <time dateTime={event.startDate}>{event.clock}{event.zone && <small>{event.zone}</small>}</time>
        <div><h3><Link href={`/events/${event.slug}`} prefetch={false}>{event.name}</Link></h3>
          <p>{price && <><b>{eachPrice(price, event.title)}</b>, </>}{event.city === "Virtual" ? "live online" : event.city}{isAdultOnly(event) && <em>21+</em>}</p></div>
        {action(event, index + 1)}
      </li>;
    })}</ul>
  </section>)}</>;
}
