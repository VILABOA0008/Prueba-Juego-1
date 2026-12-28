/* APP: conecta el motor con la página (visor, comparador, cuadrícula y selección). */
(function (J) {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const VISTAS = { combate: ['Combate', J.Combate], castillo: ['Castillo', J.Castillo], tecnologias: ['Tecnologías', J.Tecnologias] };
  const TACTIL = matchMedia('(hover: none)').matches;
  const AYUDA = TACTIL ? { combate: 'El combate se juega solo. Para llevar tú al héroe, toca el suelo o un enemigo.', castillo: 'Toca un edificio, un cultivo o un árbol para ver qué es.', tecnologias: 'Toca una mejora iluminada y pulsa Investigar: la maqueta de la derecha crece con cada una.' } : { combate: 'El combate se juega solo. Para llevar tú al héroe, haz clic en el suelo o en un enemigo, o usa WASD y espacio.', castillo: 'Pasa el ratón por encima de los edificios, cultivos o árboles para ver qué son.', tecnologias: 'Haz clic en una mejora iluminada y pulsa Investigar: la maqueta de la derecha crece con cada una.' };
  const E = J.ESTILOS, hay = (id) => Object.prototype.hasOwnProperty.call(E, id), CONT = { no: 'Sin contorno', selectivo: 'Del color de cada cosa', negro: 'Negro' };
  const guarda = { lee(k, d) { try { return JSON.parse(localStorage.getItem('castillo.' + k)) || d; } catch (e) { return d; } }, pon(k, v) { try { localStorage.setItem('castillo.' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: no pasa nada */ } } };

  /* estilo guarda la combinación entera: 'acogedor', 'acogedor-mini' o solo 'mini' */
  const est = { modo: 'ver', vista: 'castillo', estilo: 'medieval-clasico', colores: '', amb: 'propio', b: 'medieval-clasico', c: 'medieval-luces' };
  let favs = guarda.lee('favoritos', []), pausa = matchMedia('(prefers-reduced-motion: reduce)').matches, zoom = 1, tec = null;
  if (!Array.isArray(favs)) favs = [];

  /* ---------- la dirección guarda lo que estás viendo, para compartirlo ---------- */
  function leeHash() { const p = new URLSearchParams(location.hash.slice(1)), v = (k, d, ok) => { const q = p.get(k); return q !== null && ok(q) ? q : d; }; est.modo = v('modo', est.modo, (q) => ['ver', 'comparar', 'todos', 'seleccion'].includes(q)); est.vista = v('vista', est.vista, (q) => ['combate', 'castillo', 'tecnologias'].includes(q)); est.estilo = v('estilo', est.estilo, hay); est.colores = v('colores', '', hay); est.amb = v('ambiente', 'propio', (q) => J.ORDEN_AMB.includes(q)); est.b = v('izq', est.b, hay); est.c = v('der', est.c, hay); }
  function ponHash() { const p = new URLSearchParams(); p.set('modo', est.modo); p.set('vista', est.vista); if (est.modo === 'comparar') { p.set('izq', est.b); p.set('der', est.c); } else { p.set('estilo', est.estilo); if (est.colores) p.set('colores', est.colores); } if (est.amb !== 'propio') p.set('ambiente', est.amb); history.replaceState(null, '', '#' + p); }

  /* ---------- escenas, con una pequeña memoria para cambiar al instante ---------- */
  const memo = new Map();
  function escena(vista, dib, col, amb, quien) {
    const k = [vista, dib, col, amb, quien].join('|'); let s = memo.get(k); if (s) { memo.delete(k); memo.set(k, s); } else { const c = J.combina(dib, col || null, amb); s = vista === 'tecnologias' ? new J.Tecnologias(c, tec) : new VISTAS[vista][1](c); if (vista !== 'tecnologias') for (let i = 0; i < 24; i++) s.paso(1 / 30); memo.set(k, s); if (memo.size > 9) memo.delete(memo.keys().next().value); } return s;
  }

  class Pantalla {
    constructor(el, quien) {
      this.el = el; this.cv = $('canvas', el); this.cx = this.cv.getContext('2d'); this.quien = quien; this.off = document.createElement('canvas'); this.ox = this.off.getContext('2d'); this.clave = ''; this.s = null; this.m = [0.5, 0.5]; this.salta = 0;
      el.addEventListener('pointermove', (e) => { const p = this.punto(e); this.m = p.rel; if (this.s && this.s.mueve) this.s.mueve(p.x, p.y); });
      el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && this.s && this.s.mueve) this.s.mueve(null); });
      el.addEventListener('pointerdown', (e) => { if (!this.s || e.target.closest('button')) return; const p = this.punto(e); if (e.pointerType === 'touch' && this.s.mueve) this.s.mueve(p.x, p.y); this.s.clic(p.x, p.y); if (est.vista === 'tecnologias') tec = this.s.estado; if (pausa) this.dibuja(0); });
      const T = { ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba', ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', Space: 'golpe', Enter: 'golpe' };
      const tecla = (si) => (e) => { const k = T[e.code]; if (!k || !this.s || !this.s.tecla || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (si && e.repeat && est.vista === 'tecnologias' && k === 'golpe') return; this.s.tecla(k, si); if (est.vista === 'tecnologias') tec = this.s.estado; if (pausa) this.dibuja(0); };
      el.addEventListener('keydown', tecla(true)); el.addEventListener('keyup', tecla(false)); el.addEventListener('blur', () => { if (this.s && this.s.teclas) this.s.teclas = {}; });
    }
    vent() { const z = this.quien === 'a' ? zoom : 1, W = this.s.W, H = this.s.H, w = W / z, h = H / z; return { x: Math.round(this.m[0] * (W - w)), y: Math.round(this.m[1] * (H - h)), w, h }; }
    punto(e) { const r = this.cv.getBoundingClientRect(), W = this.s ? this.s.W : 16, H = this.s ? this.s.H : 9, k = Math.min(r.width / W, r.height / H), x = J.lim((e.clientX - r.left - (r.width - W * k) / 2) / (W * k), 0, 0.9999), y = J.lim((e.clientY - r.top - (r.height - H * k) / 2) / (H * k), 0, 0.9999), v = this.s ? this.vent() : { x: 0, y: 0, w: 1, h: 1 }; return { rel: [x, y], x: v.x + x * v.w, y: v.y + y * v.h }; }
    pon(vista, dib, col, amb) {
      const k = [vista, dib, col, amb].join('|'); if (k === this.clave) return; this.clave = k; this.el.classList.add('cargando');
      /* se deja pintar el aviso antes de ponerse a calcular */
      requestAnimationFrame(() => setTimeout(() => { if (this.clave !== k) return; try { this.s = escena(vista, dib, col, amb, this.quien); this.dibuja(0); } catch (err) { console.error(err); avisa('No se ha podido dibujar esta escena'); } this.el.classList.remove('cargando'); }, 0));
    }
    olvida() { for (const k of memo.keys()) if (k === this.clave + '|' + this.quien) memo.delete(k); this.clave = ''; }
    dibuja(dt) {
      const s = this.s; if (!s) return 0; const t0 = performance.now(); if (dt) s.paso(dt); const L = s.pinta();
      if (this.off.width !== L.W || this.off.height !== L.H) { this.off.width = L.W; this.off.height = L.H; this.img = null; } if (!this.img || this.img.data.buffer !== L.pix.buffer) this.img = new ImageData(new Uint8ClampedArray(L.pix.buffer), L.W, L.H); this.ox.putImageData(this.img, 0, 0);
      /* ampliación entera y después ajuste suave: los píxeles quedan todos iguales */
      const r = this.cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, e = J.lim(Math.ceil(Math.min(r.width / L.W, r.height / L.H) * dpr - 0.02), 1, 8), w = L.W * e, h = L.H * e; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } this.cx.imageSmoothingEnabled = false; const v = this.vent(), ti = L.tiembla || [0, 0]; if (ti[0] || ti[1]) { this.cx.fillStyle = '#000'; this.cx.fillRect(0, 0, w, h); } this.cx.drawImage(this.off, v.x, v.y, v.w, v.h, ti[0] * e, ti[1] * e, w, h); return performance.now() - t0;
    }
  }
  const PA = new Pantalla($('#escena-a'), 'a'), PB = new Pantalla($('#escena-b'), 'b'), PC = new Pantalla($('#escena-c'), 'c');
  let ult = performance.now();
  function bucle(t) {
    requestAnimationFrame(bucle); const dt = Math.min(0.06, (t - ult) / 1000); if (dt < 0.026) return; ult = t; if (document.hidden) return; if (est.modo === 'ver') muestra(t / 1000); if (pausa) return;
    if (est.modo === 'ver') PA.dibuja(dt); else if (est.modo === 'comparar') { PB.dibuja(dt); PC.dibuja(dt); }
  }

  /* ---------- piezas de la página ---------- */
  let tAv; function avisa(s) { const a = $('#aviso'); a.textContent = s; a.classList.add('si'); clearTimeout(tAv); tAv = setTimeout(() => a.classList.remove('si'), 2200); }
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const foto = (v, id) => `img/${v}-${id}.png`;
  /* los dos ejes que se combinan: 8 estilos (más «sin estilo») y 4 tipos de pixel art (más el original) */
  const ESTILOS = [...J.ORDEN.estilo, 'neutro'], TIPOS = ['', ...J.ORDEN.tipo], nomE = (e) => (e === 'neutro' ? 'Sin estilo' : E[e].nombre), nomT = (t) => (t ? E[t].nombre : 'Original');
  const op = (v, n, sel, no) => `<option value="${v}"${v === sel ? ' selected' : ''}${no ? ' disabled' : ''}>${n}</option>`;
  const opEstilo = (sel) => ESTILOS.map((e) => op(e, nomE(e), sel)).join(''), opTipo = (sel, estilo) => TIPOS.map((t) => op(t, nomT(t), sel, !t && estilo === 'neutro')).join('');
  const opColores = (sel) => op('', 'Los suyos', sel) + [['Estilos', J.ORDEN.estilo], ['Tipos de pixel art', J.ORDEN.tipo]].map(([n, l]) => `<optgroup label="${n}">${l.map((id) => op(id, E[id].nombre, sel)).join('')}</optgroup>`).join('');
  const mini = (id, texto) => `<button class="mini" data-estilo="${id}"><img src="${foto(est.vista, id)}" alt="" loading="lazy"><span>${texto}</span></button>`;
  const altura = (id) => Math.round(E[id].dib.tw * J.A * E[id].dib.prop.alto * 1.12 * J.CE);
  const esfuerzo = (n) => ['', 'Muy bajo', 'Bajo', 'Medio', 'Alto', 'Muy alto'][n];

  function ficha() {
    const e = E[est.estilo], d = e.dib, c = J.combina(est.estilo, est.colores || null, est.amb), hx = c.amb.hex, tonos = ['cesped', 'hoja', 'hoja2', 'camino', 'cultivo', 'piedra', 'piedra2', 'madera', 'madera2', 'tejado', 'tejado2', 'yeso', 'agua', 'piel', 'heroe', 'capa', 'enemigo', 'oro'];
    $('#ficha').innerHTML = `<canvas id="muestra" role="img" aria-label="Personajes de este estilo"></canvas><h2>${e.nombre}</h2><p class="lema">${e.lema}</p>${e.tipo ? `<p><b>Del estilo:</b> ${e.txt}</p><p><b>Del pixel art:</b> ${e.txtTipo}${e.amb !== E[e.base].amb ? ' Se enseña de noche porque es donde más luce.' : ''}</p>` : `<p>${e.txt}</p>`}
      <dl><dt>Alto del héroe</dt><dd>unos ${altura(est.estilo)} px</dd><dt>Casilla</dt><dd>${d.tw} × ${d.tw / 2} px</dd><dt>Contorno</dt><dd>${CONT[d.contorno]}</dd><dt>Tonos por color</dt><dd>${d.cuantiza ? '4 en toda la pantalla' : d.bandas}</dd><dt>Trabajo para producirlo</dt><dd>${esfuerzo(e.coste)} <span class="puntos" aria-hidden="true">${'■'.repeat(e.coste)}<i>${'■'.repeat(5 - e.coste)}</i></span></dd></dl>
      <h3>Lo bueno y lo malo</h3><ul>${e.pros.map((p) => `<li>${p}</li>`).join('')}${e.contras.map((p) => `<li class="no">${p}</li>`).join('')}</ul>
      <h3><label for="colores">Probar con los colores de otro estilo</label></h3><select id="colores">${opColores(est.colores)}</select>
      <h3>Paleta</h3><div class="colores">${tonos.map((n) => `<button style="background:${hx[n]}" title="${hx[n]}" aria-label="Copiar ${hx[n]}" data-hex="${hx[n]}"></button>`).join('')}</div>
      <button class="fav" id="fav"></button>`;
    pinFav(); mu = null;
  }
  const claveFav = () => [est.estilo, est.colores, est.amb, est.vista].join('|');
  function pinFav() { const b = $('#fav'), si = favs.some((f) => f.k === claveFav()); if (b) b.textContent = si ? 'Quitar de mi selección' : 'Añadir a mi selección'; $('#nfav').textContent = favs.length || ''; }

  /* fila de personajes animados de la ficha */
  let mu = null; const FILA = [['heroe', 'andar'], ['guardia', 'quieto'], ['granjero', 'trabajar'], ['goblin', 'andar'], ['orco', 'quieto'], ['esqueleto', 'andar']];
  function muestra(t) {
    const cv = $('#muestra'); if (!cv) return; if (!mu) { const c = J.combina(est.estilo, est.colores || null, est.amb), S = c.est.tw * J.A, W = Math.round(S * 8.9), H = Math.round(S * 2.15); cv.width = W; cv.height = H; mu = { c, S, L: new J.Lienzo(W, H), m: new Map(), cx: cv.getContext('2d'), f: -1 }; }
    const f = Math.floor(t * mu.c.est.fps * 0.9); if (f === mu.f) return; mu.f = f; const { L, S, c } = mu, n = c.est.cuadros, g = J.hexU(c.amb.hex.cesped); L.pix.fill(g); const giro = Math.floor(f / (n * 2)) % 8;
    FILA.forEach(([p, a], i) => { const q = f % n, d = i ? 1 : giro, k = p + q + '_' + d; let s = mu.m.get(k); if (!s) { s = J.sprite(J.figura(p, a, q / n, d * Math.PI / 4, c.est.prop, S), S, c.est, c.amb, false); mu.m.set(k, s); } L.icono(s, S * (0.95 + i * 1.4), H0(L)); });
    if (c.est.cuantiza) L.cuantiza(c.est.cuantiza[c.amb.id] || c.est.cuantiza.dia, 0); mu.cx.putImageData(new ImageData(new Uint8ClampedArray(L.pix.buffer), L.W, L.H), 0, 0);
  }
  const H0 = (L) => L.H * 0.86;

  /* la fila de estilos se enseña con el pixel art elegido, y al revés */
  function tira() {
    const T = $('#tira'), s = J.separa(est.estilo); if (!T.firstChild) T.innerHTML = `<div class="px"><h2 id="t-px">Pixel art</h2><div class="grupo" role="group" aria-labelledby="t-px">${TIPOS.map((t) => `<button data-t="${t}">${t ? `${E[t].corto} <small>${E[t].px} px</small>` : 'Original'}</button>`).join('')}</div></div><div><h2 id="t-es">Estilo</h2><div class="fila" role="group" aria-labelledby="t-es" style="--n:${ESTILOS.length}">${ESTILOS.map((e) => mini(J.une(e, ''), nomE(e))).join('')}</div></div>`;
    $$('[data-t]', T).forEach((b) => { b.dataset.estilo = J.une(s.estilo, b.dataset.t); b.disabled = !b.dataset.t && s.estilo === 'neutro'; b.setAttribute('aria-pressed', b.dataset.t === s.tipo); });
    $$('.mini', T).forEach((b, i) => { const id = J.une(ESTILOS[i], s.tipo), f = foto(est.vista, id), im = $('img', b); b.dataset.estilo = id; b.setAttribute('aria-pressed', ESTILOS[i] === s.estilo); if (im.getAttribute('src') !== f) im.src = f; });
  }

  function refresca() {
    if (est.colores === E[est.estilo].base) est.colores = '';
    document.documentElement.style.setProperty('--ac', acento()); const l = J.rgbLab(...J.hexRgb(acento()))[0]; document.documentElement.style.setProperty('--ac-txt', l > 0.62 ? '#191a1c' : '#ffffff');
    $$('[data-modo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === est.modo)); $$('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === est.vista)); $$('[data-amb]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.amb === est.amb));
    for (const m of ['ver', 'comparar', 'todos', 'seleccion']) $('#m-' + m).hidden = m !== est.modo; $('#mandos').hidden = est.modo === 'seleccion'; $('#ambientes').hidden = est.modo === 'todos'; ponHash();
    if (est.modo === 'ver') {
      tira(); $('#ayuda').textContent = AYUDA[est.vista]; $('#escena-a').setAttribute('aria-label', `${VISTAS[est.vista][0]} en estilo ${E[est.estilo].nombre}`); ficha(); PA.pon(est.vista, est.estilo, est.colores, est.amb);
    } else if (est.modo === 'comparar') {
      for (const [k, p] of [['b', PB], ['c', PC]]) { const e = E[est[k]], s = J.separa(est[k]); $('#sel-' + k).innerHTML = opEstilo(s.estilo); $('#tip-' + k).innerHTML = opTipo(s.tipo, s.estilo); $('#datos-' + k).textContent = `${e.lema}. Héroe de unos ${altura(est[k])} px. Trabajo: ${esfuerzo(e.coste).toLowerCase()}. ${e.txt}${e.tipo ? ' ' + e.txtTipo : ''}`; p.pon(est.vista, est[k], '', est.amb); }
    } else if (est.modo === 'todos') $('#m-todos').innerHTML = ESTILOS.map((e) => `<div class="zona"><h2>${nomE(e)} <small>${e === 'neutro' ? 'Cada tipo de pixel art por sí solo' : E[e + '-mini'].lema}</small></h2><div class="rejilla">${TIPOS.filter((t) => t || e !== 'neutro').map((t) => mini(J.une(e, t), nomT(t))).join('')}</div></div>`).join(''); else seleccion();
    pinFav();
  }
  function acento() { const e = E[est.colores || est.estilo]; return est.modo !== 'ver' ? '#e0a848' : { retro: '#9cb41c', clasico: '#d8a24c' }[e.base] || e.ui.acento; }
  const nomAmb = (a) => (a === 'propio' ? 'ambiente propio' : J.AMBIENTES[a].nombre.toLowerCase());
  const titulo = (f) => E[f.estilo].nombre + (E[f.estilo].grupo === 'tipo' ? ' (sin estilo)' : '') + (f.colores ? ' con colores de ' + E[f.colores].nombre : '');
  function seleccion() {
    favs = favs.filter((f) => f && hay(f.estilo) && f.vista in VISTAS); const z = $('#m-seleccion'); if (!favs.length) { z.innerHTML = '<p class="vacio">Aún no has guardado nada. En «Ver», pulsa «Añadir a mi selección» en lo que te guste. Aquí podrás escribir notas y copiar un resumen para enviarlo.</p>'; return; }
    z.innerHTML = favs.map((f, i) => `<div class="tarj"><img src="${f.img || foto(f.vista, f.estilo)}" alt=""><div><h2>${titulo(f)}</h2><p>${VISTAS[f.vista][0]}, ${nomAmb(f.amb)}</p><textarea data-nota="${i}" aria-label="Notas" placeholder="¿Qué te gusta de aquí? ¿Qué cambiarías?">${esc(f.nota || '')}</textarea><div class="acciones"><button data-abre="${i}">Abrir</button><button data-quita="${i}">Quitar</button></div></div></div>`).join('') + '<div class="pie-sel"><button id="copia">Copiar resumen</button></div>';
  }
  function copia(s, ok) { const plan = () => { const t = document.createElement('textarea'); t.value = s; t.style.position = 'fixed'; t.style.opacity = 0; document.body.append(t); t.select(); let b = false; try { b = document.execCommand('copy'); } catch (e) { b = false; } t.remove(); avisa(b ? ok : 'No se ha podido copiar'); }; if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(s).then(() => avisa(ok), plan); else plan(); }

  /* ---------- eventos ---------- */
  $('#ambientes').innerHTML = `<button data-amb="propio">El suyo</button>` + J.ORDEN_AMB.map((a) => `<button data-amb="${a}">${J.AMBIENTES[a].nombre}</button>`).join('');
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.modo) { est.modo = d.modo; refresca(); } else if (d.vista) { est.vista = d.vista; refresca(); } else if (d.amb) { est.amb = d.amb; refresca(); } else if (d.estilo) { est.estilo = d.estilo; if (est.modo !== 'ver') { est.modo = 'ver'; est.colores = ''; scrollTo(0, 0); } refresca(); } else if (d.hex) copia(d.hex, d.hex + ' copiado');
    else if (d.ac === 'pausa') { pausa = !pausa; b.textContent = pausa ? 'Reanudar' : 'Pausar'; } else if (d.ac === 'zoom') { zoom = zoom === 1 ? 2 : zoom === 2 ? 4 : 1; b.textContent = `Zoom ${zoom}×`; $('#escena-a').style.touchAction = zoom > 1 ? 'none' : ''; PA.dibuja(0); if (zoom > 1) avisa(TACTIL ? 'Arrastra el dedo para recorrer la escena' : 'Mueve el ratón para recorrer la escena'); } else if (d.ac === 'reiniciar') { if (est.vista === 'tecnologias') { tec = null; for (const k of [...memo.keys()]) if (k.startsWith('tecnologias')) memo.delete(k); } PA.olvida(); refresca(); } else if (d.ac === 'guardar') guardaImagen(); else if (d.ac === 'completa') { const p = $('#escena-a'); if (p.requestFullscreen) p.requestFullscreen().then(() => { p.focus(); gira(); }, () => llena(true)); else llena(true); } else if (d.ac === 'cierra') { if (document.fullscreenElement) document.exitFullscreen(); llena(false); } else if (b.id === 'fav') { const k = claveFav(), i = favs.findIndex((f) => f.k === k); if (i >= 0) favs.splice(i, 1); else favs.push({ k, estilo: est.estilo, colores: est.colores, amb: est.amb, vista: est.vista, nota: '', img: est.colores || est.amb !== 'propio' ? captura() : '' }); guarda.pon('favoritos', favs); pinFav(); avisa(i >= 0 ? 'Quitado de tu selección' : 'Añadido a tu selección'); } else if (d.quita) { favs.splice(+d.quita, 1); guarda.pon('favoritos', favs); refresca(); } else if (d.abre) { const f = favs[+d.abre]; Object.assign(est, { modo: 'ver', estilo: f.estilo, colores: f.colores, amb: f.amb, vista: f.vista }); refresca(); } else if (b.id === 'copia') copia('Mi selección para el juego del castillo\n\n' + favs.map((f) => `- ${titulo(f)} (${VISTAS[f.vista][0]}, ${nomAmb(f.amb)})${f.nota ? ': ' + f.nota.trim() : ''}`).join('\n'), 'Resumen copiado');
  });
  /* el iPhone no deja poner una escena a pantalla completa: se ocupa toda la ventana */
  function llena(si) { $('#escena-a').classList.toggle('lleno', si); document.body.style.overflow = si ? 'hidden' : ''; if (si && innerHeight > innerWidth) avisa('Gira el móvil para verlo más grande'); if (pausa) PA.dibuja(0); }
  function gira() { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* solo algunos móviles pueden */ } }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') llena(false); });
  function captura() { if (!PA.s) return ''; const c = document.createElement('canvas'); c.width = 320; c.height = Math.round(320 * PA.s.H / PA.s.W); c.getContext('2d').drawImage(PA.off, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.8); }
  function guardaImagen() { if (!PA.s) return; const k = Math.max(1, Math.round(1920 / PA.off.width)), c = document.createElement('canvas'); c.width = PA.off.width * k; c.height = PA.off.height * k; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(PA.off, 0, 0, c.width, c.height); c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${est.vista}-${est.estilo}${est.colores ? '-' + est.colores : ''}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); avisa('Imagen guardada'); }); }
  document.addEventListener('change', (ev) => { const t = ev.target; if (t.id === 'colores') { est.colores = t.value; refresca(); $('#colores').focus(); } else if (/^(sel|tip)-[bc]$/.test(t.id)) { const k = t.id.slice(-1); est[k] = J.une($('#sel-' + k).value, $('#tip-' + k).value); refresca(); } });
  document.addEventListener('input', (ev) => { const n = ev.target.dataset.nota; if (n !== undefined) { favs[+n].nota = ev.target.value; guarda.pon('favoritos', favs); } });
  addEventListener('hashchange', () => { leeHash(); refresca(); }); addEventListener('resize', () => { if (pausa) { PA.dibuja(0); PB.dibuja(0); PC.dibuja(0); } });
  if (pausa) $('[data-ac=pausa]').textContent = 'Reanudar';
  leeHash(); refresca(); requestAnimationFrame(bucle);
  J.app = { est, refresca, PA, PB, PC };
})(globalThis.Juego);
