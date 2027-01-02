/**
 * Read from the studio's own Google Business Profiles on January 1, 2027.
 * Update the rating and the count together, and never show a different rating
 * here from the one a customer sees on Google.
 */
export const GOOGLE_REVIEWS = {
  chicago: { rating: "4.4", reviews: "2,622", url: "https://www.google.com/maps/search/?api=1&query=Color+Cocktail+Factory+1142+W+18th+Street+Chicago" },
  eugene: { rating: "4.7", reviews: "64", url: "https://www.google.com/maps/search/?api=1&query=Color+Cocktail+Factory+3295+Cross+Street+Eugene" },
} as const;

/**
 * Guests in their own words, copied from public five-star Google reviews on
 * January 1, 2027. Each one links to the review itself, so anybody can check it.
 * Never write one here that is not on Google.
 */
const review = (id: string) => `https://www.google.com/maps/reviews/data=!4m8!14m7!1m6!2m5!1s${id}`;
export const GUEST_WORDS = {
  chicago: { text: "I wouldn’t leave my job to do full time pottery.", name: "Erika G.", url: review("Ci9DQUlRQUNvZENodHljRjlvT2xjd2NXRnBRVlV5WWpKUVRsUkpVblF6WHpWU1QwRRAB!2m1!1s0x0:0x8326c7eaaf10d186!3m1!1s2@1:CAIQACodChtycF9oOlcwcWFpQVUyYjJQTlRJUnQzXzVST0E%7C%7C?hl=en-US") },
  eugene: { text: "…made a gloriously muddy mess, and laughed the whole way through.", name: "Chappy", url: review("Ci9DQUlRQUNvZENodHljRjlvT25GNFZrSTBkVFoxVW1seGJGWlpWbkI2ZGtOaWVXYxAB!2m1!1s0x0:0x3bc6700dd7ebe387!3m1!1s2@1:CAIQACodChtycF9oOnF4VkI0dTZ1UmlxbFZZVnB6dkNieWc%7C%7C?hl=en-US") },
  birthday: { text: "Went here for a friend’s birthday and we had such a good time!", name: "Hayley R.", url: review("Ci9DQUlRQUNvZENodHljRjlvT2pSdlpVVjNiM2RVTXpRd1JUTjZPRU13YVZaTk5WRRAB!2m1!1s0x0:0x3bc6700dd7ebe387!3m1!1s2@1:CAIQACodChtycF9oOjRvZUV3b3dUMzQwRTN6OEMwaVZNNVE%7C%7C?hl=en-US") },
} as const;

export const STUDIO_PHONE = { shown: "(312) 881-9929", href: "tel:+13128819929" } as const;
export const STUDIO_EMAIL = "support@colorcocktailfactory.com";
