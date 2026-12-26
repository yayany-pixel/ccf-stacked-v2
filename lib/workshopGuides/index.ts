import type { BlogPost } from "../blogPosts";
import { DEFAULT_AUTHOR_SLUG, FOUNDER_AUTHOR_SLUG } from "../authors";
import { getActivityDetailBySlug } from "../activityRegistry";
import { wineGlassGuides } from "./wineGlass";
import { mosaicGuides } from "./mosaic";
import { catVaseGuides } from "./catVase";
import { mushroomGuides } from "./mushroom";
import { cupGuides } from "./cup";
import { dildosGuides } from "./dildos";
import { pussyGuides } from "./pussy";
import { expandedWorkshopGuides } from "./expanded";
import type { WorkshopGuide } from "./types";
import { lampHistory, lampHistoryMeta } from "./expanded/lampHistory";

export type { WorkshopGuide, WorkshopGuideSection, WorkshopGuideFAQ } from "./types";

export const workshopGuides: WorkshopGuide[] = [
  ...wineGlassGuides,
  ...mosaicGuides,
  ...catVaseGuides,
  ...mushroomGuides,
  ...cupGuides,
  ...dildosGuides,
  ...pussyGuides,
  ...expandedWorkshopGuides,
];

const guidesBySlug = new Map(workshopGuides.map((guide) => [guide.slug, guide]));
const expandedSlugSet = new Set(expandedWorkshopGuides.map((guide) => guide.slug));

if (guidesBySlug.size !== workshopGuides.length) throw new Error("Duplicate slugs across workshop guide collections");

export function getWorkshopGuideBySlug(slug: string): WorkshopGuide | undefined {
  return guidesBySlug.get(slug);
}

export function getWorkshopGuidesForActivity(activitySlug: string): WorkshopGuide[] {
  return workshopGuides.filter((guide) => guide.activitySlug === activitySlug);
}

function wordCount(guide: WorkshopGuide): number {
  const text = [
    ...guide.intro,
    ...guide.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.tips ?? [])]),
    ...guide.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(" ");
  return text.trim().split(/\s+/).length;
}

/** These posts reuse the existing blog registry, metadata, sitemap and article schema. */
export const workshopGuidePosts: BlogPost[] = workshopGuides.map((guide) => {
  const activity = getActivityDetailBySlug(guide.activitySlug);
  const date = expandedSlugSet.has(guide.slug) ? "2026-10-23" : "2026-10-22";
  return {
    slug: guide.slug,
    title: guide.title,
    seoTitle: guide.title.length > 65 ? guide.title.slice(0, 62).replace(/\s+\S*$/, "") : guide.title,
    description: guide.description,
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: date,
    updatedAt: date,
    date,
    image: activity?.image.path || undefined,
    imageAlt: activity?.image.alt || undefined,
    ...(guide.slug === lampHistory.slug ? lampHistoryMeta : {}),
    category: guide.category,
    readTime: `${Math.max(3, Math.round(wordCount(guide) / 200))} min read`,
    ...(guide.slug === "easy-watercolor-painting-ideas" ? {
      seoTitle: "10 Easy Watercolor Painting Ideas for Beginners",
      description: "Paint foggy hills, two tulips, a white sail and seven more beginner watercolors. Follow a Chicago studio demonstration and print the one-page practice sheet.",
      updatedAt: "2026-12-26",
      readTime: "12 min read",
      image: "/images/blog/watercolor-ideas/cover.jpg",
      imageAlt: "A watercolor of misty blue mountains and dark pines beside a well-used paint box.",
    } : {}),
    ...(guide.slug === "mosaic-art-for-beginners" ? {
      seoTitle: "Mosaic Art for Beginners: Why the Last Tile Won’t Fit",
      authorSlug: FOUNDER_AUTHOR_SLUG,
      author: "Yahya Moosavi",
      updatedAt: "2026-12-25",
      readTime: "9 min read",
      image: "/images/blog/mosaic-fish/social-cover.jpg",
      imageAlt: "A hand places an orange mosaic tile at the edge of a board beside a sketch of a fish.",
    } : {}),
    keywords: guide.keywords,
    ...(guide.slug === "what-is-glass-blowing-beginners" ? {
      seoTitle: "Glassblowing for Beginners | How a Bubble Becomes a Drinking Glass",
      updatedAt: "2026-12-26",
      readTime: "9 min read",
      image: "/images/blog/glassblowing/social-cover.jpg",
      imageAlt: "A glowing orange bubble on a blowpipe beside a speckled drinking glass with ice and lemon.",
      keywords: ["glassblowing for beginners", "how glass is blown", "blowpipe", "punty", "pontil mark", "glass annealing"],
    } : {}),
    city: guide.city,
    relatedActivitySlugs: [guide.activitySlug],
    relatedPostSlugs: getWorkshopGuidesForActivity(guide.activitySlug)
      .filter((other) => other.slug !== guide.slug)
      .map((other) => other.slug),
  };
});
