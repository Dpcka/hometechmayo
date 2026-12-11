// Run only against a local Wrangler Pages instance, never production data.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {PUBLIC_PAGES} from '../server/markdown/public-pages.generated.mjs';
const base=process.env.MARKDOWN_TEST_URL||'http://127.0.0.1:8792';
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname),'Local test server required');
let checks=0;
for(const method of ['GET','HEAD'])for(const accept of ['text/html','text/markdown']) {
 const r=await fetch(base+'/',{method,headers:{Accept:accept}}),links=r.headers.get('Link');
 assert.ok(links.includes('<https://hometechmayo.ie/services>; rel="describedby"; type="text/html"'));
 assert.ok(links.includes('<https://hometechmayo.ie/sitemap.xml>; rel="index"; type="application/xml"'));
 assert.ok(links.includes('<https://hometechmayo.ie/llms.txt>; rel="describedby"; type="text/plain"'));
 assert.doesNotMatch(links,/api-catalog|service-desc|service-doc|\/api\/|\/admin\//);
 if(method==='HEAD')assert.equal(await r.text(),'');else await r.body?.cancel();checks++;
}
for(const method of ['GET','HEAD']) {
 const r=await fetch(base+'/llms.txt',{method,headers:{Accept:'text/markdown'}});
 assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),'text/plain; charset=utf-8');
 assert.equal(await r.text(),method==='HEAD'?'':readFileSync(new URL('../llms.txt',import.meta.url),'utf8'));checks++;
}
for(const path of Object.keys(PUBLIC_PAGES)) {
 const file=path==='/'?'index.html':path.slice(1)+'.html';
 const expected=readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n');
 for(const accept of ['text/html','text/markdown','text/html']) {
  const r=await fetch(base+path,{headers:{Accept:accept},redirect:'manual'}),body=await r.text();
  assert.equal(r.status,200,path+' '+accept);
  assert.equal(r.headers.get('Cache-Control'),'no-store');
  assert.ok(r.headers.get('Vary').toLowerCase().split(/,\s*/).includes('accept'));
  if(accept==='text/html')assert.equal(body.replaceAll('\r\n','\n'),expected,path+' HTML bytes');
  else {
   assert.equal(r.headers.get('Content-Type'),'text/markdown; charset=utf-8');
   assert.equal(r.headers.get('Content-Signal'),'search=yes,ai-input=yes,ai-train=no');
   assert.ok(body.startsWith('---\n'));
   assert.ok(body.includes(PUBLIC_PAGES[path].canonical));
   assert.doesNotMatch(body,/\/api\/|\/admin\/|REVIEWS_HASH_SECRET|<form|<input/);
   if(path==='/')writeFileSync(new URL('../work/markdown-home-preview.md',import.meta.url),body);
   if(path==='/pricing')writeFileSync(new URL('../work/markdown-pricing-preview.md',import.meta.url),body);
  }
  checks++;
 }
 const head=await fetch(base+path,{method:'HEAD',headers:{Accept:'text/markdown'}});
 assert.equal(head.status,200,path+' HEAD');assert.equal(await head.text(),'');checks++;
}
for(const file of ['robots.txt','sitemap.xml']) {
 const r=await fetch(base+'/'+file,{headers:{Accept:'text/markdown'}});
 assert.equal(await r.text(),readFileSync(new URL('../'+file,import.meta.url),'utf8'));checks++;
}
for(const path of ['/reviews.html','/services/furniture-assembly.html','/index.html']) {
 const r=await fetch(base+path,{headers:{Accept:'text/markdown'},redirect:'manual'});
 assert.ok([301,302,307,308].includes(r.status),path+' legacy redirect');checks++;
}
for(const path of ['/api/reviews/config','/api/quote-config','/admin/reviews','/does-not-exist']) {
 const html=await fetch(base+path,{headers:{Accept:'text/html'},redirect:'manual'}),md=await fetch(base+path,{headers:{Accept:'text/markdown'},redirect:'manual'});
 assert.equal(md.status,html.status,path+' status unchanged');assert.ok(!md.headers.get('Content-Type')?.startsWith('text/markdown'));checks++;
}
const variants=await Promise.all(Array.from({length:20},(_,i)=>fetch(base+'/services',{headers:{Accept:i%2?'text/html':'text/markdown'}}).then(async r=>({type:r.headers.get('Content-Type'),body:await r.text(),md:i%2===0}))));
for(const variant of variants)assert.equal(variant.type.startsWith('text/markdown'),variant.md);
checks+=variants.length;
console.log(JSON.stringify({passed:true,httpChecks:checks,publicPages:Object.keys(PUBLIC_PAGES).length,legacyRedirects:true,privateRoutesPreserved:true,alternatingRepresentations:true,localOnly:true},null,2));
