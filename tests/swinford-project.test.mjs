import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {SWINFORD_PROJECT as p} from '../data/swinford-project.mjs';
import {PROJECTS} from '../js/project-data.mjs';
import {PUBLIC_PAGES} from '../server/markdown/public-pages.generated.mjs';
import {safePage} from '../js/analytics-policy.mjs';
const read=f=>readFileSync(f,'utf8'),social='social-media/2026-12-11-swinford-sideboard/';
test('Swinford is one dated furniture project with two finished views and one clearly labelled process photograph',()=>{
 assert.equal(PROJECTS.filter(v=>v.id===p.id).length,1);assert.equal(p.completionDate,'2026-12-11');assert.equal(p.images.length,3);assert.equal(p.relatedService,'/pricing#pricing-furniture');
 assert.equal(p.testimonial.author,"Mary Sheedy");assert.equal(p.testimonial.rating,5);assert.equal(p.customerName,undefined);assert.equal(p.price,undefined);
 const selection=JSON.parse(read(social+'image-selection.json'));assert.deepEqual(selection.order,[2,1,4]);assert.equal(selection.excluded.photo,3);
 assert.match(p.images[2].alt,/in progress/);assert.match(read(p.detailUrl.slice(1)+'.html'),/photograph taken during assembly/);
});
test('Swinford page, shared card, canonical, breadcrumbs and schema remain connected without invented reviews or prices',()=>{
 const html=read(p.detailUrl.slice(1)+'.html');assert.equal((html.match(/<h1>/g)||[]).length,1);
 for(const href of [p.detailUrl,'/services/furniture-assembly','/pricing#pricing-furniture','/#contact','/quote?category=furniture','tel:+353833498496'])assert.ok(html.includes('href="'+(href===p.detailUrl?'https://hometechmayo.ie'+href:href)+'"'));
 const schema=JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/s)[1]);assert.equal(schema['@graph'][0].image.length,3);assert.equal(schema['@graph'][0].dateCreated,p.completionDate);assert.equal(schema['@graph'][0].creator['@id'],'https://hometechmayo.ie/#business');assert.equal(schema['@graph'][1]['@type'],'BreadcrumbList');
 assert.doesNotMatch(html,/aggregateRating|reviewRating|Eircode|€|postalCode/);
 assert.equal((read('index.html').match(/data-project-id="sideboard-assembly-swinford"/g)||[]).length,1);
 assert.match(html,/\/js\/cookie-consent.mjs/);assert.match(html,/\/js\/project-gallery.mjs/);
 execFileSync(process.execPath,['scripts/render-swinford-project.mjs','--check']);
});
test('new project is in sitemap, generated Markdown and llms guide without changing analytics consent semantics',()=>{
 assert.ok(read('sitemap.xml').includes('https://hometechmayo.ie'+p.detailUrl));assert.ok(PUBLIC_PAGES[p.detailUrl]);assert.ok(PUBLIC_PAGES[p.detailUrl].markdown.includes('three drawers'));
 assert.ok(PUBLIC_PAGES['/'].markdown.includes(p.detailUrl));assert.ok(read('llms.txt').includes(p.detailUrl));
 assert.equal(safePage(p.detailUrl).page_location,'https://hometechmayo.ie'+p.detailUrl);
});
test('only final safe responsive exports exist, match descriptors and strip EXIF, GPS, XMP and IPTC',async()=>{
 const expected=new Set();for(const image of p.images){
  for(const entry of image.srcset.split(', ')){const[file,w]=entry.split(' ');expected.add(file.split('/').at(-1));const m=await sharp(file).metadata();assert.equal(m.width,Number(w.slice(0,-1)));assert.equal(m.exif,undefined);assert.equal(m.xmp,undefined);assert.equal(m.iptc,undefined);assert.ok(readFileSync(file).length<50000);assert.ok(m.width<=1280);}
 }
 assert.deepEqual(new Set(readdirSync('assets/projects/'+p.id)),expected);
 const selection=JSON.parse(read(social+'image-selection.json'));for(const image of selection.images){const m=await sharp(social+image.socialFile).metadata();assert.equal(m.exif,undefined);assert.equal(m.xmp,undefined);assert.equal(m.iptc,undefined);assert.equal(m.width,image.crop.width);assert.equal(m.height,image.crop.height);}
 assert.equal(selection.images.find(i=>i.photo===1).crop.top,470);assert.equal(selection.images.find(i=>i.photo===2).crop.top,135);
});
test('social package is manual Facebook content, uses the project URL and does not invent a customer review',()=>{
 const text=read(social+'facebook-post.txt');assert.ok(text.includes('https://hometechmayo.ie'+p.detailUrl));assert.match(text,/Swinford/);assert.equal((text.match(/#[A-Za-z]+/g)||[]).length,5);
 assert.match(read(social+'README.txt'),/NOT PUBLISHED/);assert.match(read(social+'google-business-update.txt'),/CTA: Learn more/);assert.doesNotMatch(text,/five.star|testimonial|Eircode|€|customer name/i);
});
