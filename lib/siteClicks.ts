export const CLICK_BATCH_SIZE = 20;

const PUBLIC_PAGES = new Set([
  "activities", "blog", "book", "chicago", "classes", "collections", "contact", "eugene",
  "events", "faq", "gift-cards", "glaze", "kids", "locations", "online", "policies",
  "pottery-membership", "private-events", "studio", "teach", "yes",
]);

// A batch with one unknown section is refused whole, so every data-click-section in the site belongs here.
const SECTIONS = new Set(["page", "header", "footer", "navigation", "form", "featured-classes", "discover-classes", "class-calendar", "cleo-chat",
  "answers", "class-board", "clay", "proof", "doors", "class-index", "visit", "invitation"]);
const CONTROL_TYPES = new Set(["link", "button", "field", "disclosure", "surface"]);
const CODE = /^[a-z][a-z0-9-]{0,71}$/;

export type SiteClick = {
  page: string;
  section: string;
  action: string;
  activity: string | null;
  target: string | null;
};

export function clickPage(path: string): string {
  const segment = path.split("/")[1];
  return !segment ? "home" : PUBLIC_PAGES.has(segment) ? segment : "other";
}

export function clickDestination(value: string, origin: string): string | null {
  if (value.startsWith("#")) return CODE.test(value.slice(1)) ? "section-" + value.slice(1) : "page-section";
  try {
    const url = new URL(value, origin);
    if (url.protocol === "mailto:") return "email";
    if (url.protocol === "tel:") return "phone";
    if (url.origin === origin) return clickPage(url.pathname);
    if (url.hostname === "colorcocktailfactory.as.me" || url.hostname.endsWith(".acuityscheduling.com")) return "acuity";
    if (url.hostname === "eventbrite.com" || url.hostname.endsWith(".eventbrite.com")) return "eventbrite";
    return "external";
  } catch {
    return null;
  }
}

export function parseSiteClicks(raw: unknown): SiteClick[] | null {
  if (!Array.isArray(raw) || !raw.length || raw.length > CLICK_BATCH_SIZE) return null;
  const clicks: SiteClick[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const { page, section, action, activity, target } = item;
    if (typeof page !== "string" || !(page === "home" || page === "other" || PUBLIC_PAGES.has(page)) ||
        typeof section !== "string" || !SECTIONS.has(section) ||
        typeof action !== "string" || !(CONTROL_TYPES.has(action) || CODE.test(action)) ||
        (activity !== null && (typeof activity !== "string" || !CODE.test(activity))) ||
        (target !== null && (typeof target !== "string" || target.length > 85 || !CODE.test(target)))) return null;
    clicks.push({ page, section, action, activity, target });
  }
  return clicks;
}
