const {chromium}=require('C:/Users/Taras/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs/promises');
(async()=>{
 const {SWINFORD_PROJECT:p}=await import('../data/swinford-project.mjs');
 const base=process.env.SWINFORD_TEST_URL||'http://127.0.0.1:8792',origin=new URL(base).origin;
 const browser=await chromium.launch({channel:'msedge',headless:true}),results=[];
 await fs.mkdir('work/swinford-browser',{recursive:true});
 try{for(const width of [360,390,768,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<600,reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{localStorage.setItem('whatsappClosed','true');localStorage.setItem('htss_cookie_consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));});
  await ctx.route('**/*',route=>{const r=route.request(),u=new URL(r.url());if(u.origin!==origin||!['GET','HEAD'].includes(r.method()))return route.abort();return route.continue();});
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const r=await page.goto(base+p.detailUrl);assert.equal(r.status(),200);assert.equal(await page.locator('h1').count(),1);
  await page.waitForFunction(()=>document.querySelector('.project-photo-open')?.hasAttribute('aria-keyshortcuts'));
  const photo=page.locator('.project-photo-open');await photo.focus();await page.keyboard.press('ArrowRight');assert.equal(await photo.getAttribute('href'),'/'+p.images[1].full);
  await page.keyboard.press('Enter');const viewer=page.locator('.project-viewer');await viewer.waitFor({state:'visible'});
  for(let n=1;n<=3;n++){const image=p.images[n%3];await viewer.locator('img').evaluate(i=>i.decode());assert.equal(await viewer.locator('img').getAttribute('src'),'/'+image.full);await page.keyboard.press('ArrowRight');}
  await page.keyboard.press('Escape');assert.equal(await viewer.isVisible(),false);assert.equal(await photo.evaluate(e=>e===document.activeElement),true);
  assert.equal(await page.locator('.project-photo-dot').count(),0);assert.ok(await page.locator('a[href="/services/furniture-assembly"]').count()>0);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'})); await page.screenshot({path:`work/swinford-browser/detail-${width}.png`,fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(base+'/#project-'+p.id);const card=page.locator(`[data-project-id="${p.id}"]`);await card.scrollIntoViewIfNeeded();
  assert.equal(await page.locator('#projects .project-card').count(),6);assert.equal(await card.count(),1);assert.equal(await card.locator('time').innerText(),'11 December 2026');
  assert.equal(await card.locator('.project-photo img').first().evaluate(i=>i.complete&&i.naturalWidth>0),true);
  assert.equal(await card.locator('.project-service-link').getAttribute('href'),'/pricing#pricing-furniture');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'})); await page.screenshot({path:`work/swinford-browser/card-${width}.png`});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);results.push({width,detail:true,card:true,images:3,keyboard:true,lightbox:true,noOverflow:true});await ctx.close();
 }}finally{await browser.close();}
 await fs.writeFile('work/swinford-browser/result.json',JSON.stringify({passed:true,base,results},null,2));console.log(JSON.stringify({passed:true,results}));
})().catch(e=>{console.error(e.message);process.exit(1);});
