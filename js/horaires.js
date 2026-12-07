/* =========================================================
   HORAIRES EN PDF — un par classe (ou groupe de CT) et un par prof
   Serveur : horaireSet / horaireGet / horaireDel (bloc « horaires » de Api.gs).
   - Un prof voit tous les horaires (onglet Agenda, carte « Horaires ») ; il dépose celui de ses classes
     et le sien. Le coordinateur peut tout déposer.
   - Un élève ne voit que l'horaire de sa classe (et de son groupe de CT en 3QEM) : bouton sur son accueil.
   S.horaires = { 'classe:<id>' | 'prof:<adresse>': {nom, taille, n, maj, par} } (reçu au démarrage, déjà filtré pour l'élève).
   ========================================================= */
const HOR_MAX = 1500000;   // 1,5 Mo
const horTaille = o => o < 1e6 ? Math.max(1, Math.round(o/1000))+' Ko' : String(Math.round(o/1e5)/10).replace('.',',')+' Mo';
const horDate = t => t ? new Date(t).toLocaleDateString('fr-BE', { day:'numeric', month:'short', year:'numeric' }) : '';
function horPeutDeposer(cible){
  if(!isProf()) return false; if(isCoord()) return true;
  const [type, id] = [cible.slice(0, cible.indexOf(':')), cible.slice(cible.indexOf(':')+1)];
  const prof = cl => AFFECT.some(a=>a.cl===cl && a.profs.includes(ME));
  return type==='prof' ? id===S.me.mail : id.split('+').some(prof);   // « 3qem1+3qemct1 » : prof du groupe de TP ou du groupe de CT
}
/* 3QEM : un horaire complet par combinaison groupe de TP + groupe de CT */
function horCombis(){
  const ct = CLASSES.filter(c=>c.ct), L = [];
  CLASSES.filter(c=>!c.ct && ct.some(g=>g.fil===c.fil)).forEach(tp=>ct.filter(g=>g.fil===tp.fil).forEach(g=>
    L.push([tp.id+'+'+g.id, tp.nom.replace(/ groupe /, ' ')+' + '+g.nom.replace(/^.*CT groupe /, 'CT ')])));
  return L;
}
/* les horaires d'un élève : l'horaire combiné de ses deux groupes, s'il existe, remplace les deux autres */
function horDeLEleve(){
  const H = S.horaires||{}, combi = S.me.classe+'+'+S.me.ct;
  if(S.me.ct && H['classe:'+combi]) return [[combi, '']];
  return [[S.me.classe, ''], [S.me.ct, 'cours techniques']].filter(([id])=>id && H['classe:'+id]);
}

/* le PDF relu sur le serveur (droits vérifiés là-bas), gardé en mémoire le temps de la session */
const HOR_URL = {}, HOR_ENVOI = {};
async function horBlob(cible){
  if(HOR_URL[cible]) return HOR_URL[cible];
  const r = await act('horaireGet', { cible }); if(!r) return '';
  const bin = atob(r.data.slice(r.data.indexOf(',')+1)), u = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  return HOR_URL[cible] = URL.createObjectURL(new Blob([u], { type:'application/pdf' }));
}
/* ouvrir en grand, dans un nouvel onglet */
async function horOuvrir(cible){
  const w = HOR_URL[cible] ? null : window.open('about:blank', '_blank');   // ouvert tout de suite, sinon le navigateur le bloque
  if(w) try{ w.document.write('<p style="font:16px system-ui;padding:20px">Chargement de l’horaire…</p>'); }catch(e){}
  const url = await horBlob(cible);
  if(!url){ if(w) w.close(); return; }
  if(w) w.location.href = url; else window.open(url, '_blank');
}
/* afficher dans la page (Mes cours) : chargé une fois, puis gardé ouvert ou fermé */
const HOR_VU = {};
async function horAfficher(cible){
  HOR_VU[cible] = !HOR_VU[cible];
  if(HOR_VU[cible] && !HOR_URL[cible]){ render(); await horBlob(cible); }
  render();
}
let HOR_INPUT = null;
function horDeposer(cible){
  /* le champ de fichier est accroché à la page : un champ « volant » peut être effacé par le navigateur
     pendant que la fenêtre de choix est ouverte, et le fichier choisi n'arrive alors jamais (une fois sur deux) */
  if(HOR_INPUT) HOR_INPUT.remove();
  const i = HOR_INPUT = document.createElement('input'); i.type='file'; i.accept='application/pdf,.pdf';
  i.style.cssText='position:fixed;left:-9999px;width:1px;height:1px;opacity:0'; document.body.appendChild(i);
  i.onchange = () => {
    const f = i.files[0]; i.remove(); if(HOR_INPUT===i) HOR_INPUT=null; if(!f) return;
    if(f.type && f.type!=='application/pdf'){ toast('Choisis un fichier PDF'); return; }
    if(f.size > HOR_MAX){ toast('PDF trop lourd : 1,5 Mo au plus'); return; }
    const fr = new FileReader();
    fr.onload = async () => {
      let data = String(fr.result); if(!/^data:application\/pdf;base64,/.test(data)) data = 'data:application/pdf;base64,'+data.slice(data.indexOf(',')+1);
      toast('Envoi de l’horaire…'); HOR_ENVOI[cible]=1; render();
      let r = await act('horaireSet', { cible, nom:f.name.slice(0,80), data }, 'Horaire enregistré');
      if(!r && PEND_ERR && /connexion|occupé/i.test(PEND_ERR)){ await new Promise(x=>setTimeout(x,2000)); r = await act('horaireSet', { cible, nom:f.name.slice(0,80), data }, 'Horaire enregistré'); }   // un second essai si le serveur était occupé
      delete HOR_ENVOI[cible];
      if(r){ S.horaires = Object.assign({}, S.horaires, { [cible]: r.h }); delete HOR_URL[cible]; }
      render();
    };
    fr.readAsDataURL(f);
  };
  i.click();
}
async function horRetirer(cible){
  if(!confirm('Retirer cet horaire ?')) return;
  const r = await act('horaireDel', { cible }, 'Horaire retiré');
  if(r){ const H = Object.assign({}, S.horaires); delete H[cible]; S.horaires = H; render(); }
}
/* boutons (délégation : marche sur toutes les pages) */
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-horvoir],[data-hordep],[data-hordel],[data-horvue]'); if(!b) return;
  e.preventDefault();
  if(b.dataset.horvue) horAfficher(b.dataset.horvue);
  else if(b.dataset.horvoir) horOuvrir(b.dataset.horvoir);
  else if(b.dataset.hordep) horDeposer(b.dataset.hordep);
  else horRetirer(b.dataset.hordel);
});

/* une ligne : nom, état, boutons */
function horLigne(cible, titre){
  const h = (S.horaires||{})[cible], dep = horPeutDeposer(cible);
  return `<tr><td><b>${esc(titre)}</b></td>
    <td class="small muted">${h?`${esc(h.nom)} · ${horTaille(h.taille)} · ${horDate(h.maj)}${h.par?' · '+esc(h.par):''}`:'—'}</td>
    <td><div class="row wrap" style="gap:4px;justify-content:flex-end">${h?`<button class="btn sm" data-horvoir="${esc(cible)}">Voir</button>`:''}
      ${HOR_ENVOI[cible]?`<span class="small muted">Envoi en cours…</span>`:dep?`<button class="btn sm ${h?'ghost':'primary'}" data-hordep="${esc(cible)}">${h?'Remplacer':'Déposer le PDF'}</button>`:''}
      ${dep&&h?`<button class="btn sm ghost" data-hordel="${esc(cible)}">Retirer</button>`:''}</div></td></tr>`;
}
/* carte des profs (en haut de l'Agenda) */
function horairesCard(){
  if(!isProf()) return '';
  const moi = 'prof:'+S.me.mail, autres = (S.access.profs||[]).filter(p=>p.mail!==S.me.mail);
  return `<div class="card" style="margin-bottom:16px"><div class="pad" style="border-bottom:1px solid var(--line)"><h3>Horaires</h3>
    <p class="small muted" style="margin:4px 0 0">Un PDF par classe et un par prof. Les profs voient tout ; un élève ne voit que l’horaire de sa classe (et de son groupe de CT), sur son accueil. Tu déposes celui des classes où tu donnes cours, et le tien.</p></div>
    <div class="scroll-x"><table class="t">
      <tr><th colspan="3">Mon horaire</th></tr>${horLigne(moi, ME)}
      <tr><th colspan="3">Les classes</th></tr>${CLASSES.map(c=>horLigne('classe:'+c.id, c.nom)).join('')}
      ${horCombis().length?`<tr><th colspan="3">3QEM : un horaire par élève (groupe de TP + groupe de CT)<div class="small muted" style="font-weight:normal">Déposé ici, il remplace pour ces élèves l’horaire de leur groupe de TP et celui de leur groupe de CT : chacun ne voit que le sien.</div></th></tr>${horCombis().map(([id, t])=>horLigne('classe:'+id, t)).join('')}`:''}
      ${autres.length?`<tr><th colspan="3">Les autres profs</th></tr>${autres.map(p=>horLigne('prof:'+p.mail, p.nom)).join('')}`:''}
    </table></div></div>`;
}
/* bouton de l'élève (accueil) */
function horaireEleve(){
  if(S.role!=='eleve') return '';
  const L = horDeLEleve();
  if(!L.length) return '';
  return `<div class="row wrap" style="gap:10px;margin:0 0 16px">${L.map(([id, q])=>`<button class="btn primary" data-horvoir="classe:${esc(id)}">🗓 Mon horaire${q?' ('+q+')':''}</button>`).join('')}</div>`;
}

/* page « Mes cours » de l'élève : son horaire, à déplier dans la page (et à ouvrir en grand) */
function horaireCours(){
  if(S.role!=='eleve') return '';
  const L = horDeLEleve().map(([id, q])=>[id, q ? 'Mon horaire des cours techniques' : 'Mon horaire']);
  return L.map(([id, t])=>{
    const c='classe:'+id, url=HOR_URL[c];
    // un téléphone Android n'affiche pas un PDF dans la page : on l'ouvre directement en grand
    if(navigator.pdfViewerEnabled===false) return `<div class="card" style="margin:0 0 16px"><div class="pad row between wrap" style="gap:8px"><h3 style="margin:0">🗓 ${t}</h3>
      <button class="btn sm primary" data-horvoir="${esc(c)}">Ouvrir ↗</button></div></div>`;
    const vu=HOR_VU[c];
    return `<div class="card" style="margin:0 0 16px"><div class="pad row between wrap" style="gap:8px"><h3 style="margin:0">🗓 ${t}</h3>
      <div class="row wrap" style="gap:6px"><button class="btn sm ${vu?'ghost':'primary'}" data-horvue="${esc(c)}">${vu?'Masquer':'Afficher'}</button><button class="btn sm ghost" data-horvoir="${esc(c)}">Ouvrir en grand ↗</button></div></div>
      ${vu?(url?`<iframe src="${url}#view=FitH" title="${t}" style="display:block;width:100%;height:70vh;border:0;border-top:1px solid var(--line)"></iframe>`:`<div class="pad small muted" style="border-top:1px solid var(--line)">Chargement de l’horaire…</div>`):''}</div>`;
  }).join('');
}
