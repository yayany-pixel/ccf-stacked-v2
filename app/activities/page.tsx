import type { Metadata } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import Link from "next/link";
import Wall from "@/components/studio/Wall";
import styles from "@/components/studio/Wall.module.css";
import { getCatalog } from "@/lib/askccf/catalog";
import { hangWorks } from "@/lib/studio/rooms";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "All Classes & Workshops",
  description: "Explore pottery, glass fusion, mosaics, Turkish lamps, bonsai, terrariums, candle making, painting, and more creative workshops in Chicago & Eugene.",
  alternates: {
    canonical: "https://colorcocktailfactory.com/activities"
  },
  openGraph: {
    title: "All Classes & Workshops | Color Cocktail Factory",
    description: "Explore pottery, glass fusion, mosaics, Turkish lamps, bonsai, terrariums, candle making, painting, and more creative workshops.",
    url: "https://colorcocktailfactory.com/activities",
    type: "website",
    images: ["/og-image.jpg"]
  },
  twitter: {
    card: "summary_large_image",
    title: "All Classes & Workshops | Color Cocktail Factory",
    description: "Explore pottery, glass fusion, mosaics, and more creative workshops."
  }
};

export default async function ActivitiesIndexPage() {
  // Without prices the last good page stays up. Only a build, which has no last page, goes on without them.
  const catalog = await getCatalog().catch(error => {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    return null;
  });
  const rooms = await hangWorks(catalog);
  const list = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Classes at Color Cocktail Factory",
    itemListElement: rooms.flatMap(room => room.works).map((work, index) => ({ "@type": "ListItem", position: index + 1, name: work.title, url: `https://colorcocktailfactory.com${work.href}` })),
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(list) }} />
      <div className={styles.top}><h1><strong>All classes and workshops.</strong> <span>None of it exists yet.</span></h1></div>
      <p className={styles.line}>Pick something you would like to own. Then come and make it.</p>
      <Wall rooms={rooms} />
      <section className={styles.end} aria-labelledby="undecided">
        <h2 id="undecided">Can’t choose?</h2>
        <p>Start from a free evening instead, or give somebody else the choice.</p>
        <p><Link href="/#workshops">What is on this week</Link>{" "}<Link href="/gift-cards">Gift cards</Link>{" "}<Link href="/blog/pottery-101-beginners-guide" prefetch={false}>Pottery for beginners, explained</Link>{" "}<Link href="/blog/art-classes-near-me" prefetch={false}>How to choose an art class</Link></p>
      </section>
    </main>
  );
}
