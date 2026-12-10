/**
 * Ask CCF — database schema (Netlify Database / Postgres)
 *
 * Tables are namespaced `ask_ccf_*` so they never collide with anything the
 * marketing site adds later. All customer-facing writes go through
 * lib/askccf/store.ts, never directly from UI code.
 */
import { sql } from "drizzle-orm";
import {
  pgTable,
  serial,
  bigserial,
  bigint,
  check,
  text,
  integer,
  boolean,
  timestamp,
  date,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

/**
 * Private-party inquiries captured by the assistant.
 * A copy is also pushed into the existing Netlify `private-party` form so the
 * studio's configured notifications fire; this table is the durable record.
 */
export const askCcfInquiries = pgTable(
  "ask_ccf_inquiries",
  {
    id: serial().primaryKey(),
    // Hashed session id — never the raw one, so rows cannot be joined back to a browser.
    sessionHash: text("session_hash").notNull(),
    name: text().notNull(),
    email: text().notNull(),
    phone: text(),
    city: text().notNull(),
    preferredDate: text("preferred_date"),
    groupSize: text("group_size"),
    activity: text(),
    budget: text(),
    notes: text(),
    // "received" | "notifying" | "notified" | "notify_failed"
    status: text().notNull().default("received"),
    notifyError: text("notify_error"),
    notifyStartedAt: timestamp("notify_started_at"),
    // Stable hash of the inquiry content; blocks accidental double submits.
    dedupeKey: text("dedupe_key").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => [uniqueIndex("ask_ccf_inquiries_dedupe_key_idx").on(t.dedupeKey)],
);

/**
 * Staff-maintained pottery pickup tracker.
 * Empty by design until the studio imports records — the assistant falls back
 * to clearly-labelled estimates when there is no verified row.
 */
export const askCcfPickupOrders = pgTable(
  "ask_ccf_pickup_orders",
  {
    id: serial().primaryKey(),
    // Lowercased email, used together with last name as the verification pair.
    customerEmail: text("customer_email").notNull(),
    customerLastName: text("customer_last_name").notNull(),
    orderRef: text("order_ref"),
    className: text("class_name").notNull(),
    city: text().notNull(),
    classDate: date("class_date"),
    // "in_studio" | "firing" | "glazing" | "ready" | "picked_up"
    status: text().notNull().default("in_studio"),
    readyOn: date("ready_on"),
    pieceCount: integer("piece_count"),
    note: text(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (t) => [index("ask_ccf_pickup_email_idx").on(t.customerEmail)],
);

/**
 * Durable fixed-window rate limiting and usage caps.
 * One row per (key, window) — survives function cold starts and instances.
 */
export const askCcfRateLimits = pgTable(
  "ask_ccf_rate_limits",
  {
    id: serial().primaryKey(),
    // e.g. "chat:ip:<hash>:2026-09-12T14", "pickup:session:<hash>:2026-09-12T14"
    bucket: text().notNull(),
    count: integer().notNull().default(0),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (t) => [uniqueIndex("ask_ccf_rate_limits_bucket_idx").on(t.bucket)],
);

/**
 * Aggregate, non-personal usage log for cost visibility.
 * No message text, no customer identifiers.
 */
export const askCcfUsage = pgTable(
  "ask_ccf_usage",
  {
    id: serial().primaryKey(),
    day: date().notNull(),
    model: text().notNull(),
    requests: integer().notNull().default(0),
    promptTokens: integer("prompt_tokens").notNull().default(0),
    completionTokens: integer("completion_tokens").notNull().default(0),
    errors: integer().notNull().default(0),
    viaGateway: boolean("via_gateway").notNull().default(true),
  },
  (t) => [uniqueIndex("ask_ccf_usage_day_model_idx").on(t.day, t.model)],
);

/** Durable purchase delivery ledger. Contains no customer data. */
export const analyticsPurchases = pgTable('analytics_purchases', {
  transactionId: text('transaction_id').primaryKey(),
  status: text('status').notNull(),
  updatedAt: timestamp('updated_at', {withTimezone:true}).notNull().defaultNow(),
});

/** Separate Meta delivery state keeps Google and Meta retries independent. */
export const metaEventDeliveries = pgTable('meta_event_deliveries', {
  eventKey: text('event_key').primaryKey(),
  status: text('status').notNull(),
  updatedAt: timestamp('updated_at', {withTimezone:true}).notNull().defaultNow(),
});

/** Only opaque delivery IDs and status; independent of Google and Meta retries. */
export const openaiEventDeliveries = pgTable('openai_event_deliveries', {
  eventKey: text('event_key').primaryKey(),
  status: text('status').notNull(),
  updatedAt: timestamp('updated_at', {withTimezone:true}).notNull().defaultNow(),
});

export const privacyPreferences = pgTable("privacy_preferences", {
  id: text().primaryKey(),
  analytics: boolean().notNull().default(false),
  marketing: boolean().notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, table => [index("privacy_preferences_expires_at_idx").on(table.expiresAt)]);

export const giftAdIntents = pgTable("gift_ad_intents", {
  id: bigserial("id", { mode: "bigint" }).primaryKey(),
  preferenceId: text("preference_id").notNull().references(() => privacyPreferences.id, { onDelete: "cascade" }),
  emailKey: text("email_key").notNull(),
  gclid: text("gclid").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, table => [
  uniqueIndex("gift_ad_intents_preference_email_click_idx").on(table.preferenceId, table.emailKey, table.gclid),
  index("gift_ad_intents_email_created_idx").on(table.emailKey, table.createdAt),
]);

export const giftAdConversions = pgTable("gift_ad_conversions", {
  orderId: text("order_id").primaryKey(),
  intentId: bigint("intent_id", { mode: "bigint" }).notNull().references(() => giftAdIntents.id, { onDelete: "cascade" }),
  preferenceId: text("preference_id").notNull().references(() => privacyPreferences.id, { onDelete: "cascade" }),
  gclid: text("gclid").notNull(),
  purchasedAt: timestamp("purchased_at", { withTimezone: true }).notNull(),
  amountCents: integer("amount_cents").notNull(),
}, table => [
  uniqueIndex("gift_ad_conversions_intent_idx").on(table.intentId),
  index("gift_ad_conversions_purchased_idx").on(table.purchasedAt),
  check("gift_ad_conversions_positive_amount", sql`${table.amountCents} > 0`),
]);

/** Site engagement records contain only public navigation and control codes. */
export const siteClicks = pgTable("site_clicks", {
  id: bigserial({ mode: "number" }).primaryKey(),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
  page: text().notNull(),
  section: text().notNull(),
  action: text().notNull(),
  activity: text(),
  target: text(),
}, table => [index("site_clicks_received_at_idx").on(table.receivedAt)]);

export const siteClickReports = pgTable("site_click_reports", {
  periodEnd: date("period_end").primaryKey(),
  claimedAt: timestamp("claimed_at", { withTimezone: true }).notNull().defaultNow(),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
});


/** Customer-visible chat turns saved for review when analytics is allowed. */
export const askCcfChatReviews = pgTable("ask_ccf_chat_reviews", {
  id: bigserial({ mode: "number" }).primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  sessionHash: text("session_hash").notNull(),
  city: text(),
  page: text().notNull(),
  message: text().notNull(),
  reply: text().notNull(),
  outcome: text().notNull(),
  privateTopic: text("private_topic"),
}, table => [
  index("ask_ccf_chat_reviews_created_at_idx").on(table.createdAt),
  index("ask_ccf_chat_reviews_session_idx").on(table.sessionHash, table.id),
]);
