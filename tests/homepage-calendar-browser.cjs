const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = process.env.CCF_BASE_URL || 'http://127.0.0.1:8891';
(async () => {
 const browser = await chromium.launch({ channel: 'chrome', headless: true });
 const results = [];
 const cityContext = await browser.newContext();
 await cityContext.addInitScript(() => localStorage.setItem('preferredCity', 'eugene'));
 const cityPage = await cityContext.newPage();
 await cityPage.goto(root + '/eugene?city=chicago');
 await cityPage.getByRole('heading', { name: 'Discover classes in Eugene', exact: true }).waitFor();
 await cityPage.getByRole('button', { name: /^Pottery(?: \(\d+\))?$/ }).click();
 assert.equal(new URL(cityPage.url()).pathname, '/eugene', 'the dedicated page keeps its URL after hydration');
 assert.equal(await cityPage.locator('link[rel="canonical"]').getAttribute('href'), 'https://colorcocktailfactory.com/eugene');
 assert.match(await cityPage.getByRole('heading', { level: 1 }).innerText(), /Pottery classes\s+in Eugene/);
 await cityPage.goto(root + '/');
 await cityPage.getByRole('heading', { name: 'Discover classes in Chicago', exact: true }).waitFor();
 assert.equal(await cityPage.locator('link[rel="canonical"]').getAttribute('href'), 'https://colorcocktailfactory.com/');
 assert.equal(await cityPage.getByRole('link', { name: 'Explore Eugene' }).getAttribute('href'), '/eugene#workshops');
 await cityContext.close();
 for (const width of [1440, 768, 390, 375]) {
  console.log("Checking viewport", width);
  const context = await browser.newContext({ viewport: { width, height: 1000 }, reducedMotion: "reduce" });
  if (process.env.CCF_CALENDAR_SNAPSHOT) await context.route('**/api/homepage', route => route.fulfill({ json: JSON.parse(fs.readFileSync(process.env.CCF_CALENDAR_SNAPSHOT)) }));
  const page = await context.newPage();
  const errors=[]; page.on('pageerror', error=>errors.push(error.message));
  await page.goto(root + '/?city=chicago', { waitUntil: 'networkidle' });
  const calendar = page.locator('#class-calendar');
  await calendar.locator('[data-click-id="calendar-class"]').first().waitFor();
  await page.getByRole('tab', { name: 'Next week', exact: true }).click();
  await calendar.scrollIntoViewIfNeeded();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'page does not overflow horizontally');
  assert.equal(await page.getByRole('heading', { name: 'Discover classes in Chicago', exact:true }).count(),1);
  const order = await page.evaluate(() => ['workshops','featured-title','classes','private-party','class-calendar','our-studios'].map(id=>document.getElementById(id)?.getBoundingClientRect().top));
  assert.ok(order.every((n,i)=>i===0||n>order[i-1]), JSON.stringify(order));
  const columns = await calendar.locator('[class*="column_"]').evaluateAll(nodes => nodes.map(n=>({x:n.getBoundingClientRect().x, width:n.getBoundingClientRect().width, display:getComputedStyle(n).display})));
  assert.equal(columns.length,7);
  if(width<760) {assert.ok(Math.abs(columns[0].width-width*.44)<2); assert.equal(columns[0].display,'flex');}
  const groups = await calendar.locator('[class*="cell_"]').evaluateAll(nodes=>nodes.map(n=>({y:n.getBoundingClientRect().y, columns:getComputedStyle(n).gridTemplateColumns})));
  if(width>=760) assert.ok(Math.abs(groups[0].y-groups[3].y)<2,'desktop time bands align');
  if(process.env.CCF_SCREENSHOT_DIR){fs.mkdirSync(process.env.CCF_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:`${process.env.CCF_SCREENSHOT_DIR}/calendar-${width}.png`});}
  await calendar.locator('[data-click-id="calendar-class"]').first().click();
  const dialog=page.getByRole('dialog',{name:/./});
  await dialog.waitFor();
  if(process.env.CCF_SCREENSHOT_DIR)await page.screenshot({path:`${process.env.CCF_SCREENSHOT_DIR}/panel-${width}.png`});
  const book=dialog.locator('a[href*="/datetime/"]');
  assert.equal(await book.count(),1);
  const href=await book.getAttribute('href');
  const parsed=new URL(href); assert.match(parsed.pathname,/\/appointment\/\d+\/calendar\/12216179\/datetime\//);
  assert.ok(parsed.searchParams.get('appointmentTypeIds[]')); assert.equal(parsed.searchParams.get('timezone'),'America/Chicago');
  const box=await dialog.boundingBox();
  if(width>=900) assert.ok(Math.abs(box.x-(width-460))<2); else assert.ok(Math.abs(box.width-width)<2);
  console.log("Panel checked", width);
  await page.keyboard.press('Escape'); await dialog.waitFor({state:'hidden'});
  await calendar.locator('[data-click-id="calendar-month"]').click();
  await page.getByRole('dialog',{name:'Choose a week'}).waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#class-search').fill('no-such-workshop-zz');
  await calendar.getByRole('heading',{name:/No /}).waitFor();
  await page.locator('#class-search').fill('');
  await page.getByRole('tab',{name:'This week',exact:true}).click();
  if(width>=1000){const wide=await calendar.locator('[class*="cell_"]').evaluateAll(nodes=>nodes.some(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length===2));assert.ok(wide,'wide current-week days use two-up tiles');}
  const collapsed=calendar.getByRole('button',{name:/Show .*\(past\)/});
  if(await collapsed.count()){const count=await collapsed.count();await calendar.locator('[class*="scroller_"]').evaluate(n=>n.scrollLeft=0);await calendar.scrollIntoViewIfNeeded();await collapsed.first().click();assert.equal(await collapsed.count(),count-1);}
  await page.getByRole('combobox',{name:'Studio',exact:true}).selectOption('eugene');
  await calendar.getByRole('heading',{name:/in Eugene/}).waitFor();
  const wrongCity=await calendar.locator('[data-click-id="calendar-class"]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-appointment-id')));
  assert.equal(errors.length,0,errors.join('\n'));
  results.push({width,columns:columns.map(c=>Math.round(c.width)),href,eugeneTiles:wrongCity.length,errors});

  await context.close();
 }
 await browser.close(); console.log(JSON.stringify(results,null,2));
})().catch(error=>{console.error(error);process.exit(1);});
