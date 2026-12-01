import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('review browsing and submission have separate canonical pages without a legacy fragment redirect',()=>{
  const browse=read('reviews.html'),form=read('leave-review.html');
  assert.doesNotMatch(browse,/id="review-form"|id="review-turnstile"/);
  assert.match(browse,/href="\/leave-review"/);
  assert.match(form,/rel="canonical" href="https:\/\/hometechmayo.ie\/leave-review"/);
  for(const id of ['review-form','review-photos','review-photo-consent','review-turnstile','review-success'])
    assert.match(form,new RegExp('id="'+id+'"'));
  assert.doesNotMatch(form,/id="website-reviews"|reviews-carousel|reviews-home\.mjs/);
  assert.match(form,/Leave a Google Review/);
  assert.doesNotMatch(read('js/reviews.mjs'),/location\.(?:replace|assign)|leave-review/);
});
test('submission API, consent payload, resumable upload and Turnstile retry remain unchanged',()=>{
  const previous=execFileSync('git',['show','913823c25a57487a2798a2d822f60dd1cd12403e:js/reviews.mjs'],{encoding:'utf8'});
  assert.equal(read('js/leave-review.mjs').split('async function api')[1].replaceAll('\r\n','\n'),previous.split('async function api')[1].replaceAll('\r\n','\n'));
});
test('all source cards have stable unique anchors and no cross-platform aggregate',()=>{
  for(const file of ['index.html','reviews.html']){
    const html=read(file);
    for(const id of ['google-austin','google-michael','google-ann','bark-finbar'])
      assert.equal(html.split('id="review-'+id+'"').length-1,1);
    assert.doesNotMatch(html,/5\.0 Google Reviews|id="website-customer-reviews"|\/reviews#leave-review/);
  }
  assert.match(read('js/reviews-ui.mjs'),/card\.dataset\.reviewSource = "Website"/);
  assert.match(read('js/reviews.mjs'),/source = "All"/);
});

test('newest-first ordering uses only reliable dates and preserves undated order',async()=>{
  const {newestFirst}=await import('../js/reviews-order.mjs');
  const card=(id,date)=>({id,querySelector:()=>date ? {dateTime:date} : null});
  const input=[card('google'),card('old','2025-01-01'),card('bark'),card('new','2026-12-01'),card('invalid','unknown')];
  assert.deepEqual(newestFirst(input).map(x=>x.id),['new','old','google','bark','invalid']);
  assert.equal(input[0].id,'google');
});
test('public form starts unrated, conditionally requests photo consent and provides a success link',()=>{
  const form=read('leave-review.html'),script=read('js/leave-review.mjs');
  assert.equal((form.match(/name="rating"/g)||[]).length,5);
  assert.doesNotMatch(form,/name="rating"[^>]*checked/);
  assert.match(form,/id="review-photo-consent-field" hidden/);
  assert.match(form,/class="add-review-photos"/);
  assert.match(form,/Read Customer Reviews/);
  assert.match(script,/photoConsent.required = files.length > 0/);
  assert.match(script,/hidden = files.length === 0/);
  assert.match(script,/if \(!files.length\) photoConsent.checked = false/);
  for(const file of ['index.html','reviews.html','leave-review.html','js/leave-review.mjs'])
    assert.doesNotMatch(read(file),/Test Customer|mock-only|Spam protection \(local test\)/);
});

test('shortest-column masonry preserves chronological DOM sequence without dense reordering',async()=>{
  const {packReviews}=await import('../js/reviews-masonry.mjs');
  const packed=packReviews([100,300,150,80,40],3);
  assert.deepEqual(packed.positions,[{column:0,top:0},{column:1,top:0},{column:2,top:0},{column:0,top:120},{column:2,top:170}]);
  assert.equal(packed.height,300);
  assert.equal(packReviews([],3).height,0);
  assert.deepEqual(packReviews([100,80],1).positions,[{column:0,top:0},{column:0,top:120}]);
});
test('public footer links to Customer Reviews while main header navigation is unchanged',()=>{
  for(const file of ['index.html','services.html','pricing.html','privacy.html','quote.html','reviews.html','404.html','projects/large-mirror-installation-staircase-castlebar.html',...['furniture-assembly','handyman','tv-mounting','wifi-home-networking','computer-laptop-repair'].map(slug=>'services/'+slug+'.html')]){
    const html=read(file),quick=html.slice(html.indexOf('<h4>Quick Links</h4>'));
    assert.match(quick.split('</ul>')[0],/href="\/reviews">Customer Reviews/);
    const previous=execFileSync('git',['show','HEAD:'+file],{encoding:'utf8'});
    const header=source=>source.match(/<header>[\s\S]*?<\/header>/)?.[0].replaceAll('\r\n','\n');
    assert.equal(header(html),header(previous),file+' header');
  }
  assert.match(read('leave-review.html'),/href="\/reviews">Customer Reviews/);
});
