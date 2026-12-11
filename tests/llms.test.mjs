import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {llmsText} from '../scripts/generate-markdown.mjs';
import {SERVICE_PAGES,COMMON} from '../data/service-pages.mjs';
import {PROJECTS} from '../js/project-data.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n');
test('llms.txt follows the llmstxt.org overview and file-list format and stays generated from current sources',()=>{
 const text=read('llms.txt');assert.equal(text,llmsText());
 assert.match(text,/^# Home Tech Solutions & Services\n\n> /);
 assert.match(text,/Base URL: https:\/\/hometechmayo\.ie\//);
 assert.ok(text.includes(COMMON.area));assert.ok(Buffer.byteLength(text)<12000);
 for(const section of text.split('\n## ').slice(1))assert.match(section,/\n- \[[^\]]+\]\(https:\/\/hometechmayo\.ie\//);
 for(const service of SERVICE_PAGES)assert.ok(text.includes('/services/'+service.slug));
 for(const project of PROJECTS)assert.ok(text.includes(project.detailUrl||'/#project-'+project.id));
});
test('all llms links resolve to genuine public local content with valid anchors and canonical origin',()=>{
 for(const [,url] of read('llms.txt').matchAll(/\]\(([^)]+)\)/g)) {
  const parsed=new URL(url);assert.equal(parsed.origin,'https://hometechmayo.ie');
  assert.equal(parsed.search,'');assert.doesNotMatch(parsed.pathname,/^\/(?:api|admin|server|work|functions|tests|data|docs)(?:\/|$)/);
  const body=read(parsed.pathname==='/'?'index.html':parsed.pathname.endsWith('.xml')?parsed.pathname.slice(1):parsed.pathname.slice(1)+'.html');
  if(parsed.hash)assert.ok(body.includes('id="'+parsed.hash.slice(1)+'"'),url);
 }
});
test('llms guide links to live prices, reviews, FAQs and contacts without duplicating rates or customer data',()=>{
 const text=read('llms.txt');for(const path of ['/pricing','/reviews','/#faq','/#contact','/sitemap.xml'])assert.ok(text.includes('https://hometechmayo.ie'+path));
 assert.match(text,/info@hometechmayo\.ie/);assert.match(text,/\+353833498496/);
 assert.doesNotMatch(text,/€|customer_email|storage_key|moderation|REVIEWS_HASH_SECRET|TURNSTILE_SECRET|BREVO_API|\/api\/|\/admin\/|token=/i);
 assert.ok(!text.includes(PROJECTS.find(p=>p.testimonial)?.testimonial.fullText||'UNREACHABLE_SENTINEL'));
});
test('llms remains static plain text with explicit UTF-8 MIME type and does not expand Functions routing',()=>{
 assert.match(read('_headers'),/^\/llms\.txt\n  Content-Type: text\/plain; charset=utf-8\n/);
 const routes=JSON.parse(read('_routes.json'));assert.ok(!routes.include.includes('/llms.txt'));
 assert.match(read('_headers'),/X-Content-Type-Options: nosniff/);
});
