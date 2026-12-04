/**
 * Schedule windows follow the server's verified data time, then advance by
 * monotonic elapsed time so an incorrect device clock cannot hide classes.
 */
export function homepageClockTime(checkedAt: string, elapsedMilliseconds: number, fallbackTimestamp: number): number {
  const serverTimestamp = Date.parse(checkedAt);
  if (!Number.isFinite(serverTimestamp)) return fallbackTimestamp;
  const elapsed = Number.isFinite(elapsedMilliseconds) ? Math.max(0, elapsedMilliseconds) : 0;
  return serverTimestamp + elapsed;
}
