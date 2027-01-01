import assert from "node:assert/strict";
import { clickDestination, clickPage, parseSiteClicks } from "../lib/siteClicks";

const calendarClick = {
  page: clickPage("/eugene"),
  section: "class-calendar",
  action: "book",
  activity: "cat-vase",
  target: clickDestination("https://colorcocktailfactory.as.me/schedule", "https://colorcocktailfactory.com"),
};
const batch = [
  { ...calendarClick, page: clickPage("/"), section: "discover-classes", action: "button", target: null },
  calendarClick,
];
assert.deepEqual(parseSiteClicks(batch), batch, "A calendar click must not reject the whole batch");
assert.equal(parseSiteClicks([{ ...calendarClick, section: "unknown-section" }]), null);
assert.equal(parseSiteClicks([{ ...calendarClick, target: "https://example.com" }]), null);
console.log("Calendar click batches and validation passed.");
