"use client";

import { useState } from "react";
import BookingLink from "@/components/BookingLink";

type GiftOption = { id: number; amount: number; url: string };

export default function GiftCardsStorefront({ options, initialAmount }: {
  options: GiftOption[];
  initialAmount: number;
}) {
  const [amount, setAmount] = useState(initialAmount);
  const selected = options.find((item) => item.amount === amount) ?? options[0];
  if (!selected) return <p className="mt-5">Gift certificates are currently unavailable online. <a className="underline" href="mailto:support@colorcocktailfactory.com">Email us for help.</a></p>;

  return (
    <section aria-label="Buy a gift certificate" className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div>
        <label htmlFor="gift-value" className="mb-1.5 block font-semibold">Gift amount</label>
        <select id="gift-value" className="min-h-12 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-base font-semibold text-primary" value={selected.amount} onChange={(event) => setAmount(Number(event.target.value))}>
          {options.map((card) => <option key={card.id} value={card.amount}>${card.amount}</option>)}
        </select>
      </div>
      <BookingLink href={selected.url} target="_self" city="all" classId={String(selected.id)}
        classNameText={"$" + selected.amount + " gift certificate"} classCategory="Gift Cards"
        displayedPrice={selected.amount} ctaLocation="Gift certificate checkout"
        className="flex min-h-12 w-full items-center justify-center rounded-lg bg-btn px-4 py-3 text-center font-bold text-btn-text"
      >{"Buy $" + selected.amount + " gift certificate"}</BookingLink>
      <p className="text-sm leading-relaxed text-secondary">We’ll email the gift code to you. Forward the email or print the certificate to give it in person.</p>
    </section>
  );
}
