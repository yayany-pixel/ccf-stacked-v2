"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { groupSizeRange, trackPrivatePartyLead } from "@/lib/analytics";
import { metaMatchContext, newMetaEventId } from "@/lib/metaPixel";
import styles from "./PartyRequest.module.css";

type RequestInfo = { email: string; date: string; groupSize: string; preferredProject: string; city: string; id: string };

function earliestDate(city: string) {
  const timeZone = city === "Chicago" ? "America/Chicago" : "America/Los_Angeles";
  const local = new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date());
  const date = new Date(local + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 7);
  return date.toISOString().slice(0, 10);
}

/** `cities` adds a studio field. `placement` says which page the request came from. */
export default function PartyRequest({ city: home, cities, href, title = "Plan a private party", text, placement = "homepage" }: {
  city: string; cities?: string[]; href?: string; title?: string; text?: string; placement?: string;
}) {
  const [city, setCity] = useState(home);
  const [request, setRequest] = useState<RequestInfo | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [min, setMin] = useState("");
  useEffect(() => setMin(earliestDate(city)), [city]);
  // Somebody who came from the Eugene pages is planning in Eugene.
  useEffect(() => { if (cities?.includes("Eugene") && new URLSearchParams(window.location.search).get("city")?.toLowerCase() === "eugene") setCity("Eugene"); }, [cities]);
  useEffect(() => { if (request) heading.current?.focus(); }, [request, done]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const read = (name: string) => String(fields.get(name) || "").trim();
    const info = request ?? {
      city, date: read("date"), groupSize: read("groupSize"), email: read("email"),
      preferredProject: read("preferredProject"), id: crypto.randomUUID()
    };
    const { id, ...contact } = info;
    const time = read("time");
    const budget = read("amount") ? "$" + read("amount") + " " + read("basis") : "";
    if (request && !time && !budget) { setDone(true); return; }
    const details = [
      (request ? "Additional details for request " : "New party request ") + id,
      time && "Preferred time: " + time, budget && "Budget: " + budget
    ].filter(Boolean).join("\n");
    const body = new URLSearchParams({
      ...contact, "form-name": "private-party", "bot-field": read("bot-field"),
      source: request ? `${placement}-follow-up` : placement, details, budget
    });
    setBusy(true);
    setError(false);
    try {
      const eventId = newMetaEventId();
      const match = !request && metaMatchContext();
      if (eventId && match) {
        body.set("meta_form_name", "private-party");
        body.set("meta_event_id", eventId);
        body.set("meta_context", JSON.stringify(match));
      }
      const response = await fetch("/netlify-forms.html", { method: "POST", body });
      if (!response.ok) throw new Error("Submission failed");
      if (request) setDone(true);
      else {
        setRequest(info);
        if (!read("bot-field")) {
          try {
            trackPrivatePartyLead({ city: city.toLowerCase(), form_name: "private-party",
              lead_type: "private_party", placement, activity: info.preferredProject,
              group_size_range: groupSizeRange(info.groupSize) }, eventId);
          } catch { /* Analytics must never prompt a second submission. */ }
        }
      }
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  return <section id="private-party" className={styles.panel} aria-labelledby="party-title">
    <div className={styles.intro}>
      <div>
        <h2 ref={heading} tabIndex={-1} id="party-title">{request ? "Request sent." : title}</h2>
        <p>{request ? done ? `Our ${request.city} team will follow up at ${request.email} to discuss availability.`
          : "Want to add a time or budget? Both are optional."
          : text ?? `Birthdays, team outings and celebrations in ${city}. We’ll email you about availability.`}</p>
      </div>
      {!request && href && <a href={href}>Explore party options</a>}
    </div>
    {!done && <form key={request ? "extras" : "start"} onSubmit={submit} className={styles.fields} aria-busy={busy}>
      <input type="hidden" name="bot-field" />
      {!request ? <>
        <label>Preferred date<input type="date" required name="date" min={min} /></label>
        <label>Guests<input type="number" required name="groupSize" min="1" inputMode="numeric" placeholder="12" /></label>
        <label>Activity<select required name="preferredProject" defaultValue="">
          <option value="" disabled>Choose an activity</option>
          {["Wheel throwing", "Handbuilt pottery", "Pottery painting", "Mosaics / Turkish lamp", "Glass fusion", "Candle making", "Painting", "Terrariums", "Bonsai", "Other / Not sure yet"].map(item => <option key={item}>{item}</option>)}
        </select></label>
        {cities && <label>Studio<select value={city} onChange={event => setCity(event.target.value)}>{cities.map(item => <option key={item} value={item}>{item === "Eugene" ? "Eugene, Oregon" : "Chicago, Pilsen"}</option>)}</select></label>}
        <label>Email address<input type="email" required name="email" autoComplete="email" placeholder="you@example.com" /></label>
      </> : <>
        <label>Time of day<select name="time"><option value="">Flexible</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
        <label>Budget ($)<input type="number" min="0.01" step="0.01" name="amount" inputMode="decimal" placeholder="50" /></label>
        <label>Budget applies to<select name="basis"><option value="per person">Each guest</option><option value="total">Whole group</option></select></label>
        <button disabled={busy} className={styles.skip} type="button" onClick={() => { setError(false); setDone(true); }}>Skip for now</button>
      </>}
      <button disabled={busy} className={styles.send} type="submit">{busy ? "Sending…" : request ? "Send details" : "Send request"}</button>
    </form>}
    {error && <p role="alert">{request ? "Your request was received, but the extra details didn’t go through." : "We couldn’t send your request."} Try again or email <a href="mailto:support@colorcocktailfactory.com">support@colorcocktailfactory.com</a>.</p>}
  </section>;
}
