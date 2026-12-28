/* TEXTURAS: cada función decide, para un punto de la superficie, cuánto se
   aclara u oscurece (tx.d) y si cambia de material (tx.m). */
(function (J) {
  'use strict';
  const { M, h2, ruido, fbm, tx, A, CE } = J;

  function ladrillo(u, v, C, alto, ancho) {
    const h = alto * C.lad, w = ancho * C.lad, row = Math.floor(v / h), fu = u / w + (row & 1) * 0.5 + h2(row, 7) * 0.25, col = Math.floor(fu);
    const dv = (v / h - row) * h * C.S * CE, du = (fu - col) * w * C.S * A;
    if (dv < 1 || du < 1) { tx.d = -0.2; return; }
    const r = h2(col, row);
    tx.d = (r - 0.5) * 0.2; if (r > 0.9) tx.d -= 0.12; if (v / h - row > 1 - 1.15 / (h * C.S * CE)) tx.d += 0.09;
  }

  J.textura = function (p, x, y, z, nx, ny, nz, C) {
    if (p.loc) {                                     // coordenadas pegadas al objeto
      const a = p.ax, dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
      x = dx * a[0][0] + dy * a[0][1] + dz * a[0][2]; y = dx * a[1][0] + dy * a[1][1] + dz * a[1][2]; z = dx * a[2][0] + dy * a[2][1] + dz * a[2][2];
      const lx = nx * a[0][0] + ny * a[0][1] + nz * a[0][2], ly = nx * a[1][0] + ny * a[1][1] + nz * a[1][2], lz = nx * a[2][0] + ny * a[2][1] + nz * a[2][2];
      nx = lx; ny = ly; nz = lz;
    }
    let u, v; const techo = nz > 0.86;
    if (p.k === 3 && !techo) { u = Math.atan2(y - p.c[1], x - p.c[0]) * Math.max(p.r0, p.r1); v = z; } else if (techo) { u = x; v = y; } else if (Math.abs(nx) > Math.abs(ny)) { u = y; v = z; } else { u = x; v = z; }
    const S = C.S, det = C.det;
    switch (p.tx) {
      case 'piedra': {
        if (techo) { if (det) { const q = 0.4 * C.lad, a = Math.floor(u / q), b = Math.floor(v / q); tx.d = (h2(a, b) - 0.5) * 0.16; } return; }
        if (det) ladrillo(u, v, C, p.la || 0.25, p.an || 0.5);
        const mg = C.est.musgo; if (mg) { const mo = ruido(u * 1.6 + 9, v * 1.8) * 0.45 + ruido(u * 7, v * 8 + 4) * 0.55 - v * 0.16; if (mo > 0.6 - mg * 0.12) { tx.m = M.hoja2; tx.d = tx.d * 0.7 - 0.06; } else if (mo > 0.52 - mg * 0.12) tx.d -= 0.09; }
        return;
      }
      case 'tabla': case 'tablaH': {
        if (!det) return;
        const e = p.tx === 'tabla' ? u : v, o = p.tx === 'tabla' ? v : u, w = 0.17 * C.lad, n = Math.floor(e / w), d = (e / w - n) * w * S * (p.tx === 'tabla' ? A : CE);
        tx.d = d < 1 ? -0.2 : (h2(n, 3) - 0.5) * 0.18 + (ruido(e * 22, o * 3 + n) - 0.5) * 0.12; return;
      }
      case 'teja': {
        if (!det) return;
        const pend = Math.max(0.35, Math.sqrt(Math.max(0, 1 - nz * nz))), h = 0.17 * C.lad, w = 0.17 * C.lad, vv = z / pend, row = Math.floor(vv / h), fu = u / w + (row & 1) * 0.5, col = Math.floor(fu);
        const dv = (vv / h - row) * h * S * CE; tx.d = dv < 1 ? -0.17 : (h2(col, row) - 0.5) * 0.16 + (vv / h - row > 0.72 ? 0.05 : 0);
        if (det > 0.7 && (fu - col) * w * S * A < 0.8) tx.d -= 0.08; return;
      }
      case 'paja': {
        if (!det) return; const pend = Math.max(0.35, Math.sqrt(Math.max(0, 1 - nz * nz))), vv = z / pend, r = vv / (0.3 * C.lad), f = r - Math.floor(r);
        tx.d = (ruido(u * S * 0.3, vv * S * 0.09) - 0.5) * 0.34 - (f < 0.16 ? 0.14 : 0); return;
      }
      case 'hoja': {
        if (!det) return; const q = S * (C.est.hojaFina || 0.24);
        tx.d = (ruido((x - y) * q * 0.7 + 31, (z * 1.2 - (x + y) * 0.35) * q + 11) - 0.5) * 0.5; return;
      }
      case 'lana': if (det) tx.d = (ruido((x - y) * S * 0.22 + 5, z * S * 0.3) - 0.5) * 0.24; return;
      case 'corteza': if (det) tx.d = (ruido(u * S * 0.3, v * S * 0.08) - 0.5) * 0.3; return;
      case 'surco': {
        if (!techo) return; const e = p.eje === 'y' ? x : y; tx.d = Math.cos(e * Math.PI * 2 / (p.paso || 0.5)) * 0.14 + (det ? (h2(Math.floor(x * S * 0.5), Math.floor(y * S * 0.5)) - 0.5) * 0.12 : 0); return;
      }
      case 'tela': if (det > 0.6) tx.d = (ruido(u * S * 0.16, v * S * 0.22) - 0.5) * 0.12; return;
      case 'ajedrez': if ((Math.floor(u * 4) + Math.floor(v * 4)) & 1) tx.m = p.m2; return;
      case 'rayas': if (Math.floor((p.eje === 'v' ? v : u) * (p.fr || 5) + 100) & 1) tx.m = p.m2; return;

      /* fachada de casa: entramado de madera, ventanas y puerta */
      case 'fachada': {
        if (techo) return; const b = p.bx, ex = Math.abs(nx) > Math.abs(ny), len = ex ? b[4] - b[1] : b[3] - b[0], H = b[5] - b[2];
        u = ex ? b[4] - y : x - b[0]; v = z - b[2]; const px = 1 / (S * A), pz = 1 / (S * CE), w = Math.max(0.055, px);
        const f = ex ? p.fx : p.fy;
        if (f) for (const q of f) {
          const du = Math.abs(u - q[1] * len), dv = v - q[2], hw = q[3], hh = q[4];
          if (q[0] === 'v') {
            if (du < hw && dv > 0 && dv < hh) { tx.m = M.ventana; if (C.noche || C.est.siempreLuz) tx.e = 1; if ((du < px * 0.55 || Math.abs(dv - hh / 2) < pz * 0.5) && hw * S * A > 2) { tx.m = M.madera2; tx.e = 0; } return; }
            if (du < hw + Math.max(0.04, px) && dv > -Math.max(0.05, pz) && dv < hh + Math.max(0.04, pz)) { tx.m = M.madera2; tx.d = dv < 0 ? 0.15 : 0; return; }
          } else {
            const arco = dv > hh - hw ? Math.hypot(du, dv - (hh - hw)) < hw : du < hw;
            if (arco && dv >= 0) { tx.m = M.madera; tx.d = Math.floor((u + 9) / Math.max(0.1, px * 2)) & 1 ? -0.1 : 0.04; if (Math.abs(dv - hh * 0.3) < pz * 0.6 || Math.abs(dv - hh * 0.65) < pz * 0.6) tx.m = M.metal; return; }
            const g = Math.max(0.05, px); if ((dv > hh - hw ? Math.hypot(du, dv - (hh - hw)) < hw + g : du < hw + g) && dv >= 0) { tx.m = M.madera2; return; }
          }
        }
        if (p.base) { if (v < 0.22) { tx.m = M.piedra; if (det) ladrillo(u, v, C, 0.13, 0.26); return; } }
        if (p.vigas) {
          if (v < 0.22 + w || v > H - w * 1.2 || u < w || u > len - w || (Math.abs(v - H * 0.56) < w * 0.55) || (len > 1.2 && Math.abs(u - len / 2) < w * 0.5 && v > H * 0.56)) { tx.m = M.madera2; return; }
          if (C.est.riostras !== false && v > 0.22 && v < H * 0.56) { const e = (v - 0.22) / (H * 0.56 - 0.22); if (Math.abs(u - w - e * 0.3) < w * 0.5 || Math.abs(len - u - w - e * 0.3) < w * 0.5) { tx.m = M.madera2; return; } }
        }
        if (p.piedra) { if (det) ladrillo(u, v, C, 0.2, 0.42); return; }
        if (p.tabla) { if (det) { const n = Math.floor(u / (0.16 * C.lad)); tx.d = (u / (0.16 * C.lad) - n) * 0.16 * C.lad * S * A < 1 ? -0.18 : (h2(n, 5) - 0.5) * 0.16; } return; }
        if (det) tx.d = (fbm(u * 3 + 3, v * 3) - 0.5) * 0.2 - (v < 0.45 ? 0.06 : 0); return;
      }

      /* portón del castillo: arco, dovelas y reja */
      case 'porton': {
        if (techo) return; const b = p.bx, ex = Math.abs(nx) > Math.abs(ny), len = ex ? b[4] - b[1] : b[3] - b[0]; u = (ex ? b[4] - y : x - b[0]) - len / 2; v = z - b[2];
        const hw = p.aw, hh = p.ah, px = 1 / (S * A), pz = 1 / (S * CE), yy = v - (hh - hw), r = yy > 0 ? Math.hypot(u, yy) : Math.abs(u), an = Math.max(0.13, px * 2);
        if (r < hw) {
          if (p.abierta && v < hh * p.abierta) { tx.m = M.negro; tx.d = v < 0.35 ? 0.35 - v : 0; return; }
          const rj = Math.max(0.17, px * 3), g1 = ((u + 9) % rj) * S * A < 1, g2 = ((v + 9) % rj) * S * CE < 1;
          if (p.madera) { tx.m = M.madera; tx.d = g1 ? -0.22 : (h2(Math.floor((u + 9) / rj), 2) - 0.5) * 0.14; if (Math.abs(v - hh * 0.25) < pz || Math.abs(v - hh * 0.7) < pz) { tx.m = M.metal; tx.d = 0; } if (Math.abs(u) < px * 0.5) tx.d = -0.4; return; }
          tx.m = g1 || g2 ? M.metal : M.negro; return;
        }
        if (r < hw + an) { tx.m = M.piedra2; const s = yy > 0 ? Math.floor(Math.atan2(yy, u) / 0.42) : Math.floor(v / 0.22); tx.d = (h2(s, u > 0 ? 1 : 2) - 0.5) * 0.2 + 0.08; return; }
        if (det) ladrillo(ex ? y : x, z, C, 0.25, 0.5); return;
      }

      case 'aspillera': {                              // muro cilíndrico o plano con saeteras
        if (techo) { return; } if (det) ladrillo(u, v, C, 0.25, 0.5);
        const pas = p.pas || 1.1, f = ((u % pas) + pas) % pas - pas / 2, px = 1 / (S * A), dv = v - p.az;
        if (Math.abs(f) < Math.max(0.045, px * 0.5) && dv > 0 && dv < 0.36) { tx.m = p.luz && C.noche ? M.ventana : M.negro; tx.e = p.luz && C.noche ? 1 : 0; tx.d = 0; } return;
      }

      /* estandarte con emblema de torre o calavera; usa la caja local */
      case 'estandarte': {
        const w = p.bw, h = p.bh, a = y / w, b = (z + h) / (2 * h); const px = 1 / (S * w);
        if (Math.abs(a) > 1 - Math.max(0.16, px)) { tx.m = M.estandarte2; return; }
        if (p.emb === 'calavera') { const r = Math.hypot(a, (b - 0.55) * 2.2); if (r < 0.52) { tx.m = M.hueso; if (Math.abs(Math.abs(a) - 0.22) < 0.13 && Math.abs(b - 0.57) < 0.09) tx.m = M.negro; } return; }
        const t = (b - 0.5) * 2; if ((Math.abs(a) < 0.4 && t > -0.5 && t < 0.3) || (t >= 0.3 && t < 0.56 && (Math.abs(a) < 0.12 || (Math.abs(a) > 0.32 && Math.abs(a) < 0.56)))) tx.m = M.estandarte2;
        return;
      }
      case 'escudo': { if (Math.abs(y) < 0.18 * p.rr || Math.abs(z) < 0.18 * p.rr) tx.m = p.m2; return; }
      case 'dado': tx.d = -0.04; return;
    }
  };

  /* ---------- SUELOS ---------- */
  J.suelos = {
    hierba(x, y, C) {
      const e = C.est, a = fbm(x * 0.42 + 40, y * 0.42 + 40); tx.d = 0;
      if (a > 0.56) tx.m = M.cesped2;
      if (e.damero) tx.d = ((Math.floor(x + 500) + Math.floor(y + 500)) & 1 ? 1 : -1) * e.damero;
      if (e.detalle) { const q = C.S * 0.2, n = ruido(x * q, y * q); tx.d += (a - 0.5) * 0.28; if (n > 0.7) tx.d -= 0.11; else if (n < 0.2) tx.d += 0.08; if (e.granoSuelo) tx.d += (h2(Math.floor(x * C.S * 0.7), Math.floor(y * C.S * 0.7)) - 0.5) * e.granoSuelo; }
    },
    /* k: 0 = centro del camino, 1 = borde */
    camino(x, y, C, k, tipo) {
      const b = k + (ruido(x * 3.1, y * 3.1) - 0.5) * (C.est.bordeSuelo === undefined ? 0.45 : C.est.bordeSuelo); if (b > 1) return false;
      tx.m = tipo === 'adoquin' ? M.adoquin : M.camino; tx.d = 0;
      if (C.est.detalle) {
        if (tipo === 'adoquin') { const h = 0.3 * C.lad, r = Math.floor(y / h), fu = x / h + (r & 1) * 0.5, c = Math.floor(fu), dx = (fu - c) * h * C.S * 0.8, dy = (y / h - r) * h * C.S * 0.8; tx.d = dx < 1 || dy < 1 ? -0.2 : (h2(c, r) - 0.5) * 0.22; } else { const q = C.S * 0.17, n = ruido(x * q + 50, y * q); tx.d = (fbm(x * 1.2, y * 1.2) - 0.5) * 0.24 + (n > 0.75 ? -0.12 : n < 0.18 ? 0.09 : 0); }
      }
      if (b > 0.86) tx.d -= 0.12; 
      if (C.amb.lluvia && fbm(x * 1.1 + 70, y * 1.1) > 0.58) { tx.m = M.agua; tx.d = 0.05; tx.agua = 1; }
      return true;
    },
    agua(x, y, C, k) {                                // k<1 dentro del agua
      const b = k + (ruido(x * 2.3, y * 2.3) - 0.5) * 0.22; if (b > 1.12) return false;
      if (b > 1) { tx.m = M.tierra; tx.d = -0.12; return true; }
      tx.m = M.agua; tx.d = b > 0.86 ? 0.2 : (ruido(x * 1.4 + 3, y * 3.2) - 0.5) * 0.22; tx.agua = 1; return true;
    },
  };
})(globalThis.Juego);
