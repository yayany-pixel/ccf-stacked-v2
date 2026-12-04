"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function DesignPreviewFrame({ width, view, city }: { width: number; view: string; city: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(view === "desktop" ? 2600 : 7600);
  const observer = useRef<ResizeObserver | null>(null);
  useEffect(() => () => observer.current?.disconnect(), []);
  function fitFrame() {
    observer.current?.disconnect();
    const body = frame.current?.contentDocument?.querySelector<HTMLElement>(".cobalt-home");
    if (!body) return;
    const update = () => setHeight(Math.ceil(body.scrollHeight));
    update();
    observer.current = new ResizeObserver(update);
    observer.current.observe(body);
    // The design frame demonstrates selection; class pages open at full size.
    body.addEventListener("click", event => {
      const anchor = (event.target as HTMLElement).closest("a");
      const href = anchor?.getAttribute("href");
      if (anchor && href && !href.startsWith("#")) anchor.target = "_top";
    }, { capture: true });
  }
  return <main style={{ minHeight: "100vh", background: "#e8edf2", color: "#183459", padding: "24px 24px 40px", minWidth: width + 48, fontFamily: "system-ui, sans-serif" }}>
    <header style={{ width, margin: "0 auto 20px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", gap: 14 }}>
      <div><p style={{ fontSize: 11, letterSpacing: ".15em", margin: "0 0 4px" }}>COLOR COCKTAIL FACTORY</p><h1 style={{ fontFamily: "Georgia, serif", fontSize: 25, margin: 0 }}>Cobalt &amp; Clay</h1><p style={{ fontSize: 11, margin: "7px 0 0", color: "#536b86" }}>Homepage design review · {width}px · {city === "chicago" ? "Chicago" : "Eugene"}</p></div>
      <nav aria-label="Preview size" style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12 }}>{["desktop", "tablet", "mobile"].map(size => <Link key={size} href={`/design-preview?view=${size}&city=${city}`} aria-current={view === size ? "page" : undefined} style={{ padding: "8px 13px", border: "1px solid #a3b4ca", borderRadius: 20, background: view === size ? "#254c88" : "#f8fafc", color: view === size ? "white" : "#254c88" }}>{size[0].toUpperCase() + size.slice(1)}</Link>)}<a href={`/?city=${city}`} style={{ padding: "8px 0", textDecoration: "underline", textUnderlineOffset: 4 }}>Open homepage ↗</a></nav>
    </header>
    <iframe key={`${width}:${city}`} ref={frame} title={`${width}px ${city} homepage preview`} src={`/design-preview/frame?city=${city}`} width={width} height={height} onLoad={fitFrame} style={{ display: "block", margin: "auto", border: "1px solid #cdd7e2", borderRadius: view === "desktop" ? 8 : 18, background: "#fcfbf7", boxShadow: "0 9px 40px #18345912" }} />
  </main>;
}
