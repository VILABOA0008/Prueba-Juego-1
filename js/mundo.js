/* MUNDO: hornea el decorado una vez y, en cada fotograma, añade lo que se mueve:
   personajes, sombras, fuego, humo, banderas, clima, niebla y rayos de sol. */
(function (J) {
  'use strict';
  const { h2, lim, u32, A, CE, F, mz } = J, PI2 = Math.PI * 2;
  const NT = 128, RUI = new Float32Array(NT * NT);     // ruido repetible para la niebla
  (function () { const r = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, s = (v) => v * v * (3 - 2 * v), q = (a, b) => h2(((a % p) + p) % p, ((b % p) + p) % p + 77); return J.mezcla(J.mezcla(q(xi, yi), q(xi + 1, yi), s(fx)), J.mezcla(q(xi, yi + 1), q(xi + 1, yi + 1), s(fx)), s(fy)); }; for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) RUI[j * NT + i] = r(i / 32, j / 16, 4) * 0.55 + r(i / 16, j / 8, 8) * 0.3 + r(i / 8, j / 4, 16) * 0.15; })();

  J.Mundo = class {
    /* o = { ancho (casillas), mira:[x,y,z], vy (altura del punto de mira en pantalla 0..1), suelo, W?, H?, tw? } */
    constructor(comb, esc, o) {
      this.c = comb; this.est = comb.est; this.amb = comb.amb; this.ui = comb.ui; const tw = o.tw || this.est.tw; this.S = tw * A; this.prop = o.escPj ? Object.assign({}, this.est.prop, { alto: this.est.prop.alto * o.escPj }) : this.est.prop; this.W = o.W || Math.round(tw * o.ancho / 2) * 2; this.H = o.H || Math.round(this.W * 9 / 32) * 2;
      const m = o.mira, S = this.S, cx = this.W / 2 - S * (m[0] - m[1]) * A, cy = Math.round(this.H * (o.vy || 0.5) - S * ((m[0] + m[1]) * 0.5 * A - m[2] * CE)); this.esc = esc;
      this.L = new J.Lienzo(this.W, this.H); Object.assign(this.L, { S, cx: Math.round(cx), cy });
      this.g = J.pintar({ prims: esc.m.p, W: this.W, H: this.H, cam: J.camIso(S, this.L.cx, cy), est: this.est, amb: this.amb, suelo: o.suelo, sellos: esc.sellos, luces: esc.luces });
      const vivo = this.amb.antorchas && esc.luces.length; this.fondos = (vivo ? [0.88, 1, 1.1] : [1]).map((k) => J.colorear(this.g, k)); this.z = this.g.T; this.ob = this.g.Ob; this.cache = new Map();
      ['NX', 'NY', 'NZ', 'D', 'I', 'Mt', 'Em', 'Bo', 'Bm', 'P', 'Ls'].forEach((k) => { this.g[k] = null; });
      this.vin = null; const v = this.amb.id === 'tinieblas' ? 0.5 : this.est.luz === 'hd' ? 0.34 : 0; if (v && !this.est.cuantiza) { this.vin = new Float32Array(this.W * this.H); for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const x = (i / this.W - 0.5) * 2, y = (j / this.H - 0.5) * 2, d = x * x * 0.7 + y * y * 0.7; let k = 1 - v * lim(d - 0.25, 0, 1); if (this.est.luz !== 'hd') k = Math.round(k * 10 + J.trama('', i, j) - 0.5) / 10; this.vin[j * this.W + i] = k; } }
    }
    nCuadros(anim) { const n = this.est.cuadros; return { quieto: 4, andar: n, atacar: n + 1, golpe: 2, morir: n > 5 ? 6 : 4, trabajar: n > 5 ? 8 : 4 }[anim] || 4; }
    pj(esp, anim, t, dir) {                             // sprite de personaje, con caché
      const n = this.nCuadros(anim), q = Math.min(n - 1, Math.floor(t * n)), k = esp + anim + q + '_' + dir; let s = this.cache.get(k); if (s) return s;
      const f = anim === 'morir' || anim === 'atacar' ? (n > 1 ? q / (n - 1) : 0) : q / n; const mod = J.ESP[esp] ? J.figura(esp, anim, f, dir * Math.PI / 4, this.prop, this.S) : J.animal(esp, anim, f, dir * Math.PI / 4, this.S);
      s = J.sprite(mod, this.S, this.est, this.amb); this.cache.set(k, s); return s;
    }
    cosa(clave, fn) { let s = this.cache.get(clave); if (!s) { s = J.sprite(fn(), this.S, this.est, this.amb); this.cache.set(clave, s); } return s; }
    luzEn(x, y, z) {
      const a = this.amb, b = a.tintePj; if (!a.antorchas) return { luz: b }; const hd = this.est.luz === 'hd', ls = []; let c = 0;
      for (const l of this.esc.luces) { const dx = l.x - x, dy = l.y - y, dz = l.z - z - 0.4, d = Math.hypot(dx, dy, dz); if (d > l.r) continue; const k = l.i * Math.pow(1 - d / l.r, 2) * (1 + 0.1 * Math.sin(this.t * 9 + l.x * 5)); c += k * 0.8; if (hd) ls.push({ k, d: [dx / d, dy / d, dz / d], c: a.luzColor.map((v) => v * k * 0.95) }); }
      if (hd) { ls.sort((p, q) => q.k - p.k); ls.length = Math.min(3, ls.length); const f = 1 - Math.min(0.5, c * 0.4); return { luz: b.map((v) => v * f), luces: ls }; }
      c = Math.min(1, Math.round(c * 5) / 5); return { luz: b.map((v, i) => v * (1 - c) + a.luzColor[i] * c * 1.05) };
    }
    /* lista: [{sp,x,y,z,flash,alfa,sinSombra}] */
    pinta(t, lista, extra) {
      const L = this.L, a = this.amb, e = this.est, S = this.S, hd = e.luz === 'hd'; this.t = t; const nf = this.fondos.length;
      L.fondo(this.fondos[nf > 1 ? Math.floor(h2(Math.floor(t * 9), 3) * nf) : 0], this.z);
      if (!e.simple || this.g.agua.length) { const f = Math.floor(t * 3), c = e.cuantiza ? 0xffffffff : u32(225, 245, 255); for (let i = 0; i < this.g.agua.length; i++) { const q = this.g.agua[i], x = q % this.W, y = (q / this.W) | 0; if (h2((x >> 2) + f, y * 3 + (f >> 1)) > 0.965 && L.z[q] < 1e8) L.pix[q] = mz(L.pix[q], c, a.noche ? 0.2 : 0.42); } }
      for (const b of this.esc.banderas) { const n = Math.floor(t * 6 + b.x) & 3, s = b.s || 1; lista.push({ sp: this.cosa('ban' + n + s, () => J.bandera(n / 4, s, S)), x: b.x, y: b.y, z: b.z, sinSombra: 1 }); }
      if (this.esc.aspas) { const b = this.esc.aspas, n = Math.floor(t * 5) % 8; lista.push({ sp: this.cosa('asp' + n, () => J.aspas(n / 8)), x: b.x, y: b.y, z: b.z, sinSombra: 1 }); }
      const ks = a.kSombra; for (const o of lista) if (!o.sinSombra) L.sombra(o.sp, o.x, o.y, o.zs || 0, ks * (o.alfa === undefined ? 1 : o.alfa), 0);
      for (const o of lista) { const lu = this.luzEn(o.x, o.y, o.z || 0); lu.flash = o.flash; lu.alfa = o.alfa; L.sprite(o.sp, o.x, o.y, o.z || 0, lu); }
      if (extra) extra(L);
      for (const h of this.esc.humos) this.humo(h, t); for (const f of this.esc.llamas) this.llama(f, t);
      this.clima(t);
    }
    llama(f, t) {
      const L = this.L, c = this.amb.col, S = this.S, fr = Math.floor(t * 9 + f.x * 3), h = Math.max(2, Math.round(S * 0.34 * f.t * (0.85 + h2(fr, 1) * 0.3))), w = Math.max(1, S * 0.085 * f.t), cu = this.est.cuantiza, c1 = cu ? 0xffb0b0b0 : u32(222, 74, 24), c2 = c.fuego, c3 = cu ? 0xffffffff : u32(255, 240, 170);
      const X = L._x(f.x, f.y), Y = L._y(f.x, f.y, f.z), tz = f.x * F[0] + f.y * F[1] + f.z * F[2] - 0.1;
      for (let j = 0; j < h; j++) { const k = j / h, an = w * (k < 0.25 ? 0.7 + k * 1.6 : 1.1 * Math.pow(1 - (k - 0.25) / 0.75, 0.8)), d = Math.sin(fr * 1.7 + j * 0.8) * w * 0.35 * k; for (let i = Math.round(-an + d); i <= Math.round(an + d); i++) { const q = Math.round(Y - j) * L.W + Math.round(X + i); if (X + i < 0 || X + i >= L.W || q < 0 || q >= L.pix.length || L.z[q] < tz) continue; const r = Math.abs(i - d) / (an + 0.5) + k * 0.7; L.pix[q] = r < 0.42 ? c3 : r < 0.85 ? c2 : c1; } }
      const qv = lim(Math.round(Y - h / 2), 0, L.H - 1) * L.W + lim(Math.round(X), 0, L.W - 1);
      if (this.amb.antorchas && !cu && L.z[qv] >= tz - 0.2) { const k = 0.9 + h2(fr, 7) * 0.2; L.brillo(X, Y - h * 0.4, S * (0.8 + 0.35 * f.t) * k * (this.est.luz === 'hd' ? 1.7 : 1), [255, 132, 48], this.est.luz === 'hd' ? 0.24 : 0.3, this.est.luz === 'hd' ? 0 : 8); }
      if (f.t > 0.95 && !this.est.simple) for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3 + f.x * 0.37) % 1; L.punto(f.x + Math.sin(k * 7 + i) * 0.1, f.y + k * 0.1, f.z + 0.3 + k * 1.1, k < 0.6 ? c2 : c1, 1); }
    }
    humo(h, t) {
      const L = this.L, S = this.S, hd = this.est.luz === 'hd', g = this.est.cuantiza ? 0xffd0d0d0 : u32(...this.amb.tinte.map((v) => lim(v * 214, 0, 235))), tz = h.x * F[0] + h.y * F[1] + h.z * F[2] - 0.3;
      for (let i = 0; i < 6; i++) { const k = (t * 0.16 + i / 6 + h.x * 0.13) % 1, r = Math.round(S * (0.07 + k * 0.2)), X = Math.round(L._x(h.x, h.y) + S * (k * 0.7 + Math.sin(k * 6 + i) * 0.06)), Y = Math.round(L._y(h.x, h.y, h.z) - S * k * 1.25), al = (1 - k) * 0.5; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (x * x + y * y > r * r + r * 0.6) continue; const a = X + x, b = Y + y; if (a < 0 || b < 0 || a >= L.W || b >= L.H) continue; const q = b * L.W + a; if (L.z[q] < tz) continue; if (hd) L.pix[q] = mz(L.pix[q], g, al * 0.7); else if (this.est.simple ? true : J.trama('', a, b) < al * 1.5) L.pix[q] = this.est.simple ? mz(L.pix[q], g, al) : mz(L.pix[q], g, 0.8); } }
    }
    clima(t) {
      const L = this.L, a = this.amb, { W, H, pix } = L, e = this.est, hd = e.luz === 'hd', N = W * H, S = this.S, cu = e.cuantiza;
      if (a.niebla && !cu) { const c = a.fondoNiebla, C = u32(c[0], c[1], c[2]), k = a.niebla * (hd ? 0.62 : 0.5), d1 = t * 5, d2 = t * -3, f = 190 / W; for (let j = 0; j < H; j++) { const v = 0.55 + 0.45 * Math.abs(j / H - 0.45) * 2; for (let i = 0; i < W; i++) { const n = RUI[((((j * f * 0.9) | 0) & 127) << 7) + (((i * f + d1) | 0) & 127)] + RUI[((((j * f * 1.4 + 40) | 0) & 127) << 7) + (((i * f * 0.7 + d2 + 512) | 0) & 127)] - 0.86; if (n <= 0) continue; let al = n * 1.7 * k * v; if (!hd) { al = Math.floor(al * 7 + J.trama('', i, j)) / 7; if (al <= 0) continue; } const q = j * W + i; pix[q] = mz(pix[q], C, al > 0.6 ? 0.6 : al); } } }
      if (a.rayos && !cu) { const D = new Float32Array(W * 4 + H * 3 + 1); for (let k = 0; k < D.length; k++) { const u = k / 4 / W * 9 + t * 0.03; D[k] = J.ruido(u, 5) * 0.7 + J.ruido(u * 2.7, 9) * 0.3; } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const n = D[i * 4 + j * 3]; if (n < 0.52) continue; let k = (n - 0.52) * 0.95 * lim(1.15 - (i * 0.5 + j) / H * 0.8, 0, 1); if (!hd) k = Math.floor(k * 14 + J.trama('', i, j)) / 14; if (k <= 0) continue; const q = j * W + i, p = pix[q]; pix[q] = u32(Math.min(255, (p & 255) + 255 * k), Math.min(255, ((p >> 8) & 255) + 205 * k), Math.min(255, ((p >> 16) & 255) + 125 * k)); } }
      if (this.vin) for (let q = 0; q < N; q++) { const k = this.vin[q]; if (k < 1) { const p = pix[q]; pix[q] = u32((p & 255) * k, ((p >> 8) & 255) * k, ((p >> 16) & 255) * k); } }
      const g = Math.max(1, Math.round(S / 26)), tot = (d) => Math.round(d * W * H / (S * S) / 10);
      if (a.lluvia) { const c = cu ? 0xffffffff : u32(188, 208, 228), n = tot(9); for (let i = 0; i < n; i++) { const v = 1.5 + h2(i, 1), y = ((h2(i, 2) + t * v) % 1) * (H + 30) - 15, x = ((h2(i, 3) * 1.3 * W - y * 0.22 + W * 2) % (W * 1.1)) - 5, l = Math.round(S * (0.22 + h2(i, 4) * 0.2)); for (let k = 0; k < l; k++) { const X = Math.round(x - k * 0.22), Y = Math.round(y + k); if (X >= 0 && Y >= 0 && X < W && Y < H) pix[Y * W + X] = mz(pix[Y * W + X], c, cu ? 1 : 0.42); } } for (let i = 0; i < n / 3; i++) { const f = Math.floor(t * 7 + h2(i, 9)), X = Math.floor(h2(i + f * 37, 5) * W), Y = Math.floor(h2(i + f * 53, 6) * H); L.px(X, Y, c); L.px(X - 1 - g, Y - g, c); L.px(X + 1 + g, Y - g, c); } }
      if (a.copos) { const n = tot(6); for (let i = 0; i < n; i++) { const v = 0.05 + h2(i, 1) * 0.06, y = ((h2(i, 2) + t * v) % 1) * (H + 8) - 4, x = (h2(i, 3) * W + Math.sin(t * 0.8 + i) * S * 0.25 + t * S * 0.25) % W, w = h2(i, 5) > 0.7 ? g + 1 : g; L.rect(x, y, w, w, 0xffffffff); } }
      if (a.hojas) { const c = [a.col.hoja, a.col.hoja2, a.col.trigo], n = tot(1.1); for (let i = 0; i < n; i++) { const v = 0.05 + h2(i, 1) * 0.05, y = ((h2(i, 2) + t * v) % 1) * (H + 8) - 4, x = (h2(i, 3) * W + Math.sin(t * 1.6 + i * 2) * S * 0.4 + t * S * 0.3) % W, f = Math.sin(t * 5 + i) > 0; L.rect(x, y, g * (f ? 2 : 1), g * (f ? 1 : 2), c[i % 3]); } }
      if (a.ascuas) { const n = tot(1.8); for (let i = 0; i < n; i++) { const v = 0.06 + h2(i, 1) * 0.08, y = H - ((h2(i, 2) + t * v) % 1) * H, x = (h2(i, 3) * W + Math.sin(t * 1.3 + i * 2) * S * 0.3 + t * S * 0.2) % W; if (Math.sin(t * 6 + i * 3) > -0.4) L.rect(x, y, g, g, cu ? 0xffffffff : h2(i, 6) > 0.4 ? u32(255, 104, 40) : u32(255, 190, 90)); } }
      if (a.polvo) { const n = tot(2); for (let i = 0; i < n; i++) { const x = (h2(i, 3) * W + Math.sin(t * 0.5 + i) * S * 0.5 + t * S * 0.12) % W, y = (h2(i, 2) * H + Math.cos(t * 0.4 + i * 2) * S * 0.4 + H) % H, k = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 4); if (k > 0.35) { const X = x | 0, Y = y | 0; pix[Y * W + X] = mz(pix[Y * W + X], u32(255, 236, 180), k * 0.8); } } }
      if (a.bichos) { const n = tot(0.7); for (let i = 0; i < n; i++) { const x = (h2(i, 3) * W + Math.sin(t * 0.6 + i) * S * 0.8 + W) % W, y = H * 0.25 + h2(i, 2) * H * 0.7 + Math.cos(t * 0.7 + i * 2) * S * 0.4, k = Math.max(0, Math.sin(t * 1.8 + i * 4)); if (k > 0.2) { L.rect(x, y, g, g, cu ? 0xffffffff : u32(214, 255, 120)); if (hd) L.brillo(x, y, S * 0.24, [170, 220, 60], k * 0.55, 0); } } }
      if (a.cuervos && !e.simple) for (let i = 0; i < 4; i++) { const x = ((t * S * (0.5 + i * 0.1) + i * W * 0.31) % (W * 1.3)) - W * 0.1, y = H * (0.1 + i * 0.06) + Math.sin(t * 0.8 + i) * S * 0.2, al = Math.floor(t * 6 + i * 2) % 4, w = Math.max(2, Math.round(S * 0.13)), dy = [-1, 0, 1, 0][al] * Math.max(1, Math.round(w * 0.4)); L.linea(x - w, y + dy, x, y, a.col.negro, g); L.linea(x, y, x + w, y + dy, a.col.negro, g); }
    }
    /* convierte un punto de pantalla en suelo del mundo */
    aMundo(X, Y) { const L = this.L, d = (X - L.cx) / (this.S * A), s = (Y - L.cy) / (this.S * A * 0.5); return [(s + d) / 2, (s - d) / 2]; }
    fin(L) { L = L || this.L; const q = this.est.cuantiza; if (q) L.cuantiza(q[this.amb.id] || q.dia, 0); }
  };
})(globalThis.Juego);
