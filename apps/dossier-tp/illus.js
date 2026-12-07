/* =========================================================
   Dossier TP — illustrations du catalogue
   Un petit dessin vectoriel par type d'article, reconnu à partir de
   la référence et de la description : un article ajouté par le prof
   reçoit aussi son dessin s'il contient les bons mots (« socle »,
   « set de finition », « borne à levier », « tube », « fil »…).
   Teinte : couleur de finition Niko (crème, blanc, gris clair) ou du fil.
   Pour l'appareillage Niko, l'image du catalogue Niko remplace le dessin (voir plus bas).
   ========================================================= */
(function () {
  const L = '#4a514e';                       // trait
  const METAL = '#b9bec0', METAL_D = '#8f9597';
  const MECA = '#eceeed';                    // corps des socles
  const FIN = { 'crème': '#eee3c6', 'blanc': '#fbfaf5', 'gris clair': '#cdd0ce' };
  const FIL = { bleu: '#2f6fd0', brun: '#7a4a22', noir: '#26292b', gris: '#8d9396', rouge: '#d23a32', 'vert-jaune': '#3c9a3c' };
  const PVC = '#a9aeb0', PVC_D = '#878c8e';

  const svg = (inner, titre) => `<svg class="illu" viewBox="0 0 48 48" role="img" aria-label="${titre || ''}" focusable="false">${inner}</svg>`;
  const r = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0}" fill="${f}" stroke="${o.s ?? L}" stroke-width="${o.sw ?? 1}"${o.op ? ` opacity="${o.op}"` : ''}/>`;
  const c = (x, y, rad, f, o = {}) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" stroke="${o.s ?? L}" stroke-width="${o.sw ?? 1}"/>`;
  const p = (d, f, o = {}) => `<path d="${d}" fill="${f}" stroke="${o.s ?? L}" stroke-width="${o.sw ?? 1}" stroke-linecap="round" stroke-linejoin="round"${o.op ? ` opacity="${o.op}"` : ''}/>`;
  const t = (x, y, txt, o = {}) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="IBM Plex Sans, Arial, sans-serif" font-size="${o.fs ?? 6}" font-weight="${o.fw ?? 600}" fill="${o.f ?? L}">${txt}</text>`;
  const vis = (x, y, rad = 1.6) => c(x, y, rad, '#d9dcdd', { sw: .7 }) + `<path d="M${x - rad * .7} ${y}h${rad * 1.4}" stroke="${L}" stroke-width=".7"/>`;

  /* ---------- appareillage ---------- */
  // touche(s) au centre (zone 13..35)
  function touches(kind, col) {
    const ombre = (x, w) => `<path d="M${x + 1} 33.2h${w - 2}" stroke="${L}" stroke-width=".8" opacity=".35"/>`;
    const lentille = (x, y, f) => c(x, y, 1.7, f, { sw: .7 });
    if (kind === 'prise') return c(24, 24, 10.5, col) + c(24, 24, 8.6, col, { sw: .7 }) + c(19.6, 25.5, 1.5, '#3b403e', { sw: 0 }) + c(28.4, 25.5, 1.5, '#3b403e', { sw: 0 }) + r(22.9, 15.6, 2.2, 4.6, '#c8ccce', { rx: 1, sw: .7 });
    if (kind === 'double' || kind === 'dbp' || kind === 'dbpv') {
      let s = r(13, 13, 10.6, 22, col, { rx: 1.5 }) + r(24.4, 13, 10.6, 22, col, { rx: 1.5 }) + ombre(13, 10.6) + ombre(24.4, 10.6);
      if (kind !== 'double') s += lentille(18.3, 18, kind === 'dbpv' ? '#f2b33d' : '#f4f6f6') + lentille(29.7, 18, kind === 'dbpv' ? '#f2b33d' : '#f4f6f6');
      return s;
    }
    let s = r(13, 13, 22, 22, col, { rx: 1.5 }) + ombre(13, 22);
    if (kind === 'bp') s += c(24, 19, 2.4, 'none', { sw: .8 }) + c(24, 19, .8, L, { sw: 0 });
    if (kind === 'bpv') s += lentille(24, 18.5, '#f2b33d');
    return s;
  }
  // plaque centrale (set de finition)
  const centre = col => r(9.5, 9.5, 29, 29, col, { rx: 3.5 });
  // cadre métallique du socle avec griffes
  function cadre() {
    return r(4, 4, 40, 40, METAL, { rx: 2.5 }) +
      p('M4 18h-2.2v12H4M44 18h2.2v12H44', METAL_D, { sw: .8 }) +
      r(6.5, 21.5, 2.2, 5, '#fff', { rx: 1.1, sw: .6 }) + r(39.3, 21.5, 2.2, 5, '#fff', { rx: 1.1, sw: .6 }) +
      r(21.5, 5.6, 5, 2.2, '#fff', { rx: 1.1, sw: .6 }) + r(21.5, 40.2, 5, 2.2, '#fff', { rx: 1.1, sw: .6 });
  }
  function socle(kind) {
    let s = cadre() + r(11, 11, 26, 26, MECA, { rx: 3 });
    if (kind === 'prise') s += c(24, 25, 8.5, '#f6f7f7') + c(20.3, 26.5, 1.3, '#3b403e', { sw: 0 }) + c(27.7, 26.5, 1.3, '#3b403e', { sw: 0 }) + r(23, 17.5, 2, 4, '#c8ccce', { rx: 1, sw: .6 });
    else if (kind === 'led') s = (r(14, 10, 20, 28, MECA, { rx: 3 }) + r(18, 14, 12, 6, '#2c3a33', { rx: 1 }) + c(24, 28, 3.6, '#f2b33d') + c(24, 28, 1.6, '#fff3cf', { sw: 0 }) + p('M18 38v5M30 38v5', 'none', { sw: 1.2 }) + t(24, 18.6, 'LED', { fs: 4, f: '#e8f0ea' }));
    else if (kind === 'double' || kind === 'dbp') s += r(15, 16, 6.5, 16, '#d5d9d9', { rx: 1 }) + r(26.5, 16, 6.5, 16, '#d5d9d9', { rx: 1 }) + p('M18.2 20v8M29.8 20v8', 'none', { sw: 1.4 });
    else if (kind === 'bp') s += c(24, 24, 6, '#d5d9d9') + c(24, 24, 2.6, '#f6f7f7', { sw: .7 });
    else s += r(19.5, 16, 9, 16, '#d5d9d9', { rx: 1 }) + p('M24 19v10', 'none', { sw: 1.6 });
    if (kind !== 'led') s += vis(15, 13.6, 1.3) + vis(20, 13.6, 1.3) + vis(28, 13.6, 1.3) + vis(33, 13.6, 1.3);
    return s;
  }
  const set = (kind, col) => centre(col) + touches(kind, col);
  const complet = (kind, col) => cadre() + set(kind, col);

  function plaque(n, col) {
    const w = n === 1 ? 40 : n === 2 ? 23 : 16.5, h = n === 1 ? 40 : 44;
    const x = 24 - w / 2, y = 24 - h / 2, pas = (h - 4) / n;
    let s = r(x, y, w, h, col, { rx: 3.5 });
    for (let k = 0; k < n; k++) { const a = Math.min(w - 6, pas - 4); s += r(24 - a / 2, y + 2 + k * pas + (pas - a) / 2, a, a, '#ffffff', { rx: 2, sw: .8 }); }
    return s;
  }
  function saillie(dbl, col) {
    const w = dbl ? 19 : 28, h = dbl ? 36 : 28, x = 21 - w / 2 + 2, y = 46 - h - 3;
    const d = 6;  // profondeur en perspective
    let s = p(`M${x} ${y}l${d} ${-d}h${w}v${h}l${-d} ${d}`, shade(col, -.12), { sw: .9 }) +
      p(`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z`, shade(col, .04), { sw: .9 }) +
      r(x, y, w, h, col, { rx: 1.5 });
    s += r(x + 3, y + 3, w - 6, h - 6, 'none', { rx: 1, sw: .6 });
    // opercules sur le dessus
    s += `<ellipse cx="${x + d / 2 + w * .32}" cy="${y - d / 2}" rx="2.6" ry="1.1" fill="${shade(col, -.25)}" stroke="${L}" stroke-width=".6"/><ellipse cx="${x + d / 2 + w * .68}" cy="${y - d / 2}" rx="2.6" ry="1.1" fill="${shade(col, -.25)}" stroke="${L}" stroke-width=".6"/>`;
    return s;
  }
  function embout(col, taille) {
    // vu de côté : l'embout (teinte de la boîte) et le tube gris qui y entre
    return r(25, 18, 19, 12, PVC, { sw: .9 }) + p('M26 21h17', 'none', { s: '#ccd0d2', sw: 1.6 }) +
      p('M8 13h4v-2h13v26H12v-2H8z', col, { sw: .9 }) + p('M12 13v22', 'none', { sw: .7 }) +
      p('M15 15h8M15 33h8', 'none', { s: shade(col, -.3), sw: .8 }) +
      `<ellipse cx="8" cy="24" rx="2.2" ry="11" fill="${shade(col, -.18)}" stroke="${L}" stroke-width=".9"/>` +
      t(24, 45.5, taille || 'M', { fs: 7 });
  }

  /* ---------- planche et canalisations ---------- */
  const rosace = () => r(6, 6, 36, 36, '#d9b27c', { rx: 1.5 }) + p('M9 14c8 2 22-1 30 1M9 30c9-2 21 2 30 0', 'none', { s: '#b98a52', sw: .7 }) + c(24, 24, 6, '#6b4e2f') + c(24, 24, 3.2, '#3c2b1a', { sw: 0 });
  function derivation() {
    let s = r(6, 6, 36, 36, '#9ea3a5', { rx: 3 }) + r(10, 10, 28, 28, '#b5babc', { rx: 2 }) + vis(13.5, 13.5) + vis(34.5, 13.5) + vis(13.5, 34.5) + vis(34.5, 34.5);
    for (const y of [15, 24, 33]) s += c(4.5, y, 2.3, '#8a8f91', { sw: .6 }) + c(43.5, y, 2.3, '#8a8f91', { sw: .6 });
    return s;
  }
  const tube = () => p('M7 37 L35 9', 'none', { s: L, sw: 11.5 }) + p('M7 37 L35 9', 'none', { s: PVC, sw: 9.8 }) + p('M8.5 33.5 L32 10', 'none', { s: '#ccd0d2', sw: 2.4 }) +
    `<ellipse cx="38" cy="6" rx="3.4" ry="7" transform="rotate(45 38 6) translate(-3 3)" fill="${PVC_D}" stroke="${L}" stroke-width=".9"/>` +
    `<ellipse cx="37.5" cy="7.5" rx="1.9" ry="4.2" transform="rotate(45 37.5 7.5) translate(-3 3)" fill="#4c5153"/>`;
  const entree = () => `<ellipse cx="24" cy="34" rx="15" ry="5" fill="${PVC_D}" stroke="${L}" stroke-width=".9"/>` + r(9, 30, 30, 4, PVC_D, { s: 'none' }) +
    `<ellipse cx="24" cy="30" rx="15" ry="5" fill="${PVC}" stroke="${L}" stroke-width=".9"/>` + p('M15 30V14a9 3.6 0 0 1 18 0v16', PVC, { sw: .9 }) +
    `<ellipse cx="24" cy="14" rx="9" ry="3.6" fill="#c2c6c8" stroke="${L}" stroke-width=".9"/><ellipse cx="24" cy="14" rx="6" ry="2.3" fill="#4c5153"/>`;
  const attache = () => p('M4 34h11v-4a9 9 0 0 1 18 0v4h11v5H4z', '#c9cdce', { sw: .9 }) + p('M16.8 33.5v-3.5a7.2 7.2 0 0 1 14.4 0v3.5', 'none', { sw: .7 }) + vis(9.5, 36.5, 1.7) + vis(38.5, 36.5, 1.7);
  const pgl = () => p('M12 40h24v-4h-3v-10a9 9 0 1 0 -18 0v10h-3z', '#d7dadb', { sw: .9 }) + c(24, 25, 6.2, '#ffffff', { sw: .8 }) + p('M16.5 33l2.5 -2M31.5 33l-2.5 -2', 'none', { sw: .8 });
  const visBoite = () => p('M8 18l16-8 16 8v20l-16 8-16-8z', '#e6c983', { sw: .9 }) + p('M8 18l16 8 16-8M24 26v20', 'none', { sw: .9 }) +
    p('M13 30l7 3.5', 'none', { s: '#6e7477', sw: 2.2 }) + p('M13 30l7 3.5', 'none', { s: '#c9cdcf', sw: 1.1 }) + c(12, 29.4, 1.8, '#c9cdcf', { sw: .7 }) + t(32, 37, '50', { fs: 6.5 });

  /* ---------- connexions, éclairage ---------- */
  function wago(n) {
    const w = 6 + 5 * n, x = 24 - w / 2;
    let s = r(x, 14, w, 22, '#e6eef0', { rx: 2.5 }) + r(x + 1.5, 26, w - 3, 8.5, '#f6fafb', { rx: 1.5, sw: .6 });
    for (let k = 0; k < n; k++) {
      const cx = x + 3 + 2.5 + k * 5;
      s += p(`M${cx - 2} 15 l0 -6 a2 2 0 0 1 4 0 l0 6z`, '#f08a1c', { sw: .8 }) + c(cx, 30.3, 1.4, '#a6b0b3', { sw: .6 });
    }
    return s + t(24, 43.5, '221', { fs: 5.5, f: '#7a8285' });
  }
  const douille = () => r(14, 6, 20, 8, '#3a3e40', { rx: 2 }) + c(20, 10, 1, '#d9dcdd', { sw: 0 }) + c(28, 10, 1, '#d9dcdd', { sw: 0 }) +
    p('M13 14h22v22a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z', '#2f3335', { sw: .9 }) + p('M15 20h18M15 25h18M15 30h18', 'none', { s: '#5a5f61', sw: 1 }) +
    `<ellipse cx="24" cy="39" rx="7" ry="2" fill="#b49a5a" stroke="${L}" stroke-width=".7"/>`;
  const ampoule = () => p('M24 4a14 14 0 0 0-8.5 25.1c1.6 1.3 2.5 3 2.5 4.9h12c0-1.9.9-3.6 2.5-4.9A14 14 0 0 0 24 4z', '#fff6d8', { sw: .9 }) +
    p('M19 22l2.5 3h5l2.5-3M24 25v9', 'none', { s: '#e0a43a', sw: .9 }) + r(18, 34, 12, 3, '#f0f1f1', { sw: .8 }) +
    p('M18 37h12l-1 2.2h-10zM19 39.2h10l-1 2.2h-8zM20 41.4h8l-1.4 2.2h-5.2z', '#c4c8ca', { sw: .7 }) + c(24, 44.8, 1.2, '#4a514e', { sw: 0 });

  /* ---------- fils et câbles ---------- */
  function fil(nom) {
    const col = FIL[nom] || '#888';
    let s = '';
    for (const [cy, op] of [[30, 1], [26, 1], [22, 1]]) s += `<ellipse cx="22" cy="${cy}" rx="15" ry="7" fill="none" stroke="${L}" stroke-width="3.6" opacity="${op}"/><ellipse cx="22" cy="${cy}" rx="15" ry="7" fill="none" stroke="${col}" stroke-width="2.4"/>`;
    if (nom === 'vert-jaune') s += `<ellipse cx="22" cy="26" rx="15" ry="7" fill="none" stroke="#f2d22e" stroke-width="2.4" stroke-dasharray="3 3"/><ellipse cx="22" cy="30" rx="15" ry="7" fill="none" stroke="#f2d22e" stroke-width="2.4" stroke-dasharray="3 3"/><ellipse cx="22" cy="22" rx="15" ry="7" fill="none" stroke="#f2d22e" stroke-width="2.4" stroke-dasharray="3 3"/>`;
    s += p('M36 27c4 1 6 4 6 9', 'none', { s: L, sw: 3.6 }) + p('M36 27c4 1 6 4 6 9', 'none', { s: col, sw: 2.4 }) + p('M42 36v4', 'none', { s: '#c47b32', sw: 1.6 });
    return s;
  }
  function cable() {
    let s = `<ellipse cx="20" cy="27" rx="14" ry="7" fill="none" stroke="${L}" stroke-width="5.6"/><ellipse cx="20" cy="27" rx="14" ry="7" fill="none" stroke="#3d4244" stroke-width="4.2"/>`;
    s += `<ellipse cx="20" cy="22" rx="14" ry="7" fill="none" stroke="${L}" stroke-width="5.6"/><ellipse cx="20" cy="22" rx="14" ry="7" fill="none" stroke="#3d4244" stroke-width="4.2"/>`;
    s += p('M33 24c3 1 4 3 4 6', 'none', { s: '#3d4244', sw: 4.4 });
    s += p('M35.5 30l-3 9M37 30v10M38.5 30l3 9', 'none', { s: L, sw: 2.3 }) + p('M35.5 30l-3 9', 'none', { s: FIL.bleu, sw: 1.4 }) + p('M37 30v10', 'none', { s: FIL.brun, sw: 1.4 }) + p('M38.5 30l3 9', 'none', { s: FIL['vert-jaune'], sw: 1.4 }) + p('M38.5 30l3 9', 'none', { s: '#f2d22e', sw: 1.4, op: 1 }).replace('stroke-linecap="round"', 'stroke-dasharray="1.5 1.5"');
    return s;
  }

  /* ---------- modulaires, protection ---------- */
  function module(lbl, o = {}) {
    const w = o.w || 16, x = 24 - w / 2;
    let s = r(x, 4, w, 40, '#eff0ee', { rx: 1.5 }) + r(x + 1.5, 15, w - 3, 18, '#e2e4e2', { rx: 1, sw: .6 }) +
      r(x - 1.5, 21, w + 3, 6, '#d2d5d3', { sw: .6 }) ;
    const n = o.bornes || 2;
    for (let k = 0; k < n; k++) { const bx = x + w * (k + .5) / n; s += vis(bx, 8.5, 1.7) + vis(bx, 39.5, 1.7); }
    if (o.manette) s += r(24 - 3.5, 19, 7, 10, '#2f3335', { rx: 1 }) + r(24 - 2.5, 19.6, 5, 3.6, '#5a5f61', { rx: .6, sw: 0 });
    if (lbl) s += t(24, o.manette ? 15.4 : 19.8, lbl, { fs: o.fs || 5.4 });
    if (o.ecran) s += r(x + 3, 16.5, w - 6, 5, '#b9d4c4', { rx: .6, sw: .6 }) + t(24, 20.7, '12:00', { fs: 3.8, f: '#24402f' });
    if (o.picto) s += o.picto;
    return s;
  }
  const rail = () => p('M3 15h7v18h28V15h7', 'none', { s: L, sw: 4.2 }) + p('M3 15h7v18h28V15h7', 'none', { s: '#c3c7c8', sw: 2.6 }) +
    [15, 21, 27, 33].map(x => r(x, 30.5, 3.6, 2.2, '#6b7174', { rx: 1, sw: 0 })).join('') + t(24, 44, '35 mm', { fs: 5.5, f: '#7a8285' });

  const generique = (ref) => p('M8 17l16-8 16 8v20l-16 8-16-8z', '#ece3cf', { sw: .9 }) + p('M8 17l16 8 16-8M24 25v20M16 13l16 8v6', 'none', { sw: .8 }) + (ref ? t(24, 47.5, String(ref).slice(0, 10).replace(/[<&]/g, ''), { fs: 4.6, f: '#7a8285' }) : '');

  function shade(hex, k) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
    const n = parseInt(m[1], 16); let rr = n >> 16, gg = (n >> 8) & 255, bb = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return '#' + [f(rr), f(gg), f(bb)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  /* ---------- reconnaissance de l'article ---------- */
  const sans = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function variante(d) {
    if (/prise/.test(d)) return 'prise';
    if (/double bouton|deux petits voyants/.test(d)) return /voyant/.test(d) ? 'dbpv' : 'dbp';
    if (/bouton-poussoir|bouton poussoir|poussoir/.test(d)) return /voyant/.test(d) ? 'bpv' : 'bp';
    if (/touche double|double allumage|sch 5|6\+6|va-et-vient double/.test(d)) return 'double';
    return 'simple';
  }
  function finition(it, d) {
    if (it.couleur && FIN[it.couleur]) return FIN[it.couleur];
    for (const k of Object.keys(FIN)) if (d.includes(sans(k))) return FIN[k];
    return FIN['blanc'];
  }
  function type(it) {
    const d = sans(it.des), ref = sans(it.ref), id = sans(it.id);
    const col = finition(it, d);
    if (/element d.eclairage|led ambre/.test(d)) return ['socle', 'led'];
    if (/socle/.test(d)) { const v = variante(d); return ['socle', v === 'bpv' ? 'bp' : v === 'dbpv' ? 'dbp' : v]; }
    if (/set de finition/.test(d)) return ['set', variante(d), col];
    if (/embout de tube/.test(d)) { const m = /\bm\s?(\d{2})\b/.exec(d); return ['embout', col, m ? 'M' + m[1] : '']; }
    if (/boite en saillie/.test(d)) return ['saillie', /double/.test(d), col];
    if (/plaque/.test(d)) return ['plaque', /triple/.test(d) ? 3 : /double/.test(d) ? 2 : 1, col];
    if (/rosace/.test(d)) return ['rosace'];
    if (/boite de derivation|derivation/.test(d)) return ['derivation'];
    if (/entree lisse/.test(d)) return ['entree'];
    if (/attache pgl|\bpgl\b/.test(d)) return ['pgl'];
    if (/attache|collier/.test(d)) return ['attache'];
    if (/\btube\b|gaine/.test(d)) return ['tube'];
    if (/^vis\b|vis a bois|vis a metaux|\bchevilles?\b/.test(d)) return ['vis'];
    if (/borne a levier|wago|^w221/.test(d + ' ' + id) || /^221-/.test(ref)) { const m = /(\d+)\s*conducteurs?/.exec(d) || /221-41(\d)/.exec(ref); return ['wago', Math.max(2, Math.min(5, m ? +m[1] : 3))]; }
    if (/douille/.test(d)) return ['douille'];
    if (/ampoule|lampe led|\bled e27/.test(d)) return ['ampoule'];
    if (/\bcable\b|xvb|exvb|vvb/.test(d)) return ['cable'];
    if (/\bfil\b|h07v/.test(d)) { const k = Object.keys(FIL).find(k => d.includes(sans(k))) || (/vert.?jaune/.test(d) ? 'vert-jaune' : 'gris'); return ['fil', k]; }
    if (/telerupteur/.test(d)) return ['module', 'TL'];
    if (/minuterie/.test(d)) return ['module', 'MIN'];
    if (/crepusculaire/.test(d)) return ['crep'];
    if (/horaire|horloge/.test(d)) return ['horloge'];
    if (/rail din|rail\b/.test(d)) return ['rail'];
    if (/disjoncteur|differentiel/.test(d)) { const m = /(\d+)\s*a\b/.exec(d); return ['disj', m ? m[1] : '', /differentiel/.test(d)]; }
    if (/complet|interrupteur/.test(d)) return ['complet', variante(d), col];
    return ['generique', it.ref];
  }

  function dessin(it) {
    const [k, a, b] = type(it);
    switch (k) {
      case 'socle': return socle(a);
      case 'set': return set(a, b);
      case 'complet': return complet(a, b);
      case 'embout': return embout(a, b);
      case 'saillie': return saillie(a, b);
      case 'plaque': return plaque(a, b);
      case 'rosace': return rosace();
      case 'derivation': return derivation();
      case 'entree': return entree();
      case 'pgl': return pgl();
      case 'attache': return attache();
      case 'tube': return tube();
      case 'vis': return visBoite();
      case 'wago': return wago(a);
      case 'douille': return douille();
      case 'ampoule': return ampoule();
      case 'cable': return cable();
      case 'fil': return fil(a);
      case 'module': return module(a);
      case 'crep': return module('', { picto: p('M27.5 17.5a5.5 5.5 0 1 1-6-1.2 4.4 4.4 0 0 0 6 1.2z', '#f2d23e', { sw: .7 }) + t(24, 31, 'LUX', { fs: 4.4 }) });
      case 'horloge': return module('', { ecran: true, picto: c(24, 28.5, 3, '#fff', { sw: .7 }) + p('M24 26.6v2l1.4 1', 'none', { sw: .7 }) });
      case 'rail': return rail();
      case 'disj': return module(b ? 'ID' : (a ? 'C' + a : ''), { w: 22, manette: true, fs: 5.4 });
      default: return generique(a);
    }
  }

  /* ---------- illustrations du catalogue général Niko 2026 ----------
     Dessins découpés dans le catalogue (img/niko/<réf>.png), fond transparent, faces teintées
     pour le crème (100-) et le gris clair (102-). Les plaques n'ont pas de dessin dans le catalogue :
     elles gardent le dessin ci-dessus, comme tout article sans image. */
  const NIKO_IMG = new Set(['100-60000', '100-60005', '100-60010', '100-61100', '100-61105', '100-61200', '100-61500', '100-61505', '100-61507', '100-61600', '100-61700', '100-62200', '100-62600', '100-65000', '100-66100', '100-66101', '100-66600', '100-66601', '100-77100', '100-77500', '101-60000', '101-60005', '101-60010', '101-61100', '101-61105', '101-61200', '101-61500', '101-61505', '101-61507', '101-61600', '101-61700', '101-62200', '101-62600', '101-65000', '101-66100', '101-66101', '101-66600', '101-66601', '101-77100', '101-77500', '102-60005', '102-61105', '102-61505', '102-61507', '102-66101', '102-66601', '102-77100', '102-77500', '11-865', '11-866', '170-00000', '170-01100', '170-01200', '170-01500', '170-01600', '170-01700', '170-02200', '170-02600', '170-05000', '170-32100', '170-33100', '170-37323', '31-865', '31-866']);
  const enSvg = it => { try { return svg(dessin(it), ''); } catch (e) { return svg(generique(''), ''); } };

  // API : illu(article) → image ; illuType(article) → nom du dessin (tests)
  window.illu = (it) => {
    if (!it) return '';
    const ref = String(it.ref || '').trim();
    if (NIKO_IMG.has(ref)) return `<span class="illu-niko"><img class="illu" src="img/niko/${ref}.png" alt="" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('ko')">${enSvg(it)}</span>`;
    return enSvg(it);
  };
  window.illuSource = (it) => NIKO_IMG.has(String((it && it.ref) || '').trim()) ? 'niko' : 'dessin';
  window.illuType = (it) => type(it).slice(0, 2).join(':');
})();
