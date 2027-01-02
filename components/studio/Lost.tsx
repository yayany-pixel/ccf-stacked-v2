import { LOGO } from "@/lib/studio/pixels";
import { INK } from "./Logo";
import styles from "./Lost.module.css";

/** Two dinosaurs, a shelf just out of reach, and very short arms. */
export default function Lost({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main id="main-content" tabIndex={-1} className={styles.lost}>
      <div className={styles.scene} aria-hidden="true">
        <svg viewBox="0 0 79 60" shapeRendering="crispEdges">
          <path fill={INK.ink} d="M14 13h51v2h-51zM18 15h2v4h-2zM59 15h2v4h-2z" />
          <g transform="translate(13 -11)"><path fill={INK.green} d={LOGO.pot} /><path fill={INK.ink} d="M25 22h1v2h-1zM33 22h1v2h-1zM26 21h1v1h-1zM32 21h1v1h-1zM27 20h5v1h-5zM26 24h1v-7h1v4h-1z" /></g>
          <g transform="translate(10 24)"><path fill={INK.yellow} d={LOGO.left} /><path fill={INK.blue} d={LOGO.right} /><path fill={INK.ink} d={LOGO.line} /></g>
        </svg>
      </div>
      <div className={styles.words}><h1>{title}</h1>{children}</div>
    </main>
  );
}
