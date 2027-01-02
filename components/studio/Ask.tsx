"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { inviteHref, inviteText } from "@/lib/studio/invite";
import type { Start, StudioClass } from "@/lib/studio/schedule";
import { rememberAsked } from "./asked";
import { Icon } from "./Logo";
import { useSchedule } from "./Schedule";
import { TimeButton } from "./Times";
import styles from "./studio.module.css";

/**
 * Most bookings are for two, and two people have to agree first. That happens in
 * a text thread the website never sees. This puts the class, the time and, if
 * they made one, their pot into that thread.
 */
export default function Ask({ item, name = item.title, start, pot, label = "Need a yes? Send this" }: {
  item: StudioClass; name?: string; start: Start; pot?: string; label?: string;
}) {
  const { city, now } = useSchedule();
  const [done, setDone] = useState<"" | "sent" | "copied" | "manual">("");
  const zone = STUDIO_LOCATIONS[city].timeZone;
  const url = typeof window === "undefined" ? "" : new URL(inviteHref({ id: start.id, ms: start.ms, city, pot }), window.location.origin).toString();

  async function send() {
    const text = inviteText(start.ms, now, zone, Boolean(pot));
    trackEvent("invite_sent", { city, class_name: item.title, appointment_type_id: String(start.id), placement: pot ? "clay" : "times", method: "share" in navigator ? "share" : "copy" });
    if (navigator.share) {
      try { await navigator.share({ text, url }); setDone("sent"); rememberAsked({ id: start.id, ms: start.ms, city }); return; }
      catch (error) { if ((error as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setDone("copied"); }
    catch { setDone("manual"); }
    rememberAsked({ id: start.id, ms: start.ms, city });
  }

  return (
    <div className={styles.ask}>
      <button type="button" className={styles.askLine} data-click-id="ask-someone" onClick={send}
        aria-label={`${label}. An invitation to ${name}`}>
        <Icon name="send" size={24} /> {label}
      </button>
      <p role="status">{done === "copied" ? "Copied. Paste it to your person." : done === "manual" ? <>Copy this link for your person: <span>{url}</span></> : null}</p>
      {done && <p className={styles.whenYes}>When they say yes: <TimeButton item={item} name={name} start={start} withDay placement="After an invitation" /></p>}
    </div>
  );
}
