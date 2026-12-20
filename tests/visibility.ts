import assert from "node:assert/strict";
import {normalize} from "../lib/askccf/catalog";
import {buildEventsFromCatalog,mergeEventAvailability} from "../lib/eventsAPI";
import {sessionTitle, matchesGuide, workshopPath} from "../lib/visibility";
const now=new Date("2027-01-02T23:00:00Z");
for(const [city,calendarID,offset] of [["chicago",12216179,"-0600"],["eugene",14868019,"-0800"]] as const) {
  const id=120000099;
  const entry=normalize({id,name:"Date Night Clay Bowl",active:true,type:"class",category:city==="chicago"?"Chicago Classes":"Eugene Classes",calendarIDs:[calendarID],price:"45",duration:90,description:"Create a clay bowl."});
  const slots=[2,3].map(day=>({appointmentTypeID:id,calendarID,time:"2027-01-0"+day+"T19:30:00"+offset,duration:90,slotsAvailable:day-2}));
  const {events,data}=buildEventsFromCatalog([entry],slots,now,60,true);
  assert.equal(events.length,2);
  assert.equal(data.activities[0].detailUrl,"/workshops/"+city+"/class-"+id);
  assert.equal(events[0].availability,"sold-out");
  assert.match(sessionTitle(events[0]),/Jan 2, 2027.*7:30 PM/);
  assert.notEqual(sessionTitle(events[0]),sessionTitle(events[1]));
  assert.ok(matchesGuide(events[0],city,"today",now) && matchesGuide(events[1],city,"tomorrow",now));
  for(const key of ["weekend","week","date-night","pottery"]) assert.ok(matchesGuide(events[0],city,key,now));
  assert.ok(!matchesGuide(events[0],city,"kids",now));
  assert.ok(events[0].bookingUrl.includes("/appointment/"+id+"/calendar/"+calendarID));
  assert.equal(mergeEventAvailability(events,[],false).length,2);
}
assert.equal(workshopPath("chicago",101304441,"Wheel Club | Spring"),workshopPath("chicago",101304523,"Wheel Club | Summer"));
console.log("New classes, sold out dates, studio-local times, booking, grouping and guides passed");
