import Image from "next/image";
import { WORKSHOP_ORGANIZATIONS } from "@/lib/collaborations";
import styles from "./FooterCollaborations.module.css";

/** Who has brought a group. Shown where somebody is deciding whether to bring theirs. */
export default function FooterCollaborations() {
  return (
    <section id="our-collaborations" className={styles.teams} aria-labelledby="collaborations-heading">
      <h2 id="collaborations-heading">They brought their people</h2>
      <p>Teams and groups from these organizations have booked at Color Cocktail Factory.</p>
      <ul>{WORKSHOP_ORGANIZATIONS.map(team => (
        <li key={team.name}><a href={team.homepage} target="_blank" rel="noopener noreferrer" aria-label={`${team.name}${team.detail ? `, ${team.detail}` : ""} (opens in a new tab)`}>
          <span data-dark={team.darkLogoBackground || undefined}><Image src={`/images/collaborations/${team.logo}`} alt="" width={180} height={64} unoptimized /></span>{team.name}</a></li>
      ))}</ul>
    </section>
  );
}
