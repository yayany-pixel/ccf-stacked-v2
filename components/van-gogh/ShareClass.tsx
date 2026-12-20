"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import styles from "./Workshop.module.css";

export default function ShareClass({ url }: { url: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Van Gogh Visits Chicago", text: "Paint the Chicago skyline with me in Pilsen?", url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("manual");
    }
  }
  return <div className={styles.share}>
    <button type="button" onClick={share} aria-live="polite">
      {status === "copied" ? <><Check size={16} aria-hidden />Link copied</> : <><Share2 size={16} aria-hidden />Share class</>}
    </button>
    {status === "manual" && <input aria-label="Copy this class link" value={url} readOnly autoFocus onFocus={e => e.target.select()} />}
  </div>;
}
