import Image from "next/image";
import Link from "next/link";
import PotteryFinishingSection from "@/components/PotteryFinishingSection";
import { PRICING } from "@/lib/constants";
import type { ActivityDetail } from "@/lib/activityRegistry";
import { craftSteps } from "@/lib/studio/steps";
import styles from "./ClassBody.module.css";

export type RelatedClass = ActivityDetail & { displayPrice: string; wasPrice?: number | null };
export type Guide = { slug: string; title: string; description: string };

/** One ticket is one person, except where a class is sold to couples and Acuity does not say what a ticket covers. */
export const eachPrice = (price: string, title: string) => /date night|vip|valentine/i.test(title) ? price : price.replace(/ per (ticket|person)$/, " each");

/** Everything below the dates: what happens, what it covers, questions, and where to go next. */
export default function ClassBody({ activity, city, facts, showFinishing, includesInstruction, guides, related, end }: {
  activity: ActivityDetail;
  city: "chicago" | "eugene";
  facts: [label: string, text: string][];
  showFinishing: boolean;
  includesInstruction: boolean;
  guides: Guide[];
  related: RelatedClass[];
  end: React.ReactNode;
}) {
  const craft = craftSteps(activity.slug);
  return <>
    <div className={styles.body}>
      <section aria-labelledby="experience-heading">
        <h2 id="experience-heading">What happens</h2>
        {(craft?.steps ?? activity.theExperience).map(item => <div key={item.title} className={styles.step}><h3>{item.title}</h3><p>{item.body}</p></div>)}
        {craft?.note && <p className={styles.note}>{craft.note}</p>}
      </section>
      <section aria-labelledby="included-heading">
        <h2 id="included-heading">What is included</h2>
        <ul className={styles.list}>{activity.included.map(item => <li key={item}>{item}</li>)}</ul>
      </section>
      <section aria-labelledby="practical-heading">
        <h2 id="practical-heading">Good to know</h2>
        <dl>{facts.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
      </section>
      {(activity.faqs.length > 0 || showFinishing) && <section aria-labelledby="faqs-heading">
        <h2 id="faqs-heading">Questions</h2>
        {showFinishing && <details><summary>What does firing and glazing cost?</summary><div><p>Firing starts at ${PRICING.finishing.bisque} a piece. You decide after you have made it.</p><PotteryFinishingSection includesInstruction={includesInstruction} /></div></details>}
        {activity.faqs.map(faq => <details key={faq.q}><summary>{faq.q}</summary><div><p>{faq.a}</p></div></details>)}
      </section>}
    </div>
    {end}
    {related.length > 0 && <section className={styles.related} aria-labelledby="related-heading">
      <h2 id="related-heading">Or make something else</h2>
      <ul>{related.map(item => <li key={item.slug}><Link href={`/activities/${item.slug}?city=${city}`} prefetch={false}>
        <Image src={item.image.path} alt="" width={item.image.width ?? 400} height={item.image.height ?? 300} sizes="(min-width: 1000px) 320px, 112px" style={{ objectPosition: item.image.focalPosition || "center" }} />
        <span><b>{item.title}</b>{item.wasPrice && <del>${item.wasPrice}</del>} {eachPrice(item.displayPrice, item.title)}{item.adultThemed && <em>21+</em>}</span></Link></li>)}</ul>
      <p><Link href={city === "eugene" ? "/eugene#workshops" : "/#workshops"}>See every class and time</Link></p>
    </section>}
    {guides.length > 0 && <section className={styles.guides} aria-labelledby="activity-guide-heading">
      <h2 id="activity-guide-heading">Read before you come</h2>
      <ul>{guides.slice(0, 4).map(guide => <GuideLink key={guide.slug} guide={guide} />)}</ul>
      {guides.length > 4 && <details><summary>{guides.length - 4} more to read</summary><ul>{guides.slice(4).map(guide => <GuideLink key={guide.slug} guide={guide} />)}</ul></details>}
    </section>}
  </>;
}

const GuideLink = ({ guide }: { guide: Guide }) => <li><Link href={`/blog/${guide.slug}`} prefetch={false}><b>{guide.title}</b><span>{guide.description}</span></Link></li>;
