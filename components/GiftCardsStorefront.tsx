"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import BookingLink from "@/components/BookingLink";
import { giftGoogleClickId } from "@/lib/giftAdClick";
import { currentPrivacyPreferences, PRIVACY_EVENT } from "@/lib/privacy";

type GiftOption = {
  id: number;
  amount: number;
  url: string;
  eligibleWorkshops?: { title: string; href: string }[];
};

function subscribeToPrivacy(onChange: () => void) {
  window.addEventListener(PRIVACY_EVENT, onChange);
  return () => window.removeEventListener(PRIVACY_EVENT, onChange);
}

const allowsAds = () => currentPrivacyPreferences().marketing;

export default function GiftCardsStorefront({ options, initialAmount, city = "all" }: {
  options: GiftOption[];
  initialAmount: number;
  city?: "eugene" | "all";
}) {
  const [amount, setAmount] = useState(initialAmount);
  const consent = useSyncExternalStore(subscribeToPrivacy, allowsAds, () => false);
  const search = useSearchParams();
  const gclid = consent ? giftGoogleClickId(search.get("gclid")) : null;
  const matchDetails = useRef<HTMLDetailsElement>(null);
  const buyerEmail = useRef<HTMLInputElement>(null);
  const selected = options.find((item) => item.amount === amount) ?? options[0];
  if (!selected) return <p className="mt-5">Gift certificates are currently unavailable online. <a className="underline" href="mailto:support@colorcocktailfactory.com">Email us for help.</a></p>;

  function recordOptionalMatch() {
    const input = buyerEmail.current;
    if (!gclid || !allowsAds() || !matchDetails.current?.open || !input?.value.trim() || !input.validity.valid) return;
    // Start the first-party request on Buy. Native checkout navigation proceeds immediately.
    void fetch("/api/gift-ad-intent", {
      method: "POST", credentials: "same-origin", cache: "no-store", keepalive: true, referrerPolicy: "origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: input.value.trim(), gclid }),
    }).catch(() => {});
    input.value = "";
  }

  return (
    <section aria-label="Buy a gift certificate" className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div>
        <label htmlFor="gift-value" className="mb-1.5 block font-semibold">Gift amount</label>
        <select id="gift-value" className="min-h-12 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-base font-semibold text-primary" value={selected.amount} onChange={(event) => setAmount(Number(event.target.value))}>
          {options.map((card) => <option key={card.id} value={card.amount}>${card.amount}</option>)}
        </select>
      </div>
      {selected.eligibleWorkshops?.length ? (
        <details className="rounded-lg border border-border px-4 py-3">
          <summary className="cursor-pointer font-semibold">Eligible Eugene workshops ({selected.eligibleWorkshops.length})</summary>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {selected.eligibleWorkshops.map(workshop => (
              <li key={workshop.href}><a className="underline underline-offset-4" href={workshop.href}>{workshop.title}</a></li>
            ))}
          </ul>
        </details>
      ) : null}
      {gclid && <details key={gclid} ref={matchDetails} className="text-sm" data-clarity-mask="true"
        onToggle={event => { if (!event.currentTarget.open && buyerEmail.current) buyerEmail.current.value = ""; }}>
        <summary className="cursor-pointer font-semibold">Help us measure this Google ad (optional)</summary>
        <label htmlFor="gift-ad-email" className="mt-3 block font-semibold">Your checkout email</label>
        <p id="gift-ad-email-help" className="my-1.5 text-secondary">Enter the email you’ll use to pay. Choosing Buy lets the studio use it to match your purchase to this ad and report the sale to Google Ads.</p>
        <input id="gift-ad-email" ref={buyerEmail} type="email" maxLength={254} autoComplete="off"
          aria-describedby="gift-ad-email-help" className="min-h-12 w-full rounded-lg border border-border bg-surface px-3 text-base" />
      </details>}
      <BookingLink href={selected.url} target="_self" city={city} classId={String(selected.id)} onClick={recordOptionalMatch}
        classNameText={"$" + selected.amount + " gift certificate"} classCategory="Gift Cards"
        displayedPrice={selected.amount} ctaLocation="Gift certificate checkout"
        className="flex min-h-12 w-full items-center justify-center rounded-lg bg-btn px-4 py-3 text-center font-bold text-btn-text"
      >{"Buy $" + selected.amount + " gift certificate"}</BookingLink>
      <p className="text-sm leading-relaxed text-secondary">We’ll email the gift code to you. Forward the email or print the certificate to give it in person.</p>
    </section>
  );
}
