"use client";

import { useState, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { inviteHref, inviteSubject, inviteText, spokenTime } from "@/lib/studio/invite";
import type { StudioCity } from "@/lib/studio/schedule";
import { rememberAsked } from "./asked";
import { Icon } from "./Logo";

/**
 * Most bookings are for two, and two people have to agree first. That happens in
 * a text thread the website never sees. This puts the class, the time and, if
 * they made one, their pot into that thread. The button says which time it asks
 * for. Its child is the button that books it, for when the yes arrives.
 */
export default function Ask({ city, now, id, ms, title, craft, pot, placement = pot ? "clay" : "times", look, children }: { city: StudioCity; now: number; id: number; ms: number; title: string; craft?: string; pot?: string; placement?: string; /** Class names of the page it stands on, so that no page loads the styles of another. */ look: { ask: string; yes: string }; children: ReactNode }) {
  const [done, setDone] = useState<"" | "sent" | "copied" | "manual">("");
  const zone = STUDIO_LOCATIONS[city].timeZone, label = `${pot ? "Send this pot" : "Ask your person"}: ${spokenTime(ms, now, zone)}`;
  const url = typeof window === "undefined" ? "" : new URL(inviteHref({ id, ms, city, pot }), window.location.origin).toString();

  async function send() {
    const text = inviteText(ms, now, zone, Boolean(pot), inviteSubject(title, craft));
    trackEvent("invite_sent", { city, class_name: title, appointment_type_id: String(id), placement, method: "share" in navigator ? "share" : "copy" });
    if (navigator.share) {
      try { await navigator.share({ text, url }); setDone("sent"); rememberAsked({ id, ms, city }); return; }
      catch (error) { if ((error as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setDone("copied"); }
    catch { setDone("manual"); }
    rememberAsked({ id, ms, city });
  }

  return (
    <div className={look.ask}>
      <button type="button" data-click-id="ask-someone" onClick={send} aria-label={`${label}. Sends an invitation to ${title}`}><Icon name="send" size={24} /> {label}</button>
      <p role="status">{done === "copied" ? "Copied. Paste it to your person." : done === "manual" ? <>Copy this link for your person: <span>{url}</span></> : null}</p>
      {done && <p className={look.yes}>When they say yes: {children}</p>}
    </div>
  );
}
