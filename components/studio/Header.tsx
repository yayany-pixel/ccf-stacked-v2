"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { trackCitySelection } from "@/lib/analytics";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { STUDIO_PHONE } from "@/lib/studio/proof";
import type { MenuLink } from "@/lib/studio/menu";
import type { StudioCity } from "@/lib/studio/schedule";
import { Logo } from "./Logo";
import styles from "./Header.module.css";

export default function Header({ city, links, home = false }: { city: StudioCity; links: MenuLink[]; home?: boolean }) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const close = (except?: Element | null) => header.current?.querySelectorAll("details[open]").forEach(item => { if (item !== except) item.removeAttribute("open"); });
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest("a") || !header.current?.contains(target)) close();
      else if (target.closest("summary")) close(target.closest("details"));
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const open = header.current?.querySelector<HTMLElement>("details[open] > summary");
      close();
      open?.focus();
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("click", click); document.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { if (home) try { localStorage.setItem("preferredCity", city); } catch { /* private window */ } }, [home, city]);
  const other = city === "chicago" ? "eugene" : "chicago";
  return (
    <header ref={header} className={home ? styles.header : `${styles.header} ${styles.bordered}`}>
      <Link href={city === "eugene" ? "/eugene" : "/"} prefetch={false} className={styles.wordmark} aria-current={home ? "page" : undefined}>{!home && <Logo square={1} />}Color Cocktail Factory</Link>
      <nav className={styles.wideNav} aria-label="Main">{links.slice(0, 5).map(link => <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>)}</nav>
      <details className={styles.cityMenu}>
        <summary>{STUDIO_LOCATIONS[city].label}</summary>
        <div><p>You are looking at {STUDIO_LOCATIONS[city].label}.</p>
          <a href={other === "eugene" ? "/eugene" : "/"} onClick={() => trackCitySelection({ city: other, previous_city: city, placement: "header", selection_source: "city_toggle" })}>Go to {other === "eugene" ? "Eugene, Oregon" : "Chicago"}</a></div>
      </details>
      <details className={styles.menu}>
        <summary aria-label="Menu"><span /><span /><span /></summary>
        <nav aria-label="Menu">
          {links.map(link => <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>)}
          <a href={STUDIO_PHONE.href}>{STUDIO_PHONE.shown}</a>
        </nav>
      </details>
    </header>
  );
}
