import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import GlassCard from "@/components/ui/GlassCard";
import { getAllBlogPosts } from "@/lib/blogPosts";
import { getAllActivityDetails, getActivityDetailBySlug } from "@/lib/activityRegistry";
import { getWorkshopGuidesForActivity } from "@/lib/workshopGuides";

const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: "Chicago & Eugene Creative Guides, Dates & Workshops",
  description:
    "Explore Chicago and Eugene neighborhood itineraries, date ideas, family outings, creative workshop tutorials, and planning guides from Color Cocktail Factory.",
  alternates: { canonical: "https://colorcocktailfactory.com/blog" },
  openGraph: {
    title: "Creative City Guides & Workshop Ideas | Color Cocktail Factory",
    description:
      "Local itineraries, creative date-night ideas, art projects, and group event guides for Chicago and Eugene.",
    url: "https://colorcocktailfactory.com/blog",
    type: "website",
    images: ["/og-image.jpg"],
  },
};

type Props = { searchParams?: { activity?: string; page?: string } };

export default function BlogPage({ searchParams }: Props) {
  const activities = getAllActivityDetails()
    .filter((activity) => getWorkshopGuidesForActivity(activity.slug).length > 0)
    .sort((a, b) => a.title.localeCompare(b.title));
  const adultSlugs = new Set(getAllActivityDetails().filter(activity => activity.adultThemed).map(activity => activity.slug));
  const adultSelection = "adult-workshops";
  const validSlugs = new Set([...activities.map(item => item.slug), adultSelection]);
  const selected = searchParams?.activity && validSlugs.has(searchParams.activity)
    ? searchParams.activity
    : "";
  const adultSelected = selected === adultSelection || adultSlugs.has(selected);

  const posts = getAllBlogPosts().filter(post => {
    const adult = post.relatedActivitySlugs.some(slug => adultSlugs.has(slug));
    if (adult !== adultSelected) return false;
    return !selected || selected === adultSelection || post.relatedActivitySlugs.includes(selected);
  });
  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const requestedPage = Number(searchParams?.page || 1);
  const page = Number.isInteger(requestedPage) && requestedPage >= 1
    ? Math.min(requestedPage, totalPages)
    : 1;
  const visiblePosts = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pageHref = (n: number): string => {
    const query = new URLSearchParams();
    if (selected) query.set("activity", selected);
    if (n > 1) query.set("page", String(n));
    const result = query.toString();
    return result ? `/blog?${result}` : "/blog";
  };

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      <section className="px-6 pb-12 pt-16 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <Link href="/activities" className="text-sm font-semibold text-accent hover:text-primary">
            ← Explore Creative Workshops
          </Link>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-accent">
            Ideas, Techniques &amp; Inspiration
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-4xl font-bold leading-tight text-primary sm:text-6xl">
            The Color Cocktail Factory Blog
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-primary/75">
            Get inspired, learn a practical technique, and find the workshop where you can make something yourself.
            Explore local neighborhoods, date nights, family outings, private events, and hands-on ceramics, glass, botanical arts, and painting in Chicago and Eugene.
          </p>
        </div>
      </section>

      <section className="px-6 pb-20" aria-labelledby="article-list-heading">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 rounded-2xl border border-border bg-surface-secondary p-5 sm:p-6">
            <div>
              <h2 id="article-list-heading" className="font-serif text-2xl font-bold text-primary">Browse Articles</h2>
              <p className="mt-1 text-sm text-primary/60">
                {posts.length} {posts.length === 1 ? "guide" : "guides"}
                {selected ? " for this workshop" : " across our creative studio collection"}
                {" · "}Page {page} of {totalPages}
              </p>
            </div>
            <form method="get" action="/blog" className="flex flex-wrap items-end gap-2">
              <div>
                <label htmlFor="blog-activity" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-primary/70">
                  Filter by workshop
                </label>
                <select
                  id="blog-activity"
                  name="activity"
                  defaultValue={selected}
                  className="max-w-[260px] rounded-xl border border-border bg-background px-4 py-3 text-sm text-primary"
                >
                  <option value="">All workshops</option>
                  <option value={adultSelection}>Adult workshop guides</option>
                  {activities.filter(activity => !adultSlugs.has(activity.slug) || activity.slug === selected).map((activity) => (
                    <option key={activity.slug} value={activity.slug}>
                      {activity.title}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="rounded-xl bg-btn px-5 py-3 text-sm font-semibold text-primary hover:bg-btn">
                Show Guides
              </button>
              {selected ? (
                <Link href="/blog" className="rounded-xl border border-border px-4 py-3 text-sm font-semibold text-primary/80 hover:bg-surface-secondary">
                  Clear
                </Link>
              ) : null}
            </form>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post) => {
              const activity = getActivityDetailBySlug(post.relatedActivitySlugs[0] || "");
              return (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="group block focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-purple-300">
                  <GlassCard interactive className="h-full">
                    <div className="flex h-full flex-col p-6">
                      {post.image && (
                        <Image
                          src={post.image}
                          alt={post.imageAlt || post.title}
                          width={1672}
                          height={941}
                          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                          className="mb-5 aspect-video w-full rounded-xl object-cover"
                        />
                      )}
                      <div className="flex flex-wrap items-center gap-2 text-xs text-primary/60">
                        <span className="rounded-full bg-btn/20 px-3 py-1 font-semibold text-accent">
                          {post.category}
                        </span>
                        {activity?.adultThemed ? (
                          <span className="rounded-full border border-border px-3 py-1 font-semibold text-accent">
                            {activity.ageRestriction || "Adults only"}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-5 font-serif text-xl font-bold leading-snug text-primary group-hover:text-accent">
                        {post.title}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-7 text-primary/70">{post.description}</p>
                      {activity ? (
                        <p className="mt-4 text-xs font-semibold text-primary/55">
                          Workshop: {activity.title}
                        </p>
                      ) : null}
                      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
                        <span className="text-primary/60">{post.readTime}</span>
                        <span className="font-semibold text-accent group-hover:text-primary">Read Guide →</span>
                      </div>
                    </div>
                  </GlassCard>
                </Link>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <nav aria-label="Blog pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
              {page > 1 && <Link href={pageHref(page - 1)} className="rounded-xl border border-border px-4 py-3 text-sm text-primary hover:bg-surface-secondary">← Previous</Link>}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={pageHref(n)}
                  aria-current={n === page ? "page" : undefined}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold ${n === page
                    ? "border-border bg-btn text-primary"
                    : "border-border text-primary/80 hover:bg-surface-secondary"}`}
                >
                  {n}
                </Link>
              ))}
              {page < totalPages && <Link href={pageHref(page + 1)} className="rounded-xl border border-border px-4 py-3 text-sm text-primary hover:bg-surface-secondary">Next →</Link>}
            </nav>
          ) : null}

          <div className="mt-14 rounded-3xl border border-border bg-surface-secondary p-8 text-center">
            <h2 className="font-serif text-2xl font-bold text-primary">Ready to Make Something?</h2>
            <p className="mx-auto mt-3 max-w-2xl text-primary/75">Browse actual sessions, compare your studio location, and reserve the workshop that fits your interests.</p>
            <Link href="/activities" className="mt-6 inline-flex rounded-full bg-btn px-6 py-3 font-semibold text-primary hover:bg-btn">
              Explore All Workshops →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
