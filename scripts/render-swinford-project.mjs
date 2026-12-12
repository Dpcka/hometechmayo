import {readFileSync,writeFileSync} from 'node:fs';
import {renderTestimonial} from './render-projects.mjs';
import {SWINFORD_PROJECT as project} from '../data/swinford-project.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const origin='https://hometechmayo.ie',url=origin+project.detailUrl;
const title='Sideboard Assembly in Swinford, Mayo | Home Tech Solutions & Services';
const description='White sideboard and drawer unit assembled in the Swinford area, Co. Mayo. See the completed furniture assembly project and photographs.';
const template=read('services/furniture-assembly.html');
const sharedAssets=template.match(/    <link rel="icon"[\s\S]*?<link rel="stylesheet" href="\/css\/service-landing.css" \/>/)[0];
const header=template.match(/    <header>[\s\S]*?<\/header>/)[0].replace(/ aria-current="page"/g,'');
const footer=template.slice(template.indexOf('    <footer>')).replace('<footer>','<footer class="footer">').replace('container footer-content','container footer-grid').replace('</body>','<script type="module" src="/js/project-gallery.mjs"></script>\n  </body>');
const photo=project.images[0];
const schema={'@context':'https://schema.org','@graph':[
 {'@type':'CreativeWork','@id':url+'#project',url,name:project.title,description:project.description+' '+project.extendedDescription,dateCreated:project.completionDate,creator:{'@id':origin+'/#business'},contentLocation:{'@type':'Place',name:project.location},image:project.images.map(i=>origin+'/'+i.full)},
 {'@type':'BreadcrumbList',itemListElement:[['Home',origin+'/'],['Projects',origin+'/#projects'],[project.title,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))},
]};
const html=`<!doctype html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="Home Tech Solutions &amp; Services"><meta property="og:image" content="${origin}/${photo.full}"><meta property="og:image:alt" content="${escape(photo.alt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${origin}/${photo.full}">
${sharedAssets}<link rel="stylesheet" href="/css/projects.css"><link rel="stylesheet" href="/css/project-detail.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
</head><body class="services-page service-landing project-detail">
<a class="skip-link" href="#main-content">Skip to main content</a>
${header}
<main id="main-content" class="container">
<nav class="landing-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/#projects">Projects</a></li><li aria-current="page">Sideboard assembly in Swinford</li></ol></nav>
<h1>${escape(project.title)}</h1><p class="landing-intro">${escape(project.description)}</p>
<p><a href="/services/furniture-assembly">Furniture Assembly</a> · ${escape(project.location)}</p>
<dl class="project-facts"><div><dt>Completed</dt><dd><time datetime="2026-12-11">11 December 2026</time></dd></div><div><dt>Furniture</dt><dd>White sideboard with a decorative wood-effect top</dd></div><div><dt>Storage</dt><dd>Three drawers and two doors</dd></div></dl>
<article class="project-card project-detail-gallery" data-project-id="${project.id}" aria-label="Sideboard assembly photographs">
<div class="project-photo"><a class="project-photo-open" href="/${photo.full}" aria-label="View photos: ${escape(project.title)}"><img src="/${photo.src}" srcset="${photo.srcset.split(', ').map(v=>'/'+v).join(', ')}" sizes="(max-width: 650px) 92vw, 720px" alt="${escape(photo.alt)}" width="${photo.width}" height="${photo.height}" decoding="async" fetchpriority="high"></a></div>
<div class="project-content"><h2>Project photographs</h2><p>Two views of the completed sideboard, followed by a photograph taken during assembly. Swipe or use the Left and Right arrow keys to browse. Open a photograph for the full-size viewer.</p></div></article>
<section class="project-story"><h2>From cabinet frame to finished sideboard</h2><p>${escape(project.extendedDescription)}</p><p>The white finish and wood-effect top give the completed unit a contrasting appearance, with storage behind two doors and in three drawers.</p></section>
<section class="project-story"><h2>Customer feedback</h2>${renderTestimonial(project.testimonial,true)}</section>
<section class="project-story"><h2>Need help with furniture assembly?</h2><p>Send your furniture product link or photographs, the number of items and your location so we can discuss the work. Labour, any additional work and applicable travel are confirmed for your enquiry.</p><p><a href="/services/furniture-assembly">Explore furniture assembly services</a> · <a href="/pricing#pricing-furniture">View current assembly pricing</a> · <a href="/#contact">Contact Home Tech</a></p><div class="landing-actions"><a class="btn btn-primary" href="/quote?category=furniture">Request a Quote</a><a class="btn btn-secondary" href="https://wa.me/353833498496" target="_blank" rel="noopener noreferrer">WhatsApp us</a><a class="landing-call" href="tel:+353833498496">Call 083 349 8496</a></div><p><a href="/#projects">Back to completed projects</a></p></section>
</main>
${footer}`;
const output=new URL('../projects/sideboard-assembly-swinford.html',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(output,'utf8').replaceAll('\r\n','\n')!==html)throw Error('Regenerate Swinford page');}
else writeFileSync(output,html);
console.log('Swinford project page '+(process.argv.includes('--check')?'verified':'generated'));
