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
   - ajouter une cote entre deux points : sommet, milieu d'arête, point sur
     une arête ou centre de trou, et choisir le sens mesuré (longueur,
     largeur, hauteur) et le côté ;
   - fusionner une chaîne (8 + 12 → 20), scinder une cote sur un point ;
   - ajouter un angle, un renvoi (Ø, R, chanfrein, n × Ø, M) ou un texte ;
   - déplacer la flèche VF (son sens ne change pas) ;
   - vérifier la cotation avant de l'enregistrer.
   ===================================================================== */
import { brutPerspective } from '../dao/perspective.js';
import { svgObjet, bornesObjet, boiteTexte, coteObj } from '../dao/retouches.js';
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
/** Cote construite à partir de sa référence { A, P, ax, ox, k } : mesure de A à P selon ax, lignes d'attache selon ox. */
function coteRef(ref, txt) {
  const a = AXES[ref.ax], o = AXES[ref.ox], [t] = decompose(moins(ref.P, ref.A), a, o);
  const D1 = plus(ref.A, fois(o, ref.k)), D2 = plus(D1, fois(a, t));
  const c = coteObj(ref.A, ref.P, D1, D2, txt ?? nb(Math.abs(t)));
  c.ref = { A: ref.A.map(f2), P: ref.P.map(f2), ax: ref.ax, ox: ref.ox, k: f2(ref.k) };
  return c;
}
/** Mesure (en mm) d'une cote dont la ligne suit un axe ; null sinon. */
function mesure(o) {
  if (o.t !== 'q' || !o.d) return null;
  const u = moins(o.d[1], o.d[0]); return axeDe(u) ? norme(u) : null;
}
/** Référence d'une cote existante (cotes automatiques comprises), pour changer son sens ou son côté. */
function refDe(o) {
  if (o.ref) return o.ref;
  if (o.t !== 'q' || !o.d || !o.e1 || !o.e2) return null;
  const ax = axeDe(moins(o.d[1], o.d[0])); let w = moins(o.e1[1], o.e1[0]);
  if (norme(w) < 0.01) w = moins(o.e2[1], o.e2[0]);
  const ox = norme(w) > 0.01 ? axeDe(w) : null;
  if (!ax || !ox || ax === ox) return null;
  const [, k] = decompose(moins(o.d[0], o.e1[0]), AXES[ax], AXES[ox]);
  return { A: o.e1[0], P: o.e2[0], ax, ox, k };
}
/** Direction des lignes d'attache d'une cote (vers l'extérieur). */
function dirAttache(o) {
  let w = moins(o.e1[1], o.e1[0]); if (norme(w) < 0.01) w = moins(o.e2[1], o.e2[0]);
  if (norme(w) < 0.01) { const u = unite(moins(o.d[1], o.d[0])); w = [-u[1], u[0]]; }
  return unite(w);
}
/** Segments d'un dessin SVG (chemins M/L/H/V/Z et lignes) : les arêtes où une cote peut s'accrocher. */
function segmentsSvg(svg) {
  const segs = [];
  for (const m of svg.matchAll(/<line[^>]*?x1="([-\d.]+)"[^>]*?y1="([-\d.]+)"[^>]*?x2="([-\d.]+)"[^>]*?y2="([-\d.]+)"/g)) segs.push([[+m[1], +m[2]], [+m[3], +m[4]]]);
  for (const m of svg.matchAll(/<path[^>]*?\sd="([^"]+)"/g)) {
    const toks = m[1].match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || []; let i = 0, cmd = '', cur = [0, 0], dep = [0, 0];
    const n = () => parseFloat(toks[i++]);
    const ARGS = { a: 7, c: 6, s: 4, q: 4, t: 2 };
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      const rel = cmd === cmd.toLowerCase(), c = cmd.toLowerCase();
      if (c === 'z') { if (norme(moins(cur, dep)) > 0.01) segs.push([cur, dep]); cur = dep; if (i < toks.length && !/[a-zA-Z]/.test(toks[i])) i++; continue; }
      if (c === 'm') { const x = n(), y = n(); cur = rel ? [cur[0] + x, cur[1] + y] : [x, y]; dep = cur; cmd = rel ? 'l' : 'L'; continue; }
      if (c === 'l') { const x = n(), y = n(), p = rel ? [cur[0] + x, cur[1] + y] : [x, y]; segs.push([cur, p]); cur = p; continue; }
      if (c === 'h') { const x = n(), p = [rel ? cur[0] + x : x, cur[1]]; segs.push([cur, p]); cur = p; continue; }
      if (c === 'v') { const y = n(), p = [cur[0], rel ? cur[1] + y : y]; segs.push([cur, p]); cur = p; continue; }
      if (ARGS[c]) { const v = []; for (let k = 0; k < ARGS[c]; k++) v.push(n()); const x = v[v.length - 2], y = v[v.length - 1]; cur = rel ? [cur[0] + x, cur[1] + y] : [x, y]; continue; }
      i++;   // jeton inconnu : on avance
    }
  }
  return segs.filter(([a, b]) => [...a, ...b].every(Number.isFinite) && norme(moins(a, b)) > 0.3);
}

export function ouvrirRetouche(pc, { surFin } = {}) {
  if (!estProf() || !pc?.id) return;
  const B = brutPerspective(pc);
  /* brouillon gardé sur l'appareil tant que le serveur n'a pas accepté l'enregistrement */
  const CLE = 'atelier.cotes-brouillon.' + pc.id;
  const lireBrouillon = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  const garderBrouillon = (o) => { try { if (o) localStorage.setItem(CLE, JSON.stringify(o)); else localStorage.removeItem(CLE); } catch (e) { /* stockage plein ou bloqué */ } };
  const brouillon = lireBrouillon();
  let objs = Array.isArray(brouillon) ? brouillon : copie(B.objs);
  if (B.vfPts?.length === 2 && !objs.some((o) => o.t === 'v')) objs.push({ t: 'v', s: B.vfPts[0].map(f2), e: B.vfPts[1].map(f2) });
  let sel = new Set(), mode = 'choisir', clics = [], survol = null, drag = null, guide = null, modifie = Array.isArray(brouillon), confirmeAuto = false, aimant = true, verif = null, forcer = false;
  const pile = [];
  let erreur = Array.isArray(brouillon) ? '· brouillon repris (pas encore enregistré pour les élèves)' : '';
  const memo = () => { pile.push(copie(objs)); if (pile.length > 80) pile.shift(); modifie = true; verif = null; forcer = false; };
  const seul = () => (sel.size === 1 ? [...sel][0] : null);

  // cadre de départ : la pièce, ses cotes et une marge pour en ajouter
  const pts = [...B.corpsBornes, ...objs.flatMap(bornesObjet), ...B.auto.flatMap(bornesObjet)];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), M = 36;
  const vb0 = [Math.min(...xs) - M, Math.min(...ys) - M, Math.max(...xs) - Math.min(...xs) + 2 * M, Math.max(...ys) - Math.min(...ys) + 2 * M];
  let vb = [...vb0];
  const cx = B.corpsBornes.map((p) => p[0]), cy = B.corpsBornes.map((p) => p[1]);
  const centre = [(Math.min(...cx) + Math.max(...cx)) / 2, (Math.min(...cy) + Math.max(...cy)) / 2];

  /* points d'accroche : sommets (avec leur position 3D sur les prismes), centres de trous, milieux et points des arêtes */
  const sommets = B.sommets.map((s) => ({ p: [s[0], s[1]], a: Array.isArray(s[2]) ? s[2] : null, d: s[3], type: s[3] ? 'centre du trou' : 'sommet' }));
  const aretes = (B.aretes || []).map(([p, q, a, b]) => ({ p, q, a, b }));
  for (const [p, q] of segmentsSvg(B.corps)) if (!aretes.some((e) => norme(moins(e.p, p)) + norme(moins(e.q, q)) < 0.2 || norme(moins(e.p, q)) + norme(moins(e.q, p)) < 0.2)) aretes.push({ p, q });
  const milieux = aretes.filter((e) => norme(moins(e.q, e.p)) > 6).map((e) => ({ p: fois(plus(e.p, e.q), 0.5), a: e.a && e.b ? e.a.map((v, k) => (v + e.b[k]) / 2) : null, type: 'milieu d’arête' }));

  const fond = document.createElement('div');
  fond.className = 'rt-fond';
  fond.innerHTML = `<div class="rt-boite panel" role="dialog" aria-label="Retoucher la cotation">
    <div class="rt-tete"><h2>Cotation : ${esc(pc.nom)}</h2><span class="muted rt-etat"></span></div>
    <div class="rt-barre">
      <button class="btn" type="button" data-rt="choisir" title="Choisir et déplacer (Échap)">✥ Choisir</button>
      <button class="btn" type="button" data-rt="cote">+ Cote</button>
      <button class="btn" type="button" data-rt="angle">+ Angle</button>
      <button class="btn" type="button" data-rt="renvoi">+ Renvoi</button>
      <button class="btn" type="button" data-rt="texte">+ Texte</button>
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
    <p class="rt-aide muted small"></p>
    <div class="rt-zone">
      <svg class="rt-svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"></svg>
      <div class="rt-zoom"><button class="btn sm" type="button" data-z="moins" title="Dézoomer">−</button><button class="btn sm" type="button" data-z="plus" title="Zoomer">+</button><button class="btn sm" type="button" data-z="ajuster" title="Tout voir">⤢</button></div>
    </div>
  </div>`;
  document.body.appendChild(fond);
  const svg = fond.querySelector('.rt-svg'), prop = fond.querySelector('.rt-prop'), aide = fond.querySelector('.rt-aide'), boiteVerif = fond.querySelector('.rt-verif');

  const AIDES = {
    choisir: 'Clique sur une cote pour la choisir (Maj + clic : plusieurs). Glisse la ligne : elle s’éloigne ou se rapproche de la pièce ; glisse le chiffre : il bouge seul. Glisse le fond pour déplacer la vue, molette pour zoomer. Suppr : effacer.',
    cote: () => (clics.length ? 'Clique sur le second point. Tu peux viser un sommet, le milieu d’une arête, un point d’une arête ou le centre d’un trou.' : 'Clique sur le premier point de la cote : un sommet, le milieu d’une arête, un point d’une arête ou le centre d’un trou.'),
    angle: () => ['Clique sur le sommet de l’angle.', 'Clique un point sur le premier côté de l’angle.', 'Clique un point sur le second côté.'][clics.length],
    renvoi: 'Clique sur un trou, un arrondi ou un chanfrein : un renvoi est ajouté. Choisis ensuite Ø, R, chanfrein… et glisse son coude.',
    texte: 'Clique là où le texte doit aller, puis écris-le dans la case.',
    scinder: 'Clique sur le point où la cote doit être coupée en deux (un sommet, un point d’arête…).',
  };
  const versSvg = (ev) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(m); return [q.x, q.y]; };
  const echelle = () => { const r = svg.getBoundingClientRect(); return Math.max(vb[2] / Math.max(1, r.width), vb[3] / Math.max(1, r.height)); };
  /** point d'accroche le plus proche : sommet, puis milieu, puis point sur une arête */
  function accroche(pt) {
    const e = echelle(); let best = null, dmin = 11 * e;
    for (const s of sommets) { const d = norme(moins(s.p, pt)); if (d < dmin) { dmin = d; best = s; } }
    if (best) return best;
    dmin = 9 * e;
    for (const s of milieux) { const d = norme(moins(s.p, pt)); if (d < dmin) { dmin = d; best = s; } }
    if (best) return best;
    dmin = 8 * e;
    for (const ar of aretes) {
      const v = moins(ar.q, ar.p), L2 = pscal(v, v); if (L2 < 1e-6) continue;
      const l = Math.max(0, Math.min(1, pscal(moins(pt, ar.p), v) / L2)), q = plus(ar.p, fois(v, l)), d = norme(moins(q, pt));
      if (d < dmin) { dmin = d; best = { p: q, a: ar.a && ar.b ? ar.a.map((x, k) => x + (ar.b[k] - x) * l) : null, type: 'point sur l’arête' }; }
    }
    return best;
  }

  /* ---------- dessin ---------- */
  function dessiner() {
    svg.setAttribute('viewBox', vb.map(f2).join(' '));
    const e = echelle();
    let s = `<g pointer-events="none">${B.corps}</g>`;
    if (guide) s += `<path d="M${f2(guide[0][0])} ${f2(guide[0][1])}L${f2(guide[1][0])} ${f2(guide[1][1])}" stroke="#16a34a" stroke-width="${f2(0.8 * e)}" stroke-dasharray="${f2(4 * e)} ${f2(3 * e)}" pointer-events="none"/>`;
    s += objs.map((o, i) => groupe(o, i, e)).join('');
    if (['cote', 'angle', 'renvoi', 'scinder'].includes(mode)) s += sommets.map((a) => `<circle cx="${f2(a.p[0])}" cy="${f2(a.p[1])}" r="${f2(1.6 * e)}" fill="#e11d48" opacity=".35" pointer-events="none"/>`).join('');
    if (survol) s += `<circle cx="${f2(survol.p[0])}" cy="${f2(survol.p[1])}" r="${f2(5 * e)}" fill="none" stroke="#e11d48" stroke-width="${f2(1.5 * e)}" pointer-events="none"/><text x="${f2(survol.p[0] + 7 * e)}" y="${f2(survol.p[1] - 7 * e)}" font-size="${f2(10 * e)}" fill="#e11d48" font-family="Segoe UI,Arial,sans-serif" pointer-events="none">${esc(survol.type || '')}</text>`;
    for (const c of clics) s += `<circle cx="${f2(c.p[0])}" cy="${f2(c.p[1])}" r="${f2(4 * e)}" fill="#e11d48" pointer-events="none"/>`;
    if (verif) for (const v of verif) for (const i of v.objs || []) { const b = objs[i] && boiteTexte(objs[i]); if (b) s += `<rect x="${f2(b[0] - 2)}" y="${f2(b[1] - 2)}" width="${f2(b[2] - b[0] + 4)}" height="${f2(b[3] - b[1] + 4)}" fill="none" stroke="#d97706" stroke-width="${f2(1.2 * e)}" rx="2" pointer-events="none"/>`; }
    svg.innerHTML = s;
    fond.querySelectorAll('[data-rt]').forEach((b) => b.classList.toggle('on', b.dataset.rt === mode));
    aide.textContent = typeof AIDES[mode] === 'function' ? AIDES[mode]() : AIDES[mode];
    const et = fond.querySelector('.rt-etat'); et.textContent = erreur || (modifie ? '· modifications non enregistrées' : ''); et.style.color = erreur ? 'var(--bad, #c0262d)' : ''; et.style.fontWeight = erreur ? '600' : '';
    const be = fond.querySelector('[data-rt=enregistrer]'); if (!be.disabled) be.textContent = forcer ? 'Enregistrer quand même' : 'Enregistrer pour tous';
    proprietes(); montrerVerif();
  }
  function groupe(o, i, e = echelle()) {
    const g = svgObjet(o, `data-i="${i}" class="rt-obj${sel.has(i) ? ' rt-sel' : ''}${o.t === 'v' ? ' rt-vf' : ''}"`);
    const zones = o.t === 'v' ? [[o.s, o.e]] : [o.d, o.e1, o.e2, o.t === 'r' ? [o.c, o.q] : null].filter((z) => z && z[0] && z[1]);
    let hit = zones.map(([a, b]) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`).join('');
    if (o.t === 'a') hit = svgObjet({ ...o, txt: '' }).match(/d="([^"]+)"/)?.[1] || '';
    return hit ? g.replace(/<\/g>$/, `<path class="rt-hit" d="${hit}" stroke="transparent" stroke-width="${f2(8 * e)}" fill="none" pointer-events="stroke"/></g>`) : g;
  }
  /** un seul élément redessiné (pendant la frappe du chiffre : la case garde le curseur) */
  function redessinerUn(i) {
    const g = svg.querySelector(`[data-i="${i}"]`); if (g) g.outerHTML = groupe(objs[i], i);
    const et = fond.querySelector('.rt-etat'); if (!erreur) et.textContent = '· modifications non enregistrées';
  }

  /* ---------- panneau des propriétés ---------- */
  function proprietes() {
    const ids = [...sel].filter((i) => objs[i]);
    if (!ids.length) { prop.innerHTML = ''; return; }
    if (ids.length > 1) {
      const qs = ids.filter((i) => objs[i].t === 'q'), par = qs.length === ids.length && qs.every((i) => Math.abs(Math.abs(pscal(unite(moins(objs[i].d[1], objs[i].d[0])), unite(moins(objs[qs[0]].d[1], objs[qs[0]].d[0])))) - 1) < 0.002);
      prop.innerHTML = `<b>${ids.length} éléments choisis</b>
        ${par ? '<button class="btn sm" type="button" data-p="fusion" title="Une seule cote d’un bout à l’autre (8 + 12 → 20)">⊕ Fusionner</button><button class="btn sm" type="button" data-p="aligner" title="Toutes les lignes de cote sur la même droite que la première choisie">⇶ Aligner</button>' : '<span class="muted small">Fusionner et aligner : seulement des cotes parallèles.</span>'}
        <button class="btn sm" type="button" data-p="suppr">🗑 Supprimer</button>`;
      return;
    }
    const i = ids[0], o = objs[i];
    if (o.t === 'v') { prop.innerHTML = '<span class="small">Flèche <b>VF</b> : glisse-la pour la déplacer. Son sens ne change pas : il désigne la vue de face de l’exercice.</span>'; return; }
    const ref = o.t === 'q' ? refDe(o) : null;
    const lib = { q: 'Chiffre', r: 'Renvoi', x: 'Texte', a: 'Angle' }[o.t] || 'Texte';
    prop.innerHTML = `<label>${lib} <input type="text" data-p="txt" value="${esc(o.txt ?? '')}" size="10"></label>
      ${o.t === 'q' ? `${ref ? `<span class="rt-groupe" title="Ce que la cote mesure">Mesure : ${'xyz'.split('').map((k) => `<button class="btn sm${ref.ax === k ? ' on' : ''}" type="button" data-p="ax" data-ax="${k}"${k === ref.ox ? ' disabled' : ''}>${NOMS_AXES[k]}</button>`).join('')}</span>` : ''}
        <button class="btn sm" type="button" data-p="cote" title="Lignes d'attache dans l'autre sens ou selon l'autre direction">⇅ Changer de côté</button>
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
    else if (b.dataset.p === 'chiffre') placerChiffre(o);
    else if (b.dataset.p === 'modele') {
      const v = lire(o.txt), n = v == null ? '' : nb(v);
      o.txt = { 'Ø': `Ø${n}`, R: `R${n}`, ch: `${n || '2'} × 45°`, n: `2 × Ø${n}`, M: `M${n}` }[b.dataset.m];
    } else if (b.dataset.p === 'ax' || b.dataset.p === 'cote') {
      const ref = refDe(o); if (!ref) { if (b.dataset.p === 'cote') miroir(o); dessiner(); return; }
      const avant = mesure(o), garde = avant != null && lire(o.txt) != null && Math.abs(lire(o.txt) - avant) > 0.05 ? o.txt : null;
      let r = { ...ref };
      if (b.dataset.p === 'ax') { r.ax = b.dataset.ax; }
      else {   // côté : même direction de l'autre côté, puis l'autre direction
        const autres = 'xyz'.split('').filter((k) => k !== r.ax), s = decompose(moins(r.P, r.A), AXES[r.ax], AXES[r.ox])[1];
        if (r.k > Math.max(0, s)) r.k = Math.min(0, s) - Math.abs(r.k - Math.max(0, s));
        else { r.ox = autres.find((k) => k !== r.ox); const s2 = decompose(moins(r.P, r.A), AXES[r.ax], AXES[r.ox])[1]; r.k = Math.max(0, s2) + 14; }
      }
      if (r.ax === r.ox) r.ox = 'xyz'.split('').find((k) => k !== r.ax && k !== r.ox);
      objs[i] = coteRef(r, garde ?? undefined);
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
    return coteObj(b1.map(f2), b2.map(f2), D1, D2, txt ?? (axeDe(u) ? nb(L) : '?'));
  }
  function fusionner(ids) {
    const qs = ids.map((i) => objs[i]), o0 = qs[0], u = unite(moins(o0.d[1], o0.d[0])), w = dirAttache(o0);
    const bases = qs.flatMap((o) => [o.e1[0], o.e2[0]]).sort((a, b) => pscal(a, u) - pscal(b, u));
    const somme = qs.reduce((s, o) => s + (lire(o.txt) ?? NaN), 0);
    const c = coteSurLigne(bases[0], bases[bases.length - 1], o0.d[0], u, w, axeDe(u) ? undefined : (Number.isFinite(somme) ? nb(somme) : '?'));
    objs = objs.filter((x, k) => !ids.includes(k)); objs.splice(ids[0], 0, c); sel = new Set([ids[0]]);
  }
  function aligner(ids) {
    const o0 = objs[ids[0]], u = unite(moins(o0.d[1], o0.d[0]));
    for (const i of ids.slice(1)) { const o = objs[i]; const t = o.txt; objs[i] = coteSurLigne(o.e1[0], o.e2[0], o0.d[0], u, dirAttache(o), t); }
  }
  function scinder(i, pt) {
    const o = objs[i], u = unite(moins(o.d[1], o.d[0])), w = dirAttache(o);
    const [, mu] = decompose(moins(o.d[0], pt), w, fois(u, -1)), L = norme(moins(o.d[1], o.d[0]));
    if (!(mu > 0.5 && mu < L - 0.5)) { toast('Ce point n’est pas entre les deux bouts de la cote.'); return false; }
    memo();
    const c1 = coteSurLigne(o.e1[0], pt, o.d[0], u, w), c2 = coteSurLigne(pt, o.e2[0], o.d[0], u, w);
    objs.splice(i, 1, c1, c2); sel = new Set([i, i + 1]); return true;
  }

  /* ---------- nouvelles cotes ---------- */
  function nouvelleCote(a, b) {
    const A = a.p, P = b.p, mi = moins(fois(plus(A, P), 0.5), centre);
    let ax = null;
    if (a.a && b.a) { const v = a.a.map((x, k) => b.a[k] - x); ax = 'xyz'[[0, 1, 2].sort((p, q) => Math.abs(v[q]) - Math.abs(v[p]))[0]]; }
    let best = null;
    for (const x of ax ? [ax] : 'xyz') for (const o of 'xyz') {
      if (o === x) continue;
      const [t, s] = decompose(moins(P, A), AXES[x], AXES[o]);
      const ecart = Math.abs(s) + (a.a && b.a ? 0 : Math.abs(s) * 2), dehors = Math.abs(pscal(AXES[o], unite(mi)));
      const score = -ecart * 3 + Math.abs(t) * 0.1 + dehors;
      if (Math.abs(t) > 0.3 && (!best || score > best.score)) best = { x, o, s, score, sens: pscal(AXES[o], mi) >= 0 ? 1 : -1 };
    }
    if (!best) return null;
    const k = best.sens > 0 ? Math.max(0, best.s) + 14 : Math.min(0, best.s) - 14;
    return coteRef({ A, P, ax: best.x, ox: best.o, k });
  }
  function nouvelAngle(c, p1, p2) {
    const ang = (p) => Math.atan2(p[1] - c.p[1], p[0] - c.p[0]) * 180 / Math.PI;
    const r = Math.max(10, Math.min(30, 0.6 * Math.min(norme(moins(p1.p, c.p)), norme(moins(p2.p, c.p)))));
    let txt = '?°';
    if (c.a && p1.a && p2.a) { const u = p1.a.map((x, k) => x - c.a[k]), v = p2.a.map((x, k) => x - c.a[k]); const cs = u.reduce((s, x, k) => s + x * v[k], 0) / (Math.hypot(...u) * Math.hypot(...v) || 1); txt = `${nb(Math.acos(Math.max(-1, Math.min(1, cs))) * 180 / Math.PI)}°`; }
    return { t: 'a', c: c.p.map(f2), a1: f2(ang(p1.p)), a2: f2(ang(p2.p)), r: f2(r), txt };
  }

  /* ---------- vérification ---------- */
  function verifier() {
    const pb = [], qs = objs.map((o, i) => [o, i]).filter(([o]) => o.t === 'q');
    objs.forEach((o, i) => { if (o.t !== 'v' && String(o.txt ?? '').trim() === '') pb.push({ msg: 'Une cote n’a pas de chiffre.', objs: [i] }); });
    for (const [o, i] of qs) {
      const m = mesure(o), v = lire(o.txt);
      if (m != null && v != null && Math.abs(m - v) > Math.max(0.6, v * 0.02)) pb.push({ msg: `La cote « ${o.txt} » mesure ${nb(m)} sur le dessin.`, objs: [i] });
    }
    const cle = (o) => [o.e1[0], o.e2[0]].map((p) => p.map((v) => Math.round(v)).join(',')).sort().join('|') + '|' + axeDe(moins(o.d[1], o.d[0]));
    const vus = new Map();
    for (const [o, i] of qs) { const k = cle(o); if (vus.has(k)) pb.push({ msg: `Deux cotes mesurent la même chose (« ${objs[vus.get(k)].txt} » et « ${o.txt} »).`, objs: [vus.get(k), i] }); else vus.set(k, i); }
    const boites = objs.map((o, i) => [boiteTexte(o), i]).filter(([b, i]) => b && objs[i].t !== 'v');
    for (let a = 0; a < boites.length; a++) for (let c = a + 1; c < boites.length; c++) {
      const [p, i] = boites[a], [q, j] = boites[c];
      if (p[0] < q[2] - 0.5 && p[2] > q[0] + 0.5 && p[1] < q[3] - 0.5 && p[3] > q[1] + 0.5) pb.push({ msg: `Les chiffres « ${objs[i].txt} » et « ${objs[j].txt} » se chevauchent.`, objs: [i, j] });
    }
    for (const [dim, ax, nom] of [['L', 'x', 'La longueur totale'], ['P', 'y', 'La largeur totale'], ['H', 'z', 'La hauteur totale']]) {
      const v = Number(pc[dim]); if (!(v > 0) || pc.rev) continue;
      // une cote de cette valeur, ou une chaîne de cotes sur une même ligne dont la somme fait cette valeur
      const chaines = new Map();
      for (const [o] of qs) {
        if (axeDe(moins(o.d[1], o.d[0])) !== ax) continue;
        const u = AXES[ax], k = Math.round(pscal(o.d[0], [-u[1], u[0]])), x = lire(o.txt) ?? NaN;
        chaines.set(k, (chaines.get(k) || 0) + x);
        if (Math.abs(x - v) < 0.05) chaines.set('seule', v);
      }
      if (![...chaines.values()].some((x) => Math.abs(x - v) < 0.05)) pb.push({ msg: `${nom} (${nb(v)}) n’est pas cotée.`, objs: [] });
    }
    for (const s of sommets.filter((x) => x.d)) {
      const t = nb(s.d);
      if (!objs.some((o) => (o.t === 'r' || o.t === 'q' || o.t === 'x') && String(o.txt ?? '').replace(/\s/g, '').includes(`Ø${t}`))) pb.push({ msg: `Le trou Ø${t} n’a pas de renvoi.`, objs: [] });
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
    const pt = versSvg(ev);
    if (drag?.pan) { const e = echelle(); vb[0] = drag.vb[0] - (ev.clientX - drag.cx) * e; vb[1] = drag.vb[1] - (ev.clientY - drag.cy) * e; svg.setAttribute('viewBox', vb.map(f2).join(' ')); return; }
    if (drag) {
      const dl = moins(pt, drag.pt);
      if (!drag.bouge) { if (norme(dl) < 0.8 * echelle()) return; memo(); drag.bouge = true; }
      guide = null;
      for (const [i, o0] of drag.o0) {
        const o = objs[i];
        if (o.t === 'q' && drag.part === 'ligne' && o0.d) {
          const w = dirAttache(o0); let k = pscal(dl, w);
          if (drag.o0.size === 1 && aimant && !ev.altKey) k = aimanter(i, o0, w, k);
          const sh = (p) => [f2(p[0] + w[0] * k), f2(p[1] + w[1] * k)];
          o.d = o0.d.map(sh); if (o0.e1) o.e1 = [o0.e1[0], sh(o0.e1[1])]; if (o0.e2) o.e2 = [o0.e2[0], sh(o0.e2[1])]; if (o0.m) o.m = sh(o0.m);
          if (o0.ref) { const r = refDe({ ...o, ref: null }); o.ref = r ? { ...r, A: o0.ref.A, P: o0.ref.P } : null; }
        } else if (o.t === 'r') o.q = [f2(o0.q[0] + dl[0]), f2(o0.q[1] + dl[1])];
        else if (o.t === 'v') { o.s = plus(o0.s, dl).map(f2); o.e = plus(o0.e, dl).map(f2); }
        else if (o.t === 'a') { if (drag.part === 'txt') o.m = plus(o0.m || boiteMilieu(o0), dl).map(f2); else o.r = f2(Math.max(4, norme(moins(pt, o0.c)))); }
        else if (o0.m) o.m = [f2(o0.m[0] + dl[0]), f2(o0.m[1] + dl[1])];
      }
      dessiner(); return;
    }
    if (['cote', 'angle', 'renvoi', 'scinder'].includes(mode)) { const s = accroche(pt); if (s?.p?.join() !== survol?.p?.join()) { survol = s; dessiner(); } }
  });
  const boiteMilieu = (o) => { const b = boiteTexte(o); return [(b[0] + b[2]) / 2, b[3] - 2]; };
  /** ligne de cote : tous les 7 mm depuis la pièce, ou alignée sur une autre cote parallèle */
  function aimanter(i, o0, w, k) {
    const tol = 6 * echelle(), u = unite(moins(o0.d[1], o0.d[0])), pos = pscal(o0.d[0], w) + k;
    for (const [o, j] of objs.map((x, j) => [x, j])) {
      if (j === i || o.t !== 'q' || !o.d) continue;
      if (Math.abs(Math.abs(pscal(unite(moins(o.d[1], o.d[0])), u)) - 1) > 0.002) continue;
      const p = pscal(o.d[0], w);
      if (Math.abs(p - pos) < tol) { guide = [plus(o.d[0], fois(u, -400)), plus(o.d[0], fois(u, 400))]; return p - pscal(o0.d[0], w); }
    }
    // paliers de 7 mm depuis le point le plus éloigné de la pièce, du côté où se trouve la ligne
    const b1 = pscal(o0.e1[0], w), b2 = pscal(o0.e2[0], w), haut = Math.max(b1, b2), bas = Math.min(b1, b2);
    const sens = pos >= haut ? 1 : pos <= bas ? -1 : 0; if (!sens) return k;
    const base = sens > 0 ? haut : bas, ecart = (pos - base) * sens, cran = Math.round(ecart / 7) * 7;
    if (cran >= 7 && Math.abs(ecart - cran) < tol * 1.5) return base + sens * cran - pscal(o0.d[0], w);
    return k;
  }
  svg.addEventListener('pointerdown', (ev) => {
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
      if (!s) { toast('Vise un sommet, une arête ou le centre d’un trou.'); return; }
      if (!clics.length) { clics = [s]; dessiner(); return; }
      if (norme(moins(s.p, clics[0].p)) < 0.3) return;
      const c = nouvelleCote(clics[0], s); if (!c) { toast('Ces deux points ne donnent pas de cote.'); return; }
      memo(); objs.push(c); sel = new Set([objs.length - 1]); clics = []; mode = 'choisir'; survol = null; dessiner(); return;
    }
    if (mode === 'angle') {
      if (!s) { toast('Vise un sommet ou une arête.'); return; }
      clics.push(s);
      if (clics.length < 3) { dessiner(); return; }
      memo(); objs.push(nouvelAngle(...clics)); sel = new Set([objs.length - 1]); clics = []; mode = 'choisir'; survol = null; dessiner();
      if (objs[objs.length - 1].txt === '?°') prop.querySelector('[data-p=txt]')?.select();
      return;
    }
    if (mode === 'scinder') {
      const i = seul(); const p = s ? s.p : pt;
      if (i != null && scinder(i, p)) { mode = 'choisir'; survol = null; }
      dessiner(); return;
    }
    if (mode === 'renvoi') {
      const c = s ? s.p : pt;
      memo(); objs.push({ t: 'r', c: c.map(f2), q: [f2(c[0] - 20), f2(c[1] - 24)], sg: -1, txt: s?.d ? `Ø${nb(s.d)}` : 'Ø' });
      sel = new Set([objs.length - 1]); mode = 'choisir'; survol = null; dessiner(); return;
    }
    if (mode === 'texte') {
      memo(); objs.push({ t: 'x', m: pt.map(f2), txt: 'Texte', ang: 0, an: 'middle' }); sel = new Set([objs.length - 1]); mode = 'choisir'; dessiner();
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
    ev.preventDefault();
    const pave = !ev.ctrlKey && ev.deltaMode === 0 && (ev.deltaX !== 0 || !Number.isInteger(ev.deltaY) || Math.abs(ev.deltaY) < 50);
    if (pave) { const e = echelle(); vb[0] += ev.deltaX * e; vb[1] += ev.deltaY * e; svg.setAttribute('viewBox', vb.map(f2).join(' ')); return; }
    const r = svg.getBoundingClientRect();
    zoom(ev.ctrlKey ? Math.exp(Math.max(-0.4, Math.min(0.4, ev.deltaY * 0.01))) : (ev.deltaY > 0 ? 1.15 : 1 / 1.15), (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
  }, { passive: false });
  fond.querySelector('.rt-zoom').addEventListener('click', (ev) => {
    const z = ev.target.closest('[data-z]')?.dataset.z; if (!z) return;
    if (z === 'plus') zoom(1 / 1.3); else if (z === 'moins') zoom(1.3); else { vb = [...vb0]; dessiner(); }
  });

  /* ---------- clavier, barre ---------- */
  const fermer = () => { document.removeEventListener('keydown', touches); fond.remove(); surFin?.(); };
  function touches(ev) {
    if (ev.target.closest?.('input')) return;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel.size) { ev.preventDefault(); memo(); objs = objs.filter((x, k) => !sel.has(k) || x.t === 'v'); sel = new Set(); dessiner(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (pile.length) { objs = pile.pop(); sel = new Set(); dessiner(); } }
    else if (ev.key === 'Escape') { mode = 'choisir'; clics = []; survol = null; dessiner(); }
  }
  document.addEventListener('keydown', touches);
  fond.querySelector('[data-rt-aimant]').addEventListener('change', (ev) => { aimant = ev.target.checked; });
  fond.querySelector('.rt-barre').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-rt]'); if (!b) return;
    const a = b.dataset.rt;
    if (['choisir', 'cote', 'angle', 'renvoi', 'texte'].includes(a)) { mode = a; clics = []; survol = null; if (a !== 'choisir') sel = new Set(); dessiner(); return; }
    if (a === 'annuler') { if (pile.length) { objs = pile.pop(); sel = new Set(); dessiner(); } return; }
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
      b.disabled = true; b.textContent = 'Enregistrement…';
      let r; try { r = await enregistrerCotes(pc.id, objs); } catch (e) { r = { ok: false, msg: 'Pas de connexion au serveur.' }; }
      b.disabled = false; b.textContent = 'Enregistrer pour tous'; forcer = false;
      if (!r || !r.ok) {
        garderBrouillon(objs);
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
  dessiner();
}
