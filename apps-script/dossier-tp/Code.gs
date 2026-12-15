/**
 * Dossier TP — Institut Saint-Roch (Marche-en-Famenne)
 * Script du Google Sheet « Dossier TP – données ».
 * Créé par Lesenfants Olivier.
 *
 * Ce script a DEUX déploiements (même code) :
 *   1. « Connexion » : Exécuter en tant que : Moi · Qui a accès : utilisateurs de elmarche.be
 *      → doGet : Google indique qui est connecté, le script remet une clé signée à l'app.
 *   2. « Données »   : Exécuter en tant que : Moi · Qui a accès : Tout le monde
 *      → doPost : l'app (GitHub Pages) lit et enregistre les dossiers avec cette clé.
 *
 * Installation : coller ce code dans Extensions › Apps Script, exécuter « installer » une fois,
 * puis créer les deux déploiements (Déployer › Nouveau déploiement › Application Web).
 * Mise à jour : recoller le code, exécuter « installer » (ajoute les onglets et colonnes manquants), puis Gérer les déploiements › crayon › Nouvelle version,
 * pour CHACUN des deux déploiements (les adresses ne changent pas).
 */

const DOMAINE = 'elmarche.be';
const APP_URL = 'https://isr-maintenance.github.io/plateforme/apps/dossier-tp/';   // l'app est maintenant dans la plateforme
const DUREE_CLE_JOURS = 180;
// Plateforme technique (isr-maintenance) : elle ouvre l'app avec un ticket de connexion qu'on fait vérifier ici
const PLATEFORME_API = 'https://script.google.com/macros/s/AKfycbxPDMqJni1QwgLjrAV3RBmTDXeAX1MWN47cAis_I3V0VckDQEx4eq8oDxK-upmSAWX1Pw/exec';

const ONGLETS = {
  profs: { nom: 'Profs', entetes: ['Adresse', 'Nom', 'Remarque'] },
  classes: { nom: 'Classes', entetes: ['Classe', 'Professeur (adresse)', 'Professeur 2 (facultatif)', 'Remarque'] },
  bloques: { nom: 'Bloqués', entetes: ['Adresse', 'Raison', 'Date'] },
  eleves: { nom: 'Élèves', entetes: ['Adresse', 'Prénom', 'Nom', 'Classe', 'Profil confirmé', 'Planche validée', 'Planche (données)', 'Validée par', 'Validée le', 'Première connexion', 'Dernière connexion', 'Professeur'] },
  dossiers: { nom: 'Dossiers', entetes: ['Adresse', 'Exercice', 'Données', 'Mis à jour', 'Remis', 'Remis le', 'Photo (id Drive)', 'Photo (lien)', 'Correction', 'Correction publiée', 'Remises', 'Historique', 'Schémas à la main', 'Essai (prof)'] },
  exercices: { nom: 'Exercices', entetes: ['id', 'N°', 'Titre', 'Définition (JSON)', 'Auteur', 'Modifié le', 'Visible'] },
  periodes: { nom: 'Périodes', entetes: ['Professeur (adresse)', 'Période', 'Clôturée le'] },
  catalogue: { nom: 'Catalogue', entetes: ['id', 'Catégorie', 'Description', 'Référence', 'Marque', 'Unité', 'Prix HTVA', 'Couleur', 'Visible', 'À vérifier'] },
};

/* =========================================================
   Installation (à exécuter une fois depuis l'éditeur)
   ========================================================= */
function installer() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  // ancienne version de l'onglet Classes (Remarque en colonne C) : on déplace les remarques en D
  const clsAncien = ss.getSheetByName('Classes');
  if (clsAncien && String(clsAncien.getRange(1, 3).getValue()) === 'Remarque') {
    const n = clsAncien.getLastRow();
    if (n >= 2) { const r = clsAncien.getRange(2, 3, n - 1, 1); clsAncien.getRange(2, 4, n - 1, 1).setValues(r.getValues()); r.clearContent().clearDataValidations(); }
  }
  for (const k in ONGLETS) {
    const o = ONGLETS[k];
    let sh = ss.getSheetByName(o.nom);
    if (!sh) sh = ss.insertSheet(o.nom);
    // (ré)écrit la ligne d'en-têtes : sans risque pour les données, utile après une mise à jour
    sh.getRange(1, 1, 1, o.entetes.length).setValues([o.entetes]).setFontWeight('bold').setBackground('#e9edf1');
    sh.setFrozenRows(1);
  }
  const profs = ss.getSheetByName(ONGLETS.profs.nom);
  const moi = Session.getEffectiveUser().getEmail().toLowerCase();
  if (profs.getLastRow() < 2) profs.appendRow([moi, 'Lesenfants Olivier', 'Propriétaire']);
  // collègues (adresses construites sur le modèle prénom.nom@elmarche.be : à vérifier)
  const dejaProfs = lignes_('profs').map(r => String(r[0]).trim().toLowerCase());
  PROFS_INITIAUX.forEach(([a, n]) => { if (!dejaProfs.includes(a)) profs.appendRow([a, n, 'Adresse à vérifier']); });
  const cls = ss.getSheetByName(ONGLETS.classes.nom);
  if (cls.getLastRow() < 2) {
    const rows = CLASSES_INITIALES.map(([c, p]) => [c, p || moi, '', '']);
    cls.getRange(2, 1, rows.length, 4).setValues(rows);
  }
  // liste déroulante : le professeur d'une classe est choisi parmi les adresses de l'onglet Profs
  cls.getRange('B2:C200').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(profs.getRange('A2:A200'), true).setAllowInvalid(false).build());
  cls.setColumnWidth(1, 160); cls.setColumnWidth(2, 280); cls.setColumnWidth(3, 280);
  const cat = ss.getSheetByName(ONGLETS.catalogue.nom);
  if (cat.getLastRow() < 2) {
    const rows = CATALOGUE_INITIAL;
    cat.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    cat.getRange(2, 7, rows.length, 1).setNumberFormat('0.00');
    cat.getRange(2, 9, rows.length, 2).insertCheckboxes();
    cat.setColumnWidth(3, 420);
  } else {
    // mise à jour : ajoute les nouveaux articles (sans toucher à vos prix ni à vos modifications)
    const deja = new Set(lignes_('catalogue').map(r => String(r[0])));
    const nouveaux = CATALOGUE_INITIAL.filter(r => !deja.has(String(r[0])));
    if (nouveaux.length) {
      const d = cat.getLastRow() + 1;
      cat.getRange(d, 1, nouveaux.length, nouveaux[0].length).setValues(nouveaux);
      cat.getRange(d, 7, nouveaux.length, 1).setNumberFormat('0.00');
      cat.getRange(d, 9, nouveaux.length, 2).insertCheckboxes();
      cat.getRange(d, 9, nouveaux.length, 2).setValues(nouveaux.map(r => [r[8], r[9]]));
    }
  }
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  if (!props.getProperty('ANNEE')) props.setProperty('ANNEE', anneeScolaire_(new Date()));
  if (!props.getProperty('DOSSIER_PHOTOS')) props.setProperty('DOSSIER_PHOTOS', DriveApp.createFolder('Dossier TP – photos des élèves').getId());
  const premier = ss.getSheets()[0];
  if (/^(Feuille 1|Sheet1)$/.test(premier.getName()) && premier.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(premier);
  oublier_('profs', 'classes', 'bloques', 'catalogue', 'exercices', 'periodes');
  Logger.log('Installation terminée.');
}

/* =========================================================
   1. Connexion (déploiement réservé à elmarche.be)
   ========================================================= */
function doGet() {
  const email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  let corps;
  try {
    if (!email) throw new Error("Google n'a pas transmis votre adresse. Ouvrez ce lien en étant connecté avec votre compte de l'école.");
    const u = utilisateur_(email);
    const cle = signer_({ e: u.email, r: u.role, x: Date.now() + DUREE_CLE_JOURS * 864e5 });
    const n = nomDepuisEmail_(email);
    corps = `<h1>Bonjour ${html_(n.prenom)} !</h1>
      <p>Vous êtes connecté avec <b>${html_(email)}</b>${u.role === 'prof' ? ' (professeur)' : ''}.</p>
      <a class="btn" href="${APP_URL}#cle=${cle}" target="_top">Ouvrir Dossier TP</a>
      <p class="petit">Après ce clic, l'app garde votre connexion pendant ${DUREE_CLE_JOURS} jours, même sans internet.</p>`;
  } catch (e) {
    corps = `<h1>Connexion impossible</h1><p>${html_(e.message)}</p>${email ? `<p class="petit">Adresse transmise par Google : <b>${html_(email)}</b></p>` : ''}`;
  }
  return HtmlService.createHtmlOutput(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body{font:16px/1.5 system-ui,sans-serif;background:#eceff2;color:#1b2129;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
    main{background:#fff;border:1px solid #d3d9e0;border-radius:14px;padding:28px;max-width:440px}
    h1{margin:0 0 8px;font-size:1.6rem}.btn{display:inline-block;margin:14px 0;background:#8c1d2e;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600}
    .petit{font-size:.85rem;color:#5a6573}</style><main>${corps}</main>`).setTitle('Dossier TP – connexion');
}

/* =========================================================
   2. Données (déploiement « Tout le monde »), appelé par l'app
   ========================================================= */
function doPost(e) {
  let rep;
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.a === 'sso') { rep = { ok: true, data: sso_(String(q.ticket || '')) }; return ContentService.createTextOutput(JSON.stringify(rep)).setMimeType(ContentService.MimeType.JSON); }
    const T0 = Date.now(), dt = {};
    const email = verifier_(q.cle); dt.cle = Date.now() - T0;
    const u = utilisateur_(email); dt.compte = Date.now() - T0;
    const fn = ACTIONS[q.a];
    if (!fn) throw new Error('Action inconnue.');
    if (q.an && ECRITURES.includes(q.a) && q.an !== annee_()) { const err = new Error('Une nouvelle année scolaire a commencé : les données de l\'an dernier sont archivées.'); err.annee = annee_(); throw err; }
    rep = { ok: true, data: fn(u, q) };
    if (q.dbg) { dt.fin = Date.now() - T0; rep.dt = dt; }   // temps passés dans le serveur (mesure)
  } catch (err) {
    rep = { ok: false, erreur: err.message, auth: !!err.auth, annee: err.annee || '' };
  }
  return ContentService.createTextOutput(JSON.stringify(rep)).setMimeType(ContentService.MimeType.JSON);
}

const ACTIONS = {
  moi: (u) => moi_(u),
  profil: (u, q) => sauverProfil_(u, q.profil || {}),
  lireDossier: (u, q) => lireDossier_(u, String(q.ex)),
  sauverDossier: (u, q) => sauverDossier_(u, String(q.ex), String(q.data || '')),
  remettre: (u, q) => remettre_(u, String(q.ex), String(q.data || ''), q.photo || ''),
  profEleves: (u) => (prof_(u), profEleves_()),
  profDossier: (u, q) => (prof_(u), profDossier_(String(q.email).toLowerCase(), String(q.ex))),
  profPhoto: (u, q) => (prof_(u), profPhoto_(String(q.id))),
  profValiderPlanche: (u, q) => (prof_(u), profValiderPlanche_(u, String(q.email).toLowerCase(), q.lignes || [])),
  profRendre: (u, q) => (prof_(u), profRendre_(String(q.email).toLowerCase(), String(q.ex), String(q.message || '').trim().slice(0, 3000), u.email)),
  profCorriger: (u, q) => (prof_(u), profCorriger_(String(q.email).toLowerCase(), String(q.ex), q.correction, !!q.publier)),
  reprendre: (u, q) => reprendre_(u, String(q.ex)),
  catMaj: (u, q) => (prof_(u), catMaj_(q.item || {})),
  catSuppr: (u, q) => (prof_(u), catSuppr_(String(q.id))),
  joindre: (u, q) => joindre_(u, String(q.ex), String(q.partie), String(q.fichier || ''), String(q.nom || '')),
  retirer: (u, q) => retirer_(u, String(q.ex), String(q.partie)),
  photo: (u, q) => changerPhoto_(u, String(q.ex), String(q.photo || '')),
  profPhotoSuppr: (u, q) => (prof_(u), profPhotoSuppr_(String(q.email).toLowerCase(), String(q.ex))),
  monFichier: (u, q) => monFichier_(u, String(q.id)),
  profEssai: (u, q) => (prof_(u), profEssai_(u, String(q.email).toLowerCase(), String(q.ex), q.essai || {})),
  exSauver: (u, q) => (prof_(u), exSauver_(u, q.exercice || {})),
  exVisible: (u, q) => (prof_(u), exVisible_(String(q.id), !!q.visible)),
  profAffecter: (u, q) => (prof_(u), profAffecter_(String(q.email).toLowerCase(), String(q.classe || ''), String(q.prof || '').toLowerCase())),
  profCloturer: (u, q) => (prof_(u), cloturer_(u.email, String(q.nom || '').trim().slice(0, 40))),
  profAnnulerCloture: (u) => (prof_(u), annulerCloture_(u.email)),
  profNouvelleAnnee: (u, q) => (admin_(u), nouvelleAnnee_(String(q.confirmation || ''))),
};
// actions refusées si l'app de l'élève date d'une année scolaire archivée
const ECRITURES = ['sauverDossier', 'remettre', 'joindre', 'retirer', 'reprendre', 'profil', 'photo'];

/* =========================================================
   Clé signée (HMAC-SHA256)
   ========================================================= */
function secret_() { return PropertiesService.getScriptProperties().getProperty('SECRET'); }
function b64_(s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); }
function signer_(payload) {
  const p = b64_(JSON.stringify(payload));
  return p + '.' + b64_(Utilities.computeHmacSha256Signature(p, secret_()));
}
function erreurAuth_(msg) { const e = new Error(msg); e.auth = true; return e; }
function verifier_(cle) {
  const parts = String(cle || '').split('.');
  if (parts.length !== 2) throw erreurAuth_('Connectez-vous avec votre compte de l’école.');
  if (b64_(Utilities.computeHmacSha256Signature(parts[0], secret_())) !== parts[1]) throw erreurAuth_('Connexion non valide : reconnectez-vous.');
  const pad = parts[0] + '==='.slice((parts[0].length + 3) % 4);
  const p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(pad)).getDataAsString());
  if (!p.e || Date.now() > p.x) throw erreurAuth_('Votre connexion a expiré : reconnectez-vous.');
  return String(p.e).toLowerCase();
}

/* =========================================================
   Connexion depuis la Plateforme technique
   La plateforme remet à l'élève un ticket de 2 minutes ; on le fait vérifier par la plateforme,
   puis on délivre la clé habituelle de Dossier TP (mêmes règles que la connexion Google : Profs, Bloqués…).
   ========================================================= */
function sso_(ticket) {
  if (!ticket) throw erreurAuth_('Ticket de connexion manquant.');
  const r = UrlFetchApp.fetch(PLATEFORME_API, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ a: 'ssoCheck', p: { ticket, app: 'dossier' } }), muteHttpExceptions: true, followRedirects: true });
  let j; try { j = JSON.parse(r.getContentText()); } catch (e) { throw new Error('La plateforme ne répond pas : réessayez.'); }
  if (!j.ok) throw erreurAuth_(j.msg || 'Connexion par la plateforme refusée.');
  const u = utilisateur_(String(j.mail).toLowerCase());
  return { cle: signer_({ e: u.email, r: u.role, x: Date.now() + DUREE_CLE_JOURS * 864e5 }) };
}

/* =========================================================
   Outils
   ========================================================= */
// gardés en mémoire pendant un appel : chaque lecture du Google Sheet coûte du temps
const ONGLET_ = {}, LUES_ = {};
let SS_;
function onglet_(k) {
  if (ONGLET_[k]) return ONGLET_[k];
  const ss = SS_ || (SS_ = SpreadsheetApp.getActiveSpreadsheet());
  let sh = ss.getSheetByName(ONGLETS[k].nom);
  if (!sh) { // onglet ajouté par une mise à jour : créé à la première utilisation (sans relancer « installer »)
    sh = ss.insertSheet(ONGLETS[k].nom);
    sh.getRange(1, 1, 1, ONGLETS[k].entetes.length).setValues([ONGLETS[k].entetes]).setFontWeight('bold').setBackground('#e9edf1');
    sh.setFrozenRows(1);
  }
  return (ONGLET_[k] = sh);
}
function lignes_(k) {
  const sh = onglet_(k), n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, ONGLETS[k].entetes.length).getValues();
}
/* listes de référence (profs, classes, bloqués, catalogue, exercices, périodes) pour LIRE seulement :
   gardées 10 minutes dans le cache du script, pour que l'ouverture de l'app ne lise presque plus le Google Sheet.
   Toute modification par l'app les efface (oublier_). Une modification faite à la main dans le Google Sheet
   apparaît dans l'app au plus tard 10 minutes après. Pour modifier une ligne, toujours relire avec lignes_. */
const LUES_CACHE = 'lignes-v1:', LUES_SEC = 600;
function lignesLues_(k) {
  if (LUES_[k]) return LUES_[k];
  const c = CacheService.getScriptCache();
  try { const t = cacheLire_(c, LUES_CACHE + k); if (t) return (LUES_[k] = JSON.parse(t)); } catch (e) { /* cache illisible : on relit */ }
  const v = lignes_(k);
  try { cacheEcrire_(c, LUES_CACHE + k, JSON.stringify(v), LUES_SEC); } catch (e) { /* trop gros pour le cache : tant pis */ }
  return (LUES_[k] = v);
}
function oublier_(...ks) {
  const c = CacheService.getScriptCache();
  ks.forEach(k => { delete LUES_[k]; try { c.remove(LUES_CACHE + k); } catch (e) { /* rien à effacer */ } });
}
/* seulement certaines colonnes (n° à partir de 0) : les colonnes lourdes (dossier, historique…) ne sont pas lues.
   Chaque ligne garde les numéros de colonnes d'origine : r[4] reste la colonne « Remis ». */
function colonnes_(k, cols) {
  const sh = onglet_(k), n = sh.getLastRow();
  if (n < 2) return [];
  const out = Array.from({ length: n - 1 }, () => []);
  cols = cols.slice().sort((a, b) => a - b);
  for (let j = 0; j < cols.length;) {
    let f = j; while (f + 1 < cols.length && cols[f + 1] === cols[f] + 1) f++;
    const v = sh.getRange(2, cols[j] + 1, n - 1, f - j + 1).getValues();
    for (let r = 0; r < v.length; r++) for (let c = 0; c <= f - j; c++) out[r][cols[j] + c] = v[r][c];
    j = f + 1;
  }
  return out;
}
function cap_(s) { return String(s || '').split('-').map(p => p ? p.charAt(0).toUpperCase() + p.slice(1) : p).join('-'); }
function html_(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function verrou_(fn) { const l = LockService.getScriptLock(); l.waitLock(15000); try { return fn(); } finally { l.releaseLock(); } }
const adr_ = s => String(s || '').trim().toLowerCase();
function json_(s, d) { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function nomDepuisEmail_(email) {
  const parts = email.split('@')[0].split('.');
  if (/^students?\d*$/.test(parts[parts.length - 1])) parts.pop();
  return { prenom: cap_(parts[0]), nom: parts.slice(1).map(cap_).join(' ') };
}
/* =========================================================
   Comptes communs : c'est la Plateforme technique qui tient la liste
   =========================================================
   Profs (le coordinateur est administrateur ici), élèves avec leur classe, profs de chaque classe et adresses
   bloquées viennent de la plateforme (action « annuaire »), gardés 15 minutes en mémoire. Les onglets Profs,
   Classes et Autorisés ne servent plus qu'aux personnes extérieures à l'école, et de plan B si la plateforme
   ne répond pas. Propriété du script PLATEFORME_CLE : la clé donnée par clesApps() dans le script de la plateforme. */
const APP_ID = 'dossier', ANN_CACHE = 'annuaire-v1', ANN_SEC = 900;   // 15 minutes : une classe changée dans la plateforme arrive ici au plus tard 15 minutes après
let ANN_;
function annuaire_() {
  if (ANN_ !== undefined) return ANN_;
  ANN_ = null;
  const cle = PropertiesService.getScriptProperties().getProperty('PLATEFORME_CLE');
  if (!cle) return null;
  const cache = CacheService.getScriptCache();
  let txt = cacheLire_(cache, ANN_CACHE);
  if (!txt) {
    try {
      const r = UrlFetchApp.fetch(PLATEFORME_API, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ a: 'annuaire', p: { app: APP_ID, cle } }), muteHttpExceptions: true, followRedirects: true });
      const j = JSON.parse(r.getContentText());
      if (!j.ok) { console.warn('Plateforme : ' + j.msg); return null; }
      txt = JSON.stringify(j); cacheEcrire_(cache, ANN_CACHE, txt, ANN_SEC);
    } catch (e) { console.warn('Plateforme injoignable : ' + e.message); return null; }
  }
  const j = JSON.parse(txt), noms = new Map(j.classes.map(c => [c.id, c.nom]));
  ANN_ = {
    open: j.open !== false, domaine: j.domaine || DOMAINE,
    bloques: new Set((j.bloques || []).map(adr_)),
    profs: new Map(j.profs.map(p => [adr_(p.mail), p])),
    eleves: new Map(j.eleves.map(e => [adr_(e.mail), e])),
    classes: j.classes.filter(c => !c.ct),          // la classe d'un élève (en 3QEM : son groupe de TP)
    nom: id => noms.get(id) || id || '',
  };
  return ANN_;
}
/* le cache de Google limite une valeur à 100 Ko : on découpe */
function cacheEcrire_(cache, k, txt, sec) {
  const n = Math.ceil(txt.length / 90000), o = { [k]: String(n) };
  for (let i = 0; i < n; i++) o[k + ':' + i] = txt.slice(i * 90000, (i + 1) * 90000);
  cache.putAll(o, sec);
}
function cacheLire_(cache, k) {
  const n = Number(cache.get(k) || 0); if (!n) return '';
  const ks = Array.from({ length: n }, (_, i) => k + ':' + i), o = cache.getAll(ks);
  return ks.every(x => o[x] != null) ? ks.map(x => o[x]).join('') : '';
}
/* à lancer depuis l'éditeur pour vérifier le lien avec la plateforme */
function testerPlateforme() {
  CacheService.getScriptCache().remove(ANN_CACHE);
  const A = annuaire_();
  Logger.log(A ? 'Plateforme OK : ' + A.profs.size + ' profs, ' + A.eleves.size + ' élèves.' : 'Pas de lien avec la plateforme : vérifie la propriété PLATEFORME_CLE.');
}

/* Dossier TP ne concerne que les 3QEM (groupes de TP) et les 3P Élec : classes de la plateforme reprises ici */
const DOSSIER_CLASSES = ['3qem1', '3qem2', '3qem3', '3pelec'];
/* ancien nom de classe de l'onglet Classes ou Élèves → classe de la plateforme (« 3QEM groupe 1 » → 3qem1) */
function idClasse_(nom) {
  const t = String(nom || '').toLowerCase(), m = /3\s*q\s*em.*?([123])\s*$/.exec(t);
  if (m) return '3qem' + m[1];
  if (/3\s*p\s*[ée]lec/.test(t)) return '3pelec';
  return '';
}
/* l'élève vu par la plateforme : sa classe (nom affiché) et le prof de cette classe */
function profilPf_(email) {
  const A = annuaire_(), e = A && A.eleves.get(email);
  if (!e || DOSSIER_CLASSES.indexOf(e.classe) < 0) return null;
  const c = listeClasses_().find(x => x.id === e.classe);
  return { classe: A.nom(e.classe), prof: c ? c.prof : '' };
}

/* le compte d'une adresse est gardé 5 minutes dans le cache : la plupart des appels (enregistrements des élèves)
   n'ont alors plus besoin de relire l'annuaire de la plateforme ni le Google Sheet */
function utilisateur_(email) {
  const c = CacheService.getScriptCache(), k = 'u2:' + email;
  try { const t = c.get(k); if (t) { const o = JSON.parse(t); if (o.bloque) throw erreurAuth_(o.bloque); return o.u; } } catch (e) { if (e.auth) throw e; }
  let u;
  try { u = utilisateurCalc_(email); }
  catch (e) { if (e.auth && /bloqu/.test(e.message)) try { c.put(k, JSON.stringify({ bloque: e.message }), 300); } catch (x) { /* rien */ } throw e; }
  try { c.put(k, JSON.stringify({ u }), 300); } catch (e) { /* rien */ }
  return u;
}
function utilisateurCalc_(email) {
  const A = annuaire_();
  if (A) {
    if (A.bloques.has(email)) throw erreurAuth_('Votre accès a été bloqué dans la plateforme. Parlez-en à votre professeur.');
    if (A.profs.has(email)) return { email, role: 'prof', plateforme: true };
  }
  if (email.split('@')[1] !== DOMAINE) throw erreurAuth_("Cette app est réservée aux comptes de l'école (…@" + DOMAINE + ').');
  if (lignesLues_('profs').some(r => String(r[0]).trim().toLowerCase() === email)) return { email, role: 'prof' };
  if (lignesLues_('bloques').some(r => String(r[0]).trim().toLowerCase() === email)) throw erreurAuth_('Votre accès à cette app a été bloqué. Parlez-en à votre professeur.');
  // Toute autre adresse de l'école est un élève (avec ou sans « .student »).
  // Un collègue absent de l'onglet Profs arrive donc en vue élève : il suffit de l'y ajouter.
  return { email, role: 'eleve' };
}
function prof_(u) { if (u.role !== 'prof') throw new Error('Réservé aux professeurs.'); }
function estAdmin_(email) { const A = annuaire_(), p = A && A.profs.get(email); if (p && p.coord) return true; return lignesLues_('profs').some(r => String(r[0]).trim().toLowerCase() === email && /propri|admin/i.test(String(r[2]))); }
function admin_(u) { prof_(u); if (!estAdmin_(u.email)) throw new Error('Réservé au propriétaire de l\'app (onglet Profs, remarque « Propriétaire »).'); }
function anneeScolaire_(d) { const y = d.getFullYear(); return d.getMonth() >= 7 ? y + '-' + (y + 1) : (y - 1) + '-' + y; }
function annee_() { return PropertiesService.getScriptProperties().getProperty('ANNEE') || anneeScolaire_(new Date()); }
function listeProfs_() {
  const A = annuaire_(), pf = A ? [...A.profs.values()].map(p => ({ email: adr_(p.mail), nom: p.nom })) : [], vus = new Set(pf.map(p => p.email));
  return pf.concat(listeProfsLocaux_().filter(p => !vus.has(p.email)));
}
function listeProfsLocaux_() { return lignesLues_('profs').filter(r => String(r[0]).trim()).map(r => ({ email: String(r[0]).trim().toLowerCase(), nom: String(r[1] || '').trim() || nomDepuisEmail_(String(r[0]).trim().toLowerCase()).nom })); }
let CLASSES_;
function listeClasses_() {
  return CLASSES_ || (CLASSES_ = listeClassesCalc_());
}
function listeClassesCalc_() {
  const A = annuaire_(), loc = listeClassesLocales_();
  if (!A) return loc;
  // classes de la plateforme : le prof vient de la plateforme (profs de la classe), sinon de l'ancienne ligne de l'onglet Classes
  const pf = DOSSIER_CLASSES.map(id => {
    const ps = [...A.profs.values()].filter(p => (p.classes || []).indexOf(id) >= 0).map(p => adr_(p.mail)), old = loc.find(c => idClasse_(c.classe) === id) || {};
    return { id, classe: A.nom(id), prof: ps[0] || old.prof || '', prof2: ps[1] || old.prof2 || '', plateforme: true };
  });
  return pf.concat(loc.filter(c => !idClasse_(c.classe)));
}
function listeClassesLocales_() { return lignesLues_('classes').filter(r => String(r[0]).trim()).map(r => ({ classe: String(r[0]).trim(), prof: String(r[1] || '').trim().toLowerCase(), prof2: String(r[2] || '').trim().toLowerCase() })); }

/* =========================================================
   Élève
   ========================================================= */
function moi_(u) {
  const res = { email: u.email, role: u.role, catalogue: lireCatalogue_(u.role), annee: annee_(), classes: listeClasses_(), profs: listeProfs_(), exercices: listeExercices_(u.role) };
  if (u.role === 'prof') { const n = nomDepuisEmail_(u.email); res.profil = { prenom: n.prenom, nom: n.nom, classe: '', confirme: true }; res.admin = estAdmin_(u.email); res.periodes = periodes_(u.email); return res; }
  // (les élèves reçoivent aussi l'état de correction de chaque TP)
  return verrou_(() => {
    const sh = onglet_('eleves'), rows = lignes_('eleves'), now = new Date();
    let i = rows.findIndex(r => String(r[0]).toLowerCase() === u.email);
    if (i < 0) {
      const n = nomDepuisEmail_(u.email), row = [u.email, n.prenom, n.nom, '', false, false, '', '', '', now, now, ''];
      sh.appendRow(row); rows.push(row); i = rows.length - 1;
    } else sh.getRange(i + 2, 11).setValue(now);
    const r = rows[i];
    res.profil = { prenom: r[1], nom: r[2], classe: r[3], prof: String(r[11] || '').toLowerCase(), confirme: r[4] === true };
    const pf = profilPf_(u.email);
    if (pf) { res.profil.classe = pf.classe; res.profil.prof = res.profil.prof && res.profil.prof === pf.prof ? res.profil.prof : (pf.prof || res.profil.prof); res.profil.confirme = true; res.profil.plateforme = true; }
    res.planche = { validee: r[5] === true, lignes: json_(r[6], []) };
    res.resume = {};
    const shD = onglet_('dossiers');
    colonnes_('dossiers', [0, 1, 3, 4, 9, 10]).forEach((d, k) => {
      if (String(d[0]).toLowerCase() !== u.email) return;
      const e = { maj: d[3] ? new Date(d[3]).getTime() : 0, remis: d[4] === true, corrige: d[9] === true, remises: Number(d[10]) || 0 };
      // dossier rendu par le professeur (et pas encore remis) : l'accueil de l'élève l'affiche avec le message
      const h = d[4] === true || !e.remises ? null : (json_(shD.getRange(k + 2, 12).getValue(), []) || []).slice(-1)[0];
      if (h && h.rendu) e.rendu = { le: h.le || 0, message: h.message || '' };
      res.resume[d[1]] = e;
    });
    return res;
  });
}
function sauverProfil_(u, p) {
  if (u.role !== 'eleve') return true;
  return verrou_(() => {
    const rows = lignes_('eleves'), i = rows.findIndex(r => String(r[0]).toLowerCase() === u.email);
    if (i < 0) throw new Error('Profil introuvable.');
    let classe = String(p.classe || '').trim().slice(0, 30), prof = String(p.prof || '').trim().toLowerCase();
    const pf = profilPf_(u.email); if (pf) { classe = pf.classe; prof = prof || pf.prof; }   // la classe vient de la plateforme
    const classes = listeClasses_();
    if (classes.length && !classes.some(c => c.classe === classe)) throw new Error('Choisissez votre classe dans la liste.');
    if (prof && !listeProfs_().some(x => x.email === prof)) throw new Error('Choisissez votre professeur dans la liste.');
    onglet_('eleves').getRange(i + 2, 2, 1, 4).setValues([[String(p.prenom || '').slice(0, 60), String(p.nom || '').slice(0, 60), classe, true]]);
    onglet_('eleves').getRange(i + 2, 12).setValue(prof);
    return true;
  });
}
function ligneDossier_(email, ex) {
  const cles = colonnes_('dossiers', [0, 1]), rows = [];
  const i = cles.findIndex(r => String(r[0]).toLowerCase() === email && String(r[1]) === ex);
  if (i >= 0) rows[i] = onglet_('dossiers').getRange(i + 2, 1, 1, ONGLETS.dossiers.entetes.length).getValues()[0];
  return { rows, i };
}
function lireDossier_(u, ex) {
  const { rows, i } = ligneDossier_(u.email, ex);
  if (i < 0) return null;
  const r = rows[i], d = json_(r[2], {}) || {};
  d.remis = r[4] === true; d.photoId = r[6] || ''; d.remises = Number(r[10]) || 0;
  d.correction = r[9] === true ? json_(r[8], null) : null;
  d.historique = json_(r[11], []);
  d.mains = json_(r[12], {});
  d.essaiProf = json_(r[13], null);
  return d;
}
const CHAMPS_SERVEUR = ['remis', 'photoId', 'remises', 'correction', 'historique', 'mains', 'essaiProf'];
function nettoyer_(json) { const d = json_(json, {}) || {}; CHAMPS_SERVEUR.forEach(k => delete d[k]); return JSON.stringify(d); }
function sauverDossier_(u, ex, json) {
  if (u.role !== 'eleve') return true;
  json = nettoyer_(json);
  if (json.length > 49000) throw new Error('Dossier trop volumineux pour être enregistré.');
  return verrou_(() => {
    const sh = onglet_('dossiers'), { rows, i } = ligneDossier_(u.email, ex);
    if (i >= 0 && rows[i][4] === true) throw new Error('Ce dossier a déjà été remis : il ne peut plus être modifié.');
    if (i < 0) sh.appendRow([u.email, ex, json, new Date(), false, '', '', '', '', false, 0, '', '']);
    else sh.getRange(i + 2, 3, 1, 2).setValues([[json, new Date()]]);
    return true;
  });
}
function remettre_(u, ex, json, photo) {
  if (u.role !== 'eleve') throw new Error('Seuls les élèves remettent un dossier.');
  json = nettoyer_(json);
  const avant = ligneDossier_(u.email, ex);
  // pas de limite au nombre de remises : après la seconde, c'est le professeur qui rend le dossier (profRendre)
  let photoId = '', lien = '';
  if (photo) {
    const m = String(photo).match(/^data:(image\/\w+);base64,(.+)$/);
    if (!m) throw new Error('Photo illisible.');
    const n = nomDepuisEmail_(u.email);
    const nomFichier = `${n.nom} ${n.prenom} – TP ${ex} – ${Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd HH.mm')}.jpg`;
    const f = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('DOSSIER_PHOTOS')).createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nomFichier));
    photoId = f.getId(); lien = f.getUrl();
  }
  return verrou_(() => {
    const sh = onglet_('dossiers'), { rows, i } = ligneDossier_(u.email, ex), now = new Date();
    if (i < 0) { sh.appendRow([u.email, ex, json, now, true, now, photoId, lien, '', false, 1, '', '']); return { remis: true, photoId, remises: 1 }; }
    if (rows[i][4] === true) throw new Error('Ce dossier a déjà été remis.');
    const n = (Number(rows[i][10]) || 0) + 1;
    if (photoId && rows[i][6] && String(rows[i][6]) !== photoId) jeterFichier_(String(rows[i][6])); // l'ancienne photo est remplacée
    sh.getRange(i + 2, 3, 1, 6).setValues([[json, now, true, now, photoId || rows[i][6], lien || rows[i][7]]]);
    sh.getRange(i + 2, 11).setValue(n);
    return { remis: true, photoId, remises: n };
  });
}

/* ---------- photo du montage : remplacer ou supprimer (même après la remise, tant que la correction n'est pas publiée) ---------- */
function creerPhoto_(email, ex, photo) {
  const m = String(photo).match(/^data:(image\/\w+);base64,(.+)$/);
  if (!m) throw new Error('Photo illisible.');
  if (m[2].length > 14e6) throw new Error('Photo trop lourde.');
  const n = nomDepuisEmail_(email);
  const nomFichier = `${n.nom} ${n.prenom} – TP ${ex} – ${Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd HH.mm')}.jpg`;
  return dossierPhotos_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nomFichier));
}
function jeterFichier_(id) { if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { /* déjà supprimé */ } } }
function changerPhoto_(u, ex, photo) {
  if (u.role !== 'eleve') throw new Error('Seuls les élèves changent la photo de leur montage.');
  const avant = ligneDossier_(u.email, ex);
  if (avant.i >= 0 && avant.rows[avant.i][9] === true) throw new Error('Le dossier est déjà corrigé : demandez à votre professeur pour changer la photo.');
  const f = photo ? creerPhoto_(u.email, ex, photo) : null;
  return verrou_(() => {
    const sh = onglet_('dossiers'), { rows, i } = ligneDossier_(u.email, ex);
    if (i >= 0 && rows[i][9] === true) { if (f) f.setTrashed(true); throw new Error('Le dossier est déjà corrigé : demandez à votre professeur pour changer la photo.'); }
    if (i < 0) { sh.appendRow([u.email, ex, '{}', new Date(), false, '', f ? f.getId() : '', f ? f.getUrl() : '', '', false, 0, '', '']); return { photoId: f ? f.getId() : '' }; }
    jeterFichier_(String(rows[i][6] || ''));
    sh.getRange(i + 2, 7, 1, 2).setValues([[f ? f.getId() : '', f ? f.getUrl() : '']]);
    return { photoId: f ? f.getId() : '' };
  });
}
function profPhotoSuppr_(email, ex) {
  return verrou_(() => {
    const { rows, i } = ligneDossier_(email, ex);
    if (i < 0) throw new Error('Dossier introuvable.');
    jeterFichier_(String(rows[i][6] || ''));
    onglet_('dossiers').getRange(i + 2, 7, 1, 2).setValues([['', '']]);
    return true;
  });
}

/* ---------- schémas faits à la main (facultatifs) ---------- */
const PARTIES_MAIN = { principe: 'principe', unifilaire: 'unifilaire', cablage: 'câblage', position: 'position' };
function dossierPhotos_() { return DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('DOSSIER_PHOTOS')); }
function joindre_(u, ex, partie, fichier, nomOrig) {
  if (u.role !== 'eleve') throw new Error('Seuls les élèves joignent un schéma.');
  if (!PARTIES_MAIN[partie]) throw new Error('Partie inconnue.');
  const m = fichier.match(/^data:(image\/[\w.+-]+|application\/pdf);base64,(.+)$/);
  if (!m) throw new Error('Envoyez une photo (JPG, PNG) ou un PDF.');
  if (m[2].length > 14e6) throw new Error('Fichier trop lourd (10 Mo au maximum).');
  const avant = ligneDossier_(u.email, ex);
  if (avant.i >= 0 && avant.rows[avant.i][4] === true) throw new Error('Ce dossier est remis : il ne peut plus être modifié.');
  const n = nomDepuisEmail_(u.email), ext = m[1] === 'application/pdf' ? 'pdf' : (m[1].split('/')[1] || 'jpg').replace('jpeg', 'jpg');
  const nomFichier = `${n.nom} ${n.prenom} – TP ${ex} – schéma de ${PARTIES_MAIN[partie]} (à la main) – ${Utilities.formatDate(new Date(), 'Europe/Brussels', 'yyyy-MM-dd HH.mm')}.${ext}`;
  const f = dossierPhotos_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], nomFichier));
  return verrou_(() => {
    const sh = onglet_('dossiers'), { rows, i } = ligneDossier_(u.email, ex);
    let mains = {};
    if (i < 0) sh.appendRow([u.email, ex, '{}', new Date(), false, '', '', '', '', false, 0, '', '']);
    else mains = json_(rows[i][12], {}) || {};
    const ancien = mains[partie];
    if (ancien && ancien.id) { try { DriveApp.getFileById(ancien.id).setTrashed(true); } catch (e) { /* déjà supprimé */ } }
    mains[partie] = { id: f.getId(), type: m[1], nom: nomOrig.slice(0, 80) || nomFichier, le: Date.now() };
    const j = i < 0 ? ligneDossier_(u.email, ex).i : i;
    sh.getRange(j + 2, 13).setValue(JSON.stringify(mains));
    return mains;
  });
}
function retirer_(u, ex, partie) {
  if (u.role !== 'eleve') throw new Error('Réservé aux élèves.');
  return verrou_(() => {
    const { rows, i } = ligneDossier_(u.email, ex);
    if (i < 0) return {};
    if (rows[i][4] === true) throw new Error('Ce dossier est remis : il ne peut plus être modifié.');
    const mains = json_(rows[i][12], {}) || {};
    if (mains[partie] && mains[partie].id) { try { DriveApp.getFileById(mains[partie].id).setTrashed(true); } catch (e) { /* déjà supprimé */ } }
    delete mains[partie];
    onglet_('dossiers').getRange(i + 2, 13).setValue(JSON.stringify(mains));
    return mains;
  });
}

function monFichier_(u, id) {
  // l'élève ne peut lire que la photo et les schémas de ses propres dossiers
  const a = id && colonnes_('dossiers', [0, 6, 12]).some(r => String(r[0]).toLowerCase() === u.email &&
    (String(r[6]) === id || Object.values(json_(r[12], {}) || {}).some(m => m && m.id === id)));
  if (!a) throw new Error('Fichier introuvable.');
  return profPhoto_(id);
}

function reprendre_(u, ex) {
  // seconde remise : l'élève rouvre son dossier après avoir lu la correction
  return verrou_(() => {
    const { rows, i } = ligneDossier_(u.email, ex);
    if (i < 0) throw new Error('Dossier introuvable.');
    const r = rows[i];
    if (r[4] !== true || r[9] !== true) throw new Error('Le dossier doit être remis et corrigé avant de pouvoir le reprendre.');
    if ((Number(r[10]) || 0) >= 2) throw new Error('Demandez à votre professeur de vous rendre le dossier pour le remettre encore une fois.');
    const hist = json_(r[11], []);
    hist.push({ correction: json_(r[8], null), le: new Date().getTime(), remise: Number(r[10]) || 0 });
    onglet_('dossiers').getRange(i + 2, 5, 1, 1).setValue(false);
    onglet_('dossiers').getRange(i + 2, 9, 1, 2).setValues([['', false]]);
    onglet_('dossiers').getRange(i + 2, 12).setValue(JSON.stringify(hist));
    return true;
  });
}

/* =========================================================
   Professeur
   ========================================================= */
function profEleves_() {
  const dossiers = colonnes_('dossiers', [0, 1, 3, 4, 5, 6, 8, 9, 10, 13]);
  return colonnes_('eleves', [0, 1, 2, 3, 5, 10, 11]).map(r => {
    const email = String(r[0]).toLowerCase(), ex = {};
    dossiers.forEach(d => {
      if (String(d[0]).toLowerCase() !== email) return;
      const e = { essai: (json_(d[13], {}) || {}).premier || '', remis: d[4] === true, maj: d[3] ? new Date(d[3]).getTime() : 0, remisLe: d[5] ? new Date(d[5]).getTime() : 0, photo: !!d[6], corrige: d[9] === true, brouillon: !!d[8] && d[9] !== true, remises: Number(d[10]) || 0 };
      if (e.corrige) { const c = json_(d[8], null); if (c && c.grille) e.grille = c.grille; } // points de la correction publiée
      ex[d[1]] = e;
    });
    const pf = profilPf_(email);   // classe et prof d'après la plateforme (l'historique de l'élève ne bouge pas)
    return { email, prenom: r[1], nom: r[2], classe: pf ? pf.classe : r[3], prof: pf && pf.prof ? pf.prof : String(r[11] || '').toLowerCase(), plateforme: !!pf, planche: r[5] === true, derniere: r[10] ? new Date(r[10]).getTime() : 0, ex };
  }).sort((a, b) => (String(a.classe) + ' ' + a.nom + ' ' + a.prenom).localeCompare(String(b.classe) + ' ' + b.nom + ' ' + b.prenom));
}
function profDossier_(email, ex) {
  const { rows, i } = ligneDossier_(email, ex);
  const el = colonnes_('eleves', [0, 1, 2, 3, 5, 6]).find(r => String(r[0]).toLowerCase() === email);
  return {
    data: i >= 0 ? json_(rows[i][2], null) : null,
    remis: i >= 0 && rows[i][4] === true,
    photoId: i >= 0 ? rows[i][6] : '',
    correction: i >= 0 ? json_(rows[i][8], null) : null,
    publiee: i >= 0 && rows[i][9] === true,
    remises: i >= 0 ? Number(rows[i][10]) || 0 : 0,
    historique: i >= 0 ? json_(rows[i][11], []) : [],
    mains: i >= 0 ? json_(rows[i][12], {}) || {} : {},
    essaiProf: i >= 0 ? json_(rows[i][13], null) : null,
    profil: el ? { prenom: el[1], nom: el[2], classe: el[3] } : null,
    planche: el ? { validee: el[5] === true, lignes: json_(el[6], []) } : { validee: false, lignes: [] },
  };
}
/* ---------- périodes : chaque professeur clôture les siennes ; une période va de la clôture précédente à la sienne ---------- */
function periodes_(email) {
  return lignesLues_('periodes').filter(r => String(r[0]).trim().toLowerCase() === email && r[2])
    .map(r => ({ nom: String(r[1] || ''), fin: new Date(r[2]).getTime() })).sort((a, b) => a.fin - b.fin);
}
function cloturer_(email, nom) {
  return verrou_(() => {
    const n = periodes_(email).length;
    onglet_('periodes').appendRow([email, nom || 'Période ' + (n + 1), new Date()]);
    oublier_('periodes');
    return periodes_(email);
  });
}
function annulerCloture_(email) {
  return verrou_(() => {
    const sh = onglet_('periodes'), rows = lignes_('periodes');
    let k = -1, t = -1;
    rows.forEach((r, i) => { if (String(r[0]).trim().toLowerCase() === email && r[2] && new Date(r[2]).getTime() >= t) { t = new Date(r[2]).getTime(); k = i; } });
    if (k < 0) throw new Error('Aucune période clôturée.');
    sh.deleteRow(k + 2);
    oublier_('periodes');
    return periodes_(email);
  });
}
function profPhoto_(id) {
  const b = DriveApp.getFileById(id).getBlob();
  return 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes());
}
function profAffecter_(email, classe, prof) {
  if (profilPf_(email)) throw new Error('Cet élève est inscrit dans la plateforme : sa classe se change dans la plateforme (Suivi).');
  if (classe && listeClasses_().length && !listeClasses_().some(c => c.classe === classe)) throw new Error('Classe inconnue : ajoutez-la d\'abord dans l\'onglet Classes.');
  if (prof && !listeProfs_().some(x => x.email === prof)) throw new Error('Professeur inconnu : ajoutez-le d\'abord dans l\'onglet Profs.');
  return verrou_(() => {
    const rows = lignes_('eleves'), i = rows.findIndex(r => String(r[0]).toLowerCase() === email);
    if (i < 0) throw new Error('Élève introuvable.');
    onglet_('eleves').getRange(i + 2, 4).setValue(classe);
    onglet_('eleves').getRange(i + 2, 12).setValue(prof);
    return true;
  });
}

/* ---------- essais pratiques (partie professeur) ---------- */
function profEssai_(u, email, ex, essai) {
  const json = JSON.stringify(Object.assign({}, essai, { par: u.email, le: Date.now() }));
  if (json.length > 30000) throw new Error('Données d\'essai trop volumineuses.');
  return verrou_(() => {
    const sh = onglet_('dossiers');
    let { i } = ligneDossier_(email, ex);
    if (i < 0) { sh.appendRow([email, ex, '{}', new Date(), false, '', '', '', '', false, 0, '', '', '']); i = ligneDossier_(email, ex).i; }
    sh.getRange(i + 2, 14).setValue(json);
    return true;
  });
}

/* ---------- exercices créés par les professeurs ---------- */
function listeExercices_(role) {
  return lignesLues_('exercices').filter(r => String(r[0]).trim()).map(r => {
    const def = json_(r[3], null);
    if (!def) return null;
    return Object.assign(def, { id: String(r[0]), num: String(r[1]), titre: String(r[2]), auteur: String(r[4] || ''), visible: r[6] !== false, perso: true });
  }).filter(e => e && (role === 'prof' || e.visible));
}
function exSauver_(u, e) {
  const id = String(e.id || ('x' + Date.now().toString(36))).replace(/[^\w-]/g, '').slice(0, 30);
  if (/^tp\d/.test(id)) throw new Error('Identifiant réservé.');
  const def = { court: String(e.court || '').slice(0, 60), intro: String(e.intro || '').slice(0, 600), devices: e.devices || [], lampes: Number(e.lampes) || 0, cmd: e.cmd || [], touches: e.touches || null, montage: e.montage || '', vv: !!e.vv };
  const json = JSON.stringify(def);
  if (json.length > 5000) throw new Error('Exercice trop volumineux.');
  return verrou_(() => {
    const sh = onglet_('exercices'), rows = lignes_('exercices'), i = rows.findIndex(r => String(r[0]) === id);
    const vals = [id, String(e.num || '').slice(0, 10), String(e.titre || 'Nouvel exercice').slice(0, 80), json, u.email, new Date(), e.visible !== false];
    if (i < 0) { sh.appendRow(vals); sh.getRange(sh.getLastRow(), 7).insertCheckboxes().setValue(e.visible !== false); }
    else sh.getRange(i + 2, 1, 1, 7).setValues([vals]);
    oublier_('exercices');
    return { id };
  });
}
function exVisible_(id, visible) {
  return verrou_(() => {
    const rows = lignes_('exercices'), i = rows.findIndex(r => String(r[0]) === id);
    if (i < 0) throw new Error('Exercice introuvable.');
    onglet_('exercices').getRange(i + 2, 7).setValue(visible);
    oublier_('exercices');
    return true;
  });
}

/* ---------- nouvelle année scolaire ---------- */
function nouvelleAnnee_(confirmation) {
  const annee = annee_();
  if (confirmation.trim() !== annee) throw new Error(`Pour confirmer, tapez exactement : ${annee}`);
  return verrou_(() => {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const props = PropertiesService.getScriptProperties();
    // 1. archive : copie complète du tableur + photos de l'année, rangées dans un dossier Drive
    const dossier = DriveApp.createFolder('Dossier TP – archive ' + annee);
    const copie = ss.copy('Dossier TP – données ' + annee + ' (archive)');
    DriveApp.getFileById(copie.getId()).moveTo(dossier);
    try { const ph = dossierPhotos_(); ph.setName('Photos des élèves ' + annee); ph.moveTo(dossier); } catch (e) { /* dossier photos introuvable */ }
    props.setProperty('DOSSIER_PHOTOS', DriveApp.createFolder('Dossier TP – photos des élèves').getId());
    // 2. remise à zéro (Profs, Classes, Exercices et Catalogue sont gardés)
    ['eleves', 'dossiers', 'bloques', 'periodes'].forEach(k => {
      const sh = onglet_(k), n = sh.getLastRow();
      if (n >= 2) sh.getRange(2, 1, n - 1, sh.getMaxColumns()).clearContent();
    });
    // 3. année suivante
    const [a, b] = annee.split('-').map(Number);
    const suivante = (a + 1) + '-' + (b + 1);
    props.setProperty('ANNEE', suivante);
    oublier_('bloques', 'periodes');
    return { annee: suivante, archive: copie.getUrl(), dossier: dossier.getUrl() };
  });
}

function profValiderPlanche_(u, email, lignes) {
  return verrou_(() => {
    const rows = lignes_('eleves'), i = rows.findIndex(r => String(r[0]).toLowerCase() === email);
    if (i < 0) throw new Error('Élève introuvable.');
    onglet_('eleves').getRange(i + 2, 6, 1, 4).setValues([[true, JSON.stringify(lignes), u.email, new Date()]]);
    return true;
  });
}
function profCorriger_(email, ex, correction, publier) {
  return verrou_(() => {
    const { rows, i } = ligneDossier_(email, ex);
    if (i < 0) throw new Error('Dossier introuvable.');
    if (publier && rows[i][4] !== true) throw new Error("Le dossier n'est pas remis : la correction ne peut pas encore être publiée.");
    const json = JSON.stringify(correction || {});
    if (json.length > 49000) throw new Error('Correction trop volumineuse.');
    onglet_('dossiers').getRange(i + 2, 9, 1, 2).setValues([[json, !!publier]]);
    return true;
  });
}
function profRendre_(email, ex, message, par) {
  // le professeur rend le dossier, avec un message facultatif : l'élève le corrige et le remet (sans limite de nombre)
  return verrou_(() => {
    const { rows, i } = ligneDossier_(email, ex);
    if (i < 0) throw new Error('Dossier introuvable.');
    const r = rows[i], sh = onglet_('dossiers');
    const corr = r[9] === true ? json_(r[8], null) : null; // seule une correction publiée part dans l'historique (un brouillon reste au prof)
    if (corr || message) {
      // la correction déjà faite et le message partent dans l'historique, que l'élève lit en retravaillant
      const hist = json_(r[11], []);
      hist.push({ correction: corr, le: new Date().getTime(), rendu: true, message: message || '', par: par || '', remise: Number(r[10]) || 0 });
      sh.getRange(i + 2, 12).setValue(JSON.stringify(hist));
      if (corr) sh.getRange(i + 2, 9, 1, 2).setValues([['', false]]);
    }
    sh.getRange(i + 2, 5).setValue(false);
    return { rendu: true, message: !!message }; // l'app vérifie ainsi que le message a bien été enregistré
  });
}

/* =========================================================
   Catalogue
   ========================================================= */
function lireCatalogue_(role) {
  return lignesLues_('catalogue').filter(r => r[0] !== '').map(r => ({
    id: String(r[0]), cat: String(r[1]), des: String(r[2]), ref: String(r[3]), marque: String(r[4]), unite: String(r[5] || 'pc'),
    prix: Number(r[6]) || 0, couleur: r[7] ? String(r[7]) : null, visible: r[8] !== false, verif: r[9] === true,
  })).filter(it => role === 'prof' || it.visible);
}
function catMaj_(it) {
  return verrou_(() => {
    const sh = onglet_('catalogue'), rows = lignes_('catalogue');
    const vals = [String(it.id), it.cat || '', it.des || '', it.ref || '', it.marque || '', it.unite || 'pc', Number(it.prix) || 0, it.couleur || '', it.visible !== false, it.verif === true];
    const i = rows.findIndex(r => String(r[0]) === String(it.id));
    if (i < 0) {
      sh.appendRow(vals);
      const n = sh.getLastRow();
      sh.getRange(n, 9, 1, 2).insertCheckboxes().setValues([[vals[8], vals[9]]]);
      sh.getRange(n, 7).setNumberFormat('0.00');
    } else sh.getRange(i + 2, 1, 1, vals.length).setValues([vals]);
    oublier_('catalogue');
    return true;
  });
}
function catSuppr_(id) {
  return verrou_(() => {
    const rows = lignes_('catalogue'), i = rows.findIndex(r => String(r[0]) === id);
    if (i >= 0) onglet_('catalogue').deleteRow(i + 2);
    oublier_('catalogue');
    return true;
  });
}

/* =========================================================
   Catalogue de départ (copié dans l'onglet Catalogue par « installer »)
   Prix Niko : liste de prix brute Niko Belgique du 01/06/2024.
   ========================================================= */
const PROFS_INITIAUX = [
  ['philippe.dachelet@elmarche.be', 'Dachelet Philippe'],
  ['gregory.baudson@elmarche.be', 'Baudson Grégory'],
  ['logan.degossly@elmarche.be', 'Degossly Logan'],
];
// [classe, adresse du professeur] (vide = propriétaire) ; le 2e professeur se met dans la colonne C du Sheet
const CLASSES_INITIALES = [
  ['3P Élec', ''],
  ['3QEM groupe 1', ''],
  ['3QEM groupe 2', ''],
  ['3QEM groupe 3', 'gregory.baudson@elmarche.be'],
  ['3P Poly', 'logan.degossly@elmarche.be'],
];

const CATALOGUE_INITIAL = [["170-01100","Socles (mécanismes)","Socle interrupteur unipolaire (sch 1), bornes à vis, griffes — Niko","170-01100","Niko","pc",4.78,"",true,false],["170-01200","Socles (mécanismes)","Socle interrupteur bipolaire (sch 2), bornes à vis, griffes — Niko","170-01200","Niko","pc",8.92,"",true,false],["170-01500","Socles (mécanismes)","Socle interrupteur double allumage (sch 5), bornes à vis, griffes — Niko","170-01500","Niko","pc",7.28,"",true,false],["170-01600","Socles (mécanismes)","Socle interrupteur va-et-vient (sch 6), bornes à vis, griffes — Niko","170-01600","Niko","pc",5.22,"",true,false],["170-01700","Socles (mécanismes)","Socle interrupteur permutateur (sch 7), bornes à vis, griffes — Niko","170-01700","Niko","pc",10.58,"",true,false],["170-02600","Socles (mécanismes)","Socle interrupteur va-et-vient double (sch 6+6), bornes à vis, griffes — Niko","170-02600","Niko","pc",11.95,"",true,false],["170-02200","Socles (mécanismes)","Socle interrupteur va-et-vient bipolaire (sch 6/2), bornes à vis, griffes — Niko","170-02200","Niko","pc",13.31,"",true,false],["170-00000","Socles (mécanismes)","Socle bouton-poussoir N.O. (3 bornes), bornes à vis, griffes — Niko","170-00000","Niko","pc",6.84,"",true,false],["170-05000","Socles (mécanismes)","Socle double bouton-poussoir N.O. ou N.F., bornes à vis, griffes — Niko","170-05000","Niko","pc",14.83,"",true,false],["170-37323","Socles (mécanismes)","Élément d'éclairage à LED ambre 230 V pour bouton-poussoir à voyant (bornes à vis) — Niko","170-37323","Niko","pc",8.42,"",true,false],["170-33100","Socles (mécanismes)","Socle prise 2P+T (28,5 mm), obturateurs, bornes à vis, griffes — Niko","170-33100","Niko","pc",6.77,"",true,false],["170-32100","Socles (mécanismes)","Socle prise 2P+T (21 mm), obturateurs, bornes à vis, griffes — Niko","170-32100","Niko","pc",6.77,"",true,false],["100-61100","Appareils complets","Interrupteur unipolaire complet (sch 1), bornes à vis — Niko Original crème","100-61100","Niko","pc",8.19,"crème",true,false],["101-61100","Appareils complets","Interrupteur unipolaire complet (sch 1), bornes à vis — Niko Original blanc","101-61100","Niko","pc",7.67,"blanc",true,false],["100-61200","Appareils complets","Interrupteur bipolaire complet (sch 2), bornes à vis — Niko Original crème","100-61200","Niko","pc",12.33,"crème",true,false],["101-61200","Appareils complets","Interrupteur bipolaire complet (sch 2), bornes à vis — Niko Original blanc","101-61200","Niko","pc",11.81,"blanc",true,false],["100-61500","Appareils complets","Interrupteur double allumage complet (sch 5), bornes à vis — Niko Original crème","100-61500","Niko","pc",11.74,"crème",true,false],["101-61500","Appareils complets","Interrupteur double allumage complet (sch 5), bornes à vis — Niko Original blanc","101-61500","Niko","pc",11.22,"blanc",true,false],["100-61600","Appareils complets","Interrupteur va-et-vient complet (sch 6), bornes à vis — Niko Original crème","100-61600","Niko","pc",8.64,"crème",true,false],["101-61600","Appareils complets","Interrupteur va-et-vient complet (sch 6), bornes à vis — Niko Original blanc","101-61600","Niko","pc",8.12,"blanc",true,false],["100-61700","Appareils complets","Interrupteur permutateur complet (sch 7), bornes à vis — Niko Original crème","100-61700","Niko","pc",14,"crème",true,false],["101-61700","Appareils complets","Interrupteur permutateur complet (sch 7), bornes à vis — Niko Original blanc","101-61700","Niko","pc",13.48,"blanc",true,false],["100-62600","Appareils complets","Interrupteur va-et-vient double complet (sch 6+6), bornes à vis — Niko Original crème","100-62600","Niko","pc",16.4,"crème",true,false],["101-62600","Appareils complets","Interrupteur va-et-vient double complet (sch 6+6), bornes à vis — Niko Original blanc","101-62600","Niko","pc",15.88,"blanc",true,false],["100-62200","Appareils complets","Interrupteur va-et-vient bipolaire complet (sch 6/2), bornes à vis — Niko Original crème","100-62200","Niko","pc",16.73,"crème",true,false],["101-62200","Appareils complets","Interrupteur va-et-vient bipolaire complet (sch 6/2), bornes à vis — Niko Original blanc","101-62200","Niko","pc",16.21,"blanc",true,false],["100-60010","Appareils complets","Bouton-poussoir N.O. complet, bornes à vis — Niko Original crème","100-60010","Niko","pc",10.24,"crème",true,false],["101-60010","Appareils complets","Bouton-poussoir N.O. complet, bornes à vis — Niko Original blanc","101-60010","Niko","pc",9.72,"blanc",true,false],["100-60000","Appareils complets","Bouton-poussoir N.O. complet avec petit voyant transparent (élément LED en plus), bornes à vis — Niko Original crème","100-60000","Niko","pc",10.5,"crème",true,false],["101-60000","Appareils complets","Bouton-poussoir N.O. complet avec petit voyant transparent (élément LED en plus), bornes à vis — Niko Original blanc","101-60000","Niko","pc",9.98,"blanc",true,false],["100-65000","Appareils complets","Double bouton-poussoir N.O. ou N.F. complet, bornes à vis — Niko Original crème","100-65000","Niko","pc",19.26,"crème",true,false],["101-65000","Appareils complets","Double bouton-poussoir N.O. ou N.F. complet, bornes à vis — Niko Original blanc","101-65000","Niko","pc",18.74,"blanc",true,false],["100-66600","Appareils complets","Prise 2P+T complète (28,5 mm), obturateurs, bornes à vis — Niko Original crème","100-66600","Niko","pc",9.59,"crème",true,false],["101-66600","Appareils complets","Prise 2P+T complète (28,5 mm), obturateurs, bornes à vis — Niko Original blanc","101-66600","Niko","pc",9.07,"blanc",true,false],["100-66100","Appareils complets","Prise 2P+T complète (21 mm), obturateurs, bornes à vis — Niko Original crème","100-66100","Niko","pc",9.59,"crème",true,false],["101-66100","Appareils complets","Prise 2P+T complète (21 mm), obturateurs, bornes à vis — Niko Original blanc","101-66100","Niko","pc",9.07,"blanc",true,false],["100-61105","Sets de finition","Set de finition, touche simple (sch 1, 2, 6, 6/2, 7) — Niko Original crème","100-61105","Niko","pc",3.43,"crème",true,false],["101-61105","Sets de finition","Set de finition, touche simple (sch 1, 2, 6, 6/2, 7) — Niko Original blanc","101-61105","Niko","pc",2.91,"blanc",true,false],["102-61105","Sets de finition","Set de finition, touche simple (sch 1, 2, 6, 6/2, 7) — Niko Original gris clair","102-61105","Niko","pc",4.1,"gris clair",true,false],["100-61505","Sets de finition","Set de finition, touche double (sch 5, 6+6, double BP) — Niko Original crème","100-61505","Niko","pc",4.46,"crème",true,false],["101-61505","Sets de finition","Set de finition, touche double (sch 5, 6+6, double BP) — Niko Original blanc","101-61505","Niko","pc",3.94,"blanc",true,false],["102-61505","Sets de finition","Set de finition, touche double (sch 5, 6+6, double BP) — Niko Original gris clair","102-61505","Niko","pc",6.7,"gris clair",true,false],["100-60005","Sets de finition","Set de finition bouton-poussoir avec petit voyant transparent — Niko Original crème","100-60005","Niko","pc",3.69,"crème",true,false],["101-60005","Sets de finition","Set de finition bouton-poussoir avec petit voyant transparent — Niko Original blanc","101-60005","Niko","pc",3.17,"blanc",true,false],["102-60005","Sets de finition","Set de finition bouton-poussoir avec petit voyant transparent — Niko Original gris clair","102-60005","Niko","pc",4.57,"gris clair",true,false],["100-61507","Sets de finition","Set de finition double bouton-poussoir avec deux petits voyants — Niko Original crème","100-61507","Niko","pc",5.91,"crème",true,false],["101-61507","Sets de finition","Set de finition double bouton-poussoir avec deux petits voyants — Niko Original blanc","101-61507","Niko","pc",5.39,"blanc",true,false],["102-61507","Sets de finition","Set de finition double bouton-poussoir avec deux petits voyants — Niko Original gris clair","102-61507","Niko","pc",8.87,"gris clair",true,false],["100-66601","Sets de finition","Set de finition prise avec terre (28,5 mm) — Niko Original crème","100-66601","Niko","pc",2.85,"crème",true,false],["101-66601","Sets de finition","Set de finition prise avec terre (28,5 mm) — Niko Original blanc","101-66601","Niko","pc",2.33,"blanc",true,false],["102-66601","Sets de finition","Set de finition prise avec terre (28,5 mm) — Niko Original gris clair","102-66601","Niko","pc",4.49,"gris clair",true,false],["100-66101","Sets de finition","Set de finition prise avec terre (21 mm) — Niko Original crème","100-66101","Niko","pc",2.85,"crème",true,false],["101-66101","Sets de finition","Set de finition prise avec terre (21 mm) — Niko Original blanc","101-66101","Niko","pc",2.33,"blanc",true,false],["102-66101","Sets de finition","Set de finition prise avec terre (21 mm) — Niko Original gris clair","102-66101","Niko","pc",4.49,"gris clair",true,false],["100-77100","Boîtiers et plaques","Boîte en saillie simple — Niko Original crème","100-77100","Niko","pc",6.94,"crème",true,false],["101-77100","Boîtiers et plaques","Boîte en saillie simple — Niko Original blanc","101-77100","Niko","pc",5.88,"blanc",true,false],["102-77100","Boîtiers et plaques","Boîte en saillie simple — Niko Original gris clair","102-77100","Niko","pc",7.65,"gris clair",true,false],["100-77500","Boîtiers et plaques","Boîte en saillie double (158 × 87 mm) — Niko Original crème","100-77500","Niko","pc",9.74,"crème",true,false],["101-77500","Boîtiers et plaques","Boîte en saillie double (158 × 87 mm) — Niko Original blanc","101-77500","Niko","pc",8.25,"blanc",true,false],["102-77500","Boîtiers et plaques","Boîte en saillie double (158 × 87 mm) — Niko Original gris clair","102-77500","Niko","pc",9.4,"gris clair",true,false],["100-76100","Boîtiers et plaques","Plaque de recouvrement simple (83 × 83 mm) — Niko Original crème","100-76100","Niko","pc",2.53,"crème",true,false],["101-76100","Boîtiers et plaques","Plaque de recouvrement simple (83 × 83 mm) — Niko Original blanc","101-76100","Niko","pc",2.14,"blanc",true,false],["102-76100","Boîtiers et plaques","Plaque de recouvrement simple (83 × 83 mm) — Niko Original gris clair","102-76100","Niko","pc",4.1,"gris clair",true,false],["100-76800","Boîtiers et plaques","Plaque double, entraxe 71 mm (83 × 154 mm) — Niko Original crème","100-76800","Niko","pc",5,"crème",true,false],["101-76800","Boîtiers et plaques","Plaque double, entraxe 71 mm (83 × 154 mm) — Niko Original blanc","101-76800","Niko","pc",4.24,"blanc",true,false],["102-76800","Boîtiers et plaques","Plaque double, entraxe 71 mm (83 × 154 mm) — Niko Original gris clair","102-76800","Niko","pc",8.21,"gris clair",true,false],["100-76700","Boîtiers et plaques","Plaque triple, entraxe 71 mm (83 × 225 mm) — Niko Original crème","100-76700","Niko","pc",8.24,"crème",true,false],["101-76700","Boîtiers et plaques","Plaque triple, entraxe 71 mm (83 × 225 mm) — Niko Original blanc","101-76700","Niko","pc",6.98,"blanc",true,false],["102-76700","Boîtiers et plaques","Plaque triple, entraxe 71 mm (83 × 225 mm) — Niko Original gris clair","102-76700","Niko","pc",13.54,"gris clair",true,false],["100-76200","Boîtiers et plaques","Plaque double, entraxe 60 mm (83 × 143 mm) — Niko Original crème","100-76200","Niko","pc",5,"crème",true,false],["101-76200","Boîtiers et plaques","Plaque double, entraxe 60 mm (83 × 143 mm) — Niko Original blanc","101-76200","Niko","pc",4.24,"blanc",true,false],["102-76200","Boîtiers et plaques","Plaque double, entraxe 60 mm (83 × 143 mm) — Niko Original gris clair","102-76200","Niko","pc",8.21,"gris clair",true,false],["100-76300","Boîtiers et plaques","Plaque triple, entraxe 60 mm (83 × 203 mm) — Niko Original crème","100-76300","Niko","pc",8.24,"crème",true,false],["101-76300","Boîtiers et plaques","Plaque triple, entraxe 60 mm (83 × 203 mm) — Niko Original blanc","101-76300","Niko","pc",6.98,"blanc",true,false],["102-76300","Boîtiers et plaques","Plaque triple, entraxe 60 mm (83 × 203 mm) — Niko Original gris clair","102-76300","Niko","pc",13.54,"gris clair",true,false],["11-865","Boîtiers et plaques","Embout de tube M16 pour boîte en saillie — Niko crème","11-865","Niko","pc",1.77,"crème",true,false],["31-865","Boîtiers et plaques","Embout de tube M16 pour boîte en saillie — Niko blanc","31-865","Niko","pc",1.77,"blanc",true,false],["11-866","Boîtiers et plaques","Embout de tube M20 pour boîte en saillie — Niko crème","11-866","Niko","pc",1.77,"crème",true,false],["31-866","Boîtiers et plaques","Embout de tube M20 pour boîte en saillie — Niko blanc","31-866","Niko","pc",1.77,"blanc",true,false],["ISR1","Planche et canalisations","Rosace en bois 95 × 95 mm (point lumineux)","ISR1","","pc",0.55,"",true,true],["BD75","Planche et canalisations","Boîte de dérivation 75 × 75 mm, 3 opercules par côté","030/30496-024","Vynckier","pc",1.83,"",true,true],["LLG16","Planche et canalisations","Tube PVC gris rigide Ø 16 mm (5/8\")","LLG5","","m",0.2,"",true,true],["LLG20","Planche et canalisations","Tube PVC gris rigide Ø 20 mm (3/4\")","LLG34","","m",0.22,"",true,true],["PC145-16","Planche et canalisations","Entrée lisse (embout) Ø 16 mm","PC-145/01","","pc",0.59,"",true,true],["PC145-20","Planche et canalisations","Entrée lisse (embout) Ø 20 mm","PC-145/02","","pc",0.68,"",true,true],["RDA16","Planche et canalisations","Attache simple à 2 vis Ø 16 mm","RDA5","","pc",0.93,"",true,true],["RDA20","Planche et canalisations","Attache simple à 2 vis Ø 20 mm","RDA34","","pc",1.25,"",true,true],["PGL16","Planche et canalisations","Attache PGL simple Ø 16 mm","115","","pc",0.07,"",true,true],["PGL20","Planche et canalisations","Attache PGL simple Ø 20 mm","118","","pc",0.08,"",true,true],["VIS4530","Planche et canalisations","Vis à bois 4,5 × 30 (boîte de 50)","7153045","","boîte",4.35,"",true,true],["VIS3015","Planche et canalisations","Vis à bois 3,0 × 15 (boîte de 50)","7151530","","boîte",3.25,"",true,true],["W221-412","Connexions","Borne à levier 2 conducteurs 0,2–4 mm²","221-412","Wago","pc",0.4,"",true,true],["W221-413","Connexions","Borne à levier 3 conducteurs 0,2–4 mm²","221-413","Wago","pc",0.45,"",true,true],["W221-415","Connexions","Borne à levier 5 conducteurs 0,2–4 mm²","221-415","Wago","pc",0.6,"",true,true],["HP760SV","Éclairage","Douille E27 (socket)","HP760SV","","pc",0.62,"",true,true],["LEDE27","Éclairage","Ampoule LED E27 806 lm, 2700 K","LED-E27-806","","pc",3.5,"",true,true],["H07VU-1,5-bleu","Fils et câbles","Fil H07V-U 1,5 mm² bleu","H07V-U 1,5","","m",0.07,"bleu",true,true],["H07VU-1,5-vert-jaune","Fils et câbles","Fil H07V-U 1,5 mm² vert-jaune","H07V-U 1,5","","m",0.07,"vert-jaune",true,true],["H07VU-1,5-brun","Fils et câbles","Fil H07V-U 1,5 mm² brun","H07V-U 1,5","","m",0.07,"brun",true,true],["H07VU-1,5-noir","Fils et câbles","Fil H07V-U 1,5 mm² noir","H07V-U 1,5","","m",0.07,"noir",true,true],["H07VU-1,5-gris","Fils et câbles","Fil H07V-U 1,5 mm² gris","H07V-U 1,5","","m",0.07,"gris",true,true],["H07VU-1,5-rouge","Fils et câbles","Fil H07V-U 1,5 mm² rouge","H07V-U 1,5","","m",0.07,"rouge",true,true],["H07VU-2,5-bleu","Fils et câbles","Fil H07V-U 2,5 mm² bleu","H07V-U 2,5","","m",0.12,"bleu",true,true],["H07VU-2,5-vert-jaune","Fils et câbles","Fil H07V-U 2,5 mm² vert-jaune","H07V-U 2,5","","m",0.12,"vert-jaune",true,true],["H07VU-2,5-brun","Fils et câbles","Fil H07V-U 2,5 mm² brun","H07V-U 2,5","","m",0.12,"brun",true,true],["H07VU-2,5-noir","Fils et câbles","Fil H07V-U 2,5 mm² noir","H07V-U 2,5","","m",0.12,"noir",true,true],["H07VU-2,5-gris","Fils et câbles","Fil H07V-U 2,5 mm² gris","H07V-U 2,5","","m",0.12,"gris",true,true],["H07VU-2,5-rouge","Fils et câbles","Fil H07V-U 2,5 mm² rouge","H07V-U 2,5","","m",0.12,"rouge",true,true],["XVB3G15","Fils et câbles","Câble XVB-F2 3G1,5 mm²","XVB-F2 3G1,5","","m",0.5,"",true,true],["XVB3G25","Fils et câbles","Câble XVB-F2 3G2,5 mm²","XVB-F2 3G2,5","","m",0.57,"",true,true],["EPN510","Modulaires (rail DIN)","Télérupteur 16 A 1F, bobine 230 V, 1 module","EPN510","Hager","pc",38,"",true,true],["EMN001","Modulaires (rail DIN)","Minuterie d'escalier 16 A, 0,5–10 min, 3 ou 4 fils, 1 module","EMN001","Hager","pc",52,"",true,true],["EEN100","Modulaires (rail DIN)","Interrupteur crépusculaire 1 voie, 1 module, cellule en saillie fournie","EEN100","Hager","pc",88,"",true,true],["EG071","Modulaires (rail DIN)","Interrupteur horaire digital 1 canal, 1 inverseur 16 A, 1 module","EG071","Hager","pc",92,"",true,true],["RAILDIN","Modulaires (rail DIN)","Rail DIN 35 mm perforé (le mètre)","rail DIN 35","","m",4.5,"",true,true],["DJ2P10","Protection","Disjoncteur bipolaire 10 A","060 73","Legrand","pc",4.61,"",true,true],["DJ2P16","Protection","Disjoncteur bipolaire 16 A","060 75","Legrand","pc",4.61,"",true,true],["DJ2P20","Protection","Disjoncteur bipolaire 20 A","060 76","Legrand","pc",4.61,"",true,true]];
