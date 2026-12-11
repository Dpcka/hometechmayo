import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {parseHtml,metadata,htmlToMarkdown,escapeText,publicUrl} from '../server/markdown/html.mjs';
import {CATALOGUE,CATEGORIES,AREAS,VERSION,calculate,money} from '../js/pricing-catalogue.mjs';
import {COMMON,SERVICE_PAGES} from '../data/service-pages.mjs';
import {PROJECTS} from '../js/project-data.mjs';
const root=new URL('../',import.meta.url),origin='https://hometechmayo.ie';
const read=path=>readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n');
const text=escapeText;
export function catalogueMarkdown() {
  const minimum=calculate([{id:'pc-ram',quantity:1,materials:'yes'}],'Straide').total;
  const discount=quantity=>calculate([{id:'furniture-small',quantity,materials:'yes'}],'Straide').discountPercent;
  let md=`## Current service catalogue and pricing\n\nCatalogue version: ${VERSION}. Amounts are EUR labour rates; an indicative estimate is not a confirmed quotation or booking.\n\nMinimum on-site labour per separate visit: **${money(minimum)}**, applied as one adjustment rather than a second labour charge. Materials, travel and Custom Quote work are separate.\n\n`;
  for(const category of CATEGORIES) {
    md+=`### ${category}\n\n`;
    for(const service of CATALOGUE.filter(s=>s.category===category)) {
      const rate=service.price===null?'Custom Quote':service.id==='pc-diagnostics'?`${money(service.price)} standalone customer drop-off, by prior arrangement`:service.kind==='hourly'?`${money(service.price)} per hour`:service.kind==='package'?money(service.price):`From ${money(service.price)}`;
      md+=`- **${text(service.name)}:** ${rate}.\n`;
      if(service.note)md+=`  ${text(service.note)}\n`;
      if(service.materialsNote)md+=`  Materials: ${text(service.materialsNote)}\n`;
      for(const [key,option] of Object.entries(service.options||{})) {
        if(option.choices)for(const choice of option.choices) {
          let adjustment=choice.price===null?' — Custom Quote':choice.price>0?` — additional ${money(choice.price)}`:'';
          md+=`  - ${text(option.label)}: ${text(choice.label)}${adjustment}.\n`;
        }
        if(option.number && option.price)md+=`  - ${text(option.label)}: ${money(option.price)} per additional unit.\n`;
      }
    }
    md+='\n';
  }
  md+=`### Travel and multi-service rules\n\n${Object.entries(AREAS).map(([name,cents])=>`- ${name}: ${cents===null?'travel to be confirmed':money(cents)} per on-site visit.`).join('\n')}\n\nQualifying fixed-price main units: ${discount(5)}% at 5 units; ${discount(6)}% for 6–10 units; ${discount(11)}% for 11+ units. Minor add-ons do not increase the count. Hourly work, packages, Custom Quote work, materials and travel are excluded.\n\n${COMMON.materials}\n\nUse the [existing quote calculator](${origin}/quote) to select quantities and options. No diagnostic waiver is deducted before repair is confirmed.\n`;
  return md;
}
export function projectsMarkdown() {
  return '## Completed projects\n\n'+PROJECTS.map(project=>{
    const url=origin+(project.detailUrl||'/#project-'+project.id);
    let md=`### [${text(project.title)}](${url})\n\n${text(project.description)}\n\n`;
    for(const key of ['extendedDescription','result'])if(project[key])md+=text(project[key])+'\n\n';
    if(project.location)md+=`Location: ${text(project.location)}.\n\n`;
    if(project.completionDate)md+=`Completed: ${project.completionDate}.\n\n`;
    if(project.relatedService)md+=`[Related service](${publicUrl(project.relatedService,origin)})\n\n`;
    for(const photo of project.images)md+=`![${text(photo.alt)}](${publicUrl(photo.full||photo.src,origin)})\n\n`;
    if(project.testimonial) {
      const review=project.testimonial;
      md+=`Customer feedback — ${text(review.source)} Review, ${text(review.author)}${review.location?', '+text(review.location):''}${review.rating?', '+review.rating+'/5':''}:\n\n${text(review.fullText||review.text).split('\n').map(line=>'> '+line).join('\n')}\n\n[Original review source](${publicUrl(review.url,origin)})\n\n`;
    }
    return md;
  }).join('');
}
export function generateDocuments() {
  const sitemap=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>{
    const url=new URL(m[1]);
    if(url.origin!==origin)throw Error('Noncanonical sitemap origin');
    return url.pathname;
  });
  const paths=[...new Set([...sitemap,'/quote','/leave-review'])];
  const homeMeta=metadata(parseHtml(read('index.html')));
  const business=homeMeta.structuredData.find(value=>value['@type']==='LocalBusiness');
  const common=`## Business and contact\n\n**${text(business.name)}**\n\n${text(business.description)}\n\n${COMMON.area}\n\nWebsite: ${origin}/\n\nPhone: [083 349 8496](tel:${business.telephone})\n\nEmail: [${business.email}](mailto:${business.email})\n\n[WhatsApp](https://wa.me/353833498496) · [Request a quote](${origin}/quote) · [Read customer reviews](${origin}/reviews)\n`;
  const documents={};
  for(const path of paths) {
    if(!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(path) || /^\/(?:api|admin|server|functions|assets|js|css|tests|scripts|work|docs|data)(?:\/|$)/i.test(path))throw Error('Not a public content path: '+path);
    const file=path==='/'?'index.html':path.slice(1)+'.html';
    const html=read(file),tree=parseHtml(html),meta=metadata(tree);
    if(meta.canonical!==origin+path)throw Error('Canonical mismatch: '+file);
    let body=htmlToMarkdown(tree,{base:origin+path,projects:path==='/'?projectsMarkdown():null});
    if(['/pricing','/quote'].includes(path))body+='\n\n'+catalogueMarkdown();
    body+='\n\n'+common;
    if(path==='/leave-review')body+=`\n\nSubmit your review using the [secure website form](${origin}/leave-review). Turnstile, optional photographs and publication consents are completed in the browser; submissions are moderated before publication.\n`;
    if(path==='/quote')body+=`\n\nUse the browser calculator and quote request form at ${origin}/quote. A request does not confirm a quotation or booking.\n`;
    const front=`---\ntitle: ${JSON.stringify(meta.title)}\ndescription: ${JSON.stringify(meta.description)}\ncanonical: ${JSON.stringify(meta.canonical)}\n${meta.robots?'robots: '+JSON.stringify(meta.robots)+'\n':''}---\n\n`;
    documents[path]={title:meta.title,canonical:meta.canonical,robots:meta.robots,markdown:front+body.trim()+'\n',structuredData:meta.structuredData,liveReviews:['/','/reviews'].includes(path)};
  }
  return documents;
}
export function llmsText() {
  const business=metadata(parseHtml(read('index.html'))).structuredData.find(value=>value['@type']==='LocalBusiness');
  // A curated public index, not another price list or a snapshot of customer data.
  // Current prices, reviews and full project descriptions remain at their sources.
  const link=(name,url,note)=>`- [${text(name)}](${url}): ${text(note)}\n`;
  let content=`# ${text(business.name)}\n\n> ${text(business.description)}\n\nBase URL: ${origin}/\n\n${COMMON.area}\n\nServices: ${CATEGORIES.map(text).join(', ')}.\n\nPublic content pages support HTTP content negotiation: request Accept: text/markdown for Markdown, or use the normal HTML page. Pricing and availability must be confirmed from the current pricing pages; an estimate is not a confirmed quotation or booking. Review sources and ratings remain separate.\n\n## Services\n\n`;
  content+=link('All services',origin+'/services','Full service overview and links to the approved catalogue.');
  for(const service of SERVICE_PAGES)content+=link(service.name,origin+'/services/'+service.slug,service.description);
  content+='\n## Pricing and enquiries\n\n';
  content+=link('Current pricing',origin+'/pricing','Authoritative current starting prices, labour, materials and travel information.');
  content+=link('Quote calculator and request',origin+'/quote','Select services, quantities and options using the existing calculator; confirm the scope before booking.');
  content+='\n## Completed projects\n\n';
  content+=link('Portfolio',origin+'/#projects','Authentic completed Home Tech work and photographs.');
  for(const project of PROJECTS)content+=link(project.title,origin+(project.detailUrl||'/#project-'+project.id),project.description);
  content+='\n## Reviews and frequently asked questions\n\n';
  content+=link('Customer reviews',origin+'/reviews','Published reviews with source attribution and approved photographs where available.');
  content+=link('Frequently asked questions',origin+'/#faq','Answers about quotations, service areas, materials, furniture assembly and arranging work; service pages contain additional FAQs.');
  content+='\n## Contact and public information\n\n';
  content+=link('Contact Home Tech',origin+'/#contact',`Business email: ${business.email}. Telephone: ${business.telephone}.`);
  content+=link('Privacy Notice',origin+'/privacy','Public privacy, consent and review publication information.');
  content+=link('Sitemap',origin+'/sitemap.xml','Canonical index of public website content.');
  return content;
}
export function generatedFiles() {
  const documents=generateDocuments();
  const routes=JSON.parse(read('_routes.json'));
  const include=[...new Set([...(routes.include||[]),'/api/*','/admin/*',...Object.keys(documents)])];
  return {
    'llms.txt':llmsText(),
    'server/markdown/public-pages.generated.mjs':'// Generated by scripts/generate-markdown.mjs. Edit source pages/catalogue, never this file.\nexport const PUBLIC_PAGES = '+JSON.stringify(documents,null,2)+';\n',
    '_routes.json':JSON.stringify({...routes,include},null,2)+'\n',
  };
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
  for(const [file,content] of Object.entries(generatedFiles())) {
    if(process.argv.includes('--check')){if(read(file)!==content)throw Error('Regenerate '+file+' with npm run build');}
    else writeFileSync(new URL(file,root),content);
  }
  console.log('Verified/generated Markdown for all public pages and negotiation routes.');
}
