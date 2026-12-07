import { getDatabase } from "@netlify/database";
import { clientIp } from "@/lib/askccf/security";
import { consumeRateLimit, hashId } from "@/lib/askccf/store";
import { captureGiftAdIntent } from "@/lib/giftAdIntent.server";
import { privacyStore } from "@/lib/privacy.server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return captureGiftAdIntent(request, process.env.GIFT_AD_MATCH_KEY, {
    async allowRequest(req) {
      const limit = await consumeRateLimit("gift-ad-intent:" + hashId(clientIp(req)), 30, 10 * 60_000);
      return limit.allowed;
    },
    async allowsMarketing(id) {
      return (await privacyStore.read(id))?.marketing === true;
    },
    async save(preferenceId, emailKey, gclid) {
      // Serialize capture with changes to the saved choice, including opt-out cleanup.
      // Preserve the first capture time when checkout is retried.
      await getDatabase().sql`
        WITH consent AS (
          SELECT id FROM privacy_preferences
          WHERE id = ${preferenceId} AND marketing AND expires_at > now()
          FOR SHARE
        )
        INSERT INTO gift_ad_intents (preference_id, email_key, gclid, created_at)
        SELECT id, ${emailKey}, ${gclid}, now() FROM consent
        ON CONFLICT (preference_id, email_key, gclid) DO NOTHING
      `;
    },
  });
}
