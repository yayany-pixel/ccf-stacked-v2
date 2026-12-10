CREATE TABLE "site_click_reports" (
	"period_end" date PRIMARY KEY,
	"claimed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"delivered_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "site_clicks" (
	"id" bigserial PRIMARY KEY,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"page" text NOT NULL,
	"section" text NOT NULL,
	"action" text NOT NULL,
	"activity" text,
	"target" text
);
--> statement-breakpoint
CREATE INDEX "site_clicks_received_at_idx" ON "site_clicks" ("received_at");