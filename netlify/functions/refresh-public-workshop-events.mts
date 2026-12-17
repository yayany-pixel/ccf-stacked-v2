import type { Config } from "@netlify/functions";
import { refreshPublicEventArchive } from "../../lib/eventsAPI";

export default async function refreshEvents() {
  const count = await refreshPublicEventArchive();
  console.info("Verified public workshop events", count);
  return new Response(null, { status: 204 });
}

export const config: Config = { schedule: "*/15 * * * *" };
