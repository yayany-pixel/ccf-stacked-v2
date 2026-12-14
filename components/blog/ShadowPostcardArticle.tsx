import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blogPosts";
import styles from "./PotteryDryingArticle.module.css";

export default function ShadowPostcardArticle({ post }: { post: BlogPost }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <h1>{post.title}</h1>
          <p className={styles.byline}>By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link>, Color Cocktail Factory</p>
        </header>
        <p>When your mind is still busy with the day, making a clay shadow postcard gives your attention one small thing to follow. First you feel the clay give under your thumb. Then you let your pencil slow down around a bend in the shadow. There’s something restful about having the next inch of the drawing already there on the paper. If your thoughts wander, the last pencil mark shows you where to begin again.</p>
        <p>Pinch a little peak into a lump of clay and bend the tip sideways. In your hand it might look like the top of a soft-serve cone. Set it on paper and shine a light across it, and that bent tip might give you the beak of a very serious bird.</p>
        <p>That’s the part worth drawing. Trace the shadow in blue, move the lamp, and trace it again in orange. When you lift the clay away, you’ll have a postcard with two outlines and the little mystery of how one object made them both.</p>
        <figure className={styles.hero}>
          <Image src={post.image!} alt={post.imageAlt!} width={1200} height={800} sizes="(max-width: 780px) 100vw, 740px" />
          <figcaption>The blue line records the first shadow. After the lamp moved, the same clay peak cast the long shadow outlined in orange.</figcaption>
        </figure>
        <section aria-labelledby="materials">
          <h2 id="materials">What you’ll need</h2>
          <p>A walnut-sized lump of soft clay or reusable modeling clay, a 4-by-6-inch piece of cardstock, two colored pencils, and an adjustable desk lamp or a phone flashlight. If you like to draw big, start with a full sheet of paper and cut out your favorite part afterward.</p>
        </section>
        <section aria-labelledby="steps">
          <h2 id="steps">Make the form and draw its two shadows</h2>
          <ol>
            <li>
              <h3>Give the clay a profile.</h3>
              <p>Press the bottom flat so the clay stands on its own. Pinch the top into a leaning peak, or roll a short coil and bend it into an arch with two sturdy feet. Set it near the middle of the card. One bend or opening is plenty to play with.</p>
            </li>
            <li>
              <h3>Find the first shadow.</h3>
              <p>Set the lamp to the right of the clay and aim it across the card. Lower it to stretch the shadow to the left. Raise it a little if the tip runs off the paper. If several faint edges compete, switch off the overhead light. With a phone, prop it against a stack of books so both hands are free.</p>
            </li>
            <li>
              <h3>Trace in blue.</h3>
              <p>Start where the shadow meets the base of the clay. Follow its outside edge to the farthest tip and back along the other side. If the edge looks soft, pick a path through the fuzzy part. If your drawing hand casts its own shadow over the line, bring the pencil in from the unlit side.</p>
            </li>
            <li>
              <h3>Move the light and trace in orange.</h3>
              <p>Leave the clay and card exactly where they are. Move the lamp to the left until the new shadow falls across the right side of the card. Try a lower angle this time. Trace that edge in orange, then lift the clay straight up. Look for the mark your bent tip made in each drawing.</p>
            </li>
          </ol>
        </section>
        <section aria-labelledby="postcard-back">
          <h2 id="postcard-back">Give the postcard a back</h2>
          <p>On the back, write one line for each color. “From here I saw a mountain. From here I saw a bird.” If you’re sending the card to someone, let them guess what you sculpted. You can tuck a photo of the little lump in the envelope as the answer.</p>
          <p>Keep the clay handy for one more experiment. Press a thumbprint into its belly and check the shadow. Now pinch a nick into its outer edge and look again. Often the big thumbprint disappears in the outline, while the tiniest nick is visible from across the table.</p>
        </section>
      </article>
    </main>
  );
}
