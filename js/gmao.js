/* =========================================================
   GMAO — pannes sur les machines des ateliers
   Vue prof (onglet « Pannes ») : tableau de bord par atelier, répartition des élèves sur les postes,
   lancement des pannes au hasard, notifications, historique, réglage des machines et de leurs pannes.
   Vue élève (onglet « Maintenance ») : son poste, son ordre de travail (OT) et son bon d'intervention.
   Le serveur (Api.gs, « GMAO ») tient les OT ; l'agent du PC de l'atelier (agent-atelier/) pilote les cartes relais.
   Les navigateurs demandent toutes les 8 à 15 s si quelque chose a changé (« gmaoRev », sans lire le Google Sheet)
   et ne rechargent les données que dans ce cas.
   ========================================================= */
const GM = { d:null, el:null, rev:-1, agentT:0, vue:'atelier', at:'', cl:'', niv:3, par:2, edit:null, cfgEd:null, catEd:null, rep:null, notifies:new Set(), horsService:false, charge:null, brouillon:{} };
const GM_TYPES = [['nf','Coupure (contact NF en série)'],['no','Court-circuit (contact NO en parallèle)'],['int','Faux contact (coupures brèves)']];
const GM_NIV = ['', 'facile', 'moyen', 'difficile'];
const GM_NBS = [8, 16, 30, 32];
const gmNb = m => GM_NBS.includes(+(m&&m.nb)) ? +m.nb : 16;
const GM_AGENT_URL = 'https://github.com/isr-maintenance/plateforme/tree/main/agent-atelier';
/* les machines des deux ateliers, pour démarrer (tout se modifie ensuite dans « Machines ») */
const GM_DEPART = {
  ateliers: [{ id:'meca', nom:'Atelier mécanique' }, { id:'elec', nom:'Atelier électricité' }],
  machines: [
    ['poinconneuse','Poinçonneuse','meca','M1'], ['ecrase-canettes','Écrase-canettes','meca','M2'], ['trieuse-pieces','Trieuse de pièces','meca','M3'],
    ['malaxeur','Malaxeur','meca','M4'], ['ascenseur-meca','Ascenseur (tri de pièces sur plusieurs niveaux)','meca','M5'], ['trieuse-volume','Trieuse de volume','meca','M6'],
    ['foreuse','Foreuse','meca','M7'],
    ['trieuse-metaux','Trieuse métaux / non-métaux','elec','E1'], ['trieuse-epaisseur','Trieuse d’épaisseur','elec','E2'], ['feux-rouges','Feux rouges','elec','E3'],
    ['mesure-longueur','Mesure de longueur','elec','E4'], ['ascenseur-elec','Ascenseur','elec','E5'], ['estampeuse','Estampeuse','elec','E6'],
  ].map(([id,nom,at,poste])=>({ id, nom, at, poste, ip:'', port:4196, mode:'rtu', nb:16, actif:true }))
};

/* ---------------- outils ---------------- */
const gmClone = o => JSON.parse(JSON.stringify(o));
const gmDur = ms => { if(!(ms>0)) return '—'; const m=Math.round(ms/60000); if(m<60) return m+' min'; return Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'); };
const gmHeure = t => t ? new Date(t).toLocaleString('fr-BE', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }) : '—';
const gmNoms = L => (L||[]).map(nomEl).join(' et ') || '—';
const gmMachines = () => (GM.d && GM.d.cfg.machines) || [];
const gmAteliers = () => (GM.d && GM.d.cfg.ateliers) || [];
const gmMach = id => gmMachines().find(m=>m.id===id);
const gmEnCours = mid => (GM.d ? GM.d.ots : []).find(o=>o.mid===mid && (o.statut==='ouvert' || o.statut==='leve'));
const gmAgentOk = () => GM.d && GM.d.agent && (Date.now() - GM.d.agent.t) < 60000;
const gmClasses = () => { const L = typeof resClasses==='function' ? resClasses() : []; return L.length ? L : CLASSES; };
const gmANotifier = () => (GM.d ? GM.d.ots : []).filter(o=>(o.statut==='leve' || o.statut==='clos') && o.tLeve && o.vu===false);
const gmStatut = o => ({ ouvert:['bad','En panne'], leve:['ok','Panne levée'], clos:['ok','Clôturé'], annule:['','Annulé'] })[o.statut] || ['', o.statut];
function gmServeurAncien(r){ return r && !r.ok && /Action (inconnue|non autorisée)/.test(r.msg||''); }

/* ---------------- chargement et « quelque chose a changé ? » ---------------- */
async function gmCharger(){
  if(GM.charge) return GM.charge;
  GM.charge = (async()=>{
    try{
      if(S.role==='prof' && isProf()){
        const r = await API.call('gmaoGet', {});
        if(gmServeurAncien(r)){ GM.horsService=true; return; }
        if(r.ok){ GM.d = r; GM.rev = r.rev;
          if(!GM.at){ const R=r.reps, k=Object.keys(R).sort((x,y)=>(R[y].maj||0)-(R[x].maj||0))[0]; GM.at = (k && R[k].at) || (r.cfg.ateliers[0]||{}).id || ''; } }
      } else if(S.me && S.me.role==='eleve'){
        const r = await API.call('gmaoMesOT', {});
        if(gmServeurAncien(r)){ GM.horsService=true; return; }
        if(r.ok){ GM.el = r; GM.rev = r.rev; }
      }
    } finally { GM.charge=null; }
  })();
  return GM.charge;
}
/* après un changement venu d'ailleurs : on redessine la page seulement quand on ne risque pas d'effacer une saisie */
function gmApres(avantSig){
  if(S.role==='prof'){
    gmNotifier();
    gmBadge();
    if(S.tab==='pannes' && (GM.vue==='atelier' || GM.vue==='historique')) gmRedessiner();
  } else {
    const sig = gmSigEleve();
    if(sig===avantSig) return;
    const saisie = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
    if(S.tab==='maint'){ if(!saisie) gmRedessiner(); return; }
    const onglet = !!document.querySelector('[data-tab="maint"]');
    if(gmEleveVisible()!==onglet && !saisie) gmRedessiner();
    if(GM.el && GM.el.ots.some(o=>o.statut==='ouvert')) toast('🔧 Nouvel ordre de travail : ouvre l’onglet Maintenance');
  }
}
const gmSigEleve = () => GM.el ? JSON.stringify([GM.el.poste && GM.el.poste.mid, GM.el.ots.map(o=>o.n+o.statut)]) : '';
async function gmPoll(){
  if(GM.horsService || !S.booted || !S.me || isInvite() || document.visibilityState!=='visible') return;
  const r = await API.call('gmaoRev', {});
  if(gmServeurAncien(r)){ GM.horsService=true; return; }
  if(!r.ok) return;
  const agentAvant = GM.agentT; GM.agentT = r.agent || 0;
  if(r.rev!==GM.rev || (S.role==='prof' && S.tab==='pannes' && agentAvant!==GM.agentT)){
    const sig = gmSigEleve();
    await gmCharger(); gmApres(sig);
  }
}
let gmTimer=null;
function gmDemarrer(){ if(gmTimer) return; gmTimer=setInterval(()=>{ gmPoll(); }, isProf()?8000:15000); setTimeout(gmPoll, 1500); }
setInterval(()=>{ if(S.booted && S.me && !isInvite()) gmDemarrer(); }, 1000);
function gmRedessiner(){ const y=window.scrollY; render(); window.scrollTo(0,y); }

/* ---------------- notifications du prof ---------------- */
function gmBip(){ try{ const A=new (window.AudioContext||window.webkitAudioContext)(), o=A.createOscillator(), g=A.createGain(); o.connect(g); g.connect(A.destination); o.frequency.value=880; g.gain.setValueAtTime(.15,A.currentTime); g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.5); o.start(); o.stop(A.currentTime+.5); }catch(e){} }
function gmNotifier(){
  const nv = gmANotifier().filter(o=>!GM.notifies.has(o.n));
  nv.forEach(o=>GM.notifies.add(o.n));
  if(!nv.length) return;
  const o = nv[0];
  toast(`✅ Poste ${o.poste||''} — ${gmNoms([o.leveur])} a trouvé la panne (${o.organe})${nv.length>1?' · +'+(nv.length-1):''}`);
  gmBip();
}
function gmTabLabel(){ const n=gmANotifier().length; return 'Pannes'+(n?` <span class="chip ok" style="padding:0 7px">${n}</span>`:''); }
function gmBadge(){ const b=document.querySelector('[data-tab="pannes"]'); if(b) b.innerHTML=gmTabLabel(); }
async function gmVu(ns){ if(!ns.length) return; ns.forEach(n=>{ const o=GM.d.ots.find(x=>x.n===n); if(o) o.vu=true; }); gmBadge(); await act('gmaoVu', { ns }); gmRedessiner(); }

/* =========================================================
   VUE PROF — onglet « Pannes »
   ========================================================= */
function pageGmao(){
  const head = `<div class="page-head"><div><div class="kicker">Maintenance</div><h1>Pannes et ordres de travail</h1>
    <p class="muted small" style="max-width:760px;margin-top:6px">Place les élèves sur les postes, lance une panne au hasard sur chaque machine occupée : l’élève reçoit son ordre de travail dans la plateforme. Quand il désigne le bon organe, la panne est levée et tu es prévenu.</p></div>
    ${GM.d?gmAgentChip():''}</div>`;
  if(GM.horsService) return head+`<div class="note warn"><b>Le serveur de la plateforme doit être mis à jour</b>Le code du serveur (Apps Script, dossier <code>apps-script/donnees</code>) contient la GMAO : recopie <code>Api.gs</code> et <code>Code.gs</code> dans l’éditeur Apps Script, puis Déployer › Gérer les déploiements › nouvelle version.</div>`;
  if(!GM.d){ gmCharger().then(()=>{ if(S.tab==='pannes') gmRedessiner(); }); return head+`<p class="muted">Chargement…</p>`; }
  if(!gmMachines().length) return head+`<div class="card pad"><h3>Aucune machine encodée</h3><p class="muted small">Crée les machines de départ (7 à l’atelier mécanique, 6 à l’atelier électricité), puis complète leurs adresses IP et leurs pannes dans « Machines ».</p>
    <button class="btn primary" data-gm-depart>Créer les machines de départ</button></div>`;
  if(!gmAteliers().some(a=>a.id===GM.at)) GM.at=(gmAteliers()[0]||{}).id||'';
  if(!GM.cl || !gmClasses().some(c=>c.id===GM.cl)){   /* la classe placée le plus récemment dans cet atelier, sinon la première */
    const R=GM.d.reps, rec=Object.keys(R).filter(k=>R[k].at===GM.at && gmClasses().some(c=>c.id===k)).sort((x,y)=>(R[y].maj||0)-(R[x].maj||0))[0];
    GM.cl = rec || (gmClasses()[0]||{}).id || ''; }
  const vues=[['atelier','Tableau de bord'],['repartition','Répartition'],['historique','Historique'],['machines','Machines et pannes']];
  const barre = `<div class="row wrap" style="gap:12px;margin-bottom:16px">
    <div class="seg">${vues.map(([k,l])=>`<button class="${GM.vue===k?'on':''}" data-gm-vue="${k}">${l}</button>`).join('')}</div>
    <span style="flex:1"></span>
    ${GM.vue!=='machines'?`<div class="seg">${gmAteliers().map(a=>`<button class="${GM.at===a.id?'on':''}" data-gm-at="${a.id}">${esc(a.nom)}</button>`).join('')}</div>`:''}</div>`;
  const corps = GM.vue==='repartition' ? gmVueRep() : GM.vue==='historique' ? gmVueHisto() : GM.vue==='machines' ? gmVueMachines() : gmVueAtelier();
  return head+barre+corps;
}
function gmAgentChip(){
  const a=GM.d.agent, ok=gmAgentOk();
  return `<span class="chip ${ok?'ok':'bad'}" title="${a?'Dernier contact : '+gmHeure(a.t):'L’agent ne s’est jamais connecté'}">${ok?'● PC de l’atelier en ligne':'● PC de l’atelier hors ligne'}</span>`;
}
function gmCarteEtat(m){
  if(!m.ip) return `<span class="chip warn">pas d’adresse IP</span>`;
  const c = GM.d.agent && GM.d.agent.cartes && GM.d.agent.cartes[m.id];
  if(!gmAgentOk()) return `<span class="chip">agent hors ligne</span>`;
  if(!c) return `<span class="chip">carte pas encore vue</span>`;
  return c.ok ? `<span class="chip ok">carte OK</span>` : `<span class="chip bad" title="${esc(c.err||'')}">carte injoignable</span>`;
}
function gmSelClasse(){ return `<label class="small">Classe<br><select data-gm-cl>${gmClasses().map(c=>`<option value="${c.id}" ${c.id===GM.cl?'selected':''}>${esc(c.nom)}</option>`).join('')}</select></label>`; }

/* ---------- tableau de bord ---------- */
function gmVueAtelier(){
  const ms = gmMachines().filter(m=>m.at===GM.at), rep = (GM.d.reps[GM.cl]||{}).postes || {};
  const notif = gmANotifier().filter(o=>{ const m=gmMach(o.mid); return m && m.at===GM.at; });
  const occupes = ms.filter(m=>(rep[m.id]||[]).length).length;
  return `${notif.length?`<div class="note ok" style="margin-bottom:14px"><b>Panne(s) trouvée(s)</b>${notif.map(o=>`Poste ${esc(o.poste||'')} · ${esc(o.mnom)} — ${esc(gmNoms([o.leveur]))} a désigné <b>${esc(o.organe)}</b> après ${gmDur(o.tLeve-o.t0)} (${(o.essais||[]).length} essai${(o.essais||[]).length>1?'s':''}).<br>`).join('')}
      <button class="btn sm" data-gm-vu="${notif.map(o=>o.n).join(',')}" style="margin-top:6px">✓ Vu</button></div>`:''}
    <div class="card pad" style="margin-bottom:16px"><div class="row wrap" style="gap:14px;align-items:flex-end">
      ${gmSelClasse()}
      <label class="small">Difficulté<br><select data-gm-niv>${[1,2,3].map(n=>`<option value="${n}" ${GM.niv===n?'selected':''}>jusqu’au niveau ${n} (${GM_NIV[n]})</option>`).join('')}</select></label>
      <button class="btn primary" data-gm-lancer ${occupes?'':'disabled'}>🎲 Lancer les pannes (${occupes} poste${occupes>1?'s':''})</button>
      <span style="flex:1"></span>
      <button class="btn" data-gm-repos>Tout remettre au repos</button></div>
      ${occupes?'':`<p class="small muted" style="margin:10px 0 0">Aucun élève de cette classe n’est placé dans cet atelier : passe par « Répartition ».</p>`}</div>
    <div class="grid g3">${ms.map(m=>gmCartePoste(m, rep[m.id]||[])).join('') || '<p class="muted">Aucune machine dans cet atelier.</p>'}</div>`;
}
function gmCartePoste(m, el){
  const o = gmEnCours(m.id), c = GM.d.agent && GM.d.agent.cartes && GM.d.agent.cartes[m.id], T = (GM.d.test||{})[m.id]||{};
  const bits = c && c.bits || [];
  const leds = Array.from({length:gmNb(m)},(_,i)=>`<i title="Relais ${i+1}" style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:2px;background:${bits.includes(i+1)?'var(--bad)':'var(--line)'}"></i>`).join('');
  return `<div class="card pad" style="${o&&o.statut==='ouvert'?'border-color:var(--bad)':o&&o.statut==='leve'?'border-color:var(--ok)':''}${m.actif?'':';opacity:.55'}">
    <div class="row between"><div><div class="kicker">Poste ${esc(m.poste||'—')}</div><b>${esc(m.nom)}</b></div>${gmCarteEtat(m)}</div>
    <div class="small" style="margin:8px 0">${el.length?'👷 '+esc(gmNoms(el)):'<span class="muted">aucun élève de cette classe</span>'}</div>
    ${m.ip?`<div style="margin-bottom:8px">${leds}</div>`:''}
    ${Object.keys(T).length?`<div class="small" style="color:var(--warn);margin-bottom:6px">⚠ Panne de test active (relais ${Object.keys(T).join(', ')})</div>`:''}
    ${o?`<div class="note ${o.statut==='ouvert'?'bad':'ok'}" style="margin:6px 0"><b>OT n° ${o.n} · ${gmStatut(o)[1]}</b>
        <span class="small">${esc(o.symptome||'')}</span><br>
        <span class="small muted">Panne : relais ${o.rel} · ${esc(o.nom||'')} → <b>${esc(o.organe)}</b> · ${GM_NIV[o.niveau]||''}</span><br>
        <span class="small">${esc(gmNoms(o.eleves))} · depuis <span data-gm-depuis="${o.t0}">${gmDur(Date.now()-o.t0)}</span> · ${(o.essais||[]).length} essai(s)</span></div>
      <div class="row wrap" style="gap:6px"><button class="btn sm" data-gm-ot="${o.n}">Voir le bon</button>${o.statut==='ouvert'?`<button class="btn sm" data-gm-annul="${o.n}">Annuler la panne</button>`:''}</div>`
     :`<button class="btn sm" data-gm-choisir="${m.id}" ${m.actif&&m.ip?'':'disabled'}>Donner une panne choisie…</button>`}
  </div>`;
}

/* ---------- répartition ---------- */
function gmVueRep(){
  const el = elevesOf(GM.cl), ms = gmMachines().filter(m=>m.at===GM.at && m.actif);
  if(!GM.rep || GM.rep.cl!==GM.cl) GM.rep = { cl:GM.cl, postes: gmClone((GM.d.reps[GM.cl]||{}).postes||{}), sale:false };
  const posteDe = mail => Object.keys(GM.rep.postes).find(mid=>(GM.rep.postes[mid]||[]).includes(mail)) || '';
  const autres = Object.keys(GM.rep.postes).filter(mid=>!ms.some(m=>m.id===mid) && (GM.rep.postes[mid]||[]).length);
  return `<div class="card pad" style="margin-bottom:16px"><div class="row wrap" style="gap:14px;align-items:flex-end">
      ${gmSelClasse()}
      <label class="small">Élèves par poste<br><select data-gm-par><option value="1" ${GM.par===1?'selected':''}>1</option><option value="2" ${GM.par===2?'selected':''}>2 (binômes)</option></select></label>
      <button class="btn" data-gm-hasard>🎲 Répartir au hasard</button><button class="btn ghost" data-gm-vider>Vider</button>
      <span style="flex:1"></span>
      <button class="btn" data-gm-afficher>🖨 Afficher / imprimer</button>
      <button class="btn primary" data-gm-rep-ok ${GM.rep.sale?'':'disabled'}>Enregistrer</button></div>
      ${autres.length?`<p class="small muted" style="margin:10px 0 0">Des élèves de cette classe sont aussi placés dans un autre atelier : ils y restent.</p>`:''}</div>
    ${el.length?`<div class="grid g2"><div class="card pad"><h3 style="margin-bottom:8px">Élèves de la classe</h3>
      <table class="t"><thead><tr><th>Élève</th><th>Poste</th></tr></thead><tbody>
      ${el.map(e=>{ const p=posteDe(e.mail); return `<tr><td>${esc(e.nom)}</td><td><select data-gm-place="${esc(e.mail)}"><option value="">—</option>${ms.map(m=>`<option value="${m.id}" ${p===m.id?'selected':''}>${esc((m.poste?m.poste+' · ':'')+m.nom)}</option>`).join('')}${p&&!ms.some(m=>m.id===p)?`<option value="${p}" selected>(autre atelier)</option>`:''}</select></td></tr>`; }).join('')}
      </tbody></table></div>
      <div class="card pad"><h3 style="margin-bottom:8px">Postes</h3>${ms.map(m=>{ const L=GM.rep.postes[m.id]||[]; return `<div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line-2)"><span><b>${esc(m.poste||'')}</b> ${esc(m.nom)}</span><span class="small ${L.length>2?'':'muted'}">${esc(gmNoms(L))}</span></div>`; }).join('')}</div></div>`
     :`<div class="card pad"><p class="muted">Aucun élève dans cette classe pour le moment.</p></div>`}`;
}
function gmPlacer(mail, mid){
  Object.keys(GM.rep.postes).forEach(k=>{ GM.rep.postes[k]=(GM.rep.postes[k]||[]).filter(x=>x!==mail); if(!GM.rep.postes[k].length) delete GM.rep.postes[k]; });
  if(mid){ const L=GM.rep.postes[mid]=GM.rep.postes[mid]||[]; if(L.length>=2){ toast('Deux élèves au plus par poste'); return false; } L.push(mail); }
  GM.rep.sale=true; return true;
}
function gmHasard(){
  const ms = gmMachines().filter(m=>m.at===GM.at && m.actif), el = elevesOf(GM.cl).map(e=>e.mail);
  ms.forEach(m=>delete GM.rep.postes[m.id]);
  const libres = el.filter(x=>!Object.values(GM.rep.postes).some(L=>L.includes(x))).sort(()=>Math.random()-.5);
  const ordre = ms.slice().sort(()=>Math.random()-.5);
  let i=0; for(const m of ordre){ for(let k=0;k<GM.par && i<libres.length;k++){ (GM.rep.postes[m.id]=GM.rep.postes[m.id]||[]).push(libres[i++]); } }
  for(const m of ordre){ if(i>=libres.length) break; const L=GM.rep.postes[m.id]=GM.rep.postes[m.id]||[]; if(L.length<2) L.push(libres[i++]); }
  GM.rep.sale=true;
  if(i<libres.length) toast(`${libres.length-i} élève(s) sans poste : il n’y a pas assez de machines.`);
}
function gmAfficher(){
  const ms = gmMachines().filter(m=>m.at===GM.at), at = (gmAteliers().find(a=>a.id===GM.at)||{}).nom||'', c=cls(GM.cl).nom;
  const lignes = ms.filter(m=>(GM.rep.postes[m.id]||[]).length).map(m=>`<tr><td style="font-weight:800;padding:10px 16px">${esc(m.poste||'')}</td><td style="padding:10px 16px">${esc(m.nom)}</td><td style="padding:10px 16px;font-weight:700">${esc(gmNoms(GM.rep.postes[m.id]))}</td></tr>`).join('');
  const html = `<h2 style="margin:0 0 4px">${esc(at)} — ${esc(c)}</h2><p style="margin:0 0 14px;color:#666">${new Date().toLocaleDateString('fr-BE',{weekday:'long',day:'numeric',month:'long'})}</p>
    <table style="border-collapse:collapse;font-size:22px;width:100%">${lignes||'<tr><td>Personne n’est encore placé.</td></tr>'}</table>`;
  const md = modal('Qui va à quel poste', `<div style="max-height:70vh;overflow:auto">${html}</div><div class="row" style="margin-top:14px"><button class="btn primary" data-gm-print>🖨 Imprimer</button></div>`);
  md.querySelector('[data-gm-print]').onclick=()=>{ const w=window.open('', '_blank'); if(!w){ toast('Autorise les fenêtres pour imprimer'); return; }
    w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Répartition</title><style>body{font-family:system-ui,sans-serif;margin:30px}td{border-bottom:1px solid #ccc}</style></head><body>${html}</body></html>`); w.document.close(); w.focus(); w.print(); };
}

/* ---------- historique ---------- */
function gmVueHisto(){
  const L = GM.d.ots.filter(o=>{ const m=gmMach(o.mid); return (!m || m.at===GM.at); }).sort((a,b)=>b.n-a.n);
  return `<div class="card pad"><p class="small muted" style="margin-top:0">Les ordres de travail des 60 derniers jours dans cet atelier.</p>
    ${L.length?`<div style="overflow-x:auto"><table class="t"><thead><tr><th>OT</th><th>Date</th><th>Poste</th><th>Élèves</th><th>Panne à trouver</th><th>Statut</th><th>Durée</th><th>Essais</th><th>Note</th><th></th></tr></thead><tbody>
    ${L.map(o=>{ const [c,l]=gmStatut(o); return `<tr><td>${o.n}</td><td class="small">${gmHeure(o.t0)}</td><td>${esc(o.poste||'')} ${esc(o.mnom)}</td><td class="small">${esc(gmNoms(o.eleves))}</td><td>${esc(o.organe)}<div class="tiny muted">${esc(o.nom||'')}</div></td>
      <td><span class="chip ${c}">${l}</span></td><td>${o.tLeve?gmDur(o.tLeve-o.t0):'—'}</td><td>${(o.essais||[]).length}</td><td>${o.note!=null&&o.note!==''?esc(o.note)+'/20':'—'}</td><td><button class="btn sm" data-gm-ot="${o.n}">Voir</button></td></tr>`; }).join('')}
    </tbody></table></div>`:'<p class="muted">Aucun ordre de travail pour le moment.</p>'}</div>`;
}
function gmVoirOt(n){
  const o = GM.d.ots.find(x=>x.n===n); if(!o) return;
  const b = o.bon||{}, bloc=(t,v)=>`<div style="margin:8px 0"><div class="kicker">${t}</div><div style="white-space:pre-wrap">${v?esc(v):'<span class="muted">—</span>'}</div></div>`;
  const md = modal(`Ordre de travail n° ${o.n}`, `<p class="small muted" style="margin-top:0">${esc(o.poste||'')} · ${esc(o.mnom)} · ${gmHeure(o.t0)} · ${esc(gmNoms(o.eleves))}</p>
    ${bloc('Symptôme signalé', o.symptome)}${bloc('Panne créée', `Relais ${o.rel} · ${o.nom||''} → ${o.organe}`)}
    ${bloc('Mesures et contrôles', b.mesures)}${bloc('Diagnostic', b.diag)}${bloc('Compte rendu', b.cr)}
    <div class="kicker">Organes désignés</div><div class="small">${(o.essais||[]).map(e=>`${gmHeure(e.t)} · ${esc(e.organe)} ${gmN(e.organe)===gmN(o.organe)?'✔':'✘'}`).join('<br>')||'—'}</div>
    <div class="row wrap" style="gap:10px;margin-top:14px;align-items:flex-end"><label class="small">Note /20<br><input type="number" min="0" max="20" step="0.5" style="width:80px" data-gm-note value="${o.note!=null?esc(o.note):''}"></label>
      <label class="small" style="flex:1">Remarque<br><input type="text" style="width:100%" data-gm-com value="${esc(o.com||'')}"></label><button class="btn primary" data-gm-noter>Enregistrer</button></div>`);
  md.querySelector('[data-gm-noter]').onclick=async()=>{ const note=md.querySelector('[data-gm-note]').value, com=md.querySelector('[data-gm-com]').value;
    if(await act('gmaoOtNote', { n:o.n, note, com }, 'Enregistré')){ o.note=note===''?'':+note; o.com=com; closeModal(); gmRedessiner(); } };
}
const gmN = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function gmChoisir(mid){
  const m=gmMach(mid), cat=GM.d.cats[mid]||{relais:[]}, pan=cat.relais.filter(r=>r.organe), el=(GM.d.reps[GM.cl]||{}).postes&&GM.d.reps[GM.cl].postes[mid]||[];
  if(!pan.length){ toast('Le catalogue de cette machine est vide : remplis-le dans « Machines et pannes ».'); return; }
  const tous = elevesOf(GM.cl);
  const md = modal(`Panne choisie — ${m.nom}`, `<label class="small">Panne<br><select data-gm-rel style="width:100%">${pan.map(r=>`<option value="${r.n}">Relais ${r.n} · ${esc(r.organe)} — ${esc(r.symptome||r.nom)}${r.actif?'':' (inactive)'}</option>`).join('')}</select></label>
    <div class="row wrap" style="gap:10px;margin-top:10px">${[0,1].map(i=>`<label class="small">Élève ${i+1}<br><select data-gm-elv><option value="">—</option>${tous.map(e=>`<option value="${esc(e.mail)}" ${el[i]===e.mail?'selected':''}>${esc(e.nom)}</option>`).join('')}</select></label>`).join('')}</div>
    <button class="btn primary" style="margin-top:14px" data-gm-creer>Créer l’ordre de travail</button>`);
  md.querySelector('[data-gm-creer]').onclick=async()=>{ const eleves=[...md.querySelectorAll('[data-gm-elv]')].map(s=>s.value).filter(Boolean);
    if(!eleves.length){ toast('Choisis au moins un élève'); return; }
    const r=await act('gmaoOtCreer', { mid, rel:+md.querySelector('[data-gm-rel]').value, eleves, cl:GM.cl }, 'Panne créée'); if(r){ closeModal(); await gmCharger(); gmRedessiner(); } };
}

/* ---------- machines et pannes (réglages) ---------- */
function gmVueMachines(){
  if(!GM.cfgEd) GM.cfgEd = { cfg: gmClone(GM.d.cfg), sale:false };
  if(GM.edit) return gmVueCatalogue();
  const C = GM.cfgEd.cfg;
  const optAt = sel => C.ateliers.map(a=>`<option value="${a.id}" ${sel===a.id?'selected':''}>${esc(a.nom)}</option>`).join('');
  return `<div class="card pad" style="margin-bottom:16px">
      <div class="row between wrap"><h3>Machines</h3><div class="row" style="gap:8px"><button class="btn sm" data-gm-addm>+ Ajouter une machine</button><button class="btn primary" data-gm-cfg-ok ${GM.cfgEd.sale?'':'disabled'}>Enregistrer</button></div></div>
      <div style="overflow-x:auto"><table class="t"><thead><tr><th>Poste</th><th>Nom</th><th>Atelier</th><th>IP de la carte</th><th>Port</th><th>Protocole</th><th>Relais</th><th>Active</th><th>Carte</th><th>Pannes</th><th></th></tr></thead><tbody>
      ${C.machines.map((m,i)=>{ const cat=GM.d.cats[m.id]; const nb=cat?cat.relais.filter(r=>r.actif&&r.organe).length:0; return `<tr>
        <td><input data-gm-m="${i}" data-k="poste" value="${esc(m.poste||'')}" style="width:52px"></td>
        <td><input data-gm-m="${i}" data-k="nom" value="${esc(m.nom)}" style="min-width:180px"></td>
        <td><select data-gm-m="${i}" data-k="at">${optAt(m.at)}</select></td>
        <td><input data-gm-m="${i}" data-k="ip" value="${esc(m.ip||'')}" placeholder="192.168.1.200" style="width:130px"></td>
        <td><input data-gm-m="${i}" data-k="port" type="number" value="${esc(m.port||4196)}" style="width:76px"></td>
        <td><select data-gm-m="${i}" data-k="mode"><option value="rtu" ${m.mode!=='tcp'?'selected':''}>RTU dans TCP</option><option value="tcp" ${m.mode==='tcp'?'selected':''}>Modbus TCP</option></select></td>
        <td><select data-gm-m="${i}" data-k="nb">${GM_NBS.map(n=>`<option value="${n}" ${gmNb(m)===n?'selected':''}>${n}</option>`).join('')}</select></td>
        <td><input type="checkbox" data-gm-m="${i}" data-k="actif" ${m.actif!==false?'checked':''}></td>
        <td>${GM.d.cfg.machines.some(x=>x.id===m.id)?gmCarteEtat(m):'<span class="chip">à enregistrer</span>'}</td>
        <td><button class="btn sm" data-gm-cat="${m.id}" ${GM.d.cfg.machines.some(x=>x.id===m.id)?'':'disabled'}>${nb} panne${nb>1?'s':''} ›</button></td>
        <td><button class="btn sm ghost" data-gm-delm="${i}" title="Supprimer">✕</button></td></tr>`; }).join('')}
      </tbody></table></div>
      <p class="tiny muted">« Relais » : le nombre de relais de la carte (8, 16, 30 ou 32). Réglage d’usine des cartes Waveshare : 192.168.1.200, port 4196, « RTU dans TCP ». Change l’IP de chaque carte (page web de la carte) pour qu’elles soient toutes différentes.</p></div>
    <div class="grid g2">
      <div class="card pad"><div class="row between"><h3>Ateliers</h3><button class="btn sm" data-gm-adda>+ Ajouter</button></div>
        ${C.ateliers.map((a,i)=>`<div class="row" style="gap:8px;margin-top:8px"><input data-gm-a="${i}" value="${esc(a.nom)}" style="flex:1"><button class="btn sm ghost" data-gm-dela="${i}" title="Supprimer">✕</button></div>`).join('')}</div>
      <div class="card pad"><h3>PC de l’atelier (agent)</h3>
        <p class="small">${gmAgentChip()} ${GM.d.agent?`<span class="muted">dernier contact ${gmHeure(GM.d.agent.t)}${GM.d.agent.v?' · version '+esc(GM.d.agent.v):''}</span>`:''}</p>
        <p class="small muted">Le PC de l’atelier fait tourner le petit programme <b>agent-pannes</b> : il lit ici les pannes à créer et commande les cartes relais. Installation : <a href="${GM_AGENT_URL}" target="_blank" rel="noopener">mode d’emploi et fichiers</a>. La clé de l’agent se crée dans l’éditeur Apps Script (fonction <code>cleAgent</code>).</p>
        <button class="btn sm" data-gm-repos-tout>Tout remettre au repos (tous les ateliers)</button></div></div>`;
}
function gmVueCatalogue(){
  const m = gmMach(GM.edit); if(!m){ GM.edit=null; return gmVueMachines(); }
  if(!GM.catEd || GM.catEd.mid!==m.id){
    const cat = gmClone(GM.d.cats[m.id] || { relais:[], composants:[] }), rel=[];
    for(let n=1;n<=gmNb(m);n++) rel.push(cat.relais.find(r=>r.n===n) || { n, nom:'', type:'nf', symptome:'', organe:'', niveau:1, actif:false });
    GM.catEd = { mid:m.id, relais:rel, composants:(cat.composants||[]).join('\n'), sale:false };
  }
  const E = GM.catEd, T = (GM.d.test||{})[m.id]||{}, enCours = gmEnCours(m.id);
  return `<div class="card pad">
    <div class="row between wrap"><div><button class="btn sm ghost" data-gm-retour>‹ Machines</button> <b style="font-size:17px">${esc(m.poste||'')} · ${esc(m.nom)}</b> ${gmCarteEtat(m)}</div>
      <button class="btn primary" data-gm-cat-ok ${E.sale?'':'disabled'}>Enregistrer le catalogue</button></div>
    <p class="small muted">Une ligne par relais câblé. <b>Ce que le relais coupe</b> reste caché aux élèves ; ils voient seulement le <b>symptôme</b>, dit comme le dirait l’opérateur, et doivent désigner l’<b>organe en défaut</b> dans une liste (tous les organes de ce catalogue, plus les autres composants ci-dessous). Seules les pannes cochées sont tirées au sort.
    « Tester » excite le relais sans ordre de travail, pour vérifier le câblage${enCours?' — <b>une panne est en cours sur cette machine</b>':''}.</p>
    <div style="overflow-x:auto"><table class="t"><thead><tr><th>Relais</th><th>Active</th><th>Ce que le relais coupe</th><th>Type</th><th>Symptôme (opérateur)</th><th>Organe à trouver</th><th>Niveau</th><th>Tester</th></tr></thead><tbody>
    ${E.relais.map((r,i)=>`<tr><td><b>${r.n}</b></td><td><input type="checkbox" data-gm-r="${i}" data-k="actif" ${r.actif?'checked':''}></td>
      <td><input data-gm-r="${i}" data-k="nom" value="${esc(r.nom)}" placeholder="${i?'':'ex. signal capteur B1 → I0.2'}" style="min-width:180px"></td>
      <td><select data-gm-r="${i}" data-k="type">${GM_TYPES.map(([k,l])=>`<option value="${k}" ${r.type===k?'selected':''}>${l}</option>`).join('')}</select></td>
      <td><input data-gm-r="${i}" data-k="symptome" value="${esc(r.symptome)}" placeholder="${i?'':'ex. les pièces métalliques ne sont plus éjectées'}" style="min-width:240px"></td>
      <td><input data-gm-r="${i}" data-k="organe" value="${esc(r.organe)}" placeholder="${i?'':'ex. B1'}" style="width:120px"></td>
      <td><select data-gm-r="${i}" data-k="niveau">${[1,2,3].map(n=>`<option value="${n}" ${+r.niveau===n?'selected':''}>${n}</option>`).join('')}</select></td>
      <td style="white-space:nowrap"><button class="btn sm ${T[r.n]==='on'?'primary':''}" data-gm-test="${r.n}" data-v="on" ${m.ip?'':'disabled'}>Panne</button> <button class="btn sm ${T[r.n]==='int'?'primary':''}" data-gm-test="${r.n}" data-v="int" ${m.ip?'':'disabled'}>Faux contact</button></td></tr>`).join('')}
    </tbody></table></div>
    <label class="small" style="display:block;margin-top:14px"><b>Autres composants</b> proposés dans la liste de l’élève (un par ligne), pour qu’il ne trouve pas au hasard<br>
      <textarea data-gm-comp rows="4" style="width:100%;max-width:520px" placeholder="Q1&#10;F2&#10;Bornier X1">${esc(E.composants)}</textarea></label>
  </div>`;
}
async function gmTester(mid, n, v){
  const T=(GM.d.test||{})[mid]||{}, nv = T[n]===v ? '' : v;
  const r = await act('gmaoTest', { mid, n, v:nv }); if(r){ GM.d.test=r.test; gmRedessiner(); toast(nv?'Relais '+n+' excité (test)':'Relais '+n+' au repos'); }
}

/* ---------- liaisons ---------- */
function bindGmao(m){
  const q=(s,f)=>m.querySelectorAll(s).forEach(f);
  q('[data-gm-depart]', b=>b.onclick=async()=>{ const r=await act('gmaoCfgSet', { cfg:GM_DEPART }, 'Machines créées'); if(r){ await gmCharger(); GM.vue='machines'; GM.cfgEd=null; gmRedessiner(); } });
  q('[data-gm-vue]', b=>b.onclick=()=>{ if(GM.vue==='machines' && GM.cfgEd && GM.cfgEd.sale && !confirm('Quitter sans enregistrer les machines ?')) return; if(GM.catEd && GM.catEd.sale && !confirm('Quitter sans enregistrer le catalogue ?')) return;
    GM.vue=b.dataset.gmVue; GM.cfgEd=null; GM.catEd=null; GM.edit=null; GM.rep=null; gmRedessiner(); });
  q('[data-gm-at]', b=>b.onclick=()=>{ if(GM.rep && GM.rep.sale && !confirm('Quitter sans enregistrer la répartition ?')) return; GM.at=b.dataset.gmAt; GM.rep=null; const R=(GM.d.reps[GM.cl]||{}); if(R.at!==GM.at) GM.cl=''; gmRedessiner(); });
  q('[data-gm-cl]', s=>s.onchange=()=>{ if(GM.rep && GM.rep.sale && !confirm('Quitter sans enregistrer la répartition ?')){ s.value=GM.cl; return; } GM.cl=s.value; GM.rep=null; gmRedessiner(); });
  q('[data-gm-niv]', s=>s.onchange=()=>{ GM.niv=+s.value; });
  q('[data-gm-par]', s=>s.onchange=()=>{ GM.par=+s.value; });
  q('[data-gm-vu]', b=>b.onclick=()=>gmVu(b.dataset.gmVu.split(',').map(Number)));
  q('[data-gm-ot]', b=>b.onclick=()=>gmVoirOt(+b.dataset.gmOt));
  q('[data-gm-annul]', b=>b.onclick=async()=>{ if(!confirm('Annuler cette panne ? Le relais retombe et l’ordre de travail est fermé.')) return; if(await act('gmaoOtAnnuler', { n:+b.dataset.gmAnnul }, 'Panne annulée')){ await gmCharger(); gmRedessiner(); } });
  q('[data-gm-choisir]', b=>b.onclick=()=>gmChoisir(b.dataset.gmChoisir));
  q('[data-gm-lancer]', b=>b.onclick=async()=>{
    if(!gmAgentOk() && !confirm('Le PC de l’atelier est hors ligne : les ordres de travail seront créés, mais les relais ne bougeront qu’à son retour. Continuer ?')) return;
    const mids=gmMachines().filter(x=>x.at===GM.at).map(x=>x.id);
    const r=await act('gmaoLancer', { cl:GM.cl, niv:GM.niv, mids }); if(!r) return;
    await gmCharger(); gmRedessiner();
    const s=r.sautes.map(x=>`${(gmMach(x.mid)||{}).nom||x.mid} : ${x.pourquoi}`);
    if(s.length) modal('Pannes lancées', `<p>${r.ots.length} ordre(s) de travail créé(s).</p><div class="note warn"><b>Postes sautés</b>${s.map(esc).join('<br>')}</div>`);
    else toast(`${r.ots.length} panne(s) lancée(s)`);
  });
  q('[data-gm-repos]', b=>b.onclick=async()=>{ if(!confirm('Remettre au repos toutes les machines de cet atelier ? Les ordres de travail en cours sont annulés.')) return; if(await act('gmaoToutLever', { at:GM.at }, 'Atelier au repos')){ await gmCharger(); gmRedessiner(); } });
  q('[data-gm-repos-tout]', b=>b.onclick=async()=>{ if(!confirm('Remettre au repos toutes les machines de tous les ateliers ?')) return; if(await act('gmaoToutLever', {}, 'Tout est au repos')){ await gmCharger(); gmRedessiner(); } });
  /* répartition */
  q('[data-gm-place]', s=>s.onchange=()=>{ if(!gmPlacer(s.dataset.gmPlace, s.value)) s.value=''; gmRedessiner(); });
  q('[data-gm-hasard]', b=>b.onclick=()=>{ gmHasard(); gmRedessiner(); });
  q('[data-gm-vider]', b=>b.onclick=()=>{ gmMachines().filter(x=>x.at===GM.at).forEach(x=>delete GM.rep.postes[x.id]); GM.rep.sale=true; gmRedessiner(); });
  q('[data-gm-afficher]', b=>b.onclick=gmAfficher);
  q('[data-gm-rep-ok]', b=>b.onclick=async()=>{ const r=await act('gmaoRepSet', { cl:GM.cl, rep:{ at:GM.at, postes:GM.rep.postes } }, 'Répartition enregistrée'); if(r){ GM.d.reps[GM.cl]={ at:GM.at, postes:gmClone(GM.rep.postes), maj:Date.now() }; GM.rep.sale=false; gmRedessiner(); } });
  /* machines */
  q('[data-gm-m]', el=>el.onchange=()=>{ const M=GM.cfgEd.cfg.machines[+el.dataset.gmM], k=el.dataset.k; M[k]= k==='actif'?el.checked : (k==='port'||k==='nb')?+el.value : el.value.trim(); GM.cfgEd.sale=true; const ok=m.querySelector('[data-gm-cfg-ok]'); if(ok) ok.disabled=false; });
  q('[data-gm-a]', el=>el.onchange=()=>{ GM.cfgEd.cfg.ateliers[+el.dataset.gmA].nom=el.value.trim(); GM.cfgEd.sale=true; gmRedessiner(); });
  q('[data-gm-addm]', b=>b.onclick=()=>{ const C=GM.cfgEd.cfg, nom=prompt('Nom de la machine ?'); if(!nom) return;
    let id=gmN(nom).slice(0,16)||'machine', k=id, i=2; while(C.machines.some(x=>x.id===k)) k=id.slice(0,14)+'-'+(i++);
    C.machines.push({ id:k, nom:nom.trim(), at:GM.at||(C.ateliers[0]||{}).id||'', poste:'', ip:'', port:4196, mode:'rtu', nb:16, actif:true }); GM.cfgEd.sale=true; gmRedessiner(); });
  q('[data-gm-delm]', b=>b.onclick=()=>{ const C=GM.cfgEd.cfg, M=C.machines[+b.dataset.gmDelm]; if(!confirm(`Supprimer « ${M.nom} » ? Son catalogue de pannes reste gardé si tu la recrées avec le même nom.`)) return; C.machines.splice(+b.dataset.gmDelm,1); GM.cfgEd.sale=true; gmRedessiner(); });
  q('[data-gm-adda]', b=>b.onclick=()=>{ const C=GM.cfgEd.cfg, nom=prompt('Nom de l’atelier ?'); if(!nom) return; let id=gmN(nom).slice(0,16)||'atelier', k=id, i=2; while(C.ateliers.some(x=>x.id===k)) k=id.slice(0,14)+'-'+(i++); C.ateliers.push({ id:k, nom:nom.trim() }); GM.cfgEd.sale=true; gmRedessiner(); });
  q('[data-gm-dela]', b=>b.onclick=()=>{ const C=GM.cfgEd.cfg, A=C.ateliers[+b.dataset.gmDela]; if(C.machines.some(x=>x.at===A.id)){ toast('Déplace ou supprime d’abord les machines de cet atelier'); return; } C.ateliers.splice(+b.dataset.gmDela,1); GM.cfgEd.sale=true; gmRedessiner(); });
  q('[data-gm-cfg-ok]', b=>b.onclick=async()=>{
    const trop=GM.cfgEd.cfg.machines.filter(x=>((GM.d.cats[x.id]||{}).relais||[]).some(r=>r.n>gmNb(x)));
    if(trop.length && !confirm('Le catalogue de '+trop.map(x=>x.nom).join(', ')+' utilise des relais au-delà du nouveau nombre : ces pannes ne seront plus tirées. Continuer ?')) return;
    const r=await act('gmaoCfgSet', { cfg:GM.cfgEd.cfg }, 'Machines enregistrées'); if(r){ GM.d.cfg=r.cfg; GM.cfgEd=null; await gmCharger(); gmRedessiner(); } });
  q('[data-gm-cat]', b=>b.onclick=()=>{ if(GM.cfgEd.sale && !confirm('Les changements des machines ne sont pas enregistrés. Continuer ?')) return; GM.edit=b.dataset.gmCat; GM.catEd=null; gmRedessiner(); window.scrollTo(0,0); });
  /* catalogue */
  q('[data-gm-retour]', b=>b.onclick=()=>{ if(GM.catEd && GM.catEd.sale && !confirm('Quitter sans enregistrer le catalogue ?')) return; GM.edit=null; GM.catEd=null; GM.cfgEd=null; gmRedessiner(); });
  const salir=()=>{ GM.catEd.sale=true; const ok=m.querySelector('[data-gm-cat-ok]'); if(ok) ok.disabled=false; };
  q('[data-gm-r]', el=>el.onchange=()=>{ const R=GM.catEd.relais[+el.dataset.gmR], k=el.dataset.k; R[k]= k==='actif'?el.checked : k==='niveau'?+el.value : el.value.trim();
    if(k!=='actif' && R.organe && R.symptome && !R.actif && k!=='niveau' && k!=='type'){ R.actif=true; const c=m.querySelector(`[data-gm-r="${el.dataset.gmR}"][data-k="actif"]`); if(c) c.checked=true; } salir(); });
  q('[data-gm-comp]', el=>el.oninput=()=>{ GM.catEd.composants=el.value; salir(); });
  q('[data-gm-cat-ok]', b=>b.onclick=async()=>{ const E=GM.catEd;
    const relais=E.relais.filter(r=>r.nom||r.organe||r.symptome).map(r=>({ n:r.n, nom:r.nom, type:r.type, symptome:r.symptome, organe:r.organe, niveau:+r.niveau||1, actif:!!(r.actif && r.organe) }));
    const sans=E.relais.filter(r=>r.actif && !r.organe).map(r=>r.n); if(sans.length) toast('Relais '+sans.join(', ')+' : organe à trouver manquant, panne désactivée');
    const r=await act('gmaoCatSet', { mid:E.mid, cat:{ relais, composants:E.composants.split('\n').map(x=>x.trim()).filter(Boolean) } }, 'Catalogue enregistré');
    if(r){ GM.d.cats[E.mid]={ relais, composants:E.composants.split('\n').map(x=>x.trim()).filter(Boolean) }; E.sale=false; GM.catEd=null; gmRedessiner(); } });
  q('[data-gm-test]', b=>b.onclick=()=>gmTester(GM.edit, +b.dataset.gmTest, b.dataset.v));
}
/* le temps écoulé des pannes en cours avance tout seul */
setInterval(()=>document.querySelectorAll('[data-gm-depuis]').forEach(s=>{ s.textContent=gmDur(Date.now()-(+s.dataset.gmDepuis)); }), 20000);

/* =========================================================
   VUE ÉLÈVE — onglet « Maintenance »
   ========================================================= */
function gmEleveVisible(){ return !!(GM.el && (GM.el.poste || GM.el.ots.length)); }
function gmBanniere(){
  if(!GM.el) return '';
  const o = GM.el.ots.find(x=>x.statut==='ouvert' || x.statut==='leve');
  if(o) return `<button class="ccard" data-go="maint" style="margin-bottom:18px;width:100%;border-color:var(--bad)"><span class="kicker" style="color:var(--bad)">🔧 Ordre de travail n° ${o.n}</span><span class="t1">${esc(o.poste||'')} · ${esc(o.mnom)}</span><span class="small muted">${esc(o.symptome||'')}</span></button>`;
  if(GM.el.poste) return `<div class="note" style="margin-bottom:18px"><b>Ton poste à l’atelier : ${esc(GM.el.poste.poste||'')} · ${esc(GM.el.poste.nom)}</b>${GM.el.poste.avec.length?'Avec '+esc(GM.el.poste.avec.join(' et '))+'.':''}</div>`;
  return '';
}
function pageGmaoEleve(){
  const head=`<div class="page-head"><div><div class="kicker">Maintenance</div><h1>Mes ordres de travail</h1></div></div>`;
  if(!GM.el){ gmCharger().then(()=>{ if(S.tab==='maint') gmRedessiner(); }); return head+'<p class="muted">Chargement…</p>'; }
  const P=GM.el.poste, ouverts=GM.el.ots.filter(o=>o.statut==='ouvert'||o.statut==='leve'), finis=GM.el.ots.filter(o=>o.statut==='clos');
  return head+(P?`<div class="note" style="margin-bottom:16px"><b>Ton poste : ${esc(P.poste||'')} · ${esc(P.nom)}</b>${esc(P.at)}${P.avec.length?' · avec '+esc(P.avec.join(' et ')):''}</div>`:'')+
    (ouverts.length?ouverts.map(gmOtCarte).join(''):`<div class="card pad"><p class="muted" style="margin:0">Pas d’ordre de travail en cours. Quand ton prof lance les pannes, ton ordre de travail apparaît ici.</p></div>`)+
    (finis.length?`<div class="card pad" style="margin-top:18px"><h3>Terminés</h3><table class="t"><thead><tr><th>OT</th><th>Machine</th><th>Organe</th><th>Durée</th></tr></thead><tbody>${finis.map(o=>`<tr><td>${o.n}</td><td>${esc(o.poste||'')} ${esc(o.mnom)}</td><td>${esc(o.organe||'')}</td><td>${gmDur((o.tLeve||o.tClos)-o.t0)}</td></tr>`).join('')}</tbody></table></div>`:'');
}
function gmOtCarte(o){
  const b = Object.assign({}, o.bon||{}, GM.brouillon[o.n]||{}), leve = o.statut==='leve';
  const ta = (k,lbl,ph,rows=3)=>`<label class="small" style="display:block;margin-top:12px"><b>${lbl}</b><textarea data-gm-bon="${o.n}" data-k="${k}" rows="${rows}" style="width:100%" placeholder="${ph}">${esc(b[k]||'')}</textarea></label>`;
  return `<div class="card pad" style="margin-bottom:16px;border-color:${leve?'var(--ok)':'var(--bad)'}">
    <div class="row between wrap"><div><div class="kicker">Ordre de travail n° ${o.n}</div><h2 style="margin:2px 0">${esc(o.poste||'')} · ${esc(o.mnom)}</h2></div>
      <span class="chip ${leve?'ok':'bad'}">${leve?'Panne levée : vérifie et clôture':'Machine à l’arrêt'}</span></div>
    <div class="grid g3 small" style="margin:10px 0;gap:8px"><div><span class="muted">Demandé le</span><br><b>${gmHeure(o.t0)}</b></div><div><span class="muted">Demandeur</span><br><b>Production${o.par?' ('+esc(o.par)+')':''}</b></div><div><span class="muted">Intervenant(s)</span><br><b>${esc((o.noms||[]).join(' et '))}</b></div></div>
    <div class="note warn"><b>Symptôme signalé par l’opérateur</b>« ${esc(o.symptome||'—')} »</div>
    <h3 style="margin-top:16px">Bon d’intervention</h3>
    ${ta('mesures','Mesures et contrôles effectués','ex. tension aux bornes de B1, état de l’entrée I0.2 sur l’automate…')}
    ${ta('diag','Diagnostic','Ce que tu as trouvé, et comment.')}
    ${leve?`<div class="note ok" style="margin-top:12px"><b>Organe en défaut : ${esc(o.organe||'')}</b>La machine redémarre. Vérifie son fonctionnement sur un cycle complet, puis rédige le compte rendu.</div>
      ${ta('cr','Compte rendu de l’intervention','Ce que tu as fait, les pièces remplacées, l’essai de remise en service.')}
      <button class="btn ok" style="margin-top:12px" data-gm-clore="${o.n}">Clôturer l’ordre de travail</button>`
    :`<div class="row wrap" style="gap:10px;margin-top:12px;align-items:flex-end"><label class="small"><b>Organe en défaut</b><br><select data-gm-organe="${o.n}"><option value="">— choisis —</option>${(o.choix||[]).map(c=>`<option>${esc(c)}</option>`).join('')}</select></label>
      <button class="btn primary" data-gm-diag="${o.n}">Remettre en service</button></div>
      ${(o.essais||[]).length?`<p class="small muted" style="margin-top:8px">Déjà essayé : ${o.essais.map(e=>esc(e.organe)).join(', ')} — la machine ne repartait pas.</p>`:''}`}
  </div>`;
}
async function gmSauverBon(n){ const d=GM.brouillon[n]; if(!d) return; const r=await act('gmaoBon', { n, bon:d }); if(r){ const o=GM.el.ots.find(x=>x.n===n); if(o) o.bon=Object.assign({}, o.bon||{}, d); delete GM.brouillon[n]; } }
function bindGmaoEleve(m){
  m.querySelectorAll('[data-gm-bon]').forEach(t=>{ const n=+t.dataset.gmBon;
    t.oninput=()=>{ (GM.brouillon[n]=GM.brouillon[n]||{})[t.dataset.k]=t.value; };
    t.onblur=()=>gmSauverBon(n); });
  m.querySelectorAll('[data-gm-diag]').forEach(b=>b.onclick=async()=>{ const n=+b.dataset.gmDiag, organe=m.querySelector(`[data-gm-organe="${n}"]`).value;
    if(!organe){ toast('Choisis l’organe en défaut'); return; }
    await gmSauverBon(n);
    b.disabled=true; const r=await act('gmaoDiag', { n, organe }); b.disabled=false; if(!r) return;
    const i=GM.el.ots.findIndex(x=>x.n===n); if(i>=0) GM.el.ots[i]=r.ot;
    gmRedessiner();
    if(r.juste) toast('✔ La machine redémarre : vérifie-la et clôture l’ordre de travail');
    else modal('La machine ne repart pas', `<p>Ce n’est pas <b>${esc(organe)}</b> : la panne est toujours là.</p><p class="small muted">Reprends tes mesures avant de remplacer autre chose : en entreprise, chaque pièce changée pour rien coûte du temps et de l’argent. Ton prof voit tes essais.</p>`);
  });
  m.querySelectorAll('[data-gm-clore]').forEach(b=>b.onclick=async()=>{ const n=+b.dataset.gmClore; const cr=(GM.brouillon[n]||{}).cr ?? ((GM.el.ots.find(x=>x.n===n)||{}).bon||{}).cr ?? '';
    if(!String(cr).trim()){ toast('Rédige d’abord le compte rendu'); return; }
    await gmSauverBon(n); const r=await act('gmaoClore', { n, cr }, 'Ordre de travail clôturé'); if(r){ const i=GM.el.ots.findIndex(x=>x.n===n); if(i>=0) GM.el.ots[i]=r.ot; gmRedessiner(); } });
}
