import type { Metadata } from "next";
import GiftCardsStorefront, { type GiftOption } from "@/components/GiftCardsStorefront";
import { getCatalog } from "@/lib/askccf/catalog";
import type { CityParam } from "@/lib/config";
import {
  fetchLiveAcuityProducts,
  resolveGiftExperiences,
  VERIFIED_CHICAGO_GIFT_WORKSHOPS,
} from "@/lib/gifts";

export const metadata: Metadata = {
  title: "Workshop Gift Certificates | Chicago & Eugene",
  description: "Give studio time at Color Cocktail Factory. Choose a gift certificate for Chicago or Eugene and let them pick the date.",
  alternates: { canonical: "https://colorcocktailfactory.com/gift-cards" },
  openGraph: {
    title: "Workshop Gift Certificates | Color Cocktail Factory",
    description: "Choose their studio and gift amount. They pick the date.",
    url: "https://colorcocktailfactory.com/gift-cards",
    images: ["/images/classes/approved-07-Go6xn9-08daf172fdf1.webp"],
  },
};

const examples = [
  { amount: 50, slugs: ["beginner-wheel", "candle-making", "mosaic"], tickets: 1 },
  { amount: 100, slugs: ["date-night-wheel", "bonsai", "glass-fusion"], tickets: 1 },
  { amount: 150, slugs: ["glass-fusion", "mug-and-bowl", "beginner-wheel"], tickets: 2 },
];

export default async function GiftCardsPage({ searchParams }: {
  searchParams?: { city?: string; location?: string; gift?: string; amount?: string };
}) {
  const [products, catalog] = await Promise.all([
    fetchLiveAcuityProducts(),
    getCatalog().catch(() => null),
  ]);
  const experiences = resolveGiftExperiences(products);
  const valueGift = experiences.find((gift) => gift.id === "let-them-choose");
  const options: Record<CityParam, GiftOption[]> = { chicago: [], eugene: [] };
  for (const city of ["chicago", "eugene"] as const) {
    for (const card of valueGift?.offerings[city].denominations ?? []) {
      const product = products.find((item) => item.id === card.productId);
      if (!product || Number(product.value) !== card.amount) continue;
      options[city].push({
        id: String(card.productId), label: card.formattedPrice, amount: card.amount,
        url: card.purchaseUrl, kind: "credit",
      });
    }
    for (const gift of experiences.filter((item) => item.isExperienceCard)) {
      const offer = gift.offerings[city];
      if (!offer.purchaseUrl || offer.status !== "active") continue;
      options[city].push({
        id: gift.id, label: gift.title + " · " + offer.formattedPrice, amount: offer.price,
        url: offer.purchaseUrl, kind: "class",
      });
    }
  }

  const guide = examples.flatMap(({ amount, slugs, tickets }) => {
    const card = options.chicago.find((option) => option.kind === "credit" && option.amount === amount);
    const product = products.find((item) => String(item.id) === card?.id);
    if (!product) return [];
    const choices = slugs.flatMap((slug) => {
      const workshop = VERIFIED_CHICAGO_GIFT_WORKSHOPS.find((item) => item.slug === slug);
      if (!workshop || !product.appointmentTypeIDs.includes(workshop.appointmentTypeId)) return [];
      const current = catalog?.find((item) => item.id === String(workshop.appointmentTypeId) && item.location === "chicago");
      const price = catalog === null ? workshop.price : current?.pricing.price;
      if (!price || price * tickets > amount) return [];
      const unit = tickets === 2 ? " for two tickets" : workshop.priceUnit === "for two" ? " for two" : "";
      return [workshop.title + " ($" + (price * tickets) + unit + ")"];
    }).slice(0, 2);
    return choices.length ? [{ amount, text: choices.join(" or ") + "." }] : [];
  });

  const city = searchParams?.city ?? searchParams?.location;
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto min-h-screen w-full max-w-xl px-5 pb-12 pt-6 sm:pt-12">
      <GiftCardsStorefront
        key={[city, searchParams?.gift, searchParams?.amount].join("-")}
        initialCity={city === "chicago" || city === "eugene" ? city : null}
        initialGift={searchParams?.gift}
        initialAmount={Number(searchParams?.amount) || 0}
        options={options}
        guide={guide}
      />
    </main>
  );
}
