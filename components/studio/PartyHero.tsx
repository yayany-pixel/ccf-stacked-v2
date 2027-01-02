import Image from "next/image";
import Link from "next/link";
import PartyRequest from "@/components/homepage/PartyRequest";
import { STUDIO_PHONE } from "@/lib/studio/proof";
import styles from "./PartyHero.module.css";

/**
 * The top of every page for groups: the picture, what it is, and the four
 * questions the studio needs answered. The form used to sit seven screens down.
 */
export default function PartyHero({ title, children, facts, photo, links = [], placement, cities, form = "Ask about a date" }: {
  title: string; children: React.ReactNode; facts: string[]; photo: { src: string; w: number; h: number; alt: string; pos?: string };
  links?: { href: string; label: string }[]; placement: string; cities?: string[]; form?: string;
}) {
  return (
    <section className={styles.hero} aria-labelledby="party-hero-title">
      <div className={styles.photo}><Image src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} priority sizes="(min-width: 1000px) 50vw, 100vw" style={{ objectPosition: photo.pos }} /></div>
      <div className={styles.words}>
        <h1 id="party-hero-title">{title}</h1>
        <p>{children}</p>
        <ul>{facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
        <p className={styles.links}>{links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<a href={STUDIO_PHONE.href}>Call {STUDIO_PHONE.shown}</a></p>
      </div>
      <div className={styles.form}><PartyRequest city="Chicago" cities={cities} title={form} text="Roughly is fine. We’ll email you about availability." placement={placement} /></div>
    </section>
  );
}
