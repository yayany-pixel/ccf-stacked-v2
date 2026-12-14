import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blogPosts";
import styles from "./PotteryDryingArticle.module.css";
import opening from "./PinchPotArticle.module.css";

export default function PinchPotArticle({ post }: { post: BlogPost }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <h1>{post.title}</h1>
          <p className={styles.byline}>By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link>, Color Cocktail Factory</p>
        </header>
        <div className={opening.passage}>
          <Image className={opening.thickSpot} src="/images/blog/pinch-pot-thick-spot.webp" alt="Pencil sketch looking into a pinch pot, with a thicker patch of clay along one side of the rim." width={640} height={640} sizes="(max-width: 640px) 30vw, 210px" />
          <p>A pinch pot can look perfectly round from above and still have one wall twice as thick as the other. Close your eyes and run your thumb around the inside, with two fingers resting against the outside. You’ll find the thick spot. Give it a gentle pinch, turn the pot in your palm, and see if you can find it on the next pass.</p>
          <p>Somewhere in those few turns, you may realize you’ve spent a whole minute thinking about the thickness of a bowl. If you came to the table with a lot on your mind, that minute can feel pretty good.</p>
        </div>
        <div className={opening.passage}>
          <Image className={opening.lowRim} src="/images/blog/pinch-pot-low-rim.webp" alt="Pencil sketch of a shallow clay ring dish with a gently uneven, low rim and a flat floor." width={640} height={360} sizes="(max-width: 640px) 27vw, 172px" />
          <p>For a first pot, I’d make a ring dish. It’s small enough to hold in one hand, and it gives you a way to decide when you’re done. The ring should sit flat, and the rim should be low enough that you can reach in and pick it up.</p>
        </div>
        <section aria-labelledby="steps">
          <h2 id="steps">How to make a pinch pot ring dish</h2>
          <p>Start with a ball of soft clay about the size of a small plum. Air-dry clay works for a dish you’ll keep on a dresser. If you want one that can live beside a wet sink, choose pottery clay and arrange for glazing and kiln firing.</p>
          <ol>
            <li><strong>Make the hollow.</strong> Cradle the ball in one palm. Press the thumb of your other hand straight into the middle, leaving about a quarter inch of clay beneath it for the floor of the dish.</li>
            <li><strong>Pinch near the bottom first.</strong> Keep that thumb inside. Rest the pads of your first two fingers against the same spot on the outside. Bring thumb and fingers gently together, release, and turn the ball just a fingertip’s width in your palm.</li>
            <li><strong>Work your way around and up.</strong> Make one slow circuit near the floor, then another a little higher. The hollow will widen as the walls thin. When you feel a thick patch, give it an extra pinch. When you reach a thin patch, move on. Working this way keeps you from squeezing the rim over and over while the bottom stays heavy.</li>
            <li><strong>Give the dish a place to sit.</strong> Set it on a flat board and press down lightly from inside to steady the base. Picture reaching in for your ring. If the opening feels narrow, ease the walls outward a little. Leave any fingerprints you like. Follow the drying instructions for your clay or your studio’s firing guidance.</li>
          </ol>
          <figure className={styles.hero}>
            <Image src={post.image!} alt={post.imageAlt!} width={1122} height={1402} sizes="(max-width: 780px) 100vw, 740px" />
          </figure>
          <p>If the motion feels awkward, watch the hands for one full turn. Ceramicist Charlie Brookes demonstrates how to hold the pot steady while pinching the wall. <a href="https://www.vam.ac.uk/mused/art-design/ceramics-video-tutorial-how-to-make-a-pinch-pot/">Watch the V&amp;A pinch-pot tutorial</a></p>
        </section>
        <section aria-labelledby="calm">
          <h2 id="calm">Why clay sometimes feels calming</h2>
          <p>In one experiment, 102 adults, most of them college students, watched distressing news clips and wrote down a personal worry. Then they spent five minutes working with clay or handling a soft stress ball. Some of the people working with clay made a pinch pot. Others shaped it however they liked. On average, the clay groups reported a bigger drop in anxiety immediately afterward. Their mood improved more, too. <a href="https://doi.org/10.1080/07421656.2012.680048">Read the five-minute clay study</a></p>
          <p>What I like about that experiment is the room it leaves for an ordinary experience. You can feel a little better after making something, even if what you made is a crooked dish. And you can have an afternoon when the crookedness drives you up the wall. In interviews with 25 potters in Britain, some described getting absorbed in the feel and rhythm of the clay. Others remembered how frustrating it was, especially as beginners, to see exactly what they wanted to make and have their hands produce something else. <a href="https://link.springer.com/article/10.1007/s11245-025-10181-9">Read the potters’ interviews</a></p>
          <p>The research on depression concerns a different experience. In Hong Kong, 106 adults with major depression were assigned to six weekly sessions of either therapist-led clay art therapy or another visual arts activity. Depressive symptoms improved more in the clay therapy group, and the improvement was still evident three weeks later, when follow-up ended. Those findings apply to the full, therapist-led program. <a href="https://pubmed.ncbi.nlm.nih.gov/28433887/">Read the clinical trial</a></p>
          <p>At your own table, the thick spot in the bowl is enough to work on. And if the finished dish has one low side, try picking up your ring from that direction. You may have made exactly the rim you want.</p>
          <p>If you’d enjoy learning with a potter beside you, we teach handbuilding in our <strong>Ceramic Mug and a Bowl</strong> workshop. You’ll use the same skill on a larger piece, with an instructor who can help you feel where the clay needs another pinch. <a href="https://colorcocktailfactory.com/activities/mug-and-bowl?city=chicago">Join us in Chicago’s Pilsen neighborhood</a> or <a href="https://colorcocktailfactory.com/activities/mug-and-bowl?city=eugene">find a class in Eugene</a>.</p>
        </section>
      </article>
    </main>
  );
}
