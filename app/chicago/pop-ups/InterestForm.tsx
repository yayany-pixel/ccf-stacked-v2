"use client";
import { useState, type FormEvent } from "react";
import styles from "./popups.module.css";

export default function InterestForm({ host = false }: { host?: boolean }) {
  const name = host ? "chicago-popup-host" : "chicago-popup-updates";
  const [state, setState] = useState<"ready" | "sending" | "done" | "error">("ready");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const body = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => body.append(key, String(value)));
    setState("sending");
    try {
      const result = await fetch("/netlify-forms.html", { method: "POST", body });
      if (!result.ok) throw new Error("Submission failed");
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") return <p role="status"><strong>{host ? "Thanks! Our team will follow up about your venue." : "You’re on the list. Watch your inbox for workshop dates."}</strong></p>;
  return <form className={styles.form} method="post" action="/netlify-forms.html" onSubmit={submit}>
    <input type="hidden" name="form-name" value={name} />
    <label hidden>Leave empty <input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
    {host && <label>Venue name<input name="venue" required autoComplete="organization" /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Neighborhood or suburb<input name="neighborhood" required placeholder="e.g. Naperville" /></label>
    {host && <label>Seats available and preferred times <span>(optional)</span><input name="details" /></label>}
    <button className={styles.button} type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : host ? "Send hosting inquiry" : "Notify me about dates"}</button>
    {state === "error" && <p role="alert">Your request didn’t go through. Please retry or email <a href="mailto:support@colorcocktailfactory.com">support@colorcocktailfactory.com</a>.</p>}
  </form>;
}
