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
  const validSlugs = new Set(activities.map((item) => item.slug));
  const selected = searchParams?.activity && validSlugs.has(searchParams.activity)
    ? searchParams.activity
    : "";

  const posts = getAllBlogPosts().filter(
    (post) => !selected || post.relatedActivitySlugs.includes(selected),
  );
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
      <section className="border-b-2 border-[#15141a] bg-[#ffc629] px-4 pb-6 pt-5 text-[#15141a] sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-serif text-5xl sm:text-8xl">The studio journal</h1>
          <p className="mt-3 max-w-2xl text-lg">
            {posts.length} {posts.length === 1 ? "thing" : "things"} to read {selected ? "about this class" : "about clay, glass, plants and evenings out in Chicago and Eugene"}.
          </p>
          <form method="get" action="/blog" className="mt-5 flex max-w-xl flex-wrap items-end gap-2">
            <label htmlFor="blog-activity" className="grid min-w-0 flex-1 gap-1 font-semibold">
              Show me
              <select id="blog-activity" name="activity" defaultValue={selected} className="h-12 w-full min-w-0 border-2 border-[#15141a] bg-white px-3 text-base font-normal">
                <option value="">Everything</option>
                {activities.map((activity) => (
                  <option key={activity.slug} value={activity.slug}>
                    {activity.title}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="h-12 bg-[#15141a] px-6 font-semibold text-white">Go</button>
            {selected ? <Link href="/blog" className="inline-flex h-12 items-center px-2 font-semibold underline underline-offset-4">Clear</Link> : null}
          </form>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-14" aria-labelledby="article-list-heading">
        <div className="mx-auto max-w-6xl">
          <h2 id="article-list-heading" className="sr-only">Articles, page {page} of {totalPages}</h2>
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
