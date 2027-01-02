import Link from "next/link";
import SiteFooter from "@/components/studio/SiteFooter";
import styles from "@/components/studio/PartyBand.module.css";

/** Inner pages close with one way to bring a group, then the same footer as the homepage. */
export default function Footer() {
  return <>
    <section className={styles.band} aria-labelledby="party-band-title">
      <h2 id="party-band-title">Bring your own people.</h2>
      <p>Birthdays, teams, bachelorettes. Google, Ferrara, Rush University and the University of Chicago have all had groups here.</p>
      <Link href="/private-events" data-analytics-private-party="true">Plan a private party</Link>
    </section>
    <SiteFooter />
  </>;
}
