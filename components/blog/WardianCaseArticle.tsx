import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getAuthorBySlug } from "@/lib/authors";
import { type BlogPost, getPostImage, getPostImageAlt } from "@/lib/blogPosts";
import { terrariumBooking, terrariumPath } from "@/lib/terrariumSessions";
import { kits, photoPath, priceLabel } from "@/app/online-terrarium-workshop/kits";
import s from "./RainforestJarArticle.module.css";
import styles from "./WardianCaseArticle.module.css";

const book = "https://upload.wikimedia.org/wikipedia/commons/4/48/On_the_growth_of_plants_in_closely_glazed_cases_%28IA_ongrowthplantsc00ward%29.pdf";
const plate = "/images/blog/ward-tintern-abbey-1852.jpg";
const kit = kits.find(item => item.name === "The Glasshouse");

export default function WardianCaseArticle({ post }: { post: BlogPost }) {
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
            <p className={s.label}>The Wardian case <span aria-hidden="true">✦</span> {post.readTime}</p>
            <h1>{post.title}</h1>
            <p className={s.lead}>Nathaniel Bagshaw Ward spent years trying to grow ferns behind his London house. The fern that finally obliged him came up in a bottle meant for a moth.</p>
            <p className={s.byline}>
              {author && <>By <Link href={"/author/" + author.slug}>{author.name}</Link> · </>}
              <time dateTime={post.publishedAt}>{date}</time>
            </p>
          </div>
          <div className={s.print}>
            <Image src={getPostImage(post)} alt={getPostImageAlt(post)} width={1200} height={800} priority unoptimized />
          </div>
        </header>

        <div className={s.story}>
          <p>All Ward wanted was <a href={book + "#page=53"}>“an old wall covered with ferns and mosses.”</a></p>
          <p>He went to considerable trouble to get one. A doctor with a passion for botany, Ward hauled rocks into his yard, tucked ferns from the woods into the crevices and ran a pipe along the top. Water trickled down the stones. Soot from the surrounding factories settled on the leaves. His garden died.</p>
          <p>In the summer of 1829, eight years before Queen Victoria took the throne, Ward put a sphinx moth chrysalis in a wide-mouthed bottle of damp earth. He fitted a tin lid over the mouth and waited for the moth to emerge.</p>
          <p>Up came a blade of grass and a fern.</p>
          <p>Ward knew that fern. It was <a href="https://blogs.slv.vic.gov.au/news/book-extract-the-wardian-case-by-luke-keogh/">one of the very species he’d tried to grow on the wall</a>.</p>

          <figure className={styles.cycle}>
            <Image src="/images/blog/wardian-bottle.svg" width={760} height={552} unoptimized
              alt="Water evaporates from damp soil, beads on the glass and trickles back to the fern and grass in Ward’s covered bottle." />
            <figcaption>Ward had rigged a pipe to keep his garden damp. Inside the bottle, a few inches of glass did the job.</figcaption>
          </figure>

          <p>Ward set the bottle outside his study window. The glass let in light, the lid kept out soot, and the water kept finding its way back to the roots. For nearly four years he never watered the plants. The grass even flowered.</p>
          <p>What finally killed them was rain. While Ward was away, the lid rusted through and the soil got too wet.</p>

          <h2>A greenhouse that could go to sea</h2>
          <p>Imagine trying to keep a fern alive on a sailing ship. Leave it on deck and it gets a faceful of salt spray. Carry it below and it spends months in the dark. Even if you find a good spot, how much of the crew’s drinking water can you spare for a fern?</p>
          <p>Ward built a wooden box with glass panes and a pitched roof. The <strong>Wardian case</strong>, the Victorian ancestor of today’s terrarium, could sit out on deck and carry its own supply of moisture.</p>
          <p>In 1833, two cases sailed from London to Sydney. <a href="https://arboretum.harvard.edu/arnoldia-stories/case-of-the-anthropocene/">All but three of the plants survived</a>. The cases were replanted in Australia for the voyage home.</p>
          <p>Off Cape Horn, a foot of snow lay on the deck. At Rio de Janeiro the thermometer hit 100°F. When the ship reached London eight months into the voyage, Ward and his friend George Loddiges climbed aboard. Behind the glass, the delicate fronds of an Australian coral fern were in beautiful condition.</p>
          <p>Then, almost as an aside, <a href={book + "#page=91"}>Ward mentions the seedlings</a>. Several Australian shrubs had sprouted from seed during the crossing. It had happened again. He’d gone to check on one plant and found a garden he hadn’t planted.</p>
          <p>That ability to move living plants gave the British Empire a powerful tool. In 1848 the East India Company sent botanist Robert Fortune on a secret mission to China to learn how tea was grown and processed. He used Wardian cases to send <a href="https://www.kew.org/read-and-watch/the-history-of-tea-from-china-to-india">some 20,000 tea plants to British India</a>, dividing them among four ships so a single wreck couldn’t sink the whole enterprise.</p>

          <h2>A window inside a window</h2>
          <p>Meanwhile, Victorian Britain had fallen so hard for ferns that the craze got its own name, <i>pteridomania</i>. In drawing rooms, the plain shipping box acquired ornate woodwork and fancy feet. <a href="https://gardens.si.edu/collections/explore/object/hac_1980.011">One case in the Smithsonian’s collection</a> is a little church, right down to the scalloped trim and steeple.</p>
          <p>Ward was still thinking about that old wall.</p>
          <div className={styles.abbey}>
            <figure>
              <a href={plate} aria-label="Enlarge the 1852 engraving of Ward’s Tintern Abbey Case">
                <Image src={plate} width={1015} height={1550} unoptimized
                  alt="Open glass doors reveal a pointed Gothic window surrounded by arching ferns and trailing plants." />
              </a>
              <figcaption>The Tintern Abbey Case, frontispiece to <a href={book + "#page=6"}>Ward’s 1852 book</a>. Select the engraving to enlarge it.</figcaption>
            </figure>
            <div>
              <p>Outside his staircase window he built a glasshouse about eight feet square. He banked up the sides with rocks and planted some fifty kinds of ferns. Overhead, he installed a pipe so he could <a href={book + "#page=68"}>make it rain whenever he pleased</a>.</p>
              <p>I studied architecture in Tehran, so I’m going to ask you to look at all those ferns and pay attention to the one thing in the middle that doesn’t grow.</p>
              <p>See the pointed arch? Ward made a model of the west window of Tintern Abbey out of pumice and Bath stone.</p>
              <p>Put a tiny chair inside an empty cardboard box and the box becomes a room. Ward did it with a window. The moment you recognize the scale of a church, those ferns are as tall as trees.</p>
            </div>
          </div>

          <h2>From macramé to MoMA</h2>
          <p>The Royal Botanic Gardens, Kew, <a href="https://www.kew.org/read-and-watch/how-wardian-case-changed-botanical-world">received its last Wardian case in 1962</a>. It carried ornamental plants from Fiji. The case’s career at sea was winding down just as the terrarium was about to have another moment at home.</p>
          <p>If you grew up in the <a href="https://extension.okstate.edu/fact-sheets/terrariums">1970s</a>, you might remember a garden in a giant brandy snifter, or a glass globe swinging in a macramé hanger.</p>
          <p>For her 2004 New York exhibition <i>Forest</i>, artist <a href="https://www.artsy.net/article/artsy-editorial-terrariums-create-perfect-world-apartment">Paula Hayes</a> tucked moss, stones and tiny plants into a sphere of blown glass. She’d studied Wardian cases, but she wanted the glass to curve like the sky. Six years later, one of her living sculptures stretched <a href="https://www.moma.org/calendar/exhibitions/1109">fifteen feet along a wall at the Museum of Modern Art</a>.</p>
          <p>Ward had his Gothic window. Hayes had her sky. At the studio, we’re partial to a little hinged door.</p>

          <h2>What can you see from the doorway?</h2>
          <p>Here’s a small experiment to try halfway through planting a glasshouse. Before you firm the soil around the roots, close the door. Pull up a chair and look through it.</p>
          <p>From above, a broad leaf in the middle might have looked just right. From the doorway it can block the entire garden. Try moving the plant half an inch to the left. Leave a little clearing in the moss where you can see all the way to the back pane.</p>
          <p>Now open the door. Does it feel as if you could walk in?</p>
          <p>Take a picture from that spot. In a month, pull up the same chair and take another. Look at the empty space you were so careful to leave.</p>
          <p>That’s where I’d look for the first new leaf.</p>
        </div>

        {kit && (
          <aside className={s.workshop} aria-labelledby="glasshouse-workshop">
            <Image src={photoPath + "03-The-Glasshouse.jpg"} alt="A planted glass conservatory with tiny lights, a trowel and miniature garden tools." width={1200} height={1600} unoptimized />
            <div>
              <p className={s.label}>Live online workshop</p>
              <h2 id="glasshouse-workshop">Plant The Glasshouse with us</h2>
              <p>We’ll spend 90 minutes together arranging tropical plants and moss, finding the view through your door and winding tiny lights among the leaves. We’ll also show you how to tell when your garden needs water.</p>
              <p><strong>{priceLabel(kit.price)} per person</strong> includes the class, your Glasshouse kit and standard shipping within the contiguous U.S. You can also <Link href={terrariumPath + "#kits"}>explore all nine kits</Link>. Everyone joins the same live class.</p>
              <p>We meet on select Sundays from 3 to 4:30 p.m. Central. Book at least 14 days ahead so your plants have time to arrive. We’ll email your joining link separately.</p>
              <div className={s.links}>
                <a href={terrariumBooking(kit.appointment)} target="_blank" rel="noopener noreferrer"
                  data-city="online" data-class-name={kit.name}
                  aria-label="Book The Glasshouse in Acuity (opens in a new tab)">
                  Book The Glasshouse <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <Link href={terrariumPath + "#dates"}>See class dates</Link>
              </div>
            </div>
          </aside>
        )}
        <footer className={s.related}>
          <h2>More from the studio</h2>
          <Link href="/blog/how-to-build-a-miniature-rainforest-in-a-glass-jar">How to build a miniature rainforest in a glass jar</Link>
          <Link href="/blog/open-vs-closed-terrarium">Which plants belong in an open or closed terrarium?</Link>
          <Link href="/blog/terrarium-light-water-care">How much light and water does a terrarium need?</Link>
        </footer>
      </article>
    </main>
  );
}
