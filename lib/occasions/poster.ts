import { Edition, editions, heart, hub, hubPath } from "./editions";
import source from "./projects.json";
import { paper } from "./symbols";

type Workshop = { title:string; medium:string; line:string; detail:string; alt:string; recipient?:string };
type Collection = { slug:string; tagline:string; note:string; events:Workshop[]; prompts:string[] };
const collections:Collection[] = source;
const domain = "https://colorcocktailfactory.com";
const all = [...editions.slice(0,1), heart, ...editions.slice(1)];
const seasonal = all.slice(0,15);
const calendar = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const valentinesSearch = "Lovebirds Chix Pottery Love Letters in Clay Checkmate My Love chess What Does Love Smell Like candles The Museum of Us Van Gogh Falls in Love in Chicago painting portrait ghost heartbreak wheel throwing date night";
function collection(ed:Edition) { return collections.find(c=>c.slug===ed.slug); }
function esc(text:string) {
  return text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
}
function icon(id:string) {
  return `<svg aria-hidden="true" class="ic symbol-${id}"><use href="#${id}"/></svg>`;
}
const logo = `<a class="brand" href="/chicago" aria-label="Color Cocktail Factory home"><svg class="logo" aria-hidden="true"><use href="#smile"/></svg><span>Color Cocktail<br>Factory</span></a>`;
const index = editions.flatMap(ed=>collection(ed)!.events.map((w,i)=>({
  id:ed.slug+"-"+(i+1), page:ed.link, title:w.title, occasion:ed.title
})));

function cutout(sheet:string,n:number,cl:string) {
  return `<span aria-hidden="true" class="cut ${cl}" style="background-image:url(/occasions/art-${sheet}.webp);background-position:${n%4*100/3}% ${Math.floor(n/4)*50}%"></span>`;
}
function masthead(ed:Edition) {
  const art = ed===hub ? cutout("festive",8,"left")+cutout("festive",3,"right")+cutout("festive",9,"little hat")+cutout("festive",7,"little rose")
    : cutout(ed.sheet,ed.pair*2,"left")+cutout(ed.sheet,ed.pair*2+1,"right");
  const when = ed===hub?"Pilsen · Chicago":ed.when;
  return `<header>${logo}<a class="day-link" href="${ed===hub?"/events?city=chicago":hubPath}">${ed===hub?"Chicago class calendar":"← All occasions"}</a>
<nav><button type="button" class="textbtn" data-action="info">Studio info</button>
<button type="button" class="pill" id="myPicks" data-action="picks" aria-haspopup="dialog">${icon("heart")}My picks <span class="count" id="count">0</span></button></nav></header>
<main><section class="hero" aria-labelledby="title">${art}
<p class="date"><span aria-hidden="true">✦</span> ${esc(when)} <span aria-hidden="true">✦</span></p>
<h1 id="title"><span>${esc(ed.line1)}</span> <span>${esc(ed.line2)}</span></h1>
<p class="slogan">${esc(ed.subtitle)}</p></section>`;
}
function frame(pic:string,alt:string,n:number,label:string,cover=false) {
  const file = cover?"covers":pic;
  const columns=cover?5:3,rows=cover?5:2;
  const style = n===6 && !cover ? "background-image:url(/images/classes/ccf-original-cauldron-2025-cover.jpg);background-size:cover;background-position:center"
    : `background-image:url(/occasions/${file}.webp);background-size:${columns*100}% ${rows*100}%;background-position:${n%columns*100/(columns-1)}% ${Math.floor(n/columns)*100/(rows-1)}%`;
  return `<div class="frame"><span class="photo" role="img" aria-label="${esc(alt)}" style="${style}"></span>
    <span class="flag">${esc(label)}</span></div>`;
}
function coverCard(ed:Edition) {
  const c=collection(ed);
  const terms=c?c.events.map(w=>w.title+" "+w.medium+" "+w.line).join(" "):valentinesSearch;
  const count=c?.events.length||9;
  const group=seasonal.includes(ed)?"Seasonal":"Year-round";
  const search=[ed.title,ed.when,ed.subtitle,terms,ed.slug.replaceAll("-"," ")].join(" ");
  const i=ed===heart?24:editions.indexOf(ed);
  const flag=ed===heart?"Valentine’s Day · February":ed.when;
  return `<li class="slot" data-group="${group}" data-month="${esc(ed.when)}" data-search="${esc(search)}" style="--mat:${ed.mat};--stamp:${ed.accent}">
    <article class="card">${frame(ed.slug,"Project preview for "+ed.title,i,flag,true)}
      <div class="cardcopy"><span class="micro">${group} · ${count} workshops</span>
      <h2><a href="${ed.link}" class="details">${esc(ed.title)}</a></h2><p>${esc(ed.subtitle)}</p>
      <div class="row" aria-hidden="true"><span>${ed.slug==="christmas"?"Find a gift":ed.slug==="halloween"?"Enter the factory":"Explore workshops"}</span><span class="dotbtn">→</span></div></div>
    </article></li>`;
}
const liveWorkshops:Record<string,{date:string;ids:number[];times:string[]}> = {
  "st-patricks-day":{date:"Saturday, March 13, 2027",ids:[101857987,101857996,101858000,101858002,101858008,101858018],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "secret-garden":{date:"Saturday, March 27, 2027",ids:[101858901,101858908,101858915,101858916,101858923,101858927],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "mothers-day":{date:"Saturday, May 8, 2027",ids:[101859533,101859535,101859543,101859552,101859555,101859573],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "fathers-day":{date:"Saturday, June 19, 2027",ids:[101859536,101859544,101859553,101859556,101859574,101859577],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "pride":{date:"Saturday, June 26, 2027",ids:[101859537,101859545,101859554,101859557,101859575,101859578],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "galentines":{date:"Saturday, February 13, 2027",ids:[101840782,101840828,101840844,101840855,101840869,101840880],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
  "new-year":{date:"Friday, January 1, 2027",ids:[101838885,101838912,101838921,101838938,101838952,101838971],times:["11 AM","11 AM","1 PM","1 PM","3 PM","3 PM"]},
};
function workshopCard(ed:Edition,w:Workshop,i:number) {
  const id=ed.slug+"-"+(i+1);
  const mat=[ed.mat,"#fff5d8",ed.punch,"#d6e6ff","#ffd0be","#e4d7f9","#e2f1b5"][i];
  const group=w.recipient||w.medium;
  const live=liveWorkshops[ed.slug];
  const booking=live?.ids[i];
  const fee=ed.slug==="fathers-day" && w.title==="Checkmate, Dad" ? " Firing included. Only the board gets clear glaze. Book one seat per person." : w.medium==="Pottery"?" Firing and glazing cost extra.":"";
  const info=booking?live.date+" · "+live.times[i]+" CT · 90 min · $55 per person."+fee:"";
  const marker=w.recipient?"For "+w.recipient:(ed.slug==="halloween"?"Room ":ed.slug==="mothers-day"||ed.slug==="fathers-day"?"Exhibit ":"Workshop ")+"0"+(i+1);
  return `<li class="slot" data-group="${esc(group)}" id="${id}" style="--mat:${mat}">
    <article class="card">${frame(ed.slug,w.alt,i,w.medium)}
    <button type="button" class="heart" aria-pressed="false" data-action="save" data-id="${id}" aria-label="Save ${esc(w.title)}">${icon("heart")}</button>
    <div class="cardcopy"><span class="micro">${booking?esc(live.times[i]+" CT · 90 min · $55 per person"):esc(marker)}</span>
      <h2><button class="details" type="button" aria-haspopup="dialog" data-action="detail" data-id="${id}">${esc(w.title)}</button></h2>
      <p>${esc(w.line)}${booking&&fee?`<br><strong>${esc(fee.trim())}</strong>`:""}</p><div class="more" aria-hidden="true">See project ${icon("plus")}</div>
      ${booking?`<a class="pill join" style="text-decoration:none;text-align:center;box-sizing:border-box" data-city="chicago" data-class-name="${esc(w.title)}" data-booking="${esc(info)}" aria-label="Book ${esc(w.title)}" href="https://colorcocktailfactory.as.me/?appointmentType=${booking}">Book now</a>`:`<button type="button" class="pill join" data-action="join" data-id="${id}" aria-haspopup="dialog" aria-label="Join the waitlist for ${esc(w.title)}">Join the waitlist</button>`}
    </div></article></li>`;
}
function controls(ed:Edition,c?:Collection) {
  const schedule=liveWorkshops[ed.slug];
  const gift=ed.slug==="christmas";
  const groups=c?Array.from(new Set(c.events.map(w=>w.recipient||w.medium))):["Seasonal","Year-round"];
  return `<section class="discover" aria-label="${c?"Workshop ideas":"Browse special occasions"}">
   ${c?`<p class="intro">${esc(c.note)}</p>`:`<div class="lookup"><input id="query" type="search" placeholder="Search a holiday, class or project…" aria-label="Search holidays and workshops">
   <select id="month" aria-label="Browse by month"><option value="">Any month</option>${calendar.map(m=>`<option>${m}</option>`).join("")}</select></div>`}
   ${gift?'<h2 class="gift">Who’s on your list?</h2>':""}
   <div class="switches"><div class="moods" role="group" aria-label="${gift?"Gift recipient":c?"Filter by medium":"Filter occasions"}">
    ${["All",...groups].map((group,i)=>`<button type="button" class="filter" data-filter="${esc(group)}" aria-pressed="${i===0}">${esc(group)}</button>`).join("")}
   </div><button type="button" class="pill" id="shuffle" data-action="shuffle">${icon("dice")} Surprise me</button></div>
   <p class="info-line" role="status"><span id="result">${c?c.events.length+(schedule?" workshops":" workshop ideas"):all.length+" occasions"}</span> · ${schedule?esc(schedule.date+" · Chicago · All times Central"):c?"Join a waitlist for booking updates.":"Choose a theme to see its workshops."}</p>
   <div id="empty" hidden><p>No matches this time.</p><button type="button" class="plain" data-action="reset">Show everything</button></div>
   <ul class="board" id="board">${c?c.events.map((w,i)=>workshopCard(ed,w,i)).join("\n"):all.map(coverCard).join("\n")}</ul>
   ${schedule?"":`<noscript><p class="info-line">For the waitlist, <a href="mailto:support@colorcocktailfactory.com">email the studio</a> with your workshop choice.</p></noscript>`}
  </section>`;
}
function end(ed:Edition) {
  const next=all[(all.indexOf(ed)+1)%all.length];
  return `${ed===hub?"":`<div class="other"><a href="${hubPath}">← All occasions</a><a href="${next.link}">Next up · ${esc(next.title)} →</a></div>`}
  <section class="mail" aria-labelledby="ps">${ed===hub?cutout("festive",6,"post"):cutout(ed.sheet,ed.pair*2+1,"post")}
  <div><h2 id="ps">${ed===hub?"In the mood to make?":"One for the table."}</h2>
  <p>${ed===hub?"See what’s on the calendar at our Pilsen studio.":esc(collection(ed)!.tagline)}</p>
  ${ed===hub?'<a class="pill" href="/events?city=chicago">See scheduled classes →</a>':'<button class="pill" type="button" data-action="note">Draw a conversation card</button>'}</div></section></main>
  <footer>${logo}<p>1142 W. 18th Street &nbsp;·&nbsp; Chicago, IL 60608</p><div><button type="button" class="plain" data-action="info">Studio info${ed.slug==="new-year"?"":" &amp; artwork"}</button><div id="poster-booking"></div></div></footer>
  </div>
  <dialog id="modal" aria-labelledby="heading"><button type="button" class="close" data-action="close" aria-label="Close dialog" autofocus>${icon("x")}</button><div id="inside"></div></dialog>`;
}
export function occasionPage(slug?:string) {
  const ed=slug===undefined?hub:editions.find(e=>e.slug===slug);
  if(!ed)return new Response("Occasion not found",{status:404});
  const c=collection(ed);
  const title=ed.title+(ed===hub?"": " · "+ed.when)+" | Chicago Art Workshops | Color Cocktail Factory";
  const description=liveWorkshops[ed.slug]?ed.title+" in Pilsen, Chicago on "+liveWorkshops[ed.slug].date+". Book a 90-minute workshop for $55 per person."+(ed.slug==="fathers-day"?" Chess set firing is included. Other pottery firing and glazing cost extra.":" Pottery firing and glazing cost extra."):c?ed.subtitle+" Explore "+c.events.length+" "+ed.title+" workshop ideas in Pilsen, Chicago. Join a waitlist for booking updates.":
    "Browse Chicago art workshops by holiday or occasion. Discover handmade gifts, date nights, pottery, painting and mosaics at Color Cocktail Factory in Pilsen.";
  const vars=`--canvas:${ed.canvas};--cherry:${ed.accent};--ruby:${ed.accent};--heading:${ed.headline};--punch:${ed.punch};--mat:${ed.mat};--size:${ed.size}`;
  const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><link rel="canonical" href="${domain+ed.link}">
<meta name="theme-color" content="${ed.canvas}"><meta name="description" content="${esc(description)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(ed.title)} at Color Cocktail Factory">
<meta property="og:url" content="${domain+ed.link}"><meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${domain}/occasions/${c?ed.slug:"covers"}.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/valentine-2027/fonts/fraunces.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="/valentine-2027/board.css">
<link rel="stylesheet" href="/occasions/poster.css">
<link rel="stylesheet" href="/occasions/booking-tracking.css">
<script defer src="/occasions/booking-tracking.js"></script>
<noscript><style>.switches,.lookup,.heart,.more,button.join,.mail button,nav,footer button{display:none!important}button.details{pointer-events:none}</style></noscript>
</head><body class="${ed.texture} ${ed===hub?"hub":"edition"}" style="${vars}">
${paper}${masthead(ed)}${controls(ed,c)}${end(ed)}
<script type="application/json" id="collection">${JSON.stringify({slug:ed.slug,title:ed.title,index,prompts:c?.prompts,events:c?.events}).replace(/</g,"\\u003c")}</script>
<script src="/occasions/poster.js?v=credits2"></script></body></html>`;
  return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8"}});
}
