/* =========================================================
   RÉSUMÉ DES APPLICATIONS (onglet « Apps », vue prof)
   Un onglet par app (Banc de câblage, Labo Arduino, Dossier TP, Atelier de dessin) et un tri par classe.
   Les élèves sont rangés par leur classe DANS LA PLATEFORME : l'adresse de l'élève fait le lien avec l'app,
   donc la classe que l'élève a saisie dans l'app n'a pas besoin d'être écrite pareil.
   Les données sont relues en direct dans les apps (appnotes.js : appCharger), rien n'est recopié sur le serveur.
   Points (Banc, Labo) : même pondération que les apps et que le carnet de cotes (bancPoids, appPoids de appnotes.js).
   « Points pour avoir le maximum » et « Note sur » : réglages gardés sur l'appareil du prof.
   ========================================================= */
const RES = { app:'banc', cl:'', open:'' };
const RES_APPS = [['banc','Banc de câblage'], ['arduino','Labo Arduino'], ['dossier','Dossier TP'], ['dessin','Atelier de dessin']];
const RES_KEY = 'plateforme-resume-bareme-';

function resBareme(app){
  let b=null; try{ b=JSON.parse(localStorage.getItem(RES_KEY+app)||'null'); }catch(e){}
  return { obj: b && +b.obj>0 ? +b.obj : (app==='banc' ? 100 : 40), sur: b && +b.sur>0 ? +b.sur : 20 };
}
const resFmt = n => String(Math.round(n*10)/10).replace('.', ',');
const resDate = ms => ms ? new Date(ms).toLocaleDateString('fr-BE', { day:'2-digit', month:'2-digit' }) : '—';
const resNote = (p, B) => resFmt(Math.min(B.sur, Math.round(p/B.obj*B.sur*2)/2));

/* les classes que le prof peut voir : les siennes (le coordinateur les voit toutes), avec au moins un élève */
function resClasses(){
  const ids = isCoord() ? CLASSES.map(c=>c.id) : [...new Set(myPairs().map(p=>p[0].split('|')[0]))];
  return CLASSES.filter(c=>ids.includes(c.id));   // toutes les classes du prof, même sans élève placé (groupes de CT)
}
/* élèves connus de l'app (Banc, Labo) avec la classe qu'ils y ont saisie : { mail, nom, classe } */
function resAppEleves(app){
  const B=AN.data[app], m=new Map(); if(!B) return m;
  (B.autorises||[]).forEach(a=>{ if(a.adresse && a.adresse[0]!=='@') m.set(String(a.adresse).toLowerCase(), { nom:a.nom, classe:a.classe||'' }); });
  (B.res||[]).forEach(r=>{ const k=String(r.adresse).toLowerCase(); if(!m.has(k)) m.set(k, { nom:r.nom, classe:r.classe||'' }); else if(!m.get(k).classe && r.classe) m.get(k).classe=r.classe; });
  return m;
}
/* classes saisies dans l'app (ex. « Temps T ») qui n'existent pas dans la plateforme */
function resClassesApp(app){
  if(app!=='banc' && app!=='arduino') return [];
  const B=AN.data[app]; if(!B) return [];
  const connues=new Set(CLASSES.map(c=>c.nom.toLowerCase())), L=new Set([...(B.classes||[])]);
  resAppEleves(app).forEach(v=>{ if(v.classe) L.add(v.classe); });
  return [...L].filter(c=>c && !connues.has(c.toLowerCase())).sort((x,y)=>x.localeCompare(y,'fr'));
}
/* classes de la plateforme qui manquent dans la liste de l'app : plus rien à ajouter quand l'app lit
   les comptes de la plateforme (B.plateforme) ; reste utile tant que son script n'est pas mis à jour */
function resManquantes(app){
  const B=AN.data[app]; if(!B || !B.classes || B.plateforme) return [];
  const ici=new Set(B.classes.map(c=>c.toLowerCase()));
  return CLASSES.filter(c=>!ici.has(c.nom.toLowerCase()));
}
async function resSynchro(app){
  const L=resManquantes(app); let n=0;
  for(const c of L){ await appAppel(app, 'adminClasse', { classe:c.nom, prof:'' }); n++; }
  await appCharger(app, true); return n;
}
function resEleves(){
  const app=RES.app, appC=RES.cl.startsWith('app:') ? RES.cl.slice(4) : '', plat=appC ? [] : (RES.cl ? [RES.cl] : resClasses().map(c=>c.id)), m=new Map();
  plat.forEach(id=>elevesOf(id).forEach(e=>{ if(!m.has(e.mail)) m.set(e.mail, { mail:e.mail, nom:e.nom, classe:cls(id).nom }); }));
  /* élèves de l'app qui ne sont pas (encore) dans la plateforme : rangés par la classe saisie dans l'app */
  if(app==='banc' || app==='arduino'){
    const ici=new Set(Object.keys(S.eleves||{})), mesPlat=new Set(resClasses().map(c=>c.nom.toLowerCase()));
    resAppEleves(app).forEach((v,mail)=>{
      if(m.has(mail)) return;
      if(appC ? v.classe===appC : (!RES.cl && v.classe && !mesPlat.has(v.classe.toLowerCase()) && !ici.has(mail) && resClassesApp(app).includes(v.classe)))
        m.set(mail, { mail, nom:v.nom||mail, classe:v.classe });
    });
  }
  return [...m.values()].sort((a,b)=>a.classe.localeCompare(b.classe,'fr') || a.nom.localeCompare(b.nom,'fr'));
}
/* points d'un élève dans le Banc (un défi compte une fois, au meilleur niveau réussi) ou le Labo (un défi = ses points) */
function resPts(app, rs){
  if(app==='arduino') return rs.filter(r=>r.reussi).reduce((a,r)=>a+appPoids('arduino', r), 0);
  const g=new Map();
  rs.forEach(r=>{ if(!r.reussi) return; const [key,,step]=String(r.k).split(':'), id=key==='panne' ? r.k : key+':'+(step||'');
    const p = key==='panne' ? (r.note!=null ? r.note/20*PANNE_PTS : 0) : appPoids('banc', r); if(p>(g.get(id)||0)) g.set(id, p); });
  let t=0; g.forEach(v=>t+=v); return t;
}
function resMaxBanc(){
  if(!AN.ex) return null; let t=0;
  Object.values(AN.ex.EX).forEach(ex=>{ const b=bancBase(ex); if(b) t += ex.fiche ? 2+b : b; });
  return t + AN.ex.nDep*PANNE_PTS;
}
/* le détail d'un élève : un défi par ligne */
function resDetail(app, rs){
  if(!rs.length) return '<p class="muted small" style="margin:0">Rien d’enregistré pour l’instant.</p>';
  const L = rs.slice().sort((a,b)=>(b.dernier||0)-(a.dernier||0));
  return `<ul style="margin:4px 0;padding-left:20px">${L.map(r=>{
    const panne = r.type==='panne', pts = panne ? (r.note!=null ? r.note/20*PANNE_PTS : 0) : (r.reussi ? appPoids(app, r) : 0);
    return `<li><b>${esc(r.titre||r.k)}</b>${r.type && app==='banc' ? ` <span class="muted">(${esc(r.type)})</span>` : ''} : ${
      panne ? `${r.essais} panne${r.essais>1?'s':''} trouvée${r.essais>1?'s':''}${r.note!=null ? `, meilleure note <b>${resFmt(r.note)}/20</b>` : ''}`
      : r.reussi ? `<span style="color:var(--ok)">✓ réussi</span> au ${r.n===1?'1er':r.n+'e'} essai` + (r.essais>r.n ? `, ${r.essais} essais en tout` : '')
      : `<span style="color:var(--bad)">✗ pas réussi</span>, ${r.essais} essai${r.essais>1?'s':''}`
    } <span class="muted">· ${resDate(r.dernier)} · ${resFmt(pts)} pt</span></li>`; }).join('')}</ul>`;
}

/* une ligne par élève, selon l'app */
function resLignes(app, studs){
  const lignes=[], vus=new Set(studs.map(s=>s.mail));
  if(app==='banc' || app==='arduino'){
    const B=AN.data[app]; if(!B) return { lignes, hors:[] };
    const par=new Map(); B.res.forEach(r=>{ const m=String(r.adresse).toLowerCase(); if(!par.has(m)) par.set(m, []); par.get(m).push(r); });
    studs.forEach(s=>{ const rs=par.get(s.mail)||[], ok=rs.filter(r=>r.type!=='panne' && r.reussi).length, p=resPts(app, rs);
      lignes.push({ s, rs, cells:[ `${ok} réussi${ok>1?'s':''}`, resFmt(p), '__note__' ], pts:p, last:Math.max(0, ...rs.map(r=>r.dernier||0)), detail:resDetail(app, rs) }); });
    const hors=[...par.keys()].filter(m=>!vus.has(m) && !(S.eleves||{})[m] && !RES.cl.startsWith('app:'));
    return { lignes, hors };
  }
  if(app==='dossier'){
    const D=AN.data.dossier; if(!D) return { lignes, hors:[] };
    studs.forEach(s=>{ const el=(D.eleves||[]).find(x=>String(x.email).toLowerCase()===s.mail), ex=el ? Object.entries(el.ex||{}) : [];
      const remis=ex.filter(([,st])=>st.remis), notes=remis.map(([,st])=>dossierPct(st)).filter(Boolean);
      const tot=notes.reduce((a,n)=>a+n.tot,0), max=notes.reduce((a,n)=>a+n.max,0), last=Math.max(0, ...remis.map(([,st])=>st.remisLe||0));
      lignes.push({ s, cells:[ `${remis.length} TP remis`, `${notes.length} corrigé${notes.length>1?'s':''}`, max ? resFmt(tot/max*100)+' %' : '—' ], last,
        detail: ex.length ? `<ul style="margin:4px 0;padding-left:20px">${ex.sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'fr',{numeric:true})).map(([id,st])=>{ const n=dossierPct(st);
          return `<li><b>TP ${esc(String(id).replace(/^tp/,''))}</b> : ${st.remis ? `remis le ${resDate(st.remisLe)}` : 'pas remis'}${n ? `, corrigé <b>${resFmt(n.tot)}/${n.max}</b>` : st.remis ? ', pas encore corrigé' : ''}</li>`; }).join('')}</ul>` : '<p class="muted small" style="margin:0">Aucun TP commencé.</p>' }); });
    return { lignes, hors:[] };
  }
  /* Atelier de dessin : planches enregistrées en ligne */
  if(!S.dessins) return { lignes, hors:[] };
  studs.forEach(s=>{ const P=Object.entries(dessinsDe(s.mail)), sc=P.map(([,x])=>x.score).filter(v=>typeof v==='number'), last=Math.max(0, ...P.map(([,x])=>x.maj||0));
    lignes.push({ s, cells:[ `${P.length} planche${P.length>1?'s':''}`, sc.length ? resFmt(sc.reduce((a,b)=>a+b,0)/sc.length)+' %' : '—', sc.length ? resFmt(Math.max(...sc))+' %' : '—' ], last,
      detail: P.length ? `<ul style="margin:4px 0;padding-left:20px">${P.sort((a,b)=>(b[1].maj||0)-(a[1].maj||0)).map(([,x])=>`<li><b>${esc(x.t||x.cat||'Planche')}</b>${x.mode ? ` <span class="muted">(${esc(MODES_DESSIN[x.mode]||x.mode)})</span>` : ''} : ${typeof x.score==='number' ? `score ${resFmt(x.score)} %` : 'pas encore corrigée'}${x.ex && x.ex.fini ? ' · examen rendu' : ''}</li>`).join('')}</ul>` : '<p class="muted small" style="margin:0">Aucune planche enregistrée.</p>' }); });
  return { lignes, hors:[] };
}
const RES_ENTETES = {
  banc:    ['Défis', 'Points', 'Note'],
  arduino: ['Défis', 'Points', 'Note'],
  dossier: ['TP remis', 'Corrigés', 'Moyenne'],
  dessin:  ['Planches', 'Score moyen', 'Meilleur score'],
};

function pageApps(){
  const classes=resClasses();
  if(!classes.length) return `<div class="page-head"><div><div class="kicker">Résumé des cotes par application</div><h1>Applications</h1></div></div><div class="card pad"><p class="muted" style="margin:0">Aucune classe avec des élèves pour l’instant.</p></div>`;
  if(RES.cl && !RES.cl.startsWith('app:') && !classes.some(c=>c.id===RES.cl)) RES.cl='';
  const app=RES.app, nom=(RES_APPS.find(a=>a[0]===app)||[])[1];
  appCharger(app);
  if(app==='banc' && !AN.ex) bancEX().then(()=>{ if(S.tab==='apps') render(); }).catch(()=>{});
  const studs=resEleves(), { lignes, hors }=resLignes(app, studs), pts=(app==='banc'||app==='arduino'), B=resBareme(app), fin=AN.t[app];
  const maxB = app==='banc' ? resMaxBanc() : null;
  const lignesH = lignes.map((L,i)=>{
    const cells = L.cells.map(c=>c==='__note__' ? `<b>${resNote(L.pts, B)}</b>` : esc(c));
    const op = RES.open===L.s.mail;
    return `<tr class="stu" data-resopen="${esc(L.s.mail)}" style="cursor:pointer"><td>${esc(L.s.nom)}</td><td class="small">${esc(L.s.classe)}</td>${cells.map(c=>`<td>${c}</td>`).join('')}<td class="small muted">${resDate(L.last)}</td></tr>`
      + (op ? `<tr><td colspan="${L.cells.length+3}" style="background:var(--paper)">${L.detail}</td></tr>` : ''); }).join('');
  const entetes = RES_ENTETES[app].map((h,i)=> pts && i===2 ? `Note /${B.sur}` : h);
  return `<div class="page-head"><div><div class="kicker">Résumé des cotes par application · lu en direct dans les apps</div><h1>Applications</h1></div>
    <div class="row wrap"><select data-rescl><option value="">Toutes mes classes</option>${classes.map(c=>`<option value="${c.id}" ${c.id===RES.cl?'selected':''}>${esc(c.nom)} (${elevesOf(c.id).length})</option>`).join('')}${resClassesApp(app).length ? `<optgroup label="Classes saisies dans l’app">${resClassesApp(app).map(c=>`<option value="app:${esc(c)}" ${RES.cl==='app:'+c?'selected':''}>${esc(c)}</option>`).join('')}</optgroup>` : ''}</select></div></div>
  <nav class="tabs" style="margin-bottom:14px">${RES_APPS.map(([k,l])=>`<button class="tab ${k===app?'on':''}" data-resapp="${k}">${esc(l)}</button>`).join('')}</nav>
  <div class="card">
    <div class="pad row between wrap" style="border-bottom:1px solid var(--line)"><div><h3>${esc(nom)} — ${RES.cl.startsWith('app:') ? esc(RES.cl.slice(4))+' (classe de l’app)' : RES.cl ? esc(cls(RES.cl).nom) : 'toutes mes classes'} · ${studs.length} élève${studs.length>1?'s':''}</h3>
      <div class="small muted">${AN.err[app] ? `<span style="color:var(--bad)">⚠ ${esc(AN.err[app])}</span>` : fin ? `✓ lu à ${new Date(fin).toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'})}` : 'Lecture en cours…'} · les élèves sont rangés par leur classe dans la plateforme</div></div>
      <div class="row wrap"><button class="btn sm ghost" data-resmaj>↻ Relire maintenant</button>${(app==='banc'||app==='arduino') && isCoord() && resManquantes(app).length ? `<button class="btn sm" data-ressync>Ajouter les ${resManquantes(app).length} classes de la plateforme dans l’app</button>` : ''}${pts ? '<button class="btn sm" data-rescopy>Copier le tableau</button>' : ''}</div></div>
    ${pts ? `<div class="pad row wrap" style="gap:14px;border-bottom:1px solid var(--line)"><label class="small">Points pour avoir le maximum <input type="number" min="1" step="1" data-resobj value="${B.obj}" style="width:5em"></label>
      <label class="small">Note sur <input type="number" min="1" step="1" data-ressur value="${B.sur}" style="width:4.5em"></label>
      <span class="small muted">${app==='banc' ? `Chaque défi pèse selon sa complexité et son niveau${maxB ? ` (tous les défis au niveau 1 : ${resFmt(maxB)} points)` : ''}` : 'Chaque défi pèse son niveau (1 à 6 points)'} · réglages gardés sur cet appareil</span></div>` : ''}
    <div class="scroll-x"><table class="t"><tr><th>Élève</th><th>Classe</th>${entetes.map(h=>`<th>${esc(h)}</th>`).join('')}<th>Dernière activité</th></tr>
      ${lignesH || `<tr><td colspan="6" class="muted small" style="padding:18px 10px">${AN.t[app] ? 'Aucun élève.' : 'Lecture de l’application…'}</td></tr>`}
    </table></div>
    <p class="tiny muted" style="padding:0 16px 12px;margin:0">Clique sur un élève pour voir le détail.${hors.length ? ` · ${hors.length} compte${hors.length>1?'s':''} de l’app absent${hors.length>1?'s':''} de la plateforme (pas encore connecté${hors.length>1?'s':''} ici).` : ''}</p>
  </div>`;
}

function bindApps(m){
  m.querySelectorAll('[data-resapp]').forEach(b=>b.onclick=()=>{ RES.app=b.dataset.resapp; RES.open=''; render(); });
  const c=m.querySelector('[data-rescl]'); if(c) c.onchange=()=>{ RES.cl=c.value; RES.open=''; render(); };
  const r=m.querySelector('[data-resmaj]'); if(r) r.onclick=()=>{ appCharger(RES.app, true); toast('Lecture de l’application…'); };
  m.querySelectorAll('[data-resopen]').forEach(tr=>tr.onclick=()=>{ RES.open = RES.open===tr.dataset.resopen ? '' : tr.dataset.resopen; const y=window.scrollY; render(); window.scrollTo(0,y); });
  const save=()=>{ const o=m.querySelector('[data-resobj]'), s=m.querySelector('[data-ressur]');
    try{ localStorage.setItem(RES_KEY+RES.app, JSON.stringify({ obj:Math.max(1, Number(o.value)||1), sur:Math.max(1, Number(s.value)||20) })); }catch(e){} render(); };
  ['[data-resobj]','[data-ressur]'].forEach(q=>{ const i=m.querySelector(q); if(i) i.onchange=save; });
  const sy=m.querySelector('[data-ressync]'); if(sy) sy.onclick=async()=>{ sy.disabled=true; sy.textContent='Ajout en cours…';
    try{ const n=await resSynchro(RES.app); toast(n+' classe'+(n>1?'s':'')+' ajoutée'+(n>1?'s':'')+' dans l’app.'); }catch(e){ toast(e.message||'Ajout impossible : tu dois être administrateur de l’app.'); } render(); };
  const cp=m.querySelector('[data-rescopy]'); if(cp) cp.onclick=async()=>{
    const app=RES.app, B=resBareme(app), { lignes }=resLignes(app, resEleves());
    const txt=[['Élève','Classe','Défis réussis','Points','Note']].concat(lignes.map(L=>[L.s.nom, L.s.classe, parseInt(L.cells[0])||0, resFmt(L.pts), resNote(L.pts,B)+' / '+B.sur])).map(r=>r.join('\t')).join('\n');
    try{ await navigator.clipboard.writeText(txt); toast('Tableau copié : colle-le dans un tableur.'); }catch(e){ toast('Copie impossible sur cet appareil.'); } };
}
