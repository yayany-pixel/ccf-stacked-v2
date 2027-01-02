import Image from "next/image";
import Link from "next/link";
import { eachPrice } from "./ClassBody";
import { Icon } from "./Logo";
import type { Room, Work } from "@/lib/studio/rooms";
import styles from "./Wall.module.css";

/**
 * Every class as a thing somebody could own. People who do not know what they
 * want will not search for it, but they recognise it when it hangs on a wall.
 */
export default function Wall({ rooms }: { rooms: Room[] }) {
  const open = rooms.filter(room => room.id !== "after-dark"), adults = rooms.find(room => room.id === "after-dark");
  return (
    <div className={styles.wall}>
      <nav className={styles.rooms} aria-label="Go to"><ul>{open.map(room => <li key={room.id}><a href={`#${room.id}`}><Icon name={room.icon} size={32} />{room.title}</a></li>)}</ul></nav>
      {open.map((room, index) => <section key={room.id} id={room.id} aria-labelledby={`${room.id}-title`}>
        <h2 id={`${room.id}-title`}>{room.title}</h2>
        <ul className={styles.works}>{room.works.map((work, place) => <Tile key={work.slug} work={work} large={place === 0 && room.works.length > 2} eager={index === 0 && place < 3} />)}</ul>
      </section>)}
      {adults && <details id={adults.id} className={styles.adults}><summary>{adults.title}</summary>
        <ul className={styles.works}>{adults.works.map(work => <Tile key={work.slug} work={work} />)}</ul></details>}
    </div>
  );
}

function Tile({ work, large, eager }: { work: Work; large?: boolean; eager?: boolean }) {
  return (
    <li data-large={large || undefined}>
      <Link href={work.href} prefetch={false} data-activity={work.slug} data-click-id="class-cover">
        <Image src={work.photo.src} alt={work.photo.alt} width={work.photo.w} height={work.photo.h} priority={eager}
          sizes={large ? "(min-width: 1000px) 680px, 100vw" : "(min-width: 1000px) 340px, (min-width: 620px) 33vw, 50vw"} style={{ objectPosition: work.photo.pos }} />
        <div><h3>{work.title}</h3><p>{work.text}</p><p>{work.price && <><b>{eachPrice(work.price, work.title)}</b>, </>}{work.where}</p></div>
      </Link>
    </li>
  );
}
