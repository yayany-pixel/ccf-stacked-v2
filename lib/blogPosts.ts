import { DEFAULT_AUTHOR_SLUG, FOUNDER_AUTHOR_SLUG, getAuthorBySlug } from "./authors";
import { workshopGuidePosts } from "./workshopGuides";
import { localFeaturePosts } from "./localFeatures";
import { localDiscoveryBlogPosts } from "./localDiscovery";

export type BlogCity = "chicago" | "eugene" | null;

export type BlogPost = {
  slug: string;
  title: string;
  /**
   * Optional shorter title for <title> and search snippets. When set,
   * generateMetadata prefers this over `title`; the on-page H1 still
   * uses `title` so display and SEO variants can diverge cleanly.
   */
  seoTitle?: string;
  description: string;

  /** Canonical author identifier — see lib/authors.ts */
  authorSlug: string;

  /** ISO date (YYYY-MM-DD or full ISO) when the post first went live. */
  publishedAt: string;
  /** ISO date of the most recent meaningful update. Defaults to publishedAt. */
  updatedAt: string;

  /**
   * Optional unique post image (path or URL). When absent, callers should
   * fall back to DEFAULT_BLOG_IMAGE via getPostImage().
   */
  image?: string;
  /** Alt text for the unique post image. */
  imageAlt?: string;

  category: string;
  readTime: string;
  keywords: string[];

  /** Which storefront a post is primarily about (null = both / neither). */
  city: BlogCity;

  /** Slugs of related workshops (see lib/config.ts sections). */
  relatedActivitySlugs: string[];
  /** Slugs of related posts in this same registry. */
  relatedPostSlugs: string[];

  // ─── Legacy denormalized fields (kept for back-compat with older callers) ──
  /** @deprecated Use publishedAt. */
  date: string;
  /** @deprecated Use authorSlug + lib/authors.ts. */
  author: string;
};

/** Site-wide fallback used when a post has no unique image yet. */
export const DEFAULT_BLOG_IMAGE = "/og-image.jpg";

export function getPostImage(post: Pick<BlogPost, "image">): string {
  return post.image && post.image.length > 0 ? post.image : DEFAULT_BLOG_IMAGE;
}

export function getPostImageAlt(
  post: Pick<BlogPost, "imageAlt" | "title">
): string {
  return post.imageAlt && post.imageAlt.length > 0
    ? post.imageAlt
    : `${post.title} — Color Cocktail Factory`;
}

export function getPostPublishedAt(post: BlogPost): string {
  return post.publishedAt || post.date || "";
}

export function getPostUpdatedAt(post: BlogPost): string {
  return post.updatedAt || post.publishedAt || post.date || "";
}

/**
 * Blog post registry.
 *
 * Every entry must set authorSlug to an id present in lib/authors.ts.
 * `image` should be left undefined until a unique image is available;
 * getPostImage() will fall back to DEFAULT_BLOG_IMAGE (/og-image.jpg).
 */
export const blogPosts: BlogPost[] = [
  {
    slug: "moss-waterfall-terrarium",
    title: "How to Make a Living Moss Waterfall Terrarium Without a Pump",
    seoTitle: "How to Make a Moss Waterfall Terrarium Without a Pump",
    description: "Follow an imaginary teaspoon of water down a tiny cliff. Learn how to shape the slope, place living moss and read the condensation in a corked terrarium.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    date: "2026-12-28",
    category: "Botanical Arts",
    readTime: "5 min read",
    image: "/images/online-terrariums/Moss-Falls.jpg",
    imageAlt: "Dark green moss cascades into pale, feathery tufts above two white stones in a tall corked bottle.",
    keywords: ["moss waterfall terrarium", "living moss", "moss terrarium care", "closed terrarium", "Moss Falls", "online terrarium class"],
    city: null,
    relatedActivitySlugs: ["terrarium"],
    relatedPostSlugs: ["terrarium-light-water-care", "open-vs-closed-terrarium", "how-to-build-a-miniature-rainforest-in-a-glass-jar", "wardian-case-terrarium-history"],
  },
  {
    slug: "wardian-case-terrarium-history",
    title: "How a Moth in a Bottle Led to the Modern Terrarium",
    seoTitle: "The Wardian Case and the Birth of the Modern Terrarium",
    description: "A fern sprouted in a London doctor’s moth bottle. Follow the Wardian case from sailing ships to Victorian parlors and learn to design a glass garden at home.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    date: "2026-12-28",
    category: "Botanical Arts",
    readTime: "5 min read",
    image: "/images/online-terrariums/Glasshouse-Open-Door.jpg",
    imageAlt: "A hand opens the hinged door of a peaked glass terrarium planted with moss and tropical foliage.",
    keywords: ["Wardian case", "terrarium history", "Nathaniel Bagshaw Ward", "Victorian fern craze", "glass garden", "online terrarium workshop"],
    city: null,
    relatedActivitySlugs: ["terrarium"],
    relatedPostSlugs: ["how-to-build-a-miniature-rainforest-in-a-glass-jar", "open-vs-closed-terrarium", "terrarium-light-water-care"],
  },
  {
    slug: "how-to-build-a-miniature-rainforest-in-a-glass-jar",
    title: "How to Build a Miniature Rainforest in a Glass Jar",
    description: "Build a closed terrarium with live moss, one tropical plant and three pebbles. An illustrated guide shows how to make a tiny trail disappear behind a hill.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-12-28",
    updatedAt: "2026-12-29",
    date: "2026-12-28",
    category: "Botanical Arts",
    readTime: "5 min read",
    image: "/images/online-terrariums/02-Rainforest-in-a-Jar.jpg",
    imageAlt: "A tropical plant, live moss and white pebbles in a tall glass jar with a round cork stopper.",
    keywords: ["miniature rainforest", "closed terrarium", "glass jar terrarium", "terrarium plants", "live moss", "online terrarium class"],
    city: null,
    relatedActivitySlugs: ["terrarium"],
    relatedPostSlugs: ["moss-waterfall-terrarium", "wardian-case-terrarium-history", "open-vs-closed-terrarium", "terrarium-light-water-care"],
  },
  {
    slug: "what-teaching-pottery-taught-me-about-people",
    title: "Whose Bowl Is It?",
    seoTitle: "Whose Bowl Is It? | 12 Years of Teaching Pottery",
    description: "After twelve years at the pottery wheel, Color Cocktail Factory founder Yahya Moosavi reflects on nervous beginners and the delicate business of helping.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-12-26",
    updatedAt: "2026-12-26",
    date: "2026-12-26",
    category: "Studio Stories",
    readTime: "5 min read",
    image: "/images/classes/wheel-throwing-for-beginners-90d2f8c6bb29.jpeg",
    imageAlt: "Students in aprons working side by side at the pottery wheels in our Pilsen studio.",
    keywords: ["teaching pottery", "beginner pottery class", "pottery wheel", "Yahya Moosavi", "The Art of Ordinary Life", "Pilsen", "Chicago"],
    city: null,
    relatedActivitySlugs: ["beginner-wheel", "date-night-wheel"],
    relatedPostSlugs: ["psychology-of-having-something-to-look-forward-to", "what-happens-when-your-hands-are-busy-and-your-phone-is-not"],
  },
  {
    slug: "psychology-of-having-something-to-look-forward-to",
    title: "The Psychology of Having Something to Look Forward To",
    description: "Why does having something to look forward to feel so good? A potter explores how a Wednesday plan with a friend can brighten Monday morning.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    date: "2026-12-25",
    category: "Psychology & Everyday Creativity",
    readTime: "4 min read",
    image: "/images/blog/handmade-mug-at-color-cocktail-factory.jpg",
    imageAlt: "A hand holds a freshly made mug with a generous loop handle above a table of clay cups and bowls.",
    keywords: ["having something to look forward to", "savoring through anticipation", "The Art of Ordinary Life", "weekday pottery classes", "handbuilding", "Pilsen", "Eugene"],
    city: null,
    relatedActivitySlugs: ["mug-and-bowl", "handbuilding"],
    relatedPostSlugs: ["what-happens-when-your-hands-are-busy-and-your-phone-is-not", "how-to-make-a-pinch-pot-ring-dish"],
  },
  {
    slug: "what-happens-when-your-hands-are-busy-and-your-phone-is-not",
    title: "What Happens When Your Hands Are Busy and Your Phone Is Not",
    description: "On attention, boredom, and the small inconvenience of having clay all over your fingers.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    date: "2026-12-23",
    category: "The Thinking Hand",
    readTime: "5 min read",
    image: "/images/classes/chicago-kids-wheel-hands.webp",
    imageAlt: "Clay-covered hands shaping a bowl on a spinning pottery wheel.",
    keywords: ["pottery and attention", "screen time", "boredom and creativity", "working with clay"],
    city: null,
    relatedActivitySlugs: ["beginner-wheel", "handbuilding"],
    relatedPostSlugs: ["how-to-make-a-pinch-pot-ring-dish", "how-to-make-a-clay-shadow-postcard"],
  },
  {
    slug: "how-to-make-a-clay-shadow-postcard",
    title: "How to Make a Shadow Postcard With Clay and Two Pencils",
    description: "Shape a little clay sculpture, move a lamp, and trace two shadows in colored pencil to make a postcard. Follow the illustrated four-step guide.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-12-13",
    updatedAt: "2026-12-13",
    date: "2026-12-13",
    category: "Pottery Techniques",
    readTime: "3 min read",
    image: "/images/blog/clay-shadow-postcard.jpg",
    imageAlt: "A small clay peak on cream paper, with a short blue outline to its left and a long shadow traced in orange to its right.",
    keywords: ["clay shadow postcard", "shadow drawing", "clay sculpture for beginners"],
    city: null,
    relatedActivitySlugs: [],
    relatedPostSlugs: ["how-to-make-a-pinch-pot-ring-dish"],
  },
  {
    slug: "how-to-make-a-pinch-pot-ring-dish",
    title: "How to Make a Pinch Pot When Your Mind Is Somewhere Else",
    description: "Make a shallow ring dish with a four-step illustrated pinch pot guide, then explore what potters and researchers say about working with clay.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-12-13",
    updatedAt: "2026-12-13",
    date: "2026-12-13",
    category: "Pottery Techniques",
    readTime: "4 min read",
    image: "/images/blog/pinch-pot-ring-dish-restored.png",
    imageAlt: "Four steps from a ball of clay to a shallow dish. A cutaway shows the thumb inside and two fingertips pressing directly opposite on the outside of one wall. A curved arrow shows how to turn the pot after releasing.",
    keywords: ["how to make a pinch pot", "pinch pot ring dish", "handbuilding pottery", "clay and well-being"],
    city: null,
    relatedActivitySlugs: ["mug-and-bowl"],
    relatedPostSlugs: ["why-pottery-cracks-while-drying"],
  },
  {
    slug: "why-pottery-cracks-while-drying",
    title: "Why did my pottery crack while drying?",
    seoTitle: "Why Pottery Cracks While Drying and How to Prevent S-Cracks",
    description: "Start with where it cracked. Read the clues in a bowl, mug or slab plate, try a two-bowl drying experiment, and learn when and how to reclaim unfired clay.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    date: "2026-11-27",
    category: "Pottery Techniques",
    readTime: "5 min read",
    image: "/images/blog/pottery-drying/bowl-study.jpg",
    imageAlt: "Two ink sketches of a clay bowl: a crack in the floor and a cutaway showing the thickness of the base.",
    keywords: ["why pottery cracks while drying", "S-cracks in pottery", "drying handbuilt pottery", "reclaiming unfired clay"],
    city: null,
    relatedActivitySlugs: ["beginner-wheel", "handbuilding"],
    relatedPostSlugs: ["pottery-101-beginners-guide"],
  },
  {
    slug: "halloween-pottery-clay-fortune-telling",
    title: "On Halloween, Choosing Clay Meant You Were Going to Die",
    seoTitle: "Halloween & Pottery: Clay’s Surprisingly Dark Backstory",
    description:
      "Four bowls. One blindfold. A questionable party game. Discover the real folklore connecting Halloween and clay—and make something wonderfully strange.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-10-31",
    updatedAt: "2026-10-31",
    date: "2026-10-31",
    image: "/images/blog/halloween-pink-ghost-pottery.jpg",
    imageAlt: "A pink ceramic ghost beside a pink pumpkin lantern with a gold stem, with a green vase in the background",
    category: "Pottery & Folklore",
    readTime: "4 min read",
    keywords: ["Halloween pottery", "Halloween clay ideas", "Irish Halloween folklore", "ceramic ghost", "pottery date night", "Halloween fortune telling"],
    city: null,
    relatedActivitySlugs: ["handbuilding", "beginner-wheel", "date-night-wheel"],
    relatedPostSlugs: ["pottery-101-beginners-guide", "what-is-colonoware-american-pottery-history"],
  },
  {
    slug: "japanese-warrior-cedar-bonsai",
    title: "Japanese Warrior Cedar Bonsai: Small Tree, Big Presence",
    description:
      "A tiny tree with the presence of a forest guardian. Explore the shape, patience, and everyday care behind a warrior-inspired Japanese cedar bonsai.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-10-31",
    updatedAt: "2026-10-31",
    date: "2026-10-31",
    image: "/images/blog/japanese-warrior-cedar-bonsai-watercolor.png",
    imageAlt: "Ink-and-watercolor illustration of a cedar bonsai in a charcoal pot, with misty mountains behind it",
    category: "Bonsai & Botanical Arts",
    readTime: "3 min read",
    keywords: ["Japanese cedar bonsai", "Japanese warrior cedar bonsai", "sugi bonsai", "Cryptomeria japonica", "bonsai care", "bonsai styling"],
    city: null,
    relatedActivitySlugs: ["bonsai"],
    relatedPostSlugs: [],
  },
  {
    slug: "what-is-colonoware-american-pottery-history",
    title: "Colonoware and the American Pottery Story We Inherit",
    seoTitle: "Colonoware and the American Pottery Story We Inherit",
    description:
      "A broken pot. An unknown maker. A name scratched into clay. Discover how colonoware changes the way we see—and make—American pottery today.",
    authorSlug: FOUNDER_AUTHOR_SLUG,
    author: "Yahya Moosavi",
    publishedAt: "2026-10-31",
    updatedAt: "2026-10-31",
    date: "2026-10-31",
    category: "Pottery History",
    readTime: "4 min read",
    image: "/images/blog/colonoware/cooper-river-colonoware.jpg",
    imageAlt: "Reconstructed eighteenth-century colonoware pot with incised lines and a missing section, from Cooper River, South Carolina.",
    keywords: ["colonoware", "what is colonoware", "American pottery history", "African American pottery", "Indigenous pottery", "David Drake"],
    city: null,
    relatedActivitySlugs: ["handbuilding", "beginner-wheel"],
    relatedPostSlugs: ["pottery-101-beginners-guide"],
  },
  ...localDiscoveryBlogPosts,
  ...localFeaturePosts,
  ...workshopGuidePosts,
  {
    slug: "pottery-101-beginners-guide",
    title: "Pottery 101: A Beginner's Guide to Getting Started with Ceramics",
    description:
      "Everything you need to know to start your pottery journey - from choosing clay to mastering the wheel. Perfect for complete beginners!",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2025-01-15",
    updatedAt: "2025-01-15",
    date: "2025-01-15",
    category: "Pottery Basics",
    readTime: "8 min read",
    // image: TODO — add /images/blog/pottery-101.jpg when available.
    keywords: [
      "pottery for beginners",
      "how to start pottery",
      "pottery wheel basics",
      "pottery classes chicago",
      "pottery classes eugene",
      "ceramic pottery tutorial",
      "beginner pottery tips",
      "pottery throwing techniques",
    ],
    city: null,
    relatedActivitySlugs: ["beginner-wheel", "date-night-wheel", "handbuilding"],
    relatedPostSlugs: ["chicago-date-night-ideas", "eugene-date-night-ideas"],
  },
  {
    slug: "chicago-date-night-ideas",
    title: "10 Unique Date Night Ideas in Chicago (Beyond Dinner & Movies)",
    description:
      "Discover the best creative date night experiences in Chicago, from pottery classes to glass fusion workshops. Make memories that last!",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2025-01-10",
    updatedAt: "2025-01-10",
    date: "2025-01-10",
    category: "Date Night Ideas",
    readTime: "6 min read",
    // image: TODO — /images/blog/date-night-chicago.jpg
    keywords: [
      "date night chicago",
      "unique date ideas chicago",
      "couples activities chicago",
      "romantic things to do chicago",
      "pottery date night",
      "chicago date night workshops",
      "pilsen date night",
      "creative date ideas chicago",
    ],
    city: "chicago",
    relatedActivitySlugs: [
      "date-night-wheel",
      "beginner-wheel",
      "turkish-lamp",
      "glass-fusion",
      "bonsai",
    ],
    relatedPostSlugs: [
      "pilsen-student-guide",
      "pottery-101-beginners-guide",
    ],
  },
  {
    slug: "eugene-date-night-ideas",
    title: "10 Romantic Date Night Ideas in Eugene, Oregon (Creative & Unique)",
    seoTitle: "10 Creative Date Night Ideas in Eugene, Oregon",
    description:
      "Discover ten authentic Eugene, Oregon date ideas with correct Cross Street studio details, local museums, and current Eugene-only workshop routes.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2025-01-08",
    updatedAt: "2026-10-23",
    date: "2025-01-08",
    category: "Date Night Ideas",
    readTime: "6 min read",
    // image: TODO — /images/blog/date-night-eugene.jpg
    keywords: [
      "date night eugene oregon",
      "unique date ideas eugene",
      "couples activities eugene",
      "romantic things to do eugene",
      "pottery date night eugene",
      "eugene oregon date night",
      "downtown eugene date ideas",
      "creative date ideas eugene",
      "whiteaker date night",
    ],
    city: "eugene",
    relatedActivitySlugs: [
      "date-night-wheel", "beginner-wheel", "cup-creations", "date-night-terrarium", "vip-date-night-bonsai", "date-night-watercolor",
    ],
    relatedPostSlugs: [
      "eugene-bachelorette-party-ideas-8-to-20",
      "rainy-day-things-to-do-eugene-oregon",
      "university-of-oregon-visiting-student-eugene-weekend",
    ],
  },
  {
    slug: "pilsen-student-guide",
    title:
      "Student Guide to Chicago's Pilsen Neighborhood: What to Do Before & After Class",
    description:
      "Discover the best coffee shops, murals, restaurants, and nightlife in Pilsen. Your complete guide to exploring Chicago's most vibrant artistic neighborhood.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2025-01-02",
    updatedAt: "2025-01-02",
    date: "2025-01-02",
    category: "Neighborhood Guides",
    readTime: "12 min read",
    // image: TODO — /images/blog/pilsen-guide.jpg
    keywords: [
      "pilsen chicago guide",
      "things to do in pilsen",
      "pilsen coffee shops",
      "pilsen murals",
      "pilsen restaurants",
      "pilsen neighborhood chicago",
      "18th street chicago",
      "pilsen student guide",
      "chicago art district",
      "pilsen nightlife",
      "national museum of mexican art",
      "pilsen street art",
    ],
    city: "chicago",
    relatedActivitySlugs: [
      "date-night-wheel",
      "beginner-wheel",
      "handbuilding",
    ],
    relatedPostSlugs: [
      "chicago-date-night-ideas",
      "pottery-101-beginners-guide",
    ],
  },
  {
    slug: "art-classes-near-me",
    title:
      "Art Classes Near Me: Find the Right Class for Adults, Kids, and Date Nights",
    description:
      "Find art classes near you—pottery, mosaics, bonsai, and more. Choose your city, pick a time, and book in minutes. Beginner-friendly.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-01-20",
    updatedAt: "2026-01-20",
    date: "2026-01-20",
    category: "Local Guides",
    readTime: "10 min read",
    // image: TODO — /images/blog/art-classes.jpg
    keywords: [
      "art classes near me",
      "art classes near me for adults",
      "art classes near me for kids",
      "art classes for kids near me",
      "local art classes for adults near me",
      "summer art classes near me",
      "drawing classes for kids near me",
      "painting classes near me",
      "drawing classes near me",
      "art classes for adults near me",
    ],
    city: null,
    relatedActivitySlugs: [
      "beginner-wheel",
      "handbuilding",
      "mosaic",
      "turkish-lamp",
      "bonsai",
    ],
    relatedPostSlugs: ["pottery-101-beginners-guide"],
  },
  {
    slug: "pottery-classes-chicago-guide",
    title:
      "Pottery Classes in Chicago: A Beginner's Guide to Trying the Wheel in Pilsen",
    description:
      "A calm, practical guide to starting pottery in Chicago. What wheel throwing actually feels like, how to choose a class, what to wear, and what to expect at your first session in Pilsen.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-09-03",
    updatedAt: "2026-09-03",
    date: "2026-09-03",
    category: "Local Guides",
    readTime: "9 min read",
    // image: TODO — /images/blog/pottery-chicago-guide.jpg
    keywords: [
      "pottery classes chicago",
      "pottery class chicago",
      "pottery chicago",
      "wheel throwing chicago",
      "beginner pottery chicago",
      "pottery class pilsen",
      "pottery studio pilsen",
      "date night pottery chicago",
      "learn pottery chicago",
      "chicago pottery for beginners",
    ],
    city: "chicago",
    relatedActivitySlugs: [
      "beginner-wheel",
      "date-night-wheel",
      "handbuilding",
      "private-parties",
    ],
    relatedPostSlugs: [
      "chicago-pottery-classes-beginners-guide",
      "pottery-101-beginners-guide",
      "chicago-date-night-ideas",
      "pilsen-student-guide",
    ],
  },
  {
    slug: "chicago-pottery-classes-beginners-guide",
    title:
      "Pottery Classes in Chicago: A First Timer's Guide to Choosing the Right Class",
    seoTitle: "Pottery Classes in Chicago: A Beginner's Guide",
    description:
      "Compare wheel throwing, handbuilding, and date night pottery classes in Chicago. Learn what to expect, what to wear, and how to choose.",
    authorSlug: DEFAULT_AUTHOR_SLUG,
    author: "Robert Potterhead",
    publishedAt: "2026-09-03",
    updatedAt: "2026-09-03",
    date: "2026-09-03",
    category: "Chicago Guides",
    readTime: "8 min read",
    // image: TODO — /images/blog/chicago-pottery-classes-beginners-guide.jpg
    // imageAlt (when image is set): "Hands shaping clay on a pottery wheel during a beginner pottery class in Chicago."
    keywords: [
      "pottery classes chicago",
      "beginner pottery classes chicago",
      "wheel throwing classes chicago",
      "date night pottery chicago",
      "handbuilding pottery chicago",
      "first time pottery chicago",
      "pottery for beginners chicago",
      "pottery class pilsen",
      "how to choose a pottery class",
      "chicago pottery studio",
    ],
    city: "chicago",
    relatedActivitySlugs: [
      "beginner-wheel",
      "date-night-wheel",
      "handbuilding",
      "private-parties",
    ],
    relatedPostSlugs: [
      "pottery-classes-chicago-guide",
      "pottery-101-beginners-guide",
      "chicago-date-night-ideas",
      "pilsen-student-guide",
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getAllBlogPosts(): BlogPost[] {
  return [...blogPosts].sort(
    (a, b) =>
      new Date(getPostPublishedAt(b)).getTime() -
      new Date(getPostPublishedAt(a)).getTime()
  );
}

export function getBlogPostsByAuthor(authorSlug: string): BlogPost[] {
  return getAllBlogPosts().filter((p) => p.authorSlug === authorSlug);
}

export function getRelatedPosts(post: BlogPost): BlogPost[] {
  return post.relatedPostSlugs
    .map((s) => getBlogPostBySlug(s))
    .filter((p): p is BlogPost => Boolean(p));
}

/** Convenience: returns the author record for a post (or undefined). */
export function getPostAuthor(post: BlogPost) {
  return getAuthorBySlug(post.authorSlug);
}
