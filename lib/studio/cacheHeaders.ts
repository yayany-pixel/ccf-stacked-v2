/**
 * How long a schedule answer may be reused. Nobody waits for Acuity: after two
 * minutes the next visitor still gets the last answer at once while a new one is
 * fetched behind it, for at most ten minutes in all. A page that gets no answer
 * for ten minutes hides its prices and times. A failed answer is never kept.
 */
export const scheduleCache = (complete: boolean): Record<string, string> => complete
  ? { "Cache-Control": "public, max-age=60", "Netlify-CDN-Cache-Control": "public, durable, max-age=120, stale-while-revalidate=480" }
  : { "Cache-Control": "no-store" };
