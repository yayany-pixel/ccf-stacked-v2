import assert from "node:assert/strict";
import { normalize } from "../lib/askccf/catalog";
import { ACTIVITY_MANIFEST } from "../lib/homepage/manifest";
import { getAllActivityDetails } from "../lib/activityRegistry";
import { getActivityPricing, getLivePrice } from "../lib/pricing";

(async () => {
 const catalog = ACTIVITY_MANIFEST.map(a => normalize({id:a.appointmentTypeId,name:a.acuityTitle,calendarIDs:a.calendarIds,category:a.city==="eugene"?"Eugene Classes":"Chicago Classes",active:true,price:"55",description:""}));
 for (const activity of getAllActivityDetails()) {
  const price = await getActivityPricing(activity,catalog);
  assert.equal(price.wasPrice,null,activity.slug+" invented former price");
  assert.ok(!price.isFlashSale,activity.slug+" unverified flash sale");
  for (const destination of Object.values(price.destinations)) {
   assert.equal(destination?.wasPrice,null);
   if(destination?.currentPrice!==null)assert.equal(destination?.currentPrice,55);
  }
  const offline=await getActivityPricing(activity,[]);
  assert.equal(offline.wasPrice,null);
  assert.ok(!offline.isFlashSale);
  assert.equal(offline.displayPrice,"See price at checkout");
 }
 const unknown=await getLivePrice(79181599,"chicago",catalog.map(c=>({...c,pricing:{...c.pricing,price:null}})));
 assert.equal(unknown.currentPrice,null);assert.equal(unknown.wasPrice,null);
 console.log("Passed: all detail activities retain catalog prices; no invented former prices, forced sales, or offline price claims.");
})().catch(e=>{console.error(e);process.exitCode=1});
