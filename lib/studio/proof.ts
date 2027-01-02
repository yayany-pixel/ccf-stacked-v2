/**
 * Read from the studio's own Google Business Profiles on January 1, 2027.
 * Update the rating and the count together, and never show a different rating
 * here from the one a customer sees on Google.
 */
export const GOOGLE_REVIEWS = {
  chicago: { rating: "4.4", reviews: "2,622", url: "https://www.google.com/maps/search/?api=1&query=Color+Cocktail+Factory+1142+W+18th+Street+Chicago" },
  eugene: { rating: "4.7", reviews: "64", url: "https://www.google.com/maps/search/?api=1&query=Color+Cocktail+Factory+3295+Cross+Street+Eugene" },
} as const;

export const STUDIO_PHONE = { shown: "(312) 881-9929", href: "tel:+13128819929" } as const;
export const STUDIO_EMAIL = "support@colorcocktailfactory.com";
