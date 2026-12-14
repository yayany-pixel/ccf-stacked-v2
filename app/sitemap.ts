import type { MetadataRoute } from "next";
import { sections } from "@/lib/config";
import { getAllActivitySlugs } from "@/lib/activities";
import { blogPosts, getPostUpdatedAt } from "@/lib/blogPosts";
import { getAllAuthors } from "@/lib/authors";
import { COLLECTIONS } from "@/lib/collections";
import { catalogConfigured } from "@/lib/askccf/catalog";
import { getAllEvents } from "@/lib/eventsAPI";
import { EUGENE_LANDINGS } from "@/lib/eugeneLandings";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://colorcocktailfactory.com";
  const cities = ["chicago", "eugene"] as const;

  // Homepage - highest priority
  const homepage: MetadataRoute.Sitemap = [
    {
      url: base,
      changeFrequency: "monthly",
      priority: 1.0
    }
  ];

  // City pages - high priority
  const cityHomes: MetadataRoute.Sitemap = cities.map((c) => ({
    url: `${base}/${c}`,
    changeFrequency: "weekly",
    priority: 0.9
  }));

  // Gift cards - high priority (conversion page)
  const giftCards: MetadataRoute.Sitemap = [
    {
      url: `${base}/gift-cards`,
      changeFrequency: "weekly",
      priority: 0.9
    }
  ];

  // Private events - high priority (conversion page)
  const privateEvents: MetadataRoute.Sitemap = [
    { url: `${base}/group-pricing`, changeFrequency: "monthly", priority: 0.9 },
    {
      url: `${base}/private-events`,
      changeFrequency: "weekly",
      priority: 0.95
    }
  ];

  // Events page - high priority (frequently updated)
  const eventsPage: MetadataRoute.Sitemap = [
    {
      url: `${base}/events`,
      changeFrequency: "daily", // Events change frequently
      priority: 0.95
    }
  ];

  // Publish the same rolling window and canonical slugs as the public calendar.
  const sessionPages: MetadataRoute.Sitemap = [];
  if (catalogConfigured()) {
    try {
      const events = await getAllEvents();
      const slugs = new Set(events.filter(event => event.city !== "Virtual").map(event => event.slug));
      for (const slug of slugs) sessionPages.push({ url: `${base}/events/${slug}` });
    } catch (error) {
      // Keep the site's permanent pages discoverable during a booking service outage.
      console.error("Event schedule unavailable for sitemap", error);
    }
  }

  // Activities index - high priority
  const activitiesIndex: MetadataRoute.Sitemap = [
    {
      url: `${base}/activities`,
      changeFrequency: "weekly",
      priority: 0.95
    }
  ];

  // Individual activity pages - high priority for SEO
  const activitySlugs = getAllActivitySlugs();
  const activityPages: MetadataRoute.Sitemap = activitySlugs.map((slug) => ({
    url: `${base}/activities/${slug}`,
    changeFrequency: "weekly",
    lastModified: new Date(),
    priority: 0.85
  }));

  // City-specific activity pages - medium-high priority
  const cityActivityPages: MetadataRoute.Sitemap = cities.flatMap((c) =>
    sections.map((s) => ({
      url: `${base}/${c}/${s.slug}`,
      changeFrequency: "weekly",
      lastModified: new Date(),
      priority: 0.8
    }))
  );
  const eugeneLandingPages: MetadataRoute.Sitemap = Object.keys(EUGENE_LANDINGS)
    .filter(slug => !sections.some(section => section.slug === slug))
    .map(slug => ({ url: `${base}/eugene/${slug}`, changeFrequency: "weekly", priority: 0.8 }));

  // Teach pages
  const teachPages: MetadataRoute.Sitemap = [
    {
      url: `${base}/teach`,
      changeFrequency: "monthly",
      priority: 0.8
    },
    {
      url: `${base}/teach/faq`,
      changeFrequency: "monthly",
      priority: 0.7
    }
  ];

  // Blog pages - medium-high priority for SEO
  const blogIndex: MetadataRoute.Sitemap = [
    {
      url: `${base}/blog`,
      changeFrequency: "weekly",
      priority: 0.8
    }
  ];

  const blogPostPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(getPostUpdatedAt(post)),
    changeFrequency: "monthly" as const,
    priority: 0.7
  }));

  // Author profile pages
  const authorPages: MetadataRoute.Sitemap = getAllAuthors().map((author) => ({
    url: `${base}/author/${author.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.5
  }));

  // Collections pages - high priority for search discovery
  const collectionsIndex: MetadataRoute.Sitemap = [
    {
      url: `${base}/collections`,
      changeFrequency: "weekly",
      priority: 0.95
    }
  ];

  const collectionPages: MetadataRoute.Sitemap = COLLECTIONS.map((c) => ({
    url: `${base}/collections/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.9
  }));

  // Audience/customer-type landing pages - high priority (conversion pages)
  const audiencePages: MetadataRoute.Sitemap = [
    {
      url: `${base}/team-building`,
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: `${base}/birthday-parties`,
      changeFrequency: "monthly",
      priority: 0.9
    },
    {
      url: `${base}/bachelorette-parties`,
      changeFrequency: "monthly",
      priority: 0.9
    }
  ];

  return [
    ...["/kids", "/chicago/kids-birthday-parties", "/eugene/kids-birthday-parties", "/chicago/kids-pottery-classes", "/eugene/kids-pottery-classes"].map(path => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...homepage, 
    ...cityHomes, 
    ...giftCards,
    ...privateEvents,
    ...eventsPage,
    ...sessionPages,
    ...collectionsIndex,
    ...collectionPages,
    ...activitiesIndex,
    ...activityPages,
    ...cityActivityPages,
    ...eugeneLandingPages,
    ...teachPages,
    ...blogIndex,
    ...blogPostPages,
    ...authorPages,
    ...audiencePages
  ];
}
