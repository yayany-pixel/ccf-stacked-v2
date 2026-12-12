import Image from "next/image";
import Link from "next/link";
import type { CityParam } from "@/lib/config";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { kidsPagePhoto } from "@/lib/kids";
import type { HomepageActivity, HomepageData } from "@/lib/homepage/types";
import { formatNextSession, groupChicagoWheelClub, priceLabel } from "@/lib/homepage/data";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { KidsHeader, KidsLink } from "./KidsChrome";
import KidsInquiryForm from "./KidsInquiryForm";
import styles from "./Kids.module.css";

function StudioPhoto({ city, birthday = false }: { city?: CityParam; birthday?: boolean }) {
  const photo = kidsPagePhoto(city, birthday);
  return <figure><div className={photo.wide ? `${styles.photo} ${styles.wideClassPhoto}` : styles.photo}><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} priority sizes="(max-width: 760px) 100vw, 50vw" /></div><figcaption className={styles.caption}>{photo.caption}</figcaption></figure>;
}
function FinishedBowlPhoto() {
  return <figure className={styles.bowlPhoto}><Image src="/images/classes/chicago-kids-bowl-on-bat.jpg" alt="A child holding a freshly thrown clay bowl on a pottery bat, with their face outside the frame" width={1536} height={1024} sizes="(max-width: 760px) 100vw, 50vw" /><figcaption className={styles.caption}>AI-created class illustration of a freshly thrown bowl.</figcaption></figure>;
}
function KidsWheelPhotos() {
  return <div className={styles.cardPhotos} role="region" aria-label="Kids wheel throwing photos. Scroll for the second image." tabIndex={0}><figure><Image src="/images/classes/chicago-kids-wheel-throwing.webp" alt="Four children practicing at pottery wheels in a spacious studio" width={1774} height={887} sizes="(max-width: 760px) 100vw, 50vw" /><figcaption className={styles.caption}>AI-created class illustration. Scroll for the finished bowl.</figcaption></figure><FinishedBowlPhoto /></div>;
}
function FamilyFooter() {
  return <footer className={styles.footer}><div className={styles.footerInner}><p>Color Cocktail Factory<br /><small>Creativity is shareable.</small></p><nav aria-label="Family footer"><Link href="/kids">Kids &amp; Birthdays</Link><a href="mailto:support@colorcocktailfactory.com">Contact the studio</a><Link href="/">CCF home</Link><PrivacyPreferencesButton /></nav></div></footer>;
}
const sharedFaq = [
  { q: "What happens to the pottery after the session?", a: "Your quote or class listing will explain the materials and finishing options. Kiln firing and glazing are additional unless your written kids package explicitly includes them. Fired pottery needs a later pickup, usually around three weeks. Unfired clay is fragile and is not food-safe; air-dry projects are decorative. A finished wheel-thrown piece is not guaranteed from a first session." },
  { q: "Do parents stay?", a: "Please plan for a parent or guardian to stay unless our team has confirmed a different arrangement for your session. Tell us how many adults will attend and whether they would like to participate so we can confirm space and any added cost." },
  { q: "What should children wear?", a: "Choose comfortable clothes that can get messy and closed-toe shoes. Tie back long hair and keep loose jewelry away from the wheel. Our team will explain how to use the materials and equipment." },
  { q: "Can you help us choose an age-appropriate project?", a: "Yes. Share the children’s age range and any access or support questions with the studio. Handbuilding is a starting point for younger makers, while wheel sessions involve more guided practice. The team will confirm the project, wheel setup and suitability before you pay." },
];

export function KidsHub() {
  return <div className={styles.page}><KidsHeader /><main id="main-content" tabIndex={-1} className={styles.inner}>
    <section className={styles.hero}><div><p className={styles.eyebrow}>Chicago &amp; Eugene · Kids &amp; families</p><h1>Big ideas.<br /><em>Little hands.</em></h1><p className={styles.lede}>A birthday full of clay creatures. A first spin on the pottery wheel. A little time to make something completely their own.</p><div className={styles.actions}><KidsLink href="#birthdays" className={styles.button}>Plan a Birthday Party</KidsLink><KidsLink href="#classes" className={styles.secondary}>Explore Kids Classes</KidsLink></div><p className={styles.note}>Explore published kids classes and book directly. Birthday inquiries are also open.</p></div><StudioPhoto /></section>
    <section id="choose-city" className={styles.section}><p className={styles.eyebrow}>Choose the experience, then your city</p><h2>Made for your kind of celebration.</h2><p>Start with a birthday party or a weekly class. Each city has its own details, local times and inquiry form.</p>
      <div className={styles.grid}>
        <article id="birthdays" className={styles.card}><span className={styles.tag}>Birthday parties</span><h3>A little clay.<br />A lot of imagination.</h3><p>Gather friends for clay creatures or a guided introduction to the wheel. Packages for up to 10 children: $350 regular, or $450 with firing for up to 10 pieces total. Tell us their ages and preferred date to get started.</p><div className={styles.actions}><KidsLink href="/chicago/kids-birthday-parties" city="chicago" className={styles.button}>Chicago birthdays</KidsLink><KidsLink href="/eugene/kids-birthday-parties" city="eugene" className={styles.secondary}>Eugene birthdays</KidsLink></div></article>
        <article id="classes" className={styles.card}><span className={styles.tag}>Kids classes</span><h3>Give the school week<br />a creative pause.</h3><p>Explore a first spin on the wheel and playful handbuilding. Choose your city to see current classes, prices and direct enrollment options.</p><div className={styles.actions}><KidsLink href="/chicago/kids-pottery-classes" city="chicago" className={styles.button}>Chicago kids classes</KidsLink><KidsLink href="/eugene/kids-pottery-classes" city="eugene" className={styles.secondary}>Eugene kids classes</KidsLink></div></article>
      </div>
    </section>
    <section className={styles.section}><h2>Room to try. Room to invent.</h2><div className={styles.grid}><article className={styles.card}><h3>Clay Creatures</h3><p>Pinch, shape and add a little personality. Animal faces, tiny creatures and imaginative shapes are starting points for younger makers.</p><p className={styles.note}>Suggested starting ages: 5–8, with a caregiver. Project suitability is confirmed with the studio.</p></article><article className={styles.card}><h3>Kids Wheel Throwing</h3><KidsWheelPhotos /><p>Discover how clay moves on the wheel, learn the basics and practice shaping a small piece with guidance.</p><p className={styles.note}>Suggested starting ages: 9–13. Ask about the wheel setup and finishing options for your session.</p></article></div></section>
  </main><FamilyFooter /></div>;
}

function KidsClassCatalog({ city, data }: { city: CityParam; data?: HomepageData }) {
  const all = (data?.activities ?? []).filter(activity => activity.city === city && activity.offeringState === "active" && activity.kidsFamily && !activity.adultThemed);
  const wheelClub = city === "chicago" ? groupChicagoWheelClub(all) : undefined;
  const activities = [...all.filter(activity => !wheelClub?.bookingVariantIds?.includes(activity.appointmentTypeId)), ...(wheelClub ? [wheelClub] : [])];
  activities.sort((a,b) => (a.nextAvailability ? Date.parse(a.nextAvailability) : Infinity) - (b.nextAvailability ? Date.parse(b.nextAvailability) : Infinity) || a.title.localeCompare(b.title));
  const cleanTitle = (title: string) => title.replace(/&(?:amp;)+/g, "&");
  const booking = (activity: HomepageActivity) => activity.bookingUrl
    ? <KidsLink href={activity.bookingUrl} city={city} className={styles.button}>{activity.isSeries ? "Enroll in course" : "View dates & book"}</KidsLink>
    : <a href="mailto:support@colorcocktailfactory.com" className={styles.secondary}>Ask about booking</a>;
  return <section id="classes" className={styles.section}><h2>Choose a class and book</h2><p>Current public kids and family workshops in {STUDIO_LOCATIONS[city].label}. Prices and dates come from our booking system. All kids classes are alcohol-free.</p>
    {data?.catalogState !== "verified" ? <p>We cannot retrieve the current class catalog right now. Please contact the studio for assistance.</p> : activities.length === 0 ? <p>No public kids classes are currently listed for this studio. Contact us for details.</p> : <div className={styles.grid}>
      {activities.map(activity => <article key={activity.key} className={styles.card}><span className={styles.tag}>{activity.isSeries ? "Class series" : "Kids & families"}</span>
        <h3>{cleanTitle(activity.title)}</h3><p><strong>{priceLabel(activity)}</strong> · Alcohol-free</p><p>{activity.description}</p>
        {activity.listingDescription && activity.listingDescription !== activity.description && <details><summary>Class details &amp; what is included</summary><p>{activity.listingDescription}</p></details>}
        {activity.bookingVariants?.length ? <div><p><strong>Choose your course dates:</strong></p>{activity.bookingVariants.map(variant => <p key={variant.appointmentTypeId}>{cleanTitle(variant.acuityTitle)} · {priceLabel(variant)} {booking(variant)}</p>)}</div> : <p className={styles.note}>{activity.nextAvailability ? formatNextSession(activity) : activity.isSeries ? "See course dates in Acuity." : activity.availabilityState === "empty-window" ? "No open dates in the current website window. Check Acuity for later dates." : "Check current availability in Acuity."}</p>}
        <div className={styles.actions}>{booking(activity)}</div>
      </article>)}
    </div>}
  </section>;
}

export function KidsCityPage({ city, birthday, data }: { city: CityParam; birthday: boolean; data?: HomepageData }) {
  const location = STUDIO_LOCATIONS[city];
  const title = `Kids Pottery ${birthday ? "Birthday Parties" : "Classes"} in ${location.label}`;
  const path = `/${city}/kids-${birthday ? "birthday-parties" : "pottery-classes"}`;
  const faq = birthday ? [
    { q: "How do we reserve a birthday date?", a: "Send your preferred date, children’s ages, group size and project choice. Our team will follow up with availability and a quote. Sending an inquiry does not reserve a date. Your written confirmation will explain payment, cancellation and rescheduling terms." },
    { q: "Can we bring cake or snacks?", a: "Tell us your food and cake plans in the inquiry. We’ll confirm the space, timing, setup and cleanup arrangements with your quote. Kids sessions are alcohol-free." },
    { q: "What do the birthday packages cost?", a: "Both studios offer a $350 regular pottery party for up to 10 children, with pieces taken home unfired, or a $450 party with firing for up to 10 pieces total. The firing limit is 10 pieces per party, not 10 pieces per child. Larger groups and extra pieces require a separate quote." },
    { q: "What happens to our birthday pottery?", a: "With the $350 regular package, children take their pieces home unfired. Unfired clay is fragile and is not food-safe. With the $450 package, up to 10 pieces total stay at the studio for firing and later pickup, usually around three weeks. Ask us about glazing options and the pickup date before booking." },
    { q: "What else is confirmed before booking?", a: "More than 10 children or more than 10 pieces to fire? Ask for a separate quote. Party duration, project suitability, caregiver arrangements and availability are confirmed before booking." },
    ...sharedFaq.slice(1),
  ] : [
    { q: "Are kids classes open for booking?", a: "Choose a published class above to view dates and enroll directly in Acuity. Booking availability and the final price are confirmed at checkout." },
    ...sharedFaq,
  ];
  return <div className={styles.page}><main id="main-content" tabIndex={-1} className={styles.inner}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Kids & Birthdays", item: "https://colorcocktailfactory.com/kids" }, { "@type": "ListItem", position: 2, name: title, item: `https://colorcocktailfactory.com${path}` }] }) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) }) }} />
    <section className={styles.hero}><div><p className={styles.eyebrow}>{city === "chicago" ? "Chicago · Pilsen" : "Eugene · Oregon"} · {birthday ? "Birthday inquiries open" : "Kids & family classes"}</p><h1>{birthday ? "Every Kid Makes a Masterpiece" : title}</h1><p className={styles.lede}>{birthday ? city === "chicago" ? "A little clay. A lot of imagination. Gather their friends for a pottery birthday in Chicago’s Pilsen neighborhood and create something one of a kind, with plenty of laughs along the way." : "A little clay. A lot of imagination. Gather their friends for a pottery birthday in Eugene, Oregon and create something one of a kind, with plenty of laughs along the way." : city === "chicago" ? "Curious about the pottery wheel? Our kids sessions in Pilsen introduce clay, tools and shaping through guided practice, one small project at a time." : "Give the school week a creative pause. Our kids wheel sessions in Eugene introduce working with clay, with time to practice, experiment and see what takes shape."}</p>{birthday && <p className={styles.packageSummary}><strong>Kids pottery birthday parties from $350</strong><span>Beginner-friendly · Clay, tools and instruction included</span></p>}<div className={styles.actions}><KidsLink href={birthday ? "#inquiry" : "#classes"} city={city} className={styles.button}>{birthday ? "Request a Birthday Date" : "Find a class & book"}</KidsLink><KidsLink href={`/${city}/kids-${birthday ? "pottery-classes" : "birthday-parties"}`} city={city} className={styles.secondary}>{birthday ? "Explore Kids Classes" : "Plan a Birthday Party"}</KidsLink></div><p className={styles.note}>{location.address}</p></div><StudioPhoto city={city} birthday={birthday} /></section>
    {birthday ? <section id="packages" className={styles.section}><h2>A birthday full of imagination</h2><p>Make playful clay creatures or explore the pottery wheel with friendly guidance.</p><div className={styles.card}><ul><li>Dream up a project with personality</li><li>Create and laugh with friends</li><li>Clay, tools and instruction included</li></ul><div className={styles.actions}><KidsLink href="#inquiry" city={city} className={styles.button}>Request a Birthday Date</KidsLink></div></div></section> : <KidsClassCatalog city={city} data={data} />}
    <section id="inquiry" className={`${styles.section} ${styles.split}`}><div><p className={styles.eyebrow}>{location.label} studio</p><h2>{birthday ? "Let’s plan a birthday they’ll remember." : "Questions before booking?"}</h2><p>{birthday ? "Tell us about your birthday maker and their friends. We’ll help you plan a playful pottery celebration full of imagination." : "Contact the studio if you have questions about age suitability, accessibility or class availability. Reserve seats directly through the class listing above."}</p><p><strong>{location.address}</strong></p><p>For arrival, parking or accessibility questions, email <a className="underline" href="mailto:support@colorcocktailfactory.com">support@colorcocktailfactory.com</a>.</p><p className={styles.note}>Looking in the other city? <Link className="underline" href={`/${city === "chicago" ? "eugene" : "chicago"}/kids-${birthday ? "birthday-parties" : "pottery-classes"}`}>Switch to {city === "chicago" ? "Eugene" : "Chicago"}</Link>.</p></div>{birthday && <KidsInquiryForm city={city} birthday={birthday} />}</section>
    <section className={`${styles.section} ${styles.faq}`}><h2>{birthday ? "Good to know" : "Useful things for parents."}</h2>{faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</section>
  </main><FamilyFooter /></div>;
}
