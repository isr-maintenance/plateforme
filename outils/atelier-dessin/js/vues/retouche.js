/* =====================================================================
   RETOUCHE DE LA COTATION D'UNE PERSPECTIVE (enseignants)
   ---------------------------------------------------------------------
   Ouverte depuis la fenêtre « Pièce » (bouton « ✎ Cotes », profs seulement).
   « Enregistrer pour tous » envoie la liste au serveur (action cotesSet) :
   chaque élève la reçoit à l'ouverture de l'atelier et toutes les 90 s
   (js/plateforme.js). Format des objets : js/dao/retouches.js.

   Ce que le prof peut faire :
   - choisir une ou plusieurs cotes (Maj + clic), les glisser : la ligne de
     cote s'éloigne ou se rapproche de la pièce, aimantée tous les 7 et
     alignée sur les autres cotes parallèles (Alt : sans aimant) ; glisser le
     chiffre seul ; glisser le fond : déplacer la vue ; molette : zoom ;
   - ajouter une cote entre deux éléments, dans toutes les combinaisons :
     sommet, centre, milieu d'arête, arête (la cote va jusqu'à elle) et
     contour de cercle ou d'arrondi (la cote touche son bord ; deux fois le
     même cercle : son diamètre), puis choisir le sens mesuré (longueur,
     largeur, hauteur) et le côté ;
   - tourner la pièce de l’angle voulu autour de la verticale (curseur, ⟲ ⟳ de 15°)
     pour coter plus facilement,
     et choisir si les élèves la voient ainsi (« Élèves : comme ici ») ;
     les cotes sont gardées en 3D (js/dao/retouches.js) : elles suivent la
     rotation et mesurent vraiment entre deux points éloignés dans les trois
     sens (hauteur d'un bossage par rapport à la semelle…) ;
   - aller vite : « + Arête » (un clic : sa longueur), « + Chaîne » (points
     cliqués à la suite, même ligne de cote), « Encombrement », « Trous »
     (renvoi Ø et position), « Ranger » (hors de la pièce, tous les 7 mm) ;
     le sens et le côté d'une nouvelle cote sont choisis pour qu'elle ne soit
     pas cachée par la pièce ;
   - fusionner une chaîne (8 + 12 → 20), scinder une cote sur un point ;
   - ajouter un angle (trois points ou deux arêtes), un renvoi (Ø, R, chanfrein, n × Ø, M) ou un texte ;
   - déplacer la flèche VF (son sens ne change pas) ;
   - vérifier la cotation avant de l'enregistrer.
   ===================================================================== */
import { brutPerspective } from '../dao/perspective.js';
import { svgObjet, bornesObjet, boiteTexte, coteObj, largeurTexte, vueObjet, gDepuis, cote3Vue, valeur3, angleDe, normAngle, angleObjet, projection, projVec, antecedent, retouche } from '../dao/retouches.js';
import { geo3D, tournable, dims } from '../dao/orientation.js';
import { esc, toast } from '../utils.js';
import { enregistrerCotes, estProf } from '../plateforme.js';

const C30 = Math.cos(Math.PI / 6);
const pr = ([x, y, z]) => [(x - y) * C30, -((x + y) * 0.5 + z)];
const f2 = (v) => Math.round(v * 100) / 100;
const nb = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const copie = (x) => JSON.parse(JSON.stringify(x));
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
const moins = (a, b) => [a[0] - b[0], a[1] - b[1]];
const fois = (a, k) => [a[0] * k, a[1] * k];
const pscal = (a, b) => a[0] * b[0] + a[1] * b[1];
const norme = (a) => Math.hypot(a[0], a[1]);
const unite = (a) => { const n = norme(a); return n > 1e-6 ? [a[0] / n, a[1] / n] : [0, 0]; };
const lire = (txt) => { const m = String(txt ?? '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };

/* les trois directions de la perspective isométrique (longueur 1 à l'écran = 1 mm) */
const AXES = { x: unite(pr([1, 0, 0])), y: unite(pr([0, 1, 0])), z: unite(pr([0, 0, 1])) };
const AXES3 = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const NOMS_AXES = { x: 'Longueur', y: 'Largeur', z: 'Hauteur' };
const AX3 = { x: 0, y: 1, z: 2 };
/** v = t·a + s·o (deux directions différentes) */
const decompose = (v, a, o) => { const det = a[0] * o[1] - a[1] * o[0]; return Math.abs(det) < 1e-9 ? [0, 0] : [(v[0] * o[1] - v[1] * o[0]) / det, (a[0] * v[1] - a[1] * v[0]) / det]; };
/** axe isométrique parallèle à u (à 1° près), ou null */
const axeDe = (u) => { for (const k of 'xyz') if (Math.abs(pscal(unite(u), AXES[k])) > 0.9998) return k; return null; };

/** Chiffre posé le long de la ligne de cote (comme la cotation automatique). */
function placerChiffre(o) {
  const c = coteObj(o.e1[0], o.e2[0], o.d[0], o.d[1], o.txt); o.m = c.m; o.ang = c.ang; o.an = c.an;
}
/* ---------- éléments visés et géométrie d'une cote ----------
   Un élément visé est un point { t:'p', p, a? } (sommet, milieu, centre),
   une arête { t:'l', p, q, s } (s : point cliqué) ou un contour courbe
   { t:'k', pts, s } (cercle, arc, cylindre : on cote sa tangente).
   La cote mesure selon l'axe ax ; ses lignes d'attache suivent ox. */
const extremite = (E, a, o) => {   // point du contour touché par une ligne d'attache, du côté cliqué
  const c = fois(E.pts.reduce((m, q) => plus(m, q), [0, 0]), 1 / E.pts.length);
  if (E.n) {   // cercle vu en perspective : on mesure dans son plan (vraie grandeur), son centre selon sa normale
    if (AXES[E.n] === a) return c;
    o = AXES['xyz'.split('').find((k) => k !== E.n && AXES[k] !== a)];
  }
  const cote = Math.sign(decompose(moins(E.s, c), a, o)[0]) || 1;
  let best = E.pts[0], bv = -Infinity;
  for (const q of E.pts) { const v = cote * decompose(moins(q, c), a, o)[0]; if (v > bv) { bv = v; best = q; } }
  return best;
};
/** point de la droite (p, q) atteint depuis R dans la direction a ; null si hors de l'arête */
const surArete = (R, E, a) => {
  const v = moins(E.q, E.p), [l, mu] = decompose(moins(E.p, R), a, fois(v, -1));
  if (!Number.isFinite(l) || mu < -0.04 || mu > 1.04 || Math.abs(a[0] * v[1] - a[1] * v[0]) < 1e-6 * norme(v)) return null;
  return plus(R, fois(a, l));
};
const projete = (pt, E) => { const v = moins(E.q, E.p), L2 = pscal(v, v) || 1; return plus(E.p, fois(v, Math.max(0, Math.min(1, pscal(moins(pt, E.p), v) / L2)))); };
/** points mesurés A et P d'une référence { E1, E2, ax, ox } ; null si la mesure n'existe pas dans ce sens */
function points(ref) {
  const a = AXES[ref.ax], o = AXES[ref.ox];
  const pt = (E) => (E.t === 'p' ? E.p : E.t === 'k' ? extremite(E, a, o) : null);
  let A = pt(ref.E1), P = pt(ref.E2);
  if (ref.E1.t === 'k' && ref.E2.t === 'k' && ref.E1.id != null && ref.E1.id === ref.E2.id && norme(moins(A, P)) < 0.01) {
    P = extremite({ ...ref.E2, s: plus(ref.E2.s, fois(moins(A, ref.E2.s), 2)) }, a, o);   // même contour : les deux bords (diamètre)
  }
  if (!A && !P) { A = projete(ref.E1.s, ref.E1); P = surArete(A, ref.E2, a); }
  else if (!A) { A = surArete(P, ref.E1, a); }
  else if (!P) { P = surArete(A, ref.E2, a); }
  if (!A || !P) return null;
  const [t, sv] = decompose(moins(P, A), a, o);
  return Math.abs(t) < 0.3 ? null : { A, P, t, s: sv };
}
/** Cote construite à partir de sa référence { E1, E2, ax, ox, k }. */
function coteRef(ref, txt) {
  const g = points(ref); if (!g) return null;
  const a = AXES[ref.ax], o = AXES[ref.ox], D1 = plus(g.A, fois(o, ref.k)), D2 = plus(D1, fois(a, g.t));
  const v = Math.abs(g.t), vr = Math.abs(v - Math.round(v)) < 0.15 ? Math.round(v) : v;   // dessin tracé point par point : 23,9 → 24
  const c = coteObj(g.A, g.P, D1, D2, txt ?? nb(vr));
  c.ref = { E1: elemCourt(ref.E1), E2: elemCourt(ref.E2), ax: ref.ax, ox: ref.ox, k: f2(ref.k) };
  return c;
}
/** élément gardé dans la cote (arrondi ; un contour est ramené à 32 points au plus) */
function elemCourt(E) {
  const r = (p) => p.map(f2), o = { t: E.t };
  if (E.t === 'p') o.p = r(E.p);
  if (E.t === 'l') { o.p = r(E.p); o.q = r(E.q); o.s = r(E.s); }
  if (E.t === 'k') { const pas = Math.max(1, Math.ceil(E.pts.length / 32)); o.pts = E.pts.filter((_, k) => k % pas === 0).map(r); o.s = r(E.s); if (E.id != null) o.id = E.id; if (E.n) o.n = E.n; }
  return o;
}
/** Mesure (en mm) d'une cote dont la ligne suit un axe ; null sinon. */
function mesure(o) {
  if (o.t !== 'q' || !o.d) return null;
  const u = moins(o.d[1], o.d[0]); return axeDe(u) ? norme(u) : null;
}
/** Référence d'une cote existante (cotes automatiques comprises), pour changer son sens ou son côté. */
function refDe(o) {
  if (o.ref?.E1) return o.ref;
  if (o.ref?.A) return { E1: { t: 'p', p: o.ref.A }, E2: { t: 'p', p: o.ref.P }, ax: o.ref.ax, ox: o.ref.ox, k: o.ref.k };
  if (o.t !== 'q' || !o.d || !o.e1 || !o.e2) return null;
  const ax = axeDe(moins(o.d[1], o.d[0])); let w = moins(o.e1[1], o.e1[0]);
  if (norme(w) < 0.01) w = moins(o.e2[1], o.e2[0]);
  const ox = norme(w) > 0.01 ? axeDe(w) : null;
  if (!ax || !ox || ax === ox) return null;
  const [, k] = decompose(moins(o.d[0], o.e1[0]), AXES[ax], AXES[ox]);
  return { E1: { t: 'p', p: o.e1[0] }, E2: { t: 'p', p: o.e2[0] }, ax, ox, k };
}
/** Direction des lignes d'attache d'une cote (vers l'extérieur). */
function dirAttache(o) {
  let w = moins(o.e1[1], o.e1[0]); if (norme(w) < 0.01) w = moins(o.e2[1], o.e2[0]);
  if (norme(w) < 0.01) { const u = unite(moins(o.d[1], o.d[0])); w = [-u[1], u[0]]; }
  return unite(w);
}
/** Arc SVG (A) en points (conversion « extrémités → centre » de la norme SVG). */
function arcPts(p1, rx, ry, phi, fa, fs, p2, n = 10) {
  rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry) return [p2];
  const c = Math.cos(phi * Math.PI / 180), sn = Math.sin(phi * Math.PI / 180);
  const dx = (p1[0] - p2[0]) / 2, dy = (p1[1] - p2[1]) / 2, x1 = c * dx + sn * dy, y1 = -sn * dx + c * dy;
  const l = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  let k = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1) / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
  if (fa === fs) k = -k;
  const cx1 = k * rx * y1 / ry, cy1 = -k * ry * x1 / rx, cx = c * cx1 - sn * cy1 + (p1[0] + p2[0]) / 2, cy = sn * cx1 + c * cy1 + (p1[1] + p2[1]) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry); let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI; else if (fs && dt < 0) dt += 2 * Math.PI;
  const out = []; for (let i = 1; i <= n; i++) { const t = t1 + dt * i / n; out.push([cx + rx * Math.cos(t) * c - ry * Math.sin(t) * sn, cy + rx * Math.cos(t) * sn + ry * Math.sin(t) * c]); }
  return out;
}
/** Dessin SVG de la pièce → arêtes droites et contours courbes (arcs, ellipses, cercles tracés point par point ou trait par trait). */
function lireDessin(svg) {
  const segs = [], morceaux = [];   // morceaux : petits traits et arcs, recollés ensuite en contours
  const ajoute = (p, q, courbe = false) => {
    if (![...p, ...q].every(Number.isFinite) || norme(moins(p, q)) < 0.05) return;
    if (!courbe && norme(moins(q, p)) >= 5) segs.push([p, q]); else morceaux.push([p, q]);
  };
  for (const m of svg.matchAll(/<line[^>]*?x1="([-\d.]+)"[^>]*?y1="([-\d.]+)"[^>]*?x2="([-\d.]+)"[^>]*?y2="([-\d.]+)"/g)) ajoute([+m[1], +m[2]], [+m[3], +m[4]]);
  const cercles = [];
  for (const m of svg.matchAll(/<circle[^>]*?cx="([-\d.]+)"[^>]*?cy="([-\d.]+)"[^>]*?r="([-\d.]+)"/g)) {
    const c = [+m[1], +m[2]], r = +m[3]; if (r > 0.8) cercles.push(Array.from({ length: 33 }, (_, k) => [c[0] + r * Math.cos(k * Math.PI / 16), c[1] + r * Math.sin(k * Math.PI / 16)]));
  }
  for (const m of svg.matchAll(/<path[^>]*?\sd="([^"]+)"/g)) {
    const toks = m[1].match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, cmd = '', cur = [0, 0], dep = [0, 0];
    const n = () => parseFloat(toks[i++]);
    const ARGS = { c: 6, s: 4, q: 4, t: 2 };
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      const rel = cmd === cmd.toLowerCase(), c = cmd.toLowerCase();
      if (c === 'z') { ajoute(cur, dep); cur = dep; if (i < toks.length && !/[a-zA-Z]/.test(toks[i])) i++; continue; }
      if (c === 'm') { const x = n(), y = n(); cur = rel ? [cur[0] + x, cur[1] + y] : [x, y]; dep = cur; cmd = rel ? 'l' : 'L'; continue; }
      if (c === 'l') { const x = n(), y = n(), p = rel ? [cur[0] + x, cur[1] + y] : [x, y]; ajoute(cur, p); cur = p; continue; }
      if (c === 'h') { const x = n(), p = [rel ? cur[0] + x : x, cur[1]]; ajoute(cur, p); cur = p; continue; }
      if (c === 'v') { const y = n(), p = [cur[0], rel ? cur[1] + y : y]; ajoute(cur, p); cur = p; continue; }
      if (c === 'a') {
        const rx = n(), ry = n(), phi = n(), fa = n(), fs = n(), x = n(), y = n(), p2 = rel ? [cur[0] + x, cur[1] + y] : [x, y];
        let prec = cur; for (const q of arcPts(cur, rx, ry, phi, fa, fs, p2)) { ajoute(prec, q, true); prec = q; } cur = p2; continue;
      }
      if (ARGS[c]) { const v = []; for (let k = 0; k < ARGS[c]; k++) v.push(n()); const x = v[v.length - 2], y = v[v.length - 1], p = rel ? [cur[0] + x, cur[1] + y] : [x, y]; ajoute(cur, p, true); cur = p; continue; }
      i++;   // jeton inconnu : on avance
    }
  }
  // recoller les morceaux bout à bout (dans un sens ou dans l'autre) : chaque chaîne d'au moins 3 morceaux est un contour
  const cle = (p) => `${Math.round(p[0] * 20)}|${Math.round(p[1] * 20)}`, parBout = new Map();
  morceaux.forEach((g, k) => { for (const p of g) { const c = cle(p); if (!parBout.has(c)) parBout.set(c, []); parBout.get(c).push(k); } });
  const pris = new Set(), courbes = [...cercles];
  const suivant = (p, k0) => (parBout.get(cle(p)) || []).find((k) => k !== k0 && !pris.has(k));
  for (let k = 0; k < morceaux.length; k++) {
    if (pris.has(k)) continue;
    pris.add(k); let pts = [...morceaux[k]];
    for (let sens = 0; sens < 2; sens++) {   // prolonger par la fin, puis par le début
      for (;;) {
        const bout = pts[pts.length - 1], j = suivant(bout, -1); if (j == null) break;
        pris.add(j); const [a, b] = morceaux[j]; pts.push(norme(moins(a, bout)) < 0.06 ? b : a);
      }
      pts.reverse();
    }
    if (pts.length >= 4) courbes.push(pts);
    else for (let q = 1; q < pts.length; q++) segs.push([pts[q - 1], pts[q]]);
  }
  return { segs: segs.filter(([a, b]) => norme(moins(a, b)) > 0.3), courbes };
}

export function ouvrirRetouche(pc, { surFin } = {}) {
  if (!estProf() || !pc?.id) return;
  const [L0, P0] = dims(pc), peutTourner = tournable(pc);
  /* brouillon gardé sur l'appareil tant que le serveur n'a pas accepté l'enregistrement */
  const CLE = 'atelier.cotes-brouillon.' + pc.id;
  const lireBrouillon = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  const garderBrouillon = (o) => { try { if (o) localStorage.setItem(CLE, JSON.stringify(o)); else localStorage.removeItem(CLE); } catch (e) { /* stockage plein ou bloqué */ } };
  const brouillon = lireBrouillon(), enLigne = retouche(pc.id);
  let angPub = angleDe(Array.isArray(brouillon) ? brouillon : enLigne);   // orientation montrée aux élèves (degrés)
  let ang = peutTourner ? angPub : 0;                                       // orientation affichée ici (degrés)
  let objs = [], sel = new Set(), mode = 'choisir', clics = [], survol = null, drag = null, guide = null, modifie = Array.isArray(brouillon), confirmeAuto = false, aimant = true, verif = null, forcer = false, chaine = null;
  const pile = [];
  let erreur = Array.isArray(brouillon) ? '· brouillon repris (pas encore enregistré pour les élèves)' : '';
  const memo = () => { pile.push(copie(objs)); if (pile.length > 80) pile.shift(); modifie = true; verif = null; forcer = false; };
  const seul = () => (sel.size === 1 ? [...sel][0] : null);

  /* ---------- la pièce dans l'orientation affichée ---------- */
  let rot, pj, pv, B, geo, D3, sommets, aretes, milieux, contours, vb0, vb, centre;
  const couvert = new Map();
  function charger() {
    rot = { a: ang, L: L0, P: P0 }; pj = projection(rot); pv = projVec(rot);
    B = brutPerspective(pc, { a: ang });
    geo = geo3D(pc, ang);
    D3 = dims(pc);
    couvert.clear();
    if (geo) {
      sommets = geo.sommets.map((a) => ({ p: pj(a), a, type: 'sommet' }));
      for (const C of geo.cercles) sommets.push({ p: pj(C.c), a: C.c, d: C.trou ? C.d : null, C, type: C.trou ? 'centre du trou' : 'centre du cercle' });
      aretes = geo.aretes.map((e) => ({ p: pj(e.a), q: pj(e.b), a: e.a, b: e.b }));
      contours = geo.cercles.flatMap((C, id) => C.arcs.map((pts) => { const p2 = pts.map(pj); return { pts: p2, id, C, n: C.n, ferme: norme(moins(p2[0], p2[p2.length - 1])) < 0.5 }; }));
    } else {   // pièce de révolution : lecture du dessin (pas de 3D)
      sommets = B.sommets.map((s) => ({ p: [s[0], s[1]], a: Array.isArray(s[2]) ? s[2] : null, d: s[3], type: s[3] ? 'centre du trou' : 'sommet' }));
      const dessin = lireDessin(B.corps);
      aretes = (B.aretes || []).map(([p, q2, a, b]) => ({ p, q: q2, a, b }));
      for (const [p, q2] of dessin.segs) if (!aretes.some((e) => norme(moins(e.p, p)) + norme(moins(e.q, q2)) < 0.2 || norme(moins(e.p, q2)) + norme(moins(e.q, p)) < 0.2)) aretes.push({ p, q: q2 });
      contours = dessin.courbes.map((pts, id) => { const ferme = norme(moins(pts[0], pts[pts.length - 1])) < 0.5; return { pts, id, ferme, n: (pc.rev ? 'x' : null) || (pts.length >= (ferme ? 8 : 14) ? normale(pts) : null) }; });
      for (const c of contours.filter((x) => x.ferme && x.pts.length >= 8)) {
        const m = fois(c.pts.reduce((a, q2) => plus(a, q2), [0, 0]), 1 / c.pts.length);
        if (!sommets.some((x) => norme(moins(x.p, m)) < 1)) sommets.push({ p: m, a: null, type: 'centre du cercle' });
      }
    }
    milieux = aretes.filter((e) => norme(moins(e.q, e.p)) > 6).map((e) => ({ p: fois(plus(e.p, e.q), 0.5), a: e.a && e.b ? e.a.map((v, k) => (v + e.b[k]) / 2) : null, type: 'milieu d’arête' }));
    const pts = [...B.corpsBornes, ...objs.map(vue).filter(Boolean).flatMap(bornesObjet), ...B.auto.flatMap(bornesObjet)];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), M = 36;
    vb0 = [Math.min(...xs) - M, Math.min(...ys) - M, Math.max(...xs) - Math.min(...xs) + 2 * M, Math.max(...ys) - Math.min(...ys) + 2 * M];
    vb = [...vb0];
    const cx = B.corpsBornes.map((p) => p[0]), cy = B.corpsBornes.map((p) => p[1]);
    centre = [(Math.min(...cx) + Math.max(...cx)) / 2, (Math.min(...cy) + Math.max(...cy)) / 2];
    fond._accroches = { sommets, aretes, contours, geo, rot, objs: () => objs };   // lecture par les tests automatiques
  }
  /** plan d'un cercle vu en perspective : le petit axe de son ellipse suit la normale (rapport des axes ≈ 0,58) */
  function normale(pts) {
    const m = fois(pts.reduce((a, q2) => plus(a, q2), [0, 0]), 1 / pts.length);
    let xx = 0, yy = 0, xy = 0; for (const p of pts) { const d = moins(p, m); xx += d[0] * d[0]; yy += d[1] * d[1]; xy += d[0] * d[1]; }
    const tr = xx + yy, det = xx * yy - xy * xy, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const ratio = Math.sqrt(Math.max(0, l2) / (l1 || 1)); if (ratio < 0.3 || ratio > 0.85) return null;
    const v = Math.abs(xy) > 1e-9 ? unite([l2 - yy, xy]) : (xx < yy ? [1, 0] : [0, 1]);
    const k = 'xyz'.split('').sort((a, b) => Math.abs(pscal(v, AXES[b])) - Math.abs(pscal(v, AXES[a])))[0];
    return Math.abs(pscal(v, AXES[k])) > 0.9 ? k : null;
  }
  /** objet tel qu'il se montre ici (null : posé dans une autre orientation) */
  const vue = (o) => vueObjet(o, rot);
  /** g de l'objet dans le repère affiché */
  const gIci = (o) => o.g;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  /** cote 3D (pièce d'origine) arrondie posée sur l'objet */
  const poser = (o, gd) => {
    const g = { ...gd };
    for (const k of ['A', 'B', 'D', 'c', 'p1', 'p2', 'od']) if (g[k]) g[k] = g[k].map(r3);
    if (!g.mt) delete g.mt; if (!g.dq) delete g.dq;
    o.g = g; return o;
  };
  /** sens 3D dont le dessin suit la direction v (écran), pour reprendre une ancienne cote */
  const axeVu = (v) => { const n = norme(v); if (n < 1e-6) return null; for (const k of 'xyz') { const u = pv(AXES3[k]), m = norme(u); if (m > 1e-6 && Math.abs(v[0] * u[1] - v[1] * u[0]) / (n * m) < 0.01) return k; } return null; };

  /* ---------- objets 2D d'avant → cotes 3D (quand la pièce le permet) ---------- */
  function lever(p) {
    let best = null, bd = 0.5;
    for (const s of sommets) if (s.a) { const d = norme(moins(s.p, p)); if (d < bd) { bd = d; best = s.a; } }
    if (best) return best;
    for (const e of aretes) {
      if (!e.a) continue;
      const v = moins(e.q, e.p), L2 = pscal(v, v); if (L2 < 1e-6) continue;
      const t = pscal(moins(p, e.p), v) / L2; if (t < -0.01 || t > 1.01) continue;
      if (norme(moins(plus(e.p, fois(v, t)), p)) < 0.4) return e.a.map((x, k) => x + t * (e.b[k] - x));
    }
    return null;
  }
  /** vecteur 3D (dans le plan des deux axes autres que ax) qui se voit comme w à l'écran */
  function vecteur3(w, ax) {
    const [j, l] = [0, 1, 2].filter((k) => k !== AX3[ax]), ej = [0, 0, 0], el = [0, 0, 0]; ej[j] = 1; el[l] = 1;
    const [a, b] = decompose(w, pv(ej), pv(el)); return [0, 1, 2].map((k) => (k === j ? a : k === l ? b : 0));
  }
  const mtDe = (o) => ({ a: ang, m: o.m, ang: o.ang ?? 0, an: o.an || 'middle', ...(o.rp ? { rp: o.rp } : {}), ...(o.court != null ? { court: o.court } : {}) });
  function versG(o) {
    if (o.g || o.t === 'x' && o.orient != null) return o;
    const { g3, ref, ...r } = o;
    if (g3 && rot) {   // cote automatique : déjà en 3D (repère affiché)
      const rq = { q: Math.round(ang / 90) % 4, L: L0, P: P0 };   // pièce dessinée tournée d'un quart de tour
      if (o.t === 'q') { if (!o.d) return null; const g = { ...gDepuis(g3, rq), mt: mtDe(o) }; return poser({ t: 'q', txt: o.txt }, g); }
      if (o.t === 'r') return poser({ t: 'r', txt: o.txt, sg: o.sg }, { c: gDepuis({ c: g3.c }, rq).c, dq: [f2(o.q[0] - o.c[0]), f2(o.q[1] - o.c[1])] });
    }
    const ici = angleObjet(o) === ang;
    if (g3 && !ici) return null;
    if (g3 && ang) r.oa = ang;
    if (!geo || !ici) return g3 ? r : o;
    if (o.t === 'q' && o.d && o.e1 && o.e2) {
      const A = lever(o.e1[0]), Bp = lever(o.e2[0]), ax = axeVu(moins(o.d[1], o.d[0]));
      if (A && Bp && ax) {
        const w1 = moins(o.e1[1], o.e1[0]), w2 = moins(o.e2[1], o.e2[0]), w = norme(w1) > 0.01 ? w1 : w2, base = norme(w1) > 0.01 ? A : Bp;
        if (norme(w) > 0.01) {
          const v = vecteur3(w, ax), n = Math.hypot(...v);
          if (n > 0.01) {
            const g = { A, B: Bp, ax, D: base.map((x, k) => x + v[k]), od: v.map((x) => x / n), mt: mtDe(o) };
            const c = cote3Vue(g, o.txt, rot);
            if (c.d && norme(moins(c.d[0], o.d[0])) + norme(moins(c.d[1], o.d[1])) < 1.2) { const { oq: _q, oa: _a, e1, e2, d, m, ang: _g, an, rp, court, ...reste } = r; return poser({ ...reste }, g); }
          }
        }
      }
    }
    if (o.t === 'r') { const c = lever(o.c); if (c) return poser({ t: 'r', txt: o.txt, sg: o.sg }, { c, dq: [f2(o.q[0] - o.c[0]), f2(o.q[1] - o.c[1])] }); }
    return g3 ? r : o;
  }

  const fond = document.createElement('div');
  fond.className = 'rt-fond';
  fond.innerHTML = `<div class="rt-boite panel" role="dialog" aria-label="Retoucher la cotation">
    <div class="rt-tete"><h2>Cotation : ${esc(pc.nom)}</h2><span class="muted rt-etat"></span></div>
    <div class="rt-barre">
      <button class="btn" type="button" data-rt="choisir" title="Choisir et déplacer (Échap)">✥ Choisir</button>
      <button class="btn" type="button" data-rt="cote" title="Cote entre deux éléments (reste actif : plusieurs cotes à la suite)">+ Cote</button>
      <button class="btn" type="button" data-rt="arete" title="Un clic sur une arête : sa longueur. Un clic sur un trou : son renvoi Ø.">+ Arête</button>
      <button class="btn" type="button" data-rt="chaine" title="Clique les points l'un après l'autre : une cote entre chaque, sur la même ligne (Entrée : fini)">+ Chaîne</button>
      <button class="btn" type="button" data-rt="angle">+ Angle</button>
      <button class="btn" type="button" data-rt="renvoi">+ Renvoi</button>
      <button class="btn" type="button" data-rt="texte">+ Texte</button>
      <span class="rt-sep"></span>
      <button class="btn" type="button" data-rt="encombrement" title="Longueur, largeur et hauteur totales, si elles manquent">▭ Encombrement</button>
      <button class="btn" type="button" data-rt="trous" title="Renvoi Ø et position de chaque trou, s'ils manquent">◎ Trous</button>
      <button class="btn" type="button" data-rt="ranger" title="Toutes les cotes hors de la pièce, tous les 7 mm, sans chevauchement">⇶ Ranger</button>
      <span class="rt-sep"></span>
      <span class="rt-groupe rt-orient" title="Tourner la pièce autour de la verticale, de l'angle que tu veux, pour coter plus facilement"><button class="btn" type="button" data-rt="tourner-g" aria-label="Tourner de 15° vers la gauche" title="15° vers la gauche">⟲</button><input type="range" min="0" max="359" step="1" value="0" data-rt-angle aria-label="Angle de la pièce" style="width:110px;vertical-align:middle"><button class="btn" type="button" data-rt="tourner-d" aria-label="Tourner de 15° vers la droite" title="15° vers la droite">⟳</button><input type="number" min="0" max="359" step="1" value="0" data-rt-deg aria-label="Angle en degrés" style="width:4.2em"> °</span>
      <label class="rt-aimant rt-pub" title="Les élèves voient la perspective dans cette orientation (la flèche VF garde la vraie face avant)"><input type="checkbox" data-rt-pub> Élèves : comme ici</label>
      <label class="rt-aimant" title="Les lignes de cote s'accrochent tous les 7 mm et s'alignent entre elles (Alt pendant le glissé : sans aimant)"><input type="checkbox" data-rt-aimant checked> 🧲 Aimanter</label>
      <span class="rt-sep"></span>
      <button class="btn" type="button" data-rt="annuler" title="Ctrl+Z">↶ Annuler</button>
      <button class="btn" type="button" data-rt="verifier">✓ Vérifier</button>
      <button class="btn" type="button" data-rt="auto">Revenir à l'automatique</button>
      <span class="rt-sep"></span>
      <button class="btn primary" type="button" data-rt="enregistrer">Enregistrer pour tous</button>
      <button class="btn" type="button" data-rt="fermer">Fermer</button>
    </div>
    <div class="rt-prop"></div>
    <div class="rt-verif" hidden></div>
    <p class="rt-aide muted small">Préparation de la pièce… (un solide : quelques secondes la première fois)</p>
    <div class="rt-zone">
      <svg class="rt-svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="rt-zoom"><button class="btn sm" type="button" data-z="moins" title="Dézoomer">−</button><button class="btn sm" type="button" data-z="plus" title="Zoomer">+</button><button class="btn sm" type="button" data-z="ajuster" title="Tout voir">⤢</button></div>
    </div>
  </div>`;
  document.body.appendChild(fond);
  const svg = fond.querySelector('.rt-svg'), prop = fond.querySelector('.rt-prop'), aide = fond.querySelector('.rt-aide'), boiteVerif = fond.querySelector('.rt-verif');
  let pret = false;

  const AIDES = {
    choisir: 'Clique sur une cote pour la choisir (Maj + clic : plusieurs). Glisse la ligne : elle s’éloigne ou se rapproche de la pièce ; glisse le chiffre : il bouge seul. Glisse le fond pour déplacer la vue, molette pour zoomer. Suppr : effacer. ⟲ ⟳ ou le curseur : tourner la pièce de l’angle voulu ; « Ranger » replace alors les cotes pour cette vue.',
    cote: () => (clics.length ? 'Clique sur le second élément : sommet, centre, milieu, arête ou cercle (deux fois le même cercle : son diamètre). Le sens et le côté sont choisis tout seuls ; tu peux enchaîner une autre cote. Échap : fini.' : 'Clique sur le premier élément de la cote : un sommet, un centre, le milieu d’une arête, une arête ou un cercle.'),
    arete: 'Clique sur une arête : sa longueur est cotée hors de la pièce. Clique sur un trou : son renvoi Ø. Échap : fini.',
    chaine: () => (chaine ? 'Clique le point suivant : la cote se met sur la même ligne. Entrée ou Échap : la chaîne est finie.' : clics.length ? 'Clique le deuxième point de la chaîne.' : 'Clique le premier point de la chaîne (sommet, centre, arête…).'),
    angle: () => (clics.length === 1 && clics[0].t === 'l' ? 'Clique sur la seconde arête (ou sur un point du second côté).' : ['Clique sur le sommet de l’angle, ou sur une première arête.', 'Clique un point sur le premier côté de l’angle.', 'Clique un point sur le second côté.'][clics.length]),
    renvoi: 'Clique sur un trou, un arrondi ou un chanfrein : un renvoi est ajouté. Choisis ensuite Ø, R, chanfrein… et glisse son coude.',
    texte: 'Clique là où le texte doit aller, puis écris-le dans la case.',
    scinder: 'Clique sur le point où la cote doit être coupée en deux (un sommet, un point d’arête…).',
  };
  const versSvg = (ev) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const r = p.matrixTransform(m); return [r.x, r.y]; };
  const echelle = () => { const r = svg.getBoundingClientRect(); return Math.max(vb[2] / Math.max(1, r.width), vb[3] / Math.max(1, r.height)); };
  /** élément visé : sommet, centre ou milieu (points), sinon arête ou contour courbe */
  function accroche(pt) {
    const e = echelle();
    let pnt = null, dp = Infinity;
    for (const x of sommets) { const d = norme(moins(x.p, pt)); if (d < 10 * e && d < dp) { dp = d; pnt = x; } }
    if (!pnt) for (const x of milieux) { const d = norme(moins(x.p, pt)); if (d < 7 * e && d < dp) { dp = d; pnt = x; } }
    let lig = null, dl = 8 * e;
    for (const ar of aretes) { const r = projete(pt, ar), d = norme(moins(r, pt)); if (d < dl) { dl = d; lig = { t: 'l', p: ar.p, q: ar.q, a: ar.a, b: ar.b, s: r, type: 'arête' }; } }
    for (const c of contours) for (let k = 1; k < c.pts.length; k++) {
      const r = projete(pt, { p: c.pts[k - 1], q: c.pts[k] }), d = norme(moins(r, pt));
      if (d < dl) { dl = d; lig = { t: 'k', pts: c.pts, id: c.id, n: c.n, C: c.C, s: r, type: c.C?.trou || c.ferme ? 'contour du cercle' : 'contour courbe' }; }
    }
    if (pnt && !(lig && dl < 3 * e && dl < dp * 0.5 && dp > 2 * e)) return { t: 'p', p: pnt.p, a: pnt.a, d: pnt.d, C: pnt.C, type: pnt.type };
    return lig;
  }
  const pointDe = (E) => (E.t === 'p' ? E.p : E.s);

  /* ---------- cotes 3D : points mesurés, placement automatique ---------- */
  const s3 = (a, b) => a.map((v, k) => v - b[k]), n3 = (a) => Math.hypot(...a), d3 = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
  const axe3 = (v) => { const n = n3(v); if (n < 1e-6) return null; for (let k = 0; k < 3; k++) if (Math.abs(v[k]) / n > 0.999) return 'xyz'[k]; return null; };
  /** point 3D d'un élément visé (arête : le point cliqué) */
  function rep3(E) {
    if (E.t === 'p') return E.a;
    if (E.t === 'k') return E.C?.c || null;
    if (E.t === 'l' && E.a && E.b) { const v = moins(E.q, E.p), L2 = pscal(v, v) || 1, t = Math.max(0, Math.min(1, pscal(moins(E.s, E.p), v) / L2)); return E.a.map((x, k) => x + t * (E.b[k] - x)); }
    return null;
  }
  /** deux éléments → points mesurés A, B et axes exclus (sens des arêtes) */
  function paire3(E1, E2) {
    if (E1.t === 'k' && E2.t === 'k' && E1.C && E1.C === E2.C) {   // même cercle : diamètre
      const C = E1.C, j = 'xyz'.split('').filter((k) => k !== C.n);
      if (!C.n) return null;
      const ax = j.includes('x') ? 'x' : j[0], e = [0, 0, 0]; e[AX3[ax]] = C.r;
      return { A: C.c.map((v, k) => v - e[k]), B: C.c.map((v, k) => v + e[k]), excl: new Set(j.filter((k) => k !== ax).concat(C.n)) };
    }
    const excl = new Set(), seg = (E) => { const a = axe3(s3(E.b, E.a)); if (a) excl.add(a); return [E.a, E.b]; };
    const P1 = E1.t === 'l' ? null : rep3(E1), P2 = E2.t === 'l' ? null : rep3(E2);
    if ((E1.t !== 'l' && !P1) || (E2.t !== 'l' && !P2) || (E1.t === 'l' && !E1.a) || (E2.t === 'l' && !E2.a)) return null;
    const surSeg = ([a, b], X) => { const v = s3(b, a), L2 = d3(v, v) || 1, t = Math.max(0, Math.min(1, d3(s3(X, a), v) / L2)); return a.map((x, k) => x + t * v[k]); };
    if (P1 && P2) return { A: P1, B: P2, excl };
    if (P1) return { A: P1, B: surSeg(seg(E2), P1), excl };
    if (P2) return { A: surSeg(seg(E1), P2), B: P2, excl };
    // deux arêtes : points les plus proches (on part des points cliqués)
    const s1 = seg(E1), s2 = seg(E2); let A = rep3(E1), Bp = surSeg(s2, A);
    for (let i = 0; i < 6; i++) { A = surSeg(s1, Bp); Bp = surSeg(s2, A); }
    return { A, B: Bp, excl };
  }
  const axesPossibles = (A, Bp, excl = new Set()) => 'xyz'.split('').filter((k) => !excl.has(k) && Math.abs(Bp[AX3[k]] - A[AX3[k]]) > 0.3).sort((a, b) => Math.abs(Bp[AX3[b]] - A[AX3[b]]) - Math.abs(Bp[AX3[a]] - A[AX3[a]]));
  /** le point écran est-il couvert par la pièce ? (rayon de vue à travers la matière) */
  function couvre(p) {
    const k = `${Math.round(p[0] * 2)}|${Math.round(p[1] * 2)}`; if (couvert.has(k)) return couvert.get(k);
    const { X0, k: kv } = antecedent(rot)(p[0], p[1]);
    const [mn, mx] = geo.bornes; let t0 = -Infinity, t1 = Infinity;
    for (let k2 = 0; k2 < 3; k2++) {
      if (Math.abs(kv[k2]) < 1e-9) { if (X0[k2] < mn[k2] - 0.2 || X0[k2] > mx[k2] + 0.2) t1 = -Infinity; continue; }
      const lo = (mn[k2] - 0.2 - X0[k2]) / kv[k2], hi = (mx[k2] + 0.2 - X0[k2]) / kv[k2]; t0 = Math.max(t0, Math.min(lo, hi)); t1 = Math.min(t1, Math.max(lo, hi));
    }
    let r = false;
    if (t1 > t0) { const n = Math.min(160, Math.ceil((t1 - t0) / 0.6)); for (let i = 0; i <= n && !r; i++) { const t = t0 + ((t1 - t0) * i) / n; r = geo.dedans([X0[0] + kv[0] * t, X0[1] + kv[1] * t, X0[2] + kv[2] * t]); } }
    couvert.set(k, r); return r;
  }
  const portee = (g) => { const k = AX3[g.ax]; return [Math.min(g.A[k], g.B[k]), Math.max(g.A[k], g.B[k])]; };
  /** coins du chiffre (rectangle tourné avec le texte) ; null si pas de chiffre */
  function coinsTexte(v) {
    if (!v) return null;
    if (v.t !== 'q' || !v.ang) { const b = boiteTexte(v); return b && [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; }
    if (!v.m || v.txt === '' || v.txt == null) return null;
    const w = largeurTexte(v.txt), x0 = v.an === 'start' ? 0 : v.an === 'end' ? -w : -w / 2, a = (v.ang * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    return [[x0, -9], [x0 + w, -9], [x0 + w, 2], [x0, 2]].map(([x, y]) => [v.m[0] + x * c - y * sn, v.m[1] + x * sn + y * c]);
  }
  const rect4 = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  function chevauche(P, Q, marge = 0.5) {
    if (!P || !Q) return false;
    for (const R of [P, Q]) for (let i = 0; i < 4; i++) {
      const a = R[i], b = R[(i + 1) % 4], n = [a[1] - b[1], b[0] - a[0]], L = Math.hypot(...n) || 1, u = [n[0] / L, n[1] / L];
      const pp = P.map((p) => p[0] * u[0] + p[1] * u[1]), qq = Q.map((p) => p[0] * u[0] + p[1] * u[1]);
      if (Math.max(...pp) < Math.min(...qq) + marge || Math.max(...qq) < Math.min(...pp) + marge) return false;
    }
    return true;
  }
  /** note d'un placement (plus petit = mieux) : cote cachée par la pièce, chiffre sur la pièce ou sur un autre, attaches longues */
  function noter(g, boites) {
    const c = cote3Vue(g, undefined, rot); if (!c.d) return null;
    let dedans = 0;
    for (let i = 1; i < 10; i++) if (couvre(plus(c.d[0], fois(moins(c.d[1], c.d[0]), i / 10)))) dedans++;
    let ext = 0, nbe = 0;
    for (const [a, b] of [c.e1, c.e2, ...(c.ex || [])]) for (let i = 2; i <= 8; i++) { nbe++; if (couvre(plus(a, fois(moins(b, a), i / 8)))) ext++; }
    const bt = coinsTexte(c), chev = bt ? boites.filter((b) => chevauche(bt, b, -1)).length : 0;
    const txt = bt && (couvre(fois(plus(bt[0], bt[2]), 0.5)) || couvre(bt[0]) || couvre(bt[2])) ? 1 : 0;
    const k = AX3[g.ax], att = n3(s3(g.D, g.A).map((v, j) => (j === k ? 0 : v))) + n3(s3(g.D, g.B).map((v, j) => (j === k ? 0 : v)));
    return { score: 100 * dedans / 9 + 40 * ext / Math.max(1, nbe) + 40 * txt + 60 * chev + 0.25 * att, box: bt };
  }
  const boitesSauf = (exclure) => {
    const b = objs.map((o, i) => (exclure.has(i) ? null : vue(o))).filter((v) => v && v.t !== 'v').map(coinsTexte).filter(Boolean);
    const vf = objs.map(vue).find((v) => v?.t === 'v'), pts = vf ? [vf.s, vf.e] : B.vfPts;   // la flèche VF et son étiquette
    if (pts?.length === 2) b.push(rect4([Math.min(pts[0][0], pts[1][0]) - 4, Math.min(pts[0][1], pts[1][1]) - 16, Math.max(pts[0][0], pts[1][0]) + 6, Math.max(pts[0][1], pts[1][1]) + 4]));
    return b;
  };
  /** chiffres d'une chaîne : au milieu de chaque cote ; ceux qui se touchent montent d'un rang, à l'horizontale, avec un trait de rappel */
  function etagerChiffres(membres, autres = []) {
    if (membres.length < 2) return;
    const prises = [];
    const tri = membres.map((o) => [o, gIci(o)]).sort((a, b) => portee(a[1])[0] - portee(b[1])[0]);
    for (const [o, g] of tri) {
      const c = cote3Vue(g, o.txt, rot, { centre: true });
      if (!c.d || !c.m) continue;
      const mt = { a: ang, m: c.m, ang: c.ang ?? 0, an: c.an || 'middle' }, bt = coinsTexte({ ...c, txt: o.txt ?? c.txt });
      const gene = (b, tout = true) => prises.some((x) => chevauche(b, x, -0.5)) || (tout && autres.some((x) => chevauche(b, x, -0.5)));
      if (!gene(bt)) { poser(o, { ...g, mt }); prises.push(bt); continue; }
      const w = unite(pv(g.od)), mil = fois(plus(c.d[0], c.d[1]), 0.5), wt = largeurTexte(o.txt ?? c.txt);
      let fait = false;
      for (let niv = 1; niv <= 3 && !fait; niv++) {
        const e3 = 6 + niv * 11, m = [f2(mil[0] + w[0] * e3), f2(mil[1] + w[1] * e3 + 3)], r = rect4([m[0] - wt / 2, m[1] - 9, m[0] + wt / 2, m[1] + 2]);
        if (gene(r)) { if (niv < 3) continue; if (!gene(bt, false)) { poser(o, { ...g, mt }); prises.push(bt); fait = true; break; } }
        poser(o, { ...g, mt: { a: ang, m, ang: 0, an: 'middle', rp: [mil.map(f2), [f2(m[0] - w[0] * 5), f2(m[1] - 3 - w[1] * 5)]] } });
        prises.push(r); fait = true;
      }
    }
  }
  /** coins du chiffre (rectangle tourné avec le texte) ; null si pas de chiffre */
  function placements(A, Bp, ax, { exclure = -1, global = false } = {}) {
    const k = AX3[ax], autres = objs.map((o, i) => [o, i]).filter(([o, i]) => i !== exclure && o.t === 'q' && o.g && vue(o)).map(([o]) => gIci(o));
    const boites = boitesSauf(new Set([exclure]));
    const [mn, mx] = geo.bornes, [p0, p1] = [Math.min(A[k], Bp[k]), Math.max(A[k], Bp[k])], out = [];
    for (const j of [0, 1, 2]) for (const s of [1, -1]) {
      if (j === k) continue;
      const od = [0, 0, 0]; od[j] = s;
      const ext = s > 0 ? Math.max(A[j], Bp[j]) : Math.min(A[j], Bp[j]), glob = (s > 0 ? mx[j] : mn[j]) + s * 10;
      const niveaux = global ? [glob] : [glob, ext + s * 10].filter((v, i, t) => i === 0 || Math.abs(v - t[0]) > 2);
      for (const base of [A, Bp]) for (const niv0 of niveaux) {
        let niv = niv0, n = 0;
        const gene = (v) => autres.some((g) => g.ax === ax && g.od && Math.abs(g.od[j] - s) < 1e-3 && Math.abs(g.D[j] - v) < 2 && Math.min(p1, portee(g)[1]) - Math.max(p0, portee(g)[0]) > 0.5);
        while (gene(niv) && n < 8) { niv += s * 7; n++; }
        for (let e = 0; e < 3; e++) {
          const D = [...base]; D[j] = niv + 7 * s * e;
          const r = noter({ A, B: Bp, ax, D, od }, boites); if (!r) continue;
          out.push({ D, od, j, s, score: r.score + 2 * (n + e) + (base === A ? 0 : 0.3) });
        }
      }
    }
    out.sort((a, b) => a.score - b.score);
    return out;
  }
  /** nouvelle cote 3D (repère affiché) ; txt : chiffre imposé */
  function cote3(A, Bp, ax, opts = {}) {
    const pl = placements(A, Bp, ax, opts)[0]; if (!pl) return null;
    return poser({ t: 'q', ...(opts.txt ? { txt: opts.txt } : {}) }, { A: A.map(f2), B: Bp.map(f2), ax, D: pl.D.map(f2), od: pl.od });
  }
  function nouvelleCote3(E1, E2) {
    const pa = paire3(E1, E2); if (!pa) return null;
    const ax = axesPossibles(pa.A, pa.B, pa.excl)[0]; if (!ax) return null;
    return cote3(pa.A, pa.B, ax);
  }
  /** renvoi d'un cercle (Ø, ou M pour un taraudage), coude vers l'extérieur */
  function renvoi3(C, boites = boitesSauf(new Set())) {
    const o = poser({ t: 'r', sg: 1, txt: C.M ? `M${nb(C.M)}` : `Ø${nb(C.d ?? 2 * C.r)}` }, { c: C.c.map(f2), dq: [22, -24] });
    placerRenvoi(o, boites); return o;
  }
  /** coude d'un renvoi : la direction où le texte et le bout du trait sont hors de la pièce et des autres chiffres */
  function placerRenvoi(o, boites) {
    const c = pj(o.g.c);
    let best = null;
    for (const L of [28, 42, 58]) for (const a of [-60, -120, -35, -145, 35, 145, -90, 90]) {
      const t = (a * Math.PI) / 180, dq = [f2(L * Math.cos(t)), f2(L * Math.sin(t))], sg = dq[0] >= 0 ? 1 : -1;
      const v = { t: 'r', c, q: plus(c, dq), sg, txt: o.txt }, bt = boiteTexte(v), b4 = rect4(bt);
      let sc = L * 0.15 + (a > 0 ? 4 : 0);
      for (let i = 5; i <= 10; i++) if (couvre(plus(c, fois(dq, i / 10)))) sc += 12;
      for (const p of [[bt[0], bt[1]], [bt[2], bt[1]], [bt[0], bt[3]], [bt[2], bt[3]], [(bt[0] + bt[2]) / 2, (bt[1] + bt[3]) / 2]]) if (couvre(p)) sc += 15;
      sc += 40 * boites.filter((b) => chevauche(b4, b, -2)).length;
      if (!best || sc < best.sc) best = { sc, dq, sg, bt: b4 };
    }
    o.sg = best.sg; o.g = { ...o.g, dq: best.dq };
    return best.bt;
  }

  /* ---------- outils rapides ---------- */
  const cotes3 = () => objs.map((o, i) => [o, i]).filter(([o]) => o.t === 'q' && o.g && vue(o));
  function encombrement() {
    let n = 0;
    for (const k of [0, 1, 2]) {
      const ax = 'xyz'[k], v = D3[k]; if (!(v > 0)) continue;
      const parLigne = new Map();
      for (const [o] of cotes3()) { const g = gIci(o); if (g.ax !== ax) continue; const c = `${(g.od || []).map((x) => Math.round(x * 100))}|${[0, 1, 2].filter((j) => j !== k).map((j) => Math.round(g.D[j] * 2))}`; if (!parLigne.has(c)) parLigne.set(c, []); parLigne.get(c).push(portee(g)); }
      // comme « Vérifier » : une cote de cette valeur, ou une ligne dont les cotes font ensemble cette valeur
      const couverte = [...parLigne.values()].some((iv) => iv.some(([a, b]) => Math.abs(b - a - v) < 0.05) || Math.abs(iv.reduce((t, [a, b]) => t + b - a, 0) - v) < 0.05);
      if (couverte) continue;   // déjà coté (une cote ou une chaîne d'un bout à l'autre)
      const mn = geo.sommets.filter((p) => Math.abs(p[k] - geo.bornes[0][k]) < 0.01), mx = geo.sommets.filter((p) => Math.abs(p[k] - geo.bornes[1][k]) < 0.01);
      let best = null, bs = Infinity;
      for (const a of mn) for (const b of mx) { const r = [0, 1, 2].filter((i) => i !== k).reduce((s, i) => s + Math.abs(a[i] - b[i]), 0) * 3 + a[1] + b[1] + a[2] + b[2] + (k === 2 ? -(a[0] + b[0]) : 0); if (r < bs) { bs = r; best = [a, b]; } }
      if (!best) continue;
      const c = cote3(best[0], best[1], ax, { global: true }); if (c) { objs.push(c); n++; }
    }
    return n;
  }
  function trous() {
    let n = 0;
    for (const C of (geo?.cercles || []).filter((c) => c.trou)) {
      const c2 = pj(C.c);
      const marque = C.M ? `M${nb(C.M)}` : `Ø${nb(C.d)}`;
      const aRenvoi = objs.some((o) => { const v = vue(o); if (!v) return false; if (String(v.txt ?? '').replace(/\s/g, '').includes(marque)) return true; if (o.t !== 'r') return false; if (o.g?.c) return n3(s3(gIci(o).c, C.c)) < 0.5; return norme(moins(v.c, c2)) < 1; });
      if (!aRenvoi) { objs.push(renvoi3(C)); n++; }   // eslint-disable-line
      if (!C.n) continue;
      const kn = AX3[C.n];
      for (const ax of 'xyz'.split('').filter((x) => x !== C.n)) {
        const k = AX3[ax], w = 3 - k - kn;
        if (cotes3().some(([o]) => { const g = gIci(o); return g.ax === ax && (Math.abs(g.A[k] - C.c[k]) < 0.05 || Math.abs(g.B[k] - C.c[k]) < 0.05); })) continue;
        // arête de référence : parallèle à l'autre sens du plan du trou, dans ce plan, la plus proche (bord de la pièce d'abord)
        const cands = geo.aretes.filter((e) => axe3(s3(e.b, e.a)) === 'xyz'[w] && Math.abs(e.a[kn] - C.c[kn]) < 0.05 && Math.abs(e.a[k] - C.c[k]) > 0.5);
        if (!cands.length) continue;
        const bord = (e) => Math.abs(e.a[k] - geo.bornes[0][k]) < 0.01 || Math.abs(e.a[k] - geo.bornes[1][k]) < 0.01;
        cands.sort((a, b) => (bord(b) - bord(a)) * 1000 + Math.abs(a.a[k] - C.c[k]) - Math.abs(b.a[k] - C.c[k]));
        const e = cands[0], t = Math.max(Math.min(e.a[w], e.b[w]), Math.min(Math.max(e.a[w], e.b[w]), C.c[w])), Bp = [...e.a]; Bp[w] = t;
        const c = cote3(Bp, C.c, ax); if (c) { objs.push(c); n++; }
      }
    }
    return n;
  }
  /** couples de points qui mesurent la même chose (même valeur selon ax) : la cote peut partir d'une autre arête, mieux vue */
  function couples(g) {
    const k = AX3[g.ax], eg = (a, b) => [0, 1, 2].every((i) => i === k || Math.abs(a[i] - b[i]) < 0.01);
    // points des arêtes vues à cette coordonnée (sommets compris)
    const surAretes = (c) => geo.aretes.flatMap((e) => { const d = e.b[k] - e.a[k]; if (Math.abs(d) < 1e-6) return []; const t = (c - e.a[k]) / d; return t < -1e-6 || t > 1 + 1e-6 ? [] : [e.a.map((v, i) => f2(v + t * (e.b[i] - v)))]; });
    const pa = surAretes(g.A[k]), pb = surAretes(g.B[k]), out = [[g.A, g.B]];
    for (const A2 of pa) { const B2 = pb.find((v) => eg(v, A2)); if (B2) out.push([A2, B2]); }
    const uniq = out.filter((c, i) => out.findIndex((d) => n3(s3(d[0], c[0])) + n3(s3(d[1], c[1])) < 0.01) === i);
    return [uniq[0], ...uniq.slice(1).sort((a, b) => n3(s3(a[0], g.A)) - n3(s3(b[0], g.A))).slice(0, 6)];
  }
  function ranger() {
    const liste = cotes3().map(([o, i]) => ({ o, i, g: gIci(o) })).filter(({ g }) => g.od).map((x) => ({ ...x, cp: couples(x.g) }));
    const renv = objs.map((o, i) => [o, i]).filter(([o]) => o.t === 'r' && o.g?.c && vue(o));
    const touches = new Set([...liste.map((x) => x.i), ...renv.map(([, i]) => i)]);
    const boites = boitesSauf(touches), [mn, mx] = geo.bornes;
    // lignes de cote : les cotes d'une même chaîne restent ensemble
    const cle = ({ g }) => { const k = AX3[g.ax]; return `${g.ax}|${g.od.map((v) => Math.round(v * 100))}|${[0, 1, 2].filter((j) => j !== k).map((j) => Math.round(g.D[j] * 2))}`; };
    const parCle = new Map(); for (const x of liste) { const c = cle(x); if (!parCle.has(c)) parCle.set(c, []); parCle.get(c).push(x); }
    // une ligne ne garde que des cotes bout à bout : une cote qui en recouvre une autre (90 au-dessus de 14) va sur sa propre ligne
    const chaines = [];
    for (const m of parCle.values()) {
      const k = AX3[m[0].g.ax], subs = [];
      for (const x of [...m].sort((a, b) => portee(a.g)[0] - portee(b.g)[0] || (portee(a.g)[1] - portee(a.g)[0]) - (portee(b.g)[1] - portee(b.g)[0]))) {
        const pa = portee(x.g), sub = subs.find((c) => c.every((y) => { const pb = portee(y.g); return Math.min(pa[1], pb[1]) - Math.max(pa[0], pb[0]) < 0.5; }));
        if (sub) sub.push(x); else subs.push([x]);
      }
      chaines.push(...subs); void k;
    }
    const lignes = chaines.map((m) => { const k = AX3[m[0].g.ax], v = m.flatMap((x) => [x.g.A[k], x.g.B[k]]); return { m, k, ax: m[0].g.ax, lo: Math.min(...v), hi: Math.max(...v) }; }).sort((a, b) => (a.hi - a.lo) - (b.hi - b.lo) || b.m.length - a.m.length);
    const places = [];
    for (const l of lignes) {
      let best = null;
      for (const j of [0, 1, 2]) for (const s of [1, -1]) {
        if (j === l.k) continue;
        const w = 3 - l.k - j, ws = l.m.flatMap((x) => x.cp.flatMap(([a, b]) => [a[w], b[w]]));
        for (const wv of [...new Set([Math.min(...ws), Math.max(...ws)])]) {
          let niv0 = (s > 0 ? mx[j] : mn[j]) + s * 10, n0 = 0;
          while (n0 < 10 && places.some((p) => p.ax === l.ax && p.j === j && p.s === s && Math.abs(p.niv - niv0) < 2 && Math.min(p.hi, l.hi) - Math.max(p.lo, l.lo) > 0.5)) { niv0 += 7 * s; n0++; }
          for (let e = 0; e < 4; e++) {   // un cran plus loin si le chiffre tombe sur un autre
          const niv = niv0 + 7 * s * e, n = n0 + e;
          const od = [0, 0, 0]; od[j] = s;
          let score = 3 * n; const gs = [], bx = [];
          for (const x of l.m) {
            let mieux = null;
            for (const [A2, B2] of x.cp) {
              const D = [...A2]; D[j] = niv; D[w] = wv;
              const { mt, ...reste } = x.g, g = { ...reste, A: A2, B: B2, D: D.map(f2), od };
              const r = noter(g, [...boites, ...bx]); if (!r) continue;
              const sc = r.score + (A2 === x.g.A ? 0 : 1.5);
              if (!mieux || sc < mieux.sc) mieux = { sc, g, box: r.box };
            }
            if (!mieux) { score += 50; gs.push(x.g); continue; }
            score += mieux.sc; gs.push(mieux.g); if (mieux.box) bx.push(mieux.box);
          }
          if (!best || score < best.score) best = { score, j, s, niv, gs, bx };
          }
        }
      }
      if (!best) continue;
      l.m.forEach((x, k) => poser(x.o, best.gs[k]));
      etagerChiffres(l.m.map((x) => x.o), boites);
      for (const x of l.m) { const b = coinsTexte(vue(x.o)); if (b) boites.push(b); }
      places.push({ ax: l.ax, j: best.j, s: best.s, niv: best.niv, lo: l.lo, hi: l.hi });
    }
    for (const [o] of renv) boites.push(placerRenvoi(o, boites));
    return liste.length + renv.length;
  }
  /* ---------- dessin ---------- */
  function dessiner() {
    if (!pret) return;
    svg.setAttribute('viewBox', vb.map(f2).join(' '));
    const e = echelle(), vues = objs.map(vue);
    let s = `<g pointer-events="none">${B.corps}${vues.some((v) => v?.t === 'v') ? '' : B.vf || ''}</g>`;
    if (guide) s += `<path d="M${f2(guide[0][0])} ${f2(guide[0][1])}L${f2(guide[1][0])} ${f2(guide[1][1])}" stroke="#16a34a" stroke-width="${f2(0.8 * e)}" stroke-dasharray="${f2(4 * e)} ${f2(3 * e)}" pointer-events="none"/>`;
    s += vues.map((v, i) => (v ? groupe(v, i, e) : '')).join('');
    if (['cote', 'arete', 'chaine', 'angle', 'renvoi', 'scinder'].includes(mode)) s += sommets.map((a) => `<circle cx="${f2(a.p[0])}" cy="${f2(a.p[1])}" r="${f2(1.6 * e)}" fill="#e11d48" opacity=".35" pointer-events="none"/>`).join('');
    const surligne = (E, plein) => {
      const st = `stroke="#e11d48" stroke-width="${f2((plein ? 2.4 : 1.6) * e)}" fill="none" pointer-events="none" opacity="${plein ? 0.9 : 0.7}"`;
      if (E.t === 'l') return `<path d="M${f2(E.p[0])} ${f2(E.p[1])}L${f2(E.q[0])} ${f2(E.q[1])}" ${st}/>`;
      if (E.t === 'k') return `<path d="M${E.pts.map((r) => `${f2(r[0])} ${f2(r[1])}`).join('L')}" ${st}/>`;
      return `<circle cx="${f2(E.p[0])}" cy="${f2(E.p[1])}" r="${f2((plein ? 4 : 5) * e)}" ${plein ? 'fill="#e11d48" pointer-events="none"' : `fill="none" stroke="#e11d48" stroke-width="${f2(1.5 * e)}" pointer-events="none"`}/>`;
    };
    if (survol) { const r = pointDe(survol); s += surligne(survol, false) + `<text x="${f2(r[0] + 7 * e)}" y="${f2(r[1] - 7 * e)}" font-size="${f2(10 * e)}" fill="#e11d48" font-family="Segoe UI,Arial,sans-serif" pointer-events="none">${esc(survol.type || '')}</text>`; }
    for (const c of clics) s += surligne(c, true);
    if (chaine) { const r = pj(chaine.dernier); s += `<circle cx="${f2(r[0])}" cy="${f2(r[1])}" r="${f2(4 * e)}" fill="#16a34a" pointer-events="none"/>`; }
    if (verif) for (const v of verif) for (const i of v.objs || []) { const b = vues[i] && boiteTexte(vues[i]); if (b) s += `<rect x="${f2(b[0] - 2)}" y="${f2(b[1] - 2)}" width="${f2(b[2] - b[0] + 4)}" height="${f2(b[3] - b[1] + 4)}" fill="none" stroke="#d97706" stroke-width="${f2(1.2 * e)}" rx="2" pointer-events="none"/>`; }
    svg.innerHTML = s;
    fond.querySelectorAll('[data-rt]').forEach((b) => b.classList.toggle('on', b.dataset.rt === mode));
    for (const k of ['arete', 'chaine', 'encombrement', 'trous', 'ranger']) { const b = fond.querySelector(`[data-rt=${k}]`); b.disabled = !geo; if (!geo) b.title = 'Pas pour une pièce de révolution'; }
    fond.querySelectorAll('[data-rt^=tourner], [data-rt-angle], [data-rt-deg]').forEach((b) => { b.disabled = !peutTourner; });
    if (document.activeElement !== curseur) curseur.value = ang; if (document.activeElement !== degres) degres.value = ang;
    fond.querySelector('.rt-orient').hidden = !peutTourner;
    const pub = fond.querySelector('[data-rt-pub]'); pub.checked = angPub === ang; pub.disabled = !peutTourner; pub.parentElement.hidden = !peutTourner;
    const caches = objs.filter((o) => !vue(o) && o.t !== 'v' && !(o.t === 'x' && o.orient != null)).length;
    aide.textContent = (typeof AIDES[mode] === 'function' ? AIDES[mode]() : AIDES[mode])
      + (peutTourner ? ` · Ici : ${ang ? `pièce tournée de ${ang}°` : 'orientation d’origine'} ; élèves : ${angPub === ang ? 'comme ici' : angPub ? `tournée de ${angPub}°` : 'orientation d’origine'}.` : '')
      + (caches ? ` · ${caches} objet${caches > 1 ? 's' : ''} posé${caches > 1 ? 's' : ''} dans une autre orientation (caché${caches > 1 ? 's' : ''} ici).` : '');
    const et = fond.querySelector('.rt-etat'); et.textContent = erreur || (modifie ? '· modifications non enregistrées' : ''); et.style.color = erreur ? 'var(--bad, #c0262d)' : ''; et.style.fontWeight = erreur ? '600' : '';
    const be = fond.querySelector('[data-rt=enregistrer]'); if (!be.disabled) be.textContent = forcer ? 'Enregistrer quand même' : 'Enregistrer pour tous';
    proprietes(); montrerVerif();
  }
  function groupe(o, i, e = echelle()) {
    const g = svgObjet(o, `data-i="${i}" class="rt-obj${sel.has(i) ? ' rt-sel' : ''}${o.t === 'v' ? ' rt-vf' : ''}"`);
    const zones = o.t === 'v' ? [[o.s, o.e]] : [o.d, o.e1, o.e2, ...(o.ex || []), o.t === 'r' ? [o.c, o.q] : null].filter((z) => z && z[0] && z[1]);
    let hit = zones.map(([a, b]) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`).join('');
    if (o.t === 'a') hit = svgObjet({ ...o, txt: '' }).match(/d="([^"]+)"/)?.[1] || '';
    return hit ? g.replace(/<\/g>$/, `<path class="rt-hit" d="${hit}" stroke="transparent" stroke-width="${f2(8 * e)}" fill="none" pointer-events="stroke"/></g>`) : g;
  }
  /** un seul élément redessiné (pendant la frappe du chiffre : la case garde le curseur) */
  function redessinerUn(i) {
    const v = vue(objs[i]), g = svg.querySelector(`[data-i="${i}"]`); if (g && v) g.outerHTML = groupe(v, i);
    const et = fond.querySelector('.rt-etat'); if (!erreur) et.textContent = '· modifications non enregistrées';
  }

  /* ---------- panneau des propriétés ---------- */
  function proprietes() {
    const ids = [...sel].filter((i) => objs[i] && vue(objs[i]));
    if (!ids.length) { prop.innerHTML = ''; return; }
    if (ids.length > 1) {
      const vs = ids.map((i) => vue(objs[i])), qs = vs.filter((o) => o.t === 'q' && o.d), par = qs.length === ids.length && qs.every((o) => Math.abs(Math.abs(pscal(unite(moins(o.d[1], o.d[0])), unite(moins(qs[0].d[1], qs[0].d[0])))) - 1) < 0.002);
      prop.innerHTML = `<b>${ids.length} éléments choisis</b>
        ${par ? '<button class="btn sm" type="button" data-p="fusion" title="Une seule cote d’un bout à l’autre (8 + 12 → 20)">⊕ Fusionner</button><button class="btn sm" type="button" data-p="aligner" title="Toutes les lignes de cote sur la même droite que la première choisie">⇶ Aligner</button>' : '<span class="muted small">Fusionner et aligner : seulement des cotes parallèles.</span>'}
        <button class="btn sm" type="button" data-p="suppr">🗑 Supprimer</button>`;
      return;
    }
    const i = ids[0], o = objs[i], v = vue(o);
    if (o.t === 'v') { prop.innerHTML = '<span class="small">Flèche <b>VF</b> : glisse-la pour la déplacer. Son sens ne change pas : il désigne la vue de face de l’exercice.</span>'; return; }
    const g3 = o.t === 'q' && o.g ? gIci(o) : null, ref = o.t === 'q' && !g3 ? refDe(v) : null;
    const lib = { q: 'Chiffre', r: 'Renvoi', x: 'Texte', a: 'Angle' }[o.t] || 'Texte';
    let mesureH = '';
    if (g3) { const pos = axesPossibles(g3.A, g3.B); mesureH = `<span class="rt-groupe" title="Ce que la cote mesure">Mesure : ${'xyz'.split('').map((k) => `<button class="btn sm${g3.ax === k ? ' on' : ''}" type="button" data-p="ax" data-ax="${k}"${pos.includes(k) || g3.ax === k ? '' : ' disabled'}>${NOMS_AXES[k]}</button>`).join('')}</span>`; }
    else if (ref) mesureH = `<span class="rt-groupe" title="Ce que la cote mesure">Mesure : ${'xyz'.split('').map((k) => { const ok = k === ref.ax || 'xyz'.split('').some((x) => x !== k && points({ ...ref, ax: k, ox: x })); return `<button class="btn sm${ref.ax === k ? ' on' : ''}" type="button" data-p="ax" data-ax="${k}"${ok ? '' : ' disabled'}>${NOMS_AXES[k]}</button>`; }).join('')}</span>`;
    prop.innerHTML = `<label>${lib} <input type="text" data-p="txt" value="${esc(v.txt ?? '')}" size="10"></label>
      ${o.t === 'q' ? `${mesureH}
        <button class="btn sm" type="button" data-p="cote" title="Mettre la cote d'un autre côté de la pièce">⇅ Changer de côté</button>
        <button class="btn sm" type="button" data-p="chiffre">Replacer le chiffre</button>
        <button class="btn sm" type="button" data-p="scinder" title="Couper la cote en deux sur un point">✂ Scinder</button>` : ''}
      ${o.t === 'r' ? `<span class="rt-groupe">${[['Ø', 'Ø…'], ['R', 'R…'], ['ch', '… × 45°'], ['n', 'n × Ø…'], ['M', 'M…']].map(([k, l]) => `<button class="btn sm" type="button" data-p="modele" data-m="${k}">${l}</button>`).join('')}</span><button class="btn sm" type="button" data-p="palier">⇄ Palier</button>` : ''}
      ${o.t === 'a' ? '<span class="muted small">Glisse l’arc pour changer son rayon, le chiffre pour le placer.</span>' : ''}
      <button class="btn sm" type="button" data-p="suppr">🗑 Supprimer</button>`;
    const inp = prop.querySelector('[data-p=txt]');
    inp.addEventListener('focus', memo, { once: true });
    inp.addEventListener('input', () => { objs[i].txt = inp.value; modifie = true; redessinerUn(i); });
  }
  prop.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-p]'); if (!b || !sel.size || b.dataset.p === 'txt') return;
    const ids = [...sel].sort((a, c) => a - c), i = ids[0], o = objs[i];
    if (b.dataset.p === 'scinder') { mode = 'scinder'; clics = []; dessiner(); return; }
    memo();
    if (b.dataset.p === 'suppr') { objs = objs.filter((x, k) => !sel.has(k) || x.t === 'v'); sel = new Set(); }
    else if (b.dataset.p === 'palier') o.sg = -(o.sg || -1);
    else if (b.dataset.p === 'chiffre') { if (o.g) delete o.g.mt; else placerChiffre(o); }
    else if (b.dataset.p === 'modele') {
      const val = lire(vue(o).txt), n = val == null ? '' : nb(val);
      o.txt = { 'Ø': `Ø${n}`, R: `R${n}`, ch: `${n || '2'} × 45°`, n: `2 × Ø${n}`, M: `M${n}` }[b.dataset.m];
    } else if ((b.dataset.p === 'ax' || b.dataset.p === 'cote') && o.g) {
      const g = gIci(o);
      if (b.dataset.p === 'ax') { const c = cote3(g.A, g.B, b.dataset.ax, { exclure: i }); if (c) { if (o.txt != null && Math.abs((lire(o.txt) ?? NaN) - valeur3(g)) > 0.05) c.txt = o.txt; objs[i] = c; } }
      else {
        const j = [0, 1, 2].find((k) => Math.abs(g.od[k]) > 0.5), s = j == null ? 0 : Math.sign(g.od[j]);
        const pl = placements(g.A, g.B, g.ax, { exclure: i }), vus = [];
        for (const p of pl) if (!vus.some((x) => x.j === p.j && x.s === p.s)) vus.push(p);
        const k = vus.findIndex((p) => p.j === j && p.s === s), nv = vus[(k + 1) % vus.length];
        if (nv) { const { mt, ...reste } = g; poser(o, { ...reste, D: nv.D.map(f2), od: nv.od }); }
      }
    } else if (b.dataset.p === 'ax' || b.dataset.p === 'cote') {
      const ref = refDe(o); if (!ref) { if (b.dataset.p === 'cote') miroir(o); dessiner(); return; }
      const avant = mesure(o), garde = avant != null && lire(o.txt) != null && Math.abs(lire(o.txt) - avant) > 0.05 ? o.txt : null;
      let r = { ...ref };
      if (b.dataset.p === 'ax') {
        r.ax = b.dataset.ax;
        if (r.ox === r.ax || !points(r)) r.ox = 'xyz'.split('').filter((k) => k !== r.ax).find((k) => points({ ...r, ox: k })) || r.ox;
        const g = points(r); if (g) r.k = (r.k >= 0 ? Math.max(0, g.s) + 14 : Math.min(0, g.s) - 14);
      } else {
        const g = points(r), s = g ? g.s : 0;
        if (r.k > Math.max(0, s)) r.k = Math.min(0, s) - Math.abs(r.k - Math.max(0, s));
        else { const o2 = 'xyz'.split('').find((k) => k !== r.ax && k !== r.ox); const g2 = points({ ...r, ox: o2 }); if (g2) { r.ox = o2; r.k = Math.max(0, g2.s) + 14; } else r.k = Math.max(0, s) + Math.abs(r.k - Math.min(0, s)); }
      }
      const c = coteRef(r, garde ?? undefined); if (c) { if (o.oq) c.oq = o.oq; objs[i] = c; } else toast('Pas de mesure possible dans ce sens.');
    } else if (b.dataset.p === 'fusion') fusionner(ids);
    else if (b.dataset.p === 'aligner') aligner(ids);
    dessiner();
  });
  function miroir(o) {
    const A = o.e1[0], Bp = o.e2[0], v1 = moins(o.e1[1], A), v2 = moins(o.e2[1], Bp);
    o.e1 = [A, moins(A, v1)]; o.e2 = [Bp, moins(Bp, v2)]; o.d = [o.e1[1], o.e2[1]]; placerChiffre(o);
  }
  /** cote passant par les points de base b1, b2, sur la droite (d0, u), lignes d'attache selon w */
  function coteSurLigne(b1, b2, d0, u, w, txt) {
    const D = (b) => { const [l] = decompose(moins(d0, b), w, fois(u, -1)); return plus(b, fois(w, l)); };
    const D1 = D(b1), D2 = D(b2), L = norme(moins(D2, D1));
    const c = coteObj(b1.map(f2), b2.map(f2), D1, D2, txt ?? (axeDe(u) ? nb(L) : '?')); if (ang) c.oa = ang; return c;
  }
  const tous3 = (ids) => ids.every((i) => objs[i].t === 'q' && objs[i].g);
  function fusionner(ids) {
    if (tous3(ids)) {
      const gs = ids.map((i) => gIci(objs[i])), g0 = gs[0], k = AX3[g0.ax];
      if (!gs.every((g) => g.ax === g0.ax)) { toast('Ces cotes ne mesurent pas dans le même sens.'); return; }
      const pts = gs.flatMap((g) => [g.A, g.B]).sort((a, b) => a[k] - b[k]);
      const somme = ids.reduce((s, i) => s + (lire(vue(objs[i]).txt) ?? NaN), 0), lib = ids.some((i) => objs[i].txt != null);
      const c = poser({ t: 'q', ...(lib && Number.isFinite(somme) ? { txt: nb(somme) } : {}) }, { A: pts[0], B: pts[pts.length - 1], ax: g0.ax, D: g0.D, od: g0.od });
      objs = objs.filter((x, j) => !ids.includes(j)); objs.splice(ids[0], 0, c); sel = new Set([ids[0]]); return;
    }
    if (ids.some((i) => objs[i].g)) { toast('Fusionner : pas avec des cotes d’avant (2D) mélangées.'); return; }
    const qs = ids.map((i) => objs[i]), o0 = qs[0], u = unite(moins(o0.d[1], o0.d[0])), w = dirAttache(o0);
    const bases = qs.flatMap((o) => [o.e1[0], o.e2[0]]).sort((a, b) => pscal(a, u) - pscal(b, u));
    const somme = qs.reduce((s, o) => s + (lire(o.txt) ?? NaN), 0);
    const c = coteSurLigne(bases[0], bases[bases.length - 1], o0.d[0], u, w, axeDe(u) ? undefined : (Number.isFinite(somme) ? nb(somme) : '?'));
    objs = objs.filter((x, k) => !ids.includes(k)); objs.splice(ids[0], 0, c); sel = new Set([ids[0]]);
  }
  function aligner(ids) {
    if (tous3(ids)) {
      const g0 = gIci(objs[ids[0]]);
      for (const i of ids.slice(1)) { const g = gIci(objs[i]); if (g.ax !== g0.ax) continue; const { mt, ...reste } = g; poser(objs[i], { ...reste, D: [...g0.D], od: g0.od }); }
      return;
    }
    const o0 = vue(objs[ids[0]]), u = unite(moins(o0.d[1], o0.d[0]));
    for (const i of ids.slice(1)) { if (objs[i].g) continue; const o = objs[i]; const t = o.txt; objs[i] = coteSurLigne(o.e1[0], o.e2[0], o0.d[0], u, dirAttache(o), t); }
  }
  function scinder(i, E, pt) {
    const o = objs[i];
    if (o.g) {
      const X = E && rep3(E), g = gIci(o), k = AX3[g.ax];
      if (!X) { toast('Vise un sommet, un centre ou une arête.'); return false; }
      const [a, b] = portee(g); if (!(X[k] > a + 0.3 && X[k] < b - 0.3)) { toast('Ce point n’est pas entre les deux bouts de la cote.'); return false; }
      memo();
      const c1 = poser({ t: 'q' }, { ...g, B: X.map(f2), mt: undefined }), c2 = poser({ t: 'q' }, { ...g, A: X.map(f2), mt: undefined });
      objs.splice(i, 1, c1, c2); sel = new Set([i, i + 1]); return true;
    }
    const v = vue(o), u = unite(moins(v.d[1], v.d[0])), w = dirAttache(v);
    const [, mu] = decompose(moins(v.d[0], pt), w, fois(u, -1)), L = norme(moins(v.d[1], v.d[0]));
    if (!(mu > 0.5 && mu < L - 0.5)) { toast('Ce point n’est pas entre les deux bouts de la cote.'); return false; }
    memo();
    const c1 = coteSurLigne(v.e1[0], pt, v.d[0], u, w), c2 = coteSurLigne(pt, v.e2[0], v.d[0], u, w);
    objs.splice(i, 1, c1, c2); sel = new Set([i, i + 1]); return true;
  }

  /* ---------- nouvelles cotes 2D (pièce de révolution) ---------- */
  function nouvelleCote(E1, E2) {
    const mi = moins(fois(plus(pointDe(E1), pointDe(E2)), 0.5), centre), ligne = E1.t !== 'p' || E2.t !== 'p';
    let axes3 = 'xyz';
    if (E1.t === 'p' && E2.t === 'p' && E1.a && E2.a) { const v = E1.a.map((x, k) => E2.a[k] - x); axes3 = 'xyz'[[0, 1, 2].sort((a, b) => Math.abs(v[b]) - Math.abs(v[a]))[0]]; }
    let best = null;
    for (const ax of axes3) for (const ox of 'xyz') {
      if (ox === ax) continue;
      const g = points({ E1, E2, ax, ox }); if (!g) continue;
      const dehors = Math.abs(pscal(AXES[ox], unite(mi)));
      const score = -3 * Math.abs(g.s) + (ligne ? -0.05 : 0.1) * Math.abs(g.t) + dehors;
      if (!best || score > best.score) best = { ax, ox, g, score, sens: pscal(AXES[ox], mi) >= 0 ? 1 : -1 };
    }
    if (!best) return null;
    const k = best.sens > 0 ? Math.max(0, best.g.s) + 14 : Math.min(0, best.g.s) - 14;
    return coteRef({ E1, E2, ax: best.ax, ox: best.ox, k });
  }
  /** angle entre deux arêtes : sommet à leur intersection, côtés vers les points cliqués */
  function angleAretes(l1, l2) {
    const v1 = moins(l1.q, l1.p), v2 = moins(l2.q, l2.p), [t] = decompose(moins(l2.p, l1.p), v1, fois(v2, -1));
    if (!Number.isFinite(t) || Math.abs(v1[0] * v2[1] - v1[1] * v2[0]) < 1e-6) return null;
    const c = plus(l1.p, fois(v1, t)), loin = (l, s) => (norme(moins(s, c)) > 2 ? s : norme(moins(l.p, c)) > norme(moins(l.q, c)) ? l.p : l.q);
    const o = nouvelAngle({ p: c }, { p: loin(l1, l1.s) }, { p: loin(l2, l2.s) });
    if (l1.a && l1.b && l2.a && l2.b) {
      const d1 = l1.b.map((x, k) => x - l1.a[k]), d2 = l2.b.map((x, k) => x - l2.a[k]);
      const cs = Math.abs(d1.reduce((s, x, k) => s + x * d2[k], 0)) / (Math.hypot(...d1) * Math.hypot(...d2) || 1);
      let deg = Math.acos(Math.min(1, cs)) * 180 / Math.PI;
      const u1 = unite(moins(loin(l1, l1.s), c)), u2 = unite(moins(loin(l2, l2.s), c)), pr2 = pscal(u1, u2);
      if (pr2 < 0 !== deg > 90) deg = 180 - deg;
      o.txt = `${nb(deg)}°`;
    }
    return o;
  }
  function nouvelAngle(c, p1, p2) {
    const ang = (p) => Math.atan2(p[1] - c.p[1], p[0] - c.p[0]) * 180 / Math.PI;
    const r = Math.max(10, Math.min(30, 0.6 * Math.min(norme(moins(p1.p, c.p)), norme(moins(p2.p, c.p)))));
    let txt = '?°';
    if (c.a && p1.a && p2.a) { const u = p1.a.map((x, k) => x - c.a[k]), v = p2.a.map((x, k) => x - c.a[k]); const cs = u.reduce((s, x, k) => s + x * v[k], 0) / (Math.hypot(...u) * Math.hypot(...v) || 1); txt = `${nb(Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI)}°`; }
    const o = { t: 'a', c: c.p.map(f2), a1: f2(ang(p1.p)), a2: f2(ang(p2.p)), r: f2(r), txt };
    if (c.a && p1.a && p2.a && geo) return poser(o, { c: c.a, p1: p1.a, p2: p2.a });
    if (ang) o.oa = ang;
    return o;
  }

  /* ---------- vérification ---------- */
  function verifier() {
    const pb = [], vues = objs.map(vue), qs = vues.map((o, i) => [o, i]).filter(([o]) => o && o.t === 'q');
    vues.forEach((o, i) => { if (o && o.t !== 'v' && String(o.txt ?? '').trim() === '') pb.push({ msg: 'Une cote n’a pas de chiffre.', objs: [i] }); });
    for (const [o, i] of qs) {
      const m = objs[i].g ? valeur3(gIci(objs[i])) : mesure(o), v = lire(o.txt);
      if (m != null && v != null && Math.abs(m - v) > Math.max(0.6, v * 0.02)) pb.push({ msg: `La cote « ${o.txt} » mesure ${nb(m)} sur le dessin.`, objs: [i] });
    }
    const cle = (o) => [o.e1[0], o.e2[0]].map((p) => p.map((v) => Math.round(v)).join(',')).sort().join('|') + '|' + axeDe(moins(o.d[1], o.d[0]));
    const vus = new Map();
    for (const [o, i] of qs) { if (!o.d) continue; const k = cle(o); if (vus.has(k)) pb.push({ msg: `Deux cotes mesurent la même chose (« ${vues[vus.get(k)].txt} » et « ${o.txt} »).`, objs: [vus.get(k), i] }); else vus.set(k, i); }
    const boites = vues.map((o, i) => [o && o.t !== 'v' && coinsTexte(o), i]).filter(([b]) => b);
    for (let a = 0; a < boites.length; a++) for (let c = a + 1; c < boites.length; c++) {
      const [p, i] = boites[a], [r, j] = boites[c];
      if (chevauche(p, r, 0.5)) pb.push({ msg: `Les chiffres « ${vues[i].txt} » et « ${vues[j].txt} » se chevauchent.`, objs: [i, j] });
    }
    if (geo) for (const [o, i] of qs) { if (o.m && couvre(o.m) && couvre(plus(o.m, [0, -4]))) pb.push({ msg: `Le chiffre « ${o.txt} » est sur la pièce.`, objs: [i] }); }
    for (const [k, nom] of [[0, 'La longueur totale'], [1, 'La largeur totale'], [2, 'La hauteur totale']]) {
      const v = Number(D3[k]); if (!(v > 0) || pc.rev) continue;
      const ax = 'xyz'[k], chaines = new Map();
      for (const [o, i] of qs) {
        const g = objs[i].g;
        if (!o.d || (g ? g.ax : axeVu(moins(o.d[1], o.d[0]))) !== ax) continue;
        const u = unite(pv(AXES3[ax])), kk = g ? `${(g.od || []).map((x2) => Math.round(x2 * 100))}|${[0, 1, 2].filter((j) => j !== k).map((j) => Math.round(g.D[j] * 2))}` : Math.round(pscal(o.d[0], [-u[1], u[0]])), x = lire(o.txt) ?? NaN;
        chaines.set(kk, (chaines.get(kk) || 0) + x);
        if (Math.abs(x - v) < 0.05) chaines.set('seule', v);
      }
      if (![...chaines.values()].some((x) => Math.abs(x - v) < 0.05)) pb.push({ msg: `${nom} (${nb(v)}) n’est pas cotée.`, objs: [] });
    }
    for (const s of sommets.filter((x) => x.d)) {
      const t = nb(s.d);
      if (!vues.some((o) => o && (o.t === 'r' || o.t === 'q' || o.t === 'x') && /[ØM]/.test(String(o.txt ?? '')) && (String(o.txt).replace(/\s/g, '').includes(`Ø${t}`) || (o.t === 'r' && norme(moins(o.c, s.p)) < 1)))) pb.push({ msg: `Le trou Ø${t} n’a pas de renvoi.`, objs: [] });
    }
    return pb;
  }
  function montrerVerif() {
    if (!verif) { boiteVerif.hidden = true; return; }
    boiteVerif.hidden = false;
    boiteVerif.innerHTML = verif.length
      ? `<b>⚠ ${verif.length} point${verif.length > 1 ? 's' : ''} à regarder</b>${forcer ? ' <span class="small">— clique encore sur « Enregistrer quand même » si c’est voulu.</span>' : ''}<ul>${verif.map((v, k) => `<li><button class="lien" type="button" data-v="${k}">${esc(v.msg)}</button></li>`).join('')}</ul>`
      : '<b>✓ Rien à signaler.</b> <span class="small muted">(Les cotes intérieures ne sont pas toutes vérifiables : relis-les quand même.)</span>';
  }
  boiteVerif.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v]'); if (!b) return; const v = verif[+b.dataset.v]; if (v?.objs?.length) { sel = new Set(v.objs); mode = 'choisir'; dessiner(); } });

  /* ---------- souris, doigts ---------- */
  svg.addEventListener('pointermove', (ev) => {
    if (!pret) return;
    const pt = versSvg(ev);
    if (drag?.pan) { const e = echelle(); vb[0] = drag.vb[0] - (ev.clientX - drag.cx) * e; vb[1] = drag.vb[1] - (ev.clientY - drag.cy) * e; svg.setAttribute('viewBox', vb.map(f2).join(' ')); return; }
    if (drag) {
      const dl = moins(pt, drag.pt);
      if (!drag.bouge) { if (norme(dl) < 0.8 * echelle()) return; memo(); drag.bouge = true; }
      guide = null;
      for (const [i, o0] of drag.o0) {
        const o = objs[i], v0 = vue(o0);
        if (o.t === 'q' && o0.g && v0?.d) {
          const g0 = o0.g;
          if (drag.part === 'ligne') {
            const wv = pv(g0.od), s0 = norme(wv) || 1, w = fois(wv, 1 / s0); let k = pscal(dl, w);
            if (drag.o0.size === 1 && aimant && !ev.altKey) k = aimanter(i, v0, w, k);
            const g = { ...g0, D: g0.D.map((x, j) => f2(x + g0.od[j] * k / s0)) };
            if (g0.mt && normAngle(g0.mt.a ?? (g0.mt.q || 0) * 90) === ang) g.mt = { ...g0.mt, m: [f2(g0.mt.m[0] + w[0] * k), f2(g0.mt.m[1] + w[1] * k)] };
            poser(o, g);
          } else poser(o, { ...g0, mt: { a: ang, m: plus(v0.m, dl).map(f2), ang: v0.ang ?? 0, an: v0.an || 'middle', ...(v0.rp ? { rp: v0.rp } : {}), ...(v0.court != null ? { court: v0.court } : {}) } });
        } else if (o.t === 'q' && drag.part === 'ligne' && o0.d) {
          const w = dirAttache(o0); let k = pscal(dl, w);
          if (drag.o0.size === 1 && aimant && !ev.altKey) k = aimanter(i, o0, w, k);
          const sh = (p) => [f2(p[0] + w[0] * k), f2(p[1] + w[1] * k)];
          o.d = o0.d.map(sh); if (o0.e1) o.e1 = [o0.e1[0], sh(o0.e1[1])]; if (o0.e2) o.e2 = [o0.e2[0], sh(o0.e2[1])]; if (o0.m) o.m = sh(o0.m);
          if (o0.ref?.ox) o.ref = { ...o0.ref, k: f2(o0.ref.k + k * Math.sign(pscal(w, AXES[o0.ref.ox]))) };
        } else if (o.t === 'r' && o0.g) o.g = { ...o0.g, dq: [f2((o0.g.dq || [-20, -24])[0] + dl[0]), f2((o0.g.dq || [-20, -24])[1] + dl[1])] };
        else if (o.t === 'r') o.q = [f2(o0.q[0] + dl[0]), f2(o0.q[1] + dl[1])];
        else if (o.t === 'v') { o.s = plus(o0.s, dl).map(f2); o.e = plus(o0.e, dl).map(f2); }
        else if (o.t === 'a') {
          if (drag.part === 'txt') { const m = plus(v0.m || boiteMilieu(v0), dl).map(f2); if (o0.g) o.g = { ...o0.g, mt: { a: ang, m } }; else o.m = m; }
          else o.r = f2(Math.max(4, norme(moins(pt, v0.c))));
        } else if (o0.m) o.m = [f2(o0.m[0] + dl[0]), f2(o0.m[1] + dl[1])];
      }
      dessiner(); return;
    }
    if (['cote', 'arete', 'chaine', 'angle', 'renvoi', 'scinder'].includes(mode)) { const s = accroche(pt), k = (E) => E && `${E.t}${pointDe(E).map(Math.round).join()}${E.type}`; if (k(s) !== k(survol)) { survol = s; dessiner(); } }
  });
  const boiteMilieu = (o) => { const b = boiteTexte(o); return [(b[0] + b[2]) / 2, b[3] - 2]; };
  /** ligne de cote : tous les 7 mm depuis la pièce, ou alignée sur une autre cote parallèle */
  function aimanter(i, o0, w, k) {
    const tol = 6 * echelle(), u = unite(moins(o0.d[1], o0.d[0])), pos = pscal(o0.d[0], w) + k;
    for (const [o, j] of objs.map((x, j) => [vue(x), j])) {
      if (j === i || !o || o.t !== 'q' || !o.d) continue;
      if (Math.abs(Math.abs(pscal(unite(moins(o.d[1], o.d[0])), u)) - 1) > 0.002) continue;
      const p = pscal(o.d[0], w);
      if (Math.abs(p - pos) < tol) { guide = [plus(o.d[0], fois(u, -400)), plus(o.d[0], fois(u, 400))]; return p - pscal(o0.d[0], w); }
    }
    const b1 = pscal(o0.e1[0], w), b2 = pscal(o0.e2[0], w), haut = Math.max(b1, b2), bas = Math.min(b1, b2);
    const sens = pos >= haut ? 1 : pos <= bas ? -1 : 0; if (!sens) return k;
    const base = sens > 0 ? haut : bas, ecart = (pos - base) * sens, cran = Math.round(ecart / 7) * 7;
    if (cran >= 7 && Math.abs(ecart - cran) < tol * 1.5) return base + sens * cran - pscal(o0.d[0], w);
    return k;
  }
  const ajouter = (o) => { if (!o) return false; objs.push(o); sel = new Set([objs.length - 1]); return true; };
  function finChaine() { chaine = null; clics = []; }
  svg.addEventListener('pointerdown', (ev) => {
    if (!pret) return;
    const pt = versSvg(ev);
    if (mode === 'choisir') {
      const g = ev.target.closest('[data-i]');
      if (!g) { if (!ev.shiftKey) sel = new Set(); svg.setPointerCapture(ev.pointerId); drag = { pan: true, cx: ev.clientX, cy: ev.clientY, vb: [...vb] }; dessiner(); return; }
      const i = +g.dataset.i;
      if (ev.shiftKey) { if (sel.has(i)) sel.delete(i); else sel.add(i); dessiner(); return; }
      if (!sel.has(i)) sel = new Set([i]);
      svg.setPointerCapture(ev.pointerId);
      drag = { pt, o0: new Map([...sel].map((k) => [k, copie(objs[k])])), part: ev.target.tagName === 'text' ? 'txt' : 'ligne', bouge: false };
      dessiner(); return;
    }
    const s = accroche(pt);
    if (mode === 'cote') {
      if (!s) { toast('Vise un sommet, une arête, un contour de cercle ou un centre.'); return; }
      if (!clics.length) { clics = [s]; dessiner(); return; }
      if (s.t === 'p' && clics[0].t === 'p' && norme(moins(s.p, clics[0].p)) < 0.3) return;
      const c = geo ? nouvelleCote3(clics[0], s) : nouvelleCote(clics[0], s);
      if (!c) { toast('Ces deux éléments ne donnent pas de cote (arêtes parallèles au sens mesuré ?).'); clics = []; dessiner(); return; }
      if (!geo && ang) c.oa = ang;
      memo(); ajouter(c); clics = []; dessiner(); return;   // le mode reste actif : cote suivante
    }
    if (mode === 'arete') {
      if (!s) return;
      if ((s.t === 'k' || s.t === 'p') && s.C?.trou) { memo(); ajouter(renvoi3(s.C)); dessiner(); return; }
      if (s.t !== 'l' || !s.a) { toast('Clique sur une arête (ou sur un trou).'); return; }
      const v = s3(s.b, s.a), ax = axe3(v) || axesPossibles(s.a, s.b)[0];
      const c = ax && cote3(s.a, s.b, ax); if (!c) return;
      memo(); ajouter(c); dessiner(); return;
    }
    if (mode === 'chaine') {
      if (!s) { toast('Vise un sommet, une arête ou un centre.'); return; }
      if (!chaine) {
        if (!clics.length) { clics = [s]; dessiner(); return; }
        const pa = paire3(clics[0], s); const ax = pa && axesPossibles(pa.A, pa.B, pa.excl)[0];
        if (!ax) { toast('Ces deux éléments ne donnent pas de cote.'); return; }
        const c = cote3(pa.A, pa.B, ax); if (!c) return;
        memo(); ajouter(c); const g = gIci(c); chaine = { ax, D: g.D, od: g.od, dernier: g.B }; clics = []; dessiner(); return;
      }
      const X = rep3(s);
      if (!X) return;
      if (Math.abs(X[AX3[chaine.ax]] - chaine.dernier[AX3[chaine.ax]]) < 0.3) { toast('Ce point est au même niveau que le précédent dans ce sens.'); return; }
      memo(); ajouter(poser({ t: 'q' }, { A: chaine.dernier.map(f2), B: X.map(f2), ax: chaine.ax, D: chaine.D, od: chaine.od })); chaine.dernier = X; dessiner(); return;
    }
    if (mode === 'angle') {
      if (!s) { toast('Vise un sommet ou une arête.'); return; }
      clics.push(s);
      let o = null;
      if (clics.length === 2 && clics[0].t === 'l' && clics[1].t === 'l') { o = angleAretes(clics[0], clics[1]); if (!o) { toast('Ces deux arêtes sont parallèles.'); clics = []; dessiner(); return; } if (ang) o.oa = ang; }
      else if (clics.length < 3) { dessiner(); return; }
      else o = nouvelAngle(...clics.map((E) => ({ p: pointDe(E), a: E.t === 'p' ? E.a : rep3(E) })));
      memo(); ajouter(o); clics = []; mode = 'choisir'; survol = null; dessiner();
      if (vue(objs[objs.length - 1])?.txt === '?°') prop.querySelector('[data-p=txt]')?.select();
      return;
    }
    if (mode === 'scinder') {
      const i = seul();
      if (i != null && scinder(i, s, s ? pointDe(s) : pt)) { mode = 'choisir'; survol = null; }
      dessiner(); return;
    }
    if (mode === 'renvoi') {
      memo();
      if (s?.C && geo) ajouter(renvoi3(s.C));
      else if (s && geo && rep3(s)) ajouter(poser({ t: 'r', sg: -1, txt: 'Ø' }, { c: rep3(s).map(f2), dq: [-20, -24] }));
      else { const c = s ? pointDe(s) : pt; ajouter({ t: 'r', c: c.map(f2), q: [f2(c[0] - 20), f2(c[1] - 24)], sg: -1, txt: s?.d ? `Ø${nb(s.d)}` : 'Ø', ...(ang ? { oa: ang } : {}) }); }
      mode = 'choisir'; survol = null; dessiner(); return;
    }
    if (mode === 'texte') {
      memo(); ajouter({ t: 'x', m: pt.map(f2), txt: 'Texte', ang: 0, an: 'middle', ...(ang ? { oa: ang } : {}) }); mode = 'choisir'; dessiner();
      prop.querySelector('[data-p=txt]')?.select();
    }
  });
  const lacher = () => { if (drag && !drag.pan) { guide = null; drag = null; dessiner(); } drag = null; };
  svg.addEventListener('pointerup', lacher); svg.addEventListener('pointercancel', lacher);

  /* ---------- zoom ---------- */
  const zoom = (f, cxr = 0.5, cyr = 0.5) => {
    const nw = Math.min(Math.max(vb[2] * f, vb0[2] / 10), vb0[2] * 3), k = nw / vb[2];
    vb = [vb[0] + (vb[2] - nw) * cxr, vb[1] + (vb[3] - vb[3] * k) * cyr, nw, vb[3] * k]; dessiner();
  };
  svg.addEventListener('wheel', (ev) => {
    ev.preventDefault(); if (!pret) return;
    const pave = !ev.ctrlKey && ev.deltaMode === 0 && (ev.deltaX !== 0 || !Number.isInteger(ev.deltaY) || Math.abs(ev.deltaY) < 50);
    if (pave) { const e = echelle(); vb[0] += ev.deltaX * e; vb[1] += ev.deltaY * e; svg.setAttribute('viewBox', vb.map(f2).join(' ')); return; }
    const r = svg.getBoundingClientRect();
    zoom(ev.ctrlKey ? Math.exp(Math.max(-0.4, Math.min(0.4, ev.deltaY * 0.01))) : (ev.deltaY > 0 ? 1.15 : 1 / 1.15), (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
  }, { passive: false });
  fond.querySelector('.rt-zoom').addEventListener('click', (ev) => {
    const z = ev.target.closest('[data-z]')?.dataset.z; if (!z || !pret) return;
    if (z === 'plus') zoom(1 / 1.3); else if (z === 'moins') zoom(1.3); else { vb = [...vb0]; dessiner(); }
  });

  /* ---------- orientation ---------- */
  /** pièce tournée de a degrés autour de la verticale (un solide : calcul de quelques secondes la première fois) */
  let enCours = null;
  function aller(a, { vite = false } = {}) {
    if (!peutTourner) return;
    a = normAngle(a);
    if (a === ang && pret) return;
    const faire = () => {
      const avant = ang; ang = a; sel = new Set(); clics = []; survol = null; finChaine();
      try { charger(); } catch (e) { ang = avant; charger(); toast('Rotation impossible pour cette pièce.'); }
      pret = true; dessiner();
    };
    if (vite && !pc.cs) { faire(); return; }
    pret = false; aide.textContent = `Rotation de la pièce à ${a}°…${pc.cs ? ' (un solide : quelques secondes la première fois)' : ''}`;
    clearTimeout(enCours); enCours = setTimeout(faire, 20);
  }
  const tourner = (d) => aller(ang + d);
  const curseur = fond.querySelector('[data-rt-angle]'), degres = fond.querySelector('[data-rt-deg]');
  let rafA = 0;
  curseur.addEventListener('input', () => { degres.value = curseur.value; if (!pc.cs) { cancelAnimationFrame(rafA); rafA = requestAnimationFrame(() => aller(+curseur.value, { vite: true })); } });
  curseur.addEventListener('change', () => aller(+curseur.value));
  degres.addEventListener('change', () => aller(+degres.value || 0));
  /** liste enregistrée : marque d'orientation, champs 2D recalculés pour l'orientation des élèves */
  function aEnregistrer() {
    const rp = { a: angPub, L: L0, P: P0 };
    const out = objs.filter((o) => !(o.t === 'x' && o.orient != null)).map((o) => {
      if (!o.g) return o;
      const v = vueObjet(o, rp); if (!v) return o;
      const { ref, g3, ...r } = v; return r;
    });
    if (angPub) out.push({ t: 'x', orient: Math.round(angPub / 90) % 4, ang: angPub, txt: '' });
    return out;
  }

  /* ---------- clavier, barre ---------- */
  const fermer = () => { document.removeEventListener('keydown', touches); fond.remove(); surFin?.(); };
  function touches(ev) {
    if (ev.target.closest?.('input') || !pret) return;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel.size) { ev.preventDefault(); memo(); objs = objs.filter((x, k) => !sel.has(k) || x.t === 'v'); sel = new Set(); dessiner(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (pile.length) { objs = pile.pop(); sel = new Set(); finChaine(); dessiner(); } }
    else if (ev.key === 'Enter' && mode === 'chaine') { finChaine(); dessiner(); }
    else if (ev.key === 'Escape') { if (mode === 'chaine' && (chaine || clics.length)) finChaine(); else { mode = 'choisir'; clics = []; finChaine(); } survol = null; dessiner(); }
  }
  document.addEventListener('keydown', touches);
  fond.querySelector('[data-rt-aimant]').addEventListener('change', (ev) => { aimant = ev.target.checked; });
  fond.querySelector('[data-rt-pub]').addEventListener('change', (ev) => { angPub = ev.target.checked ? ang : 0; modifie = true; dessiner(); });
  fond.querySelector('.rt-barre').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-rt]'); if (!b || !pret) return;
    const a = b.dataset.rt;
    if (['choisir', 'cote', 'arete', 'chaine', 'angle', 'renvoi', 'texte'].includes(a)) { mode = a; clics = []; finChaine(); survol = null; if (a !== 'choisir') sel = new Set(); dessiner(); return; }
    if (a === 'tourner-g' || a === 'tourner-d') { tourner(a === 'tourner-d' ? 15 : -15); return; }
    if (a === 'encombrement' || a === 'trous' || a === 'ranger') {
      if (!geo) return;
      memo(); const n0 = objs.length;
      const n = a === 'encombrement' ? encombrement() : a === 'trous' ? trous() : ranger();
      if (a !== 'ranger') { sel = new Set(objs.map((_, i) => i).slice(n0)); toast(n ? `${n} ajout${n > 1 ? 's' : ''}.` : a === 'trous' ? 'Les trous sont déjà cotés.' : 'L’encombrement est déjà coté.'); }
      else toast(`${n} cote${n > 1 ? 's' : ''} rangée${n > 1 ? 's' : ''}.`);
      if (!n) pile.pop();
      dessiner(); return;
    }
    if (a === 'annuler') { if (pile.length) { objs = pile.pop(); sel = new Set(); finChaine(); dessiner(); } return; }
    if (a === 'verifier') { verif = verifier(); dessiner(); return; }
    if (a === 'fermer') { if (modifie && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Fermer sans enregistrer ?'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Fermer'; }, 4000); return; } fermer(); return; }
    if (a === 'auto') {
      if (!confirmeAuto) { confirmeAuto = true; b.textContent = 'Confirmer : cotation automatique pour tous'; setTimeout(() => { confirmeAuto = false; b.textContent = 'Revenir à l\'automatique'; }, 4000); return; }
      const r = await enregistrerCotes(pc.id, null).catch(() => ({ ok: false, msg: 'Pas de connexion au serveur.' }));
      if (!r.ok) { erreur = /inconnue/i.test(r.msg || '') ? '⚠ Le serveur ne connaît pas encore cette fonction : Olivier doit redéployer le script Google.' : `⚠ ${r.msg || 'Pas enregistré.'}`; dessiner(); return; }
      garderBrouillon(null);
      toast('Cotation automatique rétablie pour tous les élèves.'); fermer(); return;
    }
    if (a === 'enregistrer') {
      if (!forcer) { verif = verifier(); if (verif.length) { forcer = true; b.textContent = 'Enregistrer quand même'; dessiner(); return; } }
      const liste = aEnregistrer(), taille = JSON.stringify(liste).length;
      if (liste.length > 80 || taille > 30000) { erreur = `⚠ Trop d’éléments pour le serveur (${liste.length} objets, ${Math.round(taille / 1000)} k caractères ; au plus 80 et 30 k). Supprime des cotes ou des textes.`; dessiner(); return; }
      b.disabled = true; b.textContent = 'Enregistrement…';
      let r; try { r = await enregistrerCotes(pc.id, liste); } catch (e) { r = { ok: false, msg: 'Pas de connexion au serveur.' }; }
      b.disabled = false; b.textContent = 'Enregistrer pour tous'; forcer = false;
      if (!r || !r.ok) {
        garderBrouillon(liste);
        const m = r?.msg || 'Pas enregistré.';
        erreur = /inconnue/i.test(m)
          ? '⚠ Pas enregistré : le serveur ne connaît pas encore cette fonction. Olivier doit redéployer le script Google (Apps Script › Déployer › Gérer les déploiements › Nouvelle version). Ta retouche est gardée sur cet appareil.'
          : `⚠ Pas enregistré : ${m} Ta retouche est gardée sur cet appareil.`;
        dessiner(); toast('Cotation pas enregistrée (voir le message en haut).', 5000); return;
      }
      garderBrouillon(null); erreur = ''; verif = null;
      modifie = false; toast('Cotation enregistrée : les élèves la voient à la prochaine ouverture (au plus tard dans 2 minutes).', 4500); dessiner();
    }
  });

  /* ---------- départ (la pièce tournée d'un solide se calcule en quelques secondes) ---------- */
  setTimeout(() => {
    try {
      objs = [];
      charger();
      const depart = Array.isArray(brouillon) ? brouillon : enLigne ? copie(enLigne) : copie(B.auto);
      objs = depart.filter((o) => !(o.t === 'x' && o.orient != null)).map(versG).filter(Boolean);
      if (ang === 0 && B.vfPts?.length === 2 && !objs.some((o) => o.t === 'v' && angleObjet(o) === 0)) objs.push({ t: 'v', s: B.vfPts[0].map(f2), e: B.vfPts[1].map(f2) });
      charger();   // cadre avec les cotes
    } catch (e) { aide.textContent = 'Cette pièce n’a pas de perspective cotée à retoucher.'; return; }
    pret = true; dessiner();
  }, 20);
}
