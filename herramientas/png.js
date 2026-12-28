/* Guarda una imagen PNG sin dependencias (solo Node). */
const zlib = require('zlib');
const T = new Int32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = (b) => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const trozo = (t, d) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), x = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(x)); return Buffer.concat([l, x, c]); };
const paeth = (a, b, c) => { const p = a + b - c, x = Math.abs(p - a), y = Math.abs(p - b), z = Math.abs(p - c); return x <= y && x <= z ? a : y <= z ? b : c; };
/* elige en cada fila el filtro que deja los números más pequeños (se comprime mejor) */
function filtra(px, w, h, n) {
  const fila = w * n, out = Buffer.alloc(h * (fila + 1)), f = [0, 1, 2, 3, 4].map(() => Buffer.alloc(fila));
  for (let j = 0; j < h; j++) {
    let mejor = 0, menos = Infinity;
    for (let k = 0; k < 5; k++) { let s = 0; for (let i = 0; i < fila; i++) { const q = j * fila + i, a = i >= n ? px[q - n] : 0, b = j ? px[q - fila] : 0, c = i >= n && j ? px[q - fila - n] : 0, v = (px[q] - (k === 0 ? 0 : k === 1 ? a : k === 2 ? b : k === 3 ? (a + b) >> 1 : paeth(a, b, c))) & 255; f[k][i] = v; s += v < 128 ? v : 256 - v; } if (s < menos) { menos = s; mejor = k; } }
    out[j * (fila + 1)] = mejor; f[mejor].copy(out, j * (fila + 1) + 1);
  }
  return out;
}
const llano = (px, w, h, n) => { const out = Buffer.alloc(h * (w * n + 1)); for (let j = 0; j < h; j++) px.copy(out, j * (w * n + 1) + 1, j * w * n, (j + 1) * w * n); return out; };
const aprieta = (b) => zlib.deflateSync(b, { level: 9, memLevel: 9 });
module.exports = function (pix, W, H, esc) {
  esc = esc || 1; const w = W * esc, h = H * esc, src = new Uint8Array(pix.buffer, pix.byteOffset, pix.byteLength), px = Buffer.alloc(w * h * 3), pal = new Map();
  for (let j = 0, o = 0; j < h; j++) { const f = Math.floor(j / esc) * W; for (let i = 0; i < w; i++) { const q = (f + Math.floor(i / esc)) * 4; px[o++] = src[q]; px[o++] = src[q + 1]; px[o++] = src[q + 2]; } }
  for (let q = 0; q < px.length && pal.size <= 256; q += 3) { const c = px[q] << 16 | px[q + 1] << 8 | px[q + 2]; if (!pal.has(c)) pal.set(c, pal.size); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; const cab = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), fin = trozo('IEND', Buffer.alloc(0));
  if (pal.size <= 256) {   // pocos colores: se guarda con paleta y ocupa mucho menos
    ih[9] = 3; const id = Buffer.alloc(w * h), p = Buffer.alloc(pal.size * 3); for (let q = 0; q < id.length; q++) id[q] = pal.get(px[q * 3] << 16 | px[q * 3 + 1] << 8 | px[q * 3 + 2]); for (const [c, n] of pal) { p[n * 3] = c >> 16; p[n * 3 + 1] = c >> 8 & 255; p[n * 3 + 2] = c & 255; }
    return Buffer.concat([cab, trozo('IHDR', ih), trozo('PLTE', p), trozo('IDAT', aprieta(llano(id, w, h, 1))), fin]);
  }
  const a = aprieta(llano(px, w, h, 3)), b = aprieta(filtra(px, w, h, 3)); return Buffer.concat([cab, trozo('IHDR', ih), trozo('IDAT', a.length < b.length ? a : b), fin]);
};
