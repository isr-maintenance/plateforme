/* =========================================================
   Pont entre une app (Banc de câblage, Labo Arduino, Dossier TP) et la plateforme.
   Les apps sont rangées dans la plateforme (apps/…) : même adresse, donc même navigateur, même connexion.
   À charger en tout premier dans l'app :
     <script src="../commun/pont.js" data-app="banc" data-compte="banc-cablage-compte"></script>
   1. Déménagement : l'ancienne adresse (olivier7887.github.io/…) renvoie ici avec #migrer=… : ce que l'élève
      avait dans son navigateur (envois en attente, circuits, dossiers, réglages) est repris une seule fois.
   2. Connexion automatique : si l'app n'a pas encore de compte et que la plateforme est connectée dans ce
      navigateur, on demande un ticket à la plateforme et on rouvre l'app avec (#pt=…), comme depuis le panneau.
   ========================================================= */
(function(){
  var S = document.currentScript, APP = S && S.dataset.app, COMPTE = S && S.dataset.compte;
  var API_URL = 'https://script.google.com/macros/s/AKfycbxPDMqJni1QwgLjrAV3RBmTDXeAX1MWN47cAis_I3V0VckDQEx4eq8oDxK-upmSAWX1Pw/exec';   // = API_URL de js/config.js
  var JETON = 'plateforme-jeton';
  var ls = function(){ try { return window.localStorage; } catch (e) { return null; } }();
  var ss = function(){ try { return window.sessionStorage; } catch (e) { return null; } }();
  if (!APP || !ls) return;
  var h = location.hash || '';

  /* 1. reprise des données de l'ancienne adresse */
  var m = /[#&]migrer=([\w\-]+)/.exec(h);
  if (m) {
    var avant = {}; try { Object.keys(ls).forEach(function(k){ avant[k] = 1; }); } catch (e) {}
    document.documentElement.style.visibility = 'hidden';
    var reste = h.replace(/[#&]migrer=[\w\-]+/, '').replace(/^&/, '#');
    var fin = function(){ try { history.replaceState(null, '', location.pathname + location.search + (reste && reste !== '#' ? reste : '')); } catch (e) {} location.reload(); };
    decoder(m[1]).then(function(d){
      var n = 0;
      Object.keys(d || {}).forEach(function(k){
        if (avant[k] || typeof d[k] !== 'string') return;     // ce que ce navigateur avait déjà ici n'est jamais écrasé
        try { ls.setItem(k, d[k]); n++; } catch (e) {}
      });
      try { ls.setItem('pont-migre-' + APP, String(Date.now())); } catch (e) {}
      if (ss) try { ss.setItem('pont-message', n ? 'Tes données ont suivi : l’app est maintenant dans la plateforme.' : ''); } catch (e) {}
    }).catch(function(){}).then(fin);
    return;
  }

  /* 1 bis. arrivé par une ancienne adresse (#ancien=1, posé par la page de déménagement) : message à acquitter
     qui demande de réinstaller depuis la nouvelle adresse. Montré à chaque passage par l'ancien lien. */
  if (/[#&]ancien=1/.test(h)) {
    h = h.replace(/[#&]ancien=1/, '').replace(/^&/, '#');
    try { history.replaceState(null, '', location.pathname + location.search + (h && h !== '#' ? h : '')); } catch (e) {}
    var NOMS = { banc: 'Le Banc de câblage', arduino: 'Le Labo Arduino', dossier: 'Le Dossier TP' };
    var NOUVEAU = 'https://isr-maintenance.github.io/plateforme/';
    var montrer = function(){
      var f = document.createElement('div');
      f.setAttribute('role', 'alertdialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-labelledby', 'pont-titre');
      f.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(20,24,22,.6);display:grid;place-items:center;padding:16px;font:16px/1.5 system-ui,sans-serif';
      f.innerHTML = '<div style="background:#fff;color:#1d2321;border-radius:14px;max-width:460px;width:100%;padding:24px;box-shadow:0 10px 40px rgba(0,0,0,.3)">'
        + '<h2 id="pont-titre" style="margin:0 0 10px;font-size:1.3rem">' + (NOMS[APP] || 'Cette app') + ' a déménagé</h2>'
        + '<p style="margin:0 0 10px">Tu es arrivé par un <b>ancien lien</b>. L’app est maintenant dans la <b>Plateforme technique</b>, et l’ancienne ne sera plus mise à jour.</p>'
        + '<ol style="margin:0 0 14px;padding-left:20px"><li>Désinstalle l’ancienne app si elle est installée.</li>'
        + '<li>Installe la plateforme depuis ce lien : <a href="' + NOUVEAU + '" target="_blank" rel="noopener" style="color:#1d5fc4;font-weight:600;overflow-wrap:anywhere">' + NOUVEAU + '</a></li>'
        + '<li>Tu y retrouves ' + (NOMS[APP] ? NOMS[APP].replace(/^L[ea] /, function(x){ return x.toLowerCase(); }) : 'l’app') + ', avec tout ton travail.</li></ol>'
        + '<button type="button" style="background:#1d5fc4;color:#fff;border:0;border-radius:8px;padding:10px 18px;font:600 16px system-ui,sans-serif;cursor:pointer">J’ai compris</button></div>';
      document.body.appendChild(f);
      var bt = f.querySelector('button'); bt.onclick = function(){ f.remove(); }; try { bt.focus(); } catch (e) {}
    };
    if (document.body) montrer(); else document.addEventListener('DOMContentLoaded', montrer);
  }

  /* message après le déménagement */
  var msg = ''; if (ss) try { msg = ss.getItem('pont-message') || ''; ss.removeItem('pont-message'); } catch (e) {}
  if (msg) document.addEventListener('DOMContentLoaded', function(){
    var b = document.createElement('div');
    b.textContent = msg;
    b.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#1d2321;color:#fff;padding:10px 16px;border-radius:10px;font:15px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25);max-width:90vw';
    document.body.appendChild(b); setTimeout(function(){ b.remove(); }, 6000);
  });

  /* 2. connexion automatique depuis la plateforme */
  if (/[#&](pt|cle)=/.test(h)) return;                         // ticket ou clé déjà fournis
  var compte = ''; try { compte = ls.getItem(COMPTE) || ''; } catch (e) {}
  if (compte === 'null' || compte === '""') compte = '';
  if (compte && /cle/.test(compte)) return;                    // l'app a déjà son compte
  if (compte && COMPTE.indexOf(':cle') > 0) return;            // Dossier TP : la clé seule
  var jeton = ''; try { jeton = ls.getItem(JETON) || ''; } catch (e) {}
  if (!jeton) return;                                         // pas connecté à la plateforme : l'app propose sa propre connexion
  if (ss) { if (ss.getItem('pont-essai-' + APP)) return; try { ss.setItem('pont-essai-' + APP, '1'); } catch (e) {} }
  fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t: jeton, a: 'ssoTicket', p: { app: APP } }) })
    .then(function(r){ return r.json(); })
    .then(function(r){
      if (!r || !r.ok || !r.ticket) return;
      var u = location.pathname + location.search + (h ? h + '&' : '#') + 'pt=' + r.ticket;
      try { history.replaceState(null, '', u); } catch (e) { return; }
      location.reload();
    }).catch(function(){});

  function decoder(s){
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    if (b[0] === 0x1f && b[1] === 0x8b && window.DecompressionStream)
      return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(JSON.parse);
    return Promise.resolve(JSON.parse(new TextDecoder().decode(b)));
  }
})();
