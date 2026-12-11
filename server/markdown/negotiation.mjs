import {PUBLIC_PAGES} from './public-pages.generated.mjs';
import {escapeText} from './html.mjs';
const origin='https://hometechmayo.ie';
const policy='search=yes,ai-input=yes,ai-train=no';
export function acceptsMarkdown(value='') {
  return value.split(',').some(range=>{
    const [type,...parameters]=range.trim().toLowerCase().split(';');
    if(type.trim()!=='text/markdown')return false;
    const quality=parameters.find(p=>p.trim().startsWith('q='));
    if(!quality)return true;
    const raw=quality.trim().slice(2).trim();
    return /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(raw) && Number(raw)>0;
  });
}
function varyAccept(headers) {
  const values=(headers.get('Vary')||'').split(',').map(value=>value.trim()).filter(Boolean);
  if(!values.some(v=>v==='*'||v.toLowerCase()==='accept'))values.push('Accept');
  headers.set('Vary',values.join(', '));
}
function variantHeaders(response,homepage=false) {
  const headers=new Headers(response.headers);
  if(homepage) {
    // RFC 8288 / IANA relations: a real description of this business's services
    // and an index of its public pages. Neither is an API catalogue (RFC 9727).
    // Append instead of replacing existing canonical/preconnect/other links.
    headers.append('Link',`<${origin}/services>; rel="describedby"; type="text/html"; title="Home Tech services"`);
    headers.append('Link',`<${origin}/llms.txt>; rel="describedby"; type="text/plain"; title="Home Tech public content guide"`);
    headers.append('Link',`<${origin}/sitemap.xml>; rel="index"; type="application/xml"; title="Public page index"`);
  }
  varyAccept(headers);
  // Vary alone is not a custom Cloudflare cache key. Neither representation may
  // enter a shared cache, including before a review is hidden or withdrawn.
  for(const name of ['Cache-Control','CDN-Cache-Control','Cloudflare-CDN-Cache-Control'])headers.set(name,'no-store');
  headers.set('Content-Signal',policy);
  return headers;
}
function inline(value,max) {return escapeText(value.slice(0,max).replace(/\s+/g,' ').trim());}
function quoted(value,max=2000) {
  return escapeText(String(value).slice(0,max)).split(/\r?\n/).map(line=>'> '+line).join('\n');
}
async function publicJson(response) {
  const reader=response.body.getReader(),decoder=new TextDecoder();
  let bytes=0,text='';
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done)break;
      bytes+=value.byteLength;
      if(bytes>524288){await reader.cancel();throw Error('Public projection too large');}
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  } finally {reader.releaseLock();}
}
export async function publishedReviews(env) {
  const link=`[Customer reviews](${origin}/reviews)`;
  if(!env.REVIEWS_SERVICE)return `\n\n## Website Reviews\n\nWebsite reviews are temporarily unavailable. ${link}.\n`;
  const seen=new Set(),sections=[];
  let offset=0,more=false;
  try {
    for(let page=0;page<5;page++) {
      // A new anonymous GET request: never forward cookies, Access JWTs, user
      // queries or environment data to the public review projection.
      const response=await env.REVIEWS_SERVICE.fetch(new Request(`${origin}/api/reviews?limit=20&offset=${offset}`,{
        headers:{Accept:'application/json'},signal:AbortSignal.timeout(2000),
      }));
      if(!response.ok)throw Error('Unavailable');
      const data=await publicJson(response);
      if(!Array.isArray(data.reviews)||data.reviews.length>20)throw Error('Unexpected public projection');
      for(const review of data.reviews) {
        if((review.status && review.status!=='approved') || (review.ingestion_state && review.ingestion_state!=='ready'))continue;
        if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(review.id)||seen.has(review.id)||!Number.isInteger(review.rating)||review.rating<1||review.rating>5||typeof review.name!=='string'||typeof review.text!=='string')continue;
        seen.add(review.id);
        let section=`### ${inline(review.name,100)} — Website Review\n\nRating: ${review.rating}/5.\n\n`;
        if(review.date!==null && review.date!==undefined && review.date!=='' && Number.isFinite(new Date(review.date).getTime()))section+=`Published: ${new Date(review.date).toISOString().slice(0,10)}.\n\n`;
        if(typeof review.categoryLabel==='string' && review.categoryLabel)section+=`Service: ${inline(review.categoryLabel,120)}.\n\n`;
        section+=quoted(review.text)+'\n\n';
        if(review.edited)section+='Edited for privacy or safety; the original is retained privately.\n\n';
        // Photos are viewed through the canonical public page. No API paths,
        // storage keys, private originals or upload tokens enter Markdown.
        section+=`[Full review${review.images?.length?' and approved photographs':''}](${origin}/reviews#review-${review.id})\n`;
        sections.push(section);
      }
      if(data.nextOffset===null||data.nextOffset===undefined){more=false;break;}
      if(!Number.isInteger(data.nextOffset)||data.nextOffset<=offset)throw Error('Invalid public pagination');
      offset=data.nextOffset;more=true;
    }
    return '\n\n## Website Reviews\n\nReviews submitted to this website are moderated before publication and are not independently verified. Ratings are specific to their source and are not combined.\n\n'+
      (sections.length?sections.join('\n'):'No website reviews are currently published.\n')+
      (more?`\nMore published reviews are available on ${link}.\n`:'');
  } catch {
    return `\n\n## Website Reviews\n\nWebsite reviews are temporarily unavailable. ${link}. Other attributed reviews remain available above.\n`;
  }
}
export async function handleMarkdown({request,env={},next}) {
  const url=new URL(request.url),page=PUBLIC_PAGES[url.pathname];
  if(!page || !['GET','HEAD'].includes(request.method))return next();
  const markdown=acceptsMarkdown(request.headers.get('Accept')||'');
  let original=request;
  if(markdown) {
    const headers=new Headers(request.headers);
    // Validators and byte ranges refer to the HTML entity, not this variant.
    for(const name of ['If-None-Match','If-Modified-Since','Range','If-Range'])headers.delete(name);
    headers.set('Accept','text/html');
    original=new Request(request,{headers});
  }
  const response=await next(original);
  if(response.status===304 && !markdown)return new Response(null,{status:304,headers:variantHeaders(response,url.pathname==='/')});
  if(response.status!==200 || !/^text\/html(?:;|$)/i.test(response.headers.get('Content-Type')||''))return response;
  const headers=variantHeaders(response,url.pathname==='/');
  if(!markdown)return new Response(request.method==='HEAD'?null:response.body,{status:response.status,statusText:response.statusText,headers});
  let document=page.markdown;
  if(page.liveReviews)document+=await publishedReviews(env);
  if(page.structuredData.length)document+='\n\n## Structured data\n\n```json\n'+JSON.stringify(page.structuredData.length===1?page.structuredData[0]:page.structuredData,null,2)+'\n```\n';
  for(const name of ['Content-Length','Content-Encoding','Content-Range','Transfer-Encoding','ETag','Last-Modified','Age','Accept-Ranges','Content-MD5','Digest','Content-Digest','Repr-Digest'])headers.delete(name);
  headers.set('Content-Type','text/markdown; charset=utf-8');
  headers.set('X-Content-Type-Options','nosniff');
  headers.set('Link',`<${page.canonical}>; rel="canonical"${headers.has('Link')?', '+headers.get('Link'):''}`);
  if(/noindex/i.test(page.robots) && !/\bnoindex\b/i.test(headers.get('X-Robots-Tag')||'')) {
    const existing=headers.get('X-Robots-Tag');
    const rules=existing && /\bnofollow\b/i.test(existing)?'noindex':page.robots;
    headers.set('X-Robots-Tag',existing?existing+', '+rules:rules);
  }
  // Explicit estimate, not a model-specific tokenizer or a billable token count.
  headers.set('x-markdown-tokens',String(Math.ceil(new TextEncoder().encode(document).length/4)));
  headers.set('x-markdown-tokens-estimated','true');
  await response.body?.cancel();
  return new Response(request.method==='HEAD'?null:document,{status:200,headers});
}
