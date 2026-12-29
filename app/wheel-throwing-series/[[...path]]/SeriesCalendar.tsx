"use client"

import { useState } from "react"
import Link from "next/link"
import ActivityMonth from "@/components/ActivityMonth"
import BookingLink from "@/components/BookingLink"
import { fullDayLabel } from "@/lib/homepage/calendar"
import styles from "./series.module.css"

export type SeriesStart = {
  day: string
  id: string
  title: string
  month: string
  dates: string
  holiday: boolean
  href: string
  details: string
}

export default function SeriesCalendar({groups, today, initialId}: {
  groups: SeriesStart[]
  today: string
  initialId?: string
}) {
  const [picked, setPicked] = useState("")
  const current = groups.find(group => group.day === picked) ?? groups.find(group => group.id === initialId) ?? groups[0]
  if (!current) return null

  return <div className={styles.calendar}>
    <ActivityMonth dates={groups.map(group => group.day)} today={today} selected={current.day} onSelect={setPicked} />
    <div className={styles.selection} aria-live="polite" aria-atomic="true">
      <small>{current.title} · Four weeks</small>
      <h3>Starts <time dateTime={current.day}>{fullDayLabel(current.day)}</time></h3>
      <p>{current.dates}<br/>6:30–8:30 PM Chicago time</p>
      {current.holiday && <p>No class on Thanksgiving. The last class meets December 2.</p>}
      <BookingLink className={styles.button} href={current.href} city="chicago" classCategory="Wheel Throwing"
        classId={current.id} appointmentTypeId={current.id} displayedPrice={189} target="_self"
        classNameText={current.title+" Wheel Throwing Series · "+current.month+" "+current.day.slice(0,4)}
        ctaLocation="Wheel series start date" ariaLabel={"Book the "+current.title+" series starting "+fullDayLabel(current.day)+" for $189"}>
        Book all four classes · $189
      </BookingLink>
      {current.id !== initialId && <Link href={current.details}>About the {current.month} {current.title.toLowerCase()} series →</Link>}
    </div>
  </div>
}
