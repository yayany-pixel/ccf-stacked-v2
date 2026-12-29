import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAuthorBySlug } from "@/lib/authors";
import { type BlogPost, getPostImage, getPostImageAlt } from "@/lib/blogPosts";
import { terrariumBooking, terrariumPath } from "@/lib/terrariumSessions";
import { kits, photoPath, priceLabel } from "@/app/online-terrarium-workshop/kits";
import s from "./RainforestJarArticle.module.css";

const diagram = photoPath + "rainforest-jar-disappearing-path.svg";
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
            <p className={s.lead}>You can fit a surprisingly long walk inside a glass jar. The secret is where you put the third pebble.</p>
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
          <p>The white stones in the photo sit in a little cluster beside the moss. For this project, pick out three of them. We’re going to make a trail.</p>
          <p>Think about the last time you walked through the woods. When the path curved behind a tree, you knew it kept going, even though you couldn’t see the next few steps.</p>
          <p>You can give a glass jar that same sense of distance. One small tropical plant makes the canopy. A tuft of living moss makes the hill. And the stone that does the most work is the one you’ll barely see.</p>

          <section className={s.materials} aria-labelledby="materials">
            <h2 id="materials">What you’ll need</h2>
            <ul>
              <li>A clear glass jar with a lid or cork</li>
              <li>One small plant that likes humidity, such as a dwarf nerve plant <i>(Fittonia)</i> or a miniature fern</li>
              <li>Live terrarium moss and fresh indoor potting mix</li>
              <li>Three washed pebbles in the same color, one large, one medium and one small</li>
              <li>A bowl, a teaspoon, a chopstick, water and a clean cloth</li>
            </ul>
            <p>A wide-mouth jar gives your hands room to work. If you’re using a narrow bottle like ours, check that the plant’s root ball will fit through the opening. Long tweezers come in handy for placing the stones.</p>
          </section>

          <h2>How to plant a closed terrarium</h2>
          <ol className={s.steps}>
            <li>
              <h3>Find the front of the jar</h3>
              <p>Wash, rinse and dry the jar. Set it where you plan to keep it, then look at it from your usual spot in the room. If it’s going on your desk, sit down. Turn any seams or lettering away from you. This is the view you’ll be planting for.</p>
            </li>
            <li>
              <h3>Build a gentle slope</h3>
              <p>Set your three trail stones aside. If you have extra pebbles, you can use them to make the pale band at the bottom of the jar in the photo. Add a thin layer of activated charcoal if it came with your kit.</p>
              <p>In the bowl, stir a little water into the potting mix. Squeeze a handful. It should hold its shape loosely and fall apart when you poke it. If water drips out, mix in a little more dry soil.</p>
              <p>Spoon in enough mix to accommodate the roots. Build up the back right side, keeping the front left low. Look through the glass to check the slope.</p>
            </li>
            <li>
              <h3>Plant the canopy</h3>
              <p>Use the spoon to make a pocket high on the slope. Slip the plant out of its pot and settle it into the pocket at the same depth it grew in the pot. Tuck soil around the roots with the blunt end of your chopstick.</p>
              <p>Leave a little space between the leaves and the glass. If a leaf is already pressed against the wall, move the plant closer to the center while the soil is loose.</p>
            </li>
            <li id="disappearing-path">
              <h3>Let the path disappear</h3>
              <p>Divide the moss into two uneven pieces. Press the bigger piece onto the hill just in front of the plant, leaving the stem clear. Put the smaller patch near the front left edge of the jar.</p>
              <p>Set the <strong>largest pebble</strong> beside the little patch. Place the <strong>middle pebble</strong> a short step uphill and to the right. Slip the <strong>smallest pebble</strong> behind the edge of the bigger mound.</p>
              <figure className={s.pathFigure}>
                <a href={diagram} aria-label="Enlarge the illustrated guide to the three-pebble path">
                  <Image src={diagram} width={1200} height={1060} unoptimized
                    alt="At moss height, three white pebbles get smaller as they climb from the front left toward a mossy hill on the right. The hill hides part of the last pebble." />
                </a>
                <figcaption>Look through the side at moss height. A sliver of white tells you where the trail turns. Tap the drawing to enlarge it.</figcaption>
              </figure>
              <p>Here’s the fun part. Look straight down through the opening, then lower your eyes to the moss. You should be able to see all three stones from above and just two and a bit from the side.</p>
              <p>If the stones look like a pile, pull the first one toward you until a thread of soil shows between it and the next. If they look like a dotted line, nudge the middle one sideways with your chopstick.</p>
            </li>
            <li>
              <h3>Put the lid on</h3>
              <p>Wipe the inside of the glass with the cloth. If the soil is still damp, you’ve already watered your garden. Let any wet leaves dry before closing the jar, then find a bright spot out of direct sun. Even a short spell in a sunny window can overheat a closed terrarium.</p>
            </li>
          </ol>

          <h2>What the glass tells you</h2>
          <p>Over the first week, check the jar in the morning and again in the afternoon. Moisture from the soil and leaves collects on the cooler glass and trickles back down. Once that cycle settles in, weeks can pass between waterings.</p>
          <dl className={s.care}>
            <div>
              <dt>Morning mist that clears</dt>
              <dd>If the soil is damp and the leaves look healthy, leave the jar closed.</dd>
            </div>
            <div>
              <dt>Heavy drops all day</dt>
              <dd>Take the lid off for an hour and wipe the glass. Blot up any pooled water. Put the lid back on and check again tomorrow.</dd>
            </div>
            <div>
              <dt>Glass that stays clear</dt>
              <dd>Check the soil before you water. If it feels dry, trickle a little water down the glass near the roots. Give it a day to spread before you decide whether to add more.</dd>
            </div>
          </dl>
          <p>Pick out fallen leaves and trim any growth that crowds the glass. Take a photo of the trail today, then look at it again in a month. If the moss has swallowed the last pebble, a little trail maintenance is in order.</p>
          <p className={s.sources}>For more on plant selection and watering, see the <a href="https://www.rhs.org.uk/plants/types/houseplants/bottle-gardens-and-terrariums">Royal Horticultural Society’s guide to bottle gardens</a> and <a href="https://extension.psu.edu/creating-a-closed-terrarium">Penn State Extension’s guide to closed terrariums</a>.</p>
        </div>

        {kit && (
          <aside className={s.workshop} aria-labelledby="rainforest-workshop">
            <Image src={photoPath + kit.photos[1][0]} alt={kit.photos[1][1]} width={1200} height={1644} unoptimized />
            <div>
              <p className={s.label}>Live online workshop</p>
              <h2 id="rainforest-workshop">Build a Rainforest in a Jar with us</h2>
              <p>Join us online for 90 minutes of planting and arranging. We’ll build the slope together, then you can hold your jar up to the camera for a second opinion on where the path should turn.</p>
              <p><strong>{priceLabel(kit.price)} per person</strong> covers the class and standard shipping to one address in the contiguous U.S. Your kit includes a 10-inch glass jar with a round cork, a tropical plant, live moss and planting supplies.</p>
              <p>Classes meet on select Sundays from 3 to 4:30 p.m. Central. Book at least 14 days ahead and enter your delivery address at checkout. Unpack the plants when they arrive. We’ll email your joining link separately.</p>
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
          <Link href="/blog/moss-waterfall-terrarium">How to make a living moss waterfall without a pump</Link>
          <Link href="/blog/wardian-case-terrarium-history">How a moth in a bottle led to the modern terrarium</Link>
          <Link href="/blog/open-vs-closed-terrarium">Which plants belong in an open or closed terrarium?</Link>
          <Link href="/blog/terrarium-light-water-care">How much light and water does a terrarium need?</Link>
        </footer>
      </article>
    </main>
  );
}
