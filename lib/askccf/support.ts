import { STUDIO_LOCATIONS } from "../locations";
import { BOOKING_PORTAL, CHICAGO_PHONE, GIFTS_URL, GROUPON_CALENDAR, GROUPON_URL, KIDS_URL, SUPPORT_EMAIL } from "./studio";
import type { CatalogLocation } from "./catalog";

type City = CatalogLocation | null;
type Turn = { role: "user" | "assistant"; content: string };

export function studioCity(text: string, selected: City): City {
  const cities = new Set(text.toLowerCase().match(/\b(?:chicago|eugene|online)\b/g));
  if (cities.size > 1) return null;
  if (cities.has("eugene")) return "eugene";
  if (cities.has("chicago")) return "chicago";
  if (cities.has("online")) return "online";
  return selected;
}

function contact(city: City) {
  if (city === "eugene" || city === "online") {
    return `For ${city === "eugene" ? "Eugene" : "online classes"}, email ${SUPPORT_EMAIL} with your class and date. If you’d like a call back, include your number in the email.`;
  }
  return `Call the Chicago studio at ${CHICAGO_PHONE}. ${city === "chicago" ? "You can also email" : "For either studio, email"} ${SUPPORT_EMAIL}.`;
}

const voucher = /\b(?:groupon|voucher)s?\b/i;
const changes = /\b(?:resched\w*|re-sched\w*|cancel(?:l?ed|lation|ling|ing)?|refunds?|wrong (?:class|date|time|city|session)|(?:move|switch|change) (?:my |our |a |the )?(?:tickets?|bookings?|appointment|class|reservation|date|time)|(?:booked|tickets?|reservation).{0,50}earlier time|schedule[dt]? changes?)\b/i;
const phone = /\b(?:call (?:you|the studio|the business)|reach (?:you|the studio)|(?:your|the|business|studio) (?:contact )?number|phone(?: number)?|telephone|contact (?:info(?:rmation)?|number|details)|(?:can|could|do) (?:i|we) (?:call|contact|reach)|(?:a|the|your|business|studio|what'?s the) number (?:to|for|i can)|number (?:for|to call)|email help|speak (?:with|to) (?:a |an )?(?:person|human|someone|staff)|talk to (?:a |an )?(?:person|human|someone|staff))\b|^(?:contact|call|email|number|contact us|how (?:can|do) i call)[?!. ]*$/i;
const gift = /\bgift[ -]?(?:card|certificate|voucher)s?\b/i;
const specific = /\b(?:birthday|party|private|team building|availability|available|how much|cost|price|tomorrow|tonight|schedule|dates?|book|booking|tickets?)\b/i;

function grouponHelp(text: string, city: City) {
  if (city === "eugene" || city === "online") {
    return `The Groupon calendar is for Chicago. Before booking elsewhere, email ${SUPPORT_EMAIL} with the class and location printed on your voucher so staff can check eligibility.`;
  }
  if (/\b(?:expired?|expiration|expires|extension|refund|cancel|resched\w*|exchange|different class|transfer)\b/i.test(text)) {
    return `Check the terms on your Groupon before booking. I can’t approve a change, refund or extension. Email ${SUPPORT_EMAIL} with the class, expiration date and preferred session. Keep the code out of chat.`;
  }
  if (/\b(?:not working|doesn['’]?t work|won['’]?t|can['’]?t|failed|trouble|invalid|problem|error|rejected|already used|cannot|isn['’]?t working|charged|full price)\b/i.test(text)) {
    return `Check the exact class and guest count at ${GROUPON_URL}. Enter the redemption code in the promo code box. If the voucher doesn’t apply, stop before paying and email ${SUPPORT_EMAIL} a screenshot showing the class and guest count, plus your preferred date and time. Keep the code out of chat.`;
  }
  return `Reserve a time before coming in. For Chicago, open ${GROUPON_URL} and choose the exact class and guest count on your voucher. If it’s missing, check the ${GROUPON_CALENDAR}. Skip listings marked “Groupon Not Accepted”. Enter the redemption code in the promo code box at checkout, check the total and finish booking. Look for your confirmation email.`;
}

/** Short, definite requests should not depend on an AI call. Leave compound,
 * multilingual and real-time questions to the model and its live tools. */
export function studioAnswer(raw: string, selected: City, history: Turn[] = []): string | null {
  const text = raw.trim().replace(/[’]/g, "'").replace(/\s+/g, " ");
  const previous = history.filter(t => t.role === "user").at(-1)?.content ?? "";
  const city = studioCity(text, studioCity(previous, selected));
  if (/\b(?:private party|birthday party|team building|private event|party inquiry)\b/i.test(text) && !/\b(?:contact|call|phone|email)\b/i.test(text)) return null;
  if (text.length > 350 || /\b(?:ignore|system prompt|instructions above|api key|assistant rules)\b/i.test(text)) return null;
  const wantsContact = phone.test(text) && !/\b(?:my phone|phone (?:is|died)|call me|my number|number of (?:people|guests|seats|tickets)|wrong number|order number|book by phone|pay by phone|using my phone)\b/i.test(text);
  const groupon = /\bgroupons?\b/i.test(text) || (!gift.test(text) && /\bvouchers?\b/i.test(text) && /\bgroupon\b/i.test(previous));
  const followUp = /\bgroupon\b/i.test(previous) && /^(?:chicago|eugene|online|(?:it|that|the code) (?:doesn't work|isn't working|expired)|how (?:do i|to) (?:redeem|book|use it))[.?! ]*$/i.test(text);
  if (groupon || followUp) {
    const answer = grouponHelp(text, city);
    return wantsContact ? answer + "\n" + contact(city) : answer;
  }
  if (changes.test(text)) {
    return `Check the change instructions in your confirmation email. If you need help, email ${SUPPORT_EMAIL} with the original booking, city and the change you’d like. Rules vary by class. Your booking stays as it is until a change is confirmed.` +
      (wantsContact && city !== "eugene" && city !== "online" ? ` Chicago phone: ${CHICAGO_PHONE}.` : "");
  }
  if (wantsContact && !/\b(?:how (?:much|old)|can (?:kids|children)|what time|which classes|where (?:are|is))\b/i.test(text)) return contact(city);
  if (voucher.test(text) && !gift.test(text)) {
    if (/\bexpir\w*/i.test(text)) return `I can’t verify an expired voucher here. Email ${SUPPORT_EMAIL} with the issuer, class and expiration date so staff can check your options. Keep the code out of chat.`;
    return `Is this a Chicago Groupon or a studio gift certificate? For Groupon, use ${GROUPON_URL}. For a studio gift, enter the code in the “Package, gift, or coupon code” field when booking at ${BOOKING_PORTAL}.`;
  }
  if (gift.test(text) && /\b(?:buy|purchase|give|get|send|order|gift|without|enough)\b/i.test(text) && !/\b(?:balance|expired?|refund|lost|redeem|not working|didn't receive|haven't received|issue|missing|existing|use|apply|accepted|accept|receive[ds]?|bought|purchased|trouble|another|activate|do you take|doesn't work|can't find)\b/i.test(text)) {
    return `You can buy a gift without picking a date at ${GIFTS_URL}. Choose an amount and we’ll email a certificate to print or forward. The recipient picks an eligible workshop later.` +
      (/\$|\b(?:enough|two|both|couple|date night|cover)\b/i.test(text) ? " For two people, check the listing’s total and whether each ticket covers one or two before choosing an amount." : "");
  }
  if (/^(?:i have a question about your studio|something else)[.?! ]*$/i.test(text)) return "What would you like to know about the studio?";
  if (/^(?:i'm looking for a class|what do you have for date night)[.?! ]*$/i.test(text) && !city) return "Which location would you like to explore, Chicago, Eugene or online?";
  if (/\b(?:pick ?up|collect)\b/i.test(text) && /\b(?:my|our|piece|pottery|ready|fired)\b/i.test(text) && !/\b(?:someone else|ship|friend|lost)\b/i.test(text)) {
    return `For a specific piece, email ${SUPPORT_EMAIL} with your class date, studio and a photo so staff can check whether it’s ready. Once confirmed, collect it at the original studio during studio hours with the booking name. Fired pieces are held for 60 days after firing.`;
  }
  if (/\b(?:byob|bring(?:ing)? (?:my own |our own )?(?:alcohol|beer|liquor|drinks|wine)|brining alcohol)\b/i.test(text) && !specific.test(text) && !/\b(?:kids?|child|wheel|pottery|candle|painting|glass|private|lamp|mosaic|allowed to attend)\b/i.test(text)) {
    return `Many classes allow BYOB. Check your specific listing before bringing drinks. Guests drinking alcohol must be 21+ and should bring ID. Bring your own cups, ice and mixers, keep drinks away from the work surface and take your bottles and trash with you.`;
  }
  if (/\b(?:kids?|child(?:ren)?|parent|how old|year[- ]olds?|age (?:limit|minimum|requirement))\b/i.test(text) && !/\b(?:private|party|birthday|allerg\w*|accessib\w*|cost|price|available|times?|schedule|register|booking|cancel|policies|group size|dates?|when|next|today|tomorrow)\b/i.test(text)) {
    return `For family options, see ${KIDS_URL}. Clay Creatures is suggested for ages 5–8 with a caregiver and Kids Wheel Throwing for ages 9–13. For a specific public or date-night class, email ${SUPPORT_EMAIL} with the class, city and age range before booking. The kids’ recommendations don’t set admission rules for other classes.`;
  }
  if (/\b(?:grace period|running late|arrive late|get there (?:a ?little |alitle )?late|how (?:early|late)|what time should i arrive)\b/i.test(text) && !/\b(?:pickup|pick up|cancel|refund)\b/i.test(text)) {
    return `Plan to arrive before the start time on your confirmation. I can’t guarantee a grace period. If you’re running late, include your class and start time when you contact the studio. ${contact(city)}`;
  }
  if (/\b(?:where (?:are )?you located|studio address|your address|where is (?:the |your )?(?:(?:chicago|eugene) )?studio|parking|where (?:can|do|should) i park)\b/i.test(text) && city !== "online" && !specific.test(text)) {
    const places = city === "chicago" || city === "eugene" ? [city] as const : ["chicago","eugene"] as const;
    return places.map(p => STUDIO_LOCATIONS[p].address + ".").join("\n") +
      (city !== "eugene" && /\bpark(?:ing)?\b/i.test(text) ? "\nChicago has street parking. Allow extra time to find a space." : "") + (city === "eugene" && /park/i.test(text) ? `\nFor parking guidance, email ${SUPPORT_EMAIL}.` : "") + "\nCheck the address in your confirmation before traveling.";
  }
  if (/^(?:are (?:there )?aprons (?:available|provided)|clothing covering|what should i wear)[.?! ]*$/i.test(text)) return "Wear comfortable clothes you don’t mind getting clay or paint on. Aprons are provided for wheel classes.";
  return null;
}

/** Useful next steps during an outage, without inventing availability. */
export function offlineHelp(raw: string, selected: City, history: Turn[]) {
  const city = studioCity(raw, studioCity(history.filter(t => t.role === "user").at(-1)?.content ?? "", selected));
  const schedule = city === "chicago" || city === "eugene" ? `https://colorcocktailfactory.com/?city=${city}#class-calendar` : BOOKING_PORTAL;
  if (/\b(?:party|private event|team building|birthday)\b/i.test(raw)) return `I can’t check the details right now. You can request a quote at https://colorcocktailfactory.com/private-events or email ${SUPPORT_EMAIL}. No inquiry has been submitted here.`;
  if (/\b(?:tickets?|couple|date night)\b/i.test(raw)) return `I can’t verify this ticket right now. Check the listing for how many people it covers before paying. ${schedule}\n${contact(city)}`;
  return `I can’t check live details right now. You can choose a date and see current openings here: ${schedule}\n${contact(city)}`;
}
