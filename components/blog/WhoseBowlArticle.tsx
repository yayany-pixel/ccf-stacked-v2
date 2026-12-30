import Image from "next/image";
import Link from "next/link";
import { getPostImage, getPostImageAlt, type BlogPost } from "@/lib/blogPosts";
import styles from "./PotteryDryingArticle.module.css";

export default function WhoseBowlArticle({ post }: { post: BlogPost }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <h1>{post.title}</h1>
          <p className="text-sm font-semibold tracking-wide text-[#813923]">The Art of Ordinary Life · Color Cocktail Factory</p>
          <p className={styles.deck}>The hardest part of teaching someone to make a bowl is knowing when to take your hands off it.</p>
          <p className={styles.byline}>
            By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link> · <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time> · {post.readTime}
          </p>
        </header>

        <p>People apologize to me for things they haven’t done yet.</p>
        <p>“I’m sorry. I’m going to be terrible at this.”</p>
        <p>Sometimes the clay is still in the bag.</p>
        <p>I opened Color Cocktail Factory in 2014, a year after I earned my MFA at the School of the Art Institute of Chicago, where I later taught. One of the pleasures of teaching at SAIC was being able to spend a long time with a single object, discussing why somebody made one particular decision.</p>
        <p>In a <Link href="/chicago/beginner-wheel">beginner pottery class</Link> at our studio on 18th Street in Pilsen, I get to watch that decision being made.</p>
        <p>A hand comes up to the rim of a bowl and hesitates. The person looks over at me.</p>
        <p>“Can I?”</p>
        <p>I’m always curious what comes next.</p>

        <figure className={styles.hero} style={{ maxWidth: 460, marginInline: "auto" }}>
          <Image
            src={getPostImage(post)}
            alt={getPostImageAlt(post)}
            width={1122}
            height={1402}
            sizes="(max-width: 524px) 92vw, 460px"
            data-pin-media="https://colorcocktailfactory.com/images/blog/whose-bowl-is-it/pinterest.jpg"
            data-pin-url="https://colorcocktailfactory.com/blog/what-teaching-pottery-taught-me-about-people"
            data-pin-description="Whose Bowl Is It? What 12 years of teaching pottery taught me about people. An essay by Yahya Moosavi."
            priority
          />
        </figure>

        <section>
          <h2>What an apology buys you</h2>
          <p>It’s actually quite clever to announce that you’re going to be terrible at something. If the bowl collapses, you’ve warned everybody. If it turns out beautifully, you’re a pleasant surprise.</p>
          <p>It takes some nerve to spend all day being very good at your job, then walk into a room full of strangers, put on an apron and be visibly bad at something for twenty minutes.</p>
          <p>Telling people to relax is a fairly reliable way of giving them one more thing to worry about doing correctly. I’d rather give them something specific to feel.</p>
          <p>Rest the heel of your hand against a lump of clay that’s a little off center on the wheel. Once every revolution, it gives your palm a small push. Before long, you know just when to expect it. As the clay gets closer to center, the push gets smaller. Eventually your hand is still, even though the wheel is turning.</p>
          <p>There’s a world of difference between asking me, “Is it centered?” and looking up at me and saying, “I felt it.”</p>
        </section>

        <section>
          <h2>The second instructor</h2>
          <p>On <Link href="/chicago/date-night-wheel">date night</Link>, the person next to you may have exactly eleven minutes more experience than you do. This is apparently enough to begin teaching.</p>
          <p>I love watching couples work out how to explain pressure to each other. One person holds out a palm. The other presses two fingers into it.</p>
          <p>“That much?”</p>
          <p>“A little less.”</p>
          <p>The fingers ease up. “There.”</p>
          <p>I can use the word <em>gently</em> all evening. To find out exactly what those two mean by <em>there</em>, I’d have to give them my hand.</p>

          <figure className={styles.hero}>
            <Image
              src="/images/classes/pottery-date-night-shared-wheel-chicago.webp"
              alt="Two guests shaping the same piece of clay at a shared pottery wheel in Chicago."
              width={1440}
              height={1080}
              sizes="(max-width: 784px) 92vw, 720px"
            />
          </figure>
        </section>

        <section>
          <h2>A drawing in the air</h2>
          <p>“Can I make it come back in a little here?”</p>
          <p>With one wet finger, the person at the wheel draws a curve in the air. I wish I could save some of those drawings.</p>
          <p>I can feel the wall of the bowl and tell you whether the clay is still firm enough to do that. What I can easily miss is the possibility that you’re asking my permission.</p>
          <p>I may have told you half a dozen times that you’re free to make any shape you like. I’ve also spent the last ten minutes making one particular shape, very slowly, and asking you to watch closely.</p>
        </section>

        <section>
          <h2>One more pass</h2>
          <p>I have a soft spot for perfectionists. I’m a painter. I understand wanting to move a line a quarter of an inch to the left. If you’ve spent fifteen minutes trying to get the rim of a bowl level, I doubt you want a little speech from me about the beauty of imperfection. You’d like a level rim. Fair enough.</p>
          <p>The difficulty is that every time you wet your fingers and go around the rim again, you change the clay you’re working with. The wall gets softer. The pressure it could take five minutes ago might fold it over now.</p>
          <p>As a teacher, I have my own version of this problem. You ask me to straighten the rim. I can do that in a few seconds. While I’m there, I can smooth out the little dip just below it, widen the opening a bit and leave you with a very nice example of the kind of bowl I like.</p>
          <p>And there goes the curve you drew for me in the air.</p>
          <p>In twelve years of teaching pottery, I’ve come to appreciate how much of my own taste I can sneak into somebody else’s work under the perfectly respectable heading of helping.</p>
          <p>Then again, sometimes you’d like me to please stop explaining and save the bowl. I think that’s reasonable, too. It’s easy for me to say how much you can learn from letting a pot collapse. I can come in tomorrow morning and make another one. You may have hired a babysitter to be here tonight.</p>
        </section>

        <section>
          <h2>The last inch of a pattern</h2>
          <p>Some of the most interesting abilities in a pottery class show up quite late.</p>
          <p>Take a wooden tool with an oval tip and press a row of marks around the outside of a cup. The first few are easy. By the time you get back around to where you started, you may have room for two and a half more.</p>
          <p>Now what?</p>
          <p>You could squeeze in three. You could leave a gap for the handle. Or you could press the end of the same tool into the clay five times around a single point. Suddenly you have a flower, and all those little marks look like leaves.</p>

          <figure className={styles.hero} style={{ maxWidth: 485, marginInline: "auto" }}>
            <Image
              src="/images/blog/whose-bowl-is-it/the-last-inch-of-a-pattern.svg"
              alt="Two views of a cup. Five impressions of the same oval stamp form a flower in the gap between the ends of a pattern."
              width={800}
              height={320}
              unoptimized
            />
          </figure>
          <p>Somebody who needed help with almost every step of making the cup can solve this problem so elegantly that I want to borrow the idea. If I’d judged their talent by how quickly they centered the clay, I’d have missed the part I wanted them to teach me.</p>
        </section>

        <section>
          <h2>What comes next</h2>
          <p>Picture the person who apologized to me while the clay was still in the bag. They’ve got a bowl going now, and there’s something about the rim they’d like me to explain again.</p>
          <p>I pull up a stool. I reach toward the wheel.</p>
          <p><em>“Wait. Can you show me on yours?”</em></p>
        </section>

        <footer className={styles.close}>
          <hr className="mb-6 border-[#cbbbaa]" />
          <p>Join us at the wheel in <Link href="/chicago/beginner-wheel">Pilsen, Chicago</Link> or <Link href="/eugene/beginner-wheel">Eugene, Oregon</Link>.</p>
        </footer>
      </article>
    </main>
  );
}
