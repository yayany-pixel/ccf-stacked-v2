import Image from "next/image";
import Link from "next/link";
import type { CityParam } from "@/lib/config";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { kidsPagePhoto, KIDS_SCHEDULE } from "@/lib/kids";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/structuredData";
import type { StudioSchedule } from "@/lib/studio/schedule";
import { KidsLink } from "./KidsLink";
import KidsInquiryForm from "./KidsInquiryForm";
import KidsNow from "./KidsNow";
import styles from "./Kids.module.css";

function StudioPhoto({ city, birthday = false }: { city?: CityParam; birthday?: boolean }) {
  const photo = kidsPagePhoto(city, birthday);
  return <figure><div className={photo.wide ? `${styles.photo} ${styles.wideClassPhoto}` : styles.photo}><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} priority sizes="(max-width: 760px) 100vw, 50vw" /></div><figcaption className={styles.caption}>{photo.caption}</figcaption></figure>;
}
function FinishedBowlPhoto() {
  return <figure className={styles.bowlPhoto}><Image src="/images/classes/chicago-kids-bowl-on-bat.jpg" alt="A child holding a freshly thrown clay bowl on a pottery bat, with their face outside the frame" width={1536} height={1024} sizes="(max-width: 760px) 100vw, 50vw" /></figure>;
}
function KidsWheelPhotos() {
  return <div className={styles.cardPhotos} role="region" aria-label="Kids wheel throwing photos. Scroll for the second image." tabIndex={0}><figure><Image src="/images/classes/chicago-kids-wheel-throwing.webp" alt="Four children practicing at pottery wheels in a spacious studio" width={1774} height={887} sizes="(max-width: 760px) 100vw, 50vw" /></figure><FinishedBowlPhoto /></div>;
}
const sharedFaq = [
  { q: "What happens to the pottery after the session?", a: "Your quote or class listing will explain the materials and finishing options. Kiln firing and glazing are additional unless your written kids package explicitly includes them. Fired pottery needs a later pickup, usually around three weeks. Unfired clay is fragile and is not food-safe; air-dry projects are decorative. A finished wheel-thrown piece is not guaranteed from a first session." },
  { q: "Do parents stay?", a: "Please plan for a parent or guardian to stay unless our team has confirmed a different arrangement for your session. Tell us how many adults will attend and whether they would like to participate so we can confirm space and any added cost." },
  { q: "What should children wear?", a: "Choose comfortable clothes that can get messy and closed-toe shoes. Tie back long hair and keep loose jewelry away from the wheel. Our team will explain how to use the materials and equipment." },
  { q: "Can you help us choose an age-appropriate project?", a: "Yes. Share the children’s age range and any access or support questions with the studio. Handbuilding is a starting point for younger makers, while wheel sessions involve more guided practice. The team will confirm the project, wheel setup and suitability before you pay." },
];

/** `open` holds the studios that have children's classes on sale in Acuity right now. */
export function KidsHub({ open }: { open: StudioSchedule[] }) {
  const chicago = open.some(schedule => schedule.city === "chicago"), any = open.length > 0;
  return <div className={styles.page}><main id="main-content" tabIndex={-1} className={styles.inner}>
    <section className={styles.hero}><div><p className={styles.eyebrow}>Chicago &amp; Eugene · Kids &amp; families</p><h1>Big ideas.<br /><em>Little hands.</em></h1><p className={styles.lede}>A birthday full of clay creatures. A first spin on the pottery wheel. A little time to make something completely their own.</p><div className={styles.actions}>{any ? <><KidsLink href="#book-now" className={styles.button}>See open classes</KidsLink><KidsLink href="#birthdays" className={styles.secondary}>Plan a birthday party</KidsLink></> : <><KidsLink href="#birthdays" className={styles.button}>Plan a birthday party</KidsLink><KidsLink href="#classes" className={styles.secondary}>Kids classes</KidsLink></>}</div>{!any && <p className={styles.note}>Birthday inquiries are open. New class dates are coming soon.</p>}</div><StudioPhoto /></section>
    {any && <div className={styles.now}>{open.map(schedule => <KidsNow key={schedule.city} schedule={schedule} />)}</div>}
    <section id="choose-city" className={styles.section}><p className={styles.eyebrow}>Choose the experience, then your city</p><h2>Made for your kind of celebration.</h2><p>Start with a birthday party or a weekly class. Each city has its own details, local times and inquiry form.</p>
      <div className={styles.grid}>
        <article id="birthdays" className={styles.card}><span className={styles.tag}>Birthday parties</span><h3>A little clay.<br />A lot of imagination.</h3><p>Gather friends for clay creatures or a guided introduction to the wheel. Packages for up to 10 children: $350 regular, or $450 with firing for up to 10 pieces total. Tell us their ages and preferred date to get started.</p><div className={styles.actions}><KidsLink href="/chicago/kids-birthday-parties" city="chicago" className={styles.button}>Chicago birthdays</KidsLink><KidsLink href="/eugene/kids-birthday-parties" city="eugene" className={styles.secondary}>Eugene birthdays</KidsLink></div></article>
        <article id="classes" className={styles.card}><span className={styles.tag}>{any ? "Kids classes" : "Classes coming soon"}</span><h3>Give the school week<br />a creative pause.</h3><p>{chicago ? "A first spin on the wheel, a four-week wheel club, and clay for a parent and a child. Chicago is open for booking. Eugene is planning its first classes." : "Explore a first spin on the wheel and playful handbuilding. See the proposed schedule and ask for local class announcements."}</p><div className={styles.actions}><KidsLink href="/chicago/kids-pottery-classes" city="chicago" className={styles.button}>Chicago kids classes</KidsLink><KidsLink href="/eugene/kids-pottery-classes" city="eugene" className={styles.secondary}>Eugene kids classes</KidsLink></div></article>
      </div>
    </section>
    <section className={styles.section}><h2>Room to try. Room to invent.</h2><div className={styles.grid}><article className={styles.card}><h3>Clay Creatures</h3><p>Pinch, shape and add a little personality. Animal faces, tiny creatures and imaginative shapes are starting points for younger makers.</p><p className={styles.note}>Suggested starting ages: 5–8, with a caregiver. Project suitability is confirmed with the studio.</p></article><article className={styles.card}><h3>Kids Wheel Throwing</h3><KidsWheelPhotos /><p>Discover how clay moves on the wheel, learn the basics and practice shaping a small piece with guidance.</p><p className={styles.note}>Suggested starting ages: 9–13. Ask about the wheel setup and finishing options for your session.</p></article></div></section>
  </main></div>;
}

function EugeneKidsClasses() {
  const studio = STUDIO_LOCATIONS.eugene;
  const schedule = KIDS_SCHEDULE.eugene;
  const title = "Kids Pottery Classes in Eugene, Oregon";
  const updatesEmail = "mailto:support@colorcocktailfactory.com?subject=Eugene%20kids%20pottery%20class%20updates";
  const faq = [
    { q: "When can I book a Eugene kids pottery class?", a: "Enrollment is still in planning. Please email us for updates. We’ll confirm dates, prices, and what’s included before registration opens." },
    { q: "Does a parent or caregiver stay for class?", a: "Plan for a parent or caregiver to stay. For Clay Creatures, the proposed class includes a caregiver. Check with us about participation and space before enrolling." },
    { q: "Can kids take their clay projects home?", a: "Unfired clay can be taken home as a decorative piece. If kiln firing is available for your session, we’ll explain the cost and pickup timing before you book." },
    { q: "What should my child wear?", a: "Wear comfortable clothes that can get clay on them and closed-toe shoes. Tie back long hair for wheel throwing." },
  ];

  return (
    <div className={styles.page}>
      <main id="main-content" tabIndex={-1} className={styles.inner}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
          { name: "Eugene Studio", url: "https://colorcocktailfactory.com/eugene" },
          { name: title, url: "https://colorcocktailfactory.com/eugene/kids-pottery-classes" },
        ])) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq)) }} />

        <section className={styles.hero}>
          <div>
            <h1>{title}</h1>
            <p className={styles.lede}>We’re planning beginner wheel throwing and clay handbuilding for children at our Eugene studio. Explore the two classes and get in touch for updates when enrollment opens.</p>
            <div className={styles.actions}>
              <a href="#inquiry" className={styles.button}>Get Eugene class updates</a>
              <a href="/eugene/kids-birthday-parties" className={styles.secondary}>Eugene pottery birthdays</a>
            </div>
            <p className={styles.note}>{studio.address}</p>
          </div>
          <StudioPhoto city="eugene" />
        </section>

        <section className={styles.section}>
          <h2>After-school wheel throwing and weekend clay</h2>
          <p>These are proposed classes. The Eugene studio will confirm start dates, prices, and registration details once the schedule is ready.</p>
          <div className={styles.grid}>
            <article className={styles.card}>
              <h3>Kids wheel throwing</h3>
              <p>Suggested ages 9–13. In this 90-minute beginners’ class, kids will learn how to center clay and try shaping a small piece on the wheel with help from the instructor.</p>
              <p><strong>Proposed time</strong><br />{schedule.day}, {schedule.time} {studio.timeZoneLabel}</p>
            </article>
            <article className={styles.card}>
              <h3>Clay Creatures handbuilding</h3>
              <p>Suggested ages 5–8 with a caregiver. Younger makers can pinch and press clay by hand to make a creature, then give it features and texture.</p>
              <p><strong>Time under consideration</strong><br />Saturdays, 10:00–11:00 AM {studio.timeZoneLabel}</p>
            </article>
          </div>
        </section>

        <section id="inquiry" className={`${styles.section} ${styles.split}`}>
          <div>
            <h2>Get updates for your child’s age group</h2>
            <p>Have a parent or caregiver email the studio with the child’s age range and the class you’re interested in. We can also answer questions about participation, accessibility, or what to bring.</p>
            <a className={styles.button} href={updatesEmail}>Email the Eugene studio</a>
          </div>
          <div className={styles.card}>
            <h3>Find the Eugene studio</h3>
            <p>{studio.streetAddress}<br />{studio.addressLocality}, {studio.addressRegion} {studio.postalCode}</p>
            <p><a className="underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`}>Get directions</a></p>
            <p><a className="underline" href="/eugene">See all Eugene studio classes</a></p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.faq}`}>
          <h2>Questions from parents and caregivers</h2>
          {faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
        </section>
      </main>
    </div>
  );
}

/** `open` is the live schedule of this studio's children's classes, when there are any. */
export function KidsCityPage({ city, birthday, open = null }: { city: CityParam; birthday: boolean; open?: StudioSchedule | null }) {
  if (city === "eugene" && !birthday && !open) return <EugeneKidsClasses />;

  const location = STUDIO_LOCATIONS[city];
  const schedule = KIDS_SCHEDULE[city];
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
    { q: "Are kids classes open for booking?", a: open ? `Yes. Every open date in ${location.label} is on this page with its price and ages, and each time opens the booking page. If none of them suits you, leave your details below and we will write when new dates are added.` : `We are collecting interest for the ${location.label} program. ${schedule.day}, ${schedule.time} ${schedule.zone} is the proposed wheel-class schedule. Start dates, instructors and prices will be confirmed before enrollment opens. Request updates below; this does not reserve a seat.` },
    ...sharedFaq,
  ];
  return <div className={styles.page}><main id="main-content" tabIndex={-1} className={styles.inner}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Kids & Birthdays", item: "https://colorcocktailfactory.com/kids" }, { "@type": "ListItem", position: 2, name: title, item: `https://colorcocktailfactory.com${path}` }] }) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) }) }} />
    <section className={styles.hero}><div><p className={styles.eyebrow}>{city === "chicago" ? "Chicago · Pilsen" : "Eugene · Oregon"} · {birthday ? "Birthday inquiries open" : open ? "Open for booking" : "New classes coming soon"}</p><h1>{birthday ? "Every Kid Makes a Masterpiece" : title}</h1><p className={styles.lede}>{birthday ? city === "chicago" ? "A little clay. A lot of imagination. Gather their friends for a pottery birthday in Chicago’s Pilsen neighborhood and create something one of a kind, with plenty of laughs along the way." : "A little clay. A lot of imagination. Gather their friends for a pottery birthday in Eugene, Oregon and create something one of a kind, with plenty of laughs along the way." : open ? "Curious about the pottery wheel? An instructor shows them how to start, slow and stop it, then helps them shape something small. There is clay for younger makers and a grown-up too." : city === "chicago" ? "Curious about the pottery wheel? Our planned kids sessions in Pilsen introduce clay, tools and shaping through guided practice, one small project at a time." : "Give the school week a creative pause. Our planned kids wheel sessions in Eugene introduce working with clay, with time to practice, experiment and see what takes shape."}</p>{birthday && <p className={styles.packageSummary}><strong>Kids pottery birthday parties from $350</strong><span>Beginner-friendly · Clay, tools and instruction included</span></p>}<div className={styles.actions}><KidsLink href={open ? "#book-now" : "#inquiry"} city={city} className={styles.button}>{birthday ? "Request a birthday date" : open ? "See open dates" : "Get class updates"}</KidsLink><KidsLink href={`/${city}/kids-${birthday ? "pottery-classes" : "birthday-parties"}`} city={city} className={styles.secondary}>{birthday ? "Kids classes" : "Plan a birthday party"}</KidsLink></div><p className={styles.note}>{location.address}</p></div><StudioPhoto city={city} birthday={birthday} /></section>
    {open && <div className={styles.now}><KidsNow schedule={open} /></div>}
    {birthday ? <section id="packages" className={styles.section}><h2>A birthday full of imagination</h2><p>Make playful clay creatures or explore the pottery wheel with friendly guidance.</p><div className={styles.card}><ul><li>Dream up a project with personality</li><li>Create and laugh with friends</li><li>Clay, tools and instruction included</li></ul><div className={styles.actions}><KidsLink href="#inquiry" city={city} className={styles.button}>Request a Birthday Date</KidsLink></div></div></section> : open ? <section className={styles.section}><h2>A first spin after school.</h2><p>Wheel classes are for ages 9 to 13, in a small group so there is room for individual help. A parent or guardian stays in the studio. The parent-and-child classes are made by two people together.</p>{city === "chicago" && <FinishedBowlPhoto />}</section> : <section className={styles.section}><h2>A first spin after school.</h2><p>We’re planning a small-group introduction for ages 9–13, beginning with six children so there’s room for individual help.</p>{city === "chicago" && <FinishedBowlPhoto />}<div className={styles.schedule}><span className={styles.tag}>Proposed schedule · Not yet bookable</span><strong>{schedule.day} · {schedule.time} {schedule.zone}</strong><p>{location.label} · 90-minute wheel session · Suggested ages 9–13</p><p className={styles.note}>Start date, instructor, wheel setup, price and finishing options will be confirmed before enrollment opens.</p></div><h3 className="text-xl">For younger makers</h3><p>Clay Creatures is also being planned for ages 5–8 with a caregiver. A Saturday 10:00–11:00 AM {schedule.zone} session is under consideration after the weekday pilot. Choose handbuilding on the updates form to tell us you’re interested.</p></section>}
    <section id="inquiry" className={`${styles.section} ${styles.split}`}><div><p className={styles.eyebrow}>{location.label} studio</p><h2>{birthday ? "Let’s plan a birthday they’ll remember." : open ? "No date that suits you?" : "Be first to hear about dates."}</h2><p>{birthday ? "Tell us about your birthday maker and their friends. We’ll help you plan a playful pottery celebration full of imagination." : open ? "Leave a parent or guardian’s contact details and tell us what would suit you. We write when a new class is added." : "Leave a parent or guardian’s contact details and tell us which project interests you. We’ll share the local schedule when it is ready."}</p><p><strong>{location.address}</strong></p><p>For arrival, parking or accessibility questions, email <a className="underline" href="mailto:support@colorcocktailfactory.com">support@colorcocktailfactory.com</a>.</p><p className={styles.note}>Looking in the other city? <Link className="underline" href={`/${city === "chicago" ? "eugene" : "chicago"}/kids-${birthday ? "birthday-parties" : "pottery-classes"}`}>Switch to {city === "chicago" ? "Eugene" : "Chicago"}</Link>.</p></div><KidsInquiryForm city={city} birthday={birthday} open={Boolean(open)} /></section>
    <section className={`${styles.section} ${styles.faq}`}><h2>{birthday ? "Good to know" : "Useful things for parents."}</h2>{faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</section>
  </main></div>;
}
