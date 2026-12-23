/* Ryciny kart liczone ze wzorów. Pole rysunku: 240 na 240, kolor = kolor karty. */
(function () {
  var cos = Math.cos, sin = Math.sin, PI = Math.PI, T = 2 * Math.PI, CIEMNY = ' fill="#12151a"';
  function rep(n, f) { var s = "", i = 0; while (i !== n) { s += f(i); i++; } return s; }
  function pts(n, f) { var a = [], i = 0; while (i !== n + 1) { a.push(f(i / n, i)); i++; } return a; }
  function line(P, o, w, x) {
    return '<path d="M' + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") +
      '" opacity="' + (o || 1).toFixed(2) + '" stroke-width="' + (w || 1) + '"' + (x || "") + "/>";
  }
  function ring(x, y, r, o, w, f) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" opacity="' + (o || 1).toFixed(2) + '" stroke-width="' + (w || 1) + '"' + (f || "") + "/>"; }
  function text(x, y, size, t) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + size + '">' + t + "</text>"; }
  function polar(x, y, r, a) { return [x + r * cos(a), y + r * sin(a)]; }
  function star(x, y, R, r) { return pts(10, function (t, k) { var q = k % 2 ? r : R; return [x + q * sin(PI * k / 5), y - q * cos(PI * k / 5)]; }); }

  var RYCINY = {
    /* dziewięć stopni = dziewięć części egzaminu, nad szczytem słońce */
    droga: function () {
      var P = [[22, 214]];
      rep(9, function (k) { P.push([22 + 19 * k, 200 - 14 * k], [41 + 19 * k, 200 - 14 * k]); return ""; });
      return rep(48, function (k) { return line([polar(150, 48, 20, T * k / 48), polar(150, 48, k % 2 ? 30 : 40, T * k / 48)], k % 2 ? 0.55 : 0.8, 0.9); }) +
        ring(150, 48, 15, 1, 1.4) + ring(150, 48, 11, 0.5, 0.8) + line(P, 1, 1.6) +
        rep(36, function (j) { var k = Math.floor(j / 4), x = 22 + 19 * (j + 0.5) / 4; return line([[x, 204 - 14 * k], [x, 214]], 0.38, 0.8); }) +
        line([[12, 214], [228, 214]], 1, 1.2);
    },
    /* cudzysłów: okręgi współśrodkowe i łuki ogona */
    cytaty: function () {
      function mark(cx) {
        return rep(8, function (i) { var r = 3 + 4 * i; return ring(cx, 92, r, 0.45 + 0.55 * r / 31, 1); }) +
          rep(7, function (k) { return line(pts(30, function (u) { return [cx + 31 - 52.9 * u * u - 4 * k * (1 - u), 92 + 78 * u * (1 - 0.035 * k)]; }), 0.95 - 0.09 * k, k ? 0.9 : 1.2); });
      }
      return mark(78) + mark(158) + rep(4, function (k) { return line([[60 + 10 * k, 196 + 7 * k], [180 - 10 * k, 196 + 7 * k]], 0.7 - 0.13 * k, 1); });
    },
    /* koło liter z różnych pism */
    jezyki: function () {
      function letters(r, size, L, shift) { return L.map(function (c, i) { var p = polar(120, 120, r, T * i / L.length - PI / 2 + shift); return text(p[0], p[1] + size * 0.32, size, c); }).join(""); }
      return ring(120, 120, 26, 0.9, 1.2) + ring(120, 120, 52, 0.5, 0.8) + ring(120, 120, 78, 0.5, 0.8) + ring(120, 120, 104, 0.9, 1.2) +
        rep(72, function (k) { return line([polar(120, 120, k % 6 ? 100 : 96, T * k / 72), polar(120, 120, 104, T * k / 72)], 0.7, 0.8); }) +
        letters(39, 20, ["a", "e", "i", "o", "u", "y"], 0) + letters(65, 22, ["ą", "ß", "ñ", "ç", "ø", "ł", "ż", "é"], 0.2) +
        letters(90, 19, ["λ", "ж", "ש", "ω", "あ", "я", "中", "θ", "ف", "д", "한", "æ"], 0) + text(120, 129, 30, "ku");
    },
    /* kartka, której wiersze odpływają */
    blog: function () {
      return rep(15, function (k) {
        var A = Math.max(0, k - 4) * 1.05, w = k > 1 ? 144 : 110;
        return line(pts(40, function (t) { return [48 + w * t, 44 + 11 * k + A * t * sin(1.6 * T * t + 0.5 * k)]; }), 0.95 - 0.035 * k, 1.1);
      }) + line([[34, 24], [168, 24], [206, 62], [206, 216], [34, 216], [34, 24]], 1, 1.5) + line([[168, 24], [168, 62], [206, 62]], 0.9, 1.1);
    },
    /* podium */
    rankingi: function () {
      return [[22, 136, "II"], [87, 96, "I"], [152, 162, "III"]].map(function (m) {
        var x = m[0], y = m[1];
        return line([[x, 214], [x, y], [x + 65, y], [x + 65, 214]], 1, 1.5) +
          rep(Math.floor((214 - y) / 7) - 1, function (k) { return line([[x + 5, y + 7 * k + 7], [x + 60, y + 7 * k + 7]], Math.max(0.12, 0.47 - 0.03 * k), 0.8); }) +
          ring(x + 32.5, y + 27, 15, 1, 1.2, CIEMNY) + text(x + 32.5, y + 33, 17, m[2]);
      }).join("") + line([[12, 214], [228, 214]], 1, 1.3) + line(star(119.5, 56, 26, 10.5), 1, 1.4);
    },
    /* fale gasnące z głębokością i dzwon nurkowy */
    ocean: function () {
      return rep(19, function (k) {
        var A = 9 * Math.exp(-k / 5);
        return line(pts(60, function (t) { return [16 + 208 * t, 70 + 8.6 * k + A * sin(2.5 * T * t + 0.55 * k) + 0.4 * A * sin(5 * T * t + k)]; }), Math.max(0.13, 1 - 0.055 * k), k ? 0.9 : 1.3);
      }) + ring(150, 108, 3) + ring(156, 124, 4.5) + ring(148, 143, 3) + ring(154, 158, 2) + ring(146, 170, 2.5) +
        '<path d="M96 206v-26a24 24 0 0 1 48 0v26z" stroke-width="1.5"' + CIEMNY + "/>" + ring(120, 186, 9, 1, 1.3) + ring(120, 186, 5, 0.6, 0.8) +
        line([[90, 206], [150, 206]], 1, 1.5) + line([[120, 156], [120, 40]], 0.9, 1.1) + line([[92, 40], [148, 40]], 1, 1.4) + line([[100, 40], [106, 54], [134, 54], [140, 40]], 1, 1.3);
    },
    /* świat z sześcianów */
    swiaty: function () {
      var a = 26, h = a * Math.sqrt(3) / 2;
      function cube(x, y) {
        return line([[x, y - a], [x + h, y - a / 2], [x + h, y + a / 2], [x, y + a], [x - h, y + a / 2], [x - h, y - a / 2], [x, y - a]], 1, 1.2, CIEMNY) +
          line([[x - h, y - a / 2], [x, y], [x + h, y - a / 2]], 1, 1.2) + line([[x, y], [x, y + a]], 1, 1.2) +
          rep(5, function (j) { var t = (j + 1) / 6; return line([[x - h + h * t, y - a / 2 + a / 2 * t], [x - h + h * t, y + a / 2 + a / 2 * t]], 0.4, 0.7); });
      }
      return [[-1, -1], [0, -1], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1], [0, -2]].map(function (q) { return cube(120 + 2 * h * q[0], 122 + 1.5 * a * q[1]); }).join("");
    },
    /* poziomice i szlak */
    atlas: function () {
      function hill(x, y, n, s) {
        return rep(n, function (i) {
          var k = i + 1;
          return line(pts(60, function (u) { var t = T * u, r = 9 * s * k * (1 + 0.16 * sin(2 * t + 0.5) + 0.1 * cos(3 * t + 0.12 * k) + 0.05 * sin(5 * t)); return [x + r * cos(t), y + 0.9 * r * sin(t)]; }), 0.85 - 0.07 * k, 0.9);
        });
      }
      return hill(92, 96, 8, 1) + hill(160, 164, 5, 0.9) +
        line([[34, 206], [58, 176], [84, 170], [104, 140], [136, 132], [158, 104], [190, 92], [204, 58]], 1, 1.6, ' stroke-dasharray="1 6"') +
        [[34, 206], [104, 140], [204, 58]].map(function (p) {
          return '<path d="M' + p[0] + " " + p[1] + 'c-9-11-11-16-11-21a11 11 0 0 1 22 0c0 5-2 10-11 21z" stroke-width="1.4"' + CIEMNY + "/>" + ring(p[0], p[1] - 21, 3.4, 1, 1.2);
        }).join("");
    },
    /* rozeta: dwanaście płatków */
    rozeta: function () {
      return ring(120, 120, 106, 1, 1.5) + ring(120, 120, 100, 0.6, 0.8) + ring(120, 120, 66, 0.9, 1.1) + ring(120, 120, 24, 1, 1.3) + ring(120, 120, 18, 0.6, 0.8) +
        rep(12, function (k) {
          var a = T * k / 12, p = polar(120, 120, 83, a + PI / 12);
          function side(z) { return line(pts(16, function (t) { var r = 24 + 42 * t, w = z * 11 * Math.pow(Math.max(0, sin(PI * t)), 0.8); return [120 + r * cos(a) - w * sin(a), 120 + r * sin(a) + w * cos(a)]; }), 0.95, 1.1); }
          return ring(p[0], p[1], 15.5, 0.9, 1) + ring(p[0], p[1], 7, 0.5, 0.8) + side(1) + side(-1) + line([polar(120, 120, 30, a), polar(120, 120, 60, a)], 0.4, 0.7);
        });
    },
    /* spirala, która wciąga */
    film: function () {
      function arm(m, z) { return pts(48, function (t) { return polar(120, 120, 22 + 83 * t, z * 0.87 * T * t + m * PI / 3); }); }
      return rep(6, function (m) { return line(arm(m, 1), 0.85, 1.1) + line(arm(m, -1), 0.32, 0.8); }) +
        ring(120, 120, 21, 1, 1.4, CIEMNY) + '<path d="M114 110l16 10-16 10z" fill="currentColor" stroke="none"/>';
    },
    /* karta bez wybranego rysunku: róża Maurera, r = sin(nt), wyznaczona przez tytuł */
    wlasna: function (tytul) {
      var h = 7, D = [29, 31, 37, 41, 43, 47, 53, 67, 71, 79, 83, 97];
      for (var i = 0; i !== tytul.length; i++) h = (h * 31 + tytul.charCodeAt(i)) % 1000003;
      var n = 2 + h % 6, d = D[Math.floor(h / 7) % D.length];
      function p(st, R) { var t = st * PI / 180, r = R * sin(n * t); return [120 + r * cos(t), 120 + r * sin(t)]; }
      return ring(120, 120, 108, 1, 1.3) + ring(120, 120, 103, 0.5, 0.8) + line(pts(360, function (u, k) { return p(k * d, 96); }), 0.42, 0.7) + line(pts(360, function (u, k) { return p(k, 96); }), 1, 1.3);
    },
    /* rewers: gilosz z krzywych r = R + A cos(nt), pole 188 na 264 */
    rewers: function () {
      return [[62, 16, 12, 0.9], [38, 10, 9, 0.8], [20, 6, 6, 0.8]].map(function (g) {
        return rep(2, function (j) {
          return line(pts(240, function (u) { var t = T * u, r = g[0] + g[1] * cos(g[2] * t + PI * j); return [94 + r * cos(t), 132 + r * sin(t)]; }), g[3], 0.8);
        });
      }).join("") + ring(94, 132, 80, 0.6, 0.7) + ring(94, 132, 84, 0.6, 0.7) +
        [[28, 28], [160, 28], [28, 236], [160, 236]].map(function (p) {
          return [5, 9, 13].map(function (r) { return line([[p[0] - r, p[1]], [p[0], p[1] - r], [p[0] + r, p[1]], [p[0], p[1] + r], [p[0] - r, p[1]]], 0.7, 0.8); }).join("");
        }).join("") +
        [28, 236].map(function (y) { return line([[49, y], [84, y]], 0.5, 0.8) + line([[104, y], [139, y]], 0.5, 0.8); }).join("");
    }
  };

  document.querySelectorAll(".tl svg[data-rycina]").forEach(function (s) { s.innerHTML = RYCINY[s.getAttribute("data-rycina")](s.getAttribute("data-tytul") || ""); });

  /* odwracanie kart kliknięciem lub dotknięciem */
  var F = document.querySelectorAll(".tl .fan .k");
  F.forEach(function (k) {
    k.addEventListener("click", function () {
      var on = k.getAttribute("aria-pressed") !== "true";
      F.forEach(function (j) { j.setAttribute("aria-pressed", "false"); });
      k.setAttribute("aria-pressed", on ? "true" : "false");
    });
  });
})();
