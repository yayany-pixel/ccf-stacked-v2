import Image from "next/image";
import Link from "next/link";
import { getPostImage, getPostImageAlt, type BlogPost } from "@/lib/blogPosts";
import styles from "./PotteryDryingArticle.module.css";

export default function AnticipationArticle({ post }: { post: BlogPost }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <h1>{post.title}</h1>
          <p className="text-sm font-semibold tracking-wide text-[#813923]">The Art of Ordinary Life · Color Cocktail Factory</p>
          <p className={styles.deck}>How a Wednesday evening plan can make Monday morning a little sweeter.</p>
          <p className={styles.byline}>
            By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link> · <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time> · {post.readTime}
          </p>
        </header>

        <p>On Monday morning, for the first time in the four years you’ve owned your coffee mug, you have an opinion about the handle.</p>
        <p>It’s too small. Two fingers fit through it, and your third gets pressed up against the hot side of the cup. How have you been putting up with this every morning?</p>
        <p>You text a friend. A minute later, she sends back a close-up of her own mug. She’s circled the little flat spot on top of the handle where her thumb rests.</p>
        <p><em>Put one of these on yours.</em></p>
        <p>The two of you have signed up for a pottery class in Pilsen on Wednesday evening. According to the calendar, it’s still two days away. And yet you’ve just spent ten perfectly pleasant minutes of your Monday morning making a mug together.</p>

        <figure className={styles.hero}>
          <Image
            src={getPostImage(post)}
            alt={getPostImageAlt(post)}
            width={720}
            height={700}
            sizes="(max-width: 784px) 92vw, 720px"
            className="aspect-[3/2] object-cover object-[center_75%]"
            priority
          />
        </figure>

        <section>
          <h2>The pleasure of waiting</h2>
          <p>Most of us know how easily a Thursday deadline can spoil a Sunday afternoon. We give considerably less thought to the possibility that pleasure can travel in the same direction.</p>
          <p>A week’s vacation can occupy several months of your imagination. One night in February, while you’re waiting for the kettle to boil, you find yourself reading the menu of a little restaurant by the sea. You’re going in May.</p>
          <p>You’ve already decided on the mussels.</p>
          <p><em>I think I’ll enjoy that dinner</em> is a prediction. The pleasure you get right now, picturing a table by the water and deciding to order extra bread to soak up the broth, is what psychologists call <a href="https://doi.org/10.1080/0963823031000103489">savoring through anticipation</a>. That little bit of happiness belongs to February.</p>
          <p>We rarely give an ordinary Wednesday that kind of attention.</p>
          <p>In <a href="https://pubmed.ncbi.nlm.nih.gov/25147143/">four studies published in <em>Psychological Science</em></a>, Amit Kumar, Matthew Killingsworth and Thomas Gilovich found that people generally enjoyed looking forward to an experience, like going to a concert, more than they enjoyed waiting for something they’d bought, like a new laptop.</p>
          <p>A mug can go either way.</p>
          <p>Order one online and you might check the tracking number a few times. Decide to make one and suddenly you’re turning over cups in restaurants to see how the bottoms are shaped.</p>
          <p>When I teach you to make a cup, I can show you how to turn the clay a little after each pinch and how to feel for a thick spot in the wall that’s almost impossible to see. To figure out where the thumb rest belongs, though, I need you to show me something.</p>
          <p>How do you hold your coffee?</p>
          <p>You can be an absolute beginner at making a mug and have thirty years of experience holding one.</p>

          <figure className={styles.hero}>
            <Image
              src="/images/classes/approved-05-9-c5wW-833640afcace.webp"
              alt="A student in a blue apron shaping a spiral of clay at a Color Cocktail Factory worktable."
              width={1084}
              height={813}
              sizes="(max-width: 784px) 92vw, 720px"
            />
          </figure>
        </section>

        <section>
          <h2>How long is “soon”?</h2>
          <p>A dentist’s appointment six months from now gets an exact date and time. A friend you miss gets <em>soon</em>.</p>
          <p>You mean it, too. Then Saturday fills up, somebody goes out of town, and the next time you see each other you spend the first ten minutes trying to work out whether it’s been three months or four.</p>
          <p>It’s easy to fall into the habit of saving everything you want to do for the weekend. That’s a lot to ask of Saturday, especially if Saturday also has to figure out what’s making that noise in the car.</p>
          <p>Give Wednesday evening to your friend and even Tuesday feels a little different. Something ridiculous happens at work. You reach for your phone, type out half the story, then delete it.</p>
          <p>You’ll tell her tomorrow. You have to do the voice anyway.</p>
          <p>How nice to have a tomorrow with somebody.</p>

          <figure className={styles.hero}>
            <Image
              src="/images/classes/in-session/handbuild-detail.webp"
              alt="Two people shaping clay by hand across a shared worktable."
              width={1000}
              height={563}
              sizes="(max-width: 784px) 92vw, 720px"
            />
          </figure>
        </section>

        <section>
          <h2>Leave a little of the evening open</h2>
          <p>There’s a catch to putting fun on the calendar. Across <a href="https://journals.sagepub.com/doi/10.1509/jmr.14.0591">13 studies</a>, Gabriela Tonietto and Selin Malkoc found that giving a leisure activity a precise time slot could make it feel like work and take some of the pleasure out of looking forward to it.</p>
          <p>In <a href="https://www.business.rutgers.edu/sites/default/files/documents/tonietto-the-calendar-mindset.pdf#page=10">one experiment</a>, they offered students free coffee and a cookie during finals. Students who picked an exact time were nearly twice as likely to show up as those who could drop by anytime during a two-hour window. Among those who came, the ones with the flexible window said they enjoyed the break more.</p>
          <p>Of course, <em>soon</em> is about as loose as a plan can get, and you know how that one goes. So let the calendar do the one job it’s good at, which is getting the two of you into the same room.</p>
          <p><em>See you Wednesday at six at the studio on 18th Street.</em></p>
          <p>Where to get tacos afterward can wait.</p>
          <p>On Wednesday, you get halfway through the story before your friend asks you to do the voice again. While she’s still laughing, you roll a piece of clay between your palms, bend it into a generous loop and press your thumb gently into the top.</p>
          <p>Across the table, your friend leans over to inspect it.</p>
          <p><em>That’s the spot.</em></p>
          <p>If somebody asks how long it took you to make that mug, you could say an hour and a half. That’s how long the workshop lasts.</p>
          <p>But you started on Monday.</p>
        </section>

        <footer className={styles.close}>
          <hr className="mb-6 border-[#cbbbaa]" />
          <p>Make a mug and bowl by hand at Color Cocktail Factory, on a weeknight in <Link href="/workshops/chicago/class-79186725">Pilsen, Chicago</Link> or in <Link href="/eugene/mug-and-bowl">Eugene, Oregon</Link>.</p>
        </footer>
      </article>
    </main>
  );
}
