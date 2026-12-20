"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUp, ArrowUpRight, Heart, Search } from "lucide-react";
import { periods, type ValentineSession } from "@/lib/valentines";
import styles from "./valentine.module.css";

function groupClasses(sessions: ValentineSession[]) {
  const groups = new Map<number, ValentineSession[]>();
  for (const session of sessions) {
    const current = groups.get(session.id);
    if (current) current.push(session);
    else groups.set(session.id, [session]);
  }
  return Array.from(groups.values());
}

function label(count: number, singular: string, plural: string) {
  return count + " " + (count === 1 ? singular : plural);
}

export default function Schedule({sessions}: {sessions: ValentineSession[]}) {
  const [search, setSearch] = useState("");
  const [datesOnly, setDatesOnly] = useState(false);
  const query = search.trim().toLowerCase();
  const matches = sessions.filter(s => (!datesOnly || s.dateNight) &&
    [s.title, s.category, s.id === 97904101 ? "chix pottery clay hens" : "", s.id === 101260659 ? "chessboard" : ""]
      .some(term => term.toLowerCase().includes(query)));
  const sections = periods.map(period => ({
    period, id: period.toLowerCase(), entries: matches.filter(s => s.period === period),
  }));
  function reset() {
    setSearch("");
    setDatesOnly(false);
  }

  return <>
    <p className={styles.help}>Choose a time to check availability and book in Acuity. Prices marked “for two” cover both guests.</p>
    <div className={styles.tools}>
      <label className={styles.search}>
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label="Search classes" placeholder="Search classes" value={search}
          onChange={e => setSearch(e.target.value)}/>
      </label>
      <button type="button" aria-pressed={datesOnly} onClick={() => setDatesOnly(!datesOnly)}>
        <Heart size={16} aria-hidden="true" fill={datesOnly ? "currentColor" : "none"}/> Date nights only
      </button>
      <div className={styles.count} role="status">
        {label(groupClasses(matches).length, "class", "classes")} · {label(matches.length, "session", "sessions")}
      </div>
    </div>
    <nav aria-label="Jump to class times" className={styles.jump}>
      {sections.map(({period, id, entries}) => entries.length > 0 &&
        <a key={id} href={"#" + id}>{period} <span>{entries.length}</span></a>)}
      {(datesOnly || search) && <button type="button" onClick={reset}>Clear filters</button>}
    </nav>
    {matches.length === 0 && <p id="evening" className={styles.empty}>No classes match these filters. Try another search or clear the filters.</p>}
    {matches.length > 0 && sections.map(({period, id, entries}) => (entries.length > 0 || (id === "evening" && sessions.some(s => s.period === period))) &&
      <section key={id} id={id} aria-labelledby={id + "-heading"} className={styles.period} tabIndex={-1}>
        <header>
          <h3 id={id + "-heading"}>{period}</h3>
          <a href="#schedule">Back to filters <ArrowUp size={15}/></a>
        </header>
        {!entries.length && <p className={styles.empty}>No evening classes match. <button type="button" onClick={reset} className="underline">Show all classes</button></p>}
        <ul>
          {groupClasses(entries).map(group => {
            const item = group[0];
            return <li key={item.id}>
              {item.photo && <Image src={item.photo} width={84} height={84} alt="" sizes="84px" />}
              <div>
                <h4><Link prefetch={false} href={item.detail}>{item.title} <ArrowUpRight size={14}/></Link></h4>
                <p>{item.price || "See price in Acuity"}{item.adult && " · Adult theme"}</p>
              </div>
              <div className={styles.times}>
                {group.map(s => <a key={s.slug} href={s.booking} aria-label={s.title + " at " + s.time + " Central, check in Acuity"}>
                  <time dateTime={s.start}>{s.time}</time><ArrowUpRight size={14}/>
                </a>)}
              </div>
            </li>;
          })}
        </ul>
      </section>)}
  </>;
}
