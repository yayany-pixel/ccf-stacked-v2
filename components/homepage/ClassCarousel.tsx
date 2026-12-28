"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import styles from "../HomePageClient.module.css";

/** A native, single-row shelf. Links and disclosure controls keep their own keys. */
export default function ClassCarousel({ children, resetKey, count, batchSize = count }: {
  children: ReactNode[];
  resetKey: string;
  count: number;
  batchSize?: number;
}) {
  const shelf = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [limit, setLimit] = useState(batchSize);
  const updateEdges = useCallback(() => {
    const node = shelf.current;
    if (!node) return;
    const remaining = node.scrollWidth - node.clientWidth - node.scrollLeft;
    const rendered = node.childElementCount;
    // Add cards just before the user reaches the edge, including native touch
    // scrolling and keyboard focus. Never reset the scroll position on append.
    if (rendered < count && remaining <= node.clientWidth * 0.75) {
      setLimit(Math.min(count, rendered + batchSize));
    }
    const start = node.scrollLeft <= 2;
    const end = rendered >= count && remaining <= 2;
    setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
  }, [count, batchSize]);

  useEffect(() => {
    setLimit(batchSize);
    shelf.current?.scrollTo({ left: 0, behavior: "instant" as ScrollBehavior });
  }, [resetKey, batchSize]);
  useEffect(() => {
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    if (shelf.current) observer.observe(shelf.current);
    return () => observer.disconnect();
  }, [updateEdges, limit, resetKey]);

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
      if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        // End means the last match, even if we have only mounted one batch.
        if (event.key === "End" && limit < count) flushSync(() => setLimit(count));
        const node = event.currentTarget;
        node.scrollTo({ left: event.key === "Home" ? 0 : node.scrollWidth, behavior: "instant" as ScrollBehavior });
      }
    }}>{children.slice(0, limit)}</div>
  </div>;
}
