/* VISTA 1 · COMBATE: el héroe defiende la puerta de una oleada.
   Se juega solo, pero también se puede manejar (WASD o flechas + espacio, o clic). */
(function (J) {
  'use strict';
  const { M, C, h2, lim, tx } = J, PI = Math.PI;
  const YM = -5.4, XP = 1;                              // muralla en y = YM, puerta en x = XP

  function decorado(c) {
    const est = c.est, arq = est.arq, e = new J.Escena(arq, est.S), r = J.azar(11), osc = arq.arbol === 'muerto', H = 1.55;
    C.muro(e, -13, YM, XP - 1.9, YM, H, 1); C.muro(e, XP + 1.9, YM, 6.2, YM, H, 1); C.muro(e, 7.3, YM, 12, YM, H, 1); C.puerta(e, XP, YM, H, 'y', { abierta: 0.75 }); C.torre(e, 6.8, YM, 0.68, 2.35); C.torre(e, -5.4, YM, 0.68, 2.35);
    C.homenaje(e, 0.6, -10.6, 2.6, 2.5); C.casa(e, -3.6, -9, 1.7, 1.2, 1, { cara: 'y' }); C.casa(e, 3.4, -9.4, 1.6, 1.2, 1, { cara: 'y' }); C.casa(e, 5.6, -8.4, 1.2, 1.5, 0.95, { cara: 'x' }); C.arbol(e, 3, -7.4, 0.95, null, 3); C.arbol(e, -4.4, -7.2, 1, null, 4);
    /* defensa junto a la puerta */
    C.estacas(e, -1.6, -3.2, 1.9, 6); C.estacas(e, 3.7, -3.1, 1.25, 6); C.barril(e, 2.75, -4.55); C.barril(e, 3.1, -4.4, 0.85); C.cajon(e, -0.95, -4.5, 0.2); C.cajon(e, -1.35, -4.6, 0.17); C.saco(e, 3.5, -4.6); C.antorcha(e, -0.55, -2.7); C.antorcha(e, 2.6, -2.6);
    /* campamento enemigo */
    C.tienda(e, -6.3, 3.5, 1); C.tienda(e, -7.4, 6, 0.95, 'enemigo2'); C.hoguera(e, -5, 5.1); C.pendon(e, -4.9, 3.2, 2); C.pendon(e, -2.5, 8.5, 2.1); C.catapulta(e, -3.7, 7.5); C.cajon(e, -5.6, 6.6, 0.2); C.barril(e, -6.1, 6.4);
    /* restos de batalla y naturaleza */
    C.carro(e, 4.6, -0.7, true); C.roca(e, -4.3, -1.1, 1.15); C.roca(e, 5.6, 2.2, 0.9); C.roca(e, 1.4, 7.6, 1.1); C.tocon(e, -3.2, 1); C.tocon(e, 4.3, 4.7); C.huesos(e, 2.6, 3.6); C.huesos(e, -2.6, 3.7); C.huesos(e, -0.6, 6.7);
    if (osc) { C.tumba(e, -5.8, -1.7); C.tumba(e, -6.5, -1.3); C.tumba(e, -5.2, -2.3); C.tumba(e, 5.9, 0.5); }
    for (const [x, y, s] of [[-7.2, -3.4, 1.25], [-8.6, -1.6, 1.15], [-9.4, 0.6, 1.2], [-6.3, -3.9, 0.95], [-8.2, 1.3, 1], [6.9, 0.4, 1.15], [8.1, -0.9, 1.2], [8, 1.6, 1], [8.9, -2.6, 1.1], [6.6, 4.8, 1], [4, 8, 0.95], [-9.8, 3.8, 1.1], [7.9, 3, 1.15]]) C.arbol(e, x, y, s, null, Math.round(x * 3 + 40));
    for (const [x, y] of [[-3.8, -2.2], [5, 3.5], [-1.2, 8.2], [6.1, -1.9], [3.1, 5.8], [-7.2, 0.4], [5.6, -3.6], [-5.2, 0.9]]) C.arbusto(e, x, y, 1, r() < 0.5 ? 'flor' : null);
    C.valla(e, 3.6, 1.7, 5.6, 1.1);
    /* hierba, flores y piedras sueltas */
    const n = est.detalle ? 260 : 26; for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 24, y = (r() - 0.5) * 22 + 1; if (y < YM + 0.5 || camino(x, y) < 1.15 || charca(x, y) < 1.3) continue; const k = r(), fl = est.flores ? 0.24 * est.flores : 0.1; e.sellos.push(k < fl && !osc ? { x, y, t: 'flor', m: r() < 0.5 ? M.flor : M.flor2 } : k < fl + 0.1 ? { x, y, t: 'china', m: M.roca, k: 0.8 + r() * 0.6 } : { x, y, t: 'brizna', m: r() < 0.5 ? M.cesped2 : M.cesped, s: 0.8 + r() * 0.7 }); }
    for (let i = 0; i < 22; i++) { const y = r() * 11 - 4; e.sellos.push({ x: XP + (r() - 0.5) * 1.6 + curva(y), y, t: 'china', m: M.roca, k: 0.7 }); }
    if (!est.simple) for (const [x, y, k] of [[-1.6, 2.4, 0.3], [2.1, 1.5, 0.22], [0.2, 4.8, 0.28], [-3, 4.6, 0.18], [3, -1.6, 0.16]]) e.sellos.push({ x, y, t: 'mancha', m: M.sangre, k });
    if (c.amb.otono) for (let i = 0; i < 160; i++) e.sellos.push({ x: (r() - 0.5) * 24, y: (r() - 0.5) * 22 + 1, t: 'china', m: r() < 0.5 ? M.hoja : M.hoja2, k: 0.6 });
    return e;
  }
  const curva = (y) => Math.sin(y * 0.33 + 1.5) * 1.1 - Math.max(0, y - 1) * 0.28;
  const camino = (x, y) => Math.abs(x - XP - curva(y) + curva(YM)) / (0.95 + Math.max(0, y) * 0.05);
  const charca = (x, y) => Math.hypot((x - 6) / 1.5, (y - 6.4) / 1.15);
  function suelo(x, y, c) { const S = J.suelos; S.hierba(x, y, c); if (y < YM - 0.2) { S.camino(x, y, c, 0.2, ''); return; } if (S.agua(x, y, c, charca(x, y))) return; if (Math.abs(x - XP) < 1.5 && y < YM + 1.6 && S.camino(x, y, c, Math.max(Math.abs(x - XP) / 1.4, (y - YM) / 1.5), 'adoquin')) return; S.camino(x, y, c, camino(x, y)); }

  const TIPOS = { goblin: { hp: 45, v: 1.55, d: 5, al: 0.85, r: 0.36 }, saqueador: { hp: 80, v: 1.05, d: 8, al: 1.0, r: 0.42 }, esqueleto: { hp: 65, v: 0.9, d: 7, al: 1.0, r: 0.4 }, orco: { hp: 150, v: 0.75, d: 14, al: 1.15, r: 0.56 }, ogro: { hp: 340, v: 0.5, d: 24, al: 1.5, r: 0.85 }, heroe: { hp: 400, v: 2.6, d: 36, al: 1.2, r: 0.42 }, guardia: { hp: 190, v: 1.2, d: 11, al: 1.25, r: 0.42 } };
  const DUR = { atacar: { heroe: 0.5, ogro: 1.3, orco: 1.0, goblin: 0.6 }, golpe: 0.22, morir: 0.7 };

  J.Combate = class {
    constructor(comb) {
      this.c = comb; this.est = comb.est; this.ui = comb.ui; this.m = new J.Mundo(comb, decorado(comb), { ancho: comb.est.ancho, mira: [-0.5, 0.6, 0], vy: 0.52, suelo }); this.W = this.m.W; this.H = this.m.H; this.r = J.azar(5); this.t = 0; this.ent = []; this.part = []; this.num = []; this.fle = []; this.oleada = 3; this.bajas = 7; this.total = 18; this.combo = 0; this.tCombo = 0; this.manual = 0; this.teclas = {}; this.meta = null; this.sac = 0; this.lanz = 0; this.oro = 340; this.aviso = 0;
      this.h = this.pon('heroe', -0.1, 1.1, 0); this.pon('guardia', 1.9, -0.4, 0); this.pon('guardia', -2.1, -1.5, 0);
      [['orco', -2.6, 3.3], ['goblin', 1.5, 2.3], ['esqueleto', -2.4, 0.2], ['saqueador', 0.2, 3.9], ['goblin', 3.6, 0.6], ['goblin', -4.2, 1.2], ['esqueleto', 3.4, 4.2], ['ogro', -1.2, 6.2], ['saqueador', -5, 2.6], ['goblin', 2.4, 6.6], ['esqueleto', -5.6, -0.2]].forEach(([t, x, y]) => this.pon(t, x, y, 1));
      this.arq = [[-3.4, YM], [4.4, YM], [-8, YM], [6.8, YM]].map(([x, y], i) => ({ x, y, z: i === 3 ? 0 : 1.57, t: i * 0.7 })).slice(0, 3);
    }
    pon(tipo, x, y, malo) { const T = TIPOS[tipo], e = { tipo, x, y, malo, hp: T.hp, max: T.hp, T, dir: malo ? 6 : 2, an: 'quieto', ta: this.r(), esp: this.r() * 0.6, flash: 0, vx: 0, vy: 0, vida: 1 }; this.ent.push(e); return e; }
    /* entrada del usuario */
    tecla(k, si) { this.teclas[k] = si; if (si) this.manual = 5; }
    clic(X, Y) { const p = this.m.aMundo(X, Y); this.manual = 5; let b = null, d = 0.9; for (const e of this.ent) if (e.malo && e.hp > 0) { const q = Math.hypot(e.x - p[0], e.y - p[1]); if (q < d) { d = q; b = e; } } this.meta = b ? { e: b } : { x: p[0], y: p[1] }; }
    anima(e, an) { if (e.an !== an) { e.an = an; e.ta = 0; e.pego = false; } }
    mira(e, dx, dy) { if (dx || dy) e.dir = Math.round(Math.atan2(dy, dx) / (PI / 4)) & 7; }
    polvo(x, y, z, n, col, v, g) { for (let i = 0; i < n; i++) { const a = this.r() * 2 * PI, s = v * (0.4 + this.r() * 0.8); this.part.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: s * (0.6 + this.r()), col, t: 0.35 + this.r() * 0.35, g: g === undefined ? 7 : g }); } }
    dano(e, d, de, crit) {
      if (e.hp <= 0) return; e.hp -= d; e.flash = e === this.h ? 0 : 0.08; const col = this.c.amb.col, dx = e.x - de.x, dy = e.y - de.y, l = Math.hypot(dx, dy) || 1, k = (de === this.h ? 3.4 : 1.2) / (e.T.r * 3); e.vx += dx / l * k; e.vy += dy / l * k; this.polvo(e.x, e.y, 0.7, de === this.h ? 9 : 4, e.tipo === 'esqueleto' ? col.hueso : this.est.simple ? col.blanco : col.sangre, 1.7);
      if (de === this.h || e === this.h) this.num.push({ x: e.x + (this.r() - 0.5) * 0.4, y: e.y - (this.r() - 0.5) * 0.4, z: 1.5 * (e.T.al > 1.4 ? 1.5 : 1), s: String(Math.round(d)), t: 0, crit, malo: !e.malo }); if (this.est.onoma && de === this.h && this.r() < 0.55) this.num.push({ x: e.x, y: e.y, z: 2, s: ['¡ZAS!', '¡PAM!', '¡CRAC!', '¡TOMA!'][Math.floor(this.r() * 4)], t: 0, ono: 1 });
      if (de === this.h) { this.combo++; this.tCombo = 2; this.sac = crit ? 0.16 : 0.07; }
      if (e.hp <= 0) { if (e === this.h) { e.hp = e.max * 0.35; return; } this.anima(e, 'morir'); if (e.malo) { this.bajas++; this.oro += 5; this.polvo(e.x, e.y, 0.5, 4, col.oro, 1.4); if (this.bajas >= this.total) { this.oleada++; this.bajas = 0; this.total += 4; this.aviso = 2.6; } } } else if (e !== this.h && e.an !== 'atacar') this.anima(e, 'golpe');
    }
    paso(dt) {
      this.t += dt; const r = this.r, H = this.h; if (this.manual > 0) this.manual -= dt; if (this.tCombo > 0) { this.tCombo -= dt; if (this.tCombo <= 0) this.combo = 0; } if (this.sac > 0) this.sac -= dt; if (this.aviso > 0) this.aviso -= dt; H.hp = Math.min(H.max, H.hp + dt * 9);
      const malos = this.ent.filter((e) => e.malo && e.hp > 0), buenos = this.ent.filter((e) => !e.malo && e.hp > 0); this.lanz -= dt;
      if (malos.length < 10 && this.lanz <= 0) { this.lanz = 0.7; const k = r(), t = k < 0.36 ? 'goblin' : k < 0.6 ? 'esqueleto' : k < 0.8 ? 'saqueador' : k < 0.96 ? 'orco' : 'ogro', s = [[-7, 7.6], [-3, 9.6], [2, 10.4], [-9.5, 0], [7.4, 7.4], [9, 4.4]][Math.floor(r() * 6)]; this.pon(t, s[0] + r(), s[1] + r(), 1); }
      if (buenos.length < 3 && r() < dt * 0.5) this.pon('guardia', XP + (r() - 0.5) * 0.6, YM + 0.8, 0);
      malos.slice().sort((a, b) => Math.hypot(a.x - H.x, a.y - H.y) - Math.hypot(b.x - H.x, b.y - H.y)).forEach((e, i) => { e.puesto = i; });
      for (const e of this.ent) {
        const T = e.T; e.flash -= dt; e.esp -= dt; e.x += e.vx * dt; e.y += e.vy * dt; const fr = Math.exp(-7 * dt); e.vx *= fr; e.vy *= fr;
        if (e.an === 'morir') { e.ta += dt / DUR.morir; if (e.ta > 1) { e.vida -= dt * 0.8; e.ta = 1; } continue; }
        if (e.an === 'golpe') { e.ta += dt / DUR.golpe; if (e.ta >= 1) this.anima(e, 'quieto'); continue; }
        if (e.an === 'atacar') { e.ta += dt / (DUR.atacar[e.tipo] || 0.8); if (!e.pego && e.ta > 0.5) { e.pego = true; this.pega(e, malos, buenos); } if (e.ta >= 1) { this.anima(e, 'quieto'); e.esp = e === H ? 0.05 : 0.5 + r() * 0.8; } continue; }
        /* decidir */
        let mx = 0, my = 0, ob = null;
        if (e === H && this.manual > 0) {
          const k = this.teclas, sx = (k.der ? 1 : 0) - (k.izq ? 1 : 0), sy = (k.aba ? 1 : 0) - (k.arr ? 1 : 0); if (sx || sy) { mx = sx + sy; my = sy - sx; this.meta = null; } else if (this.meta) { const m = this.meta, tx2 = m.e ? m.e.x : m.x, ty = m.e ? m.e.y : m.y, d = Math.hypot(tx2 - e.x, ty - e.y); if (m.e && m.e.hp <= 0) this.meta = null; else if (m.e && d < T.al) { this.mira(e, tx2 - e.x, ty - e.y); this.anima(e, 'atacar'); this.meta = null; continue; } else if (d > 0.12) { mx = tx2 - e.x; my = ty - e.y; } else this.meta = null; }
          if (k.golpe) { let b = null, bd = 1.8; for (const o of malos) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; b = o; } } if (b) this.mira(e, b.x - e.x, b.y - e.y); this.anima(e, 'atacar'); continue; }
        } else {
          let bd = 1e9; for (const o of e.malo ? buenos : malos) { let d = Math.hypot(o.x - e.x, o.y - e.y); if (e.malo && o === H) d *= 0.75; if (!e.malo) d += Math.hypot(o.x - 0, o.y - 1.6) * (e === H ? 0.75 : 1.1) + (e === H ? 0 : Math.max(0, 2.6 - Math.hypot(o.x - H.x, o.y - H.y)) * 2); if (d < bd) { bd = d; ob = o; } }
          if (ob) { const dx = ob.x - e.x, dy = ob.y - e.y, d = Math.hypot(dx, dy); if (d < T.al + ob.T.r * 0.6) { this.mira(e, dx, dy); if (e.esp <= 0) { this.anima(e, 'atacar'); continue; } } else if (e.malo && ob === H && e.puesto > 2 && d < 2.9 + (e.puesto % 3) * 0.6) { this.mira(e, dx, dy); if (d < 2.4) { mx = -dx; my = -dy; } } else if (e.malo || e === H || Math.hypot(ob.x, ob.y - 0.5) < 4.6) { mx = dx; my = dy; } }
        }
        const l = Math.hypot(mx, my); if (l > 0.01) { e.x += mx / l * T.v * dt; e.y += my / l * T.v * dt; this.mira(e, mx, my); if (e.an !== 'andar') this.anima(e, 'andar'); e.ta = (e.ta + dt * (0.9 + T.v * 0.35)) % 1; if (e === H && r() < dt * 7 && !this.est.simple) this.polvo(e.x, e.y, 0.05, 1, this.c.amb.col.camino, 0.5, 1.5); } else { if (e.an !== 'quieto') this.anima(e, 'quieto'); e.ta = (e.ta + dt * 0.8) % 1; }
        /* no atravesarse ni salirse */
        for (const o of this.ent) { if (o === e || o.hp <= 0) continue; const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), mn = T.r + o.T.r; if (d < mn && d > 0.001) { const k = (mn - d) / d * (e === H ? 0.15 : 0.5); e.x += dx * k; e.y += dy * k; } }
        if (!e.malo) { e.x = lim(e.x, -5.2, 5); e.y = lim(e.y, YM + 0.9, 7); } else if (e.y < YM + 0.9) e.y = YM + 0.9;
      }
      this.ent = this.ent.filter((e) => e.vida > 0);
      for (const a of this.arq) { a.t += dt; if (a.t > 2.6) a.t = 0; if (!a.ya && a.t > 0.75 && malos.length) { a.ya = true; const o = malos[Math.floor(r() * malos.length)]; this.fle.push({ x0: a.x, y0: a.y + 0.3, z0: a.z + 1.1, o, x1: o.x, y1: o.y, t: 0 }); a.obj = o; } if (a.t < 0.3) a.ya = false; }
      for (const f of this.fle) { f.t += dt * 1.9; if (f.t >= 1 && !f.f) { f.f = 1; if (Math.hypot(f.o.x - f.x1, f.o.y - f.y1) < 0.7) this.dano(f.o, 12, { x: f.x0, y: f.y0 }); } } this.fle = this.fle.filter((f) => f.t < 1);
      for (const p of this.part) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= p.g * dt; if (p.z <= 0) { p.vx *= 0.6; p.vy *= 0.6; } } this.part = this.part.filter((p) => p.t > 0); for (const n of this.num) n.t += dt; this.num = this.num.filter((n) => n.t < 0.9);
    }
    pega(e, malos, buenos) {
      const an = e.dir * PI / 4; if (e === this.h) { this.golpes = (this.golpes || 0) + 1; const cr = this.golpes % 4 === 0; for (const o of malos) { const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy); if (d > 1.65 + o.T.r) continue; let q = Math.abs(Math.atan2(dy, dx) - an); if (q > PI) q = 2 * PI - q; if (q < 1.45) this.dano(o, e.T.d * (0.85 + this.r() * 0.35) * (cr ? 2 : 1), e, cr); } return; }
      let b = null, bd = e.T.al + 0.8; for (const o of e.malo ? buenos : malos) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; b = o; } } if (b) this.dano(b, e.T.d * (0.8 + this.r() * 0.4), e);
    }
    pinta() {
      const m = this.m, L = m.L, col = this.c.amb.col, est = this.est, S = m.S, li = [], q = (t) => Math.floor(t * est.fps * 3) / (est.fps * 3);
      for (const e of this.ent) li.push({ sp: m.pj(e.tipo, e.an, lim(e.ta, 0, 0.999), e.dir), x: e.x, y: e.y, z: 0, flash: e.flash > 0 ? 0xffffffff : 0, alfa: e.vida < 1 ? e.vida : undefined });
      for (const a of this.arq) { const o = a.obj, d = o ? Math.round(Math.atan2(o.y - a.y, o.x - a.x) / (PI / 4)) & 7 : 2; li.push({ sp: m.pj('arquero', a.t < 1.1 ? 'atacar' : 'quieto', a.t < 1.1 ? a.t / 1.1 * 0.99 : a.t % 1, d), x: a.x, y: a.y, z: a.z, zs: a.z }); }
      const caja = [L.cx, L.cy]; if (this.sac > 0) { /* temblor de cámara: se aplica al final */ }
      m.pinta(q(this.t), li, () => {
        for (let a = 0; a < 6.283; a += 0.7 / S) { const x = this.h.x + Math.cos(a) * 0.52, y = this.h.y + Math.sin(a) * 0.52, i = Math.round(L._x(x, y)), j = Math.round(L._y(x, y, 0)), k = j * L.W + i; if (i >= 0 && j >= 0 && i < L.W && j < L.H && Math.abs(L.z[k] - x * J.F[0] - y * J.F[1]) < 0.06) L.pix[k] = J.mz(L.pix[k], est.cuantiza ? 0xffffffff : col.oro, 0.75); }
        const h = this.h; if (h.an === 'atacar' && h.ta > 0.36 && h.ta < 0.85) this.estela(h);
        for (const f of this.fle) for (let i = 0; i < 6; i++) { const t = Math.max(0, f.t - i * 0.012), z = J.mezcla(f.z0, 0.6, t) + Math.sin(t * PI) * 0.7; L.punto(J.mezcla(f.x0, f.x1, t), J.mezcla(f.y0, f.y1, t), z, i ? col.madera2 : col.metal, Math.max(1, Math.round(S / 34))); }
        const g = Math.max(1, Math.round(S / 17)); for (const p of this.part) L.punto(p.x, p.y, p.z, p.col, p.t > 0.25 ? g : Math.max(1, g - 1));
      });
      this.barras(L); this.hud(L); m.fin(); L.cx = caja[0]; L.cy = caja[1]; L.tiembla = this.sac > 0 ? [Math.round((h2(Math.floor(this.t * 40), 1) - 0.5) * 5), Math.round((h2(Math.floor(this.t * 40), 2) - 0.5) * 4)] : null; return L;
    }
    estela(h) {                                         // arco del tajo
      const L = this.m.L, S = this.m.S, k = lim((h.ta - 0.36) / 0.26, 0, 1), fin = lim((h.ta - 0.6) / 0.25, 0, 1), an = h.dir * PI / 4, a0 = an - 1.75 + fin * 2.2, a1 = an - 1.75 + k * 3.5, R = 1.42, cu = this.est.cuantiza, ui = this.ui, cc = this.est.contorno === 'negro' && !cu, c1 = 0xffffffff, c2 = cu ? 0xffd8d8d8 : J.mz(0xffffffff, this.c.amb.col.heroe, 0.35), c3 = cu ? 0xff909090 : J.mz(0xffffffff, this.c.amb.col.heroe, 0.7), gr = this.est.simple ? 0.2 : 0.42;
      for (let a = a0; a < a1; a += 0.55 / (S * R)) { const t = (a - a0) / (a1 - a0 + 1e-6), w = gr * Math.pow(t, 0.7); for (let q = 0; q < w; q += 0.5 / S) { const rr = R - q, x = h.x + Math.cos(a) * rr, y = h.y + Math.sin(a) * rr, i = Math.round(L._x(x, y)), j = Math.round(L._y(x, y, 0.62 + 0.25 * Math.cos(a - an))), f = q / w; if (i < 0 || j < 0 || i >= L.W || j >= L.H) continue; if (!this.est.simple && this.est.luz !== 'hd' && f > 0.55 && J.trama('', i, j) < (f - 0.55) * 2) continue; const z = j * L.W + i; if (L.z[z] < x * J.F[0] + y * J.F[1] - 0.9) continue; const cl = f < 0.25 ? c1 : f < 0.6 ? c2 : c3; L.pix[z] = this.est.luz === 'hd' ? J.mz(L.pix[z], cl, (1 - f) * 0.95) : cl; } if (cc && t > 0.05) { const x = h.x + Math.cos(a) * (R + 1 / S), y = h.y + Math.sin(a) * (R + 1 / S); L.px(L._x(x, y), L._y(x, y, 0.62 + 0.25 * Math.cos(a - an)), J.col(this.est.colorContorno)); } }
    }
    barras(L) {
      const S = this.m.S, ui = this.ui, w = Math.round(S * 0.8), h = Math.max(2, Math.round(S / 11)); for (const e of this.ent) { if (e.hp <= 0 || e.hp >= e.max || e === this.h) continue; const al = J.ESP[e.tipo].alto * this.est.prop.alto + 0.25, x = Math.round(L._x(e.x, e.y) - w / 2), y = Math.round(L._y(e.x, e.y, al)); L.rect(x - 1, y - 1, w + 2, h + 2, 0xff141014); L.rect(x, y, Math.max(1, Math.round(w * e.hp / e.max)), h, J.col(this.est.cuantiza ? '#f0f0f0' : e.malo ? '#e0483c' : '#64c850')); }
      const e = Math.max(1, Math.round(S / 27)); for (const n of this.num) { const x = L._x(n.x, n.y), y = L._y(n.x, n.y, n.z) - n.t * S * 0.9; if (n.ono) { const k = e + (S > 26 ? 1 : 0); J.txt(L, ui, n.s, x, y - S * 0.6, '#ffe020', { esc: k, centro: 1, f: 'negrita', borde: J.col('#120c14'), gb: 2 }); } else J.txt(L, ui, n.s, x, y, n.malo ? (this.est.cuantiza ? '#a0a0a0' : '#ff7060') : n.crit ? (this.est.cuantiza ? '#ffffff' : '#ffd83c') : '#ffffff', { esc: n.crit ? e + 1 : e, centro: 1, borde: 0xff141014 }); }
    }
    hud(L) {
      const ui = this.ui, W = this.W, H = this.H, e = J.escalaUI(W), m = J.margen(ui, e), a = J.altoTxt(ui, e), h = this.h, mg = 4 * e, cu = !!this.est.cuantiza;
      /* retrato y vida */
      const rt = 26 * e, pw = rt + m * 2 + 74 * e, ph = rt + m * 2; J.panel(L, ui, mg, mg, pw, ph, e); J.casilla(L, ui, mg + m, mg + m, rt, e);
      if (!this.ret) { const p = Object.assign({}, this.est.prop), Sr = rt * 0.62 / (Math.min(p.cab, 0.24) * 1.12 * p.alto) / 2.15; const mod = J.figura('heroe', 'quieto', 0, PI / 4 + 0.12, Object.assign(p, { mira: 0.5 }), Sr); this.ret = J.sprite(mod, Sr, Object.assign({}, this.est, { grosor: 1 }), this.c.amb, false); const zc = 1.12 * p.alto * (1 - Math.min(p.cab, 0.24)); this.retY = Math.round(Sr * zc * J.CE); }
      const cl = new J.Lienzo(rt - 4 * e, rt - 4 * e); cl.pix.fill(0); cl.icono(this.ret, cl.W / 2, cl.H * 0.54 + this.retY); for (let j = 0; j < cl.H; j++) for (let i = 0; i < cl.W; i++) { const c = cl.pix[j * cl.W + i]; if (c) L.px(mg + m + 2 * e + i, mg + m + 2 * e + j, c); }
      const x = mg + m + rt + 4 * e, bw = 68 * e; J.txt(L, ui, 'Sir Álvar', x, mg + m, ui.texto, { esc: e }); J.barra(L, ui, x, mg + m + a + 1 * e, bw, 6 * e, h.hp / h.max, cu ? '#f0f0f0' : ui.mal, e); J.barra(L, ui, x, mg + m + a + 9 * e, bw * 0.8, 5 * e, h.an === 'atacar' ? 0.55 : 0.85, cu ? '#c0c0c0' : ui.ok, e);
      /* oleada */
      const s = 'Oleada ' + this.oleada, s2 = this.bajas + '/' + this.total, bw2 = Math.max(L.ancho(s, J.fuente(ui)) * e, 62 * e) + m * 2, xo = Math.round(W / 2 - bw2 / 2 + (W < 400 ? 14 * e : 0)); J.panel(L, ui, xo, mg, bw2, m * 2 + a + 6 * e, e, { trama: 0 }); J.txt(L, ui, s, xo + bw2 / 2, mg + m, ui.acento, { esc: e, centro: 1 }); J.barra(L, ui, xo + m, mg + m + a, bw2 - m * 2, 5 * e, this.bajas / this.total, cu ? '#f0f0f0' : ui.acento, e); void s2;
      /* recursos */
      J.recursos(L, ui, W - mg, mg, e, [['oro', String(this.oro)], ['gente', '24']], { derecha: 1 });
      /* barra de acciones */
      const n = 5, cs = 18 * e, tot = n * (cs + 2 * e) - 2 * e + m * 2, bx = Math.round(W / 2 - tot / 2), by = H - cs - m * 2 - mg; J.panel(L, ui, bx, by, tot, cs + m * 2, e, { trama: 0 }); const ic = ['espada', 'arqueros', 'pocion', 'escudo', 'antorcha'];
      for (let i = 0; i < n; i++) { const cx = bx + m + i * (cs + 2 * e); J.casilla(L, ui, cx, by + m, cs, e, { sel: i === 0 }); L.icono(J.icono(ic[i], cs - 4 * e, this.c), cx + cs / 2, by + m + cs / 2); }
      if (this.combo > 1) { const y = mg + m * 2 + a + 12 * e; J.txt(L, ui, 'Combo ×' + this.combo, W / 2 + (W < 400 ? 14 * e : 0), y, cu ? '#ffffff' : '#ffd83c', { esc: e, centro: 1, f: J.fuente(ui) === 'mini' ? 'mini' : 'negrita', borde: 0xff141014 }); }
      if (this.aviso > 0) { const k = e * 2; J.txt(L, ui, '¡Oleada ' + this.oleada + '!', W / 2, H * 0.34, cu ? '#ffffff' : '#ffd83c', { esc: k, centro: 1, f: 'negrita', borde: 0xff141014, gb: k }); }
    }
  };
})(globalThis.Juego);
