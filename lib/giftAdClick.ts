// Click IDs are opaque. This checks their shape; Google determines whether a click matches.
export function giftGoogleClickId(value: unknown): string | null {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16,512}$/.test(value) ? value : null;
}
