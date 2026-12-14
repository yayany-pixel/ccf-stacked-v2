import { Suspense } from "react";
import GiftCardsStorefront from "@/components/GiftCardsStorefront";
import { eugeneGiftOptions } from "@/lib/eugeneGiftCards";
import { fetchLiveAcuityProducts } from "@/lib/gifts";
import { getHomepageData } from "@/lib/homepage/server";

export default async function EugeneGiftShop({ initialAmount }: { initialAmount: number }) {
  const [products, catalog] = await Promise.all([fetchLiveAcuityProducts([]), getHomepageData()]);
  const options = catalog.catalogState === "verified" && catalog.availabilityState === "verified"
    ? eugeneGiftOptions(products, catalog.activities)
    : [];

  return (
    <section id="buy" aria-labelledby="eugene-gift-amount" className="mt-10 max-w-3xl scroll-mt-28">
      <h2 id="eugene-gift-amount" className="font-serif text-3xl text-primary">Choose a gift amount</h2>
      {options.length ? (
        <>
          <p className="mt-3 text-primary/80">Open the eligible workshop list for the amount you choose. Those links go to the Eugene class pages.</p>
          <Suspense fallback={<p className="mt-4">Loading gift amounts…</p>}>
            <GiftCardsStorefront options={options} initialAmount={initialAmount} city="eugene" />
          </Suspense>
        </>
      ) : (
        <p className="mt-3 text-primary/80">The online gift options are temporarily unavailable. <a className="underline underline-offset-4" href="mailto:support@colorcocktailfactory.com?subject=Eugene%20workshop%20gift%20certificate">Email the studio for gift certificate help</a>.</p>
      )}
    </section>
  );
}
