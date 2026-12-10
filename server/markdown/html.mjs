// Build-time conversion of this repository's trusted, static HTML (not uploads).
// No JavaScript, form values, administration content or hidden client state is rendered.
const voids = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',euro:'€',copy:'©',mdash:'—',ndash:'–',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…',times:'×',reg:'®'};
export const decode = value => value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, key) => {
  if (key[0] !== '#') return entities[key.toLowerCase()] ?? whole;
  const number = key[1].toLowerCase() === 'x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
  return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : '';
});
export const escapeText = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').replace(/([\\`*_\[\]<>])/g,'\\$1');
export function publicUrl(value, base = 'https://hometechmayo.ie/') {
  try {
    const url = new URL(decode(value),base);
    if (!['https:','http:','mailto:','tel:'].includes(url.protocol) || url.username || url.password) return '';
    if (url.origin === 'https://hometechmayo.ie' && /^\/(?:api|admin|server|functions)(?:\/|$)/i.test(url.pathname)) return '';
    return url.href.replace(/[()\s]/g, c => encodeURIComponent(c));
  } catch { return ''; }
}
export function parseHtml(html) {
  const root = {tag:'root',attrs:{},children:[]}, stack = [root];
  const tokens = html.match(/<!--[\s\S]*?-->|<![^>]*>|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?[a-zA-Z][^>]*(?:>|$)|[^<]+|</gi) || [];
  for (const token of tokens) {
    if (/^<!--|^<!/i.test(token)) continue;
    if (token.startsWith('</')) {
      const tag = token.match(/^<\/([\w-]+)/)?.[1].toLowerCase();
      for (let at=stack.length-1;at>0;at--) if(stack[at].tag===tag){stack.length=at;break;}
    } else if (token.startsWith('<') && /^<[a-z]/i.test(token)) {
      const opening=token.match(/^<([\w-]+)\b([^>]*?)>/i);
      if(!opening) continue;
      const node={tag:opening[1].toLowerCase(),attrs:{},children:[]};
      for (const match of opening[2].matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
        node.attrs[match[1].toLowerCase()]=decode(match[2]??match[3]??match[4]??'');
      stack.at(-1).children.push(node);
      if (['script','style'].includes(node.tag)) node.raw=token.slice(opening[0].length).replace(new RegExp('</'+node.tag+'\\s*>$','i'),'');
      else if(!voids.has(node.tag) && !token.endsWith('/>')) stack.push(node);
    } else stack.at(-1).children.push({text:decode(token)});
  }
  return root;
}
export function findAll(node, predicate) {
  return [ ...(predicate(node)?[node]:[]), ...(node.children||[]).flatMap(child=>findAll(child,predicate)) ];
}
export const textOf = node => node.text ?? (node.children||[]).map(textOf).join('');
export function metadata(tree) {
  const nodes=findAll(tree,node=>Boolean(node.tag));
  const meta=name=>nodes.find(n=>n.tag==='meta' && (n.attrs.name===name || n.attrs.property===name))?.attrs.content||'';
  const title=nodes.find(n=>n.tag==='title');
  return {
    title:title?textOf(title).replace(/\s+/g,' ').trim():meta('og:title'),
    description:meta('description')||meta('og:description'),
    canonical:nodes.find(n=>n.tag==='link' && n.attrs.rel==='canonical')?.attrs.href||'',
    robots:meta('robots'),
    structuredData:nodes.filter(n=>n.tag==='script' && n.attrs.type==='application/ld+json').map(n=>JSON.parse(n.raw)),
  };
}
const omitted = new Set(['script','style','header','footer','nav','form','input','button','select','textarea','template','noscript','dialog']);
const omittedIds=new Set(['calculator-loading','wizard-content','review-filters','reviews-status','review-success']);
export function htmlToMarkdown(tree, {base,projects}={}) {
  const main=findAll(tree,n=>n.tag==='main')[0]||findAll(tree,n=>n.tag==='body')[0]||tree;
  function render(node) {
    if(node.text!==undefined) return escapeText(node.text.replace(/\s+/g,' '));
    const faq=(node.attrs.class||'').includes('faq-question')||(node.attrs.class||'').includes('faq-answer');
    if((omitted.has(node.tag) && !(node.tag==='button' && faq)) || omittedIds.has(node.attrs.id) || ('hidden' in node.attrs && !faq) || node.attrs['aria-hidden']==='true') return '';
    if(node.attrs.id==='projects' && projects) return '\n\n'+projects+'\n\n';
    const children=()=>node.children.map(render).join('');
    if(/^h[1-6]$/.test(node.tag)){const label=children().trim();return label?`\n\n${'#'.repeat(Number(node.tag[1]))} ${label}\n\n`:'';}
    if(node.tag==='a') {
      const label=children().trim().replace(/^\s*#+\s*/gm,'').replace(/\s+/g,' '),href=publicUrl(node.attrs.href||'',base);
      return href && label ? `[${label}](${href})` : label;
    }
    if(node.tag==='img') {
      const src=publicUrl(node.attrs.src||'',base);
      return src?`\n\n![${escapeText(node.attrs.alt||'Completed Home Tech work')}](${src})\n\n`:'';
    }
    if(node.tag==='table') {
      const rows=findAll(node,n=>n.tag==='tr').map(row=>row.children.filter(c=>['td','th'].includes(c.tag)).map(cell=>cell.children.map(render).join('').trim().replace(/\s+/g,' ').replaceAll('|','\\|')));
      if(!rows.length)return '';
      return '\n\n| '+rows.map((row,index)=>row.join(' | ')+' |'+(index===0?'\n| '+row.map(()=>'---').join(' | ')+' |':'')).join('\n| ')+'\n\n';
    }
    if(node.tag==='br')return '\n';
    if(node.tag==='hr')return '\n\n---\n\n';
    if(node.tag==='li')return '\n- '+children().trim()+'\n';
    if(['strong','b','summary','dt'].includes(node.tag))return ` **${children().trim()}** `;
    if(['em','i'].includes(node.tag))return ` *${children().trim()}* `;
    if(node.tag==='blockquote')return '\n\n'+children().trim().split('\n').map(line=>'> '+line).join('\n')+'\n\n';
    if(node.tag==='p' && (node.attrs.class||'').includes('website-review-text'))return '\n\n'+escapeText(textOf(node).trim())+'\n\n';
    if(['p','section','article','div','ul','ol','details','figure','figcaption','dl','dd','aside','table','tr'].includes(node.tag))return '\n\n'+children().trim()+'\n\n';
    if(['td','th'].includes(node.tag))return children().trim()+' | ';
    return children();
  }
  return render(main).replace(/[ \t]+\n/g,'\n').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
