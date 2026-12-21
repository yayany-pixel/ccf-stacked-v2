(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const { index, events, prompts, title } = JSON.parse($("#collection").textContent);
  const catalog = new Map(index.map(w=>[w.id,w]));
  const cards = $$("#board .slot");
  const dialog = $("#modal"), inside = $("#inside");
  const query = $("#query"), month = $("#month");
  const key = "ccf.special-occasions.picks.v1";
  const esc = (v) => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const icon = (id) => `<svg class="ic symbol-${id}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const normal = s => s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const picks = new Set();
  let group = "All", last = "", view = "", note = -1;
  function loadPicks() {
    try {
      const list = JSON.parse(localStorage.getItem(key)||"[]");
      picks.clear();
      if(Array.isArray(list))list.forEach(id=>{if(catalog.has(id))picks.add(id);});
    } catch { /* Keep the current selections in memory when storage is disabled. */ }
    syncPicks();
  }
  function syncPicks() {
    $("#count").textContent = picks.size;
    $("#myPicks").classList.toggle("nonempty",picks.size>0);
    $$('[data-action="save"]').forEach(button=>{
      const id = button.dataset.id;
      const chosen = picks.has(id);
      button.setAttribute("aria-pressed",String(chosen));
      button.setAttribute("aria-label",(chosen?"Remove from picks, ":"Save ")+catalog.get(id).title);
      if(button.classList.contains("save-wide"))button.innerHTML = icon("heart")+(chosen?"Saved":"Save");
    });
  }
  function toggle(id) {
    if(!catalog.has(id))return;
    if(picks.has(id))picks.delete(id);else picks.add(id);
    try { localStorage.setItem(key,JSON.stringify([...picks])); } catch {}
    if(view==="picks")showPicks();
    syncPicks();
  }
  function show(next,html,wide=false) {
    view=next;
    inside.innerHTML=html;
    dialog.classList.toggle("wide",wide);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    const h=$("#heading");
    h.setAttribute("tabindex","-1");
    h.focus({preventScroll:true});
  }
  function showPicks() {
    const items=[...picks].map(id=>{
      const w=catalog.get(id);
      return `<div class="pick"><a class="jump" href="${w.page}#${id}" data-action="jump" data-id="${id}">
        <div><strong>${esc(w.title)}</strong><small>${esc(w.occasion)} →</small></div></a>
        <button class="heart" type="button" data-action="save" data-id="${id}" aria-label="Remove from picks, ${esc(w.title)}" aria-pressed="true">${icon("heart")}</button></div>`;
    }).join("");
    show("picks",`<div class="panel"><p class="kicker">Special occasions</p><h2 id="heading">My picks</h2>
      ${items||"<p>Open an occasion and tap the heart on a workshop to save it here.</p>"}
      <p class="mini">Saved on this device. Valentine’s Night has its own list. Open a workshop to see booking options.</p>
      <button type="button" class="pill" data-action="close">Keep exploring</button></div>`);
  }
  function project(id) {
    const i=cards.findIndex(el=>el.id===id);
    if(!events || i<0)return;
    return {w:events[i],photo:cards[i].querySelector(".photo").outerHTML,mat:cards[i].style.getPropertyValue("--mat")};
  }
  function detail(id) {
    const item=project(id);
    if(!item)return;
    const {w,photo,mat}=item;
    const booking=document.getElementById(id)?.querySelector("a[data-booking]");
    show("detail",`<div class="modalgrid" style="--mat:${mat}">
      <div class="modal-picture">${photo}</div>
      <div class="modal-copy"><div class="kicker">${esc(w.medium)} · Pilsen</div>
      <h2 id="heading">${esc(w.title)}</h2><p>${esc(w.detail)}</p>
      <p class="mini">${booking?esc(booking.dataset.booking):"This workshop is in the works. Join the waitlist for an email if booking opens."}</p>
      <div class="row">${booking?booking.outerHTML:`<button type="button" class="pill join" data-action="join" data-id="${id}">Join the waitlist</button>`}
      <button type="button" class="pill save-wide" data-action="save" data-id="${id}">Save</button></div></div></div>`,true);
    syncPicks();
  }
  function signup(id) {
    const {w,photo,mat}=project(id);
    show("join",`<div class="panel signup" style="--mat:${mat}"><p class="kicker">Color Cocktail Factory · Chicago</p>
      <h2 id="heading">Join the waitlist</h2>
      <div class="chosen">${photo}<div class="what"><strong>${esc(w.title)}</strong><span>${esc(title)}</span></div></div>
      <p>We’ll email you if booking opens for this workshop. Dates and prices are still being planned.</p>
      <form name="special-occasions-waitlist" action="/netlify-forms.html" method="POST">
      <input type="hidden" name="form-name" value="special-occasions-waitlist">
      <input type="text" name="bot-field" tabindex="-1" autocomplete="off" hidden>
      <input type="hidden" name="occasion" value="${esc(title)}">
      <input type="hidden" name="workshop" value="${esc(w.title)}">
      <input type="hidden" name="workshopId" value="${esc(id)}">
      <label for="email">Email address</label><input type="email" name="email" id="email" maxlength="254" required autocomplete="email" placeholder="you@example.com">
      <p role="alert"></p><button class="pill join" type="submit">Join the waitlist</button>
      <p class="mini">Free to join. This request doesn’t reserve a seat or sign you up for a newsletter.</p></form></div>`);
    const form=inside.querySelector("form");
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      const button=form.querySelector("button");
      if(button.disabled||!form.reportValidity())return;
      const error=form.querySelector('[role="alert"]');
      error.textContent="";
      button.disabled=true;
      button.textContent="Joining…";
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),16000);
      try {
        const response=await fetch(form.action,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
          body:new URLSearchParams(new FormData(form)).toString(),signal:controller.signal});
        if(!response.ok)throw Error("Waitlist request failed");
        if(form.isConnected&&dialog.open)show("joined",`<div class="panel"><p class="kicker">${esc(title)}</p><h2 id="heading">You’re on the list!</h2>
          <p>We’ll email you if <strong>${esc(w.title)}</strong> opens for booking. You’ll still need to book your seat.</p>
          <button type="button" class="pill next" data-action="close">Keep exploring</button></div>`);
      } catch {
        const subject=encodeURIComponent("Waitlist – "+title+" – "+w.title);
        error.innerHTML=`We couldn’t confirm your request. Try again or <a href="mailto:support@colorcocktailfactory.com?subject=${subject}">email the studio</a>.`;
        button.textContent="Try again";
        button.disabled=false;
      } finally { clearTimeout(timer); }
    });
  }
  function studio() {
    show("info",`<div class="panel"><p class="kicker">Color Cocktail Factory</p>
      <h2 id="heading">Visit us in Pilsen</h2><p>1142 W. 18th Street<br>Chicago, IL 60608</p>
      <p><a href="/events?city=chicago">See scheduled classes</a> · <a href="mailto:support@colorcocktailfactory.com">Email the studio</a></p>
      <details open><summary>How do I reserve a spot?</summary><p>Choose Book now to check availability and reserve through Acuity. For workshops with a waitlist, leave your email for booking updates.</p></details>
      <details><summary>About the artwork</summary><p>${location.pathname.replace(/\/+$/, "") === "/special-occasions/new-year" ? "These illustrations show project ideas. Your finished piece will be one of a kind." : "The cutouts and project examples for these collections were created with AI. The cauldron photo comes from the studio. Each finished piece will look different."}</p></details>
      <a class="pill" href="/special-occasions">All special occasions</a></div>`);
  }
  function question() {
    note=note<0?Math.floor(Math.random()*prompts.length):(note+1)%prompts.length;
    show("note",`<div class="panel note">${icon("heart")}<p class="kicker">${esc(title)} · ${note+1} / ${prompts.length}</p>
      <h2 id="heading">${esc(prompts[note])}</h2><button type="button" class="pill" data-action="note">Draw another</button></div>`);
  }
  function filter() {
    const words=normal(query?.value||"").split(" ").filter(Boolean);
    let n=0;
    cards.forEach(el=>{
      const match=(group==="All"||el.dataset.group===group)&&(!month?.value||el.dataset.month.includes(month.value))&&
        words.every(word=>normal(el.dataset.search).includes(word));
      el.hidden=!match;
      if(match)n++;
    });
    $$(".filter").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===group)));
    $("#empty").hidden=n>0;
    $("#shuffle").disabled=n===0;
    $("#result").textContent=n+(events?" workshop":" occasion")+(n===1?"":"s");
  }
  function shuffle() {
    let visible=cards.filter(el=>!el.hidden);
    if(!visible.length)return;
    if(visible.length>1)visible=visible.filter(el=>el!==last);
    const chosen=visible[Math.floor(Math.random()*visible.length)];
    last=chosen;
    if(events)detail(chosen.id);else chosen.querySelector("a").click();
  }
  document.addEventListener("click",ev=>{
    const btn=ev.target.closest("[data-action],[data-filter]");
    if(!btn)return;
    const {action,id,filter:value}=btn.dataset;
    if(value){
      group=value;
      if(month&&group!=="Seasonal")month.value="";
      filter();
      return;
    }
    switch(action){
      case "jump":
        if(project(id)){ev.preventDefault();detail(id);}
        break;
      case "save": toggle(id);break;
      case "picks": showPicks();break;
      case "detail": detail(id);break;
      case "join": signup(id);break;
      case "info": studio();break;
      case "note": question();break;
      case "shuffle": shuffle();break;
      case "reset": group="All";query.value="";month.value="";filter();break;
      case "close": dialog.close();break;
    }
  });
  dialog.addEventListener("click",ev=>{if(ev.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{
    view="";
    inside.replaceChildren();
    if(catalog.has(location.hash.slice(1)))history.replaceState(null,"",location.pathname+location.search);
  });
  query?.addEventListener("input",filter);
  month?.addEventListener("change",()=>{group=month.value?"Seasonal":"All";filter();});
  window.addEventListener("storage",loadPicks);
  window.addEventListener("pageshow",()=>{loadPicks();filter();});
  function deepLink(){if(events&&location.hash)detail(location.hash.slice(1));}
  window.addEventListener("hashchange",deepLink);
  loadPicks();
  filter();
  deepLink();

  // Keep the widest line clear of the cutouts, even when the fallback font is wider.
  function fitTitle(){
    const heading=$("#title"), hero=$(".hero");
    heading.style.fontSize="";
    const limit=hero.clientWidth*(window.innerWidth<=560 ? .92 : .54);
    if(limit>0&&heading.offsetWidth>limit){
      const scale=limit/heading.offsetWidth;
      heading.style.fontSize=(parseFloat(getComputedStyle(heading).fontSize)*scale)+"px";
    }
  }
  if(document.fonts)document.fonts.ready.then(fitTitle);
  window.addEventListener("resize",fitTitle);

  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(!reduced.matches && "IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(({target,isIntersecting})=>{
        if(!isIntersecting)return;
        target.style.setProperty("--delay",(cards.indexOf(target)%3)*55+"ms");
        target.classList.add("appear");
        observer.unobserve(target);
      });
    },{rootMargin:"0px 0px 50px 0px"});
    cards.forEach(el=>observer.observe(el));
    const hero=$(".hero");
    window.addEventListener("scroll",()=>{
      if(window.innerWidth>560&&window.scrollY<900)hero.style.setProperty("--drift",Math.min(window.scrollY*.065,35)+"px");
    },{passive:true});
  }
})();
