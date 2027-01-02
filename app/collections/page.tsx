import StudioSymbol from "@/components/StudioSymbol";
import WorkshopCardPhoto from "@/components/WorkshopCardPhoto";
import type { Metadata } from "next";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import TagPill from "@/components/ui/TagPill";
import Reveal from "@/components/motion/Reveal";
import { COLLECTIONS } from "@/lib/collections";

export const metadata: Metadata = {
  title: { absolute: "Class Collections & Curated Experiences | Color Cocktail Factory" },
  description: "Browse our curated workshop collections: Beginners, Live Online, Date Night, Pottery & Wheel Throwing, Turkish Glass Lamps, and Botanical & Scent Crafts in Chicago & Eugene.",
  alternates: {
    canonical: "https://colorcocktailfactory.com/collections"
  },
  openGraph: {
    title: "Class Collections | Color Cocktail Factory",
    description: "Browse curated workshop collections: Beginners, Online, Date Night, Pottery, Glass & Mosaics, and Nature & Aroma.",
    url: "https://colorcocktailfactory.com/collections",
    type: "website",
    images: ["/og-image.jpg"]
  }
};

export default function CollectionsIndexPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen">
      <section className="border-b-2 border-[#15141a] bg-[#ffc629] px-4 pb-6 pt-5 text-[#15141a] sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-serif text-5xl sm:text-8xl">Class collections</h1>
          <p className="mt-3 max-w-2xl text-lg">Your first spin at the wheel, a night for two, or a class at your own table. Sorted by what you are in the mood for.</p>
        </div>
      </section>

      {/* Collections Grid */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTIONS.map((collection, idx) => (
            <Reveal key={collection.slug} variant="fade-up" delay={idx * 60}>
              <Link
                href={`/collections/${collection.slug}`}
                className="group block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <GlassCard interactive className="flex h-full flex-col justify-between p-7 transition group-hover:border-border">
                  <div>
                    <WorkshopCardPhoto photo={collection.coverPhoto} />
                    <div className="flex items-center justify-between">
                      <span className="text-4xl" role="img" aria-label={collection.title}>
                        <StudioSymbol symbol={collection.icon} />
                      </span>
                      <TagPill>{collection.badge}</TagPill>
                    </div>

                    <h2 className="mt-5 font-serif text-2xl font-bold text-primary group-hover:text-accent">
                      {collection.title}
                    </h2>

                    <p className="mt-2 text-sm text-primary/70">
                      {collection.subtitle}
                    </p>

                    <p className="mt-4 text-xs leading-relaxed text-primary/60 line-clamp-3">
                      {collection.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm font-semibold text-accent group-hover:translate-x-1 transition-transform">
                    <span>Explore Collection & Dates</span>
                    <span>→</span>
                  </div>
                </GlassCard>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="mt-12 max-w-2xl text-lg">
          Booking here goes straight to the studio’s own booking page, without a ticket seller in between.{" "}
          <Link href="/events" className="font-semibold underline underline-offset-4">See every date</Link> or{" "}
          <Link href="/private-events" className="font-semibold underline underline-offset-4">plan a private party</Link>.
        </p>
      </div>
    </main>
  );
}
