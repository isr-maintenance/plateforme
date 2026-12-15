/* =====================================================================
   DAO — COTATION DES PERSPECTIVES : objets de cote et retouches admin
   ---------------------------------------------------------------------
   La cotation automatique d'une perspective (js/dao/prisme.js) est une
   liste d'objets, en unités du dessin SVG (y vers le bas) :
     { t: 'q', e1: [A, Ao], e2: [B, Bo], d: [Ao, Bo], txt, m: [x, y], ang, an, rp }
         cote : lignes d'attache A→Ao et B→Bo (tiretées), ligne de cote
         Ao→Bo avec flèches, chiffre en m (angle ang°, ancrage an =
         'start' | 'middle' | 'end'), trait de rappel rp = [P, Q] facultatif.
     { t: 'r', c: [x, y], q: [x, y], sg: ±1, txt }
         renvoi : du point c au coude q, palier de 16 vers la gauche (sg −1)
         ou la droite (sg 1), texte au-dessus du palier.
     { t: 'x', m: [x, y], txt, ang }   texte libre.
     { t: 'a', c, a1, a2, r, txt, m? }  cote d'angle : arc de centre c, de a1 à a2 (degrés à l'écran), rayon r.
     { t: 'v', s, e }                   flèche « VF » déplacée (remplace la flèche automatique).
   Cotes en 3D (pièce tournable) : un objet peut porter g, en coordonnées de la pièce d'origine (mm) :
     cote   g = { A, B, ax, D, od, mt? }  points mesurés A et B, sens mesuré ax ('x'|'y'|'z'), ligne de
            cote passant par D parallèle à ax, lignes d'attache selon od (vecteur unité) ; mt = { a, m, ang,
            an, rp? } : chiffre déplacé à la main quand la pièce était tournée de a degrés.
     renvoi g = { c, dq }   centre 3D, coude à dq (écran) du centre.
     angle  g = { c, p1, p2, mt? }.
   Ses champs 2D sont recalculés pour l'orientation montrée (vueObjet, projection). Un objet sans g ne vaut
   que pour l'orientation où il a été posé (o.oa degrés, ou o.oq quarts de tour ; 0 par défaut).
   L'orientation montrée aux élèves est un objet marque { t: 'x', orient: q, ang: a } (a degrés autour de
   la verticale, q le quart de tour le plus proche).
   Une cote 2D de l'ancien éditeur garde aussi ref = { A, P, ax, ox, k } ; les perspectives l'ignorent.
   L'admin peut redessiner cette cotation (js/vues/retouche.js) ; la liste
   retouchée est enregistrée dans Firestore (content/dessin/retouches-cotes.json,
   { "<id pièce>": { objs: [...] } }) et remplace alors l'automatique partout
   (appli, cahier imprimé).
   ===================================================================== */

export const CHEMIN_RETOUCHES = 'content/dessin/retouches-cotes.json';
const BLEU = '#1d5fd1';
const f2 = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const POLICE = 'font-size="9" font-family="Segoe UI,Arial,sans-serif"';

let RETOUCHES = {}, FIGEES = {};
/** Retouches chargées au démarrage (objet { id: { objs } }) : la copie figée de l'appli d'origine. */
export function definirRetouches(r) { FIGEES = r && typeof r === 'object' ? r : {}; RETOUCHES = { ...FIGEES }; }
/** Retouches faites en ligne par les profs (action cotesGet) : { id: { objs } | { auto: 1 } }, par-dessus la copie figée.
 *  @returns {boolean} vrai si quelque chose a changé */
export function appliquerEnLigne(srv) {
  const n = { ...FIGEES };
  for (const [id, v] of Object.entries(srv || {})) { if (v?.auto) delete n[id]; else if (Array.isArray(v?.objs)) n[id] = { objs: v.objs }; }
  const change = JSON.stringify(n) !== JSON.stringify(RETOUCHES); RETOUCHES = n; return change;
}
export const toutesRetouches = () => RETOUCHES;
export const retouche = (id) => (id && RETOUCHES[id]?.objs) || null;

/* ---------- orientation (quarts de tour autour de z) et cotes 3D ---------- */
const C30 = Math.cos(Math.PI / 6);
export const pr3 = ([x, y, z]) => [(x - y) * C30, -((x + y) * 0.5 + z)];
export const AX3 = { x: 0, y: 1, z: 2 };
/** Un quart de tour : (x, y, z) → (P − y, x, z) ; la pièce L × P devient P × L. */
export function rot3(p, q, L, P) {
  let r = [...p], a = L, b = P;
  for (let i = 0; i < q; i++) { r = [b - r[1], r[0], r[2]]; [a, b] = [b, a]; }
  return r;
}
export function inv3(p, q, L, P) {
  const dims = []; let a = L, b = P; for (let i = 0; i < q; i++) { dims.push([a, b]); [a, b] = [b, a]; }
  let r = [...p]; for (let i = q - 1; i >= 0; i--) r = [r[1], dims[i][1] - r[0], r[2]];
  return r;
}
export const rotVec = (v, q) => { let r = [...v]; for (let i = 0; i < q; i++) r = [-r[1], r[0], r[2]]; return r; };
export const invVec = (v, q) => { let r = [...v]; for (let i = 0; i < q; i++) r = [r[1], -r[0], r[2]]; return r; };
export const rotAxe = (ax, q) => (ax === 'z' || q % 2 === 0 ? ax : ax === 'x' ? 'y' : 'x');
export const estMarque = (o) => !!o && o.t === 'x' && o.orient != null;
export const normAngle = (a) => ((Math.round(Number(a) || 0) % 360) + 360) % 360;
/** angle (degrés) d'une orientation rot = { a } ou { q } (quarts de tour) */
export const angleRot = (rot) => normAngle(rot?.a ?? (rot?.q || 0) * 90);
/** Angle de la perspective montrée aux élèves (degrés, 0 : comme à l'origine). */
export const angleDe = (objs) => { const m = (objs || []).find(estMarque); return m ? normAngle(m.ang ?? m.orient * 90) : 0; };
export const anglePublie = (id) => angleDe(retouche(id));
/**
 * Projection d'un point 3D de la pièce d'origine sur le dessin, pièce tournée de rot.a degrés autour de la
 * verticale (rot = { a, L, P }). Pour un quart de tour, la même que la pièce tournée (tournerPiece).
 */
export function projection(rot) {
  const a = angleRot(rot);
  if (a % 90 === 0) { const q = a / 90; return q ? (p) => pr3(rot3(p, q, rot.L, rot.P)) : pr3; }
  const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), cx = rot.L / 2, cy = rot.P / 2;
  return (p) => { const x = p[0] - cx, y = p[1] - cy; return pr3([x * c - y * s + cx, x * s + y * c + cy, p[2]]); };
}
/** Vecteur 3D → vecteur sur le dessin */
export const projVec = (rot) => { const P = projection(rot), o = P([0, 0, 0]); return (v) => { const p = P(v); return [p[0] - o[0], p[1] - o[1]]; }; };
const tourneXY = (v, a) => { const t = (a * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
/** Direction vers l'observateur, dans le repère de la pièce d'origine */
export const directionVue = (rot) => tourneXY([-1, -1, 1].map((v) => v / Math.sqrt(3)), -angleRot(rot));
/** Point du dessin → { X0, k } : les points 3D (pièce d'origine) X0 + t·k se dessinent tous là */
export function antecedent(rot) {
  const a = angleRot(rot), k = tourneXY([1, 1, -1], -a);
  return (u, v) => {
    const A = u / C30, Bv = -2 * v, Y = [(A + Bv) / 2, (Bv - A) / 2, 0];
    let X0;
    if (a % 90 === 0) X0 = inv3(Y, a / 90, rot.L, rot.P);
    else { const d = tourneXY([Y[0] - rot.L / 2, Y[1] - rot.P / 2, 0], -a); X0 = [d[0] + rot.L / 2, d[1] + rot.P / 2, 0]; }
    return { X0, k };
  };
}
const r2 = (v) => Math.round(v * 1000) / 1000;
/** g dans le repère d'une pièce tournée de q quarts de tour (cotes automatiques) → g de la pièce d'origine (arrondi) */
export function gDepuis(g, rot) {
  const q = rot?.q || 0, P = (p) => p && (q ? inv3(p, q, rot.L, rot.P) : p).map(r2), V = (v) => v && (q ? invVec(v, q) : v).map(r2);
  const o = { ...g };
  for (const k of ['A', 'B', 'D', 'c', 'p1', 'p2']) if (g[k]) o[k] = P(g[k]);
  if (g.od) o.od = V(g.od);
  if (g.ax) o.ax = rotAxe(g.ax, (4 - q) % 4);
  return o;
}
const sous = (a, b) => a.map((v, k) => v - b[k]), ajt = (a, b) => a.map((v, k) => v + b[k]), mul = (a, t) => a.map((v) => v * t), dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
/** Ligne d'attache 3D du point X jusqu'à la ligne de cote : [X, (coude), T] */
export function attache3(gd, X) {
  const k = AX3[gd.ax], T = [...gd.D]; T[k] = X[k];
  const v = sous(T, X), od = gd.od || [0, 0, 0], vp = sous(v, mul(od, dot(v, od)));
  return Math.hypot(...vp) > 0.01 ? [X, ajt(X, vp), T] : [X, T];
}
/** Valeur mesurée par une cote 3D */
export const valeur3 = (g) => Math.abs(g.B[AX3[g.ax]] - g.A[AX3[g.ax]]);
const nbv = (v) => { const r = Math.abs(v - Math.round(v)) < 0.15 ? Math.round(v) : v; return String(Math.round(r * 10) / 10).replace('.', ','); };
/** angle (degrés) où un chiffre a été placé à la main */
const angleMt = (mt) => normAngle(mt.a ?? (mt.q || 0) * 90);
/** Objet 2D d'une cote 3D (g de la pièce d'origine) dessinée dans l'orientation rot */
export function cote3Vue(g, txt, rot, { centre = false } = {}) {
  const pj = projection(rot), la = attache3(g, g.A), lb = attache3(g, g.B), P = (p) => pj(p).map(f2);
  const A = la[la.length - 2], B = lb[lb.length - 2], TA = la[la.length - 1], TB = lb[lb.length - 1];
  const o = coteObj(P(A), P(B), P(TA), P(TB), txt ?? nbv(valeur3(g)));
  const ex = []; if (la.length > 2) ex.push([P(la[0]), P(la[1])]); if (lb.length > 2) ex.push([P(lb[0]), P(lb[1])]);
  if (ex.length) o.ex = ex;
  const mt = g.mt;
  if (mt && mt.m && angleMt(mt) === angleRot(rot)) { o.m = mt.m; o.ang = mt.ang ?? 0; o.an = mt.an || 'middle'; if (mt.rp) o.rp = mt.rp; if (mt.court != null) o.court = mt.court; }
  else if (o.d && o.m && !centre) {   // trop court pour le chiffre entre les flèches : chiffre au-delà de la flèche
    const [Ao, Bo] = o.d, Lg = Math.hypot(Bo[0] - Ao[0], Bo[1] - Ao[1]), demi = String(o.txt).length * 2.6 + 0.8;
    if (Lg >= 1 && Lg < 2 * demi + 1 && o.an !== 'start') {
      let u = [(Bo[0] - Ao[0]) / Lg, (Bo[1] - Ao[1]) / Lg], fin = Bo;
      if (u[0] < 0) { u = [-u[0], -u[1]]; fin = Ao; }
      const dec = [o.m[0] - (Ao[0] + Bo[0]) / 2, o.m[1] - (Ao[1] + Bo[1]) / 2];
      o.m = [f2(fin[0] + u[0] * (demi + 9) + dec[0]), f2(fin[1] + u[1] * (demi + 9) + dec[1])];
    }
  }
  return o;
}
/** angle (degrés) où a été posé un objet sans 3D */
export const angleObjet = (o) => normAngle(o.oa ?? (o.oq || 0) * 90);
/**
 * Objet tel qu'il se dessine dans l'orientation rot = { a, L, P } (dimensions de la pièce d'origine) ;
 * null s'il ne s'y montre pas (marque d'orientation, objet 2D posé dans une autre orientation).
 */
export function vueObjet(o, rot) {
  if (!o || estMarque(o)) return null;
  const a = angleRot(rot);
  if (!o.g) return angleObjet(o) === a ? o : null;
  const g = o.g, pj = projection(rot);
  if (o.t === 'q' && g.A && g.B && g.D) { const c = cote3Vue(g, o.txt, rot); return { ...o, txt: o.txt ?? c.txt, e1: c.e1, e2: c.e2, d: c.d, m: c.m, ang: c.ang, an: c.an, rp: c.rp, court: c.court, ex: c.ex }; }
  if (o.t === 'r' && g.c) { const c = pj(g.c).map(f2), dq = g.dq || [-20, -24]; return { ...o, c, q: [f2(c[0] + dq[0]), f2(c[1] + dq[1])] }; }
  if (o.t === 'a' && g.c && g.p1 && g.p2) {
    const c = pj(g.c), an = (p) => { const s = pj(p); return f2(Math.atan2(s[1] - c[1], s[0] - c[0]) * 180 / Math.PI); };
    const v = { ...o, c: c.map(f2), a1: an(g.p1), a2: an(g.p2) };
    if (g.mt && angleMt(g.mt) === a) v.m = g.mt.m; else delete v.m;
    return v;
  }
  return angleObjet(o) === a ? o : null;
}
export const vueObjets = (objs, rot) => (objs || []).map((o) => vueObjet(o, rot)).filter(Boolean);
/** Retouche d'une pièce, prête à dessiner dans l'orientation de cette pièce (pc._rot si elle est tournée). */
export function retoucheVue(pc) {
  const r = retouche(pc.id); if (!r) return null;
  return vueObjets(r, pc._rot || { a: 0 });
}

/** Largeur approximative d'un texte de cote (police 9). */
export const largeurTexte = (txt) => String(txt).length * 5.5;

const fl = (t, u) => { const n = [-u[1], u[0]], Lf = 5; return `<path d="M${f2(t[0])} ${f2(t[1])}L${f2(t[0] - u[0] * Lf + n[0] * 1.6)} ${f2(t[1] - u[1] * Lf + n[1] * 1.6)}L${f2(t[0] - u[0] * Lf - n[0] * 1.6)} ${f2(t[1] - u[1] * Lf - n[1] * 1.6)}Z" fill="${BLEU}"/>`; };
const seg = (a, b) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`;

/** SVG d'un objet de cote (attrs : attributs en plus sur le groupe, ex. data-i). */
export function svgObjet(o, attrs = '') {
  const fin = `stroke="${BLEU}" stroke-width="0.9"`;
  let s = '';
  if (o.t === 'q') {
    const e = [o.e1, o.e2, ...(o.ex || [])].filter((x) => x && Math.hypot(x[1][0] - x[0][0], x[1][1] - x[0][1]) > 0.01);
    if (e.length) s += `<path d="${e.map(([a, b]) => seg(a, b)).join('')}" ${fin} stroke-dasharray="2 2" fill="none"/>`;
    if (o.d) {
      const [Ao, Bo] = o.d, Lg = Math.hypot(Bo[0] - Ao[0], Bo[1] - Ao[1]);
      if (Lg >= 1) {
        const u = [(Bo[0] - Ao[0]) / Lg, (Bo[1] - Ao[1]) / Lg];
        const demi = String(o.txt ?? '').length * 2.6 + 0.8, court = o.court ?? Lg < 2 * demi + 1;
        if (court) s += `<path d="${seg([Ao[0] - u[0] * 7, Ao[1] - u[1] * 7], [Bo[0] + u[0] * 7, Bo[1] + u[1] * 7])}" ${fin} fill="none"/>` + fl(Ao, u) + fl(Bo, [-u[0], -u[1]]);
        else s += `<path d="${seg(Ao, Bo)}" ${fin} fill="none"/>` + fl(Ao, [-u[0], -u[1]]) + fl(Bo, u);
      }
    }
    if (o.rp) s += `<path d="${seg(o.rp[0], o.rp[1])}" stroke="${BLEU}" stroke-width="0.5" fill="none"/>`;
    if (o.m && o.txt !== '' && o.txt != null) s += texte(o);
  } else if (o.t === 'r') {
    s += `<path d="M${f2(o.c[0])} ${f2(o.c[1])}L${f2(o.q[0])} ${f2(o.q[1])}h${o.sg * 16}" ${fin} fill="none"/><text x="${f2(o.q[0] + o.sg * 2)}" y="${f2(o.q[1] - 2)}" text-anchor="${o.sg < 0 ? 'end' : 'start'}" ${POLICE} fill="${BLEU}">${esc(o.txt)}</text>`;
  } else if (o.t === 'x') s += texte({ ...o, an: o.an || 'middle' });
  else if (o.t === 'a') {
    const { p1, p2, s: sg, mi } = arcAngle(o), d = Math.abs(o.r);
    s += `<path d="M${f2(p1[0])} ${f2(p1[1])}A${f2(d)} ${f2(d)} 0 0 ${sg > 0 ? 1 : 0} ${f2(p2[0])} ${f2(p2[1])}" ${fin} fill="none"/>`;
    const T = (th) => [-Math.sin(th), Math.cos(th)], t1 = T(o.a1 * Math.PI / 180), t2 = T(o.a2 * Math.PI / 180);
    s += fl(p1, [-sg * t1[0], -sg * t1[1]]) + fl(p2, [sg * t2[0], sg * t2[1]]);
    if (o.txt !== '' && o.txt != null) s += texte({ m: o.m || mi, txt: o.txt, an: 'middle' });
  } else if (o.t === 'v') s += vfSvg(o.s, o.e);
  return `<g${attrs ? ` ${attrs}` : ''}>${s}</g>`;
}
function texte(o) {
  const rot = o.ang ? ` transform="rotate(${f2(o.ang)} ${f2(o.m[0])} ${f2(o.m[1])})"` : '';
  return `<text x="${f2(o.m[0])}" y="${f2(o.m[1])}"${rot} text-anchor="${o.an || 'middle'}" ${POLICE} fill="${BLEU}">${esc(o.txt)}</text>`;
}
/** Arc d'une cote d'angle : extrémités, sens (±1) et position du chiffre. */
export function arcAngle(o) {
  const r = Math.abs(o.r), a1 = o.a1 * Math.PI / 180;
  let dl = ((o.a2 - o.a1) % 360 + 540) % 360 - 180; const sg = dl >= 0 ? 1 : -1;
  const am = a1 + dl * Math.PI / 360, P = (th) => [o.c[0] + r * Math.cos(th), o.c[1] + r * Math.sin(th)];
  return { p1: P(a1), p2: P(o.a2 * Math.PI / 180), s: sg, mi: [o.c[0] + (r + 7) * Math.cos(am), o.c[1] + (r + 7) * Math.sin(am) + 3] };
}
/** Flèche « VF » (même dessin que flecheFace de perspective.js). */
export function vfSvg(s, e) {
  const L = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, u = [(e[0] - s[0]) / L, (e[1] - s[1]) / L], n = [-u[1], u[0]], c = '#c2410c';
  const b1 = [e[0] - u[0] * 7 + n[0] * 3, e[1] - u[1] * 7 + n[1] * 3], b2 = [e[0] - u[0] * 7 - n[0] * 3, e[1] - u[1] * 7 - n[1] * 3];
  const up = n[1] < 0 ? n : [-n[0], -n[1]], m = [(s[0] + e[0]) / 2 + up[0] * 6, (s[1] + e[1]) / 2 + up[1] * 6];
  return `<path d="M${f2(s[0])} ${f2(s[1])}L${f2(e[0] - u[0] * 6)} ${f2(e[1] - u[1] * 6)}" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M${f2(e[0])} ${f2(e[1])}L${f2(b1[0])} ${f2(b1[1])}L${f2(b2[0])} ${f2(b2[1])}Z" fill="${c}"/>`
    + `<text x="${f2(m[0])}" y="${f2(m[1])}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Segoe UI,Arial,sans-serif" fill="${c}">VF</text>`;
}
/** La retouche remplace-t-elle la flèche VF automatique ? */
export const aVfPerso = (objs) => !!objs && objs.some((o) => o.t === 'v');
export const svgObjets = (objs) => objs.map((o) => svgObjet(o)).join('');

/** Cote automatique en objet (même placement du chiffre que les perspectives) : base de la retouche. */
export function coteObj(A, B, Ao, Bo, txt) {
  const o = { t: 'q', e1: [A, Ao].map((p) => p.map(f2)), e2: [B, Bo].map((p) => p.map(f2)), d: [Ao, Bo].map((p) => p.map(f2)), txt: String(txt) };
  const Lg = Math.hypot(Bo[0] - Ao[0], Bo[1] - Ao[1]); if (Lg < 1) return o;
  const u = [(Bo[0] - Ao[0]) / Lg, (Bo[1] - Ao[1]) / Lg];
  if (Math.abs(u[0]) < 0.15) { o.m = [f2(Math.max(Ao[0], Bo[0]) + 3), f2((Ao[1] + Bo[1]) / 2 + 3)]; o.ang = 0; o.an = 'start'; return o; }
  let ang = (Math.atan2(u[1], u[0]) * 180) / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
  const n = [u[1], -u[0]], s = n[1] < 0 ? 1 : -1;
  o.m = [f2((Ao[0] + Bo[0]) / 2 + s * n[0] * 3), f2((Ao[1] + Bo[1]) / 2 + s * n[1] * 3)]; o.ang = f2(ang); o.an = 'middle';
  return o;
}
/** Points d'accroche (sans doublon) pour la retouche : [x, y écran]. */
export const accroches = (pts) => { const vu = new Set(), r = []; for (const p of pts) { const k = `${Math.round(p[0] * 2)}|${Math.round(p[1] * 2)}`; if (!vu.has(k)) { vu.add(k); r.push(p); } } return r; };

/** Boîte [x0, y0, x1, y1] d'un texte d'objet (chiffre de cote ou texte de renvoi). */
export function boiteTexte(o) {
  if (o.t === 'r') { const w = largeurTexte(o.txt) + 2; return o.sg < 0 ? [o.q[0] - 18 - w, o.q[1] - 11, o.q[0] - 2, o.q[1]] : [o.q[0] + 2, o.q[1] - 11, o.q[0] + 18 + w, o.q[1]]; }
  if (o.t === 'a') { const m = o.m || arcAngle(o).mi, w = largeurTexte(o.txt); return [m[0] - w / 2, m[1] - 9, m[0] + w / 2, m[1] + 2]; }
  if (!o.m) return null;
  const w = largeurTexte(o.txt), x0 = o.an === 'start' ? o.m[0] : o.an === 'end' ? o.m[0] - w : o.m[0] - w / 2;
  if (o.ang) { const r = Math.max(w / 2, 6); return [o.m[0] - r, o.m[1] - r, o.m[0] + r, o.m[1] + r]; }
  return [x0, o.m[1] - 9, x0 + w, o.m[1] + 2];
}

/** Points qui bornent un objet (pour la boîte du dessin). */
export function bornesObjet(o) {
  const pts = [];
  if (o.e1) pts.push(...o.e1); if (o.e2) pts.push(...o.e2); if (o.ex) for (const x of o.ex) pts.push(...x); if (o.d) pts.push(...o.d); if (o.rp) pts.push(...o.rp);
  if (o.t === 'a') { const a = arcAngle(o); pts.push(a.p1, a.p2, o.c); }
  else { if (o.c) pts.push(o.c); if (o.q) pts.push(o.q); }
  if (o.t === 'v') pts.push(o.s, o.e);
  const b = boiteTexte(o); if (b) pts.push([b[0], b[1]], [b[2], b[3]]);
  return pts;
}
