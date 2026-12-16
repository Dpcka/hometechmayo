import {readFileSync,writeFileSync} from 'node:fs';
import {ELPHIN_PROJECT as project} from '../data/elphin-project.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const origin='https://hometechmayo.ie',url=origin+project.detailUrl;
const title='TV Wall Mounting in Elphin, Co. Roscommon | Home Tech Solutions & Services';
const description='See a 50-inch NordMende TV mounted on a low-profile fixed bracket in Elphin, County Roscommon, with the existing shelf moved to the adjoining wall.';
const template=read('services/tv-mounting.html');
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
<nav class="landing-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/#projects">Projects</a></li><li aria-current="page">TV wall mounting in Elphin</li></ol></nav>
<h1>${escape(project.title)}</h1><p class="landing-intro">${escape(project.description)}</p>
<p><a href="/services/tv-mounting">TV Wall Mounting</a> · ${escape(project.location)}</p>
<dl class="project-facts"><div><dt>Completed</dt><dd><time datetime="2026-12-16">16 December 2026</time></dd></div><div><dt>TV</dt><dd>50-inch NordMende</dd></div><div><dt>Bracket</dt><dd>Low-profile fixed TTAP TTD404F</dd></div></dl>
<article class="project-card project-detail-gallery" data-project-id="${project.id}" aria-label="TV wall mounting photographs">
<div class="project-photo"><a class="project-photo-open" href="/${photo.full}" aria-label="View photos: ${escape(project.title)}"><img src="/${photo.src}" srcset="${photo.srcset.split(', ').map(v=>'/'+v).join(', ')}" sizes="(max-width: 650px) 92vw, 720px" alt="${escape(photo.alt)}" width="${photo.width}" height="${photo.height}" decoding="async" fetchpriority="high"></a></div>
<div class="project-content"><h2>Project photographs</h2><p>Two views of the completed installation, including the furnished room and the relocated shelf. Swipe or use the Left and Right arrow keys to browse. Open a photograph for the full-size viewer.</p></div></article>
<section class="project-story"><h2>Installation details</h2><p>${escape(project.extendedDescription)}</p></section>
<section class="project-story"><h2>Need help with TV wall mounting?</h2><p>Send your TV size, wall type, bracket details and location so we can discuss the work. Labour, any additional work and applicable travel are confirmed for your enquiry.</p><p><a href="/services/tv-mounting">Explore TV wall mounting services</a> · <a href="/pricing">View current pricing</a> · <a href="/#contact">Contact Home Tech</a></p><div class="landing-actions"><a class="btn btn-primary" href="/quote?category=tv-mounting">Request a Quote</a><a class="btn btn-secondary" href="https://wa.me/353833498496" target="_blank" rel="noopener noreferrer">WhatsApp us</a><a class="landing-call" href="tel:+353833498496">Call 083 349 8496</a></div><p><a href="/#projects">Back to completed projects</a></p></section>
</main>
${footer}`;
const output=new URL('../projects/tv-wall-mounting-elphin.html',import.meta.url);
if(process.argv.includes('--check')){if(readFileSync(output,'utf8').replaceAll('\r\n','\n')!==html)throw Error('Regenerate Swinford page');}
else writeFileSync(output,html);
console.log('Elphin project page '+(process.argv.includes('--check')?'verified':'generated'));
