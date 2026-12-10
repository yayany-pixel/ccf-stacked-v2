CREATE TABLE "ask_ccf_chat_reviews" (
	"id" bigserial PRIMARY KEY,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"session_hash" text NOT NULL,
	"city" text,
	"page" text NOT NULL,
	"message" text NOT NULL,
	"reply" text NOT NULL,
	"outcome" text NOT NULL,
	"private_topic" text
);
--> statement-breakpoint
CREATE INDEX "ask_ccf_chat_reviews_created_at_idx" ON "ask_ccf_chat_reviews" ("created_at");--> statement-breakpoint
CREATE INDEX "ask_ccf_chat_reviews_session_idx" ON "ask_ccf_chat_reviews" ("session_hash","id");