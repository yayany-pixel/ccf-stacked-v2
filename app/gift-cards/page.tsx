import type { Metadata } from "next";
import Link from "next/link";
import GiftCardsStorefront from "@/components/GiftCardsStorefront";
import { FIRST_POTTERY_PHOTOS } from "@/lib/workshopPhotos";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { fetchLiveAcuityProducts, selectMonetaryGiftOptions } from "@/lib/gifts";

const description = "Choose a gift amount. We’ll email a certificate to forward or print. The recipient chooses a workshop and enters their code when booking.";

export function generateMetadata(): Metadata {
  const photo = FIRST_POTTERY_PHOTOS.chicago;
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
  searchParams?: { amount?: string };
}) {
  const products = await fetchLiveAcuityProducts();
  const options = selectMonetaryGiftOptions(products);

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

      <p className="mt-5 text-sm leading-relaxed text-secondary">No workshop or date is selected at purchase. The recipient chooses an eligible class when they book. Optional finishing or other extras may cost additional.</p>
      <footer className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-sm text-secondary">
        <a className="underline" href="mailto:support@colorcocktailfactory.com">Gift certificate help</a>
        <PrivacyPreferencesButton />
      </footer>
    </main>
  );
}
