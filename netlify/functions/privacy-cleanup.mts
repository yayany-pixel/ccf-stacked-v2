import { getDatabase } from "@netlify/database";
import type { Config } from "@netlify/functions";

export default async function cleanupPrivacyPreferences() {
  const database = getDatabase();
  await database.sql`DELETE FROM ask_ccf_chat_reviews WHERE created_at < now() - interval '90 days'`;
  await database.sql`DELETE FROM site_clicks WHERE received_at < now() - interval '90 days'`;
  await database.sql`DELETE FROM site_click_reports WHERE period_end < current_date - 100`;
  await database.sql`DELETE FROM privacy_preferences WHERE expires_at <= now()`;
  await database.sql`
    DELETE FROM gift_ad_intents AS intent
    WHERE intent.created_at < now() - interval '90 days'
       OR (intent.created_at < now() - interval '7 days' AND NOT EXISTS (
         SELECT 1 FROM gift_ad_conversions AS purchase WHERE purchase.intent_id = intent.id
       ))
  `;
}

export const config: Config = { schedule: "15 3 * * *" };
