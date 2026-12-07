CREATE TABLE "gift_ad_conversions" (
	"order_id" text PRIMARY KEY,
	"intent_id" bigint NOT NULL,
	"preference_id" text NOT NULL,
	"gclid" text NOT NULL,
	"purchased_at" timestamp with time zone NOT NULL,
	"amount_cents" integer NOT NULL,
	CONSTRAINT "gift_ad_conversions_positive_amount" CHECK ("amount_cents" > 0)
);
--> statement-breakpoint
CREATE TABLE "gift_ad_intents" (
	"id" bigserial PRIMARY KEY,
	"preference_id" text NOT NULL,
	"email_key" text NOT NULL,
	"gclid" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "gift_ad_conversions_intent_idx" ON "gift_ad_conversions" ("intent_id");--> statement-breakpoint
CREATE INDEX "gift_ad_conversions_purchased_idx" ON "gift_ad_conversions" ("purchased_at");--> statement-breakpoint
CREATE UNIQUE INDEX "gift_ad_intents_preference_email_click_idx" ON "gift_ad_intents" ("preference_id","email_key","gclid");--> statement-breakpoint
CREATE INDEX "gift_ad_intents_email_created_idx" ON "gift_ad_intents" ("email_key","created_at");--> statement-breakpoint
ALTER TABLE "gift_ad_conversions" ADD CONSTRAINT "gift_ad_conversions_intent_id_gift_ad_intents_id_fkey" FOREIGN KEY ("intent_id") REFERENCES "gift_ad_intents"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "gift_ad_conversions" ADD CONSTRAINT "gift_ad_conversions_preference_id_privacy_preferences_id_fkey" FOREIGN KEY ("preference_id") REFERENCES "privacy_preferences"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "gift_ad_intents" ADD CONSTRAINT "gift_ad_intents_preference_id_privacy_preferences_id_fkey" FOREIGN KEY ("preference_id") REFERENCES "privacy_preferences"("id") ON DELETE CASCADE;
--> statement-breakpoint
-- Once consent lapses, giving consent again must never restore an earlier match.
CREATE FUNCTION purge_withdrawn_gift_ad_intents() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM gift_ad_intents WHERE preference_id = NEW.id;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER purge_withdrawn_gift_ad_intents
AFTER UPDATE OF marketing, expires_at ON privacy_preferences
FOR EACH ROW WHEN ((OLD.marketing AND NOT NEW.marketing) OR OLD.expires_at <= now())
EXECUTE FUNCTION purge_withdrawn_gift_ad_intents();
