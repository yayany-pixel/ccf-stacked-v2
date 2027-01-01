import assert from "node:assert/strict";
import { chicagoWeek } from "../lib/chicagoWeek";
import type { NormalizedEvent } from "../lib/eventsAPI";
const now = new Date("2027-01-01T02:00:00Z");
const ref = {slug:"evening",title:"Clay",startDate:"2027-01-01T03:00:00Z",appointmentTypeId:1,calendarId:2};
const live = {...ref,city:"Chicago",status:"scheduled",availability:"bookable"} as NormalizedEvent;
const days = chicagoWeek([live,{...live,slug:"west",city:"Eugene"},{...live,slug:"removed",status:"cancelled"}],
  [ref,{...ref,slug:"removed"},{...ref,slug:"private",calendarId:3},{...ref,slug:"past",startDate:now.toISOString()},
  {...ref,slug:"later",startDate:"2027-01-08T02:00:01Z"},{...ref,slug:"edge",startDate:"2027-01-08T02:00:00Z"}],
  new Map([[1,[2]]]),now);
assert.deepEqual([...days.keys()],["2026-12-31","2027-01-07"]);
assert.deepEqual([...days.values()].flat().map(e=>[e.slug,e.confirmed]),[["evening",true],["edge",false]]);
assert.equal(chicagoWeek([], [ref],new Map(),now).size,0);
