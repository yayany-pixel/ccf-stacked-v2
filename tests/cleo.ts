import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { POST } from "../app/api/ask-ccf/chat/route";
import ReplyText from "../components/askccf/ReplyText";
import { resolveProvider, refreshGateway } from "../lib/askccf/config";
import { modelRequest, ModelError } from "../lib/askccf/model.server";
import { studioAnswer, offlineHelp } from "../lib/askccf/support";
import { CHICAGO_PHONE, GROUPON_URL, GROUPON_CALENDAR, SUPPORT_EMAIL } from "../lib/askccf/studio";
import { normalize, toToolShape, toCardShape } from "../lib/askccf/catalog";
import { makeReviewText } from "../lib/askccf/reviewText";

const render = (text: string) => renderToStaticMarkup(React.createElement(ReplyText, {text}));
for (const q of ["Phone number", "Is there a number I can reach", "how can i call", "Chicago contact number?",
  "Whats the number for your business?", "What is the Chicago location phone number?", "Need contact information to call", "How do I contact the company"]) {
  const answer=studioAnswer(q,null)!;
  assert.ok(answer?.includes(CHICAGO_PHONE), q);
  assert.match(render(answer), /href="tel:\+13128819929"/);
  assert.match(render(answer), /href="mailto:support@colorcocktailfactory.com"/);
}
assert.doesNotMatch(studioAnswer("Eugene phone number","chicago")!,/312/);
assert.ok(studioAnswer("Phone number","eugene",[{role:"user",content:"Chicago"}])?.includes(CHICAGO_PHONE));
for (const request of ["Do I have to schedule with a Groupon?", "I bought a ticket on Groupon. What time do I come?", "Can I walk in with my groupon?"]) {
  const answer=studioAnswer(request,"chicago")!;
  assert.ok(answer.includes(GROUPON_URL) && answer.includes(GROUPON_CALENDAR));
  assert.match(answer,/promo code box/);
  assert.match(render(answer), /Chicago Groupon reservations<\/a>/);
  assert.doesNotMatch(answer,/as\.me/);
}
assert.doesNotMatch(render(GROUPON_URL+"-other"), /href=/);
assert.doesNotMatch(render("https://www.rezclick.com/other/ https://example.com/"), /href=/);
assert.doesNotMatch(studioAnswer("Groupon for Eugene?",null)!,/rezclick/);
assert.match(studioAnswer("My Groupon voucher is not working",null)!,/before paying/);
assert.match(studioAnswer("Can I use an expired voucher?",null)!,/issuer/);
assert.doesNotMatch(makeReviewText("My voucher code is ABCD-1234", "",null).message,/ABCD/);
for (const question of ["Cancel","Reschedul","I selected the wrong class", "I booked tickets but could I do an earlier time?"]) {
  assert.match(studioAnswer(question,null)!,/confirmation email/);
}
assert.match(studioAnswer("Parent kid class?",null)!,/caregiver/);
assert.match(studioAnswer("Are kids allowed for wheel throwing?",null)!,/before booking/);
assert.match(studioAnswer("Can I get a gift card with no date attached?",null)!,/gift-cards/);
assert.match(studioAnswer("How do I get to the studio address?", "eugene")!,/3295/);
assert.match(studioAnswer("Is every class BYOB?", "chicago")!,/21\+/);
assert.match(studioAnswer("What is my grace period for class time?", "chicago")!,/can’t guarantee/);
assert.match(studioAnswer("Is my pottery ready to pick up?",null)!,/staff can check/);
for (const question of ["Are there wheel classes tomorrow?", "Are there any BYOB classes tonight?", "I want a private party for my kids", "Do I need two tickets for date night?", "How do I use a gift card?", "Can I use my phone to pay?", "I have a group on Saturday"]) {
  assert.equal(studioAnswer(question,"chicago"),null,question);
}
assert.match(offlineHelp("Wheel classes Tuesday?", "eugene", []),/city=eugene#class-calendar/);
assert.doesNotMatch(offlineHelp("Wheel classes Tuesday?", "eugene", []),/312/);

const candle = normalize({ id:95415406, name:"Date Night Candle Making", calendarIDs:[12216179], active:true, price:"47" });
assert.equal(toToolShape(candle).ticket_covers_people,2);
assert.equal(toCardShape(candle).ticketCovers,2);
assert.equal(toCardShape(candle).priceUsd,47);
assert.equal(toCardShape({...candle, title:"Candle Making"}).ticketCovers,null);
assert.equal(toCardShape({...candle, id:"99"}).ticketCovers,null);
assert.equal(toCardShape({...candle, location:"eugene"}).ticketCovers,null);
assert.equal(toCardShape({...candle, pricing:{...candle.pricing,covers:1}}).ticketCovers,1);

async function main() {
  // Offline tests must never write to a linked site or contact a provider.
  const original = globalThis.fetch;
  const saved = {...process.env};
  const fake = "https://studio.example/.netlify/ai";
  try {
    for (const name of ["NETLIFY_DB_URL","DATABASE_URL","NETLIFY_DATABASE_URL","NETLIFY_DATABASE_URL_UNPOOLED","CCF_AI_BASE_URL","OPENAI_API_KEY","NETLIFY_AI_GATEWAY_KEY"]) delete process.env[name];
    let calls=0;
    globalThis.fetch = async () => { calls++; throw new Error("Unexpected network request"); };
    const ask = async (message:string) => POST(new Request("https://colorcocktailfactory.com/api/ask-ccf/chat", {
      method:"POST",headers:{"Content-Type":"application/json","DNT":"1"},
      body:JSON.stringify({sessionId:"test_guide_1234",message,saveForReview:true}),
    }));
    const response=await ask("How can I call?");
    assert.equal(response.status,200);
    const data=await response.json();
    assert.equal(data.reviewSaved,false);
    assert.equal(data.source,"studio-guide");
    assert.ok(data.reply.includes(SUPPORT_EMAIL));
    assert.equal((await ask("What time is wheel tomorrow?")).status,503);
    assert.equal(calls,0);
    process.env.OPENAI_API_KEY="mock-first";
    process.env.OPENAI_BASE_URL=fake;
    process.env.NETLIFY_AI_GATEWAY_URL=fake + "/v1";
    process.env.NETLIFY_AI_GATEWAY_KEY="mock-second";
    const provider=resolveProvider()!;
    assert.equal(provider.endpoint, fake+"/v1/chat/completions");
    globalThis.fetch = async (url, init) => {
      calls++;
      assert.equal(String(url),provider.endpoint);
      assert.equal(init?.redirect,"error");
      assert.equal(new Headers(init?.headers).get("authorization"),calls===1?"Bearer mock-first":"Bearer mock-second");
      return calls===1?new Response(null,{status:401}):Response.json({ok:true});
    };
    assert.deepEqual(await modelRequest(provider, {messages:[]}, 500), {ok:true});
    assert.equal(calls,2);
    assert.equal(provider.apiKey,"mock-second");
    process.env.NETLIFY_AI_GATEWAY_URL="https://other.example/.netlify/ai";
    assert.equal(refreshGateway(provider),null);
    process.env.NETLIFY_AI_GATEWAY_URL=fake;
    globalThis.fetch = async () => {calls++;return new Response(null,{status:401})};
    await assert.rejects(modelRequest(provider,{},500), (e:ModelError)=>e.status===401);
    assert.equal(calls,4);
    process.env.OPENAI_BASE_URL="https://api.openai.com/v1";
    const direct = resolveProvider()!;
    assert.equal(direct.viaGateway,false);
    assert.equal(refreshGateway(direct),null);
    await assert.rejects(modelRequest(direct,{},500), ModelError);
    assert.equal(calls,5);
    globalThis.fetch = async (_,init) => new Promise<Response>((_,reject)=>init?.signal?.addEventListener("abort",()=>reject(new Error("aborted"))));
    await assert.rejects(modelRequest(provider,{},25),/aborted/);
  } finally {
    globalThis.fetch=original;
    for (const name of Object.keys(process.env)) if (!(name in saved)) delete process.env[name];
    Object.assign(process.env,saved);
  }
  console.log("Cleo support, booking links, privacy, transport and retry checks passed.");
}
main().catch(e=>{console.error(e);process.exitCode=1});
