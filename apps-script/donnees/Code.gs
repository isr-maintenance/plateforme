/* =========================================================
   Code.gs — branchement Google (Sheet + connexion + API)
   Projet « Données » : à coller dans Extensions › Apps Script du Google Sheet
   « Plateforme technique – données », avec Api.gs.
   Déploiement : application Web · Exécuter en tant que : moi · Accès : tout le monde.
   ========================================================= */

/* ---- À REMPLIR AVANT D'EXÉCUTER « installer » ---- */
var CONFIG = {
  ADMIN_MAIL: 'olivier.lesenfants@elmarche.be',   // premier coordinateur
  ADMIN_NOM:  'O. Lesenfants'
};

var SHEET = 'donnees';

/* ---------- installation (à lancer une fois depuis l'éditeur) ---------- */
function installer() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid());
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.getRange(1, 1, 1, 4).setValues([['cle', 'valeur (JSON)', 'mis à jour', 'par']]).setFontWeight('bold');
    sh.setFrozenRows(1); sh.setColumnWidth(1, 260); sh.setColumnWidth(2, 600);
  }
  api_().install(CONFIG.ADMIN_MAIL, CONFIG.ADMIN_NOM);
  Logger.log('Installation terminée. Coordinateur : ' + CONFIG.ADMIN_MAIL);
  Logger.log('CLÉ SECRÈTE à recopier dans le projet « Connexion » : ' + props.getProperty('SECRET'));
}

/* ---------- stockage clé / valeur dans l'onglet « donnees » ---------- */
function sheetStore_(nom) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(nom || SHEET);
  if (!sh && nom) {   // onglet secondaire (« dessins ») : créé à la première planche
    sh = ss.insertSheet(nom); sh.getRange(1, 1, 1, 4).setValues([['cle', 'valeur (JSON)', 'mis à jour', 'par']]); sh.setFrozenRows(1);
  }
  if (!sh) throw new Error('Onglet « ' + SHEET + ' » introuvable : lance d’abord la fonction « installer ».');
  var n = sh.getLastRow(), rows = n > 1 ? sh.getRange(2, 1, n - 1, 2).getValues() : [], idx = {}, val = {};
  rows.forEach(function(r, i){ if (r[0]) { idx[r[0]] = i + 2; try { val[r[0]] = JSON.parse(r[1]); } catch (e) { val[r[0]] = null; } } });
  return {
    get: function(k){ return val.hasOwnProperty(k) ? val[k] : null; },
    set: function(k, v, by){
      var line = [k, JSON.stringify(v), new Date(), by || ''];
      if (idx[k]) sh.getRange(idx[k], 1, 1, 4).setValues([line]);
      else { sh.appendRow(line); idx[k] = sh.getLastRow(); }
      val[k] = v;
    },
    list: function(prefix){ return Object.keys(val).filter(function(k){ return k.indexOf(prefix) === 0; }).map(function(k){ return { key: k, value: val[k] }; }); },
    del: function(k){ if (idx[k]) { var r = idx[k]; sh.deleteRow(r); delete val[k]; delete idx[k]; Object.keys(idx).forEach(function(x){ if (idx[x] > r) idx[x]--; }); } }   // les lignes du dessous remontent d'un cran
  };
}

function deps_() {
  var props = PropertiesService.getScriptProperties(), secret = props.getProperty('SECRET');
  return {
    now: function(){ return Date.now(); },
    dessins: function(){ return sheetStore_('dessins'); },   // les planches de l'Atelier de dessin, à part (lourdes)
    hmac: function(s){ return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, secret)).replace(/=+$/, ''); },
    b64: function(s){ return Utilities.base64EncodeWebSafe(s, Utilities.Charset.UTF_8).replace(/=+$/, ''); },
    unb64: function(s){ while (s.length % 4) s += '='; return Utilities.newBlob(Utilities.base64DecodeWebSafe(s)).getDataAsString('UTF-8'); },
    /* GMAO : ordres des cartes relais et état de l'agent, dans les propriétés du script (rapide, sans le Sheet) */
    live: {
      get: function(k){ var v = props.getProperty('GMAO_' + k); try { return v ? JSON.parse(v) : null; } catch (e) { return null; } },
      set: function(k, v){ props.setProperty('GMAO_' + k, JSON.stringify(v)); }
    },
    agentKey: function(){ return props.getProperty('AGENT_KEY') || ''; }
  };
}
function api_() { return makeApi(sheetStore_(), deps_()); }

/* ---------- GMAO : clé de l'agent du PC de l'atelier (à lancer une fois depuis l'éditeur) ----------
   La clé s'affiche dans le journal d'exécution : recopie-la dans le fichier agent-config.json du PC de l'atelier.
   La relancer donne une nouvelle clé (l'ancienne ne marche plus). */
function cleAgent() {
  var k = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('AGENT_KEY', k);
  Logger.log('Clé de l’agent (à mettre dans agent-config.json) : ' + k);
}

/* ---------- Comptes communs : clé de chaque app (à lancer une fois depuis l'éditeur) ----------
   Le Banc de câblage, le Labo Arduino et le Dossier TP lisent la liste des comptes de la plateforme (action « annuaire »).
   Le journal d'exécution affiche une clé par app : colle-la dans le script de cette app, Paramètres du projet ›
   Propriétés du script, sous le nom PLATEFORME_CLE. La clé dépend de SECRET : elle reste la même si on relance. */
function clesApps() {
  var d = deps_();
  ['banc', 'arduino', 'dossier'].forEach(function(app){ Logger.log(app + ' → PLATEFORME_CLE = ' + d.hmac('app.' + app)); });
}

function doGet() { return json_({ ok: true, app: 'Plateforme technique — données' }); }

/* ---------- API (déploiement « Données ») ----------
   Exécuter en tant que : moi · Accès : tout le monde */
function doPost(e) {
  var req0 = null;
  try { req0 = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (x) {}
  /* GMAO : l'agent de l'atelier et les « quelque chose a changé ? » passent sans verrou et sans lire le Sheet */
  if (req0 && (req0.a === 'agent' || req0.a === 'gmaoRev')) {
    var vide = { get: function(){ return null; }, set: function(){}, list: function(){ return []; }, del: function(){} };
    return json_(makeApi(vide, deps_()).light(req0));
  }
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var req = req0 || JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return json_(api_().handle(req));
  } catch (err) {
    return json_({ ok: false, code: 'error', msg: 'Serveur occupé ou erreur : ' + err.message });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
