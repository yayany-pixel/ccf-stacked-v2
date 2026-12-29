import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { format, isValid, parse } from "date-fns"
import { formatInTimeZone, fromZonedTime } from "date-fns-tz"
import { appointmentBookingUrl, STUDIO_BOOKING_CALENDARS } from "@/lib/booking"
import { STUDIO_LOCATIONS } from "@/lib/locations"
import SeriesCalendar, { type SeriesStart } from "./SeriesCalendar"
import styles from "./series.module.css"
import { sessions } from "./sessions"

export const revalidate = 60
const root = "/wheel-throwing-series"
const site = "https://colorcocktailfactory.com"
const zone = STUDIO_LOCATIONS.chicago.timeZone

// Each Acuity product enrolls one group. The remaining dates are lessons, not new starts.
function groupStart(group: typeof sessions[number]) {
  const first = group.dates.match(/, ([A-Za-z]+ \d+)\b/)?.[1]
  if (!first) return null
  const date = parse(first+" "+group.slug.slice(-4), "MMM d yyyy", new Date(0))
  if (!isValid(date)) return null
  const day = format(date, "yyyy-MM-dd")
  return { day, ms: fromZonedTime(day+"T18:30:00", zone).getTime() }
}
const tracks = [
  {
    slug: "beginner", title: "Beginner", day: "Tuesdays", photo: "wheel-throwing-for-beginners-90d2f8c6bb29.jpeg",
    intro: "Your first time at a wheel? Start with a lump of clay and learn to make a cup you can drink from and a bowl that fits your hands.",
    weeks: [
      ["Find the center", "Brace your hands, steady the clay and open the center. Pull your first cylinder."],
      ["From cup to bowl", "Practice pulling even walls. Change the pressure of your fingertips to turn a straight wall into a curve."],
      ["Trim a foot", "Turn your firm pieces upside down, trim away extra weight and carve a maker’s mark."],
      ["Choose a glaze", "Read fired test tiles and learn how glaze settles in a carved line. Glaze your bisque-fired work for its final firing."]
    ]
  },
  {
    slug: "intermediate", title: "Intermediate", day: "Thursdays", photo: "ccf-wheel-vase-cover.webp",
    intro: "If you can center clay and pull a cylinder independently, bring a shape you want to repeat. Work toward a pair of pots that belong together.",
    weeks: [
      ["Throw to a measure", "Weigh out equal portions and throw a run of cylinders. Compare wall thickness, height and rim width."],
      ["Make a pair", "Use calipers to repeat a profile. Refine the shoulder, belly and lip until the pieces read as a set."],
      ["Balance the form", "Trim matching feet, compare the weight in your hands and refine the transition from foot to wall."],
      ["Glaze the set", "Compare glaze combinations on test tiles and plan where the glaze will break over the rim. Finish the pair for firing."]
    ]
  }
]
type Props = { params: { path?: string[] } }
function resolve({params}:Props) {
  const path = params.path || []
  if (!path.length) return {}
  const track = tracks.find(t=>t.slug===path[1])
  if (!track || path[0]!=="chicago" || path.length>3) notFound()
  const session = sessions.find(s=>s.slug===path[2] && s.level===track.slug)
  if(path.length===3 && !session) notFound()
  return {track,session}
}
export function generateMetadata(props:Props):Metadata {
  const {track,session}=resolve(props)
  const title=[track?.title,"Wheel Throwing Series in Chicago",session?.month || "2027"].filter(Boolean).join(" ")
  const url=site+[root,...(props.params.path||[])].join("/")
  const description=(track?.intro || "Choose beginner Tuesdays or intermediate Thursdays in Pilsen.")+" Four evenings for $189 including clay, tools and firing for up to four pieces."
  return {title,description,alternates:{canonical:url},openGraph:{title,description,url,images:[site+"/images/classes/"+(track || tracks[0]).photo]}}
}
export default function Series(props:Props){
  const {track,session}=resolve(props)
  const link=(level:string)=>root+"/chicago/"+level
  const photo=(file:string)=><img className={styles.photo} alt="" src={"/images/classes/"+file}/>
  const now = new Date()
  const rows = sessions.filter(s=>!track || s.level===track.slug).map(s=>{
    const start = groupStart(s)
    const closed = s.closed || Boolean(start && start.ms <= now.getTime())
    const href = start && !closed && s.enabled && s.id ? appointmentBookingUrl(s.id, STUDIO_BOOKING_CALENDARS.chicago) : null
    return {...s, closed, href, start, holiday: s.month==="November" && s.level==="intermediate"}
  })
  const groups: SeriesStart[] = rows.flatMap(s=>s.href && s.start ? [{
    day:s.start.day, id:s.id, title:tracks.find(t=>t.slug===s.level)!.title, month:s.month,
    dates:s.dates, holiday:s.holiday, href:s.href, details:link(s.level)+"/"+s.slug,
  }] : []).sort((a,b)=>a.day.localeCompare(b.day))
  const selected = session && rows.find(s=>s.slug===session.slug)
  const listings = track && rows.filter(s=>!session || s.slug===session.slug).map(s=><div key={s.slug} className={styles.row}>
    <div><strong>{session ? s.month : <Link href={link(s.level)+"/"+s.slug}>{s.month} 2027 →</Link>}</strong><p>{s.dates}</p>{s.holiday && <p>No class on Thanksgiving. The November group finishes December 2.</p>}</div>
    {s.closed ? <b>Registration closed</b> : s.href ? <a className={styles.button} href={s.href}>Book {s.month} · $189</a> : <a href={"mailto:info@colorcocktailfactory.com?subject="+encodeURIComponent(s.month+" 2027 "+track.title+" wheel series")}>Ask about {s.month} →</a>}
  </div>)
  return <main id="main-content" className={styles.wrap}>
    <nav><Link href="/">Color Cocktail Factory</Link> / <Link href={root}>Wheel throwing</Link>{track && <> / <Link href={link(track.slug)}>{track.title}</Link></>}</nav>
    <header className={styles.grid}>
      <div>
        <small>Pilsen, Chicago · {session?.month} 2027</small>
        <h1>{track ? track.title+" wheel throwing" : "Four weeks at the wheel"}</h1>
        <p>{track?.intro || "Spend four evenings with the same small group in our Chicago pottery studio. Start with your first cylinder on Tuesdays or refine a set of your own on Thursdays."}</p>
        <strong>$189 per person · 4 classes · 10 students</strong>
        <p>{track ? track.day+" · " : ""}6:30–8:30 PM Chicago time</p>
        <a className={styles.button} href="#dates">See class dates ↓</a>
      </div>
      {photo(track?.photo || "wheel-throwing-for-beginners-f3b6679a8587.jpeg")}
    </header>
    <section id="dates">
      {selected && !selected.href && <><h2>{selected.month} 2027</h2>{listings}</>}
      {groups.length > 0 && <>
        <h2>{selected && !selected.href ? "Other start dates" : "Choose a start date"}</h2>
        <p>One registration covers all four evenings. Choose a highlighted date to see when your group meets.</p>
        <SeriesCalendar key={track?.slug+"-"+session?.slug} groups={groups} initialId={selected?.id}
          today={formatInTimeZone(now, zone, "yyyy-MM-dd")} />
      </>}
      {!track ? <div className={styles.grid}>{tracks.map(t=><article key={t.slug}>
        {photo(t.photo)}<small>{t.day} · 6:30–8:30 PM</small><h2>{t.title}</h2><p>{t.intro}</p>
        <Link className={styles.button} href={link(t.slug)}>Explore {t.day} →</Link>
      </article>)}</div> : <>
        {!session && <details className={styles.allDates} open={!groups.length}>
          <summary>All {track.title.toLowerCase()} groups in 2027</summary>
          {listings}
        </details>}
        {session && <p><Link href={link(track.slug)}>See all {track.title.toLowerCase()} dates →</Link></p>}
        <h2>At the wheel</h2>
        {track.weeks.map(([title,body],i)=><div key={title} className={styles.week}><small>Week {i+1}</small><div><strong>{title}</strong><p>{body}</p></div></div>)}
        <Link href={link(tracks.find(t=>t.slug!==track.slug)!.slug)}>Explore the {track.slug==="beginner"?"intermediate":"beginner"} series →</Link>
      </>}
    </section>
    <section><h2>Studio details</h2>
      <p>Tuition includes clay, shared tools, firing and glazing for up to four pieces per person. Leave your work with us after the last class for its final firing. Pick it up at the studio once it’s ready.</p>
      <p>Wear clothes that can get muddy and keep your nails short for throwing.</p>
      <strong>Color Cocktail Factory</strong><p>1142 W 18th St, Chicago, IL 60608</p>
    </section>
  </main>
}
