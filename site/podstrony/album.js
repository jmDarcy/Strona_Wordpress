/* ALBUM: układa zdjęcia z galerii i filmy w równe rzędy. Tu nic nie trzeba zmieniać. */
(function () {
  function start() {
    var A = document.querySelector("details.ab"); if (!A) return;
    var s = A.querySelector("summary"), L = document.createElement("div"), B = [], n = 0, foto = [], film = [];
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
    function duze(img, a) {
      if (a) { if (/\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(a.href)) return a.href; }
      var w = 0, u = img.currentSrc || img.src;
      (img.getAttribute("srcset") || "").split(/,\s+/).forEach(function (p) { var q = p.trim().split(/\s+/), k = parseInt(q[1], 10) || 0; if (k > w) { w = k; u = q[0]; } });
      return u;
    }
    A.querySelectorAll("figure").forEach(function (f) {
      if (f.classList.contains("wp-block-gallery")) return;
      var img = f.querySelector("img"), v = f.querySelector("video"), cap = f.querySelector("figcaption"), b = el("button"); if (!img) { if (!v) return; }
      b.type = "button"; b.podpis = cap ? cap.textContent.trim() : "";
      if (v) {
        b.film = v.currentSrc || v.src; b.r = 0.5625; b.setAttribute("aria-label", "Film" + (b.podpis ? ": " + b.podpis : ""));
        var m = document.createElement("video"); m.muted = true; m.playsInline = true; m.preload = "metadata"; m.dataset.src = b.film.split("#")[0] + "#t=1.5";
        m.addEventListener("loadedmetadata", function () { var r = m.videoWidth / m.videoHeight; if (r) { if (Math.abs(r - b.r) > 0.01) { b.r = r; uloz(true); } } });
        b.append(m, el("b")); film.push(b);
      } else {
        b.duze = duze(img, img.closest("a")); b.r = 0.75;
        b.id = Number((img.className.match(/wp-image-(\d+)/) || [])[1]) || 0; b.opis = img.alt; foto.push(b);
      }
    });
    /* filmy równomiernie między zdjęciami */
    foto.forEach(function (b, i) { B.push(b); film.forEach(function (f, k) { if (Math.floor((k + 1) * foto.length / (film.length + 1)) === i + 1) B.push(f); }); });
    film.forEach(function (f) { if (B.indexOf(f) === -1) B.push(f); });
    if (!B.length) return;

    /* W galerii są tylko miniatury. Właściwe zdjęcia dobiera się przy rozkładaniu albumu:
       WordPress podaje proporcje i dostępne rozmiary, a strona bierze najmniejszy wystarczający. */
    var dane = null, gotowe = false;
    function pobierz() {
      if (dane) return dane;
      var ids = foto.map(function (b) { return b.id; }).filter(Boolean), P = [];
      for (var i = 0; ids.length > i; i += 100) P.push(fetch("/wp-json/wp/v2/media?per_page=100&_fields=id,source_url,alt_text,media_details&include=" + ids.slice(i, i + 100).join(","), { credentials: "omit" }).then(function (o) { return o.json(); }).catch(function () { return []; }));
      return dane = Promise.all(P).then(function (q) { var m = {}; q.forEach(function (l) { if (Array.isArray(l)) l.forEach(function (x) { m[x.id] = x; }); }); return m; });
    }
    function wstaw(m) {
      foto.forEach(function (b) {
        var x = m[b.id], img = el("img"), u = b.duze, d = x ? x.media_details || {} : {}; img.alt = b.opis || (x ? x.alt_text : "") || ""; b.opis = img.alt;
        if (d.width) {
          b.r = d.width / d.height; var trzeba = 330 * b.r * Math.min(2, window.devicePixelRatio || 1), naj = Infinity;
          Object.keys(d.sizes || {}).forEach(function (k) { var z = d.sizes[k]; if (Math.abs(z.width / z.height - b.r) > 0.02) return; if (z.width >= trzeba) { if (naj > z.width) { naj = z.width; u = z.source_url; } } });
        } else img.addEventListener("load", function () { b.r = img.naturalWidth / img.naturalHeight; uloz(true); });
        img.loading = "lazy"; img.src = u; b.append(img);
      });
      gotowe = true; L.hidden = false; uloz(true);
    }

    /* podział na rzędy: programowanie dynamiczne, najmniejsza suma odchyleń od wysokości wzorcowej */
    var stara = 0;
    function uloz(mus) {
      var w = A.clientWidth, g = w > 700 ? 8 : 6, cel = w > 950 ? 300 : w > 600 ? 240 : 175, N = B.length; if (!w) return;
      if (!mus) { if (w === stara) return; } stara = w;
      var C = [0], D = [0];
      for (var j = 1; j !== N + 1; j++) {
        C[j] = Infinity; var sum = 0;
        for (var i = j - 1; i !== -1; i--) {
          sum += B[i].r; var h = (w - (j - i - 1) * g) / sum, q = h > cel ? h / cel - 1 : cel / h - 1, c = C[i] + q * q;
          if (c < C[j]) { C[j] = c; D[j] = i; }
          if (h * 3 < cel) break;
        }
      }
      var ciecia = {}, k = N; while (k > 0) { k = D[k]; ciecia[k] = 1; }
      L.querySelectorAll(".br").forEach(function (x) { x.remove(); });
      B.forEach(function (b, i) { b.style.setProperty("--r", b.r.toFixed(4)); if (i) { if (ciecia[i]) L.insertBefore(el("i", "br"), b); } });
    }
    L.className = "al"; L.hidden = true; B.forEach(function (b, i) { b.style.setProperty("--i", i); L.append(b); });
    [].slice.call(A.children).forEach(function (x) { if (x !== s) x.remove(); });
    function odmiana(x, a, b, c) { var d = x % 10, e = x % 100; return x + " " + (x === 1 ? a : d > 1 ? (d > 4 ? c : e > 11 ? (e > 14 ? b : c) : b) : c); }
    s.append(el("small", "", [foto.length ? odmiana(foto.length, "zdjęcie", "zdjęcia", "zdjęć") : "", film.length ? odmiana(film.length, "film", "filmy", "filmów") : ""].filter(Boolean).join(", ")), el("span", "ro"));
    var Z = el("button", "zl", "Złóż album"); Z.type = "button";
    var D = el("dialog"); D.setAttribute("aria-label", "Album");
    D.innerHTML = '<img alt=""><video controls playsinline hidden></video><p hidden></p><div><button type="button" data-d="-1">Poprzednie</button><button type="button" data-d="0">Zamknij</button><button type="button" data-d="1">Następne</button></div>';
    A.append(L, Z, D);
    var I = D.querySelector("img"), V = D.querySelector("video"), P = D.querySelector("p");
    function show(i) {
      n = (i + B.length) % B.length; var b = B[n]; V.pause(); V.hidden = !b.film; I.hidden = !!b.film; P.hidden = !b.podpis; P.textContent = b.podpis;
      if (b.film) { V.src = b.film; var p = V.play(); if (p) p.catch(function () {}); } else { I.src = b.duze; I.alt = b.opis || ""; }
    }
    B.forEach(function (b, i) { b.addEventListener("click", function () { show(i); D.showModal(); }); });
    D.addEventListener("click", function (e) { var d = e.target.getAttribute("data-d"); if (d === "0" || e.target === D) D.close(); else if (d) show(n + Number(d)); });
    D.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") show(n + 1); if (e.key === "ArrowLeft") show(n - 1); });
    D.addEventListener("close", function () { V.pause(); });
    ["pointerenter", "focusin", "touchstart"].forEach(function (z) { s.addEventListener(z, pobierz, { once: true, passive: true }); });
    A.addEventListener("toggle", function () { if (!A.open) return; if (!gotowe) pobierz().then(wstaw); L.querySelectorAll("video[data-src]").forEach(function (v) { v.src = v.dataset.src; v.removeAttribute("data-src"); }); uloz(); });
    Z.addEventListener("click", function () { A.open = false; s.focus({ preventScroll: true }); A.scrollIntoView({ block: "center" }); });
    window.addEventListener("resize", function () { uloz(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
