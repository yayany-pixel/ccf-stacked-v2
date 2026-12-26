"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { glassblowingContent } from "./glassblowingContent";
import { bindGlassblowing } from "./glassblowingInteractions";
import "./glassblowing.css";

export default function GlassblowingArticle() {
  const content = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const article = content.current;
    if (!article) return;
    const cleanup = bindGlassblowing(article);
    article.dataset.interactive = "true";
    return () => {
      cleanup();
      delete article.dataset.interactive;
    };
  }, []);

  return (
    <div id="glass-top" className="glass-article-root">
      <nav aria-label="Studio journal">
        <Link className="wordmark" href="/blog">
          <span className="mark" aria-hidden="true"><i /><i /><i /><i /></span>
          Color Cocktail Factory
        </Link>
        <a className="navlink" href="#handoff">Six drawings&nbsp;↓</a>
      </nav>
      <main id="main-content" tabIndex={-1}>
        <div ref={content} className="glass-content" dangerouslySetInnerHTML={{ __html: glassblowingContent }} />
      </main>
      <footer><a href="#glass-top">↑ Back to the top</a><a href="https://www.pbs.org/video/belger-arts-glass-annex-how-1vbeks/">Watch the PBS film ↗</a></footer>
    </div>
  );
}
