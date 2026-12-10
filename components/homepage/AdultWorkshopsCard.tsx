"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CeramicIllustration from "./CeramicIllustration";
import styles from "../HomePageClient.module.css";

/** Neutral category entry, never an individual workshop or a price. */
export default function AdultWorkshopsCard({ city }: { city?: string }) {
  const params = new URLSearchParams({ audience: "adults" });
  if (city && city.toLowerCase() !== "all") params.set("city", city);
  return <article className={styles.card} data-adult-collection-card>
    <Link href={`/events?${params.toString()}`} prefetch={false} data-click-id="adult-workshop-collection" aria-label="Explore adult workshops">
      <div className={styles.cardPhoto}>
        <div className={styles.photoLink} style={{ display: "grid", placeItems: "center", background: "#f4f1e7", color: "#254c88" }}>
          <div style={{ width: "48%", maxWidth: 140 }}><CeramicIllustration kind="studio" /></div>
        </div>
      </div>
      <div className={styles.cardBody}>
        <p className={styles.cardCategory}>Adults only</p>
        <h3>Adult Workshops</h3>
        <p className={styles.cardDescription}>Explore our specialty creative experiences. Check individual age requirements before booking.</p>
        <span className={styles.cardButton}>Explore workshops <ArrowRight size={16} aria-hidden="true" /></span>
      </div>
    </Link>
  </article>;
}
