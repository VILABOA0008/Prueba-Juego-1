/* Vuelve a crear las miniaturas de img/ después de cambiar un estilo:
     node herramientas/generar-imagenes.js             (todas)
     node herramientas/generar-imagenes.js comic        (Cómic y todas sus combinaciones)
     node herramientas/generar-imagenes.js comic-mini   (solo esa combinación)  */
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
for (const f of ['motor', 'texturas', 'lienzo', 'figuras', 'construcciones', 'estilos', 'mundo', 'interfaz', 'iconos', 'combate', 'castillo', 'tecnologias']) require(path.join(raiz, 'js', f + '.js'));
const J = globalThis.Juego, png = require('./png.js'), pide = process.argv.slice(2), todos = Object.keys(J.ESTILOS);
/* pedir un estilo o un tipo incluye también sus combinaciones */
const ids = pide.length ? [...new Set(pide.flatMap((p) => (p.includes('-') ? [p] : [p, ...todos.filter((id) => id.split('-').includes(p))])))] : todos;

/* en combate se busca un instante con el héroe a mitad de tajo y sin nadie delante */
function buena(e) { const h = e.h; if (h.an !== 'atacar' || h.ta < 0.5 || h.ta > 0.66) return -1; let p = 10; for (const o of e.ent) { if (o === h || o.hp <= 0) continue; const dx = (o.x - o.y) - (h.x - h.y), dy = (o.x + o.y) - (h.x + h.y); if (o.malo && Math.hypot(o.x - h.x, o.y - h.y) < 1.7) p += 1.5; if (dy > 0 && dy < 3 && Math.abs(dx) < 1.3) p -= 4; } return p; }
fs.mkdirSync(path.join(raiz, 'img'), { recursive: true });
for (const id of ids) {
  if (!J.ESTILOS[id]) { console.error('No existe el estilo', id); process.exitCode = 1; continue; }
  const c = J.combina(id, null, 'propio');
  for (const [v, K] of [['combate', J.Combate], ['castillo', J.Castillo], ['tecnologias', J.Tecnologias]]) {
    let e = new K(c); const n = v === 'combate' ? 240 : v === 'castillo' ? 60 : 12; let mejor = -1, cuando = n;
    if (v === 'combate') { for (let i = 1; i <= n; i++) { e.paso(1 / 30); const p = buena(e); if (p > mejor) { mejor = p; cuando = i; } } e = new K(c); }
    for (let i = 0; i < cuando; i++) e.paso(1 / 30); if (e.ent) for (const o of e.ent) o.flash = 0; const L = e.pinta(); fs.writeFileSync(path.join(raiz, 'img', v + '-' + id + '.png'), png(L.pix, L.W, L.H, 1));
  }
  console.log('Listo:', id);
}
