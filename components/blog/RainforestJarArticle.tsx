import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAuthorBySlug } from "@/lib/authors";
import { type BlogPost, getPostImage, getPostImageAlt } from "@/lib/blogPosts";
import { terrariumBooking, terrariumPath } from "@/lib/terrariumSessions";
import { kits, photoPath, priceLabel } from "@/app/online-terrarium-workshop/kits";
import s from "./RainforestJarArticle.module.css";

const kit = kits.find(item => item.name === "Rainforest in a Jar");

export default function RainforestJarArticle({ post }: { post: BlogPost }) {
  const author = getAuthorBySlug(post.authorSlug);
  const date = new Date(post.publishedAt).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  });

  return (
    <main id="main-content" tabIndex={-1} className={s.page}>
      <nav className={s.nav} aria-label="Blog navigation">
        <Link href="/blog"><ArrowLeft size={16} aria-hidden="true" /> Color Cocktail Factory Blog</Link>
        <Link href="/blog?activity=terrarium">Terrarium guides</Link>
      </nav>

      <article>
        <header className={s.hero}>
          <div>
            <p className={s.label}>{post.category} <span aria-hidden="true">✦</span> {post.readTime}</p>
            <h1>{post.title}</h1>
            <p className={s.lead}>A single plant can look like a whole forest. The trick is to get down to the height of the moss.</p>
            <p className={s.byline}>
              {author && <>By <Link href={"/author/" + author.slug}>{author.name}</Link> · </>}
              <time dateTime={post.publishedAt}>{date}</time>
            </p>
          </div>
          <div className={s.print}>
            <Image src={getPostImage(post)} alt={getPostImageAlt(post)} width={1200} height={1214} priority unoptimized />
          </div>
        </header>

        <div className={s.story}>
          <p>Try this before you put anything in the jar. Set a little potted plant on the table and lay three white pebbles beside it. Look down at them. Now pull up a chair, bring your eyes level with the tabletop and move the smallest pebble just out of sight behind the pot.</p>
          <p>Did you see the path turn the corner?</p>
          <p>That’s the view we’re going to build inside a closed terrarium. One tropical plant gives us a canopy, a patch of moss becomes a hillside, and a few stones invite you to imagine where the trail goes next.</p>

          <section className={s.materials} aria-labelledby="materials">
            <h2 id="materials">What you’ll need</h2>
            <ul>
              <li>A clean, clear glass jar with a lid or cork</li>
              <li>One small, humidity-loving plant, such as a dwarf nerve plant <i>(Fittonia)</i> or a miniature fern</li>
              <li>Live terrarium moss and fresh indoor potting mix</li>
              <li>A handful of washed pebbles in a few sizes</li>
              <li>A bowl, a teaspoon, a chopstick, a little water, a clean cloth and a piece of tape</li>
            </ul>
            <p>For a first try, a wide-mouth kitchen jar makes planting easier. If you love the look of a narrow bottle, check that the root ball fits through the neck. Long tweezers help, too.</p>
          </section>

          <h2>Plant your miniature rainforest</h2>
          <ol className={s.steps}>
            <li>
              <h3>Choose the view</h3>
              <p>Wash the jar, rinse it well and dry the glass. Turn any seam or raised lettering toward the back. Put a little piece of tape on the outside to mark the front. You’ll be turning the jar quite a bit as you work.</p>
            </li>
            <li>
              <h3>Make one side higher</h3>
              <p>Save your three favorite stones for the trail. If you like the pale stripe at the bottom of the jar in the photo, add a thin layer of the remaining pebbles. Water has no way out of a closed jar, even with stones at the bottom.</p>
              <p>If your kit includes activated charcoal, sprinkle a thin layer over the stones. In a bowl, dampen the potting mix until a handful holds together loosely without dripping. Spoon in enough to cover the roots. Push a little extra toward the back and off to one side to form a gentle slope.</p>
            </li>
            <li>
              <h3>Give the canopy room to grow</h3>
              <p>Make a pocket in the slope with the back of your spoon. Ease the plant out of its pot and lower it in, keeping the base of the stem at the same soil level as before. Gently tuck the mix around the roots with the blunt end of a chopstick.</p>
              <p>Check the view from the tape mark. Can you see a little daylight between the leaves and the glass? If a leaf is pressed against the wall, shift the root ball inward while the soil is still loose.</p>
            </li>
            <li>
              <h3>Let the path disappear</h3>
              <p>Tear the moss into two uneven patches. Press the larger one onto the slope and tuck the smaller one near the front, leaving space around the stem. Nestle the biggest pebble in the opening between them.</p>
              <p>Place the next stone a little farther uphill. Let the smallest one peek out from behind the moss. Now sit back down and look through the side. A quarter inch can make quite a difference here.</p>
            </li>
            <li>
              <h3>Close the jar</h3>
              <p>Wipe stray soil off the glass and peel off the tape. If the mix is still damp, skip the watering can. Let wet leaves dry before putting on the lid. Find a spot with bright, indirect light. Direct sun can heat the glass quickly and damage the leaves.</p>
            </li>
          </ol>

          <h2>Should the glass fog up?</h2>
          <p>A little mist is part of the pleasure of a closed terrarium. Water evaporates from the soil, and leaves release water vapor. When that vapor meets cooler glass, tiny drops form and trickle back down. That little water cycle is why a closed jar can go weeks between drinks.</p>
          <p>For the first week, look in on the jar in the morning and again later in the day. Here’s how to read what you see.</p>
          <dl className={s.care}>
            <div>
              <dt>A light mist that clears</dt>
              <dd>Leave the lid in place. If the soil is damp and the plant looks happy, you can put the water away.</dd>
            </div>
            <div>
              <dt>Heavy drops all day</dt>
              <dd>Lift the lid for an hour and wipe the inside of the glass. Soak up any standing water with a paper towel. Close the jar and check again tomorrow.</dd>
            </div>
            <div>
              <dt>Clear glass and dry soil</dt>
              <dd>Feel the mix first. If it’s drying out, trickle a little water down the inside wall near the roots. Give it a day before adding more. Clear glass alone can fool you.</dd>
            </div>
          </dl>
          <p>As the plant grows, snip back leaves that crowd the glass and pick out any fallen ones. Take a photo from the front today. In a month, look for the place where the moss has started to swallow the path.</p>
          <p className={s.sources}>For more on choosing plants and managing moisture, see the <a href="https://www.rhs.org.uk/plants/types/houseplants/bottle-gardens-and-terrariums">Royal Horticultural Society’s guide to bottle gardens</a> and <a href="https://extension.psu.edu/creating-a-closed-terrarium">Penn State Extension’s closed terrarium guide</a>.</p>
        </div>

        {kit && (
          <aside className={s.workshop} aria-labelledby="rainforest-workshop">
            <Image src={photoPath + kit.photos[1][0]} alt={kit.photos[1][1]} width={1200} height={1644} unoptimized />
            <div>
              <p className={s.label}>Live online workshop</p>
              <h2 id="rainforest-workshop">Build a Rainforest in a Jar with us</h2>
              <p>We’ll spend 90 minutes planting together. Hold your jar up to the camera and we can help you find just the right spot for that last pebble.</p>
              <p><strong>{priceLabel(kit.price)} per person</strong> includes the class, a kit with a 10-inch cork-topped jar, a tropical plant, live moss and planting supplies, plus standard shipping to one address in the contiguous U.S.</p>
              <p>We meet on select Sundays from 3 to 4:30 p.m. Central. Book at least 14 days ahead, enter your shipping address and unpack the plants when they arrive. We’ll email your joining link separately.</p>
              <div className={s.links}>
                <a href={terrariumBooking(kit.appointment)} target="_blank" rel="noopener noreferrer"
                  data-city="online" data-class-name={kit.name}
                  aria-label="Book Rainforest in a Jar in Acuity (opens in a new tab)">
                  Book Rainforest in a Jar <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <Link href={terrariumPath + "#dates"}>See all class dates</Link>
              </div>
            </div>
          </aside>
        )}
        <footer className={s.related}>
          <h2>More from the studio</h2>
          <Link href="/blog/open-vs-closed-terrarium">Which plants belong in an open or closed terrarium?</Link>
          <Link href="/blog/terrarium-light-water-care">How much light and water does a terrarium need?</Link>
        </footer>
      </article>
    </main>
  );
}
