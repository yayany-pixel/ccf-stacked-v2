import Image from "next/image";
import Link from "next/link";
import { getPostImage, getPostImageAlt, type BlogPost } from "@/lib/blogPosts";
import styles from "./PotteryDryingArticle.module.css";

export default function BusyHandsArticle({ post }: { post: BlogPost }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <article className={styles.article}>
        <header>
          <Link className={styles.back} href="/blog">← Color Cocktail Factory Blog</Link>
          <p className="text-sm font-semibold uppercase tracking-widest">{post.category}</p>
          <h1>{post.title}</h1>
          <p className={styles.deck}>{post.description}</p>
          <p className={styles.byline}>
            By <Link href={`/author/${post.authorSlug}`}>{post.author}</Link> · <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time> · {post.readTime}
          </p>
        </header>

        <p>One of the most effective ways I know to reduce screen time is to cover both hands in wet clay.</p>
        <p>It works remarkably well.</p>
        <p>You can hear your phone vibrate. You know exactly where it is. You might even have a fairly good idea of who is trying to reach you. But answering requires stopping the wheel, removing your hands from the clay, finding a sponge, washing your fingers, and locating a reasonably clean corner of your apron.</p>
        <p>Whatever it is, it can probably wait.</p>
        <p>I’m fascinated by how little inconvenience it takes to reconsider something we do so frequently.</p>

        <figure className={styles.hero}>
          <Image
            src={getPostImage(post)}
            alt={getPostImageAlt(post)}
            width={1536}
            height={1024}
            sizes="(max-width: 784px) 92vw, 720px"
            priority
          />
        </figure>

        <section>
          <h2>When did we become so good at being entertained?</h2>
          <p>There used to be considerable amounts of completely unremarkable time in a person’s day.</p>
          <p>Waiting for someone to arrive at a restaurant. Sitting in the passenger seat of a car. Watching water come to a boil. Arriving fifteen minutes early to an appointment.</p>
          <p>You might look around the room. Read the ingredients on a bottle of ketchup. Wonder how much the building across the street costs. Remember something embarrassing you said eleven years ago.</p>
          <p>There was very little quality control over what the mind chose to do with these intervals.</p>
          <p>I miss that occasionally.</p>
          <p>Somewhere along the way, we acquired the ability to eliminate almost every small encounter with boredom. And we became exceptionally efficient at it.</p>
          <p>Even the thirty seconds remaining on the microwave have become available for entertainment.</p>
        </section>

        <section>
          <h2>The rather uneventful business of making a bowl</h2>
          <p>Watching an experienced potter work can be mesmerizing. Making pottery yourself involves a surprising amount of repetition.</p>
          <p>You wet your hands. Apply pressure. Release it. Wet your hands again.</p>
          <p>You make a small adjustment.</p>
          <p>You wait for the clay to come around.</p>
          <p>There is a particularly interesting moment when you’re working on a pot that is slightly off-center. If you hold your finger still against the rotating surface, you can feel a small irregularity pass underneath it.</p>
          <p>Then it’s gone.</p>
          <p>A moment later, it returns.</p>
          <p>You begin anticipating its arrival. You become interested in its size, its position, the amount of pressure necessary to correct it. Something that would have been practically invisible to you ten minutes earlier now occupies your entire attention.</p>
          <p>The world has become temporarily very small.</p>
          <p>There is a finger, a rotating piece of earth, and a problem of perhaps two millimeters.</p>
          <p>And somehow, this is enough.</p>
        </section>

        <section>
          <h2>The uncomfortable few minutes before something becomes interesting</h2>
          <p>I think we give up on activities a little too early.</p>
          <p>There is often a dull stretch between the initial excitement of trying something new and the point at which we become genuinely interested in it.</p>
          <p>Anyone who has attempted to learn an instrument, draw a portrait, grow tomatoes or speak another language has probably encountered this territory.</p>
          <p>The novelty wears off before the skill arrives.</p>
          <p>This is a particularly vulnerable moment in the life of a hobby. There are thousands of more immediately entertaining things available to us, many of them within arm’s reach.</p>
          <p>But something interesting happens if you stay a little longer.</p>
          <p>You begin to notice differences.</p>
          <p>Two shades of blue that previously looked identical become quite distinct. You discover that the shape of a mug’s handle changes the way its weight feels in your hand. You start wondering why one bowl looks generous and another, almost identical in size, looks rather stingy.</p>
          <p>You develop preferences about things you didn’t know existed.</p>
          <p>This is one of the great pleasures of learning to make something. The world gradually acquires more detail.</p>
        </section>

        <section>
          <h2>Where does the mind go when the hands are working?</h2>
          <p>As an artist, I’ve always been interested in the relationship between the work my hands are doing and the thoughts that accompany it.</p>
          <p>Sometimes making something requires every bit of concentration I have. Other times, particularly during repetitive work, my mind is free to wander considerable distances.</p>
          <p>I might be trimming the foot of a bowl while thinking about a conversation I had several years ago. Mixing a glaze while remembering a particular building in Tehran. Cleaning a worktable while quietly resolving a problem that had been bothering me all morning.</p>
          <p>The hands have an appointment.</p>
          <p>The mind is free to come and go.</p>
          <p>There is something quite luxurious about this arrangement.</p>
          <p>We tend to approach concentration as a serious intellectual undertaking requiring discipline, silence and occasionally an expensive application with a monthly subscription.</p>
          <p>A lump of clay offers a surprisingly modest alternative.</p>
        </section>

        <section>
          <h2>You don’t have to disappear into the woods</h2>
          <p>I have no particular desire to give up my phone. I use it to photograph artwork, look at architecture, communicate with people I love, and occasionally research something of absolutely no consequence at two in the morning.</p>
          <p>I would, however, like to preserve a few places in my day where I am temporarily unavailable for entertainment.</p>
          <p>A kitchen counter covered in flour.</p>
          <p>A garden that needs some attention.</p>
          <p>A table with a half-finished drawing.</p>
          <p>A pottery wheel.</p>
          <p>There is a considerable difference between choosing what deserves your attention and spending the day responding to things that are asking for it.</p>
          <p>Making something gives you a small opportunity to practice choosing.</p>
        </section>

        <section>
          <h2>A little experiment for this evening</h2>
          <p>Find a pencil and a piece of paper. Take an ordinary object from your kitchen, preferably something you’ve owned long enough to have stopped looking at it.</p>
          <p>A spoon will do.</p>
          <p>Spend fifteen minutes drawing it.</p>
          <p>At around the third minute, you may feel that you have exhausted everything there is to know about this spoon.</p>
          <p>Keep going.</p>
          <p>Look at the peculiar way the handle widens. Notice where the light disappears into the metal. Follow the reflection of the room as it bends across the curved surface. See if you can locate yourself somewhere in that reflection.</p>
          <p>You may produce a terrible drawing.</p>
          <p>You may also discover that you’ve lived with this spoon for eight years and have never really seen it.</p>
          <p>I think that’s a rather lovely way to spend fifteen minutes.</p>
        </section>

        <footer className={styles.close}>
          <p>Yahya Moosavi is an artist, potter, former faculty member at the School of the Art Institute of Chicago, and founder of Color Cocktail Factory.</p>
          <Link href="/events">Spend a little time making something with us →</Link>
        </footer>
      </article>
    </main>
  );
}
