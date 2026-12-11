import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {handleMarkdown,acceptsMarkdown} from '../server/markdown/negotiation.mjs';
import {PUBLIC_PAGES} from '../server/markdown/public-pages.generated.mjs';
import {generatedFiles,catalogueMarkdown} from '../scripts/generate-markdown.mjs';
import {CATALOGUE,money} from '../js/pricing-catalogue.mjs';
import {parseHtml,htmlToMarkdown,metadata} from '../server/markdown/html.mjs';
const origin='https://hometechmayo.ie';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r\n','\n');
const review={id:'11111111-1111-4111-8111-111111111111',name:'Public display name',rating:5,text:'Careful assembly and a useful result.',date:1796112000000,categoryLabel:'Furniture Assembly',images:[{storage_key:'private-object',url:'/api/reviews/images/private/960'}],customer_email:'PRIVATE_EMAIL',moderation_notes:'PRIVATE_NOTES'};
function fixture(path='/',accept='text/markdown',{headers={},env={},status=200,type='text/html; charset=utf-8'}={}) {
  const request=new Request(origin+path,{headers:{...headers,...(accept?{Accept:accept}:{})}});
  const upstream=new Response('<!doctype html><h1>Original HTML remains unchanged</h1>',{status,headers:{'Content-Type':type,'Strict-Transport-Security':'max-age=31536000','Content-Security-Policy':"default-src 'self'",'X-Frame-Options':'DENY',...headers}});
  let received;
  return {request,upstream,get received(){return received;},async run(){return handleMarkdown({request,env,next:async forwarded=>{received=forwarded;return upstream;}});}};
}
test('Markdown negotiation requires an explicit acceptable media type; normal browser and q=0 remain HTML',()=>{
  for(const value of ['text/markdown','text/html, text/markdown','TEXT/MARKDOWN; charset=utf-8','text/markdown;q=0.2','application/json, text/markdown; q=1'])assert.equal(acceptsMarkdown(value),true,value);
  for(const value of ['', '*/*','text/html,application/xhtml+xml,*/*;q=0.8','text/markdownx','text/markdown;q=0','text/markdown;q=0.000','text/markdown;q=bogus','text/markdown;q=2'])assert.equal(acceptsMarkdown(value),false,value);
});
test('all 14 public pages preserve browser HTML bytes and security headers while explicitly bypassing shared caches',async()=>{
  assert.equal(Object.keys(PUBLIC_PAGES).length,14);
  for(const path of Object.keys(PUBLIC_PAGES)) {
    const f=fixture(path,'text/html,application/xhtml+xml,*/*;q=0.8');
    const response=await f.run();
    assert.equal(response.status,200);
    assert.equal(await response.text(),'<!doctype html><h1>Original HTML remains unchanged</h1>');
    assert.match(response.headers.get('Content-Type'),/^text\/html/);
    assert.equal(response.headers.get('Content-Security-Policy'),"default-src 'self'");
    assert.equal(response.headers.get('X-Frame-Options'),'DENY');
    assert.equal(response.headers.get('Vary'),'Accept');
    for(const key of ['Cache-Control','CDN-Cache-Control','Cloudflare-CDN-Cache-Control'])assert.equal(response.headers.get(key),'no-store');
    assert.equal(f.received,f.request);
  }
});
test('all public Markdown documents contain canonical metadata, real business/contact content and original structured data',async()=>{
  for(const [path,page] of Object.entries(PUBLIC_PAGES)) {
    const response=await fixture(path).run(),body=await response.text();
    assert.equal(response.headers.get('Content-Type'),'text/markdown; charset=utf-8');
    assert.equal(response.headers.get('Content-Signal'),'search=yes,ai-input=yes,ai-train=no');
    assert.match(body,/Home Tech Solutions & Services/);
    assert.ok(body.includes('canonical: "'+page.canonical+'"'));
    for(const term of ['County Mayo','Castlebar','Ballina','Westport','Foxford','083 349 8496','info@hometechmayo.ie'])assert.ok(body.includes(term),path+' '+term);
    if(page.structuredData.length)assert.match(body,/```json\n/);
    assert.equal(Number(response.headers.get('x-markdown-tokens')),Math.ceil(new TextEncoder().encode(body).length/4));
    assert.equal(response.headers.get('x-markdown-tokens-estimated'),'true');
    assert.doesNotMatch(body,/<form|<input|<script|REVIEWS_HASH_SECRET|api\/reviews|api\/quote|\/admin\/reviews|Turnstile_SECRET/i);
  }
});
test('generation is deterministic, uses catalogue prices and prevents stale derived content from silently passing tests',()=>{
  for(const [file,value] of Object.entries(generatedFiles()))assert.equal(read(file),value,file);
  const md=catalogueMarkdown();
  for(const service of CATALOGUE) {
    assert.ok(md.includes(service.name.replace(/([\\`*_\[\]<>])/g,'\\$1')),service.id);
    if(service.price!==null)assert.ok(md.includes(money(service.price)),service.id);
  }
  assert.match(md,/Computer Diagnostics:\*\* €40\.00 standalone customer drop-off/);
  assert.match(md,/RAM Replacement — labour:\*\* From €40\.00/);
  assert.match(md,/Minimum on-site labour per separate visit: \*\*€50\.00/);
  assert.match(md,/5% for 6–10 units; 10% for 11\+ units/);
  const home=PUBLIC_PAGES['/'].markdown;
  assert.match(home,/Bathroom Ventilation Upgrade/);
  assert.match(home,/Two Residential Properties in Westport/);
  assert.match(home,/Large Ornate Mirror Installation/);
  assert.match(home,/\?\n/); // FAQ question headings remain content even inside buttons.
  assert.doesNotMatch(home,/\n###\s*\n/);
  assert.match(PUBLIC_PAGES['/reviews'].markdown,/Google Review/);
  assert.match(PUBLIC_PAGES['/reviews'].markdown,/Bark Review/);
});
test('API/admin/assets/private paths, unknown pages and write methods never enter content negotiation',async()=>{
  for(const path of ['/admin/reviews','/api/reviews/admin/session','/api/reviews','/api/quote','/assets/logo/logo.svg','/js/main.js','/robots.txt','/sitemap.xml','/server/reviews/worker.mjs','/not-a-page','/reviews.html']) {
    const f=fixture(path),response=await f.run();assert.equal(response,f.upstream,path);
  }
  const request=new Request(origin+'/reviews',{method:'POST',headers:{Accept:'text/markdown'},body:'private'});
  const response=new Response('method unchanged',{status:405});
  assert.equal(await handleMarkdown({request,next:()=>response}),response);
});
test('redirects, authentication denial, 404 and non-HTML upstream responses are preserved rather than replaced',async()=>{
  for(const status of [301,302,307,308,401,403,404,500]) {
    const f=fixture('/reviews','text/markdown',{status});assert.equal(await f.run(),f.upstream);
  }
  const f=fixture('/reviews','text/markdown',{type:'application/json'});assert.equal(await f.run(),f.upstream);
});
test('Markdown removes HTML validators/ranges and representation headers, while preserving security and other Vary dimensions',async()=>{
  const f=fixture('/pricing','text/markdown',{headers:{Vary:'Origin, Accept-Encoding','ETag':'html-v1','Last-Modified':'Wed, 01 Jan 2025 00:00:00 GMT','Content-Encoding':'br','Content-Length':'99','Content-Range':'bytes 0-98/100','Digest':'html-digest','If-None-Match':'html-v1','If-Modified-Since':'yesterday',Range:'bytes=0-1','If-Range':'html-v1'}});
  const response=await f.run();
  assert.equal(f.received.headers.get('Accept'),'text/html');
  for(const name of ['If-None-Match','If-Modified-Since','Range','If-Range'])assert.equal(f.received.headers.has(name),false,name);
  for(const name of ['ETag','Last-Modified','Content-Encoding','Content-Length','Content-Range','Digest'])assert.equal(response.headers.has(name),false,name);
  assert.equal(response.headers.get('Vary'),'Origin, Accept-Encoding, Accept');
  assert.equal(response.headers.get('Strict-Transport-Security'),'max-age=31536000');
  assert.equal(response.headers.get('Content-Security-Policy'),"default-src 'self'");
  await response.body.cancel();
  const varied=await fixture('/pricing','text/markdown',{headers:{Vary:'accept'}}).run();assert.equal(varied.headers.get('Vary'),'accept');await varied.body.cancel();
});
test('calculator noindex rules and stricter existing robots directives survive Markdown conversion',async()=>{
  const response=await fixture('/quote?category=computer').run();
  assert.match(response.headers.get('X-Robots-Tag'),/noindex/);assert.match(await response.text(),/robots: "noindex, follow"/);
  const strict=await fixture('/quote','text/markdown',{headers:{'X-Robots-Tag':'noindex, nofollow'}}).run();
  assert.equal(strict.headers.get('X-Robots-Tag'),'noindex, nofollow');await strict.body.cancel();
});
test('HEAD returns negotiated headers without a body',async()=>{
  for(const accept of ['text/markdown','text/html']) {
    const response=await handleMarkdown({request:new Request(origin+'/pricing',{method:'HEAD',headers:{Accept:accept}}),next:()=>new Response('<html>body</html>',{headers:{'Content-Type':'text/html'}})});
    assert.equal(await response.text(),'');assert.ok(response.headers.get('Content-Type').includes(accept));
  }
});
test('published reviews use only anonymous public projection and explicitly whitelist public fields',async()=>{
  let calls=0;
  const env={SECRET:'DO_NOT_EXPOSE',REVIEWS_SERVICE:{async fetch(request){calls++;assert.equal(request.method,'GET');assert.equal(request.headers.has('Cookie'),false);assert.equal(request.headers.has('Authorization'),false);assert.equal(request.headers.has('Cf-Access-Jwt-Assertion'),false);assert.equal(new URL(request.url).searchParams.has('customer_email'),false);return Response.json({reviews:[review,review],nextOffset:null});}}};
  const response=await fixture('/reviews?customer_email=DO_NOT_EXPOSE','text/markdown',{env,headers:{Cookie:'PRIVATE_COOKIE',Authorization:'PRIVATE_AUTH'}}).run();
  const body=await response.text();assert.equal(calls,1);
  assert.equal(body.split('### Public display name').length-1,1);
  assert.match(body,/> Careful assembly and a useful result/);
  assert.match(body,/Full review and approved photographs/);
  assert.doesNotMatch(body,/PRIVATE_|DO_NOT_EXPOSE|private-object|api\/reviews|storage_key|moderation_notes/);
});
test('review pagination is bounded, deduplicated and failure never removes existing Google/Bark content',async()=>{
  let calls=0;
  const env={REVIEWS_SERVICE:{async fetch(){calls++;return Response.json({reviews:[review],nextOffset:calls*20});}}};
  const response=await fixture('/reviews','text/markdown',{env}).run(),body=await response.text();
  assert.equal(calls,5);assert.match(body,/More published reviews/);assert.equal(body.split('### Public display name').length-1,1);
  for(const service of [{async fetch(){throw Error('SECRET_INTERNAL_ERROR');}},{async fetch(){return Response.json({error:'PRIVATE_DETAILS'},{status:503});}}]) {
    const failed=await fixture('/reviews','text/markdown',{env:{REVIEWS_SERVICE:service}}).run(),text=await failed.text();
    assert.match(text,/Google Review/);assert.match(text,/Bark Review/);assert.match(text,/temporarily unavailable/);assert.doesNotMatch(text,/SECRET_INTERNAL_ERROR|PRIVATE_DETAILS/);
  }
});
test('HTML conversion strips forms/scripts, retains meaningful FAQs, safe links, paragraph breaks and JSON-LD',()=>{
  const tree=parseHtml('<html><head><title>Title &amp; more</title><script type="application/ld+json">{"@type":"Service"}</script></head><body><main><h1>Heading</h1><h3><button class="faq-question">A useful question?</button></h3><div class="faq-answer" hidden><p>Answer</p></div><form><input value="PRIVATE_INPUT"></form><script>PRIVATE_SCRIPT</script><a href="javascript:alert(1)">Unsafe link</a><a href="/api/reviews/admin">Internal</a></main></body></html>');
  const md=htmlToMarkdown(tree,{base:origin});assert.match(md,/### A useful question\?/);assert.match(md,/Answer/);assert.doesNotMatch(md,/PRIVATE_|javascript:|\/api\//);assert.equal(metadata(tree).structuredData[0]['@type'],'Service');
});

test('oversized or accidentally nonpublic review projections fail safely without exposing data',async()=>{
  const oversized=await fixture('/reviews','text/markdown',{env:{REVIEWS_SERVICE:{fetch:async()=>new Response('x'.repeat(524289))}}}).run();
  assert.match(await oversized.text(),/temporarily unavailable/);
  const pending=await fixture('/reviews','text/markdown',{env:{REVIEWS_SERVICE:{fetch:async()=>Response.json({reviews:[{...review,status:'pending',text:'PRIVATE_PENDING_REVIEW'}],nextOffset:null})}}}).run();
  const body=await pending.text();assert.doesNotMatch(body,/PRIVATE_PENDING_REVIEW/);assert.match(body,/No website reviews are currently published/);
  for(const path of Object.keys(PUBLIC_PAGES))assert.doesNotMatch(path,/^\/(?:api|admin|server|functions|tests|work)(?:\/|$)/);
});

test('real local Reviews projection respects pending, approval and withdrawal on every Markdown request',async()=>{
  const {fixture:reviewFixture,submit,moderation}=await import('./reviews-fixture.mjs');
  const {handleReviews}=await import('../server/reviews/worker.mjs');
  const backend=await reviewFixture();backend.env.REVIEWS_NOTIFICATIONS_ENABLED='false';
  const submission=await submit(backend);await submission.finish();
  const env={REVIEWS_SERVICE:{fetch:request=>handleReviews(request,backend.env,backend.fetcher)}};
  const render=async()=>{const r=await fixture('/reviews','text/markdown',{env}).run();assert.equal(r.headers.get('Cache-Control'),'no-store');return r.text();};
  assert.doesNotMatch(await render(),/### Test Customer/);
  await backend.mutate(submission.id,moderation());
  assert.match(await render(),/### Test Customer — Website Review/);
  await backend.mutate(submission.id,moderation({status:'hidden',version:1}));
  assert.doesNotMatch(await render(),/### Test Customer/);
});
