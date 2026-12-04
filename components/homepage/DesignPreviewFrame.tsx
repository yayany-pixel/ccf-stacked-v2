"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import PrivacyPreferences from "@/components/PrivacyPreferences";
import { OPEN_PRIVACY_EVENT } from "@/lib/privacy";
import styles from "./DesignPreviewFrame.module.css";

export default function DesignPreviewFrame({ width, view, city }: { width: number; view: string; city: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(view === "desktop" ? 2600 : 7600);
  const frameCleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => frameCleanup.current?.(), []);
  function fitFrame() {
    frameCleanup.current?.();
    const document = frame.current?.contentDocument;
    const frameWindow = frame.current?.contentWindow;
    const body = document?.querySelector<HTMLElement>(".cobalt-home");
    if (!body || !document || !frameWindow) return;
    // The outer page scrolls the full design. Never let an inner scrollbar
    // subtract from the exact responsive viewport advertised in the toolbar.
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const update = () => setHeight(Math.ceil(Math.max(body.scrollHeight, body.getBoundingClientRect().height)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(body);
    // The design frame demonstrates selection; class pages open at full size.
    const leaveFrame = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest("a");
      const href = anchor?.getAttribute("href");
      if (anchor && href && !href.startsWith("#")) anchor.target = "_top";
    };
    // A dialog centered in a full-height iframe can be far outside the outer
    // viewport. Keep the real cookie controls in the review window instead.
    const openPrivacy = () => window.dispatchEvent(new Event(OPEN_PRIVACY_EVENT));
    body.addEventListener("click", leaveFrame, { capture: true });
    frameWindow.addEventListener(OPEN_PRIVACY_EVENT, openPrivacy);
    frameCleanup.current = () => {
      observer.disconnect();
      body.removeEventListener("click", leaveFrame, { capture: true });
      frameWindow.removeEventListener(OPEN_PRIVACY_EVENT, openPrivacy);
    };
  }
  return <main className={styles.reviewSurface} style={{ minHeight: "100vh", background: "#e8edf2", color: "#183459", padding: "24px 24px 40px", minWidth: width + 48, fontFamily: "system-ui, sans-serif" }}>
    <header style={{ width, margin: "0 auto 20px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
      <div><p style={{ fontSize: 11, letterSpacing: ".15em", margin: "0 0 4px" }}>COLOR COCKTAIL FACTORY</p><h1 style={{ fontFamily: "Georgia, serif", fontSize: 25, margin: 0 }}>Cobalt &amp; Clay</h1><p style={{ fontSize: 11, margin: "7px 0 0", color: "#536b86" }}>Homepage design review · {width}px · {city === "chicago" ? "Chicago" : "Eugene"}</p></div>
      <nav aria-label="Preview size" style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12 }}>{["desktop", "tablet", "mobile"].map(size => <Link key={size} href={`/design-preview?view=${size}&city=${city}`} aria-current={view === size ? "page" : undefined} style={{ padding: "8px 13px", border: "1px solid #a3b4ca", borderRadius: 20, background: view === size ? "#254c88" : "#f8fafc", color: view === size ? "white" : "#254c88" }}>{size[0].toUpperCase() + size.slice(1)}</Link>)}<a href={`/?city=${city}`} style={{ padding: "8px 0", textDecoration: "underline", textUnderlineOffset: 4 }}>Open homepage ↗</a></nav>
    </header>
    <iframe key={`${width}:${city}`} ref={frame} title={`${width}px ${city} homepage preview`} src={`/design-preview/frame?city=${city}`} width={width} height={height} scrolling="no" onLoad={fitFrame} style={{ display: "block", boxSizing: "content-box", margin: "auto", border: 0, outline: "1px solid #cdd7e2", borderRadius: view === "desktop" ? 8 : 18, background: "#fcfbf7", boxShadow: "0 9px 40px #18345912" }} />
    <div className={styles.privacy}><PrivacyPreferences /></div>
  </main>;
}
