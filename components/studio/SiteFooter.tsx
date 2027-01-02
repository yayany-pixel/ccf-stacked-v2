import Link from "next/link";
import NewsletterSignup from "@/components/NewsletterSignup";
import PrivacyPreferencesButton from "@/components/PrivacyPreferencesButton";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/studio/proof";
import { Logo } from "./Logo";
import styles from "./SiteFooter.module.css";

/** Every section of the site stays one tap from every page, as it was before. */
const LINKS: { title: string; links: [href: string, label: string][] }[] = [
  { title: "Classes", links: [
    ["/activities", "All activities"], ["/collections", "Class collections"], ["/events", "Upcoming events"], ["/wheel-throwing-series", "Wheel throwing series"],
    ["/kids", "Kids classes and parties"], ["/gift-cards", "Gift cards"],
  ] },
  { title: "Groups", links: [
    ["/private-events", "Private events"], ["/team-building", "Team building"], ["/birthday-parties", "Birthday parties"], ["/bachelorette-parties", "Bachelorette parties"], ["/group-pricing", "Adult group pricing"],
  ] },
  { title: "Studio", links: [
    ["/", "Chicago, Pilsen"], ["/eugene", "Eugene, Oregon"], ["/author/yahya-moosavi", "Yahya, our founder"], ["/blog", "Journal"], ["/teach", "Teach with us"],
  ] },
];

export default function SiteFooter() {
  const { chicago, eugene } = STUDIO_LOCATIONS;
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <Logo square={5} className={styles.logo} line="#ffffff" left="#15141a" right="#15141a" pot="#ffc629" wheel="#15141a" />
        <p className={styles.motto}>The future is handmade...</p>
      </div>
      <nav aria-label="Footer" className={styles.links}>
        {LINKS.map(group => <div key={group.title}><h2>{group.title}</h2><ul>{group.links.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul></div>)}
      </nav>
      <NewsletterSignup />
      <div className={styles.end}>
        <p>{chicago.address}<br />{eugene.address}</p>
        <p><a href={STUDIO_PHONE.href}>{STUDIO_PHONE.shown}</a><a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a></p>
        <p><a href="https://www.instagram.com/colorcocktailfactory" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://www.facebook.com/colorcocktailfactory" target="_blank" rel="noopener noreferrer">Facebook</a><PrivacyPreferencesButton /></p>
        <p>© {new Date().getFullYear()} Color Cocktail Factory</p>
      </div>
    </footer>
  );
}
