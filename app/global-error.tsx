"use client";

import { useEffect } from "react";

/** Shown only when the layout itself fails, so it cannot use the site's fonts or styles. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Global error boundary caught:", error); }, [error]);
  const link = { color: "#15141a", fontWeight: 700 } as const;
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", alignContent: "center", padding: 24, background: "#ffc629", color: "#15141a", font: "18px/1.45 system-ui, -apple-system, sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1 }}>That one collapsed.</h1>
        <p style={{ maxWidth: "46ch" }}>Something went wrong on our side, not yours. You can book by phone on <a href="tel:+13128819929" style={link}>(312) 881-9929</a> or directly in <a href="https://colorcocktailfactory.as.me/" style={link}>our booking calendar</a>.</p>
        <p><button onClick={reset} style={{ minHeight: 52, padding: "0 20px", border: 0, background: "#15141a", color: "#fff", font: "inherit", fontWeight: 700 }}>Try again</button></p>
      </body>
    </html>
  );
}
