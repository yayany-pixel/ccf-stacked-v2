"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BookingLink from "@/components/BookingLink";
import type { CityParam } from "@/lib/config";
import { trackCitySelection } from "@/lib/analytics";

export type GiftOption = {
  id: string;
  amount: number;
  label: string;
  url: string;
  kind: "credit" | "class";
};

type Props = {
  initialCity: CityParam | null;
  initialGift?: string;
  initialAmount: number;
  options: Record<CityParam, GiftOption[]>;
  guide: { amount: number; text: string }[];
};

const field = "min-h-12 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-base font-semibold text-primary focus-visible:outline-accent";
const cityLabels = { chicago: "Chicago · Pilsen", eugene: "Eugene" };

export default function GiftCardsStorefront({ initialCity, initialGift, initialAmount, options, guide }: Props) {
  const [city, setCity] = useState<CityParam>(initialCity ?? "chicago");
  const [selectedId, setSelectedId] = useState(initialGift ?? "");
  useEffect(() => {
    if (initialCity) return;
    try {
      const saved = localStorage.getItem("preferredCity") || localStorage.getItem("ccf-city");
      if (saved === "chicago" || saved === "eugene") setCity(saved);
    } catch {}
  }, [initialCity]);

  function changeCity(next: CityParam) {
    trackCitySelection({ city: next, previous_city: city, placement: "gift_cards_page", selection_source: "gift_storefront_toggle" });
    setCity(next);
    setSelectedId("");
    try {
      localStorage.setItem("preferredCity", next);
      localStorage.setItem("ccf-city", next);
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set("city", next);
    for (const key of ["gift", "workshop", "amount", "location"]) url.searchParams.delete(key);
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("ccf-city-change"));
  }

  const choices = options[city];
  const selected = choices.find((item) => item.id === selectedId)
    ?? choices.find((item) => item.kind === "credit" && item.amount === initialAmount)
    ?? choices[0];
  const hasCredit = choices.some((item) => item.kind === "credit");
  const isDateNight = selected?.id === "pottery-date-night-for-two";

  return (
    <>
      <Link href="/" className="inline-block py-1 text-sm font-bold tracking-wide text-secondary">Color Cocktail Factory</Link>
      <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-primary sm:text-5xl">Gift certificates</h1>
      <p className="mt-2 text-lg text-secondary">Give them a workshop. They choose the date.</p>

      <section aria-label="Buy a gift certificate" className="mt-6 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft sm:p-6">
        <div>
          <label htmlFor="gift-studio" className="mb-1.5 block font-semibold">Recipient’s studio</label>
          <select id="gift-studio" className={field} value={city} onChange={(e) => changeCity(e.target.value as CityParam)}>
            <option value="chicago">{cityLabels.chicago}</option>
            <option value="eugene">{cityLabels.eugene}</option>
          </select>
        </div>
        {selectedId === "their-first-pottery-class" && city === "eugene" && !hasCredit && selected?.id !== selectedId && (
          <p className="text-sm text-secondary">Eugene beginner wheel certificates are currently unavailable.</p>
        )}
        {selected ? (
          <>
            {choices.length > 1 ? (
              <div>
                <label htmlFor="gift-value" className="mb-1.5 block font-semibold">{hasCredit ? "Gift amount" : "Gift certificate"}</label>
                <select id="gift-value" className={field} value={selected.id} onChange={(e) => setSelectedId(e.target.value)}>
                  {choices.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </div>
            ) : <p className="font-semibold">{selected.label}</p>}
            {isDateNight && <p>One pottery date night for two people sharing a wheel.</p>}
            <BookingLink
              href={selected.url} target="_self" city={city} classId={selected.id}
              classNameText={selected.label + " gift certificate"} classCategory="Gift Cards"
              displayedPrice={selected.amount} ctaLocation="Gift certificate checkout"
              className="flex min-h-12 w-full items-center justify-center rounded-lg bg-btn px-4 py-3 text-center font-bold text-btn-text focus-visible:outline-accent"
            >{isDateNight ? "Buy $" + selected.amount + " date night certificate" : "Buy $" + selected.amount + " gift certificate"}</BookingLink>
            <p className="text-sm leading-relaxed text-secondary">Your certificate arrives by email. Forward it or print it to give in person.</p>
          </>
        ) : <p>Online gift certificates are currently unavailable for this studio. <a href="mailto:support@colorcocktailfactory.com" className="underline">Email us for help.</a></p>}
      </section>

      {city === "chicago" && guide.length > 0 && (
        <section aria-labelledby="gift-guide" className="mt-8">
          <h2 id="gift-guide" className="font-serif text-2xl font-bold">What your gift can cover</h2>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            {guide.map((row) => (
              <div key={row.amount} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-3 py-3.5">
                <dt className="font-bold text-primary">${row.amount}</dt>
                <dd className="leading-relaxed text-primary">{row.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm leading-relaxed text-secondary">Any unused credit stays on the card. If a class costs more, they can pay the difference.</p>
        </section>
      )}
      {selected && <p className="mt-4 text-sm text-secondary">Optional pottery firing and glazing cost extra.</p>}
    </>
  );
}
