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
   Une cote créée dans l'éditeur garde aussi ref = { A, P, ax, ox, k } (points mesurés, sens, côté, écart)
   pour pouvoir changer de sens ou de côté ; les perspectives l'ignorent.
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

/** Largeur approximative d'un texte de cote (police 9). */
export const largeurTexte = (txt) => String(txt).length * 5.5;

const fl = (t, u) => { const n = [-u[1], u[0]], Lf = 5; return `<path d="M${f2(t[0])} ${f2(t[1])}L${f2(t[0] - u[0] * Lf + n[0] * 1.6)} ${f2(t[1] - u[1] * Lf + n[1] * 1.6)}L${f2(t[0] - u[0] * Lf - n[0] * 1.6)} ${f2(t[1] - u[1] * Lf - n[1] * 1.6)}Z" fill="${BLEU}"/>`; };
const seg = (a, b) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`;

/** SVG d'un objet de cote (attrs : attributs en plus sur le groupe, ex. data-i). */
export function svgObjet(o, attrs = '') {
  const fin = `stroke="${BLEU}" stroke-width="0.9"`;
  let s = '';
  if (o.t === 'q') {
    const e = [o.e1, o.e2].filter((x) => x && Math.hypot(x[1][0] - x[0][0], x[1][1] - x[0][1]) > 0.01);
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
  if (o.e1) pts.push(...o.e1); if (o.e2) pts.push(...o.e2); if (o.d) pts.push(...o.d); if (o.rp) pts.push(...o.rp);
  if (o.t === 'a') { const a = arcAngle(o); pts.push(a.p1, a.p2, o.c); }
  else { if (o.c) pts.push(o.c); if (o.q) pts.push(o.q); }
  if (o.t === 'v') pts.push(o.s, o.e);
  const b = boiteTexte(o); if (b) pts.push([b[0], b[1]], [b[2], b[3]]);
  return pts;
}
