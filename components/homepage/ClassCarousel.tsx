"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "../HomePageClient.module.css";

/** A native, single-row shelf. Links and disclosure controls keep their own keys. */
export default function ClassCarousel({ children, resetKey, count }: { children: ReactNode; resetKey: string; count: number }) {
  const shelf = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const updateEdges = () => {
    const node = shelf.current;
    if (node) setEdges({ start: node.scrollLeft <= 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 });
  };
  useEffect(() => {
    shelf.current?.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior });
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    if (shelf.current) observer.observe(shelf.current);
    return () => observer.disconnect();
  }, [resetKey, count]);
  const move = (direction: number) => {
    const node = shelf.current;
    if (!node) return;
    const card = node.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(node).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : node.clientWidth;
    node.scrollBy({ left: direction * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" as ScrollBehavior : "smooth" });
  };
  return <div>
    <div className={styles.shelfControls}>
      <p id="class-shelf-help">Swipe or scroll to explore {count} classes. Use arrow keys when the gallery is focused.</p>
      <div>
        <button type="button" data-click-id="previous-classes" aria-label="Previous classes" aria-controls="class-shelf" disabled={edges.start} onClick={() => move(-1)}><ArrowLeft size={20} aria-hidden="true" /></button>
        <button type="button" data-click-id="next-classes" aria-label="Next classes" aria-controls="class-shelf" disabled={edges.end} onClick={() => move(1)}><ArrowRight size={20} aria-hidden="true" /></button>
      </div>
    </div>
    <div ref={shelf} id="class-shelf" data-class-shelf className={styles.shelf} role="region" aria-label="Available classes" aria-describedby="class-shelf-help" tabIndex={0} onScroll={updateEdges} onKeyDown={event => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); }
      if (event.key === "Home" || event.key === "End") { event.preventDefault(); shelf.current?.scrollTo({ left: event.key === "Home" ? 0 : shelf.current.scrollWidth, behavior: "instant" as ScrollBehavior }); }
    }}>{children}</div>
  </div>;
}
