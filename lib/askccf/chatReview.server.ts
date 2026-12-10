import { getDatabase } from "@netlify/database";
import { privacyPreferenceId } from "@/lib/privacy.server";
import { clickPage } from "@/lib/siteClicks";
import { hashId } from "./store";
import { makeReviewText, type PrivateChatTopic } from "./reviewText";

type Turn = {
  sessionId: string;
  pagePath: string | null;
  city: string | null;
  message: string;
  reply: string;
  outcome: "ok" | "timeout" | "error";
  privateTopic: PrivateChatTopic | null;
};

export async function recordChatReview(request: Request, enabled: boolean, turn: Turn): Promise<boolean> {
  if (!enabled || request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return false;
  const preferenceId = privacyPreferenceId(request);
  if (!preferenceId) return false;

  const { message, reply } = makeReviewText(turn.message, turn.reply, turn.privateTopic);
  try {
    const { sql } = getDatabase();
    const saved = await sql`
      INSERT INTO ask_ccf_chat_reviews (session_hash, city, page, message, reply, outcome, private_topic)
      SELECT ${hashId("chat-review:" + turn.sessionId)}, ${turn.city}, ${turn.pagePath ? clickPage(turn.pagePath) : "other"}, ${message}, ${reply}, ${turn.outcome}, ${turn.privateTopic}
      WHERE EXISTS (
        SELECT 1 FROM privacy_preferences
        WHERE id = ${preferenceId} AND analytics AND expires_at > now()
      )
      RETURNING id
    `;
    return saved.length > 0;
  } catch (error) {
    console.error("[Ask CCF] Review storage failed", error instanceof Error ? error.name : "Unknown error");
    return false;
  }
}
