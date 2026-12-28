/* VISTA 2 · CASTILLO: murallas, puerta, aldea y cuatro cultivos en el centro.
   Pasa el ratón por encima para ver qué es cada cosa. */
(function (J) {
  'use strict';
  const { M, C, lim } = J, PI = Math.PI, HM = 1.5, G = 6.65;
  const FOSO = (x, y) => Math.abs(x - 15.3 - Math.sin(y * 0.5) * 0.25) / 0.85;

  function decorado(c) {
    const est = c.est, arq = est.arq, e = new J.Escena(arq, (est.twC || est.tw) * J.A), r = J.azar(23), osc = arq.arbol === 'muerto';
    /* recinto */
    C.muro(e, 0.6, 0, 12.4, 0, HM, -1); C.muro(e, 0, 0.6, 0, 12.4, HM, -1); C.muro(e, 13, 0.6, 13, 5.9, HM, 1); C.muro(e, 13, 7.1, 13, 12.4, HM, 1); C.muro(e, 0.6, 13, G - 1.95, 13, HM, 1); C.muro(e, G + 1.95, 13, 12.4, 13, HM, 1);
    C.puerta(e, G, 13, HM, 'y', { abierta: 0.8 }); C.torre(e, 13, 0, 0.72, 2.3); C.torre(e, 0, 13, 0.72, 2.3); C.torre(e, 13, 13, 0.76, 2.4); C.torre(e, 13, 6.5, 0.62, 2.1);
    C.homenaje(e, 2.05, 2.05, 2.4, (arq.altoTejado || 1) > 1.4 ? 1.95 : 2.25);
    /* aldea */
    C.casa(e, 4.7, 0.6, 1.55, 1.15, 0.95, { cara: 'y', info: { n: 'Casa del panadero', d: '4 aldeanos · Felicidad 82 %', v: 1 } }); C.casa(e, 7, 0.6, 1.3, 1.25, 1.05, { cara: 'y', eje: 'y', info: { n: 'Taberna', d: 'Moral +5', v: 1 } }); C.fragua(e, 10.3, 1.45);
    C.casa(e, 0.6, 4.7, 1.15, 1.6, 0.95, { cara: 'x', info: { n: 'Casa de labradores', d: '5 aldeanos · Felicidad 76 %', v: 1 } }); C.molino(e, 1.5, 7.55); C.silo(e, 1.5, 10.1);
    /* los cuatro cultivos */
    const a = 4.15, b = 7.05, L = 2.1; C.cultivo(e, 'trigo', a, a, L, 0.9); C.cultivo(e, 'zanahoria', b, a, L, 0.65); C.cultivo(e, 'calabaza', a, b, L, 0.8); C.cultivo(e, 'col', b, b, L, 0.45);
    const p = 0.2; for (const [x, y] of [[a, a], [b, a], [a, b], [b, b]]) { C.valla(e, x - p, y - p, x + L + p, y - p); C.valla(e, x - p, y - p, x - p, y + L + p); if (x === b) C.valla(e, x + L + p, y - p, x + L + p, y + L + p); if (y === b) C.valla(e, x - p, y + L + p, x + L + p, y + L + p); }
    C.espantapajaros(e, G, 5.05); C.pozo(e, 10.45, 4.2); C.puesto(e, 10.6, 7.5); C.barril(e, 11.5, 7.2); C.cajon(e, 9.75, 7.0, 0.17);
    C.heno(e, 3, 8.6); C.heno(e, 2.95, 9.05); C.heno(e, 2.95, 8.8); C.saco(e, 2.45, 8.4); C.saco(e, 2.55, 6.95); C.saco(e, 2.95, 10.9); C.carro(e, 4.9, 10.3); C.lena(e, 11.7, 1.2); C.lena(e, 11.7, 2); C.barril(e, 6.55, 1.45); C.barril(e, 8.65, 1.5); C.barril(e, 8.8, 1.15, 0.85); C.cajon(e, 4.35, 1.5, 0.18);
    C.arbol(e, 11.3, 9.9, 0.85, null, 5); C.arbol(e, 9.2, 0.9, 0.8, null, 7); C.arbusto(e, 3.75, 3.65, 0.7, 'flor'); C.arbusto(e, 9.75, 9.7, 0.8, 'flor'); C.arbusto(e, 2.3, 6.4, 0.7, 'flor2'); C.antorcha(e, 3.55, 6.65); C.antorcha(e, 9.75, 6.2); C.antorcha(e, 6.65, 9.85); C.antorcha(e, 6.65, 3.5);
    if (osc) { C.tumba(e, 8.7, 10.6); C.tumba(e, 9.3, 10.5); }
    /* fuera de las murallas */
    C.antorcha(e, G - 1.15, 14.6); C.antorcha(e, G + 1.15, 14.6); C.valla(e, 0.8, 15.2, 4.2, 15.2); C.valla(e, 0.8, 15.2, 0.8, 19); C.valla(e, 4.2, 15.2, 4.2, 19); C.heno(e, 3.4, 15.9);
    C.tocon(e, 18, 10.7); C.tocon(e, 17.4, 11.9); C.lena(e, 18.6, 11.6); C.roca(e, 17.2, 8.3, 1); C.roca(e, 10.4, 15.2, 0.9); C.barril(e, 9.2, 14.2); C.estacas(e, 9.7, 16, 1.55, 6); C.estacas(e, 12.4, 15.9, 1.55, 5);
    for (const [x, y, s] of [[-1.6, -0.6, 1.2], [-1.9, 1.7, 1.1], [-1.5, 4, 1.2], [-2, 6.3, 1.1], [-1.6, 8.6, 1.2], [-2.6, 10.6, 1.15], [-1.9, 12.9, 1.1], [-0.4, -1.7, 1.15], [2, -1.8, 1.2], [4.5, -1.6, 1.1], [6.8, -2, 1.2], [9.2, -1.6, 1.1], [11.5, -1.8, 1.2], [14, -1.4, 1.1], [16.6, -0.4, 1.15], [18.4, 1.8, 1.2], [17.4, 3.8, 1], [19.4, 4.8, 1.1], [18.8, 7, 1.15], [19.7, 9.4, 1.1], [17, 13.6, 1.05], [15, 16.6, 1], [12, 18, 1.05], [-3.4, 15.4, 1.2], [-1.2, 17.6, 1.1], [-3.6, 8, 1.1], [16, -2.6, 1.1], [8.8, 19.4, 1]]) C.arbol(e, x, y, s, null, Math.round(x * 5 + y * 3 + 90));
    for (const [x, y] of [[16.9, 6], [10.9, 17.4], [-0.9, 15], [17.6, 1], [13.2, 15.2], [1.7, 13.9]]) C.arbusto(e, x, y, 0.9, 'flor');
    /* detalles de suelo */
    const n = est.detalle ? 420 : 40; for (let i = 0; i < n; i++) { const x = r() * 26 - 5, y = r() * 26 - 5, den = x > 0 && x < 13 && y > 0 && y < 13; if (via(x, y) < 1.1 || FOSO(x, y) < 1.4 || (x > a - 0.2 && x < b + L + 0.2 && y > a - 0.2 && y < b + L + 0.2)) continue; const k = r(), fl = est.flores ? 0.22 * est.flores : 0.08; if (den && k > 0.7) continue; e.sellos.push(k < fl && !osc ? { x, y, t: 'flor', m: r() < 0.5 ? M.flor : M.flor2 } : k < fl + 0.08 ? { x, y, t: 'china', m: M.roca, k: 0.9 } : { x, y, t: 'brizna', m: r() < 0.5 ? M.cesped2 : M.cesped, s: 0.8 + r() * 0.6 }); }
    if (c.amb.otono) for (let i = 0; i < 260; i++) e.sellos.push({ x: r() * 26 - 5, y: r() * 26 - 5, t: 'china', m: r() < 0.5 ? M.hoja : M.hoja2, k: 0.6 });
    return e;
  }
  const seg = (x, y, x0, y0, x1, y1, g) => { const dx = x1 - x0, dy = y1 - y0, t = lim(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) / g; };
  /* caminos: anillo alrededor de los cultivos, cruz central y salida */
  const via = (x, y) => Math.min(seg(x, y, 3.4, 3.4, 9.95, 3.4, 0.55), seg(x, y, 3.4, 3.4, 3.4, 9.95, 0.55), seg(x, y, 9.95, 3.4, 9.95, 9.95, 0.5), seg(x, y, 3.4, 9.95, 9.95, 9.95, 0.55), seg(x, y, G, 3.4, G, 9.95, 0.36), seg(x, y, 3.4, G, 9.95, G, 0.36), seg(x, y, G, 9.95, G, 16, 0.8), seg(x, y, G, 16, G - 1.4, 24, 0.85), seg(x, y, 3.2, 2.2, 10.6, 2.6, 0.5), seg(x, y, 2.3, 3.2, 2.6, 10, 0.45));
  function suelo(x, y, c) {
    const S = J.suelos; S.hierba(x, y, c); if (S.agua(x, y, c, FOSO(x, y))) return; const den = x > 0 && x < 13 && y > 0 && y < 13;
    const pl = Math.hypot((x - 3.5) / 1.15, (y - 3.5) / 1.15); if (den && (pl < 1.1 || (Math.abs(x - G) < 1 && y > 10.4)) && S.camino(x, y, c, Math.max(pl < 1.1 ? pl * 0.85 : 0, pl >= 1.1 ? Math.abs(x - G) / 0.95 : 0), 'adoquin')) return;
    S.camino(x, y, c, via(x, y));
  }

  /* gente con rutinas: rutas de puntos o faenas fijas */
  const RUTAS = [
    { e: 'aldeana', v: 0.75, p: [[3.4, 9.9], [3.4, 3.4], [9.95, 3.4], [9.95, 6.65], [6.65, 6.65], [6.65, 9.9]] }, { e: 'granjero', v: 0.6, p: [[9.95, 9.9], [9.95, 3.5], [6.65, 3.4], [6.65, 9.9]] }, { e: 'guardia', v: 0.7, p: [[6.65, 10.6], [6.65, 17.5]], t: 0.2 },
    { e: 'guardia', v: 0.55, z: HM + 0.02, p: [[13, 1.5], [13, 5.4]] }, { e: 'guardia', v: 0.55, z: HM + 0.02, p: [[8.9, 13], [11.9, 13]], t: 0.4 }, { e: 'guardia', v: 0.55, z: HM + 0.02, p: [[1.4, 13], [4.4, 13]] }, { e: 'aldeana', v: 0.7, p: [[2.4, 6.8], [2.5, 9.6], [3.4, 9.9], [3.4, 6.65]], t: 0.5 }, { e: 'guardia', v: 0.5, z: HM + 0.02, p: [[5, 0], [11, 0]], t: 0.3 },
  ];
  const FIJOS = [{ e: 'granjero', x: 6.45, y: 7.7, d: 4, a: 'trabajar', v: 0.55 }, { e: 'granjero', x: 8.2, y: 6.68, d: 6, a: 'trabajar', v: 0.5, f: 0.4 }, { e: 'granjero', x: 5.2, y: 6.6, d: 6, a: 'trabajar', v: 0.6, f: 0.7 }, { e: 'herrero', x: 10.35, y: 1.75, d: 0, a: 'trabajar', v: 0.8 }, { e: 'aldeana', x: 10.5, y: 8.25, d: 6, a: 'quieto', v: 0.5 }, { e: 'heroe', x: 3.75, y: 4.0 - 0.35, d: 1, a: 'quieto', v: 0.6 }, { e: 'arquero', x: 13, y: 9.6, z: HM + 0.02, d: 0, a: 'quieto', v: 0.5 }, { e: 'arquero', x: 13, y: 11.3, z: HM + 0.02, d: 0, a: 'quieto', v: 0.45, f: 0.5 }, { e: 'granjero', x: 17.6, y: 10.9, d: 0, a: 'trabajar', v: 0.6 }];
  const BICHOS = [['gallina', 3, 6], ['gallina', 2.8, 6.3], ['gallina', 3.4, 7.7], ['gallina', 5.7, 2.4], ['oveja', 1.8, 16.4], ['oveja', 2.9, 17], ['oveja', 1.9, 17.8], ['oveja', 3.3, 18.2], ['vaca', 8.3, 11.1], ['oveja', 2.4, 15.9]];

  J.Castillo = class {
    constructor(comb) {
      this.c = comb; this.est = comb.est; this.ui = comb.ui; const alt = (comb.est.arq.altoTejado || 1) > 1.4 ? 0.02 : 0; this.m = new J.Mundo(comb, decorado(comb), { ancho: comb.est.anchoC, tw: comb.est.twC, mira: [6.9, 6.9, 0], vy: 0.565 + alt, escPj: 0.8, suelo }); this.W = this.m.W; this.H = this.m.H; this.t = 0; const r = J.azar(9); this.raton = null;
      this.g = RUTAS.map((q) => ({ q, i: 0, x: J.mezcla(q.p[0][0], q.p[1][0], q.t || 0), y: J.mezcla(q.p[0][1], q.p[1][1], q.t || 0), z: q.z || 0, d: 0, an: 'andar', ta: r(), pausa: 0, i1: 1 })); this.b = BICHOS.map(([e, x, y]) => ({ e, x, y, x0: x, y0: y, mx: x, my: y, d: Math.floor(r() * 8), an: 'quieto', ta: r(), esp: r() * 4 })); this.r = r;
      if (comb.amb.cuervos) this.b.push({ e: 'cuervo', x: 5, y: 9.9, x0: 5, y0: 9.9, mx: 5, my: 9.9, d: 1, an: 'quieto', ta: 0, esp: 9 });
    }
    paso(dt) {
      this.t += dt; const r = this.r;
      for (const g of this.g) { if (g.pausa > 0) { g.pausa -= dt; g.an = 'quieto'; g.ta = (g.ta + dt * 0.6) % 1; continue; } const p = g.q.p, o = p[g.i1], dx = o[0] - g.x, dy = o[1] - g.y, d = Math.hypot(dx, dy); if (d < 0.06) { g.i1 = (g.i1 + 1) % p.length; if (r() < 0.45) g.pausa = 0.6 + r() * 1.6; continue; } g.x += dx / d * g.q.v * dt; g.y += dy / d * g.q.v * dt; g.d = Math.round(Math.atan2(dy, dx) / (PI / 4)) & 7; g.an = 'andar'; g.ta = (g.ta + dt * 1.15) % 1; }
      for (const b of this.b) { b.esp -= dt; if (b.esp <= 0) { b.esp = 1.5 + r() * 4; const R = b.e === 'oveja' ? 0.8 : 0.5; if (r() < 0.6) { b.mx = b.x0 + (r() - 0.5) * R * 2; b.my = b.y0 + (r() - 0.5) * R * 2; } } const dx = b.mx - b.x, dy = b.my - b.y, d = Math.hypot(dx, dy); if (d > 0.05) { b.x += dx / d * 0.4 * dt; b.y += dy / d * 0.4 * dt; b.d = Math.round(Math.atan2(dy, dx) / (PI / 4)) & 7; b.an = 'andar'; b.ta = (b.ta + dt * 2) % 1; } else { b.an = 'quieto'; b.ta = (b.ta + dt * 0.45) % 1; } }
    }
    mueve(X, Y) { this.raton = X === null ? null : [X | 0, Y | 0]; }
    clic(X, Y) { this.mueve(X, Y); }
    pinta() {
      const m = this.m, L = m.L, li = [], f = this.est.fps * 3, q = Math.floor(this.t * f) / f;
      for (const g of this.g) li.push({ sp: m.pj(g.q.e, g.an, g.ta, g.d), x: g.x, y: g.y, z: g.z, zs: g.z }); for (const o of FIJOS) li.push({ sp: m.pj(o.e, o.a, (this.t * o.v + (o.f || 0)) % 1, o.d), x: o.x, y: o.y, z: o.z || 0, zs: o.z || 0 }); for (const b of this.b) li.push({ sp: m.pj(b.e, b.an, b.ta, b.d), x: b.x, y: b.y, z: 0 });
      m.pinta(q, li, null); this.hud(L); m.fin(); return L;
    }
    hud(L) {
      const ui = this.ui, W = this.W, H = this.H, e = J.escalaUI(W), m = J.margen(ui, e), a = J.altoTxt(ui, e), mg = 4 * e, cu = !!this.est.cuantiza, ob = this.m.ob;
      /* objeto señalado: se perfila y aparece su ficha */
      let info = null, id = 0; if (this.raton) { const [X, Y] = this.raton; if (X >= 0 && Y >= 0 && X < W && Y < H) { id = ob[Y * W + X]; info = this.m.esc.m.info[id]; } }
      if (info) { const c = J.col(cu ? '#ffffff' : ui.marco === 'vineta' ? '#ffe020' : '#fff4c0'), inf = this.m.esc.m.info, es = (q) => ob[q] && inf[ob[q]] === info; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const q = j * W + i; if (es(q) && (!es(q - 1) || !es(q + 1) || !es(q - W) || !es(q + W))) L.pix[q] = c; } }
      J.recursos(L, ui, mg, mg, e, [['madera', '340'], ['piedra', '185'], ['comida', '412'], ['oro', '1250']]);
      const f = this.c.amb.nieve ? 'Invierno' : this.c.amb.otono ? 'Otoño' : 'Verano', t2 = W < 400 ? f + ' 14' : f + ' · Día 14', w2 = L.ancho(t2, J.fuente(ui)) * e + m * 2; J.panel(L, ui, W - mg - w2, mg, w2, m * 2 + 7 * e, e, { trama: 0 }); J.txt(L, ui, t2, W - mg - w2 + m, mg + m, ui.texto, { esc: e });
      /* menú de construcción */
      const ic = ['casa', 'muro', 'torre', 'puerta', 'zanahoria', 'molino', 'yunque'], n = W < 420 ? 6 : 7, cs = 18 * e, tot = n * (cs + 2 * e) - 2 * e + m * 2, bx = mg, by = H - cs - m * 2 - mg; J.panel(L, ui, bx, by, tot, cs + m * 2, e, { trama: 0 }); for (let i = 0; i < n; i++) { const cx = bx + m + i * (cs + 2 * e); J.casilla(L, ui, cx, by + m, cs, e, { sel: i === 4 }); L.icono(J.icono(ic[i], cs - 4 * e, this.c), cx + cs / 2, by + m + cs / 2); }
      /* ficha */
      const d = info || { n: 'Zanahorias', d: 'Crece rápido · +10 comida', v: 0.65 }, fu = J.fuente(ui), wm = W < 420 ? 104 * e : 146 * e, li = d.d ? L.lineas(d.d, (wm - m * 2) / e, fu) : [], hp = m * 2 + a + li.length * a + (d.v !== undefined ? 7 * e : -2 * e), px = W - mg - wm, py = H - mg - hp; J.panel(L, ui, px, py, wm, hp, e); J.txt(L, ui, d.n, px + m, py + m, ui.acento, { esc: e }); li.forEach((s, i) => J.txt(L, ui, s, px + m, py + m + a * (i + 1), ui.texto, { esc: e })); if (d.v !== undefined) J.barra(L, ui, px + m, py + m + a * (li.length + 1), wm - m * 2, 5 * e, d.v, cu ? '#f0f0f0' : ui.ok, e);
    }
  };
  J.suelosCastillo = suelo;
})(globalThis.Juego);
