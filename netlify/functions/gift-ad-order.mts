import type { Context } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { matchGiftOrder, receiveGiftOrder } from "../../lib/giftOrderIdentity.server";

export default function handler(request: Request, context: Context): Promise<Response> {
  if (context.deploy.context !== "production") return Promise.resolve(new Response(null, { status: 404 }));
  return receiveGiftOrder(request, { env: key => Netlify.env.get(key), fetch, now: Date.now,
    match: order => matchGiftOrder(order, getDatabase().sql) });
}
