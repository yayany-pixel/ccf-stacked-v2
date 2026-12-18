import Link from "next/link";
import { publicWorkshops, forTwo } from "@/lib/publicWorkshops";
import { STUDIO_LOCATIONS } from "@/lib/locations";

export const revalidate = 300;
export const metadata = {
  title: "Chicago date ideas | Workshop prices for two in Pilsen",
  description: "Compare the cost of two seats at Chicago art workshops, see how many tickets to buy and open the Acuity calendar for your date.",
  alternates: { canonical: "https://colorcocktailfactory.com/chicago/workshops-for-two" },
};
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

export default async function WorkshopsForTwo() {
  const choices = forTwo(await publicWorkshops().catch(() => []));
  const under = choices.filter(c => c.total < 100);
  return <main id="main-content" className="mx-auto max-w-4xl px-5 py-14 text-primary">
    <Link href="/chicago" className="underline">Chicago studio · Pilsen</Link>
    <h1 className="mt-5 text-4xl font-bold tracking-tight">What does a Chicago workshop cost for two?</h1>
    <p className="my-4 text-lg">Bringing a date or a friend? Compare the base price for both of you at {STUDIO_LOCATIONS.chicago.address}. Optional finishes, extras and checkout fees can change your total.</p>
    <h2 className="mt-8 text-2xl font-semibold">How many tickets should you buy?</h2>
    <p className="mt-2">For a class marked “for two,” choose one ticket. For a class priced per person, choose two. We only compare single workshops with clear admission terms. Check dates and open seats on Acuity.</p>
    {choices.length === 0 && <p className="my-8"><a className="underline" href="https://colorcocktailfactory.as.me/">Check workshop prices and dates directly on Acuity</a></p>}
    {[under, choices.filter(c => c.total >= 100)].map((group, index) => group.length > 0 &&
      <section key={index} className="mt-9">
        <h2 className="text-2xl font-semibold">{index === 0 ? "Under $100 for two" : "$100 and up for two"}</h2>
        <ul className="mt-4 divide-y divide-current">
          {group.map(c => <li key={c.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="max-w-lg">
              <h3 className="text-lg font-semibold">{c.title}</h3>
              <p>{c.tickets} {c.tickets === 1 ? "ticket" : "tickets"} × {usd.format(c.priceUSD!)} {c.admission}{c.minutes ? " · " + c.minutes + " minutes" : ""}</p>
            </div>
            <div><strong className="block text-xl">{usd.format(c.total)} total</strong>
              <a className="underline" href={c.calendar} aria-label={"Check dates for " + c.title + " on Acuity"}>Check dates on Acuity →</a>
            </div>
          </li>)}
        </ul>
      </section>)}
    <h2 className="mt-10 text-2xl font-semibold">Planning a pottery date?</h2>
    <p className="mt-2">If you want a finished keepsake, ask about firing, glazing and pickup before choosing a class. For <Link className="underline" href="/activities/date-night-wheel">Date Night on the Wheel</Link>, those finishes cost extra. Visiting from out of town? Check whether you can return for pickup.</p>
    <p className="mt-6"><Link className="underline" href="/chicago">Explore all Chicago workshops</Link> · <Link className="underline" href="/gift-cards">Give a workshop as a gift</Link></p>
  </main>;
}
