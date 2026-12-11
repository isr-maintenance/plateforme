/* =========================================================
   NOTES DES APPLICATIONS DANS LE CARNET DE COTES (en direct)
   Dossier TP, le Banc de câblage et le Labo Arduino sont rangés dans la plateforme (apps/…), mais gardent leur propre
   serveur (Apps Script + Google Sheet, code dans apps-script/<app>/) : leurs résultats et leurs dossiers y restent.
   Le navigateur du prof s'y connecte avec son compte de la plateforme (ticket ssoTicket → action « sso » de l'app,
   qui le fait vérifier par la plateforme et remet la clé de l'app), puis lit les résultats comme la vue prof de l'app :
     Dossier TP      : profEleves → par élève et par TP : remis, date de remise, grille de la correction publiée
     Banc de câblage : profDonnees → par élève et par défi : essais, réussi, note de la recherche de pannes (/20)
     Labo Arduino    : profDonnees → par élève et par défi : essais, réussi (même serveur que le Banc, ses propres données)
   Rien n'est recopié sur le serveur de la plateforme : le carnet relit les apps à l'ouverture, puis toutes les minutes.
   Les comptes (profs, coordinateur, élèves, classes) viennent de la plateforme : l'app les lit avec l'action « annuaire ».
   L'Atelier de dessin (même serveur que la plateforme) est relu aussi (action dessinRes).
   ========================================================= */
const APP_NOTES = {
  dossier: { nom:'Dossier TP', api:'https://script.google.com/macros/s/AKfycbygq4swq478-XIIcwafYAEEPflSJeO8ocO0ArUqx7NixK8ZO8XbAnC8tNITk9Yvm7UL/exec', liste:'apps/dossier-tp/data.js' },
  banc:    { nom:'Banc de câblage', api:'https://script.google.com/macros/s/AKfycbwcEiD-t69me_16NUq0a87jlMjNtlnpxxckAeyh6jvi5AYcXMThXoLF2vWC90Vz2lMEaw/exec' },
  arduino: { nom:'Labo Arduino', api:'https://script.google.com/macros/s/AKfycbzaOrKmj7-bws1_D2I72r52MChRJICcvzHMzsCyav3YTSnXiUvltH8yTkNohlVU7vpeig/exec' },
};
/* grille de correction de Dossier TP (correction.js de l'app) : clé, critère, points maximum */
const DOSSIER_GRILLE = [['normes',40],['processus',80],['communication',50],['realisation',15],['controle',30]];
/* anciennes corrections : un seul « produit » /45 → réalisation /15 et essais + dépannage /30 (même règle que grilleNorm de l'app) */
function dossierGrilleNorm(g){ if(!g||g.produit==null||g.produit===''||(g.realisation!=null&&g.realisation!=='')||(g.controle!=null&&g.controle!=='')) return g||{}; const p=parseFloat(String(g.produit).replace(',','.')); if(isNaN(p)) return g; const h=Object.assign({},g), r=Math.round(p/3*2)/2; delete h.produit; h.realisation=r; h.controle=Math.round((p-r)*2)/2; return h; }
const AN = { cle:{}, data:{}, t:{}, err:{}, charge:{}, tps:null, dessinsT:0 };
const AN_FRAIS = 60000;   // relu au plus toutes les minutes

/* ---------- poids des défis (mêmes formules que « Points pour le bulletin » dans les apps) ----------
   Banc de câblage : poids = 1 + liaisons à câbler / 4 (au demi-point), niveau 2 ×1,25, niveau 3 ×1,5 ;
     QCM de fiche (identification, principe) 1 pt ; simulateur libre 0 ; recherche de pannes 4 pts × note /20.
     La liste des défis (EX) est lue dans l'app publiée. À garder identique à bancPoids() du Banc.
   Labo Arduino : le poids d'un défi est son niveau (1 à 6). */
const BANC_PAGE = 'apps/banc/index.html', PANNE_PTS = 4;
async function bancEX(){
  if(AN.ex) return AN.ex;
  const t = await fetch(BANC_PAGE, { cache:'no-store' }).then(r=>r.text());
  const m = t.match(/^const EX = (\{.*\});\s*$/m), d = t.match(/^const DEP = (\{.*\});\s*$/m);
  if(!m) throw new Error('La liste des défis du Banc est illisible');
  return (AN.ex = { EX:JSON.parse(m[1]), nDep:d ? Object.keys(JSON.parse(d[1])).length : 0 });
}
const r05 = x => Math.round(x*2)/2;
const bancBase = ex => ex.sv && ex.sv.free ? 0 : Math.max(1, r05(1 + (((ex.ref||{}).nets) || ((ex.spec && ex.spec.c || []).length/3)) / 4));
function bancPoids(k, type){
  const [key, lvl] = String(k).split(':'), ex = AN.ex && AN.ex.EX[key];
  if(key==='panne') return PANNE_PTS;
  if(!ex) return 1;   // liste du Banc pas encore lue : 1 point
  if(type==='Fiche · identification' || type==='Fiche · principe') return 1;
  const b = bancBase(ex); if(!b) return 0;
  return Math.max(1, r05(b * (ex.sv || ex.pup || ex.q3 ? 1 : [1, 1.25, 1.5][Math.min(3, +lvl||1)-1])));
}
const appPoids = (app, r) => app==='banc' ? bancPoids(r.k, r.type) : Math.max(1, +r.lvl||1);
function appPoidsId(app, id){ const [k, lvl] = String(id).split('|'), r = ((AN.data[app]||{}).res||[]).find(x=>x.k===k); return appPoids(app, r || { k, lvl }); }
/* tous les défis vus dans les résultats d'une app (clé « k|niveau »), pour les choisir dans le carnet */
function defisConnus(app){
  const D = new Map(); (((AN.data[app]||{}).res)||[]).forEach(r=>{ const id = r.k+'|'+(r.lvl||''); if(!D.has(id)) D.set(id, { id, titre:r.titre||r.k, lvl:r.lvl, type:r.type }); });
  return [...D.values()].sort(app==='arduino' ? (a,b)=>(+a.lvl||0)-(+b.lvl||0) || a.titre.localeCompare(b.titre,'fr',{numeric:true}) : (a,b)=>a.titre.localeCompare(b.titre,'fr',{numeric:true}));
}

async function appPost(app, body){
  const r = await fetch(APP_NOTES[app].api, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:JSON.stringify(body), credentials:'omit', cache:'no-store' });
  return r.json();
}
async function appCle(app, neuve){
  const k='appcle-'+app+'-'+(S.me&&S.me.mail);
  if(!neuve){ if(AN.cle[app]) return AN.cle[app]; try{ const c=sessionStorage.getItem(k); if(c) return (AN.cle[app]=c); }catch(e){} }
  const t = await API.call('ssoTicket', { app });
  if(!t.ok) throw new Error(t.msg || 'Connexion à l’app refusée');
  const r = await appPost(app, { a:'sso', ticket:t.ticket });
  if(!r.ok || !r.data || !r.data.cle) throw new Error(r.erreur || 'Connexion à l’app refusée');
  AN.cle[app]=r.data.cle; try{ sessionStorage.setItem(k, r.data.cle); }catch(e){}
  return r.data.cle;
}
async function appAppel(app, a, extra){
  let cle = await appCle(app), r = await appPost(app, Object.assign({}, extra||{}, { a, cle }));
  if(!r.ok && r.auth){ cle = await appCle(app, true); r = await appPost(app, Object.assign({}, extra||{}, { a, cle })); }   // clé expirée : une nouvelle
  if(!r.ok) throw new Error(/professeur/i.test(r.erreur||'') ? `Tu n’es pas inscrit comme prof dans la plateforme (Accès) : ${APP_NOTES[app].nom} te voit comme élève.` : (r.erreur || 'Erreur de l’app'));
  return r.data;
}
/* relit une app (ou l'atelier) ; à la fin, le carnet se redessine s'il est affiché et que rien n'est en cours de saisie */
async function appCharger(app, force){
  if(AN.charge[app] || (!force && AN.t[app] && Date.now()-AN.t[app] < AN_FRAIS)) return;
  AN.charge[app]=true; const etat=()=>JSON.stringify(app==='dessin'?S.dessins:app==='rapport'?S.rapports:AN.data[app]||null), avant=etat();
  try{
    if(app==='dossier') AN.data.dossier = { eleves: await appAppel('dossier', 'profEleves') };
    else if(app==='banc' || app==='arduino'){ const d = await appAppel(app, 'profDonnees'); AN.data[app] = { res: d.resultats || [], autorises: d.autorises || [], classes: d.classes || [], plateforme: !!d.plateforme }; if(app==='banc') await bancEX().catch(()=>{}); }
    else if(app==='dessin' || app==='rapport'){ const r = await API.call('dessinRes'); if(r.ok){ S.dessins = r.dessins || {}; if(r.rapports) S.rapports = r.rapports; } }
    AN.err[app]=''; AN.t[app]=Date.now();
  }catch(e){ AN.err[app]=e.message||String(e); AN.t[app]=Date.now(); }
  AN.charge[app]=false;
  const apres=etat();
  if((avant!==apres || AN.err[app]) && (S.tab==='carnet' || S.tab==='apps')){ const f=document.activeElement; if(!(f && /INPUT|SELECT|TEXTAREA/.test(f.tagName) && f.closest('#main'))){ const y=window.scrollY; render(); window.scrollTo(0,y); } }
}
/* la liste des TP de Dossier TP (titres), lue dans l'app publiée */
async function dossierTPs(){
  if(AN.tps) return AN.tps;
  const t = await fetch(APP_NOTES.dossier.liste, { cache:'no-store' }).then(r=>r.text());
  const L=[]; t.replace(/id:\s*'([^']+)',\s*num:\s*'([^']*)',\s*titre:\s*'((?:[^'\\]|\\.)*)'/g, (m,id,num,titre)=>{ L.push({ id, num, titre:titre.replace(/\\'/g,"'") }); return m; });
  return (AN.tps=L);
}

/* ---------- les notes, en % (la colonne est sur 100 à l'origine, ramenée au total choisi) ---------- */
function dossierPct(st){
  if(!st || !st.remis || !st.corrige || !st.grille) return null;
  const G=dossierGrilleNorm(st.grille); let tot=0, max=0; DOSSIER_GRILLE.forEach(([k,m])=>{ const v=G[k]; if(v==null || v==='') return; const x=parseFloat(String(v).replace(',','.')); tot+=isNaN(x)?0:x; max+=m; });
  return max ? { tot, max } : null;
}
function appScore(e, stud, key){
  const d=e.app||{};
  if(d.a==='dossier'){
    const D=AN.data.dossier; if(!D) return null;
    const el=(D.eleves||[]).find(x=>String(x.email).toLowerCase()===stud); if(!el) return null;
    if(d.k==='tp'){ const st=(el.ex||{})[d.id], n=dossierPct(st); if(n) return Math.round(n.tot/n.max*1000)/10; return st && st.remis ? 'wait' : null; }
    /* moyenne des TP remis pendant la période de la colonne (comme dans Dossier TP : points obtenus / total) */
    const P=periodes().find(p=>e.date>=p.debut && e.date<=p.fin); if(!P) return null;
    const deb=new Date(P.debut+'T00:00:00').getTime(), fin=new Date(P.fin+'T23:59:59').getTime();
    let tot=0, max=0, attente=false;
    Object.values(el.ex||{}).forEach(st=>{ if(!st.remis || !(st.remisLe>=deb && st.remisLe<=fin)) return; const n=dossierPct(st); if(n){ tot+=n.tot; max+=n.max; } else attente=true; });
    return max ? Math.round(tot/max*1000)/10 : attente ? 'wait' : null;
  }
  if(d.a==='rapport') return typeof rapportScore==='function' ? rapportScore(e, stud, key) : null;
  if(d.a==='banc' || d.a==='arduino'){
    const B=AN.data[d.a]; if(!B) return null;
    const R=B.res.filter(r=>String(r.adresse).toLowerCase()===stud);
    const un = id => { const [k,lvl]=String(id).split('|'); const L=R.filter(r=>r.k===k && (!lvl || (+r.lvl||0)>=(+lvl||0)));
      if(!L.length) return null; const ok=L.filter(r=>r.reussi); if(!ok.length) return 0;
      const notes=ok.filter(r=>r.note!=null).map(r=>r.note*5); return notes.length ? Math.max(...notes) : 100; };   // pannes : note sur 20
    if(d.k==='defi') return un(d.id);
    const val = r => r.type==='panne' || r.note!=null ? (r.reussi ? (r.note!=null ? r.note*5 : 100) : 0) : (r.reussi ? 100 : 0);
    if(d.k==='periode'){   // les défis essayés pendant la période : chaque élève est coté sur les siens
      const P=periodes().find(p=>e.date>=p.debut && e.date<=p.fin); if(!P) return null;
      const deb=new Date(P.debut+'T00:00:00').getTime(), fin=new Date(P.fin+'T23:59:59').getTime();
      const L=R.filter(r=>(r.dernier||0)>=deb && (r.premier||r.dernier||0)<=fin && appPoids(d.a, r)>0); if(!L.length) return null;
      let sw=0, sv=0; L.forEach(r=>{ const w=appPoids(d.a, r); sw+=w; sv+=w*val(r); });
      return Math.round(sv/sw*10)/10;
    }
    const ids=(d.perso && d.perso[stud]) || d.ids || [];   // liste propre à l'élève, sinon celle de la colonne
    const v=ids.map(un); if(!ids.length || v.every(x=>x==null)) return null;
    let sw=0, sv=0; ids.forEach((id,i)=>{ const w=appPoidsId(d.a, id); sw+=w; sv+=w*(v[i]||0); });
    return sw ? Math.round(sv/sw*10)/10 : null;
  }
  return null;
}
function appDesc(e){ const d=e.app||{};
  if(d.a==='dossier') return d.k==='tp' ? 'Dossier TP : correction publiée de ce TP (points / 215)' : 'Dossier TP : moyenne des TP remis pendant la période (points obtenus / total)';
  if(d.a==='rapport') return `Rapports de TP${d.type?' ('+RAP_TYPES[d.type].nom.toLowerCase()+')':''} : moyenne des notes /100 des rapports remis pendant la période`;
  if(d.a==='banc' || d.a==='arduino'){ const nom = d.a==='banc' ? 'Banc de câblage' : 'Labo Arduino';
    if(d.k==='defi') return `${nom} : défi réussi = 100 %, pas réussi = 0${d.a==='banc' ? ' (pannes : la note /20)' : ''}`;
    if(d.k==='periode') return `${nom} : défis essayés pendant la période ; chacun pèse ses points (réussi = 100 %, pas réussi = 0) : un élève plus lent a simplement moins de défis`;
    const n = Object.keys(d.perso||{}).length;
    return `${nom} : moyenne pondérée de ${(d.ids||[]).length} défis (chacun pèse ses points ; pas fait = 0)${n ? ` · ${n} élève${n>1?'s':''} avec une liste à lui` : ''}`; }
  return ''; }

/* ---------- le carnet : quelles apps relire, et la petite ligne d'état au-dessus du tableau ---------- */
function appsDuCarnet(key){ const s=new Set(); evalsOf(key).forEach(e=>{ if(e.app) s.add(e.app.a==='rapport'?'rapport':e.app.a); if(e.dessin) s.add('dessin'); }); return [...s]; }
function appEtat(key){
  const L=appsDuCarnet(key); if(!L.length) return '';
  L.forEach(a=>appCharger(a));
  const nom = a => a==='dessin' ? 'Atelier de dessin' : a==='rapport' ? 'Rapports de TP' : APP_NOTES[a].nom;
  return `<div class="small muted row wrap" style="gap:12px;margin:0 0 8px">${L.map(a=>AN.err[a]?`<span style="color:var(--bad)">⚠ ${esc(nom(a))} : ${esc(AN.err[a])}</span>`:AN.t[a]?`<span>✓ ${esc(nom(a))} lu à ${new Date(AN.t[a]).toLocaleTimeString('fr-BE',{hour:'2-digit',minute:'2-digit'})}</span>`:`<span>⏳ lecture de ${esc(nom(a))}…</span>`).join('')}
    <button class="btn sm ghost" data-appmaj>↻ Relire maintenant</button><span class="tiny">relu tout seul chaque minute</span></div>`;
}
function bindAppNotes(m, key){
  m.querySelectorAll('[data-eperso]').forEach(b=>b.onclick=()=>persoEditor(key, +b.dataset.eperso));
  const b=m.querySelector('[data-appmaj]'); if(b) b.onclick=()=>{ appsDuCarnet(key).forEach(a=>appCharger(a, true)); toast('Lecture des applications…'); };
  clearInterval(AN.timer); AN.timer=null;
  if(appsDuCarnet(key).length) AN.timer=setInterval(()=>{ if(S.tab!=='carnet' || document.visibilityState!=='visible'){ return; } appsDuCarnet(S.carnet.key).forEach(a=>appCharger(a)); }, AN_FRAIS);
}

/* ---------- « Défis par élève » : un élève qui avance moins vite n'a pas la même liste ---------- */
function appPersoBtn(e, i){ const d=e.app||{}; if(!((d.a==='banc'||d.a==='arduino') && d.k==='liste')) return '';
  const n=Object.keys(d.perso||{}).length; return `<div style="margin-top:4px"><button class="btn sm" data-eperso="${i}">Défis par élève${n?` (${n})`:''}</button></div>`; }
async function persoEditor(key, idx){
  const ev=evalsOf(key)[idx]; if(!ev || !ev.app) return; const d=ev.app, app=d.a, studs=carnetEleves(key);
  if(!AN.data[app]) await appCharger(app, true);
  const L=defisConnus(app); (d.ids||[]).forEach(id=>{ if(!L.some(x=>x.id===id)) L.push({ id, titre:id.split('|')[0], lvl:id.split('|')[1] }); });
  const liste = m => (d.perso && d.perso[m]) || d.ids || [];
  const optS = () => studs.map(m=>`<option value="${esc(m)}">${esc(nomEl(m))} · ${d.perso && d.perso[m] ? d.perso[m].length+' défis (à lui)' : 'liste de la colonne'}</option>`).join('');
  const md=modal('Défis par élève · '+ev.lib, `<p class="small muted" style="margin-top:0">Par défaut, tous les élèves ont la liste de la colonne (${(d.ids||[]).length} défis). Un élève qui avance moins vite peut en avoir moins, ou d’autres : sa note se calcule sur sa liste, chaque défi pesant ses points. Ce qu’il a réussi hors de sa liste ne compte pas.</p>
    <select data-pes style="width:100%;margin-bottom:8px">${optS()}</select>
    <div data-pel style="max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px 10px"></div>
    <div class="row wrap" style="justify-content:space-between;margin-top:10px"><button class="btn ghost" data-pereset>Revenir à la liste de la colonne</button><button class="btn primary" data-peok>Enregistrer pour cet élève</button></div>`, {wide:true});
  const sel=md.querySelector('[data-pes]'), box=md.querySelector('[data-pel]');
  const draw = () => { const cur=new Set(liste(sel.value)); box.innerHTML = L.map(x=>`<label class="row small" style="gap:8px;padding:3px 0"><input type="checkbox" value="${esc(x.id)}" ${cur.has(x.id)?'checked':''}> ${esc(x.titre)}${x.lvl?` <span class="tiny muted">niveau ${esc(x.lvl)}</span>`:''} <span class="tiny muted">· ${String(appPoidsId(app,x.id)).replace('.',',')} pt</span></label>`).join(''); };
  const save = () => { act('setEvals', { key, evals:evalsOf(key) }); const v=sel.value; sel.innerHTML=optS(); sel.value=v; render(); };
  sel.onchange = draw; draw();
  md.querySelector('[data-peok]').onclick = () => { const ids=[...box.querySelectorAll('input:checked')].map(i=>i.value); d.perso=d.perso||{}; d.perso[sel.value]=ids; save(); toast('Liste enregistrée pour '+nomEl(sel.value)); };
  md.querySelector('[data-pereset]').onclick = () => { if(d.perso){ delete d.perso[sel.value]; if(!Object.keys(d.perso).length) delete d.perso; } save(); draw(); toast('Cet élève suit de nouveau la liste de la colonne'); };
}

/* ---------- « + Note d'une application » ---------- */
async function ajouterColonneApp(ev, date, apres, co, key){
  const meca=(COURS.find(x=>x.id===co)||{}).type==='meca';
  const autres = key && typeof myPairs==='function' ? myPairs().filter(p=>p[0]!==key) : [];
  const md=modal('Note d’une application', `<p class="small muted" style="margin-top:0">La colonne se remplit toute seule avec les résultats de l’application, relus à chaque ouverture du carnet puis chaque minute. Tu peux toujours modifier une note à la main.</p>
    <div class="grid g3" style="gap:8px">
      <button class="card pad" style="text-align:left;cursor:pointer" data-capp="dossier"><b>Dossier TP</b><div class="small muted">la correction d’un TP, ou la moyenne des TP de la période</div></button>
      <button class="card pad" style="text-align:left;cursor:pointer" data-capp="banc"><b>Banc de câblage</b><div class="small muted">un défi, ou plusieurs défis (réussi ou pas, note des pannes)</div></button>
      <button class="card pad" style="text-align:left;cursor:pointer" data-capp="arduino"><b>Labo Arduino</b><div class="small muted">un défi, ou plusieurs défis (réussi ou pas)</div></button>
      ${typeof RAP_COURS==='function' && RAP_COURS().includes(co)?`<button class="card pad" style="text-align:left;cursor:pointer" data-capp="rapport"><b>Rapports de TP</b><div class="small muted">la moyenne des rapports notés de la période</div></button>`:''}
      <button class="card pad" style="text-align:left;cursor:pointer" data-capp="dessin"><b>Atelier de dessin</b><div class="small muted">un exercice, une série ou un examen${meca?'':' (cours de mécanique)'}</div></button>
    </div><div data-cappz style="margin-top:12px"></div>
    ${autres.length?`<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:10px"><div class="small"><b>Ajouter aussi cette colonne dans d’autres classes</b> <span class="muted">(même date, mêmes réglages ; chaque classe garde ses notes)</span></div>
      ${autres.map(([k,l])=>`<label class="row small" style="gap:8px;padding:2px 0"><input type="checkbox" data-autre value="${esc(k)}"> ${esc(l)}</label>`).join('')}</div>`:''}`, {wide:true});
  const z=md.querySelector('[data-cappz]');
  const ajouter=(lib, app)=>{ const col={ id:'Ap'+Date.now().toString(36).slice(-4), lib, app, src:'app', orig:100, total:20, seuil:10, poids:1, date };
    const cibles=[...md.querySelectorAll('[data-autre]:checked')].map(i=>i.value);
    ev.push(col);
    cibles.forEach(k2=>{ const L2=evalsOf(k2); L2.push(JSON.parse(JSON.stringify(col))); act('setEvals', { key:k2, evals:L2 }); });
    closeModal(); apres(); toast(cibles.length ? `Colonne ajoutée dans ${cibles.length+1} classes : règle la date, les points et le poids` : 'Colonne ajoutée : règle la date, les points et le poids'); };
  md.querySelector('[data-capp="dessin"]').onclick=()=>{ closeModal(); ajouterColonneDessin(ev, date, apres); };
  const crp=md.querySelector('[data-capp="rapport"]'); if(crp) crp.onclick=()=>{ z.innerHTML=`<label class="small">Quels rapports ? <select data-rtype><option value="">tous</option>${Object.entries(RAP_TYPES).map(([k,t])=>`<option value="${k}">${esc(t.nom)}</option>`).join('')}</select></label>
      <p class="tiny muted">La note de chaque rapport est le TOTAL /100 que tu donnes en le corrigeant ; la colonne fait la moyenne des rapports remis pendant la période de la colonne.</p><div class="row" style="justify-content:flex-end"><button class="btn primary" data-dok>Ajouter la colonne</button></div>`;
    z.querySelector('[data-dok]').onclick=()=>{ const type=z.querySelector('[data-rtype]').value; ajouter('Rapports de TP'+(type?' : '+RAP_TYPES[type].court.toLowerCase():''), Object.assign({a:'rapport'}, type?{type}:{})); }; };
  md.querySelector('[data-capp="dossier"]').onclick=async()=>{ z.innerHTML='<p class="small muted">Lecture de la liste des TP…</p>';
    let L=[]; try{ L=(await dossierTPs()).slice(); }catch(e){}
    await appCharger('dossier', true);   // + les TP créés dans l'app (onglet Exercices), vus dans les dossiers des élèves
    const vus=new Set(); ((AN.data.dossier||{}).eleves||[]).forEach(el=>Object.keys(el.ex||{}).forEach(id=>vus.add(id)));
    vus.forEach(id=>{ if(!L.some(t=>t.id===id)) L.push({ id, num:id.replace(/^tp/,''), titre:'(TP créé dans l’app)' }); });
    z.innerHTML=`<label class="row small" style="gap:8px;margin:6px 0"><input type="radio" name="dk" value="tp" checked> <b>Un TP</b> : la note de sa correction publiée</label>
      <select data-dtp style="width:100%;margin:0 0 10px 24px;max-width:calc(100% - 24px)">${L.map(t=>`<option value="${esc(t.id)}">TP ${esc(t.num)} · ${esc(t.titre)}</option>`).join('')||'<option value="">liste indisponible</option>'}</select>
      <label class="row small" style="gap:8px;margin:6px 0"><input type="radio" name="dk" value="moy"> <b>La moyenne des TP remis pendant la période</b> de la colonne (comme la colonne Moyenne de Dossier TP)</label>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" data-dok>Ajouter la colonne</button></div>`;
    z.querySelector('[data-dok]').onclick=()=>{ const k=z.querySelector('[name="dk"]:checked').value;
      if(k==='tp'){ const id=z.querySelector('[data-dtp]').value; if(!id){ toast('Choisis un TP'); return; } const t=L.find(x=>x.id===id); ajouter(`TP ${t?t.num:id}${t?' · '+t.titre:''}`, {a:'dossier', k, id}); }
      else ajouter('Dossier TP : moyenne de la période', {a:'dossier', k}); }; };
  const choixDefis=async(app)=>{ const nom=APP_NOTES[app].nom, court=app==='banc'?'Banc':'Labo';
    z.innerHTML=`<p class="small muted">Lecture des défis dans ${esc(nom)}…</p>`;
    await appCharger(app, true);
    if(AN.err[app]){ z.innerHTML=`<p class="small" style="color:var(--bad)">${esc(AN.err[app])}</p>`; return; }
    const L=defisConnus(app), D=new Map(L.map(x=>[x.id, x]));
    if(!L.length){ z.innerHTML=`<p class="small muted">Aucun résultat dans ${esc(nom)} pour l’instant : les défis apparaissent ici dès qu’un élève en a essayé un.</p>`; return; }
    const pt = id => String(appPoidsId(app, id)).replace('.',',');
    z.innerHTML=`<p class="small muted" style="margin:0 0 6px">Réussi = 100 %, essayé mais pas réussi = 0${app==='banc'?', pannes : la note sur 20':''}. <b>Chaque défi pèse ses points</b> : un défi plus compliqué compte plus qu’un simple défi.</p>
      <label class="row small" style="gap:8px;margin:6px 0"><input type="radio" name="dmode" value="liste" checked> <b>Les défis que je coche</b> <span class="muted">(la même liste pour tous ; ensuite, « Défis par élève » donne une autre liste à un élève plus lent)</span></label>
      <label class="row small" style="gap:8px;margin:6px 0"><input type="radio" name="dmode" value="periode"> <b>Les défis essayés pendant la période</b> <span class="muted">(chaque élève est coté sur les siens, sans rien cocher)</span></label>
      <div data-dliste><div class="row" style="margin:6px 0"><button class="btn sm ghost" data-tout>Tout cocher</button></div>
      <div style="max-height:260px;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:6px 10px">${L.map(x=>`<label class="row small" style="gap:8px;padding:3px 0"><input type="checkbox" value="${esc(x.id)}"> ${esc(x.titre)}${x.lvl?` <span class="tiny muted">niveau ${esc(x.lvl)}</span>`:''} <span class="tiny muted">· ${pt(x.id)} pt</span></label>`).join('')}</div></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn primary" data-dok>Ajouter la colonne</button></div>`;
    const mode=()=>z.querySelector('[name="dmode"]:checked').value;
    z.querySelectorAll('[name="dmode"]').forEach(r=>r.onchange=()=>{ z.querySelector('[data-dliste]').style.display = mode()==='periode' ? 'none' : ''; });
    z.querySelector('[data-tout]').onclick=()=>{ const bs=[...z.querySelectorAll('[data-dliste] input[type=checkbox]')], tous=bs.every(i=>i.checked); bs.forEach(i=>{ i.checked=!tous; }); };
    z.querySelector('[data-dok]').onclick=()=>{
      if(mode()==='periode'){ ajouter(`${court} : défis de la période`, {a:app, k:'periode'}); return; }
      const ids=[...z.querySelectorAll('[data-dliste] input:checked')].map(i=>i.value); if(!ids.length){ toast('Coche au moins un défi'); return; }
      const t=D.get(ids[0]); if(ids.length===1) ajouter(court+' : '+t.titre, {a:app, k:'defi', id:ids[0]}); else ajouter(`${court} : ${ids.length} défis`, {a:app, k:'liste', ids}); }; };
  md.querySelector('[data-capp="banc"]').onclick=()=>choixDefis('banc');
  md.querySelector('[data-capp="arduino"]').onclick=()=>choixDefis('arduino');
}
