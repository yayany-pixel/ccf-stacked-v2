import Image from "next/image";
import Link from "next/link";
import { getPostImage, getPostImageAlt, type BlogPost } from "@/lib/blogPosts";
import { getAuthorBySlug } from "@/lib/authors";
import { lampHistory as guide } from "@/lib/workshopGuides/expanded/lampHistory";
import AuthorBio from "./AuthorBio";
import RelatedArticles from "./RelatedArticles";
import styles from "./LampHistoryArticle.module.css";

const activity = "/activities/turkish-lamp?city=chicago";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

// The half-diagonal of each square is 60. Neighbouring stars meet at their tips.
function StarStudy() {
  const side = 60 * Math.SQRT2;
  return (
    <figure className={styles.study}>
      <fieldset>
        <legend>Two squares, eight points</legend>
        <input type="radio" name="lamp-study" id="lamp-stack" className={styles.stack} />
        <label htmlFor="lamp-stack">Stack</label>
        <input type="radio" name="lamp-study" id="lamp-turn" className={styles.turn} defaultChecked />
        <label htmlFor="lamp-turn">Turn 45°</label>
        <input type="radio" name="lamp-study" id="lamp-swap" className={styles.swap} />
        <label htmlFor="lamp-swap">Swap colors</label>
        <svg viewBox="0 0 600 360" role="img" aria-labelledby="lamp-demo-title">
          <title id="lamp-demo-title">Two squares with the same center form an eight-pointed star when one turns 45 degrees. Crosses appear in the gaps between stars.</title>
          {Array.from({ length: 15 }, (_, i) => (
            <g key={i} transform={`translate(${60 + 120 * (i % 5)} ${60 + 120 * Math.floor(i / 5)})`}>
              <rect x={-side / 2} y={-side / 2} width={side} height={side} />
              <rect className={styles.rotor} x={-side / 2} y={-side / 2} width={side} height={side} />
            </g>
          ))}
        </svg>
        <p className={styles.stacked}>Two identical squares sit exactly on top of one another. Only one is visible.</p>
        <p className={styles.turned}>One square has turned. Find the pale X between four blue stars.</p>
        <p className={styles.swapped}>The blue crosses come forward. Every piece is still in the same place.</p>
      </fieldset>
    </figure>
  );
}

export default function LampHistoryArticle({ post }: { post: BlogPost }) {
  const author = getAuthorBySlug(post.authorSlug);
  return (
    <main className={styles.page} id="main-content" tabIndex={-1}>
      <nav aria-label="Breadcrumb" className={styles.nav}>
        <Link href="/blog">← Color Cocktail Factory Blog</Link>
        <Link href={activity}>Chicago lamp class →</Link>
      </nav>
      <article>
        <header className={styles.hero}>
          <div>
            <p className={styles.kicker}>{guide.category} &nbsp; / &nbsp; {post.readTime}</p>
            <h1>{post.title}</h1>
            <p className={styles.dek}>{post.description}</p>
            <p className={styles.credit}>
              By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link>
              <br />Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
            </p>
          </div>
          <Image src={getPostImage(post)} width={1000} height={1000} alt={getPostImageAlt(post)}
            sizes="(max-width: 760px) 100vw, (max-width: 1160px) 48vw, 538px" priority />
        </header>

        <div className={styles.copy}>
          <div className={styles.intro}>
            {guide.intro.map(text => <p key={text}>{text}</p>)}
          </div>
          {guide.sections.map(section => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}>{section.heading}</h2>
              {section.paragraphs.map(text => <p key={text}>{text}</p>)}
              {section.id === "geometry" && <StarStudy />}
              <div className={styles.sources}>
                {section.sources.map(source => (
                  <a key={source.href} href={source.href}>{source.label} <span aria-hidden="true">↗</span></a>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className={styles.studio} aria-labelledby="lamp-studio">
          <Image src="/images/classes/approved-42-9vzaFl-cda788618ed1.webp"
            width={1200} height={900} sizes="(max-width: 760px) 100vw, 520px"
            alt="Two Color Cocktail Factory guests with their glowing mosaic shades and pattern sheets." />
          <div>
            <p className={styles.kicker}>Pilsen &nbsp; / &nbsp; Chicago</p>
            <h2 id="lamp-studio">Make a lamp of your own</h2>
            <p>Choose a table lamp, a hanging lamp or a date night for two at our studio on 18th Street. Beginners are welcome.</p>
            <Link href={activity} className={styles.button}>See lamp workshops →</Link>
          </div>
        </section>
        <section className={styles.questions} aria-labelledby="lamp-faq">
          <h2 id="lamp-faq">Before you come to class</h2>
          {guide.faqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <p className={styles.credit}>First published <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time></p>
        </section>
      </article>
      <RelatedArticles slugs={post.relatedPostSlugs} heading="More ways to design a mosaic lamp" />
      {author && <AuthorBio author={author} />}
    </main>
  );
}
