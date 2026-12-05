import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { SPRING_BLOSSOMS_PHOTO } from "@/lib/workshopPhotos";

const sessions = [
  "2027-01-23T10:30:00-06:00", "2027-03-27T10:30:00-05:00",
  "2027-05-22T10:30:00-05:00", "2027-07-24T10:30:00-05:00",
  "2027-09-25T10:30:00-05:00", "2027-11-27T10:30:00-06:00",
];
const dateLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago", month: "short", day: "numeric",
});
const registration = "https://colorcocktailfactory.as.me/?appointmentType=101142705";

export default function SpringBlossomsCard() {
  const upcoming = sessions.filter(time => Date.parse(time) > Date.now());
  if (!upcoming.length) return null;
  return <article id="spring-blossoms" className="my-6 scroll-mt-28 rounded-2xl border border-border bg-surface-secondary p-5 text-accent sm:p-7">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <WorkshopCardPhoto photo={SPRING_BLOSSOMS_PHOTO} className="aspect-[4/3] w-full rounded-xl sm:w-40 sm:shrink-0" sizes="(min-width: 640px) 160px, 88vw" />
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Pilsen studio · BYOB Sip &amp; Paint</p>
        <h3 className="mt-2 font-serif text-3xl">Spring Blossoms</h3>
        <p className="mt-2">Paint a canvas of spring blossoms in your own colors with a studio artist.</p>
      </div>
    </div>
    <p className="mt-4 font-semibold">Saturdays · 10:30 a.m.–1 p.m. · $39 per person</p>
    <p className="mt-1 text-sm">1142 W. 18th Street, Chicago</p>
    <ul aria-label="2027 class dates" className="my-4 flex flex-wrap gap-2">
      {upcoming.map(time => <li key={time}><a className="inline-flex min-h-11 items-center rounded-lg border border-border bg-white px-3 font-semibold text-accent hover:underline" href={registration + "&datetime=" + encodeURIComponent(time)} aria-label={"Register for Spring Blossoms, " + dateLabel.format(new Date(time)) + ", 2027"}><time dateTime={time}>{dateLabel.format(new Date(time))}</time></a></li>)}
    </ul>
    <a className="inline-flex min-h-11 items-center justify-center rounded-full bg-surface-secondary px-5 py-2 font-semibold text-white hover:bg-surface-secondary" href={registration}>Register for Spring Blossoms →</a>
  </article>;
}
