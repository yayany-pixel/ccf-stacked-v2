import type { Metadata } from "next";
import Link from "next/link";
import InterestForm from "./InterestForm";
import styles from "./popups.module.css";

export const metadata: Metadata = {
  title: "Café & Bar Pop-Ups in Chicagoland | Color Cocktail Factory",
  description: "Explore Coffee & Clay workshops at neighborhood cafés. Sign up for a workshop and enjoy a free drink on us. Get updates on new Chicagoland dates.",
  alternates: { canonical: "https://colorcocktailfactory.com/chicago/pop-ups" },
};

export default function PopUpsPage() {
  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.inner}>
        <Link href="/chicago" className={styles.back}>Color Cocktail Factory · Chicago</Link>
        <header><h1>Café &amp; Bar Pop-Ups</h1>
          <p>Hands-on art workshops at neighborhood cafés and bars around Chicagoland.</p>
        </header>
        <section className={styles.feature} aria-labelledby="coffee-clay">
          <div className={styles.photo} role="img" aria-label="Cup creations from Color Cocktail Factory" />
          <div className={styles.story}>
            <h2 id="coffee-clay">Coffee &amp; Clay</h2>
            <p>Settle in with a friend and design a pair of ceramic coasters to take home. We bring the supplies and guide you through the project.</p>
            <p><strong>Sign up for a Coffee &amp; Clay workshop and enjoy a free drink on us.</strong></p>
            <a className={styles.button} href="#dates">Get workshop updates</a>
          </div>
        </section>
        <div className={styles.columns}>
          <section id="dates"><h2>Get the first dates</h2>
            <p>Dates and venues are coming soon. Join the interest list to hear when booking opens near you.</p>
            <InterestForm />
          </section>
          <section><h2>Host a workshop</h2>
            <p>Have a few tables to spare on a quiet shift? We handle bookings, materials, teaching, and cleanup. Tell us about your space.</p>
            <InterestForm host />
          </section>
        </div>
      </div>
    </main>
  );
}
