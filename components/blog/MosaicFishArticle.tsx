"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { mosaicFishContent } from "./mosaicFishContent";
import { bindMosaicFish } from "./mosaicFishInteractions";
import "./mosaicFish.css";

export default function MosaicFishArticle() {
  const content = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = content.current;
    if (article === null) return;
    const clear = bindMosaicFish(article);
    article.dataset.interactive = "true";
    return () => {
      clear();
      delete article.dataset.interactive;
    };
  }, []);

  return (
    <div className="mosaic-article-root">
      <Link href="/blog" className="mosaic-return">← Color Cocktail Factory Blog</Link>
      <main id="main-content" tabIndex={-1}>
        <div
          className="mosaic-content"
          ref={content}
          dangerouslySetInnerHTML={{ __html: mosaicFishContent }}
        />
      </main>
    </div>
  );
}
