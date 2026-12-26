"use client";

import { useEffect, useRef } from "react";
import { watercolorIdeasContent } from "./watercolorIdeasContent";
import { bindWatercolorIdeas } from "./watercolorIdeasInteractions";
import "./watercolorIdeas.css";

export default function WatercolorIdeasArticle() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = root.current;
    if (!article) return;
    return bindWatercolorIdeas(article);
  }, []);

  return (
    <div
      className="watercolor-article-root"
      id="watercolor-top"
      ref={root}
      dangerouslySetInnerHTML={{ __html: watercolorIdeasContent }}
    />
  );
}
