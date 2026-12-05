const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const base=process.env.CCF_BASE_URL||'http://localhost:8889';
const out=process.env.CCF_AUDIT_OUTPUT||'../../work/browser-audit';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch(); const results=[];
 const routes=['/','/eugene','/activities','/activities/beginner-wheel','/chicago/date-night','/events','/collections','/collections/pottery','/gift-cards','/private-events','/group-pricing','/kids','/chicago/kids-pottery-classes','/birthday-parties','/bachelorette-parties','/team-building','/blog','/teach','/pottery-membership','/missing-audit-page'];
 for(const width of [1440,768,390]){
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  // No purchase, lead, or external measurement request is submitted during audit.
  await context.route('**/*',route=>{
   const request=route.request(),url=new URL(request.url());
   if(request.method()!=='GET')return route.abort();
   if(/google-analytics|googletagmanager|facebook|clarity\.ms|analytics\.tiktok|openai\.com\/pixel/.test(url.hostname))return route.abort();
   return route.continue();
  });
  const page=await context.newPage();
  for(const route of routes){
   const errors=[]; const handler=e=>errors.push(e.message);page.on('pageerror',handler);
   const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:60000});
   await page.waitForTimeout(650);
   const info=await page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+1,bg:getComputedStyle(document.body).backgroundColor,theme:document.documentElement.dataset.theme,h1:document.querySelector('h1')?.textContent,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),invalidLinks:[...document.querySelectorAll('a[href]')].filter(a=>/undefined|null|javascript:/.test(a.getAttribute('href'))).map(a=>a.getAttribute('href'))}));
   results.push({width,route,status:response.status(),...info,errors});
   if(['/', '/activities/beginner-wheel','/kids','/private-events','/gift-cards'].includes(route))await page.screenshot({path:out+'/'+width+'-'+(route==='/'?'home':route.replaceAll('/','_'))+'.png',fullPage:false});
   page.off('pageerror',handler);
  }
  await page.goto(base+'/',{waitUntil:'networkidle'});
  if(await page.locator('#class-shelf').count()){
   await page.locator('#class-shelf').scrollIntoViewIfNeeded();
   const geometry=await page.locator('#class-shelf').evaluate(n=>({width:n.clientWidth,scrollWidth:n.scrollWidth,cards:[...n.children].map(x=>({width:x.getBoundingClientRect().width,top:x.getBoundingClientRect().top}))}));
   assert.ok(geometry.cards.every(c=>Math.abs(c.top-geometry.cards[0].top)<1),'single row');
   if(width===1440)assert.ok(Math.abs(geometry.cards[0].width-(geometry.width-54)/4)<3,'four desktop cards');
   if(width===390)assert.ok(geometry.cards[0].width<geometry.width&&geometry.cards[0].width>geometry.width*.8,'mobile peek');
   await page.getByRole('button',{name:'Next classes',exact:true}).click();await page.waitForTimeout(100);
   assert.ok(await page.locator('#class-shelf').evaluate(n=>n.scrollLeft>0),'next moves shelf');
   await page.locator('#class-shelf').focus();await page.keyboard.press('End');await page.waitForTimeout(100);
   assert.ok(await page.getByRole('button',{name:'Next classes',exact:true}).isDisabled(),'end disables next');
   await page.keyboard.press('Home');await page.waitForTimeout(100);
   assert.ok(await page.getByRole('button',{name:'Previous classes',exact:true}).isDisabled(),'home disables previous');
   results.push({width,carousel:'passed',geometry});
  }
  await context.close();
 }
 await browser.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify({pages:results.filter(r=>r.route).length,issues:results.filter(r=>r.overflow||r.errors?.length||r.invalidLinks?.length||r.status>=500),statuses:results.filter(r=>r.status>=400).map(r=>({route:r.route,status:r.status,width:r.width})),carousel:results.filter(r=>r.carousel).map(r=>({width:r.width,result:r.carousel}))},null,2));
})().catch(e=>{console.error(e);process.exit(1)});
