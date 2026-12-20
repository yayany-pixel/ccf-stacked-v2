import assert from "node:assert/strict";
import { normalize } from "../lib/askccf/catalog";
import { notifyBing,publicPages } from "../lib/indexNow";
async function test(){
 const catalog=[normalize({id:120000991,name:"New Clay",active:true,type:"class",category:"Chicago Classes",calendarIDs:[12216179]}),normalize({id:120000992,name:"New Eugene Clay",active:true,type:"class",category:"Eugene Classes",calendarIDs:[14868019]})];
 const {pages}=publicPages(catalog);
 assert.deepEqual(pages.map(p=>p.path),["/workshops/chicago/class-120000991","/workshops/eugene/class-120000992"]);
 assert.deepEqual(publicPages(catalog).pages,pages);
 const urls=pages.map(p=>p.path);
 assert.equal(await notifyBing([...urls,...urls],async(_,options)=>{assert.equal(JSON.parse(String(options?.body)).urlList.length,2);return new Response("",{status:202})}),202);
 await assert.rejects(()=>notifyBing(urls,async()=>new Response("",{status:429})));
 await assert.rejects(()=>notifyBing(["//external.invalid"]));
 console.log("IndexNow checks passed");
}
test();
