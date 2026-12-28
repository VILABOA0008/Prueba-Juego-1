/* FIGURAS: personajes con esqueleto. Se define una pose (pies, manos, arma) y
   el cuerpo se construye alrededor. Las proporciones dependen del estilo. */
(function (J) {
  'use strict';
  const { M, Modelo, lim, mezcla } = J, PI = Math.PI;

  /* quién es quién */
  const ESP = {
    heroe: { alto: 1.12, ancho: 1.12, piel: 'piel', torso: 'heroe', brazo: 'heroe', pierna: 'pantalon', bota: 'cuero', mano: 'cuero', pelo: 'pelo', corona: 'oro', capa: 'capa', arma: 'espadon', hombrera: 'metal', cinto: 'oro', falda: 'heroe' },
    guardia: { alto: 1, ancho: 1.05, piel: 'piel', torso: 'aliado', brazo: 'metal', pierna: 'pantalon', bota: 'cuero', mano: 'piel', casco: 'metal', arma: 'lanza', escudo: 'aliado', escudo2: 'oro', cinto: 'cuero', falda: 'aliado' },
    arquero: { alto: 0.98, ancho: 0.95, piel: 'piel', torso: 'cuero', brazo: 'aliado', pierna: 'pantalon', bota: 'cuero', mano: 'piel', capucha: 'aliado', arma: 'arco', cinto: 'madera2', falda: 'aliado' },
    granjero: { alto: 0.96, ancho: 1, piel: 'piel', torso: 'aldeano', brazo: 'blanco', pierna: 'pantalon', bota: 'cuero', mano: 'piel', sombrero: 'paja', pelo: 'pelo', arma: 'azada', cinto: 'cuero' },
    aldeana: { alto: 0.95, ancho: 0.92, piel: 'piel', torso: 'aldeano2', brazo: 'blanco', pierna: 'aldeano2', bota: 'cuero', mano: 'piel', pelo: 'pelo2', melena: 1, vestido: 'aldeano2', cesta: 1 },
    herrero: { alto: 1.02, ancho: 1.2, piel: 'piel2', torso: 'cuero', brazo: 'piel2', pierna: 'pantalon', bota: 'negro', mano: 'piel2', pelo: 'negro', barba: 'negro', arma: 'martillo', cinto: 'madera2', falda: 'cuero' },
    goblin: { alto: 0.72, ancho: 1, cab: 1.3, piel: 'goblin', torso: 'cuero', brazo: 'goblin', pierna: 'cuero', bota: 'goblin', mano: 'goblin', orejas: 1, arma: 'daga', corvo: 0.3, ojo: 'fuego', malo: 1 },
    orco: { alto: 1.16, ancho: 1.5, cab: 0.95, piel: 'orco', torso: 'enemigo', brazo: 'orco', pierna: 'enemigo2', bota: 'cuero', mano: 'orco', colmillos: 1, hombrera: 'enemigo2', arma: 'hacha', corvo: 0.22, ojo: 'fuego', cinto: 'cuero', falda: 'enemigo2', malo: 1 },
    esqueleto: { alto: 1, ancho: 0.88, piel: 'hueso', torso: 'hueso', brazo: 'hueso', pierna: 'hueso', bota: 'hueso', mano: 'hueso', huesos: 1, arma: 'espada', escudo: 'madera2', escudo2: 'metal', ojo: 'negro', malo: 1 },
    saqueador: { alto: 1, ancho: 1.05, piel: 'piel2', torso: 'enemigo', brazo: 'enemigo2', pierna: 'pantalon', bota: 'negro', mano: 'piel2', capucha: 'enemigo2', arma: 'espada', cinto: 'cuero', falda: 'enemigo', malo: 1 },
    ogro: { alto: 1.75, ancho: 1.6, cab: 0.72, piel: 'orco', torso: 'orco', brazo: 'orco', pierna: 'cuero', bota: 'orco', mano: 'orco', colmillos: 1, barriga: 1, arma: 'garrote', corvo: 0.25, ojo: 'fuego', cinto: 'cuero', falda: 'cuero', malo: 1 },
  };

  /* ---------- poses ----------
     manos: relativas al hombro, en largos de brazo [delante, izquierda, arriba]
     pies: relativos a la cadera, en largos de pierna.  filo: [giro, elevación] del arma */
  const REP = { incl: 0.05, giro: 0, baja: 0, mD: [0.42, -0.22, -0.62], mI: [0.18, 0.22, -0.86], pD: [-0.12, -0.1, 0], pI: [0.14, 0.12, 0], filo: [0.35, 0.95], cae: 0 };
  const K = {
    tajo: [
      [0, { incl: 0.02, giro: -0.5, mD: [-0.1, -0.6, 0.15], mI: [0.45, 0.35, -0.4], pD: [-0.3, -0.12, 0], pI: [0.25, 0.12, 0], filo: [-2.1, 0.75] }],
      [0.3, { incl: -0.08, giro: -0.85, mD: [-0.35, -0.6, 0.35], mI: [0.55, 0.3, -0.25], pD: [-0.38, -0.12, 0], pI: [0.3, 0.12, 0], filo: [-2.6, 0.6] }],
      [0.48, { incl: 0.25, giro: 0.1, baja: 0.08, mD: [0.92, -0.1, -0.05], mI: [-0.1, 0.5, -0.5], pD: [-0.4, -0.12, 0], pI: [0.48, 0.12, 0], filo: [-0.3, 0.1] }],
      [0.64, { incl: 0.28, giro: 0.75, baja: 0.1, mD: [0.5, 0.6, -0.25], mI: [-0.4, 0.4, -0.5], pD: [-0.35, -0.12, 0], pI: [0.5, 0.12, 0], filo: [1.9, -0.1] }],
      [1, { incl: 0.12, giro: 0.4, baja: 0.04, mD: [0.45, 0.35, -0.5], mI: [-0.1, 0.35, -0.7], pD: [-0.2, -0.12, 0], pI: [0.3, 0.12, 0], filo: [1.5, 0.35] }]],
    hachazo: [
      [0, { incl: -0.05, giro: -0.3, mD: [0.05, -0.2, 0.6], mI: [0.2, 0.1, 0.5], pD: [-0.25, -0.14, 0], pI: [0.2, 0.14, 0], filo: [0, 2.2] }],
      [0.4, { incl: -0.2, giro: -0.4, mD: [-0.15, -0.15, 0.9], mI: [0.1, 0.1, 0.8], pD: [-0.3, -0.14, 0], pI: [0.25, 0.14, 0], filo: [0, 2.7] }],
      [0.58, { incl: 0.45, giro: 0.2, baja: 0.12, mD: [0.9, 0, -0.25], mI: [0.75, 0.15, -0.35], pD: [-0.35, -0.14, 0], pI: [0.45, 0.14, 0], filo: [0, 0.05] }],
      [0.78, { incl: 0.5, giro: 0.2, baja: 0.14, mD: [0.75, 0, -0.6], mI: [0.6, 0.15, -0.6], pD: [-0.35, -0.14, 0], pI: [0.45, 0.14, 0], filo: [0, -0.45] }],
      [1, { incl: 0.15, mD: [0.45, -0.15, -0.4], mI: [0.3, 0.2, -0.5], pD: [-0.15, -0.14, 0], pI: [0.2, 0.14, 0], filo: [0.1, 0.9] }]],
    estoque: [
      [0, { incl: 0, giro: -0.4, mD: [-0.25, -0.25, -0.5], mI: [0.45, 0.2, -0.45], filo: [0.1, 0.1] }],
      [0.35, { incl: -0.08, giro: -0.7, mD: [-0.5, -0.25, -0.4], mI: [0.5, 0.2, -0.4], pD: [-0.35, -0.1, 0], filo: [0.05, 0.08] }],
      [0.55, { incl: 0.3, giro: 0.35, baja: 0.07, mD: [0.85, -0.05, -0.2], mI: [0.3, 0.3, -0.6], pD: [-0.45, -0.1, 0], pI: [0.45, 0.12, 0], filo: [0, 0.02] }],
      [1, { incl: 0.05, giro: -0.1, mD: [0.2, -0.25, -0.55], mI: [0.3, 0.25, -0.7], filo: [0.1, 0.6] }]],
    disparo: [
      [0, { giro: -0.6, mI: [0.75, 0.3, -0.25], mD: [0.55, 0.1, -0.25], filo: [0.4, 0] }],
      [0.45, { giro: -0.95, mI: [0.95, 0.25, 0.02], mD: [-0.15, -0.15, 0.08], filo: [0.4, 0] }],
      [0.7, { giro: -0.95, mI: [0.95, 0.25, 0.04], mD: [-0.2, -0.15, 0.1], filo: [0.4, 0] }],
      [0.76, { giro: -0.95, mI: [0.95, 0.25, 0], mD: [-0.4, -0.35, 0.15], filo: [0.4, 0] }],
      [1, { giro: -0.5, mI: [0.7, 0.3, -0.35], mD: [0.3, -0.2, -0.6], filo: [0.4, 0] }]],
    cavar: [
      [0, { incl: 0.1, mD: [0.35, -0.05, 0.1], mI: [0.55, 0.15, -0.05], filo: [0.1, 1.8] }],
      [0.35, { incl: -0.05, mD: [0.2, -0.05, 0.4], mI: [0.45, 0.15, 0.3], filo: [0.1, 2.2] }],
      [0.6, { incl: 0.55, baja: 0.1, mD: [0.65, 0, -0.45], mI: [0.8, 0.12, -0.35], pD: [-0.25, -0.12, 0], pI: [0.3, 0.12, 0], filo: [0.05, -0.55] }],
      [0.75, { incl: 0.55, baja: 0.1, mD: [0.6, 0, -0.5], mI: [0.75, 0.12, -0.4], pD: [-0.25, -0.12, 0], pI: [0.3, 0.12, 0], filo: [0.05, -0.6] }],
      [1, { incl: 0.1, mD: [0.35, -0.05, 0.1], mI: [0.55, 0.15, -0.05], filo: [0.1, 1.8] }]],
  };
  const lv = (a, b, t) => a.map((v, i) => mezcla(v, b[i], t));
  function entre(ks, t) {
    let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++;
    const a = Object.assign({}, REP, ks[i][1]), b = Object.assign({}, REP, ks[i + 1][1]); let f = lim((t - ks[i][0]) / (ks[i + 1][0] - ks[i][0]), 0, 1); f = f * f * (3 - 2 * f);
    const o = {}; for (const k in REP) o[k] = Array.isArray(REP[k]) ? lv(a[k], b[k], f) : mezcla(a[k], b[k], f); return o;
  }
  const ATAQUE = { espadon: 'tajo', espada: 'tajo', daga: 'tajo', hacha: 'hachazo', garrote: 'hachazo', martillo: 'hachazo', lanza: 'estoque', arco: 'disparo', azada: 'cavar' };

  function pose(anim, t, e) {
    const p = Object.assign({}, REP), s = Math.sin(t * 2 * PI), c = Math.cos(t * 2 * PI);
    if (e.arma === 'lanza') { p.mD = [0.4, -0.3, -0.45]; p.filo = [0, 1.45]; }
    if (e.arma === 'espadon') { p.mD = [0.5, -0.2, -0.55]; p.filo = [0.5, 0.85]; }
    if (e.arma === 'azada') { p.mD = [0.4, -0.2, -0.45]; p.filo = [0.2, 1.35]; }
    if (e.arma === 'arco') { p.mI = [0.55, 0.2, -0.55]; p.mD = [0.1, -0.25, -0.88]; p.filo = [0.4, 0.2]; }
    if (e.cesta) { p.mD = [0.55, -0.02, -0.5]; p.mI = [0.55, 0.02, -0.5]; }
    if (anim === 'quieto') { p.sube = s * 0.008; p.mD = [p.mD[0], p.mD[1], p.mD[2] + s * 0.03]; } else if (anim === 'andar') {
      p.pD = [0.6 * s, -0.09, 0.32 * Math.max(0, c)]; p.pI = [-0.6 * s, 0.09, 0.32 * Math.max(0, -c)]; p.sube = Math.abs(s) * -0.02 + 0.01; p.incl = 0.13; p.giro = -s * 0.16;
      if (!e.cesta) p.mI = [0.55 * s + 0.05, 0.2, -0.85 + Math.abs(s) * 0.08]; if (e.arma !== 'arco') p.mD = [p.mD[0] - 0.16 * s, p.mD[1], p.mD[2]];
    } else if (anim === 'atacar') return Object.assign(entre(K[ATAQUE[e.arma] || 'tajo'], t), { sube: 0 });
    else if (anim === 'trabajar') return Object.assign(entre(e.arma === 'martillo' ? K.hachazo : K.cavar, t), { sube: 0 });
    else if (anim === 'golpe') { const k = Math.sin(t * PI); p.incl = -0.35 * k; p.mD = [0.3, -0.5, -0.2 + 0.4 * k]; p.mI = [0.4, 0.5, -0.2 + 0.4 * k]; p.pD = [-0.3 * k - 0.1, -0.1, 0]; } else if (anim === 'morir') { const k = lim(t * 1.25, 0, 1); p.cae = k * k * 1.5; p.incl = -0.2 * k; p.mD = [0.2, -0.7, -0.1 + 0.3 * k]; p.mI = [0.2, 0.7, 0.1]; p.pD = [0.25 * k, -0.15, 0.1 * k]; p.filo = [-0.9, 0.3]; }
    return p;
  }

  /* construye el cuerpo. prop = proporciones del estilo, S = píxeles por unidad */
  J.figura = function (esp, anim, t, rumbo, prop, S) {
    const e = ESP[esp], m = new Modelo(), H = prop.alto * e.alto, p = pose(anim, t, e), an = e.ancho * prop.ancho, min = 0.62 / S;
    const cab = Math.min(prop.cab * (e.cab || 1), 0.24) * H, pier = prop.pierna * H, cue = 0.012 * H, tor = H - pier - cab * 1.95 - cue, bra = Math.max(tor * 0.98 + pier * 0.12, 0.3 * H) * (e.malo && e.corvo ? 1.12 : 1);
    const g = prop.grosor * (e.huesos ? 0.55 : 1) * (0.55 + 0.45 * an), rB = Math.max(min, 0.034 * H * g), rP = Math.max(min, 0.046 * H * g), hom = 0.118 * H * an * prop.hombros, cad = 0.055 * H * an;
    const co = Math.cos(rumbo), si = Math.sin(rumbo), cf = Math.cos(p.cae), sf = Math.sin(p.cae), alza = p.cae ? Math.sin(Math.min(1.57, p.cae)) * 0.09 * H : 0;
    const D = (f, s, u) => { const a = f * cf - u * sf, b = f * sf + u * cf; return [a * co - s * si, a * si + s * co, b]; };
    const P = (f, s, u) => { const v = D(f, s, u); v[2] += alza; return v; };
    const mat = (n) => M[n];
    const zc = pier - p.baja * H + (p.sube || 0) * H;
    /* tronco inclinado y girado */
    const inc = p.incl + (e.corvo || 0), ci = Math.cos(inc), sn = Math.sin(inc), cg = Math.cos(p.giro), sg = Math.sin(p.giro);
    const tr = (f, s, u) => { const a = f * cg - s * sg, b = f * sg + s * cg; return [a * ci + u * sn, b, zc - a * sn + u * ci]; };   // u medido desde la cadera
    const PT = (f, s, u) => P(...tr(f, s, u));
    const DT = (f, s, u) => { const a = f * cg - s * sg, b = f * sg + s * cg; return D(a * ci + u * sn, b, -a * sn + u * ci); };
    const ejeT = [DT(1, 0, 0), DT(0, 1, 0), DT(0, 0, 1)];
    const codo = (a, b, l1, l2, pol) => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; let d = Math.hypot(...v) || 1e-6; const L = l1 + l2 - 1e-4; if (d > L) { for (let i = 0; i < 3; i++) b[i] = a[i] + v[i] * L / d; for (let i = 0; i < 3; i++) v[i] *= L / d; d = L; } const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const u = v.map((q) => q / d); let k = pol[0] * u[0] + pol[1] * u[1] + pol[2] * u[2]; const w = pol.map((q, i) => q - u[i] * k); k = Math.hypot(...w) || 1; return a.map((q, i) => q + u[i] * x + w[i] / k * h); };
    m.objeto();

    /* piernas */
    for (const l of [-1, 1]) {
      m.parte(); const pie = l < 0 ? p.pD : p.pI, ca = [0, l * cad, zc], lp = pier * 0.96, fin = [pie[0] * lp, l * cad + pie[1] * lp * 0.35, 0.035 * H + pie[2] * lp], ro = codo(ca, fin, lp * 0.52, lp * 0.52, [1, l * 0.12, 0.1]);
      m.cono(mat(e.pierna), P(...ca), P(...ro), rP * 1.08, rP * 0.9); m.cono(mat(e.pierna), P(...ro), P(...fin), rP * 0.9, rP * 0.75);
      const bo = mat(e.bota); m.parte(); if (!e.huesos) m.cono(bo, P(mezcla(ro[0], fin[0], 0.45), mezcla(ro[1], fin[1], 0.45), mezcla(ro[2], fin[2], 0.45)), P(...fin), rP * 0.98, rP * 0.95);
      m.cono(bo, P(fin[0] - 0.01 * H, fin[1], fin[2] - 0.004 * H), P(fin[0] + 0.055 * H, fin[1], fin[2] - 0.01 * H), rP * 0.92, rP * 0.78);
    }
    /* tronco */
    m.parte(); const tm = mat(e.torso), pf = 0.075 * H * prop.fondo * (0.5 + 0.5 * an);
    if (e.huesos) {
      m.cono(tm, PT(0, 0, 0), PT(0, 0, tor * 0.9), Math.max(min, 0.022 * H), Math.max(min, 0.022 * H));
      for (let i = 0; i < 3; i++) { const u = tor * (0.45 + i * 0.2), w = hom * (0.7 + i * 0.12); m.elip(tm, PT(0.005 * H, 0, u), [pf * 0.8, w, Math.max(min * 0.8, 0.02 * H)], ejeT); }
      m.elip(tm, PT(0, 0, 0.02 * H), [pf * 0.7, cad * 1.6, 0.035 * H], ejeT); if (prop.alto * S < 26) m.elip(tm, PT(-0.01, 0, tor * 0.62), [pf * 0.5, hom * 0.6, tor * 0.3], ejeT);
    } else {
      m.elip(tm, PT(0, 0, tor * 0.68), [pf * 1.05, hom * 1.0, tor * 0.4], ejeT);
      m.elip(e.barriga ? mat(e.piel) : tm, PT(e.barriga ? pf * 0.4 : 0, 0, tor * 0.25), [pf * (e.barriga ? 1.5 : 0.95), hom * (e.barriga ? 1.05 : 0.8), tor * 0.36], ejeT);
      if (e.vestido) { m.cono(mat(e.vestido), PT(0, 0, tor * 0.15), P(0, 0, pier * 0.28), hom * 0.72, hom * 1.12); } else if (e.falda) m.cono(mat(e.falda), PT(0, 0, tor * 0.08), PT(0, 0, -pier * 0.2), pf * 1.12, pf * 1.32);
      if (e.cinto) { m.parte(); m.elip(mat(e.cinto), PT(0, 0, tor * 0.1), [pf * 1.16, hom * 0.9, Math.max(min * 0.9, 0.018 * H)], ejeT); }
    }
    /* capa */
    if (e.capa) {
      m.parte(); const v = anim === 'andar' ? 0.32 + 0.08 * Math.sin(t * 4 * PI) : anim === 'atacar' ? 0.2 + 0.4 * Math.sin(t * PI) : 0.06 + 0.03 * Math.sin(t * 2 * PI);
      for (let i = -1; i <= 1; i++) { const a = PT(-pf * 1.0, i * hom * 0.6, tor * 0.9), b = PT(-pf * 1.45 - v * 0.3 * H * 0.5, i * hom * 0.85, tor * 0.25), c = PT(-pf * 1.5 - v * 0.5 * H, i * hom * 1.05 + Math.sin(t * 2 * PI + i) * 0.01 * H, -pier * 0.62 + v * 0.25 * H); m.cono(M[e.capa], a, b, hom * 0.36, hom * 0.42); m.cono(M[e.capa], b, c, hom * 0.42, hom * 0.44); }
    }
    /* brazos */
    const homb = (l) => [0, l * (hom + rB * 0.35), tor * 0.86];
    const manos = {};
    for (const l of [-1, 1]) {
      m.parte(); const h = homb(l), q = l < 0 ? p.mD : p.mI, b = [h[0] + q[0] * bra, h[1] + q[1] * bra, h[2] + q[2] * bra], c = codo(h, b, bra * 0.52, bra * 0.52, [-0.6, l * 0.6, -0.5]);
      manos[l] = b; m.cono(mat(e.brazo), PT(...h), PT(...c), rB * 1.18, rB); m.cono(mat(e.huesos || e.brazo === 'metal' ? e.brazo : e.brazo), PT(...c), PT(...b), rB, rB * 0.88);
      m.elip(mat(e.mano), PT(...b), [rB * 1.22, rB * 1.22, rB * 1.22]);
      if (e.hombrera) { m.parte(); m.elip(mat(e.hombrera), PT(h[0], h[1] + l * rB * 0.2, h[2] + rB * 0.5), [rB * 1.75, rB * 1.7, rB * 1.35], ejeT); }
    }
    /* arma en la mano derecha (el arco va en la izquierda) */
    const dirA = (az, el) => [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
    m.parte(); const w = e.arma, dd = dirA(p.filo[0], p.filo[1]), mn = manos[-1], En = (k, q) => PT(mn[0] + dd[0] * k + (q ? q[0] : 0), mn[1] + dd[1] * k + (q ? q[1] : 0), mn[2] + dd[2] * k + (q ? q[2] : 0));
    let punta = null, largo = 0; const gr = (v) => Math.max(min, v * H * (prop.arma || 1));
    if (w === 'espadon' || w === 'espada' || w === 'daga') {
      largo = H * (w === 'espadon' ? 0.66 : w === 'espada' ? 0.46 : 0.3) * (prop.larma || 1); const a = gr(w === 'espadon' ? 0.03 : 0.022), s = [-dd[1], dd[0], 0], sl = Math.hypot(s[0], s[1]) || 1, gw = 0.075 * H * (w === 'daga' ? 0.6 : 1); s[0] *= gw / sl; s[1] *= gw / sl;
      m.cono(M.cuero, En(-0.07 * H), En(0.05 * H), a * 0.75, a * 0.75); m.parte(); m.cono(M.metal, En(0.05 * H), En(largo), a, a * 0.62); m.parte(); m.cono(w === 'espadon' ? M.oro : M.madera2, En(0.05 * H, s), En(0.05 * H, s.map((v) => -v)), a * 0.85, a * 0.85); if (w === 'espadon') m.elip(M.oro, En(-0.085 * H), [a, a, a]);
    } else if (w === 'hacha' || w === 'garrote' || w === 'martillo' || w === 'azada' || w === 'lanza') {
      const lg = { hacha: 0.5, garrote: 0.5, martillo: 0.34, azada: 0.62, lanza: 0.82 }[w] * H, at = { hacha: 0.16, garrote: 0.08, martillo: 0.06, azada: 0.28, lanza: 0.42 }[w] * H; largo = lg;
      if (w === 'garrote') { m.cono(M.madera2, En(-at), En(lg), gr(0.022), gr(0.055)); for (let i = 0; i < 4; i++) m.elip(M.metal, En(lg * (0.7 + i * 0.09), [i & 1 ? 0.045 * H : -0.045 * H, 0.03 * H * (i > 1 ? 1 : -1), 0]), [gr(0.018), gr(0.018), gr(0.018)]); } else m.cono(M.madera, En(-at), En(lg), gr(0.018), gr(0.018));
      const f = [-dd[2], 0, dd[0]]; m.parte();
      if (w === 'hacha') { const q = 0.075 * H; m.elip(M.metal, En(lg * 0.9, [-f[0] * q, 0, -f[2] * q]), [gr(0.07), gr(0.022), gr(0.085)], ejeT); m.elip(M.metal, En(lg * 0.9, [f[0] * q * 0.6, 0, f[2] * q * 0.6]), [gr(0.04), gr(0.02), gr(0.05)], ejeT); }
      if (w === 'martillo') m.cono(M.metal, En(lg, [f[0] * 0.05 * H, 0, f[2] * 0.05 * H]), En(lg, [-f[0] * 0.06 * H, 0, -f[2] * 0.06 * H]), gr(0.04), gr(0.045));
      if (w === 'azada') m.cono(M.metal, En(lg), En(lg * 0.93, [-f[0] * 0.13 * H, 0, -f[2] * 0.13 * H]), gr(0.02), gr(0.035));
      if (w === 'lanza') m.cono(M.metal, En(lg), En(lg + 0.13 * H), gr(0.032), gr(0.006));
    } else if (w === 'arco') {
      const c = manos[1], al = 0.3 * H; let an0 = null; for (let i = -3; i <= 3; i++) { const u = i / 3, q = PT(c[0] + 0.03 * H - u * u * 0.1 * H, c[1], c[2] + u * al); if (an0) m.cono(M.madera, an0, q, gr(0.017), gr(0.017)); an0 = q; }
      if (anim === 'atacar' && t < 0.74) { const d = manos[-1]; m.parte(); m.cono(M.hueso, PT(...d), PT(c[0] + 0.12 * H, c[1], c[2]), gr(0.01), gr(0.014)); m.cono(M.hueso, PT(c[0] - 0.07 * H, c[1], c[2] + al), PT(...d), min * 0.7, min * 0.7); m.cono(M.hueso, PT(c[0] - 0.07 * H, c[1], c[2] - al), PT(...d), min * 0.7, min * 0.7); }
      m.parte(); m.cono(M.cuero, PT(-pf * 1.3, -hom * 0.5, tor * 0.3), PT(-pf * 1.3, -hom * 0.1, tor * 0.95), gr(0.04), gr(0.045)); m.cono(M.blanco, PT(-pf * 1.3, -hom * 0.1, tor * 0.95), PT(-pf * 1.3, 0, tor * 1.12), gr(0.03), gr(0.03));
    }
    if (e.escudo) { m.parte(); const c = manos[1], r = 0.135 * H * (prop.escudo || 1), n = DT(0.55, 0.83, 0), s = DT(-0.83, 0.55, 0), u = DT(0, 0, 1); m.elip(M[e.escudo], PT(c[0] + 0.03 * H, c[1] + 0.05 * H, c[2] + 0.05 * H), [Math.max(min, 0.028 * H), r, r * 1.15], [n, s, u], { tx: 'escudo', loc: 1, rr: r, m2: M[e.escudo2] }); }
    if (e.cesta) { m.parte(); const c = PT(bra * 0.62, 0, tor * 0.42), r = 0.1 * H; m.elip(M.paja, c, [r * 0.85, r * 1.2, r * 0.75], ejeT); m.parte(); for (let i = 0; i < 3; i++) m.elip([M.zanahoria, M.col, M.calabaza][i], [c[0], c[1], c[2] + r * 0.55].map((v, k) => v + DT(0, (i - 1) * r * 0.7, 0)[k]), [r * 0.42, r * 0.42, r * 0.42]); }

    /* cabeza */
    m.parte(); const hc = [0.01 * H + (e.corvo ? 0.045 * H : 0), 0, tor + cue + cab * 0.92], ch = Math.max(0, inc) * -0.55 - (prop.mira === undefined ? 0.2 : prop.mira), ccH = Math.cos(ch), scH = Math.sin(ch), c0 = tr(...hc);
    const DH = (f, s, u) => { const a = f * ccH + u * scH, b = -f * scH + u * ccH, q = p.giro * 0.3, x = a * Math.cos(q) - s * Math.sin(q), y = a * Math.sin(q) + s * Math.cos(q); return [x, y, b]; };
    const PH = (f, s, u) => { const v = DH(f * cab, s * cab, u * cab); return P(c0[0] + v[0], c0[1] + v[1], c0[2] + v[2]); }, eH = [D(...DH(1, 0, 0)), D(...DH(0, 1, 0)), D(...DH(0, 0, 1))];
    const pi = mat(e.piel); m.elip(pi, PH(0, 0, 0), [cab * 0.94, cab * 0.9, cab], eH);
    if (e.huesos) m.elip(pi, PH(0.25, 0, -0.62), [cab * 0.55, cab * 0.5, cab * 0.38], eH);
    if (e.colmillos) { m.elip(pi, PH(0.35, 0, -0.45), [cab * 0.72, cab * 0.78, cab * 0.5], eH); if (cab * S > 3) for (const l of [-1, 1]) m.cono(M.hueso, PH(0.95, l * 0.42, -0.45), PH(1.02, l * 0.5, 0.05), Math.max(min * 0.8, cab * 0.13), Math.max(min * 0.5, cab * 0.05)); }
    if (e.orejas) for (const l of [-1, 1]) m.cono(pi, PH(0, l * 0.75, 0.05), PH(-0.35, l * 1.95, 0.55), cab * 0.34, Math.max(min * 0.6, cab * 0.08));
    if (e.orejas) m.cono(pi, PH(0.8, 0, -0.1), PH(1.4, 0, -0.3), cab * 0.2, cab * 0.12);
    m.parte();
    if (e.pelo) { const pe = mat(e.pelo); m.elip(pe, PH(-0.24, 0, 0.26), [cab * 0.97, cab * 1.02, cab * 0.97], eH); if (cab * S > 3.4) for (let i = -1; i <= 1; i++) m.elip(pe, PH(0.58, i * 0.5, 0.78 - Math.abs(i) * 0.12), [cab * 0.34, cab * 0.4, cab * 0.25], eH); if (e.melena) { m.elip(pe, PH(-0.45, 0, -0.45), [cab * 0.62, cab * 0.95, cab * 0.95], eH); } }
    if (e.barba) m.elip(mat(e.barba), PH(0.4, 0, -0.62), [cab * 0.6, cab * 0.7, cab * 0.55], eH);
    if (e.corona) { m.parte(); m.elip(M.oro, PH(-0.02, 0, 0.5), [cab * 1.08, cab * 1.09, Math.max(min * 0.75, cab * 0.13)], eH); }
    if (e.casco) { const q = mat(e.casco); m.elip(q, PH(-0.06, 0, 0.3), [cab * 1.08, cab * 1.08, cab * 0.95], eH); m.elip(q, PH(0, 0, 0.12), [cab * 1.22, cab * 1.22, Math.max(min * 0.7, cab * 0.12)], eH); if (cab * S > 3) m.cono(q, PH(0.98, 0, 0.3), PH(1.0, 0, -0.2), cab * 0.12, cab * 0.1); m.parte(); m.cono(mat(e.torso), PH(-0.1, 0, 1.2), PH(-0.7, 0, 1.3), cab * 0.22, cab * 0.16); }
    if (e.capucha) { const q = mat(e.capucha); m.elip(q, PH(-0.26, 0, 0.16), [cab * 1.06, cab * 1.14, cab * 1.16], eH); m.cono(q, PH(-0.5, 0, 0.7), PH(-1.25, 0, 0.65), cab * 0.5, cab * 0.16); m.elip(q, PT(0, 0, tor * 0.93), [pf * 1.15, hom * 0.95, tor * 0.16], ejeT); }
    if (e.sombrero) { const q = mat(e.sombrero); m.elip(q, PH(-0.05, 0, 0.5), [cab * 1.75, cab * 1.75, Math.max(min * 0.8, cab * 0.16)], eH); m.elip(q, PH(-0.08, 0, 0.72), [cab * 0.92, cab * 0.92, cab * 0.7], eH); }
    /* cara */
    if (prop.ojos !== false) {
      const rp = cab * S, w1 = Math.max(1, Math.round(rp * (e.huesos ? 0.3 : 0.17))), h1 = Math.max(1, Math.round(rp * (e.huesos ? 0.34 : prop.cab > 0.12 ? 0.36 : 0.18))), an0 = 0.46, om = M[e.ojo || 'negro'];
      for (const l of [-1, 1]) { const f = Math.cos(an0), s = Math.sin(an0) * l, n = D(...DH(f, s, 0)); m.marcas.push({ p: PH(f * 0.97, s * 0.97, -0.04), n, w: w1, h: h1, m: om, i: e.ojo === 'fuego' ? 0.9 : 0.12, e: e.ojo === 'fuego' ? 1 : 0 }); }
      if (rp > 5.5 && !e.huesos && !e.capucha && !e.barba && prop.cab > 0.12) m.marcas.push({ p: PH(0.95, 0, -0.52), n: D(...DH(1, 0, -0.1)), w: Math.max(1, Math.round(rp * 0.2)), h: 1, m: e.malo ? M.negro : M.piel2, i: 0.35 });
      if (rp > 7 && !e.ojo && prop.mejillas) for (const l of [-1, 1]) m.marcas.push({ p: PH(0.72, l * 0.68, -0.38), n: D(...DH(0.72, 0.68 * l, 0)), w: 2, h: 1, m: M.flor, i: 0.62 });
    }
    m.filo = { mano: PT(...mn), H, largo };
    return m;
  };

  /* ---------- animales ---------- */
  J.animal = function (tipo, anim, t, rumbo, S) {
    const m = new Modelo(), co = Math.cos(rumbo), si = Math.sin(rumbo), P = (f, s, u) => [f * co - s * si, f * si + s * co, u], ej = [[co, si, 0], [-si, co, 0], [0, 0, 1]], a = anim === 'andar' ? Math.sin(t * 2 * PI) : 0, pic = anim === 'quieto' && t > 0.5 ? 1 : 0, mi = 0.6 / S; m.objeto();
    const R = (v) => Math.max(mi, v);
    if (tipo === 'gallina') {
      m.elip(M.blanco, P(0, 0, 0.17), [0.13, 0.1, 0.1], ej); m.cono(M.blanco, P(-0.08, 0, 0.2), P(-0.17, 0, 0.3), 0.06, R(0.03)); m.parte(); const hx = 0.12 + pic * 0.05, hz = 0.32 - pic * 0.2; m.cono(M.blanco, P(0.07, 0, 0.2), P(hx, 0, hz), 0.055, 0.055); m.parte(); m.cono(M.calabaza, P(hx + 0.04, 0, hz), P(hx + 0.09, 0, hz - 0.01), R(0.02), R(0.012)); m.elip(M.sangre, P(hx, 0, hz + 0.06), [R(0.035), R(0.015), R(0.03)], ej);
      for (const l of [-1, 1]) m.cono(M.calabaza, P(a * 0.05 * l, l * 0.045, 0.1), P(a * 0.05 * l, l * 0.045, 0.01), mi * 0.8, mi * 0.8);
    } else if (tipo === 'oveja') {
      for (const f of [-0.14, 0.14]) for (const l of [-1, 1]) m.cono(M.negro, P(f, l * 0.09, 0.2), P(f + a * 0.06 * l * Math.sign(f), l * 0.09, 0.03), R(0.03), R(0.028)); m.parte();
      m.elip(M.blanco, P(0, 0, 0.32), [0.27, 0.18, 0.17], ej, { tx: 'lana' }); m.elip(M.blanco, P(-0.12, 0, 0.38), [0.16, 0.16, 0.14], ej, { tx: 'lana' }); m.elip(M.blanco, P(0.12, 0, 0.38), [0.15, 0.15, 0.13], ej, { tx: 'lana' }); m.parte(); const z = 0.42 - pic * 0.2; m.elip(M.negro, P(0.31, 0, z), [0.1, 0.07, 0.075], ej); m.elip(M.blanco, P(0.26, 0, z + 0.07), [0.07, 0.07, 0.05], ej);
    } else if (tipo === 'vaca') {
      for (const f of [-0.24, 0.24]) for (const l of [-1, 1]) m.cono(M.blanco, P(f, l * 0.12, 0.32), P(f + a * 0.08 * l * Math.sign(f), l * 0.12, 0.03), R(0.045), R(0.035)); m.parte();
      m.elip(M.blanco, P(0, 0, 0.48), [0.4, 0.2, 0.2], ej); m.elip(M.cuero, P(-0.1, 0.06, 0.54), [0.17, 0.17, 0.16], ej); m.elip(M.cuero, P(0.24, -0.05, 0.52), [0.12, 0.17, 0.15], ej); m.parte(); const z = 0.62 - pic * 0.25; m.elip(M.blanco, P(0.47, 0, z), [0.14, 0.1, 0.1], ej); m.elip(M.flor, P(0.58, 0, z - 0.04), [0.06, 0.08, 0.06], ej); for (const l of [-1, 1]) m.cono(M.hueso, P(0.42, l * 0.08, z + 0.08), P(0.42, l * 0.14, z + 0.17), R(0.022), R(0.012));
    } else if (tipo === 'cuervo') { m.elip(M.negro, P(0, 0, 0.12), [0.12, 0.06, 0.06], ej); m.elip(M.negro, P(0.1, 0, 0.19 - pic * 0.1), [0.05, 0.045, 0.045], ej); m.cono(M.metal, P(0.14, 0, 0.18 - pic * 0.1), P(0.2, 0, 0.17 - pic * 0.1), mi, mi * 0.6); }
    return m;
  };
  J.ESP = ESP;
})(globalThis.Juego);
