import { sections } from "@/lib/config";
import { getAllActivitySlugs as getRegistrySlugs } from "@/lib/activityRegistry";

/**
 * Get all activity slugs (for static generation)
 */
export function getAllActivitySlugs(): string[] {
  // Combine registry slugs and sections slugs
  const allSlugs = new Set<string>();
  getRegistrySlugs().forEach(slug => allSlugs.add(slug));
  sections.forEach(s => allSlugs.add(s.slug));
  return Array.from(allSlugs);
}
