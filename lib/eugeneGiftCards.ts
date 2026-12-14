import { buildAcuityProductPurchaseUrl, type AcuityRawProduct } from "./gifts";
import type { HomepageActivity } from "./homepage/types";

// Public dollar-value certificates reviewed in the Acuity editor on Dec 13, 2026.
// Live eligibility still controls which Eugene workshops appear for each amount.
const publicGiftAmounts = [
  { id: 2339898, amount: 25 },
  { id: 2119866, amount: 50 },
  { id: 2339899, amount: 75 },
  { id: 2119869, amount: 100 },
  { id: 2119870, amount: 150 },
  { id: 2119872, amount: 200 },
];

export function eugeneGiftOptions(products: AcuityRawProduct[], activities: HomepageActivity[]) {
  const eugeneWorkshops = activities.filter(activity =>
    activity.city === "eugene" && activity.bookingUrl && activity.nextAvailability &&
    activity.detailUrl?.startsWith("/eugene/")
  );
  return publicGiftAmounts.flatMap(({ id, amount }) => {
    const product = products.find(entry => Number(entry.id) === id);
    if (!product || product.hidden || product.type !== "value" ||
      !(product.isGiftCertificate || product.kind === "certificate") ||
      Number(product.price) !== amount || Number(product.value) !== amount ||
      !Array.isArray(product.appointmentTypeIDs)) return [];

    const eligibleIds = new Set(product.appointmentTypeIDs.map(Number));
    const eligibleWorkshops = eugeneWorkshops
      .flatMap(activity => activity.detailUrl && eligibleIds.has(activity.appointmentTypeId)
        ? [{ title: activity.title, href: activity.detailUrl }]
        : [])
      .sort((a, b) => a.title.localeCompare(b.title));
    return eligibleWorkshops.length
      ? [{ id, amount, url: buildAcuityProductPurchaseUrl(id), eligibleWorkshops }]
      : [];
  });
}
