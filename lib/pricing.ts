import { chatPricing, getCatalog, type CatalogClass } from "@/lib/askccf/catalog";
import { ACTIVITY_MANIFEST } from "@/lib/homepage/manifest";
import type { ActivityDetail } from "@/lib/activityRegistry";
import { getPromotionalOverride } from "@/lib/promotions";
import { unitFromCoverage, formatWorkshopPrice } from "@/lib/workshopFilters";
import { catalogAppointmentBookingUrl, resolveCatalogAppointment, appointmentBookingUrl } from "@/lib/booking";

export type PriceUnit = "for two" | "per person" | "per ticket";

export type LivePriceInfo = {
  currentPrice: number | null;
  priceUnit: PriceUnit;
  wasPrice: number | null;
  formattedPrice: string;
  isFlashSale?: boolean;
  flashSaleLabel?: string;
};

export type DestinationPricing = {
  city: "chicago" | "eugene" | "online";
  appointmentTypeId: number;
  calendarIds?: number[];
  bookingUrl: string;
  currentPrice: number | null;
  priceUnit: PriceUnit;
  wasPrice: number | null;
  formattedPrice: string;
  verifiedTitle?: string;
  isFlashSale?: boolean;
  flashSaleLabel?: string;
};

export type VariantPricing = {
  id: number;
  title: string;
  city: "chicago" | "eugene" | "online";
  calendarIds?: number[];
  bookingUrl: string;
  currentPrice: number | null;
  priceUnit: PriceUnit;
  wasPrice: number | null;
  formattedPrice: string;
};

export type ActivityPricing = {
  displayPrice: string;
  wasPrice: number | null;
  hasSaleBadge: boolean;
  isFlashSale?: boolean;
  flashSaleLabel?: string;
  destinations: {
    chicago?: DestinationPricing;
    eugene?: DestinationPricing;
    online?: DestinationPricing;
  };
  variants?: VariantPricing[];
};

export const TURKISH_LAMP_OPTIONS = [
  {
    id: 95416771,
    title: "Table Lamp",
    city: "chicago" as const,
    calendarIds: [12216179],
    bookingUrl: appointmentBookingUrl(95416771, 12216179),
  },
  {
    id: 79374537,
    title: "Hanging Lamp",
    city: "chicago" as const,
    calendarIds: [12216179],
    bookingUrl: appointmentBookingUrl(79374537, 12216179),
  },
  {
    id: 95894050,
    title: "Date Night for Two",
    city: "chicago" as const,
    calendarIds: [12216179],
    bookingUrl: appointmentBookingUrl(95894050, 12216179),
  },
];

/**
 * Returns the live Acuity price, ticket unit, and wasPrice (if strictly higher)
 * for an appointment type ID and city.
 */
export async function getLivePrice(
  appointmentTypeId: number | string,
  city: string,
  cachedCatalog?: CatalogClass[] | null,
): Promise<LivePriceInfo> {
  const numId = Number(appointmentTypeId);
  let catalog = cachedCatalog;
  if (catalog === undefined) {
    try {
      catalog = await getCatalog();
    } catch {
      catalog = null;
    }
  }

  const live = catalog ? catalog.find((c) => Number(c.id) === numId) : null;
  if (!live && catalog !== undefined) {
    return {
      currentPrice: null,
      priceUnit: "per ticket",
      wasPrice: null,
      formattedPrice: "See price at checkout",
    };
  }

  const promo = getPromotionalOverride(numId);
  const rawPrice = live?.pricing.price;
  const currentPrice = typeof rawPrice === "number" && Number.isFinite(rawPrice) && rawPrice >= 0
    ? rawPrice
    : null;

  // Determine ticket unit from live catalog covers count
  const priceUnit: PriceUnit = unitFromCoverage(live ? chatPricing(live).covers : undefined);

  // A former price needs matching, active promotion evidence, never a multiplier.
  const verifiedPromo = promo && promo.city === city && promo.promoPrice === currentPrice && promo.priceUnit === priceUnit ? promo : null;
  const wasPrice = verifiedPromo && verifiedPromo.regularPrice > currentPrice! ? verifiedPromo.regularPrice : null;

  const formattedPrice =
    formatWorkshopPrice(currentPrice, priceUnit);

  return {
    currentPrice,
    priceUnit,
    wasPrice,
    formattedPrice,
    isFlashSale: verifiedPromo?.flashSale,
    flashSaleLabel: verifiedPromo?.flashSaleLabel,
  };
}

/**
 * Resolves full live pricing for an activity detail across all its destinations
 * (chicago, eugene, online) and variants (e.g. Turkish lamp).
 */
export async function getActivityPricing(
  activity: ActivityDetail,
  cachedCatalog?: CatalogClass[] | null,
): Promise<ActivityPricing> {
  let catalog = cachedCatalog;
  if (catalog === undefined) {
    try {
      catalog = await getCatalog();
    } catch {
      catalog = null;
    }
  }

  // Special handling for Turkish Lamp: 3 options (table, hanging, date night for two)
  if (activity.slug === "turkish-lamp") {
    const variants: VariantPricing[] = [];
    for (const opt of TURKISH_LAMP_OPTIONS) {
      const expectedTitle = ACTIVITY_MANIFEST.find(item => item.appointmentTypeId === opt.id)?.acuityTitle;
      const live = catalog ? resolveCatalogAppointment(catalog, { appointmentTypeId: opt.id, city: opt.city, verifiedTitle: expectedTitle }) : null;
      if (!live) continue;
      const bookingUrl = catalogAppointmentBookingUrl(live, opt.city);
      if (!bookingUrl) continue;
      const priceInfo = await getLivePrice(live.id, opt.city, catalog);
      variants.push({
        id: Number(live.id),
        title: opt.title,
        city: opt.city,
        calendarIds: live.calendarIds,
        bookingUrl,
        currentPrice: priceInfo.currentPrice,
        priceUnit: priceInfo.priceUnit,
        wasPrice: priceInfo.wasPrice,
        formattedPrice: priceInfo.formattedPrice,
      });
    }

    const validPrices = variants
      .map((v) => v.currentPrice)
      .filter((p): p is number => typeof p === "number" && Number.isFinite(p) && p >= 0);

    const lowestPrice = validPrices.length > 0 ? Math.min(...validPrices) : null;
    const displayPrice = lowestPrice !== null ? `From $${lowestPrice}` : "See price at checkout";

    const tableOpt = variants.find((v) => v.id === 95416771) ?? variants[0];
    if (!tableOpt) return { displayPrice: "Booking not available", wasPrice: null, hasSaleBadge: false, destinations: {}, variants: [] };
    const destinations = {
      chicago: {
        city: "chicago" as const,
        appointmentTypeId: tableOpt.id,
        calendarIds: tableOpt.calendarIds,
        bookingUrl: tableOpt.bookingUrl,
        currentPrice: tableOpt.currentPrice,
        priceUnit: tableOpt.priceUnit,
        wasPrice: tableOpt.wasPrice,
        formattedPrice: tableOpt.formattedPrice,
        verifiedTitle: activity.destinations.chicago?.verifiedTitle,
      },
    };

    return {
      displayPrice,
      wasPrice: null,
      hasSaleBadge: false,
      destinations,
      variants,
    };
  }

  // Standard activities across destinations
  const destinations: ActivityPricing["destinations"] = {};
  const destEntries = Object.entries(activity.destinations) as [
    "chicago" | "eugene" | "online",
    ActivityDetail["destinations"]["chicago"],
  ][];

  for (const [city, dest] of destEntries) {
    if (!dest || !catalog) continue;
    const live = resolveCatalogAppointment(catalog, { appointmentTypeId: dest.appointmentTypeId, city, verifiedTitle: dest.verifiedTitle });
    if (!live) continue;
    const bookingUrl = catalogAppointmentBookingUrl(live, city);
    if (!bookingUrl) continue;
    const priceInfo = await getLivePrice(live.id, city, catalog);
    destinations[city] = {
      city,
      appointmentTypeId: Number(live.id),
      calendarIds: live.calendarIds,
      bookingUrl,
      currentPrice: priceInfo.currentPrice,
      priceUnit: priceInfo.priceUnit,
      wasPrice: priceInfo.wasPrice,
      formattedPrice: priceInfo.formattedPrice,
      verifiedTitle: live.title,
      isFlashSale: priceInfo.isFlashSale,
      flashSaleLabel: priceInfo.flashSaleLabel,
    };
  }

  const destList = Object.values(destinations).filter(
    (d): d is DestinationPricing => Boolean(d),
  );

  const isFlashSale = destList.some((d) => d.isFlashSale);
  const flashSaleLabel = destList.find((d) => d.isFlashSale)?.flashSaleLabel;

  if (destList.length === 0) {
    return {
      displayPrice: "Booking not available",
      wasPrice: null,
      hasSaleBadge: false,
      isFlashSale,
      flashSaleLabel,
      destinations,
    };
  }

  // Check if live prices are unavailable
  const pricedDests = destList.filter((d) => d.currentPrice !== null);
  if (pricedDests.length === 0) {
    return {
      displayPrice: "See price at checkout",
      wasPrice: null,
      hasSaleBadge: false,
      isFlashSale,
      flashSaleLabel,
      destinations,
    };
  }

  // Single destination or only one city has price
  if (destList.length === 1 || pricedDests.length === 1) {
    const single = pricedDests[0];
    return {
      displayPrice: single.formattedPrice,
      wasPrice: single.wasPrice,
      hasSaleBadge: single.wasPrice !== null || isFlashSale,
      isFlashSale,
      flashSaleLabel,
      destinations,
    };
  }

  // Dual destinations (e.g. Chicago and Eugene)
  const chicago = destinations.chicago;
  const eugene = destinations.eugene;

  if (chicago?.currentPrice !== null && eugene?.currentPrice !== null && chicago && eugene) {
    const samePrice = chicago.currentPrice === eugene.currentPrice;
    const sameUnit = chicago.priceUnit === eugene.priceUnit;

    if (samePrice && sameUnit) {
      const wasPrice =
        chicago.wasPrice && eugene.wasPrice && chicago.wasPrice === eugene.wasPrice
          ? chicago.wasPrice
          : chicago.wasPrice ?? eugene.wasPrice ?? null;
      return {
        displayPrice: formatWorkshopPrice(chicago.currentPrice, chicago.priceUnit),
        wasPrice,
        hasSaleBadge: wasPrice !== null || isFlashSale,
        isFlashSale,
        flashSaleLabel,
        destinations,
      };
    }

    // Use Chicago price as default, without city label
    const displayPrice = formatWorkshopPrice(chicago.currentPrice, chicago.priceUnit);

    const wasPrice =
      chicago.wasPrice && eugene.wasPrice && chicago.wasPrice === eugene.wasPrice
        ? chicago.wasPrice
        : chicago.wasPrice ?? eugene.wasPrice ?? null;

    const hasSaleBadge = Boolean(chicago.wasPrice || eugene.wasPrice || isFlashSale);

    return {
      displayPrice,
      wasPrice,
      hasSaleBadge,
      isFlashSale,
      flashSaleLabel,
      destinations,
    };
  }

  // Fallback if any unhandled state
  const first = pricedDests[0];
  return {
    displayPrice: first.formattedPrice,
    wasPrice: first.wasPrice,
    hasSaleBadge: first.wasPrice !== null || isFlashSale,
    isFlashSale,
    flashSaleLabel,
    destinations,
  };
}
