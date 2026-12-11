import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {handleMarkdown} from '../server/markdown/negotiation.mjs';
import {PUBLIC_PAGES} from '../server/markdown/public-pages.generated.mjs';
const origin='https://hometechmayo.ie';
const existing='<https://hometechmayo.ie/>; rel="canonical", <https://fonts.googleapis.com>; rel="preconnect"';
async function response({path='/',method='GET',accept='text/html',status=200,type='text/html; charset=utf-8'}={}) {
 return handleMarkdown({request:new Request(origin+path,{method,headers:{Accept:accept}}),next:async()=>new Response([204,304].includes(status)?null:'Original HTML',{status,headers:{Link:existing,'Content-Type':type,'Content-Security-Policy':"default-src 'self'",'X-Frame-Options':'DENY'}})});
}
const description=`<${origin}/services>; rel="describedby"; type="text/html"; title="Home Tech services"`;
const index=`<${origin}/sitemap.xml>; rel="index"; type="application/xml"; title="Public page index"`;
const guide=`<${origin}/llms.txt>; rel="describedby"; type="text/plain"; title="Home Tech public content guide"`;
test('homepage discovery links survive HTML, Markdown and both HEAD representations without replacing existing links or policies',async()=>{
 for(const method of ['GET','HEAD'])for(const accept of ['text/html','text/markdown']) {
  const r=await response({method,accept}),links=r.headers.get('Link');
  assert.ok(links.includes(existing));assert.ok(links.includes(description));assert.ok(links.includes(index));
  assert.ok(links.includes(guide));assert.equal(links.split(guide).length-1,1);
  assert.equal(links.split(description).length-1,1);assert.equal(links.split(index).length-1,1);
  assert.doesNotMatch(links,/api-catalog|service-desc|service-doc|\/api\/|\/admin\//);
  assert.equal(r.headers.get('Content-Security-Policy'),"default-src 'self'");assert.equal(r.headers.get('X-Frame-Options'),'DENY');
  assert.equal(r.headers.get('Content-Signal'),'search=yes,ai-input=yes,ai-train=no');
  for(const name of ['Cache-Control','CDN-Cache-Control','Cloudflare-CDN-Cache-Control'])assert.equal(r.headers.get(name),'no-store');
  assert.equal(r.headers.get('Vary'),'Accept');
  if(method==='HEAD')assert.equal(await r.text(),'');
  else if(accept==='text/html')assert.equal(await r.text(),'Original HTML');
  else assert.match(await r.text(),/canonical: "https:\/\/hometechmayo\.ie\/"/);
 }
});
test('homepage conditional HTML retains discovery links; errors, redirects and non-HTML do not acquire them',async()=>{
 const cached=await response({status:304});assert.ok(cached.headers.get('Link').includes(description));assert.equal(await cached.text(),'');
 for(const status of [301,302,401,403,404,500])assert.equal((await response({status})).headers.get('Link'),existing);
 assert.equal((await response({type:'application/json'})).headers.get('Link'),existing);
});
test('discovery headers are homepage-only; private routes, resources and writes pass through',async()=>{
 for(const path of ['/services','/pricing','/reviews','/admin/reviews','/api/reviews/admin/session','/api/quote-config','/sitemap.xml','/llms.txt','/index.html']) {
  const r=await response({path});assert.equal(r.headers.get('Link'),existing,path);
 }
 assert.equal((await response({method:'POST'})).headers.get('Link'),existing);
});
test('advertised resources are genuine current public content, not fake API documents',()=>{
 const services=readFileSync(new URL('../services.html',import.meta.url),'utf8');
 assert.match(services,/Furniture Assembly/);assert.match(services,/Wi-Fi/);
 assert.equal(PUBLIC_PAGES['/services'].canonical,origin+'/services');
 assert.match(PUBLIC_PAGES['/services'].markdown,/Home Tech Solutions & Services/);
 const sitemap=readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8');
 const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.ok(urls.length>0);
 for(const url of urls) {const parsed=new URL(url);assert.equal(parsed.origin,origin);assert.ok(PUBLIC_PAGES[parsed.pathname]);assert.doesNotMatch(url,/\/api\/|\/admin\//);}
});
