/* Convert <text data-f=…> in SVG files to <path> outlines so the files need no fonts. */
const fs = require('fs'), path = require('path'), ot = require('opentype.js');
const F = { corm: 'CormorantGaramond[wght].ttf', cormi: 'CormorantGaramond-Italic[wght].ttf', cinzel: 'Cinzel[wght].ttf', deco: 'CinzelDecorative-Regular.ttf', mono: 'IBMPlexMono-Regular.ttf', fell: 'IMFeENit28P.ttf', chakra: 'ChakraPetch-SemiBold.ttf' };
const fonts = {}; for (const k in F) fonts[k] = ot.loadSync(path.join(__dirname, '..', 'fonts', F[k]));
const missing = new Set();
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
let DEFS = null;
function glyphId(fk, g) { const id = `g-${fk}-${g.index}`; if (!DEFS.has(id)) { const p = g.getPath(0, 0, fonts[fk].unitsPerEm).toPathData(0); DEFS.set(id, p); } return id; }
function textToPath(attrs, str) {
  const a = {}; attrs.replace(/([\w-]+)="([^"]*)"/g, (m, k, v) => { a[k] = v; });
  const font = fonts[a['data-f']] || fonts.corm, size = +a['font-size'] || 16, ls = +(a['letter-spacing'] || 0);
  const glyphs = font.stringToGlyphs(str), sc = size / font.unitsPerEm;
  let w = 0; glyphs.forEach((g, i) => { if (!g.unicode && str[i] !== ' ') missing.add(a['data-f'] + ':' + str[i]); w += (g.advanceWidth || 0) * sc + (i < glyphs.length - 1 ? ls : 0); });
  let x = +a.x || 0; const y = +a.y || 0;
  if (a['text-anchor'] === 'middle') x -= w / 2; else if (a['text-anchor'] === 'end') x -= w;
  const fk = fonts[a['data-f']] ? a['data-f'] : 'corm';
  let u = 0, uses = '';
  glyphs.forEach(g => { if (g.unicode !== undefined || (g.path && g.path.commands.length)) { const id = glyphId(fk, g); if (DEFS.get(id)) uses += `<use href="#${id}" x="${Math.round(u)}"/>`; } u += (g.advanceWidth || 0) + ls / sc; });
  const keep = ['fill', 'fill-opacity', 'class', 'style', 'opacity'].filter(k => a[k] != null).map(k => `${k}="${a[k]}"`).join(' ');
  return `<g ${keep} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(5)})">${uses}</g>`;
}
const dir = process.argv[2];
const walk = d => fs.readdirSync(d).flatMap(f => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(dir).filter(f => f.endsWith('.svg'))) {
  const s = fs.readFileSync(f, 'utf8'); DEFS = new Map();
  let o = s.replace(/<text ([^>]*data-f="[^"]*"[^>]*)>([^<]*)<\/text>/g, (m, attrs, str) => textToPath(attrs, unesc(str)));
  if (DEFS.size) { const defs = '<defs>' + [...DEFS].filter(([k, v]) => v).map(([k, v]) => `<path id="${k}" d="${v}"/>`).join('') + '</defs>'; o = o.replace(/(<svg[^>]*>)/, '$1' + defs); }
  o = o.replace(/>\s+</g, '><');
  fs.writeFileSync(f, o);
}
console.log('missing glyphs:', [...missing].join(' ') || 'none');
