/* Legenda rodzajów materiałów dla stron III poziomu (assets/notatki/l3/legend*.svg).
   Tekst zamieniony na kontury (Cinzel SemiBold), więc plik nie zależy od fontów strony.
   Uruchom: node tools/assets/legend.js */
const fs = require('fs'), path = require('path'), ot = require('opentype.js');
const font = ot.loadSync(path.join(__dirname, '..', 'fonts', 'Cinzel-SemiBold.ttf'));
const OUT = path.join(__dirname, '..', '..', 'assets', 'notatki', 'l3');
const BRASS = '#b89b5e', LATIN = '#d9c08e', POL = '#a8a196';
const G = {
  wyklad: '<path d="M10 5c-2-1.5-5-1.8-7-1v12c2-.8 5-.5 7 1 2-1.5 5-1.8 7-1V4c-2-.8-5-.5-7 1zM10 5v12"/>',
  lista: '<path d="M17 3C11 4 7 9 5 16M17 3c-1 5-4 9-10 10M5 16l-2 2" stroke-linecap="round"/>',
  test: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="4.6" stroke-dasharray="1.4 1.4"/><path d="M8 10l1.5 1.5L12.5 8.3"/>',
  klucz: '<circle cx="6.5" cy="10" r="3.5"/><path d="M10 10h7.5M14.5 10v3M17.5 10v2"/>',
  anki: '<rect x="3" y="6" width="10" height="11" rx="1"/><path d="M6.5 6V3.5h10.5V14H13"/>',
  machina: '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="2"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3M5.2 5.2l9.6 9.6"/>',
  folium: '<path d="M5 2.5h7l3.5 3.5v11.5H5zM12 2.5V6h3.5M7.5 10h5M7.5 13h5"/>',
};
const ITEMS = [['wyklad', 'Lectio', 'wykład'], ['lista', 'Exercitia', 'lista zadań'], ['test', 'Examen', 'test'],
  ['klucz', 'Clavis', 'rozwiązania'], ['anki', 'Memoria', 'Anki'], ['machina', 'Machina', 'eksploracja'], ['folium', 'Folium', 'inne PDF']];
const SIZE = 10.5, LS = 2.1, ICON = 18, GAP_I = 8, GAP = 30, ROW = 30;
const width = s => { let w = 0; [...s].forEach((ch, i) => { w += font.charToGlyph(ch).advanceWidth * SIZE / font.unitsPerEm + (i < s.length - 1 ? LS : 0); }); return w; };
const defs = new Map();
function text(s, x, y, fill) {
  const sc = SIZE / font.unitsPerEm; let u = 0, uses = '';
  for (const ch of s) {
    const g = font.charToGlyph(ch), id = 'c' + g.index;
    if (!defs.has(id)) defs.set(id, g.getPath(0, 0, font.unitsPerEm).toPathData(0));
    if (ch !== ' ') uses += `<use href="#${id}" x="${Math.round(u)}"/>`;
    u += g.advanceWidth + LS / sc;
  }
  return `<g fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(5)})">${uses}</g>`;
}
function item([k, lat, pol], latin) {
  const a = latin ? (lat + ' · ').toUpperCase() : '', b = pol.toUpperCase();
  return { k, a, b, w: ICON + GAP_I + (a ? width(a) + LS : 0) + width(b) };
}
// split = liczba pozycji w kolejnych rzędach; cols = stała szerokość kolumny (siatka) albo 0 (rzędy wyśrodkowane)
function build(maxW, file, split, latin, cols) {
  defs.clear();
  const its = ITEMS.map(i => item(i, latin)), rows = []; let k = 0;
  for (const n of split) { rows.push(its.slice(k, k + n)); k += n; }
  let body = '';
  rows.forEach((r, ri) => {
    const tw = cols ? r.length * cols : r.reduce((s, it, i) => s + it.w + (i ? GAP : 0), 0);
    let x = cols ? (maxW - Math.max(...split) * cols) / 2 : (maxW - tw) / 2; const cy = ri * ROW + ROW / 2;
    for (const it of r) {
      body += `<g transform="translate(${x.toFixed(1)} ${(cy - ICON / 2).toFixed(1)}) scale(${ICON / 20})" fill="none" stroke="${BRASS}" stroke-width="1.35" stroke-linejoin="round">${G[it.k]}</g>`;
      const tx = x + ICON + GAP_I, ty = cy + SIZE * 0.36;
      if (it.a) body += text(it.a, tx, ty, LATIN);
      body += text(it.b, tx + (it.a ? width(it.a) + LS : 0), ty, it.a ? POL : LATIN);
      x += cols ? cols : it.w + GAP;
    }
  });
  const H = rows.length * ROW;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${maxW} ${H}" width="${maxW}" height="${H}"><defs>${[...defs].map(([k, v]) => `<path id="${k}" d="${v}"/>`).join('')}</defs>${body}</svg>`;
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(file, maxW + 'x' + H, rows.map(r => r.length).join('+'), Math.round(svg.length / 1024) + 'KB');
}
build(980, 'legend.svg', [4, 3], true, 0);
build(340, 'legend-waski.svg', [2, 2, 2, 1], false, 165);
