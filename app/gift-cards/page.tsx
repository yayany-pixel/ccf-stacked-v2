import type { Metadata } from "next";
import Link from "next/link";
import GiftCardsStorefront from "@/components/GiftCardsStorefront";
import Image from "next/image";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { buildAcuityProductPurchaseUrl, fetchLiveAcuityProducts, VERIFIED_ACUITY_PRODUCTS } from "@/lib/gifts";

const description = "Choose a gift amount. We’ll email a certificate to forward or print. The recipient chooses a workshop and enters their code when booking.";


// Public Acuity Gift Cards catalog, verified 2026-12-07.
// Keep the image attached to the exact product ID, never a workshop photo.
const catalogGiftCards = [
  { id: 2339898, amount: 25, revision: "1796424645", example: "Credit toward any eligible workshop; pay the difference if needed." },
  { id: 2119866, amount: 50, revision: "1796424609", example: "One spot in beginner wheel throwing, wine glass painting, or mushroom pottery." },
  { id: 2339899, amount: 75, revision: "1796424678", example: "Credit toward an eligible workshop or a shared creative experience." },
  { id: 2119869, amount: 100, revision: "1796424698", example: "A pottery date night for two, credit toward two spots in Mug & Bowl handbuilding, or a Bonsai for Beginners class for one." },
  { id: 2119870, amount: 150, revision: "1796424720", example: "Two pottery date nights for two, two spots in Glass Fusion, or three beginner wheel-throwing spots." },
  { id: 2119872, amount: 200, revision: "1796424743", example: "Two Bonsai for Beginners spots, three hanging Turkish mosaic lamp spots, or credit toward four Mug & Bowl handbuilding spots." },
] as const;

function giftCardImage(card: (typeof catalogGiftCards)[number]) {
  return `https://cdn-s.acuityscheduling.com/product-thumb-${card.id}.jpg?${card.revision}`;
}

export function generateMetadata({ searchParams }: {
  searchParams?: { gift?: string; city?: string; amount?: string };
}): Metadata {
  const card = catalogGiftCards.find((item) => item.amount === Number(searchParams?.amount)) ?? catalogGiftCards[1];
  return {
    title: "Workshop Gift Certificates",
    description,
    alternates: { canonical: "https://colorcocktailfactory.com/gift-cards" },
    openGraph: {
      title: "Workshop Gift Certificates | Color Cocktail Factory",
      description,
      url: "https://colorcocktailfactory.com/gift-cards",
      images: [{ url: giftCardImage(card), alt: `${card.amount} Color Cocktail Factory gift card` }],
    },
  };
}

export default async function GiftCardsPage({ searchParams }: {
  searchParams?: { amount?: string; city?: string };
}) {
  const city = searchParams?.city?.toLowerCase();
  const products = await fetchLiveAcuityProducts();
  // The shared fetcher falls back to an older, in-memory product snapshot.
  // In that case use the independently verified public catalog above rather
  // than reintroduce the retired $250 option or omit the new denominations.
  const usingLegacySnapshot = products.length === VERIFIED_ACUITY_PRODUCTS.length
    && products.every((product, index) => product === VERIFIED_ACUITY_PRODUCTS[index]);
  const options = catalogGiftCards.flatMap(({ id, amount }) => {
    if (!usingLegacySnapshot) {
      const card = products.find((p) => p.id === id && !p.hidden && p.type === "value" && (p.isGiftCertificate || p.kind === "certificate"));
      if (!card || Number(card.value) !== amount || Number(card.price) !== amount) return [];
    }
    return [{ id, amount, url: buildAcuityProductPurchaseUrl(id) }];
  });

  return (
    <main id="main-content" tabIndex={-1} className="gift-certificates mx-auto w-full max-w-xl px-5 pb-10 pt-6 sm:pt-12">
      <Link href="/" className="inline-block py-1 text-sm font-bold tracking-wide text-secondary">Color Cocktail Factory</Link>
      <h1 className="mt-6 font-serif text-4xl font-bold leading-tight sm:text-5xl">Gift certificates</h1>
      <p className="mt-2 text-lg text-secondary">You choose the amount. They choose the class and date.</p>

      <GiftCardsStorefront options={options} initialAmount={Number(searchParams?.amount) || 50} />

      <section className="mt-7" aria-labelledby="redeem-gift">
        <h2 id="redeem-gift" className="font-serif text-2xl font-bold">How to use your gift certificate</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">
          {city === "chicago" || city === "eugene" ? (
            <li>Open the <Link className="font-semibold underline underline-offset-2" href={`/${city}#class-calendar`}>{city === "chicago" ? "Chicago" : "Eugene"} booking calendar</Link> and choose an eligible workshop and date.</li>
          ) : (
            <li>Choose an eligible workshop and date in <Link className="font-semibold underline underline-offset-2" href="/chicago#class-calendar">Chicago</Link> or <Link className="font-semibold underline underline-offset-2" href="/eugene#class-calendar">Eugene</Link>.</li>
          )}
          <li>Enter your gift code in the <strong>Package, gift, or coupon code</strong> field at checkout.</li>
          <li>Confirm your booking. If the class costs more, pay the difference. Any credit left stays on your code.</li>
        </ol>
      </section>

      {options.length > 0 && (
        <section aria-labelledby="gift-guide" className="mt-7">
          <h2 id="gift-guide" className="font-serif text-2xl font-bold">What your gift can cover</h2>
          <dl className="mt-2 divide-y divide-border border-y border-border">
            {catalogGiftCards.filter((row) => options.some((card) => card.id === row.id)).map((row) => (
              <div key={row.amount} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3 py-3">
                <dt className="font-bold">${row.amount}</dt>
                <dd className="flex items-center justify-between gap-3">
                  {row.example}
                  <Image unoptimized src={giftCardImage(row)} alt={`${row.amount} Color Cocktail Factory gift card`} width={160} height={100} className="h-16 w-24 shrink-0 rounded-lg object-contain sm:h-20 sm:w-28" />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <footer className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-secondary">
        <PrivacyPreferencesButton />
      </footer>
    </main>
  );
}
