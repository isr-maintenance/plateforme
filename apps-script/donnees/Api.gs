/* =========================================================
   Api.gs — logique de la plateforme
   Indépendante du stockage : le même code tourne dans Apps Script
   (stockage = Google Sheet) et dans les tests (stockage en mémoire).
   ========================================================= */
var PLAT = {
  DOMAIN: 'elmarche.be',
  TOKEN_DAYS: 30,
  CLASSES: ['3qem1','3qem2','3qem3','4eqem','4eqmm','5eqem','5eqmm','6eqem','6eqmm','3ttem','4ttem','3pelec'],   // en 3QEM : groupes de TP
  CT: ['3qemct1','3qemct2'],                                                             // groupes de CT des 3QEM (placés par un prof)
  NOMS: { '3qem1':'3QEM TP groupe 1', '3qem2':'3QEM TP groupe 2', '3qem3':'3QEM TP groupe 3', '3qemct1':'3QEM CT groupe 1', '3qemct2':'3QEM CT groupe 2',
          '3pelec':'3P Élec', '3ttem':'3TTEM', '4ttem':'4TTEM', '4eqem':'4EQEM', '4eqmm':'4EQMM', '5eqem':'5EQEM', '5eqmm':'5EQMM', '6eqem':'6EQEM', '6eqmm':'6EQMM' },   // noms affichés (comme CLASSES de js/catalog.js)
  MAX_DOC: 45000
};

/* Crée l'API. store : {get(k), set(k,v,by), list(prefix), del(k)} · deps : {hmac(str), now()} */
function makeApi(store, deps) {

  /* ---------- jetons de connexion ---------- */
  function b64(s){ return deps.b64(s); }
  function unb64(s){ return deps.unb64(s); }
  function makeToken(mail){
    var body = b64(JSON.stringify({ e: mail, x: deps.now() + PLAT.TOKEN_DAYS*864e5 }));
    return body + '.' + deps.hmac(body);
  }
  function readToken(t){
    if (!t || typeof t !== 'string' || t.indexOf('.') < 0) throw err('auth', 'Connexion requise.');
    var p = t.split('.'); if (deps.hmac(p[0]) !== p[1]) throw err('auth', 'Connexion invalide : reconnecte-toi.');
    var o = JSON.parse(unb64(p[0])); if (!o.e || o.x < deps.now()) throw err('auth', 'Connexion expirée : reconnecte-toi.');
    return String(o.e).toLowerCase();
  }
  function err(code, msg){ var e = new Error(msg); e.code = code; return e; }

  /* ---------- connexion unique vers les autres apps (Dossier TP, Banc de câblage, Labo Arduino) ----------
     La plateforme remet un ticket valable 2 minutes, pour une app précise. L'app l'envoie à son propre
     script, qui le fait vérifier ici (ssoCheck) avant de délivrer sa clé habituelle. Le ticket est signé
     différemment des jetons : il ne peut pas servir à se connecter à la plateforme. */
  var SSO_APPS = ['dossier', 'banc', 'arduino'], SSO_MS = 120000;
  function makeTicket(mail, app){
    var body = b64(JSON.stringify({ s: 'sso', e: mail, app: app, x: deps.now() + SSO_MS }));
    return body + '.' + deps.hmac('sso.' + body);
  }
  function ssoCheck(p){
    try {
      var t = String(p.ticket || ''), app = String(p.app || ''), i = t.indexOf('.');
      if (i < 0 || deps.hmac('sso.' + t.slice(0, i)) !== t.slice(i + 1)) throw err('auth', 'Ticket de connexion invalide.');
      var o = JSON.parse(unb64(t.slice(0, i)));
      if (o.s !== 'sso' || o.app !== app) throw err('auth', 'Ticket prévu pour une autre application.');
      if (o.x < deps.now()) throw err('auth', 'Ticket expiré : rouvre l’application depuis la plateforme.');
      var me = identify(o.e);                              // compte toujours autorisé (pas bloqué, etc.)
      return { ok: true, mail: me.mail, nom: me.nom, role: me.role };
    } catch (e) { return { ok: false, code: e.code || 'error', msg: e.message || String(e) }; }
  }

  /* ---------- liste commune des comptes, lue par le script de chaque app ----------
     La plateforme est la seule à tenir les profs (et le coordinateur), les élèves avec leur classe et leur groupe de CT,
     les profs de chaque classe et les adresses bloquées. Le Banc, le Labo Arduino et le Dossier TP la lisent ici
     (action « annuaire », sans jeton) avec la clé de leur app : signature de « app.<nom> », donnée par clesApps() dans Code.gs.
     Elles la gardent quelques minutes en mémoire ; leurs onglets Profs / Autorisés ne servent plus qu'aux personnes extérieures. */
  function appKey(app){ return deps.hmac('app.' + app); }
  function annuaire(p){
    var app = String(p.app || '');
    if (SSO_APPS.indexOf(app) < 0 || !p.cle || String(p.cle) !== appKey(app)) return { ok: false, code: 'auth', msg: 'Clé d’application invalide : relance clesApps() dans le script de la plateforme.' };
    var aff = doc('affect', []), c = cfg();
    var classesDe = function(nom){ var s = {}; aff.forEach(function(a){ if ((a.profs || []).indexOf(nom) >= 0) s[a.cl] = 1; }); return Object.keys(s); };
    var eleves = store.list('eleve:').map(function(r){
      var v = r.value || {}, m = r.key.slice(6);
      return { mail: m, nom: v.nom || nameOf(m), classe: v.classe || '', ct: v.ct || '' };
    });
    return { ok: true, t: deps.now(), domaine: PLAT.DOMAIN, open: c.open !== false, bloques: c.blocked || [],
      classes: classesEleve().concat(PLAT.CT).map(function(id){ return { id: id, nom: nomClasse(id), ct: PLAT.CT.indexOf(id) >= 0 }; }),
      profs: profs().map(function(x){ return { mail: x.mail, nom: x.nom, coord: x.role === 'Coordinateur', classes: classesDe(x.nom) }; }),
      eleves: eleves };
  }

  /* ---------- documents ---------- */
  function doc(k, def){ var v = store.get(k); return v == null ? def : v; }
  function put(k, v, by){
    var s = JSON.stringify(v); if (s.length > PLAT.MAX_DOC) throw err('size', 'Données trop volumineuses (' + k + ').');
    store.set(k, v, by);
  }
  function cfg(){ return doc('cfg', { open: true, blocked: [] }); }
  function profs(){ return doc('profs', []); }
  /* classes créées par le coordinateur dans Accès (ex. Temps T) : [{id, nom, modele}]
     modele = classe dont elle reprend les cours ; '' = pas de cours, seulement les outils et les apps */
  function classesPerso(){ return doc('classesPerso', []); }
  function classesEleve(){ return PLAT.CLASSES.concat(classesPerso().map(function(c){ return c.id; })); }
  function nomClasse(id){ var c = classesPerso().filter(function(x){ return x.id === id; })[0]; return c ? c.nom : (PLAT.NOMS[id] || id); }

  /* ---------- qui est-ce ? ---------- */
  function identify(mail){
    mail = String(mail || '').trim().toLowerCase();
    if (/^invite:[a-z0-9]{4,20}$/.test(mail)) return inviteMe(mail.slice(7));
    if (!/^[^@\s]+@[^@\s]+$/.test(mail)) throw err('denied', 'Adresse invalide.');
    if (mail.slice(-(PLAT.DOMAIN.length + 1)) !== '@' + PLAT.DOMAIN) throw err('denied', 'Seules les adresses @' + PLAT.DOMAIN + ' peuvent se connecter.');
    var c = cfg();
    if ((c.blocked || []).indexOf(mail) >= 0) throw err('denied', 'Cette adresse est bloquée. Adresse-toi à ton professeur.');
    var p = profs().filter(function(x){ return x.mail === mail; })[0];
    if (p) return { mail: mail, role: 'prof', nom: p.nom, coord: p.role === 'Coordinateur' };
    if (/\.student\d*@/.test(mail)) {
      var el = doc('eleve:' + mail, null);
      if (!el && c.open === false) throw err('denied', 'L’accès est limité aux élèves déjà inscrits. Adresse-toi à ton professeur.');
      return { mail: mail, role: 'eleve', nom: nameOf(mail), classe: el ? el.classe : null, ct: el && el.ct || '' };
    }
    throw err('denied', 'Adresse de professeur non enregistrée : le coordinateur doit l’ajouter dans « Accès ».');
  }
  /* ---------- personnes extérieures à l'école (invitations) ----------
     Le coordinateur crée une invitation ; la personne reçoit de lui un lien personnel (#invite=code).
     Le code n'est gardé que signé (on ne peut pas le relire). En entrant par le lien, la personne reçoit un jeton
     au nom « invite:<id> » ; elle consulte les cours et les outils, sans aucune donnée d'élève ni de cote.
     Désactiver, supprimer ou laisser expirer l'invitation lui ferme l'accès tout de suite. */
  var INV_TYPES = ['prof', 'stage', 'invite'];
  function invites(){ return doc('invites', []); }
  function inviteMe(id){
    var v = invites().filter(function(x){ return x.id === id; })[0];
    if (!v || !v.actif) throw err('denied', 'Cette invitation n’est plus active. Demande un nouveau lien à l’école.');
    if (v.expire && v.expire < deps.now()) throw err('denied', 'Cette invitation a expiré. Demande un nouveau lien à l’école.');
    return { mail: 'invite:' + id, role: 'invite', nom: v.nom, org: v.org || '', type: v.type };
  }
  function inviteLogin(p){
    try {
      var code = String(p.code || ''); need(/^[A-Za-z0-9_-]{16,64}$/.test(code), 'Lien d’invitation incomplet.');
      var h = deps.hmac('inv.' + code), L = invites(), v = L.filter(function(x){ return x.h === h; })[0];
      if (!v) throw err('denied', 'Lien d’invitation inconnu ou remplacé. Demande un nouveau lien à l’école.');
      inviteMe(v.id);                                         // active, pas expirée
      v.vu = deps.now(); put('invites', L, 'invite:' + v.id);
      return { ok: true, t: makeToken('invite:' + v.id) };
    } catch (e) { return { ok: false, code: e.code || 'error', msg: e.message || String(e) }; }
  }
  var INVITE_OK = ['boot', 'saveMyProg'];

  /* ---------- Atelier de dessin technique : les planches de chacun ----------
     Les planches (lourdes) vont dans un onglet à part (« dessins », deps.dessins) pour ne pas ralentir le reste.
     Le résumé de chaque planche (exercice, meilleur score, note d'examen) va dans « dessinres:<mail> » :
     c'est lui que le prof reçoit pour le carnet de cotes. Le score est calculé par l'atelier, dans le navigateur. */
  var dstore = null;
  function D(){ if (!dstore) dstore = deps.dessins ? deps.dessins() : store; return dstore; }
  function dKey(mail, id){ return 'dessin:' + mail + '|' + id; }
  function dResume(pl){
    var e = pl.exo || {}, x = e.examen || null, c = pl.cartouche || {};
    var r = { t: str(e.titre || c.titre || 'Sans titre', 80), maj: +pl.maj || deps.now() };
    if (e.cat) r.cat = str(e.cat, 40);
    if (e.mode || e.piece) r.mode = str(e.mode || 'vues', 20);
    if (typeof e.score === 'number') r.score = Math.max(0, Math.min(100, Math.round(e.score)));
    if (x) r.ex = { fini: !!x.fini, fin: +x.fin || 0, note: typeof x.note === 'number' ? Math.round(x.note) : null, temps: +x.temps || 0, duree: +x.duree || 0 };
    return r;
  }
  /* ---------- Rapports de TP (4e : rapport de travail, fiche de fabrication, fiche de dépannage) ----------
     Le rapport (textes) et ses annexes (dessin de l'atelier, schéma du Banc) vont dans l'onglet « dessins » (D()).
     Une annexe est une image (data URL) ou un SVG, découpé en morceaux de 40 000 caractères.
     Le résumé de chaque rapport (« rapres:<mail> ») sert à la liste et au carnet de cotes du prof. */
  var RAP_TYPES = ['travail', 'fabrication', 'depannage'], RAP_CH = 40000;
  function rKey(mail, id){ return 'rapport:' + mail + '|' + id; }
  function rjKey(mail, id, j, k){ return 'rapjoint:' + mail + '|' + id + '|' + j + '|' + k; }
  function rapNettoye(r){            // les champs de l'élève, bornés ; la partie du prof n'est jamais prise chez l'élève
    var o = { type: RAP_TYPES.indexOf(r.type) >= 0 ? r.type : 'travail', course: str(r.course, 40) };
    ['num', 'du', 'au', 'heures'].forEach(function(k){ o[k] = str(r[k], 40); });
    ['sujet', 'objectifs', 'competences', 'outillage', 'materiel', 'problemes', 'annexe', 'description', 'utilite', 'lieu', 'panne', 'solution', 'pieces'].forEach(function(k){ if (r[k] != null) o[k] = str(r[k], 3000); });
    o.joints = (Array.isArray(r.joints) ? r.joints : []).slice(0, 8).map(function(j){ return { id: str(j.id, 20), t: str(j.t, 80), src: str(j.src, 20), n: +j.n || 1, mime: str(j.mime, 40) }; });
    return o;
  }
  function rapResume(r){
    var x = { type: r.type, course: r.course, num: r.num || '', t: str(r.sujet || r.description || r.panne || '', 80), maj: r.maj || 0, remis: r.remis || 0, pub: r.pub || 0 };
    if (r.prof && r.prof.total != null && r.prof.total !== '') x.note = +r.prof.total;
    return x;
  }
  function rapMaj(mail, id, r){
    D().set(rKey(mail, id), r, mail);
    var R = doc('rapres:' + mail, {}) || {}; if (r) R[id] = rapResume(r); else delete R[id];
    put('rapres:' + mail, R, mail);
  }
  function rapLire(mail, id){ var r = D().get(rKey(mail, id)); need(r, 'Rapport introuvable.'); return r; }
  function rapJoint(mail, id, j, n){ var s = ''; for (var k = 0; k < n; k++){ var v = D().get(rjKey(mail, id, j, k)); if (v == null) break; s += v.d; } return s; }
  /* ---------- horaires en PDF : un par classe (ou groupe de CT) et un par prof ----------
     Méta « horaires » = { 'classe:<id>' | 'prof:<adresse>': {nom, taille, n, maj, par} } ; le PDF (base64) découpé dans
     l'onglet « dessins » sous « hor:<cible>:<k> ». Un prof voit tout ; un élève, seulement l'horaire de sa classe et de son groupe de CT,
     et en 3QEM l'horaire « groupe de TP + groupe de CT » (cible « classe:3qem1+3qemct1 ») qui est le sien.
     Dépôt : l'horaire d'une classe par un prof de cette classe ou le coordinateur ; l'horaire d'un prof par lui-même ou le coordinateur. */
  var HOR_CH = 40000, HOR_MAX = 2000000;   // 2 000 000 caractères base64 ≈ 1,5 Mo de PDF
  function horaires(){ return doc('horaires', {}); }
  function horCible(c){ var m = /^(classe|prof):([^:]{1,120})$/.exec(String(c || '')); if (!m) return null;
    if (m[1] === 'classe') {
      var g = m[2].split('+');   // « 3qem1+3qemct1 » : l'horaire complet d'un élève de ce groupe de TP et de ce groupe de CT
      if (g.length === 2) return classesEleve().indexOf(g[0]) >= 0 && PLAT.CT.indexOf(g[1]) >= 0 ? { type: 'combi', id: m[2], tp: g[0], ct: g[1] } : null;
      return classesEleve().concat(PLAT.CT).indexOf(m[2]) >= 0 ? { type: 'classe', id: m[2] } : null;
    }
    return profs().some(function(x){ return x.mail === m[2]; }) ? { type: 'prof', id: m[2] } : null; }
  function horVisible(me, c){ if (me.role === 'prof') return true; if (me.role !== 'eleve') return false;
    return c === 'classe:' + me.classe || (!!me.ct && (c === 'classe:' + me.ct || c === 'classe:' + me.classe + '+' + me.ct)); }
  function horPeutDeposer(me, h){ return me.coord || (h.type === 'prof' ? h.id === me.mail : h.type === 'combi' ? isProfOf(me, h.tp) || isProfOf(me, h.ct) : isProfOf(me, h.id)); }
  function horPourMoi(me){ var H = horaires(), o = {}; Object.keys(H).forEach(function(c){ if (horVisible(me, c)) o[c] = H[c]; }); return o; }
  function horEcrire(c, data, n0, by){   // pas de suppression de lignes : les morceaux en trop sont vidés
    var n = Math.ceil(data.length / HOR_CH);
    for (var k = 0; k < Math.max(n, n0 || 0); k++) D().set('hor:' + c + ':' + k, { d: k < n ? data.slice(k * HOR_CH, (k + 1) * HOR_CH) : '' }, by);
    return n;
  }
  var HORAIRE = {
    horaireSet: function(me, p){
      need(me.role === 'prof', 'Réservé aux profs.');
      var c = str(p.cible, 140), h = horCible(c); need(h, 'Horaire inconnu.');
      need(horPeutDeposer(me, h), h.type === 'prof' ? 'Tu ne peux déposer que ton propre horaire.' : 'Tu ne donnes pas cours dans cette classe.');
      var data = String(p.data || ''); need(/^data:application\/pdf;base64,/.test(data), 'Envoie un fichier PDF.');
      need(data.length <= HOR_MAX, 'PDF trop lourd : 1,5 Mo au plus.');
      var H = horaires(), old = H[c];
      var n = horEcrire(c, data, old ? old.n : 0, me.mail);
      H[c] = { nom: str(p.nom || 'horaire.pdf', 80), taille: Math.round(data.length * 3 / 4), n: n, maj: deps.now(), par: me.nom };
      put('horaires', H, me.mail); return { ok: true, h: H[c] };
    },
    horaireDel: function(me, p){
      need(me.role === 'prof', 'Réservé aux profs.');
      var c = str(p.cible, 140), h = horCible(c), H = horaires(); need(h && H[c], 'Horaire inconnu.'); need(horPeutDeposer(me, h), 'Tu ne peux pas retirer cet horaire.');
      horEcrire(c, '', H[c].n, me.mail); delete H[c]; put('horaires', H, me.mail); return { ok: true };
    },
    horaireGet: function(me, p){
      var c = str(p.cible, 140), h = horaires()[c]; need(h, 'Pas encore d’horaire.'); need(horVisible(me, c), 'Cet horaire ne t’est pas accessible.');
      var s = ''; for (var k = 0; k < h.n; k++) s += (D().get('hor:' + c + ':' + k) || {}).d || '';
      return { ok: true, data: s, nom: h.nom };
    }
  };

  var RAPPORT = {
    rapportGet: function(me, p){ var r = rapLire(me.mail, str(p.id, 30)); if (!r.pub) delete r.prof; return { ok: true, r: r }; },
    rapportSave: function(me, p){
      var id = str(p.id, 30); need(/^[A-Za-z0-9_-]{4,30}$/.test(id), 'Rapport invalide.');
      var old = D().get(rKey(me.mail, id)); need(!old || !old.remis, 'Rapport remis : il n’est plus modifiable.');
      var r = rapNettoye(p.r || {}); r.id = id; r.cree = old ? old.cree : deps.now(); r.maj = deps.now();
      if (old && old.prof) r.prof = old.prof;                      // remarques d'un rapport rendu par le prof
      if (p.remettre) { r.remis = deps.now(); r.pub = 0; }
      need(JSON.stringify(r).length <= PLAT.MAX_DOC, 'Rapport trop long.');
      rapMaj(me.mail, id, r); return { ok: true, remis: r.remis || 0, maj: r.maj };
    },
    rapportDel: function(me, p){
      var id = str(p.id, 30), r = rapLire(me.mail, id); need(!r.remis, 'Rapport remis : demande à ton prof.');
      (r.joints || []).forEach(function(j){ for (var k = 0; k < (j.n || 1); k++) D().del(rjKey(me.mail, id, j.id, k)); });
      D().del(rKey(me.mail, id)); var R = doc('rapres:' + me.mail, {}) || {}; delete R[id]; put('rapres:' + me.mail, R, me.mail);
      return { ok: true };
    },
    rapportJoindre: function(me, p){
      var id = str(p.id, 30), r = rapLire(me.mail, id); need(!r.remis, 'Rapport remis : il n’est plus modifiable.');
      var data = String(p.data || ''); need(/^(data:image\/(png|jpeg|webp);base64,|<svg)/.test(data), 'Annexe invalide.'); need(data.length <= 12 * RAP_CH, 'Image trop lourde.');
      r.joints = r.joints || []; need(r.joints.length < 8, '8 annexes au plus.');
      var j = { id: 'j' + deps.now().toString(36), t: str(p.t || 'Annexe', 80), src: str(p.src, 20), mime: data.charAt(0) === '<' ? 'image/svg+xml' : data.slice(5, data.indexOf(';')), n: Math.ceil(data.length / RAP_CH) };
      for (var k = 0; k < j.n; k++) D().set(rjKey(me.mail, id, j.id, k), { d: data.slice(k * RAP_CH, (k + 1) * RAP_CH) }, me.mail);
      r.joints.push(j); r.maj = deps.now(); rapMaj(me.mail, id, r);
      return { ok: true, joint: j };
    },
    rapportJointDel: function(me, p){
      var id = str(p.id, 30), r = rapLire(me.mail, id); need(!r.remis, 'Rapport remis : il n’est plus modifiable.');
      var j = (r.joints || []).filter(function(x){ return x.id === p.j; })[0]; need(j, 'Annexe introuvable.');
      for (var k = 0; k < (j.n || 1); k++) D().del(rjKey(me.mail, id, j.id, k));
      r.joints = r.joints.filter(function(x){ return x !== j; }); r.maj = deps.now(); rapMaj(me.mail, id, r); return { ok: true };
    },
    rapportJoint: function(me, p){      // l'image d'une annexe : la sienne, ou celle d'un élève pour un prof
      var mail = me.role === 'prof' && p.mail ? str(p.mail, 120).toLowerCase() : me.mail, id = str(p.id, 30), r = rapLire(mail, id);
      var j = (r.joints || []).filter(function(x){ return x.id === p.j; })[0]; need(j, 'Annexe introuvable.');
      return { ok: true, data: rapJoint(mail, id, j.id, j.n || 1) };
    }
  };

  var DESSIN = {
    dessinListe: function(me){
      var o = {}; D().list('dessin:' + me.mail + '|').forEach(function(r){ o[r.key.slice(('dessin:' + me.mail + '|').length)] = (r.value && r.value.maj) || 0; });
      return { ok: true, me: { mail: me.mail, nom: me.nom, role: me.role, classe: me.classe || '' }, planches: o };
    },
    dessinGet: function(me, p){
      need(Array.isArray(p.ids) && p.ids.length <= 40, 'Liste invalide.'); var o = {};
      p.ids.forEach(function(id){ var v = D().get(dKey(me.mail, str(id, 40))); if (v) o[id] = v; });
      return { ok: true, planches: o };
    },
    dessinPut: function(me, p){
      var id = str(p.id, 40), pl = p.pl; need(/^[A-Za-z0-9_-]{2,40}$/.test(id), 'Planche invalide.'); need(pl && typeof pl === 'object' && Array.isArray(pl.entites), 'Planche invalide.');
      var n = JSON.stringify(pl).length; if (n > PLAT.MAX_DOC) throw err('size', 'Planche trop grande pour être enregistrée en ligne (' + Math.round(n / 1000) + ' 000 caractères) : elle reste dans ce navigateur.');
      D().set(dKey(me.mail, id), pl, me.mail);
      var R = doc('dessinres:' + me.mail, {}) || {}; R[id] = dResume(pl);
      if (JSON.stringify(R).length > PLAT.MAX_DOC) { var ks = Object.keys(R).sort(function(a, b){ return (R[a].maj || 0) - (R[b].maj || 0); }); while (ks.length && JSON.stringify(R).length > PLAT.MAX_DOC) { var k = ks.shift(); if (!R[k].cat && !R[k].ex && k !== id) delete R[k]; else break; } }
      put('dessinres:' + me.mail, R, me.mail);
      return { ok: true, maj: R[id].maj };
    },
    dessinDel: function(me, p){
      var id = str(p.id, 40); D().del(dKey(me.mail, id));
      var R = doc('dessinres:' + me.mail, null); if (R && R[id]) { delete R[id]; put('dessinres:' + me.mail, R, me.mail); }
      return { ok: true };
    },
    /* Cotation des perspectives retouchée par un prof (« cotes:<id pièce> ») : lue par tout le monde au démarrage de l'atelier.
       { objs: [...] } remplace la cotation automatique ; { auto: 1 } revient à l'automatique. */
    cotesGet: function(me){
      var o = {}; store.list('cotes:').forEach(function(r){ o[r.key.slice(6)] = r.value; });
      return { ok: true, cotes: o };
    },
    cotesSet: function(me, p){
      need(me.role === 'prof', 'Réservé aux enseignants.');
      var id = str(p.id, 40); need(/^[A-Za-z0-9_-]{2,40}$/.test(id), 'Pièce invalide.');
      if (p.auto) { put('cotes:' + id, { auto: 1, maj: deps.now() }, me.mail); return { ok: true }; }
      need(Array.isArray(p.objs) && p.objs.length <= 80, 'Cotation invalide.');
      var objs = p.objs.filter(function(o){ return o && typeof o === 'object' && ['q', 'r', 'x', 'a', 'v'].indexOf(o.t) >= 0; });
      need(JSON.stringify(objs).length <= 30000, 'Cotation trop grande.');
      put('cotes:' + id, { objs: objs, maj: deps.now() }, me.mail); return { ok: true };
    }
  };
  function nameOf(mail){
    var parts = mail.split('@')[0].replace(/\.student\d*$/, '').split('.');
    return parts.map(function(w){ return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  }

  /* ---------- utilitaires ---------- */
  function need(cond, msg){ if (!cond) throw err('bad', msg || 'Requête invalide.'); }
  function str(v, max){ v = v == null ? '' : String(v); return v.slice(0, max || 2000); }
  function listDocs(prefix){ var o = {}; store.list(prefix).forEach(function(r){ o[r.key.slice(prefix.length)] = r.value; }); return o; }
  /* ---------- évaluations formatives et corrigés (annexes H et I) ----------
     Stockés dans le classeur sous « fcor:<chapitre> » = {ch, titre, ev, cor}. Ils ne sont PAS dans le code public.
     Un élève voit l'évaluation et le corrigé d'un chapitre quand son évaluation est terminée :
     note encodée par un prof (carnet, évaluation « F<chapitre> »), ou évaluation passée dans la plateforme (2.3). */
  function fcorDone(mail){
    var done = {}, suf = '|' + mail;
    store.list('notes:').forEach(function(r){
      var o = (r.value && r.value.over) || {};
      Object.keys(o).forEach(function(k){ if (k.slice(-suf.length) === suf && k.charAt(0) === 'F' && o[k] !== '') done[k.slice(1, -suf.length)] = true; });
    });
    var pr = doc('prog:' + mail, null); if (pr && pr.test && pr.test.submitted) done['2.3'] = true;
    return done;
  }
  function fcorList(me){
    var done = me.role === 'eleve' ? fcorDone(me.mail) : null;
    return store.list('fcor:').map(function(r){ var v = r.value || {}; return { ch: v.ch, titre: v.titre, ok: !done || !!done[v.ch] }; })
      .sort(function(a, b){ var x = String(a.ch).split('.'), y = String(b.ch).split('.'); return (x[0] - y[0]) || (x[1] - y[1]); });
  }
  function fcorGet(me, p){
    var ch = str(p.ch, 10), v = doc('fcor:' + ch, null); need(v, 'Évaluation inconnue.');
    if (me.role === 'eleve') need(fcorDone(me.mail)[ch], 'Le corrigé s’ouvrira quand ton évaluation ' + ch + ' sera terminée.');
    return { ok: true, fcor: v };
  }
  function isProfOf(me, cl){ return me.coord || doc('affect', []).some(function(a){ return a.cl === cl && a.profs.indexOf(me.nom) >= 0; }); }

  /* ---------- bilans (évaluations en ligne verrouillées) ----------
     « bilan:<id> » = la définition (énoncés, emplacements des dessins, réponses) : jamais dans le code public.
     « bilanouv » = { '<id>|<classe>': date d'ouverture } : le prof déverrouille pour sa classe.
     « bilanrep:<id>|<mail> » = la copie de l'élève { d, remis, note:{pts, com, at, by}, pub }.
     L'élève ne reçoit jamais les réponses ; il voit sa note et la correction quand le prof publie. */
  function bilanMeta(){ return store.list('bilan:').map(function(r){ var v = r.value || {}; return { id: v.id, titre: v.titre, course: v.course, kind: v.kind || 'bilan', ch: v.ch || '' }; }); }
  function bilanOuvert(id, me){ var O = doc('bilanouv', {}), el = doc('eleve:' + me.mail, {}) || {};
    return !!(O[id + '|' + el.classe] || (el.ct && O[id + '|' + el.ct])); }
  function bilanEleve(def, pub){          // la définition sans les réponses (avec, une fois la note publiée)
    var d = JSON.parse(JSON.stringify(def));
    (d.ex || []).forEach(function(x){ (x.res || []).forEach(function(r){ if (!pub) { delete r.ans; delete r.tol; delete r.alt; } }); if (!pub) { delete x.place; delete x.cor; } });
    return d;
  }
  function bilanRepKey(id, mail){ return 'bilanrep:' + id + '|' + mail; }
  function bilanData(d){                  // la copie envoyée par l'élève, nettoyée et bornée
    var o = {}; if (!d || typeof d !== 'object') return o;
    Object.keys(d).slice(0, 40).forEach(function(k){ var x = d[k] || {}, y = {};
      ['d', 'i', 'f', 's'].forEach(function(c){ y[c] = str(x[c], c === 's' ? 1500 : 400); });
      y.r = (Array.isArray(x.r) ? x.r : []).slice(0, 12).map(function(v){ return str(v, 40); });
      y.pl = {}; if (x.pl && typeof x.pl === 'object') Object.keys(x.pl).slice(0, 20).forEach(function(s){ y.pl[str(s, 4)] = Number(x.pl[s]); });
      o[str(k, 4)] = y; });
    return o;
  }

  /* ---------- démarrage : tout ce qu'il faut à l'écran ---------- */
  function boot(me){
    if (me.role === 'invite') {
      var pd = doc('pdfs', {}), pdfs = {};
      Object.keys(pd).forEach(function(k){ if (!/prof|cor|eval/i.test(k)) pdfs[k] = pd[k]; });   // seulement les versions élèves
      var mp0 = doc('profprog:' + me.mail, null);
      return { me: me, cfg: { open: true }, modes: {}, affect: [], pdfs: pdfs, ouv: {}, stage: { periodes: null, lieux: [] }, bilans: [], fcor: [], classesPerso: classesPerso(),
        myProg: mp0 && mp0.annee === anneeSco(deps.now()) ? mp0.prog : null };
    }
    var out = { me: me, cfg: { open: cfg().open !== false }, modes: doc('modes', {}), affect: doc('affect', []), pdfs: doc('pdfs', {}), ouv: doc('ouv', {}), classesPerso: classesPerso() };
    out.stage = { periodes: doc('stage:periodes', null), lieux: doc('stage:lieux', []) };
    out.horaires = horPourMoi(me);
    if (me.role === 'eleve') {
      var el = doc('eleve:' + me.mail, null);
      if (el) { el.last = deps.now(); put('eleve:' + me.mail, el, me.mail); }
      out.prog = doc('prog:' + me.mail, null);
      out.stage.mine = {}; out.stage.journal = {};
      store.list('stage:aff:').forEach(function(r){ var a = r.value && r.value[me.mail]; if (a) out.stage.mine[r.key.slice(10)] = a; });
      store.list('journal:').forEach(function(r){ var k = r.key.slice(8), i = k.lastIndexOf('|'); if (k.slice(i + 1) === me.mail) out.stage.journal[k.slice(0, i)] = r.value; });
      out.stage.lieux = out.stage.lieux.filter(function(l){ return Object.keys(out.stage.mine).some(function(k){ return out.stage.mine[k].lieu === l.id; }); });
      out.stage.tel = (doc('stage:tel', {}))[me.mail] || '';
      out.fcor = fcorList(me);
      out.rapports = doc('rapres:' + me.mail, {}) || {};
      out.bilans = bilanMeta().map(function(b){ var R = doc(bilanRepKey(b.id, me.mail), null) || {};
        b.open = bilanOuvert(b.id, me); b.remis = R.remis || 0; b.pub = R.pub || 0; return b; });
      return out;
    }
    out.profs = profs(); out.access = { open: cfg().open !== false, blocked: cfg().blocked || [] };
    out.eleves = listDocs('eleve:');
    out.progs = listDocs('prog:');
    out.periodes = doc('periodes', null);
    out.evals = listDocs('evals:');
    out.notes = listDocs('notes:');
    out.som = doc('som', {});
    out.signal = doc('signal', []);
    out.stage.aff = listDocs('stage:aff:');
    out.stage.tel = doc('stage:tel', {});
    out.stage.journal = listDocs('journal:');
    out.fcor = fcorList(me);
    out.bilans = bilanMeta(); out.bilanouv = doc('bilanouv', {});
    out.dessins = listDocs('dessinres:'); out.rapports = listDocs('rapres:');
    if (me.coord) out.invites = invites().map(function(x){ var y = {}; Object.keys(x).forEach(function(k){ if (k !== 'h') y[k] = x[k]; }); return y; });
    var mp = doc('profprog:' + me.mail, null);                 // la progression du prof dans les capsules, remise à zéro chaque année scolaire
    out.myProg = mp && mp.annee === anneeSco(deps.now()) ? mp.prog : null;
    return out;
  }

  /* ---------- actions élève ---------- */
  var ELEVE = {
    setClasse: function(me, p){
      need(classesEleve().indexOf(p.classe) >= 0, 'Classe inconnue.');
      var el = doc('eleve:' + me.mail, null);
      need(!el || !el.classe, 'Ta classe est déjà choisie : demande à ton professeur pour la changer.');
      put('eleve:' + me.mail, { mail: me.mail, nom: me.nom, classe: p.classe, first: deps.now(), last: deps.now() }, me.mail);
      return { ok: true };
    },
    saveProg: function(me, p){
      need(p.prog && typeof p.prog === 'object', 'Progression manquante.');
      var old = doc('prog:' + me.mail, {}) || {}, n = p.prog;
      n.banc = !!old.banc;                                  // validé par le prof uniquement
      n.atel = old.atel || {};                              // points « à l'atelier » : cochés par le prof uniquement
      var ot = old.test || {}, nt = n.test || {};
      if (nt.submitted && ot.submitted && nt.sid && nt.sid === ot.sid) { nt.open = ot.open || {}; }  // notes du prof conservées
      else if (nt.submitted) { nt.open = {}; }
      n.test = nt; n.maj = deps.now();
      put('prog:' + me.mail, n, me.mail);
      return { ok: true, open: nt.open || {}, banc: n.banc, atel: n.atel };
    },
    journal: function(me, p){
      var per = str(p.per, 40), date = str(p.date, 10); need(/^\d{4}-\d{2}-\d{2}$/.test(date), 'Date invalide.');
      var k = 'journal:' + per + '|' + me.mail, J = doc(k, {}), e = J[date] || {};
      ['pres','h','act','appr','motif','just'].forEach(function(f){ if (p.f && f in p.f) e[f] = str(p.f[f], 3000); });
      e.vu = false; e.maj = deps.now(); J[date] = e; put(k, J, me.mail);
      return { ok: true, entry: e };
    },
    setTel: function(me, p){ var t = doc('stage:tel', {}); t[me.mail] = str(p.tel, 30); put('stage:tel', t, me.mail); return { ok: true }; },
    /* l'élève encode lui-même son entreprise de stage : elle est ajoutée au carnet d'adresses (à vérifier par un prof) et lui est attribuée */
    addLieu: function(me, p){
      var per = str(p.per, 40); need(/^[\w-]+$/.test(per), 'Stage inconnu.');
      var el = doc('eleve:' + me.mail, null); need(el && el.classe, 'Choisis d’abord ta classe.');
      var k = 'stage:aff:' + per, A = doc(k, {}), a = A[me.mail] || {};
      var L = doc('stage:lieux', []), cur = a.lieu ? L.filter(function(l){ return l.id === a.lieu; })[0] : null;
      need(!a.lieu || (cur && cur.by === me.mail && cur.verif), 'Ton lieu de stage est déjà encodé par ton professeur : demande-lui pour le changer.');
      var f = p.lieu || {}, v = {};
      LIEU_F.forEach(function(x){ v[x] = str(f[x], x === 'adresse' ? 200 : 120).trim(); });
      need(v.nom.length >= 2, 'Indique le nom de l’entreprise.'); need(v.localite.length >= 2, 'Indique la localité.');
      need(v.tuteur.length >= 2, 'Indique le nom de ton tuteur.'); need(v.tel || v.mail, 'Indique au moins un téléphone ou une adresse mail de l’entreprise.');
      var same = L.filter(function(l){ return norm(l.nom) === norm(v.nom) && norm(l.localite) === norm(v.localite) && (!cur || l.id !== cur.id); })[0];
      var note = 'Ajouté par ' + me.nom + ' (élève) — à vérifier', id, lieu;
      if (same) {                                              // entreprise déjà connue : on la réutilise telle quelle
        id = same.id; lieu = same;
        if (cur && !lieuUsed(cur.id, per, me.mail)) L = L.filter(function(l){ return l.id !== cur.id; });
      } else if (cur) {                                        // l'élève corrige sa propre fiche, pas encore vérifiée
        LIEU_F.forEach(function(x){ cur[x] = v[x]; }); cur.note = note; id = cur.id; lieu = cur;
      } else {
        var fl = el.classe.slice(1); fl = (fl === 'eqem' || fl === 'eqmm') ? [fl] : ['eqem', 'eqmm'];
        id = 'l' + deps.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
        lieu = { id: id, fil: fl, note: note, by: me.mail, verif: true };
        LIEU_F.forEach(function(x){ lieu[x] = v[x]; });
        need(L.length < 300, 'Le carnet d’adresses est plein : demande à ton professeur.');
        L.push(lieu);
      }
      put('stage:lieux', L, me.mail);
      a.lieu = id; A[me.mail] = a; put(k, A, me.mail);
      return { ok: true, lieu: lieu };
    },
    fcor: fcorGet,
    bilan: function(me, p){
      var id = str(p.id, 40), def = doc('bilan:' + id, null); need(def, 'Bilan inconnu.');
      var R = doc(bilanRepKey(id, me.mail), null) || {};
      need(bilanOuvert(id, me) || R.pub, 'Ce bilan est verrouillé : ton prof l’ouvrira le moment venu.');
      var pub = !!R.pub;
      return { ok: true, def: bilanEleve(def, pub), rep: { d: R.d || {}, remis: R.remis || 0, pub: R.pub || 0, note: pub ? R.note || null : null } };
    },
    bilanSave: function(me, p){
      var id = str(p.id, 40); need(doc('bilan:' + id, null), 'Bilan inconnu.'); need(bilanOuvert(id, me), 'Ce bilan est verrouillé.');
      var k = bilanRepKey(id, me.mail), R = doc(k, null) || {}; need(!R.remis, 'Ta copie est déjà remise.');
      if (p.d) R.d = bilanData(p.d);
      if (p.sortie && typeof p.sortie === 'object') {      // l'élève a quitté la page pendant l'évaluation : on le note, le prof le voit
        R.sorties = (R.sorties || []).concat([{ t: Number(p.sortie.t) || deps.now(), dur: Math.max(0, Math.round(Number(p.sortie.dur) || 0)), quoi: str(p.sortie.quoi, 20) }]).slice(-60);
      }
      R.maj = deps.now(); if (p.remettre) R.remis = deps.now();
      put(k, R, me.mail); return { ok: true, remis: R.remis || 0 };
    }
  };
  var LIEU_F = ['nom', 'adresse', 'localite', 'secteur', 'tuteur', 'tel', 'mail'];
  function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
  /* ce lieu est-il attribué à quelqu'un d'autre que (per, mail) ? */
  function lieuUsed(id, per, mail){
    return store.list('stage:aff:').some(function(r){ var P = r.value || {}, pk = r.key.slice(10);
      return Object.keys(P).some(function(m){ return P[m] && P[m].lieu === id && !(pk === per && m === mail); }); });
  }

  /* année scolaire « 2026-2027 » : elle change le 15 août, avant la rentrée de fin août */
  function anneeSco(t){ var d = new Date(t), y = d.getUTCFullYear(), m = d.getUTCMonth();
    return (m > 7 || (m === 7 && d.getUTCDate() >= 15)) ? y + '-' + (y + 1) : (y - 1) + '-' + y; }

  /* ---------- actions prof ---------- */
  var PROF = {
    /* le prof qui fait les capsules (aperçu élève) retrouve où il s'est arrêté ; rien ne va dans le suivi ni dans le carnet */
    rapportProf: function(me, p){ return { ok: true, r: rapLire(str(p.mail, 120).toLowerCase(), str(p.id, 30)) }; },
    rapportNoter: function(me, p){
      var mail = str(p.mail, 120).toLowerCase(), id = str(p.id, 30), r = rapLire(mail, id);
      if (p.rendre) { r.remis = 0; r.pub = 0; rapMaj(mail, id, r); return { ok: true }; }      // rendu à l'élève pour qu'il le complète
      var q = p.prof || {};
      r.prof = { remarques: str(q.remarques, 3000), comp: {}, criteres: (Array.isArray(q.criteres) ? q.criteres : []).slice(0, 12).map(function(c){ return [str(c[0], 200), c[1] === '' || c[1] == null ? '' : +c[1], c[2] === '' || c[2] == null ? '' : +c[2]]; }),
        total: q.total === '' || q.total == null ? '' : Math.max(0, Math.min(100, +q.total)), at: deps.now(), by: me.nom };
      Object.keys(q.comp || {}).slice(0, 30).forEach(function(k){ if (['NA', 'EV', 'ATT', ''].indexOf(q.comp[k]) >= 0) r.prof.comp[str(k, 4)] = q.comp[k]; });
      if ('pub' in p) r.pub = p.pub ? deps.now() : 0;
      rapMaj(mail, id, r); return { ok: true };
    },
    dessinRes: function(me){ return { ok: true, dessins: listDocs('dessinres:'), rapports: listDocs('rapres:') }; },   // relu par le carnet de cotes (en direct)
    dessinVoir: function(me, p){
      var v = D().get(dKey(str(p.mail, 120).toLowerCase(), str(p.id, 40))); need(v, 'Planche introuvable.');
      return { ok: true, pl: v };
    },
    saveMyProg: function(me, p){
      need(p.prog && typeof p.prog === 'object', 'Progression manquante.');
      var n = p.prog; n.maj = deps.now();
      put('profprog:' + me.mail, { annee: anneeSco(deps.now()), prog: n }, me.mail);
      return { ok: true };
    },
    grade: function(me, p){
      var k = 'prog:' + str(p.mail, 120), pr = doc(k, null); need(pr && pr.test && pr.test.submitted, 'Pas d’évaluation à corriger.');
      var v = +p.v; need(v >= 0 && v <= 20, 'Note invalide.');
      pr.test.open = pr.test.open || {}; pr.test.open[str(p.q, 10)] = v; put(k, pr, me.mail); return { ok: true };
    },
    /* point « à l'atelier » d'un chapitre, validé par un prof de l'élève (classe ou groupe de CT) */
    setAtelier: function(me, p){
      var mail = str(p.mail, 120), k = str(p.k, 20); need(/^[\w.-]+$/.test(k), 'Point inconnu.');
      var el = doc('eleve:' + mail, null); need(el, 'Élève inconnu.');
      need(isProfOf(me, el.classe) || (el.ct && isProfOf(me, el.ct)), 'Tu ne donnes pas cours à cet élève.');
      var key = 'prog:' + mail, pr = doc(key, {}) || {}; pr.atel = pr.atel || {};
      if (p.v) pr.atel[k] = deps.now(); else delete pr.atel[k];
      put(key, pr, me.mail); return { ok: true };
    },
    setBanc: function(me, p){ var k = 'prog:' + str(p.mail, 120), pr = doc(k, {}) || {}; pr.banc = !!p.v; put(k, pr, me.mail); return { ok: true }; },
    setEleveClasse: function(me, p){
      need(classesEleve().indexOf(p.classe) >= 0, 'Classe inconnue.');
      var k = 'eleve:' + str(p.mail, 120), el = doc(k, null); need(el, 'Élève inconnu.');
      el.classe = p.classe; if (!/^3qem/.test(p.classe)) delete el.ct; put(k, el, me.mail); return { ok: true };
    },
    /* groupe de CT d'un élève de 3QEM ('' = à placer) */
    setEleveCt: function(me, p){
      var ct = str(p.ct, 20); need(ct === '' || PLAT.CT.indexOf(ct) >= 0, 'Groupe inconnu.');
      var k = 'eleve:' + str(p.mail, 120), el = doc(k, null); need(el, 'Élève inconnu.');
      need(/^3qem/.test(el.classe || ''), 'Les groupes de CT ne concernent que les 3QEM.');
      if (ct) el.ct = ct; else delete el.ct; put(k, el, me.mail); return { ok: true };
    },
    setEvals: function(me, p){ need(Array.isArray(p.evals), 'Liste invalide.'); put('evals:' + str(p.key, 60), p.evals.slice(0, 80), me.mail); return { ok: true }; },
    setNote: function(me, p){
      var k = 'notes:' + str(p.key, 60), N = doc(k, { over: {}, adj: {}, locked: {} });
      if (p.kind === 'over') { var kk = str(p.ev, 30) + '|' + str(p.mail, 120); if (p.v === '' || p.v == null) delete N.over[kk]; else N.over[kk] = str(p.v, 10); }
      else if (p.kind === 'adj') { var ka = str(p.per, 30) + '|' + str(p.mail, 120); if (p.v === '' || p.v == null) delete N.adj[ka]; else N.adj[ka] = str(p.v, 10); }
      else if (p.kind === 'lock') { N.locked[str(p.per, 30)] = !!p.v; }
      else need(false);
      put(k, N, me.mail); return { ok: true };
    },
    setSom: function(me, p){ var S = doc('som', {}); S[str(p.mail, 120) + '|' + str(p.uaa, 10)] = str(p.v, 20); put('som', S, me.mail); return { ok: true }; },
    setPeriodes: function(me, p){ need(Array.isArray(p.periodes) && p.periodes.length, 'Au moins une période.'); put('periodes', p.periodes.slice(0, 12), me.mail); return { ok: true }; },
    setStagePeriodes: function(me, p){ need(Array.isArray(p.periodes), 'Liste invalide.'); put('stage:periodes', p.periodes.slice(0, 20), me.mail); return { ok: true }; },
    /* la liste envoyée par le prof remplace le carnet, sauf les lieux attribués à un élève qui n'y figurent pas
       (ajoutés par un élève pendant que la page du prof était ouverte) */
    setLieux: function(me, p){
      need(Array.isArray(p.lieux), 'Liste invalide.');
      var inc = p.lieux.slice(0, 300), ids = {}; inc.forEach(function(l){ if (l) ids[l.id] = 1; });
      var cur = doc('stage:lieux', []), extra = cur.filter(function(l){ return !ids[l.id] && lieuUsed(l.id, '', ''); });
      inc = inc.concat(extra); put('stage:lieux', inc, me.mail);
      return { ok: true, lieux: inc, added: extra.length };
    },
    stageAff: function(me, p){
      var k = 'stage:aff:' + str(p.per, 40), A = doc(k, {}), m = str(p.mail, 120), a = A[m] || {};
      need(['lieu','conv','visite','app','prof'].indexOf(p.field) >= 0, 'Champ inconnu.');
      a[p.field] = typeof p.v === 'boolean' ? p.v : str(p.v, 120); A[m] = a; put(k, A, me.mail); return { ok: true };
    },
    stageTel: function(me, p){ var t = doc('stage:tel', {}); t[str(p.mail, 120)] = str(p.tel, 30); put('stage:tel', t, me.mail); return { ok: true }; },
    journalProf: function(me, p){
      var k = 'journal:' + str(p.per, 40) + '|' + str(p.mail, 120), J = doc(k, {}), d = str(p.date, 10), e = J[d] || {};
      if ('com' in p) e.com = str(p.com, 2000); if ('vu' in p) e.vu = !!p.vu; J[d] = e; put(k, J, me.mail); return { ok: true };
    },
    signal: function(me, p){ var L = doc('signal', []); L.unshift({ cap: str(p.cap, 20), txt: str(p.txt, 1000), who: me.nom, at: deps.now() }); put('signal', L.slice(0, 200), me.mail); return { ok: true }; },
    /* chapitres ouverts pour une classe et un cours, par un prof de cette classe : {key:'4eqmm|4-elec', chaps:['2.1',…]} */
    setOuv: function(me, p){
      var key = str(p.key, 60), cl = key.split('|')[0];
      need(classesEleve().concat(PLAT.CT).indexOf(cl) >= 0, 'Classe inconnue.'); need(isProfOf(me, cl), 'Tu ne donnes pas cours dans cette classe.');
      need(Array.isArray(p.chaps), 'Liste invalide.');
      var O = doc('ouv', {}); O[key] = p.chaps.map(function(c){ return str(c, 10); }).filter(function(c){ return /^\d+\.\d+$/.test(c); }).slice(0, 60);
      put('ouv', O, me.mail); return { ok: true, chaps: O[key] };
    },
    fcor: fcorGet,
    bilanOuvrir: function(me, p){
      var id = str(p.id, 40), cl = str(p.cl, 20); need(doc('bilan:' + id, null), 'Bilan inconnu.');
      need(classesEleve().concat(PLAT.CT).indexOf(cl) >= 0, 'Classe inconnue.'); need(isProfOf(me, cl), 'Tu ne donnes pas cours dans cette classe.');
      var O = doc('bilanouv', {}); if (p.open) O[id + '|' + cl] = deps.now(); else delete O[id + '|' + cl];
      put('bilanouv', O, me.mail); return { ok: true, ouv: O };
    },
    bilanCopies: function(me, p){
      var id = str(p.id, 40), def = doc('bilan:' + id, null); need(def, 'Bilan inconnu.');
      return { ok: true, def: def, reps: listDocs('bilanrep:' + id + '|') };
    },
    bilanReps: function(me, p){             // toutes les copies des évaluations d'un cours (Suivi, carnet)
      var co = str(p.course, 40), out = {};
      store.list('bilan:').forEach(function(r){ var v = r.value || {}; if (v.course === co) out[v.id] = listDocs('bilanrep:' + v.id + '|'); });
      return { ok: true, reps: out };
    },
    bilanNoter: function(me, p){
      var id = str(p.id, 40), mail = str(p.mail, 120), k = bilanRepKey(id, mail), R = doc(k, null); need(R, 'Pas de copie pour cet élève.');
      var el = doc('eleve:' + mail, {}) || {}; need(isProfOf(me, el.classe) || (el.ct && isProfOf(me, el.ct)), 'Cet élève n’est pas dans ta classe.');
      if (p.rouvrir) { R.remis = 0; R.pub = 0; }
      else {
        var pts = {}; if (p.pts && typeof p.pts === 'object') Object.keys(p.pts).slice(0, 40).forEach(function(x){ var v = Number(p.pts[x]); if (isFinite(v)) pts[str(x, 4)] = v; });
        R.note = { pts: pts, com: str(p.com, 1000), at: deps.now(), by: me.nom };
        if ('pub' in p) R.pub = p.pub ? deps.now() : 0;
      }
      put(k, R, me.mail); return { ok: true, rep: R };
    },
    setPdf: function(me, p){ var P = doc('pdfs', {}); var c = str(p.course, 40); if (!p.url) delete P[c]; else P[c] = { url: str(p.url, 500), name: str(p.name, 120) }; put('pdfs', P, me.mail); return { ok: true }; }
  };

  /* ---------- actions coordinateur ---------- */
  var COORD = {
    setProfs: function(me, p){
      need(Array.isArray(p.profs), 'Liste invalide.');
      var L = p.profs.map(function(x){ return { nom: str(x.nom, 60), mail: str(x.mail, 120).toLowerCase(), role: x.role === 'Coordinateur' ? 'Coordinateur' : 'Professeur' }; })
        .filter(function(x){ return x.mail.slice(-(PLAT.DOMAIN.length + 1)) === '@' + PLAT.DOMAIN && !/\.student\d*@/.test(x.mail); });
      need(L.some(function(x){ return x.role === 'Coordinateur'; }), 'Il faut garder au moins un coordinateur.');
      put('profs', L, me.mail); return { ok: true };
    },
    /* classes créées dans Accès : la liste complète à chaque fois ; une classe retirée ne doit plus avoir d'élèves */
    setClassesPerso: function(me, p){
      need(Array.isArray(p.classes) && p.classes.length <= 30, 'Liste invalide.');
      var avant = classesPerso(), L = [], vus = {}, noms = {};
      PLAT.CLASSES.concat(PLAT.CT).forEach(function(id){ noms[String(PLAT.NOMS[id] || id).toLowerCase()] = 1; });
      p.classes.forEach(function(c){
        var nom = str(c && c.nom, 40).replace(/^\s+|\s+$/g, ''); need(nom, 'Donne un nom à la classe.');
        need(!noms[nom.toLowerCase()], 'La classe « ' + nom + ' » existe déjà.'); noms[nom.toLowerCase()] = 1;
        var modele = str(c.modele || '', 20); need(modele === '' || PLAT.CLASSES.indexOf(modele) >= 0, 'Classe modèle inconnue.');
        var id = str(c.id || '', 30);
        if (!avant.some(function(x){ return x.id === id; })) {
          var base = 'x-' + (nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 16) || 'classe'), k = 2;
          id = base; while (vus[id] || avant.some(function(x){ return x.id === id; }) || p.classes.some(function(y){ return y && y.id === id; })) id = base + (k++);
        }
        need(!vus[id], 'Classe en double.'); vus[id] = 1;
        L.push({ id: id, nom: nom, modele: modele });
      });
      avant.forEach(function(c){
        if (vus[c.id]) return;
        var n = store.list('eleve:').filter(function(r){ return (r.value || {}).classe === c.id; }).length;
        need(!n, 'La classe « ' + c.nom + ' » a encore ' + n + ' élève' + (n > 1 ? 's' : '') + ' : change d’abord leur classe.');
      });
      put('classesPerso', L, me.mail); return { ok: true, classes: L };
    },
    /* inscrire d'un coup des élèves connus d'une app (ex. la classe Temps T du Banc) : ils apparaissent tout de suite
       dans la plateforme (Suivi, carnet), sans attendre leur première connexion. Un élève déjà inscrit garde sa classe. */
    inscrireEleves: function(me, p){
      var cl = str(p.classe, 30); need(classesEleve().indexOf(cl) >= 0, 'Classe inconnue.');
      need(Array.isArray(p.mails) && p.mails.length <= 200, 'Liste invalide.');
      var n = 0, deja = 0, refus = 0;
      p.mails.forEach(function(m){
        m = str(m, 120).toLowerCase();
        if (!/^[^@\s]+\.student\d*@/.test(m) || m.slice(-(PLAT.DOMAIN.length + 1)) !== '@' + PLAT.DOMAIN) { refus++; return; }
        var k = 'eleve:' + m, el = doc(k, null);
        if (el && el.classe) { deja++; return; }
        put(k, { mail: m, nom: nameOf(m), classe: cl, first: deps.now(), last: 0, par: me.mail }, me.mail); n++;
      });
      return { ok: true, n: n, deja: deja, refus: refus };
    },
    setAffect: function(me, p){ need(Array.isArray(p.affect), 'Liste invalide.'); put('affect', p.affect.filter(function(a){ return a && a.cl && a.c && a.profs && a.profs.length; }), me.mail); return { ok: true }; },
    setModes: function(me, p){ put('modes', p.modes || {}, me.mail); return { ok: true }; },
    setFcor: function(me, p){
      var L = Array.isArray(p.list) ? p.list : [p];
      L.forEach(function(x){
        var ch = str(x.ch, 10); need(/^\d+\.\d+$/.test(ch), 'Chapitre invalide.');
        if (x.del) { store.del('fcor:' + ch); return; }
        put('fcor:' + ch, { ch: ch, titre: str(x.titre, 200), ev: str(x.ev, 20000), cor: str(x.cor, 20000) }, me.mail);
      });
      return { ok: true, n: L.length };
    },
    bilanSet: function(me, p){
      var d = p.def; need(d && typeof d === 'object' && /^[a-z0-9-]{3,40}$/.test(d.id || ''), 'Définition invalide.');
      need(Array.isArray(d.ex) && d.ex.length, 'Aucun exercice.');
      if (p.del) { store.del('bilan:' + d.id); return { ok: true }; }
      put('bilan:' + d.id, d, me.mail); return { ok: true, n: d.ex.length };
    },
    inviteSet: function(me, p){
      var x = p.inv || {}, L = invites(), id = str(x.id, 20);
      var v = L.filter(function(y){ return y.id === id; })[0];
      if (!v) { need(/^[a-z0-9]{4,20}$/.test(id), 'Identifiant invalide.'); need(x.code, 'Code manquant.'); v = { id: id, cree: deps.now(), par: me.nom, actif: true }; L.push(v); }
      if ('nom' in x) { v.nom = str(x.nom, 80).trim(); need(v.nom, 'Nom manquant.'); }
      if ('org' in x) v.org = str(x.org, 120);
      if ('mail' in x) v.mail = str(x.mail, 120).toLowerCase();
      if ('type' in x) v.type = INV_TYPES.indexOf(x.type) >= 0 ? x.type : 'invite';
      if ('expire' in x) v.expire = +x.expire || 0;
      if ('actif' in x) v.actif = !!x.actif;
      if (x.code) { need(/^[A-Za-z0-9_-]{16,64}$/.test(String(x.code)), 'Code invalide.'); v.h = deps.hmac('inv.' + x.code); v.lien = deps.now(); }
      need(L.length <= 200, 'Trop d’invitations.');
      put('invites', L, me.mail); return { ok: true };
    },
    inviteDel: function(me, p){ put('invites', invites().filter(function(x){ return x.id !== p.id; }), me.mail); store.del('profprog:invite:' + str(p.id, 20)); return { ok: true }; },
    setAccess: function(me, p){ var c = cfg(); if ('open' in p) c.open = !!p.open; if (Array.isArray(p.blocked)) c.blocked = p.blocked.map(function(x){ return String(x).toLowerCase(); }); put('cfg', c, me.mail); return { ok: true }; }
  };

  /* =========================================================
     GMAO — pannes sur les machines des ateliers (cartes relais Waveshare)
     « gmao:cfg »      = { ateliers:[{id, nom}], machines:[{id, nom, at, poste, ip, port, mode, nb, actif}] }   (nb = relais de la carte)
     « gmao:cat:<id> » = catalogue de pannes d'une machine { relais:[{n, nom, type, symptome, organe, niveau, actif}], composants:[...] }
     « gmao:rep:<cl> » = répartition d'une classe sur les postes { at, postes:{ <machine>:[mails] }, maj, by }
     « gmao:ot:<n> »   = un ordre de travail ; « gmao:seq » = dernier numéro ; « gmao:test » = pannes de test { <machine>:{ <relais>:'on'|'int' } }
     Les ordres envoyés aux cartes (« cmd ») et l'état renvoyé par l'agent du PC de l'atelier (« agent ») ne passent PAS
     par le Google Sheet : deps.live (propriétés du script), lu et écrit sans verrou, pour ne pas ralentir la plateforme.
     Type de panne : 'nf' = coupure (contact NF en série), 'no' = court-circuit (contact NO en parallèle), 'int' = faux contact.
     ========================================================= */
  var GM_TYPES = ['nf', 'no', 'int'], GM_NBS = [8, 16, 30, 32], GM_NB = 32;   // nombre de relais d'une carte (8, 16, 30 ou 32)
  var LIVE = deps.live || { get: function(k){ return store.get('live:' + k); }, set: function(k, v){ store.set('live:' + k, v, 'live'); } };
  function gmCfg(){ var c = doc('gmao:cfg', null) || {}; return { ateliers: c.ateliers || [], machines: c.machines || [] }; }
  function gmMachine(id){ return gmCfg().machines.filter(function(m){ return m.id === id; })[0] || null; }
  function gmNbDe(m){ return m && GM_NBS.indexOf(+m.nb) >= 0 ? +m.nb : 16; }
  function gmCat(id){ var c = doc('gmao:cat:' + id, null) || {}; return { relais: c.relais || [], composants: c.composants || [] }; }
  function gmOts(){ return store.list('gmao:ot:').map(function(r){ return r.value; }).filter(Boolean); }
  function gmOt(n){ var o = doc('gmao:ot:' + (+n), null); need(o, 'Ordre de travail introuvable.'); return o; }
  function gmNorm(s){ return norm(s); }
  /* ce que l'agent doit appliquer : pannes des OT ouverts + pannes de test, carte par carte */
  function gmLive(){
    var cfg = gmCfg(), T = doc('gmao:test', {}) || {}, cartes = {};
    cfg.machines.forEach(function(m){ if (m.ip) cartes[m.id] = { ip: m.ip, port: +m.port || 4196, mode: m.mode === 'tcp' ? 'tcp' : 'rtu', nb: gmNbDe(m), bits: [], inter: [] }; });
    function pose(mid, n, type){ var c = cartes[mid]; if (!c || !(n >= 1 && n <= c.nb)) return;
      if (type === 'int') { if (c.inter.indexOf(n) < 0) c.inter.push(n); } else if (c.bits.indexOf(n) < 0) c.bits.push(n); }
    gmOts().forEach(function(o){ if (o.statut === 'ouvert') pose(o.mid, o.rel, o.type); });
    Object.keys(T).forEach(function(mid){ Object.keys(T[mid] || {}).forEach(function(n){ pose(mid, +n, T[mid][n] === 'int' ? 'int' : 'on'); }); });
    LIVE.set('cmd', { rev: deps.now(), cartes: cartes });
  }
  function gmRev(){ var c = LIVE.get('cmd'); return c && c.rev || 0; }
  /* ce qu'un élève voit de son OT : jamais l'organe à trouver */
  function gmOtEleve(o){
    var x = JSON.parse(JSON.stringify(o)), cat = gmCat(o.mid), L = {};
    cat.relais.forEach(function(r){ if (r.organe) L[r.organe] = 1; }); cat.composants.forEach(function(c){ if (c) L[c] = 1; });
    x.choix = Object.keys(L).sort(function(a, b){ return a.localeCompare(b, 'fr'); });
    x.noms = (o.eleves || []).map(nameOf);
    if (o.statut === 'ouvert') { delete x.organe; delete x.nom; }
    delete x.vu; return x;
  }
  function gmPropre(v, n){ return str(v, n).trim(); }
  var GMAO_EL = {
    gmaoMesOT: function(me){
      var lim = deps.now() - 14 * 864e5, cfg = gmCfg(), poste = null;
      var ots = gmOts().filter(function(o){ return (o.eleves || []).indexOf(me.mail) >= 0 && o.statut !== 'annule' && (o.statut === 'ouvert' || o.statut === 'leve' || (o.tClos || o.t0) > lim); })
        .sort(function(a, b){ return b.n - a.n; }).map(gmOtEleve);
      store.list('gmao:rep:').forEach(function(r){ var P = (r.value && r.value.postes) || {};
        Object.keys(P).forEach(function(mid){ if ((P[mid] || []).indexOf(me.mail) >= 0) { var m = cfg.machines.filter(function(x){ return x.id === mid; })[0];
          if (m) poste = { mid: mid, nom: m.nom, poste: m.poste, at: (cfg.ateliers.filter(function(a){ return a.id === m.at; })[0] || {}).nom || '', avec: (P[mid] || []).filter(function(x){ return x !== me.mail; }).map(nameOf) }; } }); });
      return { ok: true, ots: ots, poste: poste, rev: gmRev() };
    },
    gmaoBon: function(me, p){
      var o = gmOt(p.n); need((o.eleves || []).indexOf(me.mail) >= 0, 'Cet ordre de travail n’est pas le tien.'); need(o.statut !== 'clos' && o.statut !== 'annule', 'Ordre de travail clôturé.');
      var b = p.bon || {}; o.bon = o.bon || {};
      ['mesures', 'diag', 'action', 'cr'].forEach(function(k){ if (k in b) o.bon[k] = str(b[k], 2000); });
      o.bon.maj = deps.now(); o.bon.par = me.mail; put('gmao:ot:' + o.n, o, me.mail); return { ok: true };
    },
    /* l'élève désigne l'organe en défaut : juste = la panne est levée (le relais retombe), le prof est prévenu */
    gmaoDiag: function(me, p){
      var o = gmOt(p.n); need((o.eleves || []).indexOf(me.mail) >= 0, 'Cet ordre de travail n’est pas le tien.'); need(o.statut === 'ouvert', 'Cette panne n’est plus en cours.');
      var choix = gmPropre(p.organe, 120); need(choix, 'Désigne l’organe en défaut.');
      o.essais = (o.essais || []).concat([{ t: deps.now(), organe: choix, par: me.mail }]).slice(-30);
      var juste = gmNorm(choix) === gmNorm(o.organe);
      if (juste) { o.statut = 'leve'; o.tLeve = deps.now(); o.leveur = me.mail; o.vu = false; }
      put('gmao:ot:' + o.n, o, me.mail);
      gmLive();
      return { ok: true, juste: juste, ot: gmOtEleve(o) };
    },
    gmaoClore: function(me, p){
      var o = gmOt(p.n); need((o.eleves || []).indexOf(me.mail) >= 0, 'Cet ordre de travail n’est pas le tien.'); need(o.statut === 'leve', 'La panne doit d’abord être levée.');
      o.bon = o.bon || {}; if (p.cr != null) o.bon.cr = str(p.cr, 2000);
      o.statut = 'clos'; o.tClos = deps.now(); put('gmao:ot:' + o.n, o, me.mail); gmLive();
      return { ok: true, ot: gmOtEleve(o) };
    }
  };
  var GMAO_PR = {
    gmaoGet: function(me, p){
      var cfg = gmCfg(), cats = {}, reps = {}, lim = deps.now() - (Math.min(365, +p.jours || 60)) * 864e5;
      cfg.machines.forEach(function(m){ cats[m.id] = gmCat(m.id); });
      store.list('gmao:rep:').forEach(function(r){ reps[r.key.slice(9)] = r.value; });
      var ots = gmOts().filter(function(o){ return o.statut === 'ouvert' || o.statut === 'leve' || (o.tClos || o.tAnnule || o.t0) > lim; });
      return { ok: true, cfg: cfg, cats: cats, reps: reps, ots: ots, test: doc('gmao:test', {}) || {}, agent: LIVE.get('agent') || null, cmd: LIVE.get('cmd') || null, rev: gmRev() };
    },
    gmaoCfgSet: function(me, p){
      var c = p.cfg || {}; need(Array.isArray(c.ateliers) && Array.isArray(c.machines), 'Configuration invalide.');
      var at = c.ateliers.slice(0, 12).map(function(a){ return { id: str(a.id, 20), nom: gmPropre(a.nom, 60) }; }).filter(function(a){ return /^[a-z0-9-]{2,20}$/.test(a.id) && a.nom; });
      var ids = {}, ms = c.machines.slice(0, 60).map(function(m){
        var id = str(m.id, 20); need(/^[a-z0-9-]{2,20}$/.test(id) && !ids[id], 'Identifiant de machine invalide.'); ids[id] = 1;
        var ip = gmPropre(m.ip, 40); need(!ip || /^[0-9a-zA-Z.-]{3,40}$/.test(ip), 'Adresse IP invalide : ' + ip);
        return { id: id, nom: gmPropre(m.nom, 60) || id, at: str(m.at, 20), poste: gmPropre(m.poste, 10), ip: ip, port: Math.max(1, Math.min(65535, +m.port || 4196)), mode: m.mode === 'tcp' ? 'tcp' : 'rtu', nb: gmNbDe(m), actif: m.actif !== false, desc: gmPropre(m.desc, 300) };
      });
      var ouverts = gmOts().filter(function(o){ return o.statut === 'ouvert' && !ids[o.mid]; });
      need(!ouverts.length, 'Une machine supprimée a encore une panne en cours (OT ' + (ouverts[0] || {}).n + ') : annule-la d’abord.');
      put('gmao:cfg', { ateliers: at, machines: ms }, me.mail); gmLive(); return { ok: true, cfg: gmCfg() };
    },
    gmaoCatSet: function(me, p){
      var id = str(p.mid, 20), mm = gmMachine(id); need(mm, 'Machine inconnue.'); var c = p.cat || {}, nb = gmNbDe(mm);
      var vus = {}, rel = (Array.isArray(c.relais) ? c.relais : []).slice(0, nb).map(function(r){
        var n = +r.n; need(n >= 1 && n <= nb && !vus[n], 'Numéro de relais invalide (la carte a ' + nb + ' relais).'); vus[n] = 1;
        return { n: n, nom: gmPropre(r.nom, 120), type: GM_TYPES.indexOf(r.type) >= 0 ? r.type : 'nf', symptome: gmPropre(r.symptome, 400), organe: gmPropre(r.organe, 120),
          niveau: Math.max(1, Math.min(3, +r.niveau || 1)), actif: !!r.actif };
      });
      var comp = (Array.isArray(c.composants) ? c.composants : []).slice(0, 60).map(function(x){ return gmPropre(x, 120); }).filter(Boolean);
      put('gmao:cat:' + id, { relais: rel, composants: comp }, me.mail); return { ok: true };
    },
    gmaoRepSet: function(me, p){
      var cl = str(p.cl, 20); need(classesEleve().concat(PLAT.CT).indexOf(cl) >= 0, 'Classe inconnue.');
      var r = p.rep || {}, cfg = gmCfg(), postes = {}, deja = {};
      Object.keys(r.postes || {}).forEach(function(mid){
        need(cfg.machines.some(function(m){ return m.id === mid; }), 'Machine inconnue.');
        var L = (Array.isArray(r.postes[mid]) ? r.postes[mid] : []).map(function(x){ return str(x, 120).toLowerCase(); }).filter(function(x){ return x && !deja[x]; }).slice(0, 2);
        L.forEach(function(x){ deja[x] = 1; }); if (L.length) postes[mid] = L;
      });
      put('gmao:rep:' + cl, { at: str(r.at, 20), postes: postes, maj: deps.now(), by: me.nom }, me.mail); return { ok: true };
    },
    /* une panne au hasard pour chaque poste occupé de la classe : pas une panne déjà eue par ces élèves, tant qu'il en reste */
    gmaoLancer: function(me, p){
      var cl = str(p.cl, 20), rep = doc('gmao:rep:' + cl, null); need(rep && rep.postes && Object.keys(rep.postes).length, 'Place d’abord les élèves sur les postes.');
      var niv = Math.max(1, Math.min(3, +p.niv || 3)), only = Array.isArray(p.mids) ? p.mids : null, cfg = gmCfg(), ots = gmOts(), faits = [], sautes = [];
      var seq = +doc('gmao:seq', 0) || 0;
      Object.keys(rep.postes).forEach(function(mid){
        if (only && only.indexOf(mid) < 0) return;
        var m = cfg.machines.filter(function(x){ return x.id === mid; })[0], el = rep.postes[mid] || [];
        if (!m || !el.length) return;
        if (!m.actif) { sautes.push({ mid: mid, pourquoi: 'machine désactivée' }); return; }
        if (ots.some(function(o){ return o.mid === mid && o.statut === 'ouvert'; })) { sautes.push({ mid: mid, pourquoi: 'une panne est déjà en cours' }); return; }
        var cands = gmCat(mid).relais.filter(function(r){ return r.actif && r.organe && r.niveau <= niv && r.n <= gmNbDe(m); });
        if (!cands.length) { sautes.push({ mid: mid, pourquoi: 'aucune panne active au niveau choisi dans le catalogue' }); return; }
        var eues = {}; ots.forEach(function(o){ if (o.mid === mid && o.statut !== 'annule' && (o.eleves || []).some(function(x){ return el.indexOf(x) >= 0; })) eues[o.rel] = 1; });
        var neuves = cands.filter(function(r){ return !eues[r.n]; }), pool = neuves.length ? neuves : cands;
        var r = pool[Math.floor(Math.random() * pool.length)];
        seq++;
        var o = { n: seq, mid: mid, mnom: m.nom, poste: m.poste, at: m.at, rel: r.n, type: r.type, nom: r.nom, symptome: r.symptome, organe: r.organe, niveau: r.niveau,
          eleves: el.slice(), cl: cl, t0: deps.now(), statut: 'ouvert', essais: [], par: me.nom, repet: !neuves.length };
        put('gmao:ot:' + seq, o, me.mail); ots.push(o); faits.push(o);
      });
      put('gmao:seq', seq, me.mail);
      if (faits.length) gmLive();
      return { ok: true, ots: faits, sautes: sautes };
    },
    /* un OT précis pour un poste (panne choisie par le prof) */
    gmaoOtCreer: function(me, p){
      var mid = str(p.mid, 20), m = gmMachine(mid); need(m, 'Machine inconnue.');
      need(!gmOts().some(function(o){ return o.mid === mid && o.statut === 'ouvert'; }), 'Une panne est déjà en cours sur cette machine.');
      var r = gmCat(mid).relais.filter(function(x){ return x.n === +p.rel; })[0]; need(r && r.organe, 'Panne inconnue ou sans organe à trouver.');
      var el = (Array.isArray(p.eleves) ? p.eleves : []).map(function(x){ return str(x, 120).toLowerCase(); }).filter(Boolean).slice(0, 2); need(el.length, 'Choisis le ou les élèves.');
      var seq = (+doc('gmao:seq', 0) || 0) + 1;
      var o = { n: seq, mid: mid, mnom: m.nom, poste: m.poste, at: m.at, rel: r.n, type: r.type, nom: r.nom, symptome: r.symptome, organe: r.organe, niveau: r.niveau,
        eleves: el, cl: str(p.cl, 20), t0: deps.now(), statut: 'ouvert', essais: [], par: me.nom };
      put('gmao:ot:' + seq, o, me.mail); put('gmao:seq', seq, me.mail); gmLive(); return { ok: true, ot: o };
    },
    gmaoOtAnnuler: function(me, p){
      var o = gmOt(p.n); need(o.statut === 'ouvert' || o.statut === 'leve', 'Cet ordre de travail est déjà terminé.');
      o.statut = 'annule'; o.tAnnule = deps.now(); o.annulePar = me.nom; put('gmao:ot:' + o.n, o, me.mail); gmLive(); return { ok: true };
    },
    gmaoOtNote: function(me, p){ var o = gmOt(p.n); o.com = str(p.com, 1000); if (p.note != null) o.note = p.note === '' ? '' : Math.max(0, Math.min(20, +p.note)); put('gmao:ot:' + o.n, o, me.mail); return { ok: true }; },
    gmaoVu: function(me, p){
      (Array.isArray(p.ns) ? p.ns : []).slice(0, 60).forEach(function(n){ var o = doc('gmao:ot:' + (+n), null); if (o && o.vu === false) { o.vu = true; put('gmao:ot:' + o.n, o, me.mail); } });
      return { ok: true };
    },
    /* panne de test, sans OT (vérifier le câblage d'une machine) : v = 'on', 'int' ou '' */
    gmaoTest: function(me, p){
      var mid = str(p.mid, 20), n = +p.n, mm = gmMachine(mid); need(mm, 'Machine inconnue.'); need(n >= 1 && n <= gmNbDe(mm), 'Relais invalide.');
      var T = doc('gmao:test', {}) || {}; T[mid] = T[mid] || {};
      if (p.v === 'on' || p.v === 'int') T[mid][n] = p.v; else delete T[mid][n];
      if (!Object.keys(T[mid]).length) delete T[mid];
      put('gmao:test', T, me.mail); gmLive(); return { ok: true, test: T };
    },
    /* tout remettre au repos : pannes de test effacées, OT ouverts annulés (d'un atelier, ou de tous) */
    gmaoToutLever: function(me, p){
      var at = str(p.at, 20), cfg = gmCfg(), dans = function(mid){ if (!at) return true; var m = cfg.machines.filter(function(x){ return x.id === mid; })[0]; return m && m.at === at; };
      var T = doc('gmao:test', {}) || {}; Object.keys(T).forEach(function(mid){ if (dans(mid)) delete T[mid]; }); put('gmao:test', T, me.mail);
      var n = 0; gmOts().forEach(function(o){ if ((o.statut === 'ouvert' || o.statut === 'leve') && dans(o.mid)) { o.statut = 'annule'; o.tAnnule = deps.now(); o.annulePar = me.nom; put('gmao:ot:' + o.n, o, me.mail); n++; } });
      gmLive(); return { ok: true, annules: n };
    }
  };
  /* ---------- chemin léger, sans Google Sheet ni verrou (Code.gs l'appelle avant tout le reste) ----------
     « agent » : le PC de l'atelier (clé secrète) envoie l'état des cartes et reçoit les ordres.
     « gmaoRev » : un navigateur connecté demande si quelque chose a changé (numéro de version + agent en ligne). */
  function light(req){
    try {
      var p = req.p || {};
      if (req.a === 'agent') {
        var k = deps.agentKey ? deps.agentKey() : '';
        if (!k || String(p.k || '') !== k) return { ok: false, code: 'auth', msg: 'Clé de l’agent refusée.' };
        var old = LIVE.get('agent') || {}, nv = { t: deps.now(), v: str(p.v, 20), cartes: {} };
        Object.keys(p.cartes || {}).slice(0, 60).forEach(function(mid){ var c = p.cartes[mid] || {};
          nv.cartes[str(mid, 20)] = { ok: !!c.ok, bits: (Array.isArray(c.bits) ? c.bits : []).slice(0, GM_NB).map(Number), err: str(c.err, 120) }; });
        var pareil = JSON.stringify(old.cartes || {}) === JSON.stringify(nv.cartes) && old.v === nv.v;
        if (!pareil || deps.now() - (old.t || 0) > 20000) LIVE.set('agent', nv);   // écrit seulement si ça change, ou toutes les 20 s
        return { ok: true, cmd: LIVE.get('cmd') || { rev: 0, cartes: {} } };
      }
      if (req.a === 'gmaoRev') {
        readToken(req.t);
        var ag = LIVE.get('agent');
        return { ok: true, rev: gmRev(), agent: ag ? ag.t : 0 };
      }
      return { ok: false, code: 'bad', msg: 'Action inconnue.' };
    } catch (e) { return { ok: false, code: e.code || 'error', msg: e.message || String(e) }; }
  }

  /* ---------- point d'entrée ---------- */
  function handle(req){
    try {
      if (req && (req.a === 'agent' || req.a === 'gmaoRev')) return light(req);
      if (req && req.a === 'ssoCheck') return ssoCheck(req.p || {});     // appelé par le script d'une autre app, sans jeton
      if (req && req.a === 'annuaire') return annuaire(req.p || {});     // liste commune des comptes, pour le script d'une app (avec sa clé)
      if (req && req.a === 'inviteLogin') return inviteLogin(req.p || {}); // lien d'invitation d'une personne extérieure, sans jeton
      var mail = readToken(req && req.t), me = identify(mail), a = req.a, p = req.p || {};
      if (me.role === 'invite') { need(INVITE_OK.indexOf(a) >= 0, 'Action non autorisée pour une personne invitée.'); if (a === 'boot') return { ok: true, data: boot(me) }; return PROF[a](me, p); }
      if (a === 'ssoTicket') { need(SSO_APPS.indexOf(p.app) >= 0, 'Application inconnue.'); return { ok: true, ticket: makeTicket(me.mail, p.app) }; }
      if (a === 'boot') return { ok: true, data: boot(me) };
      if (a === 'checkMail') { try { var who = identify(p.mail); return { ok: true, res: { ok: true, role: who.role, nom: who.nom } }; } catch (e) { return { ok: true, res: { ok: false, msg: e.message } }; } }
      if (DESSIN[a]) return DESSIN[a](me, p);
      if (RAPPORT[a]) return RAPPORT[a](me, p);
      if (HORAIRE[a]) return HORAIRE[a](me, p);
      if (me.role === 'eleve') { if (GMAO_EL[a]) return GMAO_EL[a](me, p); need(ELEVE[a], 'Action non autorisée.'); return ELEVE[a](me, p); }
      if (GMAO_PR[a]) return GMAO_PR[a](me, p);
      if (PROF[a]) return PROF[a](me, p);
      if (COORD[a]) { need(me.coord, 'Réservé au coordinateur.'); return COORD[a](me, p); }
      need(false, 'Action inconnue.');
    } catch (e) {
      return { ok: false, code: e.code || 'error', msg: e.message || String(e) };
    }
  }

  /* ---------- installation : premier coordinateur ---------- */
  function install(adminMail, adminNom){
    if (!store.get('profs')) put('profs', [{ nom: adminNom, mail: adminMail.toLowerCase(), role: 'Coordinateur' }], 'install');
    if (!store.get('cfg')) put('cfg', { open: true, blocked: [] }, 'install');
  }

  return { handle: handle, light: light, makeToken: makeToken, readToken: readToken, identify: identify, install: install, appKey: appKey };
}
