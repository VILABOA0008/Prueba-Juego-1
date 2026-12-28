/* LIENZO: la pantalla del "juego" a resolución baja. Copia sprites respetando
   la profundidad (un enemigo puede quedar detrás de un muro), pinta partículas,
   resplandores, textos y paneles. Todo en memoria: también funciona sin navegador. */
(function (J) {
  'use strict';
  const { u32, lim, LEJOS, F, hexU, h2 } = J;

  /* ---------- fuentes de píxel ---------- */
  const G5 = {};
  ('0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 ' +
   '3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 ' +
   '3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E ' +
   '7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 ' +
   '0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 ' +
   'FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44').split(' ').forEach((s, i) => {
    let c = []; for (let k = 0; k < 10; k += 2) c.push(parseInt(s.substr(k, 2), 16));
    if (i) { while (c.length && !c[0]) c.shift(); while (c.length && !c[c.length - 1]) c.pop(); } else c = [0, 0, 0];
    G5[String.fromCharCode(32 + i)] = c;
  });
  const ac = (b, f) => { G5[f] = { b, t: 'a' }; };
  'áa éé óo úu'.split(' ').forEach((p) => ac(p[1] === 'é' ? 'e' : p[1], p[0]));
  G5['í'] = { b: 'ı', t: 'a' }; G5['ı'] = [0x44, 0x7c, 0x40]; G5['ñ'] = { b: 'n', t: 'n' }; G5['ü'] = { b: 'u', t: 'u' };
  'ÁA ÉE ÍI ÓO ÚU'.split(' ').forEach((p) => { G5[p[0]] = { b: p[1], t: 'A' }; }); G5['Ñ'] = { b: 'N', t: 'N' };
  G5['¡'] = [0x7a]; G5['¿'] = [0x20, 0x40, 0x4d, 0x48, 0x30]; G5['·'] = [0x08]; G5['×'] = [0x22, 0x14, 0x08, 0x14, 0x22]; G5['→'] = [8, 8, 0x2a, 0x1c, 8]; G5['—'] = [8, 8, 8, 8, 8, 8]; G5['♥'] = [0x0e, 0x1f, 0x3e, 0x1f, 0x0e]; G5['º'] = [2, 5, 2]; G5['…'] = [64, 0, 64, 0, 64];

  const G3 = {};
  ('A010101111101101 B110101110101110 C011100100100011 D110101101101110 E111100110100111 F111100110100100 G011100101101011 H101101111101101 I1 J001001001101010 K101101110101101 L100100100100111 ' +
   'O010101101101010 P110101110100100 R110101110101101 S011100010001110 T111010010010010 U101101101101111 V101101101101010 X101101010101101 Y101101010010010 Z111001010100111 ' +
   '0111101101101111 1010110010010111 2110001010100111 3110001010001110 4101101111001001 5111100110001110 6011100111101111 7111001010010010 8111101111101111 9111101111001110 ' +
   '+000010111010000 -000000111000000 /001001010100100 %101001010100101 (011010010010011 )110010010010110 ×000101010101000 ?110001010000010 "101101000000000 →000010111010000').split(' ').forEach((s) => { G3[s[0]] = s.length < 5 ? { w: 1, b: '11111' } : { w: 3, b: s.slice(1) }; });
  Object.assign(G3, { M: { w: 5, b: '1000111011101011000110001' }, N: { w: 4, b: '10011101101110011001' }, W: { w: 5, b: '1000110001101011101110001' }, Q: { w: 4, b: '01101001100110110111' }, '.': { w: 1, b: '00001' }, ',': { w: 1, b: '00011' }, ':': { w: 1, b: '01010' }, '!': { w: 1, b: '11101' }, '¡': { w: 1, b: '10111' }, "'": { w: 1, b: '11000' }, '·': { w: 1, b: '00100' }, ' ': { w: 2, b: '0000000000' }, '♥': { w: 5, b: '0101011111111110111000100' }, '¿': { w: 3, b: '010000010100011' }, 'º': { w: 2, b: '1111000000' } });
  const TIL = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ñ: 'N', Ü: 'U' };

  class Lienzo {
    constructor(W, H) { this.W = W; this.H = H; this.pix = new Uint32Array(W * H); this.z = new Float32Array(W * H).fill(LEJOS); this.so = new Uint8Array(W * H); this.cx = W / 2; this.cy = H / 2; this.S = 20; }
    fondo(pix, z) { this.pix.set(pix); if (z) this.z.set(z); this.so.fill(0); }

    /* sombra sobre el suelo, sin oscurecer dos veces el mismo píxel */
    sombra(sp, x, y, z, k, borde) {
      const so = sp.so; if (!so || k <= 0) return; const { W, H, pix } = this; const ax = this._x(x, y), ay = this._y(x, y, z), a = Math.round(ax) - so.ox, b = Math.round(ay) - so.oy;
      const f = 1 - k;
      for (let j = Math.max(0, -b); j < so.H && b + j < H; j++) for (let i = Math.max(0, -a); i < so.W && a + i < W; i++) {
        if (!so.p[j * so.W + i]) continue; const X = a + i, Y = b + j, q = Y * W + X; if (this.so[q]) continue;
        // profundidad del plano del suelo en ese píxel
        const oz = ((this.cy - Y - 0.5) / this.S) * J.CE, t = (z - oz) / F[2]; if (this.z[q] < t - 0.07) continue;
        if (borde && ((X + Y) & 1) && (i === 0 || j === 0 || !so.p[j * so.W + i - 1] || !so.p[j * so.W + i + 1])) continue;
        this.so[q] = 1; const c = pix[q]; pix[q] = u32((c & 255) * f, ((c >> 8) & 255) * f, ((c >> 16) & 255) * Math.min(1, f + 0.05));
      }
    }
    _x(x, y) { return this.cx + this.S * (x - y) * J.A; }
    _y(x, y, z) { return this.cy + this.S * ((x + y) * 0.5 * J.A - z * J.CE); }

    /* o = { luz:[r,g,b], flash, alfa, luces } */
    sprite(sp, x, y, z, o) {
      const { W, H, pix } = this, a = Math.round(this._x(x, y)) - sp.ox, b = Math.round(this._y(x, y, z)) - sp.oy, zz = x * F[0] + y * F[1] + z * F[2];
      const l = (o && o.luz) || [1, 1, 1], fl = o && o.flash, al = o && o.alfa !== undefined ? o.alfa : 1, ls = o && o.luces, hd = ls && ls.length && sp.nx;
      for (let j = Math.max(0, -b); j < sp.H && b + j < H; j++) for (let i = Math.max(0, -a); i < sp.W && a + i < W; i++) {
        const e = j * sp.W + i, c = sp.col[e]; if (!c) continue; const q = (b + j) * W + a + i, t = zz + sp.z[e]; if (t > this.z[q] + 0.02) continue;
        if (al < 1 && h2(i, j) > al) continue;
        this.z[q] = t; if (fl) { pix[q] = fl; continue; } if (sp.em[e]) { pix[q] = c; continue; }
        let r = l[0], g = l[1], bb = l[2];
        if (hd) for (const u of ls) { const d = 0.35 + 0.9 * Math.max(0, u.d[0] * sp.nx[e] + u.d[1] * sp.ny[e] + u.d[2] * sp.nz[e]); r += u.c[0] * d; g += u.c[1] * d; bb += u.c[2] * d; }
        r *= c & 255; g *= (c >> 8) & 255; bb *= (c >> 16) & 255; pix[q] = u32(r > 255 ? 255 : r, g > 255 ? 255 : g, bb > 255 ? 255 : bb);
      }
    }
    /* sprite de interfaz, sin profundidad */
    icono(sp, x, y, gris, esc) {
      const { W, H, pix } = this, a = Math.round(x) - sp.ox, b = Math.round(y) - sp.oy;
      for (let j = 0; j < sp.H; j++) for (let i = 0; i < sp.W; i++) {
        const c = sp.col[j * sp.W + i], X = a + i, Y = b + j; if (!c || X < 0 || Y < 0 || X >= W || Y >= H) continue;
        if (gris) { const v = ((c & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + ((c >> 16) & 255) * 0.11) / 255, g = gris; pix[Y * W + X] = u32(J.mezcla(g[0][0], g[1][0], v), J.mezcla(g[0][1], g[1][1], v), J.mezcla(g[0][2], g[1][2], v)); } else pix[Y * W + X] = c;
      }
    }
    punto(x, y, z, c, w, h, alfa) {         // partícula en el mundo
      const i = Math.round(this._x(x, y)), j = Math.round(this._y(x, y, z)), t = x * F[0] + y * F[1] + z * F[2]; w = w || 1; h = h || w;
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const X = i + a - (w >> 1), Y = j - b; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) continue; const q = Y * this.W + X; if (this.z[q] < t - 0.05) continue; this.pix[q] = alfa && alfa < 1 ? mz(this.pix[q], c, alfa) : c; }
    }
    /* resplandor aditivo redondo */
    brillo(X, Y, r, c, k, pasos, hastaZ) {
      const { W, H, pix } = this; X = Math.round(X); Y = Math.round(Y); r = Math.round(r);
      for (let j = Math.max(0, Y - r); j <= Math.min(H - 1, Y + r); j++) for (let i = Math.max(0, X - r); i <= Math.min(W - 1, X + r); i++) {
        const d = Math.hypot(i - X, j - Y) / r; if (d >= 1) continue; let f = (1 - d) * (1 - d) * k; if (pasos) f = Math.floor(f * pasos + J.trama('', i, j)) / pasos; if (f <= 0) continue;
        const q = j * W + i, p = pix[q]; pix[q] = u32(Math.min(255, (p & 255) + c[0] * f), Math.min(255, ((p >> 8) & 255) + c[1] * f), Math.min(255, ((p >> 16) & 255) + c[2] * f));
      }
    }
    /* ---------- interfaz ---------- */
    rect(x, y, w, h, c, alfa) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const x1 = Math.min(this.W, x + w), y1 = Math.min(this.H, y + h);
      for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { const q = j * this.W + i; this.pix[q] = alfa === undefined ? c : mz(this.pix[q], c, alfa); }
    }
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.W && y < this.H) this.pix[y * this.W + x] = c; }
    marco(x, y, w, h, c, g) { g = g || 1; this.rect(x, y, w, g, c); this.rect(x, y + h - g, w, g, c); this.rect(x, y, g, h, c); this.rect(x + w - g, y, g, h, c); }
    linea(x0, y0, x1, y1, c, g) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g = g || 1; for (let i = 0; i <= n; i++) this.rect(x0 + (x1 - x0) * i / n - (g >> 1), y0 + (y1 - y0) * i / n - (g >> 1), g, g, c); }
    disco(x, y, r, c) { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r + r * 0.8 - j * j)); if (w >= 0) this.rect(x - w, y + j, w * 2 + 1, 1, c); } }
    ancho(s, f) { let w = 0; s = String(s); if (f === 'mini') { for (const ch of s.toUpperCase()) { const g = G3[TIL[ch] || ch]; if (g) w += g.w + 1; } return Math.max(0, w - 1); } for (const ch of s) { let g = G5[ch]; if (!g) continue; if (g.b) g = G5[g.b]; w += g.length + 1 + (f === 'negrita' ? 1 : 0); } return Math.max(0, w - 1); }
    texto(s, x, y, c, f, o) {
      s = String(s); o = o || {}; const e = o.esc || 1; x = Math.round(x); y = Math.round(y);
      if (o.centro) x -= Math.round(this.ancho(s, f) * e / 2); if (o.derecha) x -= this.ancho(s, f) * e;
      if (o.borde) { const b = Object.assign({}, o, { borde: 0, centro: 0, derecha: 0, sombra: 0 }); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) this.texto(s, x + i * (o.gb || 1), y + j * (o.gb || 1), o.borde, f, b); }
      if (o.sombra) this.texto(s, x + e, y + e, o.sombra, f, { esc: e });
      const P = (a, b) => this.rect(x + a * e, y + b * e, e, e, c);
      let k = 0;
      if (f === 'mini') { for (const ch0 of s.toUpperCase()) { const ch = TIL[ch0] || ch0, g = G3[ch]; if (!g) continue; for (let j = 0; j < 5; j++) for (let i = 0; i < g.w; i++) if (g.b[j * g.w + i] === '1') P(k + i, j); if (ch !== ch0) { if (ch0 === 'Ñ') { P(k + 1, -2); P(k + 2, -2); } else P(k + (g.w >> 1) + (g.w > 1 ? 1 : 0), -2); } k += g.w + 1; } return k * e; }
      const B = f === 'negrita' ? 1 : 0;
      for (const ch of s) {
        let g = G5[ch], t = 0; if (!g) continue; if (g.b) { t = g.t; g = G5[g.b]; }
        for (let i = 0; i < g.length; i++) for (let j = 0; j < 8; j++) if ((g[i] >> j) & 1) { P(k + i, j); if (B) P(k + i + 1, j); }
        const m = (g.length - 1) >> 1; if (t === 'a') { P(k + m + 1, 0); P(k + m, 1); } else if (t === 'n') { P(k + m - 1, 0); P(k + m, 0); P(k + m + 1, 0); } else if (t === 'u') { P(k, 0); P(k + 3, 0); } else if (t === 'A') { P(k + m + 1, -2); P(k + m, -1); } else if (t === 'N') for (let i = 1; i < 4; i++) P(k + i, -2);
        k += g.length + 1 + B;
      }
      return k * e;
    }
    /* parte un texto en líneas que quepan */
    lineas(s, w, f) { const o = []; let l = ''; for (const p of s.split(' ')) { const n = l ? l + ' ' + p : p; if (this.ancho(n, f) > w && l) { o.push(l); l = p; } else l = n; } if (l) o.push(l); return o; }
    /* reduce la pantalla a unos pocos colores (consola retro) */
    cuantiza(cols, tr) {
      const n = cols.length, { W, H, pix } = this, C = cols.map(hexU);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = j * W + i, p = pix[q], l = ((p & 255) * 0.3 + ((p >> 8) & 255) * 0.59 + ((p >> 16) & 255) * 0.11) / 255; pix[q] = C[lim(Math.floor(l * n + (J.trama('', i, j) - 0.5) * tr), 0, n - 1)]; }
    }
  }
  function mz(p, c, a) { const b = 1 - a; return u32((p & 255) * b + (c & 255) * a, ((p >> 8) & 255) * b + ((c >> 8) & 255) * a, ((p >> 16) & 255) * b + ((c >> 16) & 255) * a); }
  J.Lienzo = Lienzo; J.mz = mz;
})(globalThis.Juego);
