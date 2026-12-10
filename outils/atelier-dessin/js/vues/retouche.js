/* =====================================================================
   RETOUCHE DE LA COTATION D'UNE PERSPECTIVE (enseignants)
   ---------------------------------------------------------------------
   Ouverte depuis la fenêtre « Pièce » (bouton « ✎ Cotes », profs seulement).
   Le prof déplace, modifie, ajoute ou supprime les cotes de la perspective
   isométrique ; « Enregistrer pour tous » envoie la liste au serveur
   (action cotesSet) : chaque élève la reçoit à l'ouverture de l'atelier et
   toutes les 90 s (js/plateforme.js). Format des objets : js/dao/retouches.js.
     Glisser une cote : la ligne de cote s'éloigne ou se rapproche de la pièce
     (les lignes d'attache suivent) ; glisser le chiffre : il bouge seul.
     Glisser un renvoi : son coude bouge (le point visé reste).
   ===================================================================== */
import { brutPerspective } from '../dao/perspective.js';
import { svgObjet, bornesObjet } from '../dao/retouches.js';
import { esc, toast } from '../utils.js';
import { enregistrerCotes, estProf } from '../plateforme.js';

const C30 = Math.cos(Math.PI / 6);
const pr = ([x, y, z]) => [(x - y) * C30, -((x + y) * 0.5 + z)];
const f2 = (v) => Math.round(v * 100) / 100;
const nb = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const copie = (x) => JSON.parse(JSON.stringify(x));
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
const fois = (a, k) => [a[0] * k, a[1] * k];
const norme = (a) => Math.hypot(a[0], a[1]);
const unite = (a) => { const n = norme(a); return n > 1e-6 ? [a[0] / n, a[1] / n] : [0, 0]; };

/** Chiffre posé le long de la ligne de cote [Ao, Bo] (comme la cotation automatique). */
function placerChiffre(o) {
  const [Ao, Bo] = o.d, mi = [(Ao[0] + Bo[0]) / 2, (Ao[1] + Bo[1]) / 2], u = unite([Bo[0] - Ao[0], Bo[1] - Ao[1]]);
  if (Math.abs(u[0]) < 0.05) { o.m = [f2(mi[0] + 3), f2(mi[1])]; o.ang = 0; o.an = 'start'; return; }
  let ang = Math.atan2(u[1], u[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang <= -90) ang += 180;
  let n = [-u[1], u[0]]; if (n[1] > 0) n = fois(n, -1);
  o.m = [f2(mi[0] + n[0] * 3), f2(mi[1] + n[1] * 3)]; o.ang = f2(ang); o.an = 'middle';
}

export function ouvrirRetouche(pc, { surFin } = {}) {
  if (!estProf() || !pc?.id) return;
  const B = brutPerspective(pc);
  /* brouillon gardé sur l'appareil tant que le serveur n'a pas accepté l'enregistrement */
  const CLE = 'atelier.cotes-brouillon.' + pc.id;
  const lireBrouillon = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
  const garderBrouillon = (o) => { try { if (o) localStorage.setItem(CLE, JSON.stringify(o)); else localStorage.removeItem(CLE); } catch (e) { /* stockage plein ou bloqué */ } };
  const brouillon = lireBrouillon();
  let objs = Array.isArray(brouillon) ? brouillon : copie(B.objs), sel = null, mode = 'choisir', debut = null, survol = null, drag = null, modifie = Array.isArray(brouillon), confirmeAuto = false;
  const pile = [];
  let erreur = Array.isArray(brouillon) ? '· brouillon repris (pas encore enregistré pour les élèves)' : '';
  const memo = () => { pile.push(copie(objs)); if (pile.length > 60) pile.shift(); modifie = true; };
  // cadre fixe : la pièce, ses cotes et une marge pour en ajouter
  const pts = [...B.corpsBornes, ...objs.flatMap(bornesObjet), ...B.auto.flatMap(bornesObjet)];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), M = 36;
  const vb = [Math.min(...xs) - M, Math.min(...ys) - M, Math.max(...xs) - Math.min(...xs) + 2 * M, Math.max(...ys) - Math.min(...ys) + 2 * M];
  const centre = [(Math.min(...B.corpsBornes.map((p) => p[0])) + Math.max(...B.corpsBornes.map((p) => p[0]))) / 2, (Math.min(...B.corpsBornes.map((p) => p[1])) + Math.max(...B.corpsBornes.map((p) => p[1]))) / 2];
  const accroches = B.sommets.map((s) => ({ p: [s[0], s[1]], a: Array.isArray(s[2]) ? s[2] : null, d: s[3] }));

  const fond = document.createElement('div');
  fond.className = 'rt-fond';
  fond.innerHTML = `<div class="rt-boite panel" role="dialog" aria-label="Retoucher la cotation">
    <div class="rt-tete"><h2>Cotation : ${esc(pc.nom)}</h2><span class="muted rt-etat"></span></div>
    <div class="rt-barre">
      <button class="btn" type="button" data-rt="choisir">✥ Déplacer</button>
      <button class="btn" type="button" data-rt="cote">+ Cote</button>
      <button class="btn" type="button" data-rt="renvoi">+ Renvoi Ø</button>
      <button class="btn" type="button" data-rt="texte">+ Texte</button>
      <span class="rt-sep"></span>
      <button class="btn" type="button" data-rt="annuler" title="Ctrl+Z">↶ Annuler</button>
      <button class="btn" type="button" data-rt="auto">Revenir à l'automatique</button>
      <span class="rt-sep"></span>
      <button class="btn primary" type="button" data-rt="enregistrer">Enregistrer pour tous</button>
      <button class="btn" type="button" data-rt="fermer">Fermer</button>
    </div>
    <div class="rt-prop"></div>
    <p class="rt-aide muted small"></p>
    <div class="rt-zone"><svg class="rt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f2).join(' ')}" preserveAspectRatio="xMidYMid meet"></svg></div>
  </div>`;
  document.body.appendChild(fond);
  const svg = fond.querySelector('.rt-svg'), prop = fond.querySelector('.rt-prop'), aide = fond.querySelector('.rt-aide');

  const AIDES = {
    choisir: 'Clique sur une cote pour la choisir. Glisse la ligne : elle s’éloigne ou se rapproche de la pièce. Glisse le chiffre : il bouge seul. Touche Suppr : effacer.',
    cote: () => (debut ? 'Clique sur le second point de la cote (il s’accroche au sommet le plus proche).' : 'Clique sur le premier point de la cote : un sommet ou le centre d’un trou.'),
    renvoi: 'Clique sur un trou (ou un point) : un renvoi Ø est ajouté, glisse ensuite son coude.',
    texte: 'Clique là où le texte doit aller, puis écris-le dans la case.',
  };
  const versSvg = (ev) => { const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; const q = p.matrixTransform(m); return [q.x, q.y]; };
  const echelle = () => vb[2] / Math.max(1, svg.getBoundingClientRect().width);
  const proche = (pt) => { let best = null, dmin = 12 * echelle(); for (const a of accroches) { const d = norme([a.p[0] - pt[0], a.p[1] - pt[1]]); if (d < dmin) { dmin = d; best = a; } } return best; };

  function dessiner() {
    let s = `<g>${B.corps}${B.vf || ''}</g>`;
    s += objs.map((o, i) => {
      const g = svgObjet(o, `data-i="${i}" class="rt-obj${i === sel ? ' rt-sel' : ''}"`);
      const zones = [o.d, o.e1, o.e2, o.t === 'r' ? [o.c, o.q] : null].filter((z) => z && z[0] && z[1]).map(([a, b]) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`).join('');
      return zones ? g.replace(/<\/g>$/, `<path class="rt-hit" d="${zones}" stroke="transparent" stroke-width="8" fill="none" pointer-events="stroke"/></g>`) : g;
    }).join('');
    if (mode === 'cote' || mode === 'renvoi') s += accroches.map((a) => `<circle cx="${f2(a.p[0])}" cy="${f2(a.p[1])}" r="${f2(1.6 * echelle())}" fill="#e11d48" opacity=".35" pointer-events="none"/>`).join('');
    if (survol) s += `<circle cx="${f2(survol.p[0])}" cy="${f2(survol.p[1])}" r="${f2(5 * echelle())}" fill="none" stroke="#e11d48" stroke-width="${f2(1.5 * echelle())}" pointer-events="none"/>`;
    if (debut) s += `<circle cx="${f2(debut.p[0])}" cy="${f2(debut.p[1])}" r="${f2(4 * echelle())}" fill="#e11d48" pointer-events="none"/>`;
    svg.innerHTML = s;
    fond.querySelectorAll('[data-rt]').forEach((b) => b.classList.toggle('on', b.dataset.rt === mode));
    aide.textContent = typeof AIDES[mode] === 'function' ? AIDES[mode]() : AIDES[mode];
    const et = fond.querySelector('.rt-etat'); et.textContent = erreur || (modifie ? '· modifications non enregistrées' : ''); et.style.color = erreur ? 'var(--bad, #c0262d)' : ''; et.style.fontWeight = erreur ? '600' : '';
    proprietes();
  }
  function proprietes() {
    const o = sel != null ? objs[sel] : null;
    if (!o) { prop.innerHTML = ''; return; }
    prop.innerHTML = `<label>${o.t === 'r' ? 'Renvoi' : o.t === 'x' ? 'Texte' : 'Chiffre'} <input type="text" data-p="txt" value="${esc(o.txt ?? '')}" size="10"></label>
      ${o.t === 'q' ? '<button class="btn sm" type="button" data-p="cote">⇅ Changer de côté</button><button class="btn sm" type="button" data-p="chiffre">Replacer le chiffre</button>' : ''}
      ${o.t === 'r' ? '<button class="btn sm" type="button" data-p="palier">⇄ Palier à gauche / à droite</button>' : ''}
      <button class="btn sm" type="button" data-p="suppr">🗑 Supprimer</button>`;
    const inp = prop.querySelector('[data-p=txt]');
    inp.addEventListener('focus', memo, { once: true });
    inp.addEventListener('input', () => { objs[sel].txt = inp.value; modifie = true; const g = svg.querySelector(`[data-i="${sel}"]`); if (g) g.outerHTML = svgObjet(objs[sel], `data-i="${sel}" class="rt-obj rt-sel"`); fond.querySelector('.rt-etat').textContent = '· modifications non enregistrées'; });
  }
  prop.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-p]'); if (!b || sel == null || b.dataset.p === 'txt') return;
    const o = objs[sel]; memo();
    if (b.dataset.p === 'suppr') { objs.splice(sel, 1); sel = null; }
    else if (b.dataset.p === 'palier') o.sg = -(o.sg || -1);
    else if (b.dataset.p === 'chiffre') placerChiffre(o);
    else if (b.dataset.p === 'cote') {   // symétrique par rapport à la droite mesurée
      const A = o.e1[0], Bp = o.e2[0], v1 = [o.e1[1][0] - A[0], o.e1[1][1] - A[1]], v2 = [o.e2[1][0] - Bp[0], o.e2[1][1] - Bp[1]];
      o.e1 = [A, plus(A, fois(v1, -1))]; o.e2 = [Bp, plus(Bp, fois(v2, -1))]; o.d = [o.e1[1], o.e2[1]]; placerChiffre(o);
    }
    dessiner();
  });

  function nouvelleCote(a, b) {
    const A = a.p, Bp = b.p; let dir = null;
    if (a.a && b.a && a.a.length === 3 && b.a.length === 3) {
      const v = [b.a[0] - a.a[0], b.a[1] - a.a[1], b.a[2] - a.a[2]], L = Math.hypot(...v) || 1;
      const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].filter((ax) => Math.abs(ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2]) / L < 0.05);
      const cands = axes.flatMap((ax) => { const u = unite(pr(ax)); return [u, fois(u, -1)]; }).filter((u) => Math.abs(u[0] * (Bp[0] - A[0]) + u[1] * (Bp[1] - A[1])) / (norme([Bp[0] - A[0], Bp[1] - A[1]]) || 1) < 0.95);
      const mi = [(A[0] + Bp[0]) / 2 - centre[0], (A[1] + Bp[1]) / 2 - centre[1]];
      dir = cands.sort((p, q) => (q[0] * mi[0] + q[1] * mi[1]) - (p[0] * mi[0] + p[1] * mi[1]))[0] || null;
    }
    const ab = unite([Bp[0] - A[0], Bp[1] - A[1]]);
    if (!dir) { dir = [-ab[1], ab[0]]; const mi = [(A[0] + Bp[0]) / 2 - centre[0], (A[1] + Bp[1]) / 2 - centre[1]]; if (dir[0] * mi[0] + dir[1] * mi[1] < 0) dir = fois(dir, -1); }
    const val = a.a && b.a ? Math.hypot(...a.a.map((x, k) => b.a[k] - x)) : norme([Bp[0] - A[0], Bp[1] - A[1]]);
    const off = fois(dir, 14), Ao = plus(A, off), Bo = plus(Bp, off);
    const o = { t: 'q', e1: [A, Ao].map((p) => p.map(f2)), e2: [Bp, Bo].map((p) => p.map(f2)), d: [Ao, Bo].map((p) => p.map(f2)), txt: nb(val) };
    placerChiffre(o); return o;
  }

  svg.addEventListener('pointermove', (ev) => {
    const pt = versSvg(ev);
    if (drag) {
      const dl = [pt[0] - drag.pt[0], pt[1] - drag.pt[1]];
      if (!drag.bouge) { if (norme(dl) < 0.8) return; memo(); drag.bouge = true; }
      const o = objs[drag.i], o0 = drag.o0;
      if (o.t === 'q' && drag.part === 'ligne' && o0.d) {
        let u = o0.e1 ? unite([o0.e1[1][0] - o0.e1[0][0], o0.e1[1][1] - o0.e1[0][1]]) : [0, 0];
        if (!norme(u)) { const w = unite([o0.d[1][0] - o0.d[0][0], o0.d[1][1] - o0.d[0][1]]); u = [-w[1], w[0]]; }
        const k = dl[0] * u[0] + dl[1] * u[1], sh = (p) => [f2(p[0] + u[0] * k), f2(p[1] + u[1] * k)];
        o.d = o0.d.map(sh); if (o0.e1) o.e1 = [o0.e1[0], sh(o0.e1[1])]; if (o0.e2) o.e2 = [o0.e2[0], sh(o0.e2[1])]; if (o0.m) o.m = sh(o0.m);
      } else if (o.t === 'r') o.q = [f2(o0.q[0] + dl[0]), f2(o0.q[1] + dl[1])];
      else if (o0.m) o.m = [f2(o0.m[0] + dl[0]), f2(o0.m[1] + dl[1])];
      dessiner(); return;
    }
    if (mode === 'cote' || mode === 'renvoi') { const s = proche(pt); if (s !== survol) { survol = s; dessiner(); } }
  });
  svg.addEventListener('pointerdown', (ev) => {
    const pt = versSvg(ev);
    if (mode === 'choisir') {
      const g = ev.target.closest('[data-i]');
      sel = g ? +g.dataset.i : null;
      if (g) { svg.setPointerCapture(ev.pointerId); drag = { i: sel, pt, o0: copie(objs[sel]), part: ev.target.tagName === 'text' ? 'txt' : 'ligne', bouge: false }; }
      dessiner(); return;
    }
    if (mode === 'cote') {
      const s = proche(pt); if (!s) { toast('Clique sur un sommet de la pièce (point rouge).'); return; }
      if (!debut) { debut = s; dessiner(); return; }
      if (s === debut) return;
      memo(); objs.push(nouvelleCote(debut, s)); sel = objs.length - 1; debut = null; mode = 'choisir'; survol = null; dessiner(); return;
    }
    if (mode === 'renvoi') {
      const s = proche(pt), c = s ? s.p : pt;
      memo(); objs.push({ t: 'r', c: c.map(f2), q: [f2(c[0] - 20), f2(c[1] - 24)], sg: -1, txt: s?.d ? `Ø${nb(s.d)}` : 'Ø' });
      sel = objs.length - 1; mode = 'choisir'; survol = null; dessiner(); return;
    }
    if (mode === 'texte') {
      memo(); objs.push({ t: 'x', m: pt.map(f2), txt: 'Texte', ang: 0, an: 'middle' }); sel = objs.length - 1; mode = 'choisir'; dessiner();
      prop.querySelector('[data-p=txt]')?.select(); return;
    }
  });
  const lacher = () => { drag = null; };
  svg.addEventListener('pointerup', lacher); svg.addEventListener('pointercancel', lacher);

  const fermer = () => { document.removeEventListener('keydown', touches); fond.remove(); surFin?.(); };
  function touches(ev) {
    if (ev.target.closest?.('input')) return;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel != null) { ev.preventDefault(); memo(); objs.splice(sel, 1); sel = null; dessiner(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (pile.length) { objs = pile.pop(); sel = null; dessiner(); } }
    else if (ev.key === 'Escape') { if (mode !== 'choisir' || debut) { mode = 'choisir'; debut = null; survol = null; dessiner(); } }
  }
  document.addEventListener('keydown', touches);
  fond.querySelector('.rt-barre').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-rt]'); if (!b) return;
    const a = b.dataset.rt;
    if (['choisir', 'cote', 'renvoi', 'texte'].includes(a)) { mode = a; debut = null; survol = null; if (a !== 'choisir') sel = null; dessiner(); return; }
    if (a === 'annuler') { if (pile.length) { objs = pile.pop(); sel = null; dessiner(); } return; }
    if (a === 'fermer') { if (modifie && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Fermer sans enregistrer ?'; setTimeout(() => { delete b.dataset.ok; b.textContent = 'Fermer'; }, 4000); return; } fermer(); return; }
    if (a === 'auto') {
      if (!confirmeAuto) { confirmeAuto = true; b.textContent = 'Confirmer : cotation automatique pour tous'; setTimeout(() => { confirmeAuto = false; b.textContent = 'Revenir à l\'automatique'; }, 4000); return; }
      const r = await enregistrerCotes(pc.id, null).catch(() => ({ ok: false, msg: 'Pas de connexion au serveur.' }));
      if (!r.ok) { erreur = /inconnue/i.test(r.msg || '') ? '⚠ Le serveur ne connaît pas encore cette fonction : Olivier doit redéployer le script Google.' : `⚠ ${r.msg || 'Pas enregistré.'}`; dessiner(); return; }
      garderBrouillon(null);
      toast('Cotation automatique rétablie pour tous les élèves.'); fermer(); return;
    }
    if (a === 'enregistrer') {
      b.disabled = true; b.textContent = 'Enregistrement…';
      let r; try { r = await enregistrerCotes(pc.id, objs); } catch (e) { r = { ok: false, msg: 'Pas de connexion au serveur.' }; }
      b.disabled = false; b.textContent = 'Enregistrer pour tous';
      if (!r || !r.ok) {
        garderBrouillon(objs);
        const m = r?.msg || 'Pas enregistré.';
        erreur = /inconnue/i.test(m)
          ? '⚠ Pas enregistré : le serveur ne connaît pas encore cette fonction. Olivier doit redéployer le script Google (Apps Script › Déployer › Gérer les déploiements › Nouvelle version). Ta retouche est gardée sur cet appareil.'
          : `⚠ Pas enregistré : ${m} Ta retouche est gardée sur cet appareil.`;
        dessiner(); toast('Cotation pas enregistrée (voir le message en haut).', 5000); return;
      }
      garderBrouillon(null); erreur = '';
      modifie = false; toast('Cotation enregistrée : les élèves la voient à la prochaine ouverture (au plus tard dans 2 minutes).', 4500); dessiner();
    }
  });
  dessiner();
}
