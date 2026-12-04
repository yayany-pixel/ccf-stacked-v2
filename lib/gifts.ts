import type { CityParam } from "@/lib/config";

export const ACUITY_OWNER_ID = 35932879;
export const ACUITY_OWNER_KEY = "a8dfb300";
export const ACUITY_CATALOG_BASE_URL = `https://app.acuityscheduling.com/catalog.php?owner=${ACUITY_OWNER_ID}`;
export const ACUITY_GIFT_CARDS_CATALOG_URL = `${ACUITY_CATALOG_BASE_URL}&category=Gift+Cards`;

export function buildAcuityProductPurchaseUrl(productId: number): string {
  return `${ACUITY_CATALOG_BASE_URL}&action=addCart&clear=1&id=${productId}`;
}

export type GiftExperienceId =
  | "pottery-date-night-for-two"
  | "their-first-pottery-class"
  | "let-them-choose";

export type AcuityRawProduct = {
  id: number;
  name: string;
  description: string;
  price: string;
  type: "value" | "counts" | "minutes" | string;
  kind: "certificate" | "package" | "subscription" | string;
  hidden: boolean;
  expires: number | null;
  appointmentTypeIDs: number[];
  counts: number | null;
  minutes: number | null;
  value: number | null;
  group: string;
  isGiftCertificate: boolean;
};

/**
 * Verified active public Chicago appointment types included in the existing
 * Acuity Gift Card products (2119866, 2119869, 2119870, 2119872, 2119873).
 * Note: 79003717 and 79003968 are also in the raw Acuity array, but have
 * calendarIDs=[] and 0 scheduled sessions, so they are never advertised as
 * bookable public workshops.
 */
export const VERIFIED_CHICAGO_GIFT_WORKSHOPS: ReadonlyArray<{
  appointmentTypeId: number;
  acuityName: string;
  title: string;
  slug: string;
  price: number;
  priceUnit: "per person" | "for two";
  guestsCovered: 1 | 2;
  isPottery: boolean;
}> = [
  {
    appointmentTypeId: 79006071,
    acuityName: "Date Night on the Pottery Wheel - Chicago",
    title: "Date Night on the Wheel",
    slug: "date-night-wheel",
    price: 55,
    priceUnit: "for two",
    guestsCovered: 2,
    isPottery: true,
  },
  {
    appointmentTypeId: 79006616,
    acuityName: "Wheel Throwing for Beginners - Chicago",
    title: "Wheel Throwing for Beginners",
    slug: "beginner-wheel",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79186725,
    acuityName: "Ceramic Mug and a Bowl - Chicago",
    title: "Ceramic Mug & Bowl Handbuilding",
    slug: "mug-and-bowl",
    price: 55,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79181599,
    acuityName: "Cat Vase Making - Chicago",
    title: "Cat Vase Making",
    slug: "cat-vase",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79183668,
    acuityName: "Paint Pottery - Chicago",
    title: "Paint Your Own Pottery",
    slug: "paint-pottery",
    price: 39,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79186489,
    acuityName: "Ceramic Bunny Cup - Chicago",
    title: "Ceramic Bunny Cup",
    slug: "ceramic-bunny-cup",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79188019,
    acuityName: "Mushroom Pottery - Chicago",
    title: "Mushroom Pottery",
    slug: "mushroom-pottery",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79182319,
    acuityName: "Mosaic Creations - Chicago",
    title: "Mosaic Art Workshop",
    slug: "mosaic",
    price: 55,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79183146,
    acuityName: "Glass Fusion - Chicago",
    title: "Glass Fusion",
    slug: "glass-fusion",
    price: 55,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79374537,
    acuityName: "Hanging Turkish Mosaic Lamp - Chicago",
    title: "Hanging Turkish Mosaic Lamp",
    slug: "turkish-lamp",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79374003,
    acuityName: "Wine Glass Painting - Chicago",
    title: "Wine Glass Painting",
    slug: "wine-glass-painting",
    price: 40,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79188910,
    acuityName: "Bonsai for Beginners: Hands-On Workshop - Chicago",
    title: "Bonsai for Beginners",
    slug: "bonsai",
    price: 85,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79189013,
    acuityName: "Terrarium Workshop - Chicago",
    title: "Terrarium Workshop",
    slug: "terrarium",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79185767,
    acuityName: "Candle Making - Chicago",
    title: "Candle Making",
    slug: "candle-making",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79274876,
    acuityName: "Soap Making - Chicago",
    title: "Artisan Soap Making",
    slug: "soap-making",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: false,
  },
  {
    appointmentTypeId: 79188421,
    acuityName: "Pipe and Ashtray Making Class - Chicago",
    title: "Pipe & Ashtray Pottery (18+)",
    slug: "pipe-and-ashtray",
    price: 55,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79186927,
    acuityName: "Dildos and Bottles - Chicago",
    title: "Novelty Sculptural Pottery (18+)",
    slug: "dildos-and-bottles",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79187550,
    acuityName: "Boobs Coffee Mug - Chicago",
    title: "Body-Positive Mug Sculpting (18+)",
    slug: "boobs-mug",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
  {
    appointmentTypeId: 79188691,
    acuityName: "Pussy Pottery - Chicago",
    title: "Anatomical Sculpting Workshop (18+)",
    slug: "pussy-pottery",
    price: 45,
    priceUnit: "per person",
    guestsCovered: 1,
    isPottery: true,
  },
];

export const CHICAGO_ELIGIBLE_GIFT_APPOINTMENT_TYPE_IDS = new Set<number>(
  VERIFIED_CHICAGO_GIFT_WORKSHOPS.map((w) => w.appointmentTypeId),
);

const EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS = [
  79006616, 79006071, 79186725, 79188421, 79181599, 79183668, 79186489,
  79186927, 79187550, 79188019, 79188691, 79182319, 79183146, 79374537,
  79374003, 79188910, 79189013, 79185767, 79274876, 79003717, 79003968,
];

const EXISTING_GIFT_CARD_DESCRIPTION =
  "Give the gift of creativity at Color Cocktail Factory. This gift card can be used toward any CCF class, workshop, or experience. After purchase, you’ll receive a code by email—enter it at checkout to redeem. If your booking costs more than the gift card, you can pay the difference. If it costs less, the remaining balance stays on the code for next time. Link to redeem your gift certificate: https://colorcocktailfactory.as.me/";

/**
 * Snapshot of verified live Acuity Gift Certificate products from GET /api/v1/products.
 * Used as fallback if live Acuity API is unreachable at request time.
 */
export const VERIFIED_ACUITY_PRODUCTS: ReadonlyArray<AcuityRawProduct> = [
  {
    id: 2119866,
    name: "$50 Gift Card",
    description: EXISTING_GIFT_CARD_DESCRIPTION,
    price: "50.00",
    type: "value",
    kind: "certificate",
    hidden: false,
    expires: null,
    appointmentTypeIDs: EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS,
    counts: null,
    minutes: null,
    value: 50,
    group: "Gift Cards",
    isGiftCertificate: true,
  },
  {
    id: 2119869,
    name: "$100 Gift Card",
    description: EXISTING_GIFT_CARD_DESCRIPTION,
    price: "100.00",
    type: "value",
    kind: "certificate",
    hidden: false,
    expires: null,
    appointmentTypeIDs: EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS,
    counts: null,
    minutes: null,
    value: 100,
    group: "Gift Cards",
    isGiftCertificate: true,
  },
  {
    id: 2119870,
    name: "$150 Gift Card",
    description: EXISTING_GIFT_CARD_DESCRIPTION,
    price: "150.00",
    type: "value",
    kind: "certificate",
    hidden: false,
    expires: null,
    appointmentTypeIDs: EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS,
    counts: null,
    minutes: null,
    value: 150,
    group: "Gift Cards",
    isGiftCertificate: true,
  },
  {
    id: 2119872,
    name: "$200 Gift Card",
    description: EXISTING_GIFT_CARD_DESCRIPTION,
    price: "200.00",
    type: "value",
    kind: "certificate",
    hidden: false,
    expires: null,
    appointmentTypeIDs: EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS,
    counts: null,
    minutes: null,
    value: 200,
    group: "Gift Cards",
    isGiftCertificate: true,
  },
  {
    id: 2119873,
    name: "$250 Gift Card",
    description: EXISTING_GIFT_CARD_DESCRIPTION,
    price: "250.00",
    type: "value",
    kind: "certificate",
    hidden: false,
    expires: null,
    appointmentTypeIDs: EXISTING_GIFT_CARD_APPOINTMENT_TYPE_IDS,
    counts: null,
    minutes: null,
    value: 250,
    group: "Gift Cards",
    isGiftCertificate: true,
  },
];

export async function fetchLiveAcuityProducts(): Promise<AcuityRawProduct[]> {
  const userId = process.env.ACUITY_USER_ID;
  const apiKey = process.env.ACUITY_API_KEY;
  if (!userId || !apiKey) {
    return [...VERIFIED_ACUITY_PRODUCTS];
  }
  try {
    const auth =
      "Basic " + Buffer.from(`${userId}:${apiKey}`).toString("base64");
    const res = await fetch("https://acuityscheduling.com/api/v1/products", {
      headers: { Authorization: auth, Accept: "application/json" },
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [...VERIFIED_ACUITY_PRODUCTS];
    const data = await res.json();
    if (!Array.isArray(data)) {
      return [...VERIFIED_ACUITY_PRODUCTS];
    }
    return data as AcuityRawProduct[];
  } catch {
    return [...VERIFIED_ACUITY_PRODUCTS];
  }
}

export const GIFT_CARD_AMOUNTS = [25, 50, 75, 100, 150, 200] as const;

export type MonetaryGiftOption = { id: number; amount: number; url: string };

/** Expose only face-value, unrestricted-by-product-name gift cards.
 * Never expose a class-specific certificate or an unsupported denomination,
 * even if it is still public in Acuity. New amounts appear automatically
 * once the corresponding public Acuity dollar-value product exists.
 */
export function selectMonetaryGiftOptions(products: ReadonlyArray<AcuityRawProduct>): MonetaryGiftOption[] {
  return GIFT_CARD_AMOUNTS.flatMap((amount) => {
    const card = products.find((p) =>
      !p.hidden &&
      p.type === "value" &&
      (p.isGiftCertificate || p.kind === "certificate") &&
      Number(p.value) === amount &&
      Number(p.price) === amount &&
      new RegExp("^\\$" + amount + "\\s+Gift\\s+(Card|Certificate)$", "i").test(p.name.trim()) &&
      /^gift cards?$/i.test((p.group ?? "").trim())
    );
    return card ? [{ id: card.id, amount, url: buildAcuityProductPurchaseUrl(card.id) }] : [];
  });
}

export type ClassGiftingContext = {
  href: string;
  label: string;
  city: CityParam;
};

/** Workshop pages promote the same flexible card, never a class-bound gift. */
export function getClassGiftingContext(
  slug: string,
  preferredCity: CityParam = "chicago",
  availableCities: ReadonlyArray<CityParam> = ["chicago", "eugene"],
): ClassGiftingContext | null {
  if (["online-cauldron", "private-parties", "gift-cards"].includes(slug)) return null;
  const normalizedSlug = slug === "handbuilding" ? "mug-and-bowl" : slug;
  if (!["date-night-wheel", "beginner-wheel", "cup-creations", "matcha-bowl"].includes(slug) &&
      !VERIFIED_CHICAGO_GIFT_WORKSHOPS.some((w) => w.slug === normalizedSlug)) return null;
  return {
    href: "/gift-cards",
    label: "Buy a gift card",
    city: availableCities.includes(preferredCity) ? preferredCity : availableCities[0] ?? "chicago",
  };
}
