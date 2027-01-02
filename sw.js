/* Hors connexion : l'app (pas les données) reste disponible. Le réseau a toujours la priorité,
   en revalidant chaque fichier : une mise à jour publiée est visible au rechargement suivant. */
const CACHE='plateforme-v116';
const FILES=['./','index.html','css/styles.css?v=13','js/config.js?v=2','js/catalog.js?v=16','js/api-core.js?v=18','js/api.js?v=2','js/relais.js?v=4','js/chapitres.js?v=16','js/chap21.js?v=4','js/chap22.js?v=5','js/chap24.js?v=4','js/chap25.js?v=4','js/chap26.js?v=3','js/chap27.js?v=3','js/chap28.js?v=4','js/chap29.js?v=4','js/chap210.js?v=3','js/chap211.js?v=1','js/schema-elec.js?v=2','js/dessin4.js?v=3','js/formules.js?v=10','js/verif-tableau.js?v=5','js/af3.js?v=3','js/af3-1.js?v=5','js/af3-2.js?v=7','js/af3-3.js?v=5','js/af3-4.js?v=3','js/af3-series.js?v=2','js/meca4.js?v=1','js/meca4-1.js?v=2','js/meca4-2.js?v=2','js/meca4-3.js?v=2','js/meca4-4.js?v=2','js/pied.js?v=2','js/meca4-5.js?v=3','js/schemas.js?v=3','js/meca4-ent.js?v=1','js/passerelles4.js?v=1','js/meca3tt.js?v=3','js/meca3tt-4.js?v=3','js/meca3tt-5.js?v=1','js/labo3tt.js?v=1','js/labo3tt-1.js?v=1','js/tpt.js?v=4','js/tpt-5.js?v=7','js/tpt-6.js?v=4','js/tptm.js?v=3','js/tptm-5.js?v=4','js/tptm-6.js?v=3','js/bilan.js?v=5','js/core.js?v=26','js/competences.js?v=5','js/pages.js?v=41','js/pages-prof.js?v=25','js/historique.js?v=14','js/dessins.js?v=1','js/appnotes.js?v=9','js/apps-resume.js?v=5','js/rapports.js?v=2','js/horaires.js?v=4','js/calculette.js?v=2','js/gmao.js?v=1','manifest.webmanifest','icons/icon.svg','icons/icon-192.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==location.origin) return;     // les appels au serveur Google ne passent pas par le cache
  if(/\.(mp4|m4a|wav)$/.test(u.pathname)) return;                        // les vidéos de cours se lisent directement (requêtes partielles, taille)
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request)));
});
