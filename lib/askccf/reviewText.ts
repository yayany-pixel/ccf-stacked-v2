export type PrivateChatTopic = "pickup_verification" | "party_inquiry";

const EMAIL = /[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const PHONE = /(?<![\w-])(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?![\w-])/g;
const ACCOUNT_NUMBER = /(?<!\d)(?:\d[ -]?){12,19}\d(?!\d)/g;
const IDENTITY = /(?:^|\b(?:my|our)\s+)(?:full\s+name|(?:first|last)\s+name|name|(?:home|mailing|billing|shipping)\s+address|date\s+of\s+birth|password)\s*(?:is\s+|:\s*)[^\n]+/gim;
const STREET_ADDRESS = /\b(?:I|we)\s+(?:live|reside)\s+at\s+[^\n]+/gi;
const BOOKING_REFERENCE = /\b(?:booking|order|confirmation|reservation)\s*(?:(?:number|id|code|reference)\s*(?:is\s+|[#:=-]\s*)?|#\s*)[A-Z0-9-]{4,}\b/gi;
const VOUCHER_CODE = /\b(?:groupon|voucher|redemption|promo|gift(?: card)?)\s*(?:(?:code|number|pin|id)\s*(?:is\s+|[#:=-]\s*)?|#\s*)(?=[a-z0-9-]*\d)[a-z0-9-]{4,}\b/gi;
const LINK = /\bhttps?:\/\/[^\s<>]+/gi;

export function redactChatText(text: string, limit: number): string {
  return text
    .replace(LINK, "[link removed]")
    .replace(EMAIL, "[email removed]")
    .replace(ACCOUNT_NUMBER, "[number removed]")
    .replace(PHONE, "[phone removed]")
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[number removed]")
    .replace(IDENTITY, "[personal details removed]")
    .replace(STREET_ADDRESS, "[personal details removed]")
    .replace(VOUCHER_CODE, "[voucher code removed]")
    .replace(BOOKING_REFERENCE, "[booking reference removed]")
    .slice(0, limit);
}

export function makeReviewText(message: string, reply: string, privateTopic: PrivateChatTopic | null) {
  if (privateTopic) {
    return { message: "[Private service details withheld]", reply: "[Private service details withheld]" };
  }
  return { message: redactChatText(message, 2000), reply: redactChatText(reply, 4000) };
}
