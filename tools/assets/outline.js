/* Convert <text data-f=…> in SVG files to <path> outlines so the files need no fonts. */
const fs = require('fs'), path = require('path'), ot = require('opentype.js');
const F = { corm: 'CormorantGaramond[wght].ttf', cormi: 'CormorantGaramond-Italic[wght].ttf', cinzel: 'Cinzel[wght].ttf', cinzel6: 'Cinzel-SemiBold.ttf', cormi5: 'CormorantGaramond-MediumItalic.ttf', deco: 'CinzelDecorative-Regular.ttf', mono: 'IBMPlexMono-Regular.ttf', fell: 'IMFeENit28P.ttf', chakra: 'ChakraPetch-SemiBold.ttf', uncial: 'UncialAntiqua-Regular.ttf', dmono: 'DejaVuSansMono.ttf', dsans: 'DejaVuSans.ttf' };
const FALLBACK = ['dmono', 'dsans']; // per-glyph fallback for maths symbols
const fonts = {}; for (const k in F) fonts[k] = ot.loadSync(path.join(__dirname, '..', 'fonts', F[k]));
const missing = new Set();
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
let DEFS = null;
// Cinzel has no quantifiers: ∃ and ∀ are its own E and A turned by 180°, so they match the lettering
const TURNED = { '∃': 'E', '∀': 'A' }, turnedCache = {};
function turned(fk, ch) {
  if (turnedCache[fk + ch]) return turnedCache[fk + ch];
  const g = fonts[fk].charToGlyph(TURNED[ch]), H = fonts[fk].charToGlyph('H').getMetrics().yMax, adv = g.advanceWidth, em = fonts[fk].unitsPerEm;
  return (turnedCache[fk + ch] = { index: 'turned-' + TURNED[ch], unicode: ch.codePointAt(0), advanceWidth: adv,
    getPath: () => { const p = g.getPath(0, 0, em); for (const c of p.commands) for (const k of ['', '1', '2']) if (c['x' + k] !== undefined) { c['x' + k] = adv - c['x' + k]; c['y' + k] = -H - c['y' + k]; } return p; } });
}
function glyphId(fk, g) { const id = `g-${fk}-${g.index}`; if (!DEFS.has(id)) { const p = g.getPath(0, 0, fonts[fk].unitsPerEm).toPathData(0); DEFS.set(id, p); } return id; }
function textToPath(attrs, str) {
  const a = {}; attrs.replace(/([\w-]+)="([^"]*)"/g, (m, k, v) => { a[k] = v; });
  const fk = fonts[a['data-f']] ? a['data-f'] : 'corm', font = fonts[fk], size = +a['font-size'] || 16, ls = +(a['letter-spacing'] || 0);
  const sc = size / font.unitsPerEm;
  // one entry per character: [fontKey, glyph]
  const run = [...str].map(ch => {
    if (TURNED[ch] && /^(cinzel|deco)/.test(fk)) return [fk, turned(fk, ch)];
    for (const k of [fk, ...FALLBACK]) { const g = fonts[k].charToGlyph(ch); if (g.unicode !== undefined || ch === ' ') return [k, g]; }
    missing.add(fk + ':' + ch); return [fk, font.charToGlyph(ch)];
  });
  let w = 0; run.forEach(([k, g], i) => { w += (g.advanceWidth || 0) * size / fonts[k].unitsPerEm + (i < run.length - 1 ? ls : 0); });
  let x = +a.x || 0; const y = +a.y || 0;
  if (a['text-anchor'] === 'middle') x -= w / 2; else if (a['text-anchor'] === 'end') x -= w;
  let u = 0, uses = '';
  run.forEach(([k, g]) => {
    const kk = (size / fonts[k].unitsPerEm) / sc;
    if (g.unicode !== undefined || (g.path && g.path.commands.length)) { const id = glyphId(k, g); if (DEFS.get(id)) uses += kk === 1 ? `<use href="#${id}" x="${Math.round(u)}"/>` : `<use href="#${id}" x="${Math.round(u / kk)}" transform="scale(${kk.toFixed(4)})"/>`; }
    u += (g.advanceWidth || 0) * kk + ls / sc;
  });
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
