import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAuthorBySlug } from "@/lib/authors";
import { type BlogPost, getPostImage, getPostImageAlt } from "@/lib/blogPosts";
import { terrariumBooking, terrariumPath } from "@/lib/terrariumSessions";
import { kits, photoPath, priceLabel } from "@/app/online-terrarium-workshop/kits";
import s from "./RainforestJarArticle.module.css";
import styles from "./MossFallsArticle.module.css";

const kit = kits.find(item => item.name === "Moss Falls");
const diagram = photoPath + "moss-falls-teaspoon-path.svg";

export default function MossFallsArticle({ post }: { post: BlogPost }) {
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
            <p className={s.lead}>Can you create a waterfall with living moss? Cover the two white stones in the photo with your thumb. Look at the moss for a moment. Now lift your thumb.</p>
            <p className={s.byline}>
              {author && <>By <Link href={"/author/" + author.slug}>{author.name}</Link> · </>}
              <time dateTime={post.publishedAt}>{date}</time>
            </p>
          </div>
          <div className={s.print}>
            <Image src={getPostImage(post)} alt={getPostImageAlt(post)} width={1200} height={1462} priority unoptimized />
          </div>
        </header>

        <div className={s.story}>
          <p className={styles.question}>Did the moss just get taller?</p>
          <p>Those two pebbles give the green a place to land. Once you see them as boulders at the foot of a cliff, the pale tufts above them look like spray.</p>
          <p>That’s how we make <strong>Moss Falls</strong>. The moss is alive. The waterfall is an illusion. There’s no pump, tubing or running stream, though every so often a drop of condensation rolls down the glass and plays along.</p>

          <section className={s.materials} aria-labelledby="materials">
            <h2 id="materials">What you’ll need</h2>
            <ul>
              <li>A clean, clear glass bottle or tall jar with a cork or lid</li>
              <li>Living moss suited to a humid terrarium, ideally a dense patch and a feathery one</li>
              <li>Terrarium soil, fine gravel and a few pebbles that fit through the opening</li>
              <li>A spoon, a pair of long tweezers (or a chopstick), a little water and a clean cloth</li>
            </ul>
            <p>Look for the word <em>live</em> when you shop for moss. Preserved craft moss can look just as green, but it won’t grow in your bottle.</p>
          </section>

          <h2>Follow the teaspoon</h2>
          <p>Imagine tipping a teaspoon of water over the top of your cliff. Where would it catch on a ledge? Where would it split around a rock? Trace the path with your finger on the outside of the glass.</p>
          <figure className={styles.diagram}>
            <a href={diagram} aria-label="Enlarge the illustrated guide to placing the moss and stones">
              <Image src={diagram} width={1200} height={1160} unoptimized
                alt="A dotted blue line winds through short, dark moss, bends around a round cushion on the left and forks through pale, feathery moss toward two white stones." />
            </a>
            <figcaption>The blue line traces an imaginary stream. Follow it to see where the moss bends and spreads. Tap the drawing to enlarge it.</figcaption>
          </figure>
          <p>Plan the falls from the top down. Build them from the pebbles up.</p>
          <ol className={s.steps}>
            <li>
              <h3>Give the waterfall a landing</h3>
              <p>Save two pebbles you like. Scatter a thin layer of gravel across the bottom of the bottle. If you’re using activated charcoal, sprinkle a little over the gravel.</p>
              <p>Moisten the soil just enough that a pinch holds together without dripping. Spoon a shallow layer into the bottle, then nestle the two pebbles near the front. Sink one a little deeper than the other.</p>
            </li>
            <li>
              <h3>Shape a cliff that stays put</h3>
              <p>Spoon more soil behind the stones, pressing each spoonful gently against the last. Aim for a bank that rises toward the back of the bottle. If the soil slides forward when you pull the spoon away, make the slope gentler or tuck a small rock against its base.</p>
            </li>
            <li>
              <h3>Make the water turn</h3>
              <p>Set aside your palest, fluffiest piece for the splash. Use tweezers to lower small patches of dense moss onto the bank, green side out. Work upward, pressing the underside of each piece against the damp soil.</p>
              <p>Halfway up, tuck a rounded tuft a little to one side. Try tracing your waterfall again. See how your finger swings around that bump? A straight strip of moss the same width all the way down has a habit of turning into a green necktie.</p>
            </li>
            <li>
              <h3>Add the splash</h3>
              <p>Ease the feathery piece into the gap just behind the stones. Let a few tips curl over the edge of one pebble. Leave the other in plain sight.</p>
              <p>Wipe any soil off the glass and lower your eyes to the level of the stones. You’ve spent most of the build looking down through the mouth of a bottle. Now you’re standing at the bottom of a waterfall.</p>
            </li>
          </ol>
          {kit && (
            <p className={styles.invite}>Want a second pair of eyes on that last tuft? <a href={terrariumBooking(kit.appointment)} data-city="online" data-class-name={kit.name}>Build Moss Falls with us in a live online class.</a> We’ll ship the kit to you.</p>
          )}

          <h2>How does the moss hold on?</h2>
          <p>At first, the slope does the work. That’s why it’s worth fixing a sliding bank before you plant it. Keep the bottle upright while the moss settles in.</p>
          <p>Moss has no true roots. Tiny threads called <a href="https://www.kew.org/read-and-watch/moss">rhizoids help anchor it</a> to bark, rock or soil. Moss can also <a href="https://www.uvm.edu/extension/news/embracing-moss">take in water through its leaves</a>. To see just how fast some species respond to a rain shower, watch the leaves uncurl in <a href="https://www.kqed.org/science/73151/these-resurrection-plants-spring-back-to-life-in-seconds">this close-up film from KQED’s <i>Deep Look</i></a>.</p>

          <h2>When should you water a moss terrarium?</h2>
          <p>If the moss and soil are already damp, you can put the cork in and skip the first watering. Set the bottle in bright, indirect light. Direct sun can quickly overheat a closed terrarium.</p>
          <p>Water evaporates, beads up on the cooler glass and trickles back into the soil. Here’s how to read the weather inside your bottle.</p>
          <dl className={s.care}>
            <div>
              <dt>A mist that comes and goes</dt>
              <dd>Leave the cork in. A little morning fog that clears later in the day is normal.</dd>
            </div>
            <div>
              <dt>Heavy drops all day</dt>
              <dd>Take the cork out until some of the moisture clears. Replace it and check the glass again the next day.</dd>
            </div>
            <div>
              <dt>Clear glass for days</dt>
              <dd>Check the moss and the soil underneath it. If they still feel damp, leave them be. If they’re drying out, mist lightly and give the moisture time to spread before adding more.</dd>
            </div>
          </dl>
          <p>Many closed terrariums can go <a href="https://yardandgarden.extension.iastate.edu/how-to/how-create-and-care-terrarium">three to six months between waterings</a>, according to Iowa State University Extension. Yours may need a drink sooner. Set a reminder to look in on it every few weeks.</p>
          <p>While you’re there, try the thumb trick again. Can you still see both stones?</p>
        </div>

        {kit && (
          <aside className={s.workshop + " " + styles.booking} aria-labelledby="moss-workshop">
            <div>
              <p className={s.label}>Live online workshop</p>
              <h2 id="moss-workshop">Build Moss&nbsp;Falls with us</h2>
              <p>We were teaching terrarium workshops in Chicago back in 2018. Now you can join us from your kitchen table. Hold your bottle up to the camera and we’ll help you shape the cliff and find the best spot for the splash.</p>
            </div>
            <div>
              <p><strong>{priceLabel(kit.price)} per person</strong> includes the 90-minute class, one Moss Falls kit and standard shipping within the contiguous U.S.</p>
              <p>We meet on select Sundays from 3 to 4:30 p.m. Central. Book at least 14 days ahead and enter your delivery address at checkout. We’ll email your joining link separately.</p>
              <p>Building with a friend? You can <Link href={terrariumPath + "#kits"}>choose different kits</Link> and join the same class. Book separately for different kits or shipping addresses.</p>
              <div className={s.links}>
                <a href={terrariumBooking(kit.appointment)} target="_blank" rel="noopener noreferrer"
                  data-city="online" data-class-name={kit.name}
                  aria-label="Book Moss Falls in Acuity (opens in a new tab)">
                  Book Moss Falls <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <Link href={terrariumPath + "#dates"}>See class dates</Link>
              </div>
            </div>
          </aside>
        )}
        <footer className={s.related}>
          <h2>More from the studio</h2>
          <Link href="/blog/terrarium-light-water-care">How much light and water does a terrarium need?</Link>
          <Link href="/blog/open-vs-closed-terrarium">Which plants belong in an open or closed terrarium?</Link>
          <Link href="/blog/how-to-build-a-miniature-rainforest-in-a-glass-jar">How to build a miniature rainforest in a glass jar</Link>
          <Link href="/blog/wardian-case-terrarium-history">How a moth in a bottle led to the modern terrarium</Link>
        </footer>
      </article>
    </main>
  );
}
