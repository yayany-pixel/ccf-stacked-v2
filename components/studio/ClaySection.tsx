import { Logo } from "./Logo";
import styles from "./studio.module.css";

export default function ClaySection() {
  return <section id="clay" className={styles.clay} aria-labelledby="clay-title" data-click-section="clay"><h2 id="clay-title">You started this one.</h2><Logo square={5} /></section>;
}
