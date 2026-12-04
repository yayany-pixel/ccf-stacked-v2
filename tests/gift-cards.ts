import assert from "node:assert/strict";
import { buildAcuityProductPurchaseUrl, getClassGiftingContext, GIFT_CARD_AMOUNTS, selectMonetaryGiftOptions, VERIFIED_ACUITY_PRODUCTS } from "../lib/gifts";
import { safeUrl } from "../lib/analytics";
import { contentIdentity, classCategory } from "../lib/analyticsIdentity";

assert.deepEqual(GIFT_CARD_AMOUNTS, [25, 50, 75, 100, 150, 200]);
assert.deepEqual(selectMonetaryGiftOptions(VERIFIED_ACUITY_PRODUCTS).map(p => p.amount), [50, 100, 150, 200]);
const base = VERIFIED_ACUITY_PRODUCTS[0];
const new25 = { ...base, id: 9900025, name: "$25 Gift Card", value: 25, price: "25.00" };
const new75 = { ...base, id: 9900075, name: "$75 Gift Certificate", value: 75, price: "75.00" };
const experience = { ...base, id: 9990001, name: "Pottery Date Night for Two", value: 25, price: "25.00" };
const hidden = { ...new75, hidden: true };
const mismatch = { ...new75, price: "50.00" };
const privateGroup = { ...new75, group: "Experience Gifts — Chicago" };
assert.deepEqual(selectMonetaryGiftOptions([experience, hidden, mismatch, privateGroup, ...VERIFIED_ACUITY_PRODUCTS, new25, new75]).map(p => p.amount), [...GIFT_CARD_AMOUNTS]);
assert.equal(selectMonetaryGiftOptions([experience, hidden, mismatch, privateGroup]).length, 0);
assert.equal(selectMonetaryGiftOptions([new25])[0].url, buildAcuityProductPurchaseUrl(9900025));
for (const city of ["chicago", "eugene"] as const) {
  const gift = getClassGiftingContext("date-night-wheel", city);
  assert.equal(gift?.href, "/gift-cards");
  assert.equal(gift?.label, "Buy a gift card");
}
assert.equal(getClassGiftingContext("online-cauldron"), null);
assert.equal(getClassGiftingContext("private-parties"), null);
const url = buildAcuityProductPurchaseUrl(2119869);
assert.ok(safeUrl(url).includes("id=2119869"));
assert.equal(contentIdentity("2119869", url).type, "product");
assert.equal(classCategory("$100 Gift Card"), "gift_card");
console.log("Monetary gift card catalog tests passed.");
