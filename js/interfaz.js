/* INTERFAZ: paneles, barras y botones con el aspecto de cada estilo. */
(function (J) {
  'use strict';
  const { hexU, h2, mz } = J; const _c = new Map();
  J.col = (h) => { let v = _c.get(h); if (v === undefined) { v = hexU(h); _c.set(h, v); } return v; };
  const c = J.col;
  J.escalaUI = (W) => Math.max(1, Math.round(W / 430));

  J.panel = function (L, ui, x, y, w, h, e, o) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); e = e || 1; o = o || {}; const F = c(o.fondo || ui.fondo), B = c(o.borde || ui.borde), B2 = c(ui.borde2), F2 = c(ui.fondo2);
    switch (ui.marco) {
      case 'consola': for (let j = 0; j < h; j++) L.rect(x + e, y + j, w - 2 * e, 1, mz(F, F2, Math.floor(j / h * 6) / 6)); L.rect(x, y + e, e, h - 2 * e, B); L.rect(x + w - e, y + e, e, h - 2 * e, B); L.rect(x + e, y, w - 2 * e, e, B); L.rect(x + e, y + h - e, w - 2 * e, e, B); L.marco(x + e, y + e, w - 2 * e, h - 2 * e, B2, e); break;
      case 'madera': L.rect(x + e, y, w - 2 * e, h, B2); L.rect(x, y + e, w, h - 2 * e, B2); L.rect(x + e, y + e, w - 2 * e, h - 2 * e, B); for (let i = 0; i < w - 4 * e; i += 7 * e) L.rect(x + 2 * e + i, y + e, 3 * e, e, mz(B, 0xffffffff, 0.22)); L.rect(x + 3 * e, y + 3 * e, w - 6 * e, h - 6 * e, B2); L.rect(x + 3 * e, y + 4 * e, w - 6 * e, h - 7 * e, F); break;
      case 'gotico': L.rect(x, y, w, h, F, 0.9); L.marco(x, y, w, h, B2, e); L.marco(x + 2 * e, y + 2 * e, w - 4 * e, h - 4 * e, B, e); for (const [a, b] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) for (let k = -2; k <= 2; k++) L.rect(x + a + (k * e) - (a ? e - 1 : 0), y + b - (2 - Math.abs(k)) * e, e, (5 - 2 * Math.abs(k)) * e, k ? B : c(ui.acento)); break;
      case 'portatil': L.rect(x, y, w, h, F); L.marco(x, y, w, h, B, e); L.marco(x + 2 * e, y + 2 * e, w - 4 * e, h - 4 * e, B2, e); break;
      case 'plano': L.rect(x + e, y, w - 2 * e, h, F); L.rect(x, y + e, w, h - 2 * e, F); L.rect(x + e, y + h, w - 2 * e, e, B2); break;
      case 'vineta': L.rect(x + 3 * e, y + 3 * e, w, h, B); L.rect(x, y, w, h, B); L.rect(x + 2 * e, y + 2 * e, w - 4 * e, h - 4 * e, F); if (o.trama !== 0) for (let j = 0; j < Math.min(h - 5 * e, 14 * e); j += 3 * e) for (let i = (j / (3 * e) & 1) * 2 * e; i < 22 * e - j * 1.4 && i < w - 5 * e; i += 4 * e) L.rect(x + w - 4 * e - i, y + h - 4 * e - j, e, e, mz(F, F2, 0.95)); break;
      case 'metal': L.rect(x, y, w, h, F, 0.88); L.marco(x, y, w, h, B2, e); L.rect(x + e, y + e, w - 2 * e, e, B); for (let i = 0; i < w * h / 70 / e; i++) L.px(x + e + h2(i, w) * (w - 2 * e), y + e + h2(i, h + 9) * (h - 2 * e), F2); break;
      case 'cristal': L.rect(x, y, w, h, F, 0.76); L.rect(x, y, w, e, B, 0.85); L.rect(x, y + h - e, w, e, B2); L.rect(x, y, e, h, B2, 0.8); L.rect(x + w - e, y, e, h, B2, 0.8); break;
      case 'pergamino': L.rect(x, y, w, h, B2); L.rect(x + e, y + e, w - 2 * e, h - 2 * e, B); L.rect(x + 2 * e, y + 2 * e, w - 4 * e, h - 4 * e, F); for (let i = 0; i < w * h / 90 / e; i++) L.px(x + 2 * e + h2(i, w + 1) * (w - 4 * e), y + 2 * e + h2(i, h) * (h - 4 * e), F2); for (const [a, b] of [[0, 0], [w - 3 * e, 0], [0, h - 3 * e], [w - 3 * e, h - 3 * e]]) { L.rect(x + a, y + b, 3 * e, 3 * e, B2); L.rect(x + a + e, y + b + e, e, e, c('#e8b84c')); } break;
      case 'piedra': L.rect(x, y, w, h, B2); L.rect(x + e, y + e, w - 2 * e, h - 2 * e, B); L.rect(x + e, y + e, w - 2 * e, e, mz(B, 0xffffffff, 0.3)); for (let i = 0; i < w; i += 13 * e) { L.rect(x + i + h2(i, 1) * 5 * e, y + e, e, 2 * e, B2); L.rect(x + i + h2(i, 2) * 5 * e, y + h - 3 * e, e, 2 * e, B2); } L.rect(x + 3 * e, y + 3 * e, w - 6 * e, h - 6 * e, B2); L.rect(x + 4 * e, y + 4 * e, w - 7 * e, h - 7 * e, F); break;
      default: L.rect(x, y, w, h, F, o.alfa || 0.94); L.marco(x, y, w, h, B, e);
    }
  };
  J.margen = (ui, e) => ({ madera: 6, piedra: 6, gotico: 5, vineta: 5, consola: 5, portatil: 5, pergamino: 5 }[ui.marco] || 4) * e;
  /* casilla de inventario o botón */
  J.casilla = function (L, ui, x, y, s, e, o) {
    o = o || {}; const F = c(o.lleno || ui.fondo2), B = c(o.sel ? ui.acento : ui.marco === 'vineta' || ui.marco === 'portatil' || ui.marco === 'madera' ? ui.borde2 : ui.borde), g = o.sel || ui.marco === 'vineta' ? 2 * e : e, f = o.forma || 'cuadro'; x = Math.round(x); y = Math.round(y);
    if (f === 'cuadro') { if (ui.marco === 'plano') { L.rect(x, y, s, s, F); if (o.sel) L.marco(x, y, s, s, B, g); return; } L.rect(x, y, s, s, B); L.rect(x + g, y + g, s - 2 * g, s - 2 * g, F); if (ui.marco !== 'portatil' && ui.marco !== 'vineta') L.rect(x + g, y + g, s - 2 * g, e, mz(F, 0xffffffff, 0.2)); return; }
    const r = s / 2, cx = x + r, cy = y + r;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      const dx = Math.abs(i + 0.5 - r), dy = j + 0.5 - r, ay = Math.abs(dy); let d;
      if (f === 'circulo') d = r - Math.hypot(dx, ay); else if (f === 'rombo') d = (r * 1.08 - dx - ay) * 0.75; else if (f === 'hexagono') d = Math.min(r - ay, (r * 1.12 - dx * 0.9 - ay * 0.5)); else d = Math.min(r - dx, r + dy, dy < r * 0.1 ? 99 : (r - Math.hypot(dx * 0.95, (dy - r * 0.1) * 1.12)));   // escudo
      if (d <= 0) continue; L.px(x + i, y + j, d <= g ? B : F);
    }
  };
  J.barra = function (L, ui, x, y, w, h, v, col, e) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); e = e || 1; const n = Math.round((w - 2 * e) * J.lim(v, 0, 1)), C = c(col); L.rect(x, y, w, h, c(ui.marco === 'plano' ? ui.borde2 : ui.marco === 'cristal' || ui.marco === 'fino' ? '#0c0c14' : ui.borde2)); L.rect(x + e, y + e, w - 2 * e, h - 2 * e, ui.marco === 'plano' ? c(ui.fondo2) : mz(c(ui.borde2), 0xff000000, 0.45)); if (n > 0) { L.rect(x + e, y + e, n, h - 2 * e, C); if (ui.marco !== 'plano' && h > 4 * e) { L.rect(x + e, y + e, n, e, mz(C, 0xffffffff, 0.4)); L.rect(x + e, y + h - 2 * e, n, e, mz(C, 0xff000000, 0.25)); } } if (ui.marco === 'metal') for (let i = 6 * e; i < w - e; i += 6 * e) L.rect(x + i, y + e, e, h - 2 * e, c(ui.borde2));
  };
  const fu = (ui) => ui.fuente || 'normal'; J.fuente = fu;
  J.txt = (L, ui, s, x, y, col, o) => { o = o || {}; const f = o.f || fu(ui); return L.texto(s, x, y + (f === 'mini' ? (o.esc || 1) : 0), c(col), f, o); };
  J.altoTxt = (ui, e) => (fu(ui) === 'mini' ? 7 : 9) * e;

  /* iconos pequeños dibujados a mano (7×7) para los contadores */
  const IC = {
    madera: ['..aab..', '.aabbb.', 'aabbbcc', 'abbbccd', 'bbbccdd', '.bccdd.', '..cdd..'], piedra: ['.......', '..aab..', '.aabbb.', 'aabbbbc', 'abbbbcc', 'bbbbccc', '.ccccc.'], comida: ['...e.e.', '....ee.', '..aae..', '.aaba..', '.aba...', 'aba....', 'aa.....'],
    oro: ['..aaa..', '.abbba.', 'abbabbc', 'abbabbc', 'abbabbc', '.abbbc.', '..ccc..'], gente: ['..aaa..', '..aaa..', '...a...', '.bbbbb.', 'bbbbbbb', '.bbbbb.', '.b...b.'], hierro: ['.......', '..aaaa.', '.aaaab.', 'aaaabbc', 'bbbbbcc', 'bbbbbc.', '.......'],
  };
  const IP = { madera: ['#c89050', '#a06c38', '#784c28', '#583418'], piedra: ['#d0d0d8', '#a0a0ac', '#70707c'], comida: ['#ff9838', '#e07020', '#a04810', '#000000', '#58a840'], oro: ['#fff0a0', '#f8c838', '#b88018'], gente: ['#f0c098', '#4c80c8', '#000000'], hierro: ['#e0e8f0', '#98a8b8', '#5c6c80'] };
  J.iconito = function (L, n, x, y, e, gris) { IC[n].forEach((f, j) => { for (let i = 0; i < 7; i++) if (f[i] !== '.') L.rect(x + i * e - e, y + j * e - e, 3 * e, 3 * e, 0xff201418); }); IC[n].forEach((f, j) => { for (let i = 0; i < 7; i++) { const k = f.charCodeAt(i) - 97; if (k >= 0) { let h = IP[n][k]; if (gris) h = ['#787878', '#505050', '#282828', '#181818', '#585858'][k]; L.rect(x + i * e, y + j * e, e, e, c(h)); } } }); };
  /* barra superior de recursos: lista de [icono, valor] */
  J.recursos = function (L, ui, x, y, e, lista, o) {
    o = o || {}; const f = fu(ui), m = J.margen(ui, e), h = 7 * e + m * 2; let w = m * 2 - 5 * e; for (const [, v] of lista) w += 7 * e + 3 * e + L.ancho(v, f) * e + 6 * e; if (o.derecha) x -= w; J.panel(L, ui, x, y, w, h, e, { trama: 0 }); let k = x + m; const g = ui.marco === 'portatil'; for (const [n, v] of lista) { J.iconito(L, n, k, y + m, e, g); k += 10 * e; k += J.txt(L, ui, v, k, y + m, ui.texto, { esc: e }) + 5 * e; } return { w, h };
  };
})(globalThis.Juego);
