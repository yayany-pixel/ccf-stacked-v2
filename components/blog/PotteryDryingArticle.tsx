import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blogPosts";
import { getAuthorBySlug } from "@/lib/authors";
import styles from "./PotteryDryingArticle.module.css";

const sketches = [
  {
    name: "An S in the bowl floor",
    outline: "M13 33 Q33 4 64 11 Q92 14 94 36 Q92 58 58 66 Q24 68 13 45 Q10 39 13 33 Z M20 34 Q35 16 61 17 Q84 18 87 35 Q89 52 59 60 Q31 61 22 46",
    crack: "M56 28 C68 30 46 36 50 42 S63 47 55 52",
    check: "Compare the rim with the underside. Is the rim pale and firm while the center of the foot is darker and yields to gentle pressure? A thick floor resting flat on a board can stay wet well after the wall firms up.",
    change: "Aim for a gradual change in thickness where the floor meets the wall. Loosely shield the rim early in drying. Once the bowl is firm enough to hold its shape upside down, turn it over on a clean board to expose the base.",
  },
  {
    name: "A split at the handle",
    outline: "M15 17 Q36 11 64 16 Q69 20 58 22 Q34 26 16 20 Z M16 21 L20 55 Q37 65 59 55 L64 20 M65 25 C95 7 99 56 61 52 M66 31 C84 20 86 45 63 46",
    crack: "M61 25 l4 2 -4 3 3 3 M59 48 l4 2 -3 4",
    check: "Think back to the moment you attached it. Did a soft, freshly pulled handle meet a mug that was already stiff? The handle still had a fair bit of shrinking left to do. A thin handle can also dry quickly once it sticks out in the air.",
    change: "Let the handle firm until it is close to the mug in stiffness but still bends easily. Fit and secure both ends, then loosely cover the whole assembly. Check the exposed handle when you check the rim.",
  },
  {
    name: "A crack at the plate’s edge",
    outline: "M13 33 L65 14 Q68 13 71 16 L97 34 Q98 38 93 40 L44 61 Q41 63 37 59 L12 40 Q8 37 13 33 Z M18 36 L65 20 Q67 19 70 21 L88 34 L42 54 Z M15 43 L40 64 L90 45",
    crack: "M77 48 l-4 -4 -6 0 0 -5 -7 -1",
    check: "Look at the shelf before you move the plate. Did one corner peek out of the plastic? Was the cracked edge facing a vent? A rectangle can spend the night under one cover and still have four quite different mornings.",
    change: "Move the next plate away from moving air and cover all four corners evenly. When you lift the cover, compare the corners, center and underside. Adjust the cover where the clay is firming first.",
  },
];

export default function PotteryDryingArticle({ post }: { post: BlogPost }) {
  const author = getAuthorBySlug(post.authorSlug);
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <h1>{post.title}</h1>
          <p className={styles.deck}>Start with where it cracked.</p>
          <p className={styles.byline}>By <Link href={`/author/${post.authorSlug}`}>{author?.name ?? post.author}</Link> · <time dateTime={post.publishedAt}>November 27, 2026</time> · {post.readTime}</p>
        </header>
        <p>You turn a bowl over to trim the foot and there it is. A little S, right in the middle. Before your thumb rubs out the evidence, feel the rim. Now feel the foot. Would you say those two bits of clay are ready to trim on the same day?</p>
        <figure className={styles.hero}>
          <Image src={post.image!} alt={post.imageAlt!} width={1200} height={630} sizes="(max-width: 780px) 100vw, 740px" priority />
          <figcaption>A view into the bowl finds the crack. A slice through the floor tells you how much clay was underneath it.</figcaption>
        </figure>
        <p>Clay shrinks as it loses water. A thin rim with air on both sides can firm up while a thick base, sitting on a board, still has shrinking to do. The two parts pull on each other. An S-shaped crack is one possible result. Sometimes a hairline only becomes easy to see after the first firing. The shape gives you somewhere to investigate. Your drying setup supplies the rest of the clues. <a href="https://digitalfire.com/glossary/drying%20crack">Digitalfire’s drying-crack examples</a>.</p>
        <nav className={styles.nav} aria-label="Jump to a part of the article">
          <a href="#read-the-crack">Read the crack</a><a href="#two-bowls">Try two bowls</a><a href="#reclaim">Reclaim the clay</a>
        </nav>
        <section id="read-the-crack">
          <h2>Where did yours crack?</h2>
          {sketches.map(({ name, outline, crack, check, change }) => (
            <section key={name} className={styles.case}>
              <svg viewBox="0 0 108 77" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d={outline} stroke="#594537" strokeWidth="1.9" /><path d={crack} stroke="#A43820" strokeWidth="3" />
              </svg>
              <div><h3>{name}</h3><p>{check}</p><p><strong>Next time</strong> · {change}</p></div>
            </section>
          ))}
        </section>
        <aside className={styles.note}>
          <h2>Cut the bowl while you still can</h2>
          <p>If you’ve decided to reclaim a failed bowl and it’s still soft enough, run a cutting wire down through the center and set the two halves side by side. Trace the inside curve with your eye, then the outside. Where do they suddenly get farther apart? That’s the extra clay your fingers missed at the wheel. Photograph the profile beside a ruler before it goes in the bucket.</p>
        </aside>
        <section id="two-bowls">
          <h2>Give two bowls different hats</h2>
          <p>If “compress the bottom more” hasn’t solved a recurring S-crack, try a small experiment at your next wheel session. It asks a narrower question: what changes when you shield just the rim?</p>
          <ol>
            <li>Throw two small bowls from the same clay. Keep the shapes, wall thickness and floor thickness as similar as you can. Use matching boards side by side, and mark the boards A and B.</li>
            <li>Dry A as usual. Give B the same treatment, with one extra loose strip of plastic over its rim. Keep your throwing and trimming routine the same for both.</li>
            <li>At the same check-in, record how the rim and foot feel on each bowl. Try three words: <em>soft, trimmable, stiff.</em> Photograph the bases again when dry. If both survive, see which bowl gave you a trimmable foot while its rim was still easy to handle.</li>
          </ol>
          <p>There’s a lab version of this idea. In Digitalfire’s drying test, a small metal disk covers the center of a wet clay disk. The exposed outer ring gets a head start on shrinking. It’s a neat way to make a moisture difference visible in a single piece of clay. Your pair of bowls lets you study the same idea on your own shelf. <a href="https://digitalfire.com/test/46">See the disk test and its crack patterns</a>.</p>
        </section>
        <section id="reclaim">
          <h2>Keep the photo. Reclaim the clay.</h2>
          <p>If a crack goes through the floor of an unfired soup bowl, reclaim it. The important question at the bucket is whether the clay has ever been fired. A bone-dry bowl will soften in water. Even one bisque firing permanently changes the material.</p>
          <h3>Soft, clean offcuts</h3>
          <p>Bag scraps from the same clay body together. When they feel about equally firm, wedge them into a consistent lump. You might have tomorrow’s handle right there.</p>
          <h3>Leather-hard trimmings or a dry bowl</h3>
          <ol>
            <li>Keep clean, unfired scraps from one known clay body in a labeled bucket. Let leather-hard scraps dry completely. Leave glaze residue, plaster chips and mystery clay out.</li>
            <li>Gently lower the dry scraps into water and let them soften all the way through. Potters call this <em>slaking</em>. A piece that still has a hard center needs more time. There’s no need to pulverize dry clay.</li>
            <li>Stir the softened clay into slurry. Scoop it onto your studio’s clean reclaim slab and turn it as it firms. When a piece lifts cleanly and bends without smearing, wedge the batch. Bag it and label the clay body.</li>
          </ol>
          <p>If you share a studio, check which reclaim bucket takes your clay. Two white clays can look identical and mature at different firing temperatures. <a href="https://blueprintkentucky.mgcafe.uky.edu/community-arts/publications/clay-recycling">University of Kentucky’s illustrated clay recycling guide</a>.</p>
        </section>
        <p className={styles.close}>The next time you sit down at the wheel, pull up that photo of the cut bowl. You can point to exactly where you want to leave a little less clay. That’s a pretty good second life for a pot that never made it to soup.</p>
        <footer className={styles.footer}><Link href="/blog/pottery-101-beginners-guide">Read Pottery 101</Link> <span aria-hidden="true">·</span> <Link href="/blog">More from the studio</Link></footer>
      </article>
    </main>
  );
}
