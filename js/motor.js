/* ============================================================================
   MOTOR DE PIXEL ART
   ----------------------------------------------------------------------------
   Todo se modela con formas 3D muy simples (elipsoides, cápsulas, cajas y
   cilindros) y se convierte en pixel art isométrico 2:1. Es la misma idea que
   usan juegos como Dead Cells: el volumen es 3D, el resultado son píxeles.

   Ventaja para este proyecto: cambiar de estilo no es cambiar colores, es
   volver a dibujar con otra resolución, otro contorno y otras proporciones.

   Ejes del mundo:  x -> abajo a la derecha,  y -> abajo a la izquierda,  z -> arriba
   1 unidad = 1 casilla.
   ========================================================================== */
(function (J) {
  'use strict';

  const A = Math.SQRT1_2, CE = Math.cos(Math.PI / 6), SE = 0.5;
  const R = [A, -A, 0], U = [-SE * A, -SE * A, CE], F = [-CE * A, -CE * A, -SE];
  const LEJOS = 1e9;

  /* ---------- utilidades ---------- */
  const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mezcla = (a, b, t) => a + (b - a) * t;
  function azar(semilla) {               // generador con semilla: siempre sale la misma escena
    let s = semilla >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function h2(x, y) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function ruido(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  const fbm = (x, y) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + ruido(x * 4.3 + 1, y * 4.3 + 9) * 0.15;

  /* ---------- color (OKLab, para rampas con giro de tono) ---------- */
  const aLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const aGam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function hexRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbLab(r, g, b) {
    r = aLin(r / 255); g = aLin(g / 255); b = aLin(b / 255);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function labRgb(L, a, b) {
    let l = L + 0.3963377774 * a + 0.2158037573 * b, m = L - 0.1055613458 * a - 0.0638541728 * b, s = L - 0.0894841775 * a - 1.291485548 * b;
    l = l * l * l; m = m * m * m; s = s * s * s;
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    return c.map((v) => lim(aGam(lim(v, 0, 1)) * 255, 0, 255));
  }
  const rgbHex = (c) => '#' + c.map((v) => Math.round(lim(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const u32 = (r, g, b) => (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
  const hexU = (h) => { const c = hexRgb(h); return u32(c[0], c[1], c[2]); };

  /* Una rampa es la escala de tonos de un material, de sombra a luz. */
  function rampa(hex, K, o) {
    const [L, a, b] = rgbLab(...hexRgb(hex));
    const s = rgbLab(...hexRgb(o.sombra)), l = rgbLab(...hexRgb(o.luz));
    const out = new Float32Array(K * 3);
    for (let k = 0; k < K; k++) {
      const t = K === 1 ? 0 : ((k + 0.5) / K - 0.6) * 2;
      const giro = Math.abs(t) * o.giro, obj = t < 0 ? s : l;
      const LL = lim(L + (t < 0 ? t * o.contraste * (0.45 + L * 0.75) : t * o.contraste * 0.52), 0.02, 0.99);
      const cr = 1 + Math.max(0, t) * 0.05;
      const c = labRgb(LL, mezcla(a * cr, obj[1], giro * 0.5), mezcla(b * cr, obj[2], giro * 0.5));
      out[k * 3] = c[0]; out[k * 3 + 1] = c[1]; out[k * 3 + 2] = c[2];
    }
    return out;
  }

  /* ---------- materiales ---------- */
  const NOMBRES = ('cesped cesped2 tierra camino cultivo piedra piedra2 adoquin madera madera2 tejado tejado2 paja yeso agua ' +
    'hoja hoja2 tronco roca piel piel2 pelo pelo2 heroe capa metal oro cuero aliado aldeano aldeano2 pantalon goblin orco hueso ' +
    'enemigo enemigo2 sangre zanahoria trigo col calabaza flor flor2 fuego ventana nieve negro blanco estandarte estandarte2 brote pino').split(' ');
  const M = {}; NOMBRES.forEach((n, i) => { M[n] = i; });

  /* ---------- primitivas ---------- */
  const EJES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  class Modelo {
    constructor() { this.p = []; this.obj = 1; this.par = 1; this.marcas = []; this.info = {}; }
    objeto(info) { this.obj++; if (info) this.info[this.obj] = info; return this; }
    parte() { this.par++; return this; }
    _(o, ext) { o.obj = this.obj; o.par = this.par; if (ext) Object.assign(o, ext); this.p.push(o); return o; }
    elip(m, c, rad, ax, ext) { return this._({ k: 0, m, c, rad, ax: ax || EJES }, ext); }
    cono(m, a, b, ra, rb, ext) { return this._({ k: 1, m, a, b, ra, rb: rb === undefined ? ra : rb }, ext); }
    /* caja centrada en c con medias medidas h y ejes ax */
    cajaR(m, c, h, ax, ext) {
      ax = ax || EJES;
      const pl = [], v = [];
      for (let i = 0; i < 3; i++) {
        const n = ax[i], d = dot(n, c);
        pl.push([n[0], n[1], n[2], d + h[i]], [-n[0], -n[1], -n[2], -d + h[i]]);
      }
      for (let i = 0; i < 8; i++) {
        const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
        v.push([0, 1, 2].map((q) => c[q] + ax[0][q] * h[0] * s[0] + ax[1][q] * h[1] * s[1] + ax[2][q] * h[2] * s[2]));
      }
      return this._({ k: 2, m, pl, v, c, ax }, ext);
    }
    caja(m, x0, y0, z0, x1, y1, z1, ext) {
      const o = this.cajaR(m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], null, ext);
      o.bx = [x0, y0, z0, x1, y1, z1];
      return o;
    }
    convexo(m, v, pl, ext) { return this._({ k: 2, m, pl, v, c: v[0], ax: EJES }, ext); }
    /* tejado a dos aguas; eje = 'x' si la cumbrera va a lo largo de x */
    dosAguas(m, x0, y0, x1, y1, z, h, eje, ext) {
      const v = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], pl = [[0, 0, -1, -z]];
      if (eje === 'x') {
        const ym = (y0 + y1) / 2, w = (y1 - y0) / 2, l = Math.hypot(h, w), ny = h / l, nz = w / l;
        v.push([x0, ym, z + h], [x1, ym, z + h]);
        pl.push([0, ny, nz, ny * y1 + nz * z], [0, -ny, nz, -ny * y0 + nz * z], [1, 0, 0, x1], [-1, 0, 0, -x0]);
      } else {
        const xm = (x0 + x1) / 2, w = (x1 - x0) / 2, l = Math.hypot(h, w), nx = h / l, nz = w / l;
        v.push([xm, y0, z + h], [xm, y1, z + h]);
        pl.push([nx, 0, nz, nx * x1 + nz * z], [-nx, 0, nz, -nx * x0 + nz * z], [0, 1, 0, y1], [0, -1, 0, -y0]);
      }
      return this.convexo(m, v, pl, ext);
    }
    piramide(m, x0, y0, x1, y1, z, h, ext) {
      const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, w = (x1 - x0) / 2, q = (y1 - y0) / 2;
      const lx = Math.hypot(h, w), ly = Math.hypot(h, q);
      return this.convexo(m, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [xm, ym, z + h]], [[0, 0, -1, -z],
        [h / lx, 0, w / lx, (h * x1 + w * z) / lx], [-h / lx, 0, w / lx, (-h * x0 + w * z) / lx],
        [0, h / ly, q / ly, (h * y1 + q * z) / ly], [0, -h / ly, q / ly, (-h * y0 + q * z) / ly]], ext);
    }
    cil(m, x, y, z, h, r0, r1, ext) { return this._({ k: 3, m, c: [x, y, z], h, r0, r1: r1 === undefined ? r0 : r1 }, ext); }
  }

  /* ---------- cámaras ----------
     camSol lanza los rayos desde el sol hacia cada píxel de suelo: sirve para
     las sombras proyectadas usando el mismo dibujante. */
  const camIso = (S, cx, cy) => ({ r: R, u: U, f: F, S, cx, cy, est: 1, sol: false });
  function camSol(S, cx, cy, L) {
    return { r: R, u: [-A / SE, -A / SE, 0], f: [-L[0], -L[1], -L[2]], S, cx, cy, est: 1 / L[2], sol: true };
  }
  function proy(cam, p, out) {
    let x = p[0], y = p[1], z = p[2];
    if (cam.sol) { const k = z / cam.f[2]; x -= cam.f[0] * k; y -= cam.f[1] * k; z = 0; }
    out[0] = cam.cx + cam.S * (x - y) * A;
    out[1] = cam.cy - cam.S * (-(x + y) * SE * A + z * CE);
    return out;
  }
  const _q = [0, 0];
  function caja2D(p, cam, b) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const S = cam.S, e = cam.est;
    const mete = (c, ex, ey) => {
      proy(cam, c, _q);
      if (_q[0] - ex < x0) x0 = _q[0] - ex; if (_q[0] + ex > x1) x1 = _q[0] + ex;
      if (_q[1] - ey < y0) y0 = _q[1] - ey; if (_q[1] + ey > y1) y1 = _q[1] + ey;
    };
    if (p.k === 0) {
      if (cam.sol) { const r = Math.max(p.rad[0], p.rad[1], p.rad[2]) * S * e; mete(p.c, r, r); } else {
        let ex = 0, ey = 0;
        for (let i = 0; i < 3; i++) { const a = dot(p.ax[i], R) * p.rad[i], c = dot(p.ax[i], U) * p.rad[i]; ex += a * a; ey += c * c; }
        mete(p.c, Math.sqrt(ex) * S, Math.sqrt(ey) * S);
      }
    } else if (p.k === 1) { mete(p.a, p.ra * S * e, p.ra * S * e); mete(p.b, p.rb * S * e, p.rb * S * e); } else if (p.k === 2) { for (const v of p.v) mete(v, 0, 0); } else {
      mete(p.c, p.r0 * S, p.r0 * S * SE);
      mete([p.c[0], p.c[1], p.c[2] + p.h], p.r1 * S, p.r1 * S * SE);
    }
    b[0] = x0; b[1] = y0; b[2] = x1; b[3] = y1;
    return b;
  }

  /* ---------- dibujante: escribe profundidad (T) y primitiva visible (P) ---------- */
  const _b = [0, 0, 0, 0];
  function dibujar(prims, cam, W, H, T, P) {
    const { r, u, f, S, cx, cy } = cam;
    for (let n = 0; n < prims.length; n++) {
      const p = prims[n], id = n + 1;
      if (cam.sol && p.sinSombra) continue;
      caja2D(p, cam, _b);
      const i0 = Math.max(0, Math.floor(_b[0]) - 1), i1 = Math.min(W - 1, Math.ceil(_b[2]) + 1);
      const j0 = Math.max(0, Math.floor(_b[1]) - 1), j1 = Math.min(H - 1, Math.ceil(_b[3]) + 1);
      if (i0 > i1 || j0 > j1) continue;
      if (p.k === 0) {
        const a = p.ax, q = p.rad, c = p.c;
        const m0 = a[0][0] / q[0], m1 = a[0][1] / q[0], m2 = a[0][2] / q[0], m3 = a[1][0] / q[1], m4 = a[1][1] / q[1], m5 = a[1][2] / q[1], m6 = a[2][0] / q[2], m7 = a[2][1] / q[2], m8 = a[2][2] / q[2];
        const rx = m0 * r[0] + m1 * r[1] + m2 * r[2], ry = m3 * r[0] + m4 * r[1] + m5 * r[2], rz = m6 * r[0] + m7 * r[1] + m8 * r[2];
        const ux = m0 * u[0] + m1 * u[1] + m2 * u[2], uy = m3 * u[0] + m4 * u[1] + m5 * u[2], uz = m6 * u[0] + m7 * u[1] + m8 * u[2];
        const fx = m0 * f[0] + m1 * f[1] + m2 * f[2], fy = m3 * f[0] + m4 * f[1] + m5 * f[2], fz = m6 * f[0] + m7 * f[1] + m8 * f[2];
        const px = m0 * c[0] + m1 * c[1] + m2 * c[2], py = m3 * c[0] + m4 * c[1] + m5 * c[2], pz = m6 * c[0] + m7 * c[1] + m8 * c[2];
        const aa = fx * fx + fy * fy + fz * fz;
        for (let j = j0; j <= j1; j++) {
          const Y = (cy - j - 0.5) / S, w = j * W;
          for (let i = i0; i <= i1; i++) {
            const X = (i + 0.5 - cx) / S;
            const x = X * rx + Y * ux - px, y = X * ry + Y * uy - py, z = X * rz + Y * uz - pz;
            const b = x * fx + y * fy + z * fz, d = b * b - aa * (x * x + y * y + z * z - 1);
            if (d < 0) continue;
            const t = (-b - Math.sqrt(d)) / aa;
            if (t < T[w + i]) { T[w + i] = t; P[w + i] = id; }
          }
        }
      } else if (p.k === 1) {
        let { a, b, ra, rb } = p;
        const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], rr = ra - rb, mm = bx * bx + by * by + bz * bz, d2 = mm - rr * rr;
        const m2 = bx * f[0] + by * f[1] + bz * f[2], k2 = d2 - m2 * m2;
        for (let j = j0; j <= j1; j++) {
          const Y = (cy - j - 0.5) / S, w = j * W;
          for (let i = i0; i <= i1; i++) {
            const X = (i + 0.5 - cx) / S;
            const ox = X * r[0] + Y * u[0], oy = X * r[1] + Y * u[1], oz = X * r[2] + Y * u[2];
            const x = ox - a[0], y = oy - a[1], z = oz - a[2];
            const m1 = bx * x + by * y + bz * z, m3 = x * f[0] + y * f[1] + z * f[2], m5 = x * x + y * y + z * z;
            let t = LEJOS;
            if (d2 > 1e-9) {
              if (k2 > 1e-9) {
                const k1 = d2 * m3 - m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + m1 * rr * ra * 2 - mm * ra * ra, h = k1 * k1 - k0 * k2;
                if (h < 0) continue;
                const tt = (-Math.sqrt(h) - k1) / k2, yy = m1 - ra * rr + tt * m2;
                if (yy > 0 && yy < d2) t = tt;
              }
            }
            if (t === LEJOS) {
              const h1 = m3 * m3 - m5 + ra * ra;
              if (h1 > 0) t = -m3 - Math.sqrt(h1);
              const x2 = ox - b[0], y2 = oy - b[1], z2 = oz - b[2], m6 = x2 * f[0] + y2 * f[1] + z2 * f[2], hb = m6 * m6 - (x2 * x2 + y2 * y2 + z2 * z2) + rb * rb;
              if (hb > 0) { const t2 = -m6 - Math.sqrt(hb); if (t2 < t) t = t2; }
            }
            if (t < T[w + i]) { T[w + i] = t; P[w + i] = id; }
          }
        }
      } else if (p.k === 2) {
        const pl = p.pl, N = pl.length, nr = p._nr || (p._nr = new Float64Array(N)), nu = p._nu || (p._nu = new Float64Array(N)), nf = p._nf || (p._nf = new Float64Array(N));
        for (let q = 0; q < N; q++) { nr[q] = dot(pl[q], r); nu[q] = dot(pl[q], u); nf[q] = dot(pl[q], f); }
        for (let j = j0; j <= j1; j++) {
          const Y = (cy - j - 0.5) / S, w = j * W;
          for (let i = i0; i <= i1; i++) {
            const X = (i + 0.5 - cx) / S;
            let t0 = -LEJOS, t1 = LEJOS;
            for (let q = 0; q < N; q++) {
              const v = pl[q][3] - X * nr[q] - Y * nu[q], g = nf[q];
              if (g < -1e-7) { const t = v / g; if (t > t0) t0 = t; } else if (g > 1e-7) { const t = v / g; if (t < t1) t1 = t; } else if (v < 0) { t0 = LEJOS; break; }
              if (t0 >= t1) break;
            }
            if (t0 < t1 && t0 < T[w + i]) { T[w + i] = t0; P[w + i] = id; }
          }
        }
      } else {
        const c = p.c, h = p.h, r0 = p.r0, r1 = p.r1, k = (r1 - r0) / h, aa = f[0] * f[0] + f[1] * f[1] - k * k * f[2] * f[2];
        for (let j = j0; j <= j1; j++) {
          const Y = (cy - j - 0.5) / S, w = j * W;
          for (let i = i0; i <= i1; i++) {
            const X = (i + 0.5 - cx) / S;
            const x = X * r[0] + Y * u[0] - c[0], y = X * r[1] + Y * u[1] - c[1], z = X * r[2] + Y * u[2] - c[2];
            const q = r0 + k * z, b = x * f[0] + y * f[1] - k * f[2] * q, cc = x * x + y * y - q * q, d = b * b - aa * cc;
            let t = LEJOS;
            if (d >= 0 && Math.abs(aa) > 1e-9) {
              const s = Math.sqrt(d);
              for (let e = -1; e <= 1; e += 2) {
                const tt = (-b + e * s) / aa, zz = z + f[2] * tt;
                if (zz >= 0 && zz <= h && q + k * f[2] * tt >= 0 && tt < t) t = tt;
              }
            }
            if (r1 > 0) { const tt = (h - z) / f[2], xx = x + f[0] * tt, yy = y + f[1] * tt; if (tt < t && xx * xx + yy * yy <= r1 * r1) t = tt; }
            if (t < T[w + i]) { T[w + i] = t; P[w + i] = id; }
          }
        }
      }
    }
  }

  function normal(p, x, y, z, o) {
    if (p.k === 0) {
      const a = p.ax, q = p.rad, dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2];
      let nx = 0, ny = 0, nz = 0;
      for (let i = 0; i < 3; i++) { const e = a[i], v = (dx * e[0] + dy * e[1] + dz * e[2]) / (q[i] * q[i]); nx += e[0] * v; ny += e[1] * v; nz += e[2] * v; }
      const l = Math.hypot(nx, ny, nz) || 1; o[0] = nx / l; o[1] = ny / l; o[2] = nz / l;
    } else if (p.k === 1) {
      const { a, b, ra, rb } = p, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], rr = ra - rb, d2 = bx * bx + by * by + bz * bz - rr * rr;
      let dx = x - a[0], dy = y - a[1], dz = z - a[2];
      const yy = bx * dx + by * dy + bz * dz - ra * rr;
      if (d2 > 1e-9 && yy > 0 && yy < d2) { dx = dx * d2 - bx * yy; dy = dy * d2 - by * yy; dz = dz * d2 - bz * yy; } else if (yy > 0 && d2 > 1e-9) { dx = x - b[0]; dy = y - b[1]; dz = z - b[2]; }
      const l = Math.hypot(dx, dy, dz) || 1; o[0] = dx / l; o[1] = dy / l; o[2] = dz / l;
    } else if (p.k === 2) {
      let best = -1e9, bi = 0;
      for (let q = 0; q < p.pl.length; q++) { const e = p.pl[q], v = e[0] * x + e[1] * y + e[2] * z - e[3]; if (v > best) { best = v; bi = q; } }
      const e = p.pl[bi]; o[0] = e[0]; o[1] = e[1]; o[2] = e[2];
    } else {
      const zz = z - p.c[2];
      if (zz > p.h - 1e-4 && p.r1 > 0) { o[0] = 0; o[1] = 0; o[2] = 1; return; }
      const k = (p.r1 - p.r0) / p.h, dx = x - p.c[0], dy = y - p.c[1], l = Math.hypot(dx, dy) || 1, q = Math.hypot(1, k);
      o[0] = dx / l / q; o[1] = dy / l / q; o[2] = -k / q;
    }
  }

  /* ---------- tramas para mezclar tonos ---------- */
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const PT = [12, 5, 6, 13, 4, 0, 1, 7, 11, 3, 2, 8, 15, 10, 9, 14].map((v) => (v + 0.5) / 16);
  const trama = (tipo, i, j) => (tipo === 'puntos' ? PT[((i + ((j >> 2) & 1) * 2) & 3) + (j & 3) * 4] : B4[(i & 3) + (j & 3) * 4]);

  /* ==========================================================================
     PINTAR: de formas a píxeles con volumen, textura, sombra y contorno.
     o = { prims, W, H, cam, est (estilo de dibujo), amb (ambiente), suelo, sellos, luces, sprite }
     ======================================================================== */
  const _n = [0, 0, 0];
  function pintar(o) {
    const { prims, W, H, cam, est, amb } = o, N = W * H, S = cam.S;
    const T = new Float32Array(N).fill(LEJOS), P = new Uint16Array(N);
    dibujar(prims, cam, W, H, T, P);
    const g = { W, H, T, P, prims, est, amb, cam, sprite: !!o.sprite,
      NX: new Float32Array(N), NY: new Float32Array(N), NZ: new Float32Array(N),
      Mt: new Uint8Array(N), D: new Float32Array(N), Ob: new Uint16Array(N), Em: new Uint8Array(N), I: new Float32Array(N),
      Bo: new Uint8Array(N), Bm: new Uint8Array(N), Ls: null, agua: [] };
    const { NX, NY, NZ, Mt, D, Ob, Em, I, Bo, Bm } = g, L = amb.L;
    const C = { S, det: est.detalle, lad: est.ladrillo, est, amb, noche: amb.noche };
    const sueloFn = o.suelo, tx = J.tx, fz = F[2];

    /* sombras proyectadas por el sol o la luna */
    let ST = null, sc = null, SW = 0, SH = 0;
    if (!o.sprite && amb.sombras && est.sombras !== false) {
      const mg = Math.ceil(S * 3.5), e = 1;
      SW = W + mg * 2; SH = H + mg * 2;
      sc = camSol(S * e, cam.cx + mg, cam.cy + mg, L);
      ST = new Float32Array(SW * SH).fill(LEJOS);
      dibujar(prims, sc, SW, SH, ST, new Uint16Array(SW * SH));
    }
    const lz = -1 / L[2];

    for (let j = 0; j < H; j++) {
      const Y = (cam.cy - j - 0.5) / S;
      for (let i = 0; i < W; i++) {
        const q = j * W + i, X = (i + 0.5 - cam.cx) / S;
        const ox = X * R[0] + Y * U[0], oy = X * R[1] + Y * U[1], oz = Y * U[2];
        let t = T[q], pr = null;
        if (sueloFn) { const ts = -oz / fz; if (ts <= t) { t = T[q] = ts; P[q] = 0; } else pr = prims[P[q] - 1]; } else { if (!P[q]) continue; pr = prims[P[q] - 1]; }
        const x = ox + F[0] * t, y = oy + F[1] * t, z = oz + F[2] * t;
        tx.d = 0; tx.m = -1; tx.e = 0;
        let nx = 0, ny = 0, nz = 1, m, bajo = 0;
        if (pr) {
          normal(pr, x, y, z, _n); nx = _n[0]; ny = _n[1]; nz = _n[2]; m = pr.m; Ob[q] = pr.obj; Em[q] = pr.emis ? 1 : 0;
          if (pr.tx) J.textura(pr, x, y, z, nx, ny, nz, C); if (pr.bajo) bajo = 0.15;
        } else { Ob[q] = 0; sueloFn(x, y, C); m = M.cesped; bajo = 0.15; if (tx.agua) { g.agua.push(q); tx.agua = 0; } }
        if (tx.m >= 0) m = tx.m;
        if (tx.e) Em[q] = 1;
        if (amb.nieve && !o.sprite && !Em[q] && nz > 0.5 && m !== M.agua && !(pr && pr.sinNieve)) {
          const nn = fbm(x * 1.3 + 4, y * 1.3 + z);
          if (pr ? nn > 0.3 - nz * 0.1 : nn > 0.34) { m = M.nieve; tx.d *= 0.35; }
        }
        NX[q] = nx; NY[q] = ny; NZ[q] = nz; Mt[q] = m; D[q] = tx.d;
        /* luz directa + sombra arrojada */
        let l = nx * L[0] + ny * L[1] + nz * L[2]; if (l < 0) l = 0;
        if (ST && l > 0) {
          const bx = x + nx * 0.05, by = y + ny * 0.05, bz = z + nz * 0.05, k = bz * lz;
          const gx = bx + L[0] * k, gy = by + L[1] * k;
          const a = sc.cx + sc.S * (gx - gy) * A, b = sc.cy + sc.S * (gx + gy) * SE * A;
          const ai = a | 0, bi = b | 0;
          if (est.sombraSuave) {
            let s = 0;
            for (let e = 0; e < 5; e++) {
              const aa = ai + [0, 2, -2, 0, 0][e], bb = bi + [0, 0, 0, 1, -1][e];
              if (aa >= 0 && bb >= 0 && aa < SW && bb < SH && ST[bb * SW + aa] < k - 0.06) s++;
            }
            l *= 1 - s / 5;
          } else if (ai >= 0 && bi >= 0 && ai < SW && bi < SH && ST[bi * SW + ai] < k - 0.06) l = 0;
        }
        let e = amb.amb * (0.74 + 0.26 * nz) + amb.dif * l;
        if (pr && est.brillo && (m === M.metal || m === M.oro || m === M.agua)) {
          const hx = L[0] - F[0], hy = L[1] - F[1], hz = L[2] - F[2], hl = Math.hypot(hx, hy, hz), s = (nx * hx + ny * hy + nz * hz) / hl;
          if (s > 0) e += Math.pow(s, 14) * est.brillo;
        }
        I[q] = e - bajo;
      }
    }

    /* oclusión: oscurece rincones y el contacto con el suelo */
    if (est.oclusion) {
      const rr = Math.max(1, Math.round(S * 0.2)), dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], esc = 1 / S;
      const paso = o.sprite ? 1 : 2;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i; if (T[q] === LEJOS) continue;
        let oc = 0;
        for (let d = 0; d < 8; d++) for (let s = 1; s <= paso; s++) {
          const dx = Math.round(dirs[d][0] * rr * s / paso), dy = Math.round(dirs[d][1] * rr * s / paso), a = i + dx, b = j + dy;
          if (a < 0 || b < 0 || a >= W || b >= H) continue;
          const w = b * W + a, dt = T[w] - T[q]; if (T[w] === LEJOS || dt > 0.8 || dt < -0.8) continue;
          const vx = dx * esc * R[0] - dy * esc * U[0] + F[0] * dt, vy = dx * esc * R[1] - dy * esc * U[1] + F[1] * dt, vz = -dy * esc * U[2] + F[2] * dt;
          const l = Math.hypot(vx, vy, vz) || 1, c = (vx * NX[q] + vy * NY[q] + vz * NZ[q]) / l;
          if (c > 0.25) oc += (c - 0.25) * Math.max(0, 1 - l / 0.6);
        }
        I[q] -= oc / paso * 0.16 * est.oclusion;
      }
    }

    if (o.sellos) sellar(g, o.sellos);

    /* contornos y brillos de arista */
    const cont = est.contorno, gr = est.grosor || 1, banda = 1 / est.bandas;
    if (cont !== 'no' || est.arista) {
      const vec = [1, -1, W, -W];
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const q = j * W + i, ob = Ob[q], tq = T[q], hay = tq !== LEJOS;
        for (let d = 0; d < 4; d++) {
          if ((d === 0 && i === W - 1) || (d === 1 && i === 0) || (d === 2 && j === H - 1) || (d === 3 && j === 0)) continue;
          const w = q + vec[d]; if (T[w] === LEJOS) continue;
          if (Ob[w] !== ob || !hay) {
            if (cont !== 'no' && Ob[w] && (!ob || !hay || T[w] < tq) && !(P[w] && prims[P[w] - 1].sinBorde)) { Bo[q] = 1; Bm[q] = Mt[w]; }
          } else if (ob || o.sprite) {
            const dt = tq - T[w];
            if (dt > est.umbral && cont !== 'no' && P[q] && P[w] && prims[P[q] - 1].par !== prims[P[w] - 1].par) { if (!Bo[q]) Bo[q] = 2; } else if (est.arista && d === 2 && NZ[q] > 0.8 && NZ[w] < 0.6 && dt < 0.2 && dt > -0.2) D[q] += est.arista / (est.detalle || 1);
          }
        }
      }
      if (cont !== 'no' && gr > 1) {      // contorno grueso: se ensancha un píxel más
        const B2 = Bo.slice();
        for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
          const q = j * W + i; if (B2[q]) continue;
          for (let d = 0; d < 4; d++) { const w = q + vec[d]; if (B2[w] === 1 && (Ob[q] === 0 || T[q] === LEJOS)) { Bo[q] = 1; Bm[q] = Bm[w]; break; } }
        }
      }
    }

    /* luces puntuales (antorchas, ventanas, hogueras) */
    if (o.luces && o.luces.length && amb.antorchas) {
      g.Ls = new Float32Array(N);
      for (const lu of o.luces) {
        const ra = lu.r * S; proy(cam, [lu.x, lu.y, lu.z], _q);
        const i0 = Math.max(0, (_q[0] - ra) | 0), i1 = Math.min(W - 1, (_q[0] + ra) | 0), j0 = Math.max(0, (_q[1] - ra) | 0), j1 = Math.min(H - 1, (_q[1] + ra) | 0);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const q = j * W + i, X = (i + 0.5 - cam.cx) / S, Y = (cam.cy - j - 0.5) / S, t = T[q]; if (t === LEJOS) continue;
          const dx = lu.x - (X * R[0] + Y * U[0] + F[0] * t), dy = lu.y - (X * R[1] + Y * U[1] + F[1] * t), dz = lu.z - (Y * U[2] + F[2] * t), d = Math.hypot(dx, dy, dz);
          if (d > lu.r) continue;
          const c = (dx * NX[q] + dy * NY[q] + dz * NZ[q]) / (d || 1), k = 1 - d / lu.r;
          g.Ls[q] += lu.i * k * k * (0.3 + 0.7 * Math.max(0, c));
        }
      }
    }
    return g;
  }

  /* sellos: briznas, flores y piedrecitas dibujadas píxel a píxel */
  function sellar(g, sellos) {
    const { W, H, T, Mt, D, NX, NY, NZ, Ob, cam } = g, S = cam.S;
    const pon = (i, j, t, m, d) => {
      if (i < 0 || j < 0 || i >= W || j >= H) return; const q = j * W + i;
      if (T[q] < t - 0.12 || Ob[q]) return; Mt[q] = m; D[q] = d; NX[q] = 0; NY[q] = 0; NZ[q] = 1;
    };
    for (const s of sellos) {
      proy(cam, [s.x, s.y, 0], _q); const i = _q[0] | 0, j = _q[1] | 0, t = s.x * F[0] + s.y * F[1], e = S * (s.s || 1);
      if (s.t === 'brizna') {
        const n = 3, a = Math.max(1, Math.round(e * 0.12));
        for (let b = 0; b < n; b++) { const al = Math.max(1, Math.round(a * [0.8, 1.5, 1][b])), bx = i + (b - 1) * Math.max(1, Math.round(e * 0.05)) * 1; for (let k = 0; k < al; k++) pon(bx + (k > al * 0.6 ? b - 1 : 0), j - k, t, s.m, k === al - 1 && !g.est.brizna ? 0.22 : g.est.brizna || -0.1); }
      } else if (s.t === 'flor') {
        const a = Math.max(1, Math.round(e * 0.12)), r = Math.max(0, Math.round(e * 0.045));
        for (let k = 0; k < a; k++) pon(i, j - k, t, M.hoja, -0.05);
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) <= r) pon(i + x, j - a - r + y, t, r && !x && !y ? M.oro : s.m, 0.12);
        if (!r) pon(i, j - a, t, s.m, 0.15);
      } else if (s.t === 'china') {
        const r = Math.max(1, Math.round(e * 0.07 * (s.k || 1)));
        for (let y = 0; y < Math.max(1, r); y++) for (let x = -r + (y ? 0 : 1); x < r; x++) pon(i + x, j - y, t, s.m, y === r - 1 ? 0.18 : -0.08);
        for (let x = -r; x <= r; x++) pon(i + x, j + 1, t, Mt[lim(j + 1, 0, H - 1) * W + lim(i + x, 0, W - 1)], -0.2);
      } else if (s.t === 'mancha') {
        const r = Math.max(1, Math.round(e * (s.k || 0.2)));
        for (let y = -r; y <= r; y++) for (let x = -r * 2; x <= r * 2; x++) if (x * x / 4 + y * y < r * r * (0.6 + 0.6 * h2(x + i, y + j))) pon(i + x, j + y, t, s.m, -0.05 + h2(x + j, y) * 0.1);
      }
    }
  }

  /* de intensidades a colores finales. f = parpadeo de las antorchas */
  function colorear(g, f) {
    const { W, H, T, Mt, D, I, Bo, Bm, Em, Ls, est, amb } = g, N = W * H, out = new Uint32Array(N);
    const K = g.sprite ? est.bandasPj || est.bandas : est.bandas, ramp = g.sprite ? amb.rampasPj : amb.rampas;
    const ti = g.sprite ? [1, 1, 1] : amb.tinte, lu = amb.luzColor, tr = est.tramado, tt = est.tipoTrama, puntos = tt === 'puntos', suave = est.luz === 'hd', det = est.detalle || 1;
    const neg = hexRgb(est.colorContorno || '#1a1420'), nb = amb.niebla, Kf = amb.fondoNiebla;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, b = Bo[q];
      if (T[q] === LEJOS && b !== 1) continue;
      const th = trama(tt, i, j) - 0.5;
      let s = Ls ? Ls[q] * f : 0; if (!suave && s > 0) s = Math.max(0, Math.round(s * 5 + th * 0.9) / 5);
      const c = s > 1 ? 1 : s;
      let r, gg, bb;
      if (b === 1) {
        if (est.contorno === 'negro') { r = neg[0]; gg = neg[1]; bb = neg[2]; } else { const w = ramp[Bm[q]]; r = w[0] * 0.62; gg = w[1] * 0.6; bb = w[2] * 0.72; }
      } else {
        const m = Mt[q];
        if (Em[q]) { const w = ramp[m], k = (K - 1) * 3; r = w[k]; gg = w[k + 1]; bb = w[k + 2]; if (!g.sprite) { out[q] = u32(r, gg, bb); continue; } } else {
          let e = I[q] + D[q] * det + s * 0.4; if (b === 2) e -= est.lineaInterior;
          let k = Math.floor(e * K + (puntos && e * K > 1.25 ? 0 : th * tr)); k = k < 0 ? 0 : k >= K ? K - 1 : k; k *= 3;
          const w = ramp[m]; r = w[k]; gg = w[k + 1]; bb = w[k + 2];
        }
      }
      r *= ti[0] * (1 - c) + lu[0] * c * 1.08; gg *= ti[1] * (1 - c) + lu[1] * c * 1.08; bb *= ti[2] * (1 - c) + lu[2] * c * 1.08;
      if (nb && !g.sprite) { let a = nb * lim(1 - j / H * 1.25, 0, 1) * (1 - c * 0.6); if (!suave) a = Math.round(a * 8 + th) / 8; if (a > 0) { r = mezcla(r, Kf[0], a); gg = mezcla(gg, Kf[1], a); bb = mezcla(bb, Kf[2], a); } }
      out[q] = u32(r > 255 ? 255 : r, gg > 255 ? 255 : gg, bb > 255 ? 255 : bb);
    }
    return out;
  }

  /* ---------- sprite: un personaje u objeto suelto, listo para copiar ---------- */
  function sprite(mod, S, est, amb, conSombra) {
    const pr = mod.p, cam = camIso(S, 0, 0), b = [0, 0, 0, 0]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pr) { caja2D(p, cam, b); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    const ox = Math.ceil(-x0) + 3, oy = Math.ceil(-y0) + 3, W = Math.ceil(x1) + ox + 3, H = Math.ceil(y1) + oy + 3;
    cam.cx = ox; cam.cy = oy;
    const g = pintar({ prims: pr, W, H, cam, est, amb, sprite: true });
    /* ojos y bocas: píxeles colocados a mano sobre la cara */
    for (const m of mod.marcas) {
      const v = -(m.n[0] * F[0] + m.n[1] * F[1] + m.n[2] * F[2]); if (v < 0.18) continue;
      proy(cam, m.p, _q); const t = m.p[0] * F[0] + m.p[1] * F[1] + m.p[2] * F[2];
      const i = Math.round(_q[0] - m.w / 2), j = Math.round(_q[1] - m.h / 2);
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        const q = (j + y) * W + i + x; if (T_ok(g, q, t)) { g.Mt[q] = m.m; g.I[q] = m.i; g.D[q] = 0; g.Bo[q] = 0; if (m.e) g.Em[q] = 1; }
      }
    }
    const col = colorear(g, 1), z = g.T;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {   // el contorno hereda la profundidad del vecino
      const q = j * W + i; if (z[q] === LEJOS && col[q]) { let t = LEJOS; if (i) t = Math.min(t, z[q - 1] === LEJOS ? LEJOS : z[q - 1]); if (i < W - 1) t = Math.min(t, z[q + 1]); if (j) t = Math.min(t, z[q - W]); if (j < H - 1) t = Math.min(t, z[q + W]); g.D[q] = t === LEJOS ? 0 : t; } else g.D[q] = z[q];
    }
    const sp = { W, H, ox, oy, col, z: g.D, em: g.Em, nx: null };
    if (est.luz === 'hd') { sp.nx = g.NX; sp.ny = g.NY; sp.nz = g.NZ; }
    if (conSombra !== false) {
      const c = camSol(S, 0, 0, amb.L); x0 = 1e9; y0 = 1e9; x1 = -1e9; y1 = -1e9;
      for (const p of pr) { caja2D(p, c, b); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
      const sx = Math.ceil(-x0) + 1, sy = Math.ceil(-y0) + 1, w = Math.ceil(x1) + sx + 1, h = Math.ceil(y1) + sy + 1;
      c.cx = sx; c.cy = sy; const t = new Float32Array(w * h).fill(LEJOS), p = new Uint16Array(w * h);
      dibujar(pr, c, w, h, t, p);
      for (let q = 0; q < p.length; q++) if (t[q] > 0.02) p[q] = 0;
      sp.so = { W: w, H: h, ox: sx, oy: sy, p };
    }
    return sp;
  }
  const T_ok = (g, q, t) => q >= 0 && q < g.T.length && g.T[q] !== LEJOS && g.T[q] > t - 0.16;

  Object.assign(J, { A, CE, SE, R, U, F, LEJOS, M, NOMBRES, Modelo, camIso, camSol, proy, pintar, colorear, sprite, rampa, hexRgb, rgbHex, rgbLab, labRgb, hexU, u32,
    lim, mezcla, azar, h2, ruido, fbm, dot, trama, tx: { d: 0, m: -1, e: 0, agua: 0 } });
})(globalThis.Juego = globalThis.Juego || {});
