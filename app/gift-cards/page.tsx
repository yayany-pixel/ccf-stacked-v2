import type { Metadata } from "next";
import Link from "next/link";
import GiftCardsStorefront from "@/components/GiftCardsStorefront";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import { ACTIVITY_REGISTRY } from "@/lib/activityRegistry";
import { getActivityPhotoForCity } from "@/lib/classPhotos";
import { DATE_NIGHT_PHOTOS, FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { buildAcuityProductPurchaseUrl, fetchLiveAcuityProducts, VERIFIED_ACUITY_PRODUCTS } from "@/lib/gifts";

const description = "Choose a gift amount. We’ll email a certificate to forward or print. The recipient chooses a workshop and enters their code when booking.";

export function generateMetadata({ searchParams }: {
  searchParams?: { gift?: string; city?: string; amount?: string };
}): Metadata {
  const city = searchParams?.city === "eugene" ? "eugene" : "chicago";
  const firstClass = searchParams?.gift === "their-first-pottery-class" ||
    (!searchParams?.gift && searchParams?.amount === "50");
  const photo = firstClass ? FIRST_POTTERY_PHOTOS[city] : DATE_NIGHT_PHOTOS[city];
  return {
    title: "Workshop Gift Certificates",
    description,
    alternates: { canonical: "https://colorcocktailfactory.com/gift-cards" },
    openGraph: {
      title: "Workshop Gift Certificates | Color Cocktail Factory",
      description,
      url: "https://colorcocktailfactory.com/gift-cards",
      images: [{ url: photo.path, alt: photo.alt }],
    },
  };
}

export default async function GiftCardsPage({ searchParams }: {
  searchParams?: { amount?: string; city?: string };
}) {
  const city = searchParams?.city === "eugene" ? "eugene" : "chicago";
  const products = await fetchLiveAcuityProducts();
  const options = VERIFIED_ACUITY_PRODUCTS.flatMap(({ id }) => {
    const card = products.find((p) => p.id === id && !p.hidden && p.type === "value" && (p.isGiftCertificate || p.kind === "certificate"));
    if (!card || Number(card.value) !== Number(card.price)) return [];
    return [{ id, amount: Number(card.value), url: buildAcuityProductPurchaseUrl(id) }];
  });

  return (
    <main id="main-content" tabIndex={-1} className="gift-certificates mx-auto w-full max-w-xl px-5 pb-10 pt-6 sm:pt-12">
      <Link href="/" className="inline-block py-1 text-sm font-bold tracking-wide text-secondary">Color Cocktail Factory</Link>
      <h1 className="mt-6 font-serif text-4xl font-bold leading-tight sm:text-5xl">Gift certificates</h1>
      <p className="mt-2 text-lg text-secondary">You choose the amount. They choose the class and date.</p>

      <GiftCardsStorefront options={options} initialAmount={Number(searchParams?.amount)} />

      <section className="mt-7" aria-labelledby="redeem-gift">
        <h2 id="redeem-gift" className="font-serif text-2xl font-bold">How to use your gift certificate</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">
          <li>Open the <a className="font-semibold underline underline-offset-2" href="https://colorcocktailfactory.as.me/">booking calendar</a> and choose an eligible workshop and date.</li>
          <li>Enter your gift code in the <strong>Package, gift, or coupon code</strong> field at checkout.</li>
          <li>Confirm your booking. If the class costs more, pay the difference. Any credit left stays on your code.</li>
        </ol>
      </section>

      {options.length > 0 && (
        <section aria-labelledby="gift-guide" className="mt-7">
          <h2 id="gift-guide" className="font-serif text-2xl font-bold">What your gift can cover</h2>
          <dl className="mt-2 divide-y divide-border border-y border-border">
            {[
              { amount: 50, example: "One spot in beginner wheel throwing, wine glass painting, or mushroom pottery.", photo: FIRST_POTTERY_PHOTOS[city] },
              { amount: 100, example: "A pottery date night for two, two spots in Mug & Bowl handbuilding, or a Bonsai for Beginners class for one.", photo: DATE_NIGHT_PHOTOS[city] },
              { amount: 150, example: "Two pottery date nights for two, two spots in Glass Fusion, or three beginner wheel-throwing spots.", photo: DATE_NIGHT_PHOTOS[city] },
              { amount: 200, example: "Two Bonsai for Beginners spots, four Turkish mosaic lamp spots, or four Mug & Bowl handbuilding spots.", photo: getActivityPhotoForCity(ACTIVITY_REGISTRY["mug-and-bowl"], city) },
              { amount: 250, example: "Four Glass Fusion spots, two VIP Bonsai Date Night bookings, or six spots in wine glass painting.", photo: getActivityPhotoForCity(ACTIVITY_REGISTRY["wine-glass-painting"], city) },
            ].filter((row) => options.some((card) => card.amount === row.amount)).map((row) => (
              <div key={row.amount} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3 py-3">
                <dt className="font-bold">${row.amount}</dt>
                <dd className="flex items-center justify-between gap-3">
                  {row.example}
                  <WorkshopCardPhoto photo={row.photo} className="h-16 w-20 shrink-0 rounded-lg" sizes="80px" />
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-secondary">Each example is a separate way to use the gift. Classes and prices vary by session. Optional pottery finishing costs extra.</p>
        </section>
      )}
      <footer className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-secondary">
        <a className="underline" href="mailto:support@colorcocktailfactory.com">Gift certificate help</a>
        <PrivacyPreferencesButton />
      </footer>
    </main>
  );
}
