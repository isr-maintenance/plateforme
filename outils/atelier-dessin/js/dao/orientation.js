/* =====================================================================
   DAO — PIÈCE TOURNÉE ET GÉOMÉTRIE 3D DE SA PERSPECTIVE
   ---------------------------------------------------------------------
   tournerPiece(pc, q) : la même pièce tournée de q quarts de tour autour
   de la verticale (pièces à 3 profils, anciens profils extrudés, solides).
   Un quart de tour : (x, y, z) → (P − y, x, z) ; la pièce L × P devient
   P × L. La flèche VF garde la face avant d'origine (pc._vf, en 3D).
   Les pièces de révolution ne tournent pas (null).
   geo3D(pc, a) : sommets, arêtes et cercles vus en perspective, la pièce
   tournée de a degrés (quelconque), en 3D dans le repère de la pièce
   d'origine, pour l'éditeur de cotes (js/vues/retouche.js) et la perspective
   tournée librement (svgLibre, js/dao/perspective.js), plus le test de matière.
   ===================================================================== */
import { prisme, aretesVue, dedansPrisme } from './prisme.js';
import { isoSolide, dedansSolide, repereDe, segmentsVus } from './solide.js';
import { rot3, normAngle, projection, directionVue } from './retouches.js';

const CACHE = new Map();
const sansCache = (k, v) => (k && k[0] === '_' ? undefined : v);
const empreinte = (t) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const rect = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]];

/** Ancienne pièce (profil extrudé selon y) → pièce à 3 profils, même géométrie. */
export function enPrisme(pc) {
  if (pc.p3) return pc;
  if (pc._p3) return pc._p3;
  const L = Math.max(...pc.profil.map((p) => p[0])), H = Math.max(...pc.profil.map((p) => p[1]));
  pc._p3 = prisme({ id: pc.id, nom: pc.nom, L, P: pc.prof, H, fxz: pc.profil.map((p) => [...p]), trous: (pc.trous || []).map((t) => ({ ...t })) });
  return pc._p3;
}

function tournePrisme(pc) {
  const P = pc.P;
  const trou = (t) => {
    const { _c, x, y, z, axe, ...reste } = t;
    if (axe === 'y') return { ...reste, axe: 'x', y: x, z };
    if (axe === 'x') return { ...reste, axe: 'y', x: P - y, z };
    return { ...reste, axe: 'z', x: P - y, y: x };
  };
  return prisme({
    id: pc.id, nom: pc.nom, L: pc.P, P: pc.L, H: pc.H,
    fxz: pc.fyz.map(([y, z]) => [P - y, z]), fyz: pc.fxz.map(([x, z]) => [x, z]), fxy: pc.fxy.map(([x, y]) => [P - y, x]),
    trous: pc.trous.map(trou), arete: pc.arete ? pc.arete.map(([x, y, z]) => [P - y, x, z]) : undefined,
  });
}

function tourneSolide(pc) {
  const P = pc.P, pt = (p) => [P - p[1], p[0], p[2]], vec = (v) => [-v[1], v[0], v[2]];
  const prim = (q) => {
    const { _k, ...r } = q;
    if (typeof q.ax !== 'string') { const R = repereDe(q.ax); return { ...r, ax: { w: vec(R.W), o: pt(R.O), u: vec(R.U) } }; }
    if (q.k === 'rev') {
      if (q.ax === 'y') return { ...r, ax: 'x', prof: q.prof.map(([w, rr]) => [P - w, rr]).reverse() };
      if (q.ax === 'x') return { ...r, ax: 'y', c: [P - q.c[0], q.c[1]] };
      return { ...r, c: [P - q.c[1], q.c[0]] };
    }
    if (q.ax === 'y') return { ...r, ax: 'x', a: [P - q.a[1], P - q.a[0]] };
    if (q.ax === 'x') return { ...r, ax: 'y', f: q.f.map(([u, v]) => [P - u, v]) };
    return { ...r, f: q.f.map(([u, v]) => [P - v, u]) };
  };
  const { _r, _s3, _geo, _p3, _rot, _vf, coupe, section, aux, persp, filets, ...base } = pc;
  return {
    ...base, L: pc.P, P: pc.L, prof: pc.L, profil: rect(pc.P, pc.H),
    corps: pc.corps.map(prim), creux: (pc.creux || []).map(prim),
    cotes: pc.cotes ? pc.cotes.map((c) => ({ ...c, a: pt(c.a), b: pt(c.b), off: vec(c.off) })) : undefined,
    reperes: pc.reperes ? pc.reperes.map((r) => ({ ...r, p: pt(r.p) })) : undefined,
  };
}

/** Dimensions de la pièce : [L, P, H]. */
export function dims(pc) {
  if (pc.p3 || pc.cs) return [pc.L, pc.P, pc.H];
  if (pc.rev || !Array.isArray(pc.profil)) return [pc.L || 0, pc.P ?? pc.prof ?? 0, pc.H || 0];
  return [Math.max(...pc.profil.map((p) => p[0])), pc.prof, Math.max(...pc.profil.map((p) => p[1]))];
}

/** Pièce tournée de q quarts de tour (q = 0 : la pièce elle-même ; null : ne se tourne pas). */
export function tournerPiece(pc, q) {
  q = ((Math.round(q) % 4) + 4) % 4;
  if (!q) return pc;
  if (!tournable(pc)) return null;
  const k = `${pc.id}|${q}`, c = CACHE.get(k);
  if (c && c.src === pc) return c.out;
  const base = pc.cs ? pc : enPrisme(pc), [L, P, H] = dims(base);
  let r = base;
  for (let i = 0; i < q; i++) r = pc.cs ? tourneSolide(r) : tournePrisme(r);
  if (pc.cs) {   // perspective calculée à la demande (quelques secondes), gardée sur l'appareil
    const cle = `atelier.iso.${k}.${empreinte(JSON.stringify([pc.corps, pc.creux, pc.L, pc.P, pc.H], sansCache))}`;
    let iso = null, calc = null; try { iso = JSON.parse(localStorage.getItem(cle) || 'null'); } catch (e) { iso = null; }
    const faire = () => calc || (calc = isoSolide(r));
    Object.defineProperty(r, '_r', { configurable: true, get() { if (!iso) { iso = faire().iso; try { localStorage.setItem(cle, JSON.stringify(iso)); } catch (e) { /* plein */ } } return { iso }; } });
    Object.defineProperty(r, '_s3', { configurable: true, get() { return faire(); } });
  }
  r._rot = { q, a: q * 90, L, P };
  r._vf = [[L / 2, -30, H * 0.85], [L / 2, -3, H * 0.85]].map((p) => rot3(p, q, L, P));
  CACHE.set(k, { src: pc, out: r });
  return r;
}
/** Peut-on tourner cette pièce ? */
export const tournable = (pc) => !!pc && !pc.rev && !!(pc.p3 || pc.cs || Array.isArray(pc.profil));

/* ---------- géométrie 3D de la perspective (repère de la pièce dessinée) ---------- */
const sous = (a, b) => a.map((v, k) => v - b[k]), ajt = (a, b) => a.map((v, k) => v + b[k]), mul = (a, t) => a.map((v) => v * t);
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0), lg = (a) => Math.hypot(...a), unit = (a) => mul(a, 1 / (lg(a) || 1));
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const r3 = (v) => Math.round(v * 1000) / 1000;
const axeDe = (v) => { const u = unit(v); for (let k = 0; k < 3; k++) if (Math.abs(u[k]) > 0.999) return 'xyz'[k]; return null; };
function cercleDe(pts, ferme) {
  const n = pts.length, a = pts[0], b = pts[Math.floor(n / 3)], c = pts[Math.floor((2 * n) / 3)];
  const ab = sous(b, a), ac = sous(c, a), nn = croix(ab, ac), d = 2 * dot(nn, nn); if (d < 1e-9) return null;
  const centre = ajt(a, mul(ajt(mul(croix(nn, ab), dot(ac, ac)), mul(croix(ac, nn), dot(ab, ab))), 1 / d));
  const r = lg(sous(a, centre));
  if (pts.some((p) => Math.abs(lg(sous(p, centre)) - r) > Math.max(0.15, r * 0.03))) return null;
  const nv = unit(nn);
  return { c: centre.map(r3), r: r3(r), nv, n: axeDe(nv), ferme };
}
function cerclePts(c, r, n) {
  const k = 'xyz'.indexOf(n), e1 = [0, 0, 0], e2 = [0, 0, 0]; e1[(k + 1) % 3] = 1; e2[(k + 2) % 3] = 1;
  return Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * 2 * Math.PI; return ajt(c, ajt(mul(e1, r * Math.cos(t)), mul(e2, r * Math.sin(t)))); });
}
/** Arêtes 3D d'un solide (petits morceaux) → arêtes droites et arcs/cercles. */
function decouper(segs3) {
  const K = (p) => p.map((v) => Math.round(v * 50)).join(','), adj = new Map(), S = [];
  const vus = new Set();
  for (const [a, b] of segs3) { if (lg(sous(a, b)) < 1e-3) continue; const k = [K(a), K(b)].sort().join('|'); if (vus.has(k)) continue; vus.add(k); S.push([a, b]); }
  S.forEach(([a, b], i) => { for (const p of [a, b]) { const k = K(p); if (!adj.has(k)) adj.set(k, []); adj.get(k).push(i); } });
  const pris = new Array(S.length).fill(false), deg = (p) => (adj.get(K(p)) || []).length, chaines = [];
  const suivre = (i, dep) => {
    const pts = [dep]; let cur = i, bout = K(dep);
    while (cur != null && !pris[cur]) {
      pris[cur] = true; const [a, b] = S[cur], autre = K(a) === bout ? b : a; pts.push(autre); bout = K(autre);
      const v = (adj.get(bout) || []).filter((j) => !pris[j]); cur = (adj.get(bout) || []).length === 2 && v.length === 1 ? v[0] : null;
    }
    return pts;
  };
  const ordre = S.map((_, i) => i).sort((i, j) => (deg(S[i][0]) !== 2 || deg(S[i][1]) !== 2 ? 0 : 1) - (deg(S[j][0]) !== 2 || deg(S[j][1]) !== 2 ? 0 : 1));
  for (const i of ordre) if (!pris[i]) { const [a, b] = S[i]; chaines.push(suivre(i, deg(a) === 2 && deg(b) !== 2 ? b : a)); }
  const aretes = [], cercles = [];
  for (const ch of chaines) {
    // couper aux coins francs (> 20°)
    const morceaux = []; let cur = [ch[0]];
    for (let i = 1; i < ch.length; i++) {
      cur.push(ch[i]);
      if (i + 1 < ch.length) { const u = unit(sous(ch[i], ch[i - 1])), v = unit(sous(ch[i + 1], ch[i])); if (dot(u, v) < Math.cos((20 * Math.PI) / 180)) { morceaux.push(cur); cur = [ch[i]]; } }
    }
    morceaux.push(cur);
    for (const m of morceaux) {
      let droit = true;
      for (let i = 1; i + 1 < m.length && droit; i++) if (dot(unit(sous(m[i], m[i - 1])), unit(sous(m[i + 1], m[i]))) < Math.cos((0.6 * Math.PI) / 180)) droit = false;
      if (droit) { if (lg(sous(m[m.length - 1], m[0])) > 0.3) aretes.push({ a: m[0].map(r3), b: m[m.length - 1].map(r3) }); continue; }
      const ferme = lg(sous(m[0], m[m.length - 1])) < 0.05, c = m.length >= 4 ? cercleDe(m, ferme) : null;
      if (c) { c.pts3 = m.map((p) => p.map(r3)); cercles.push(c); continue; }
      for (let i = 1; i < m.length; i++) {   // ni droit ni cercle : petites arêtes droites, recollées tant qu'elles sont alignées
        const l = aretes[aretes.length - 1], a = m[i - 1], b = m[i];
        if (l && i > 1 && lg(sous(l.b, a)) < 1e-6 && dot(unit(sous(l.b, l.a)), unit(sous(b, a))) > Math.cos((0.6 * Math.PI) / 180)) l.b = b.map(r3);
        else aretes.push({ a: a.map(r3), b: b.map(r3) });
      }
    }
  }
  // arcs du même cercle (coupés par la visibilité) : un seul cercle, ses points mis bout à bout
  const fus = [];
  for (const c of cercles) {
    const f = fus.find((x) => lg(sous(x.c, c.c)) < 0.05 && Math.abs(x.r - c.r) < 0.05 && Math.abs(Math.abs(dot(x.nv, c.nv)) - 1) < 1e-3);
    if (f) f.arcs.push(c.pts3); else fus.push({ ...c, arcs: [c.pts3] });
  }
  for (const c of fus) delete c.pts3;
  return { aretes, cercles: fus };
}

/**
 * Géométrie 3D de la perspective d'une pièce tournée de a degrés autour de la verticale, dans le repère
 * de la pièce d'origine : { sommets: [[x,y,z]], aretes: [{a, b}], cercles: [{c, r, n, nv, arcs: [[pts3]], trou, d}],
 * dedans(p), bornes: [min, max] }. null pour une pièce de révolution.
 */
export function geo3D(pc, a = 0) {
  if (!tournable(pc)) return null;
  a = normAngle(a);
  if (!pc._geos) pc._geos = {};
  if (pc._geos[a]) return pc._geos[a];
  const base = pc.cs ? pc : enPrisme(pc), [L, P, H] = dims(base), rot = { a, L, P }, D = directionVue(rot);
  let g;
  if (pc.cs) {
    // arêtes et cercles gardés sur l'appareil : le calcul d'un solide prend quelques secondes
    const cle = `atelier.geo2.${pc.id}.${a}.${empreinte(JSON.stringify([pc.corps, pc.creux, pc.L, pc.P, pc.H], sansCache))}`;
    let d = null; try { d = JSON.parse(localStorage.getItem(cle) || 'null'); } catch (e) { d = null; }
    if (!d) {
      d = decouper(segmentsVus(pc, D, projection(rot)));
      for (const c of d.cercles) c.arcs = c.arcs.map((ar) => { const pas = Math.max(1, Math.ceil(ar.length / 40)); return ar.filter((_, i) => i % pas === 0 || i === ar.length - 1).map((p) => p.map(r3)); });
      try { localStorage.setItem(cle, JSON.stringify(d)); } catch (e) { /* plein */ }
    }
    const dedans = dedansSolide(pc);
    for (const c of d.cercles) {
      const plein = c.ferme || c.arcs.reduce((t, ar) => t + ar.length, 0) > 30;
      const e = unit(croix(c.nv, Math.abs(c.nv[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), p = ajt(c.c, mul(e, c.r * 0.3));
      c.trou = plein && !dedans(ajt(p, mul(c.nv, 0.4))) && !dedans(ajt(p, mul(c.nv, -0.4)));
      c.d = Math.round(20 * c.r) / 10;
    }
    g = { aretes: d.aretes, cercles: d.cercles, dedans };
  } else {
    const av = aretesVue(base, D), r2 = (p) => p.map((v) => Math.round(v * 100) / 100);   // 11,998 → 12
    const aretes = av.aretes.map((e) => ({ a: r2(e.a), b: r2(e.b) }));
    const cercles = av.trous.map((t) => { const nv = [0, 0, 0]; nv['xyz'.indexOf(t.n)] = 1; return { c: t.c, r: t.r, n: t.n, nv, arcs: [cerclePts(t.c, t.r, t.n)], trou: true, ferme: true, d: t.d, M: t.M }; });
    g = { aretes, cercles, dedans: dedansPrisme(base) };
  }
  const K = (p) => p.map((v) => Math.round(v * 100)).join(','), vu = new Set();
  g.sommets = [];
  for (const e of g.aretes) for (const p of [e.a, e.b]) { const k = K(p); if (!vu.has(k)) { vu.add(k); g.sommets.push(p); } }
  g.bornes = [[0, 0, 0], [L, P, H]];
  g.rot = rot;
  pc._geos[a] = g;
  return g;
}
