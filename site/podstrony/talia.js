/* TALIA: buduje karty z tabeli "Karty" na stronie O mnie. Tu nic nie trzeba zmieniać. */
(function () {
  var P = document.querySelector(".jmp-karty"), S = document.querySelector(".tl"); if (!P || !S) return;
  var KOLORY = { zielony: "#8fc3a4", niebieski: "#86b3d1", fioletowy: "#b59ad0", rozowy: "#d69ab3", zloty: "#d6b779", lawendowy: "#a5add9" };
  var NAZWY = { schody: "droga", cudzyslow: "cytaty", litery: "jezyki", kartka: "blog", podium: "rankingi", fale: "ocean", szesciany: "swiaty", mapa: "atlas", rozeta: "rozeta", spirala: "film" };
  var KOL = ["karta", "tytul", "opis", "napis", "link", "rysunek", "kolor"];
  function norm(t) { return t.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); }
  function txt(c) { return c ? c.textContent.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : ""; }
  function esc(t) { return t.replace(/[\u0026<>"]/g, function (c) { return "\u0026#" + c.charCodeAt(0) + ";"; }); }
  /* "i", "w", "z" nie zostają na końcu wiersza */
  function sierotki(t) { return t.replace(/(^|\s)([aiouwz])\s/gi, "$1$2\u00a0"); }
  function adres(t) { if (/^(https?:\/\/|\/|#|mailto:)/i.test(t)) return t; return /^[\w-]+(\.[\w-]+)+/.test(t) ? "https://" + t : ""; }

  var T = P.querySelector("table"), H = {}, K = []; if (!T) return;
  var W = [].slice.call(T.rows), naglowek = W[0] ? [].map.call(W[0].cells, function (c) { return norm(txt(c)); }) : [];
  if (naglowek.indexOf("tytul") !== -1) { W.shift(); KOL.forEach(function (k, i) { var n = naglowek.indexOf(k); H[k] = n === -1 ? 99 : n; }); }
  else KOL.forEach(function (k, i) { H[k] = i; });
  W.forEach(function (r) {
    var k = {}; KOL.forEach(function (n) { k[n] = txt(r.cells[H[n]]); });
    var a = r.querySelector("a[href]"); k.link = adres(k.link) || (a ? a.getAttribute("href") : "");
    k.stan = norm(k.karta); if (!k.tytul) { if (!/^(taj|\?)/.test(k.stan)) return; }
    k.typ = /^(taj|\?)/.test(k.stan) ? "taj" : /^(odk|wid)/.test(k.stan) ? "odk" : "zak"; K.push(k);
  });

  function barwa(k) { return /^#[0-9a-f]{3,8}$/i.test(k.kolor) ? k.kolor : KOLORY[norm(k.kolor)] || KOLORY.zloty; }
  function svg(n, t) { return '<svg data-rycina="' + n + '" data-tytul="' + esc(t || "") + '" viewBox="' + (n === "rewers" ? "0 0 188 264" : "0 0 240 240") + '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>'; }
  function rysunek(k) {
    if (/\.(jpe?g|png|webp|gif|svg|avif)(\?|$)/i.test(k.rysunek)) return '<img src="' + esc(k.rysunek) + '" alt="" loading="lazy">';
    return svg(NAZWY[norm(k.rysunek)] || "wlasna", k.tytul);
  }
  function przod(k) {
    if (k.typ === "taj") return '<span class="kf" style="--k:' + KOLORY.zloty + '"><span class="znak">?</span><span class="fl">' + esc(k.opis || "karta jeszcze zakryta") + "</span></span>";
    return '<span class="kf" style="--k:' + barwa(k) + '"><span class="ty">' + esc(k.napis || (k.typ === "zak" ? "w przygotowaniu" : "")) + '</span><span class="ry">' + rysunek(k) + '</span><span class="tt">' + esc(k.tytul) + '</span><span class="fl">' + esc(sierotki(k.opis)) + "</span></span>";
  }

  /* karty odkryte: do 4 w rzędzie, przy 5 i 6 po trzy */
  var O = K.filter(function (k) { return k.typ === "odk"; }), Z = K.filter(function (k) { return k.typ !== "odk"; });
  var F = S.querySelector(".face"), V = S.querySelector(".fany"), c = O.length === 5 || O.length === 6 ? 3 : Math.min(4, O.length || 1);
  F.style.setProperty("--c", c);
  F.innerHTML = O.map(function (k) {
    var zewn = /^https?:/i.test(k.link) ? k.link.indexOf(location.hostname) === -1 : false;
    return k.link ? '<a class="k" href="' + esc(k.link) + '"' + (zewn ? ' target="_blank" rel="noopener"' : "") + ">" + przod(k) + "</a>" : '<div class="k">' + przod(k) + "</div>";
  }).join("");
  /* karty zakryte: wachlarz, najwyżej 8 w rzędzie */
  var rz = Math.ceil(Z.length / 8), html = "", start = 0;
  for (var r = 0; r !== rz; r++) {
    var ile = Math.floor(Z.length / rz) + (r >= Z.length % rz ? 0 : 1), h = (ile - 1) / 2, sila = Math.min(1, (ile - 1) / 6);
    html += '<div class="fan" style="--n:' + Math.max(1, ile - 1) + '">' + Z.slice(start, start + ile).map(function (k, i) {
      var u = h ? (i - h) / h : 0;
      return '<button class="k" type="button" aria-pressed="false" aria-label="' + (k.typ === "taj" ? "Karta jeszcze zakryta" : esc(k.tytul) + " – w przygotowaniu") + '" style="--a:' + (7.2 * sila * u).toFixed(2) + "deg;--y:" + (36 * sila * u * u).toFixed(1) + 'px"><span class="ob"><span class="kb" style="--k:#c9ab6a">' + svg("rewers") + "</span>" + przod(k) + "</span></button>";
    }).join("") + "</div>"; start += ile;
  }
  V.innerHTML = html; F.hidden = !O.length; S.querySelector(".wp").hidden = !Z.length;
  /* tytuł i podtytuł też są w panelu */
  [["h2,h3", "h2"], [".jmp-lead", ".ld"]].forEach(function (q) { var a = P.querySelector(q[0]); if (a) S.querySelector(q[1]).textContent = txt(a); });
  P.hidden = true;
})();
