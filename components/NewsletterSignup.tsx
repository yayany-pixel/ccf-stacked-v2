"use client";

import { trackSignup } from "@/lib/analytics";
import { useState } from "react";
import styles from "./NewsletterSignup.module.css";

/** One field. Netlify Forms receives it under the same name and fields as before. */
export default function NewsletterSignup() {
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const sending = status === "sending";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => body.append(key, String(value)));
    setStatus("sending");
    try {
      const response = await fetch("/netlify-forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!response.ok) throw new Error("Form submission failed");
      trackSignup("newsletter_section");
      window.location.href = "/thanks/newsletter";
    } catch { setStatus("error"); }
  }

  return (
    <form className={styles.form} name="newsletter" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" data-clarity-mask="true" onSubmit={submit}>
      <h2>Letters from the studio</h2>
      <p>New classes, now and then a discount, and at least 10% off your first workshop.</p>
      <input type="hidden" name="form-name" value="newsletter" />
      <input type="hidden" name="bot-field" aria-hidden="true" />
      <div>
        <input type="email" name="email" required autoComplete="email" inputMode="email" placeholder="Your email" aria-label="Email address for newsletter" disabled={sending}
          aria-invalid={status === "error"} aria-describedby={status === "error" ? "newsletter-error" : undefined} />
        <button type="submit" disabled={sending}>{sending ? "Sending" : "Sign me up"}</button>
      </div>
      {status === "error" && <p id="newsletter-error" role="alert">That did not go through. Please try again.</p>}
      <p><small>Unsubscribe whenever you like.</small></p>
    </form>
  );
}
