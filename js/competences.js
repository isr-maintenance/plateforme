/* =========================================================
   COMPÉTENCES DU CARNET DE COTES (bulletin Saint-Roch, encodage dans Cabanga)
   Chaque cours a 5 compétences (C1 à C5), les mêmes que dans Cabanga (Carnet de cotes › Compétences).
   Une évaluation du carnet reçoit une compétence (e.comp) ; le carnet montre alors, par élève, la moyenne de chaque compétence
   et la lettre correspondante (échelle formative de Cabanga). Deux exports aident à encoder : une fiche par évaluation
   (code, titre, compétence, pondération, points dans l'ordre alphabétique de Cabanga) et un tableau élève × compétence.
   Rien n'est ajouté côté serveur : e.comp voyage avec la liste des évaluations (action setEvals).
   ========================================================= */
const COMP_20=[20,20,20,20,20];
/* TP de 3e : la correction de Dossier TP a une ligne par compétence (C1 normes, C2 schémas, C3 bon de commande et outillage, C4 réalisation, C5 essais et dépannage) */
const COMP_CRIT=['normes','processus','communication','realisation','controle'];
const COMP_DEF = {
  '3pelec|3pe-tpe': { poids:COMP_20, crit:COMP_CRIT, c:[
    ['C1','Hygiène, sécurité et méthode de travail'],
    ['C2','Lire, modifier et relever les plans et schémas, réaliser le dossier'],
    ['C3','Préparer : outillage, composants, liste de matériel et budget, documentation'],
    ['C4','Réaliser l’installation selon le RGIE : tubes, câblage, tableau, petits automatismes'],
    ['C5','Contrôler et dépanner : isolement, terre, mesures, recherche de défaut'] ] },
  '3qem|3em-tpe': { poids:COMP_20, crit:COMP_CRIT, c:[
    ['C1','Appliquer les règles de sécurité, d’hygiène et d’environnement, ranger son poste'],
    ['C2','Lire et établir les schémas : principe, unifilaire, position, câblage'],
    ['C3','Préparer : bon de commande, liste d’outillage, choix du matériel'],
    ['C4','Réaliser l’installation selon le RGIE : boîtiers, tubes, câblage, raccordements'],
    ['C5','Contrôler, mettre en service et dépanner : continuité, essai, recherche de défaut'] ] },
  '3qem|3em-elec': { poids:COMP_20, c:[
    ['C1','Dangers de l’électricité, protection des personnes et du matériel'],
    ['C2','Grandeurs fondamentales en SI : intensité, tension, quantité, résistance'],
    ['C3','Lois de l’électricité : Ohm, groupements, chute de tension, puissance, énergie'],
    ['C4','Utiliser le multimètre en sécurité, lire et interpréter la mesure'],
    ['C5','Lire et schématiser un circuit, utiliser le vocabulaire technique'] ] },
  'eqmm|4-elec': { poids:[10,25,30,25,10], c:[
    ['C1','Lois fondamentales de l’électricité : tension, intensité, résistance, Ohm, puissance'],
    ['C2','Connaissance des composants : relais, contacteur, protections, moteur'],
    ['C3','Schéma électrique et dossier technique : lire, interpréter, tracer'],
    ['C4','Sécurité, mesures et consignation : appareils de mesure, protection des personnes'],
    ['C5','Préparer les UAA2 et UAA3 : tableau, composants simples, électropneumatique'] ] },
};
COMP_DEF['3pelec|3em-elec']=COMP_DEF['3qem|3em-elec'];   // même cours d'Électricité en 3P Élec : mêmes compétences
/* Compétence(s) de chaque chapitre et de chaque capsule (une capsule peut en aborder plusieurs : « C2,C3 »).
   Une capsule sans entrée prend celle de son chapitre ; une évaluation F2.x prend celle de son chapitre (modifiable dans le carnet). */
const CH_COMP = {
  '4-elec': { '2.1':'C4','2.2':'C1','2.3':'C2','2.4':'C2','2.5':'C2','2.6':'C3','2.7':'C4','2.8':'C2','2.9':'C2','2.10':'C4','2.11':'C3,C4',
    '3.1':'C5','3.2':'C5','3.3':'C5','3.4':'C5','4.1':'C5','4.2':'C5','4.3':'C5','4.4':'C5','4.5':'C5' },
  '3em-elec': { '0.1':'C5','0.2':'C5','0.3':'C2','0.4':'C2','0.5':'C4','0.6':'C2','0.7':'C3','0.8':'C3','0.9':'C3','0.10':'C3','0.11':'C3',
    '0.12':'C3','0.13':'C3','0.14':'C3','0.15':'C3','0.16':'C4','0.17':'C2','0.18':'C2','0.19':'C2','0.20':'C2' },
};
const CAP_COMP = {
  a9:'C3', b8:'C1', b10:'C4', c5:'C2,C3', c6:'C2,C3', d2:'C2,C3', d3:'C3', d7:'C3', d8:'C3', d9:'C3', e1:'C2,C4', e6:'C2,C4', e8:'C2,C4', e9:'C3', e10:'C3',
  h6:'C2,C3', i4:'C4', i5:'C3', i6:'C3', i9:'C5', k3:'C4', k5:'C3',
  A1a:'C5', A1b:'C1,C5', A1c:'C1', A3c:'C1,C2', A11b:'C1,C3', A14b:'C3,C4', A15a:'C3,C5', A16a:'C3,C4', A16b:'C3,C4', A19b:'C2,C3', A19c:'C2,C3',
};
const compListe = t => String(t||'').split(',').map(x=>x.trim()).filter(Boolean);
function capComps(cap,co){ return compListe(CAP_COMP[cap.id] || (CH_COMP[co]||{})[cap.chap]); }
/* compétences d'une évaluation : celles cochées, sinon celles du chapitre pour une formative F2.x */
function evComps(key,e){ if(e.comp!==undefined && e.comp!==null) return compListe(e.comp); const m=/^F(\d+\.\d+)$/.exec(e.id||''); return m?compListe(((CH_COMP[key.split('|')[1]]||{})[m[1]])):[]; }
function compDef(key){ const [cl,co]=key.split('|'); const c=CLASSES.find(x=>x.id===cl); const d=c&&COMP_DEF[c.fil+'|'+co]; return d?d.c.map(([id,nom],i)=>({id,nom,poids:d.poids[i],crit:d.crit?d.crit[i]:null})):null; }
/* lettre formative de Cabanga pour un pourcentage */
function compLettre(p){ if(p==null) return ''; const r=Math.round(p); return r>=90?'E':r>=80?'TB':r>=70?'B':r>=60?'S':r>=50?'F':r>=31?'I':'TI'; }
/* moyenne pondérée (poids de l’évaluation) des évaluations d’une compétence dans la période, en % */
/* TP de 3e : points de la correction de Dossier TP pour le critère de cette compétence, sur les TP remis pendant la période */
function compDossierPct(key,per,c,stud){
  if(!c.crit || typeof AN==='undefined' || !AN.data.dossier) return null;
  const el=(AN.data.dossier.eleves||[]).find(x=>String(x.email).toLowerCase()===stud), P=periodes().find(p=>p.id===per), g=DOSSIER_GRILLE.find(x=>x[0]===c.crit); if(!el||!P||!g) return null;
  const deb=new Date(P.debut+'T00:00:00').getTime(), fin=new Date(P.fin+'T23:59:59').getTime(); let tot=0, max=0, n=0;
  Object.values(el.ex||{}).forEach(st=>{ if(!st.remis||!st.corrige||!st.grille||!(st.remisLe>=deb&&st.remisLe<=fin)) return; const v=dossierGrilleNorm(st.grille)[c.crit]; if(v==null||v==='') return;
    const x=parseFloat(String(v).replace(',','.')); tot+=isNaN(x)?0:x; max+=g[1]; n++; });
  return max?{pct:tot/max*100, n}:null;
}
/* une compétence : évaluations du carnet (poids) et, pour un TP de 3e, la correction de Dossier TP ; s'il y a les deux, on fait la moyenne */
function compNote(key,per,c,stud){ const a=compPct(key,per,c.id,stud), b=compDossierPct(key,per,c,stud); return a&&b?{pct:(a.pct+b.pct)/2,n:a.n+b.n}:(a||b); }
function compPct(key,per,comp,stud){
  let sw=0, sv=0, n=0;
  epreuves(key,per).filter(e=>evComps(key,e).includes(comp)).forEach(e=>{ let v=effScore(key,per,e.id,stud); const w=+e.poids||0;
    if(v==null||v===''||v==='wait'||v==='A'||v==='D') return; if(v==='NR') v=0; v=+String(v).replace(',','.'); if(isNaN(v)||!+e.total) return;
    sw+=w; sv+=w*Math.min(v,e.total)/e.total; n++; });
  return sw>0 ? {pct:sv/sw*100, n} : null;
}
/* cote capsules d'une compétence : moyenne des notes des capsules faites (une capsule pas faite ne compte pas) des chapitres ouverts à la classe, en % */
function compCapsPct(key,comp,stud){
  const [cl,co]=key.split('|'); if(!courseHasChaps(co)) return null;
  const ouv=chapsOuverts(cl,co), caps=chapNums(co).filter(k=>ouv.includes(k)).flatMap(k=>CHAPTERS[k].caps).filter(c=>capComps(c,co).includes(comp));
  if(!caps.length) return null;
  const v=withProg(progOf(stud),()=>caps.filter(capDone).map(c=>capNote(c)??10));
  return v.length?{pct:v.reduce((a,b)=>a+b,0)/v.length*10, n:v.length, total:caps.length}:null;
}
function compGlobal(key,per,stud,D,kind){ let sw=0, sv=0; D.forEach(c=>{ const r=kind==='caps'?compCapsPct(key,c.id,stud):compNote(key,per,c,stud); if(r){ sw+=c.poids; sv+=c.poids*r.pct; } }); return sw>0?sv/sw:null; }
/* élèves dans l’ordre de Cabanga : NOM puis prénom (lu dans l’adresse prenom.nom.student@…) */
function compOrdre(mails){ const k=m=>{ const p=String(m).split('@')[0].split('.'); return (p[1]||p[0]||'').toLowerCase()+' '+(p[0]||'').toLowerCase(); }; return mails.slice().sort((a,b)=>k(a).localeCompare(k(b),'fr')); }
const compFr=v=>v==null||v===''||v==='wait'?'':String(v).replace('.',',');
/* cases C1 à C5 des évaluations : pas pour les TP de 3e, dont les compétences viennent de la correction de Dossier TP */
function compChipsOn(key){ const D=compDef(key); return !!D && !D.some(c=>c.crit); }
function compChips(i,e,key,D){ const on=evComps(key,e); return `<div class="row" style="gap:6px;flex-wrap:nowrap">${D.map(c=>`<label class="chk tiny" title="${esc(c.nom)}" style="gap:2px"><input type="checkbox" data-ecomp="${i}|${c.id}" ${on.includes(c.id)?'checked':''}>${c.id}</label>`).join('')}</div>`; }
/* carte « Par compétence » sous le tableau du carnet */
function compCard(key,per,studs,D){
  const tp=D.some(c=>c.crit); if(tp && typeof appCharger==='function') appCharger('dossier');
  const eps=epreuves(key,per), sans=eps.filter(e=>!evComps(key,e).length).length, avecCaps=courseHasChaps(key.split('|')[1]);
  const fmt=r=>r?`<b>${compLettre(r.pct)}</b> <span class="tiny muted">${Math.round(r.pct)} %${r.total?` · ${r.n}/${r.total}`:''}</span>`:'<span class="muted">—</span>';
  const tot=(g)=>g==null?'—':`<b>${compLettre(g)}</b> <span class="tiny muted">${Math.round(g)} %</span>`;
  return `<div class="card" style="margin-top:16px"><div class="pad row between wrap" style="border-bottom:1px solid var(--line)"><div><h3>Par compétence — pour Cabanga</h3>
    <p class="small muted" style="margin:4px 0 0">${avecCaps?'<b>Capsules</b> : moyenne des capsules des chapitres ouverts, toute l’année (seules les capsules faites comptent : chacun avance à son rythme). ':''}${tp?'<b>Notes</b> : la correction publiée de Dossier TP (règles et normes → C1, schémas → C2, bon de commande et outillage → C3, réalisation → C4, essais et dépannage → C5) et les évaluations de la période. ':'<b>Formatives</b> : évaluations de la période, '} rangées par compétence dans « Évaluations et barème » (une évaluation peut compter pour plusieurs compétences). ${sans?`<b>${sans} évaluation(s) de cette période n’ont pas de compétence.</b> `:''}Lettres : TI 0–30 · I 31–49 · F 50–59 · S 60–69 · B 70–79 · TB 80–89 · E 90–100.</p></div>
    <div class="row wrap" style="gap:6px"><button class="btn" data-ccab-ev ${eps.length?'':'disabled'}>⬇ Fiches par évaluation</button><button class="btn" data-ccab-comp>⬇ Tableau par compétence</button></div></div>
    <div class="scroll-x"><table class="t"><tr><th rowspan="2">Élève</th>${D.map(c=>`<th colspan="${avecCaps?2:1}" style="text-align:center" title="${esc(c.nom)}">${c.id} · ${c.poids} %</th>`).join('')}<th colspan="${avecCaps?2:1}" style="text-align:center">Total pondéré</th></tr>
    <tr>${D.concat([{}]).map(()=>`${avecCaps?'<th class="tiny" style="text-align:center">Capsules</th>':''}<th class="tiny" style="text-align:center">${tp?'Notes':'Formatives'}</th>`).join('')}</tr>
    ${compOrdre(studs).map(s=>`<tr><td>${esc(nomEl(s))}</td>${D.map(c=>`${avecCaps?`<td style="text-align:center">${fmt(compCapsPct(key,c.id,s))}</td>`:''}<td style="text-align:center">${fmt(compNote(key,per,c,s))}</td>`).join('')}${avecCaps?`<td style="text-align:center">${tot(compGlobal(key,per,s,D,'caps'))}</td>`:''}<td style="text-align:center">${tot(compGlobal(key,per,s,D))}</td></tr>`).join('')}
    </table></div>
    <div class="pad"><details><summary class="small"><b>Les compétences de ce cours</b></summary>${D.map(c=>`<p class="small" style="margin:6px 0"><b>${c.id}</b> (${c.poids} %) ${esc(c.nom)}</p>`).join('')}</details></div></div>`;
}
function compTelecharger(nom,lignes){
  const txt='﻿'+lignes.map(r=>r.map(v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`).join(';')).join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'})); a.download=nom.replace(/\s+/g,'-'); a.click();
}
function compNomFichier(key,P,suffixe){ const [cl,co]=key.split('|'); return `cabanga-${suffixe}-${cls(cl).nom}-${COURS.find(x=>x.id===co).titre}-${P.nom}.csv`; }
/* fiche par évaluation : en tête, ce qu’on tape dans Cabanga ; dessous, les points, élèves dans l’ordre de Cabanga */
function exportCabangaEvals(key,per){
  const D=compDef(key)||[], P=periodes().find(p=>p.id===per), eps=epreuves(key,per), studs=compOrdre(carnetEleves(key));
  const tout=evalsOf(key).slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')), pre=key.split('|')[1].includes('tp')?'TP':'CT';
  const code=e=>pre+(tout.indexOf(e)+1);
  const comp=e=>evComps(key,e).map(id=>{ const c=D.find(x=>x.id===id); return c?c.id+' '+c.nom:id; }).join(' + ');
  const L=[['Élève',...eps.map(code)],
    ['Titre',...eps.map(e=>e.lib)],['Compétence',...eps.map(comp)],['Pondération',...eps.map(e=>compFr(e.poids))],['Sur',...eps.map(e=>compFr(e.total))],['Date',...eps.map(e=>fmtD(e.date))]];
  studs.forEach(s=>L.push([nomEl(s),...eps.map(e=>compFr(effScore(key,per,e.id,s)))]));
  compTelecharger(compNomFichier(key,P,'evaluations'),L); toast('Fiches Cabanga exportées : élèves dans l’ordre alphabétique');
}
function exportCabangaComp(key,per){
  const D=compDef(key)||[], P=periodes().find(p=>p.id===per), studs=compOrdre(carnetEleves(key)), avecCaps=courseHasChaps(key.split('|')[1]);
  const col=(r)=>r?[compFr(Math.round(r.pct)),compLettre(r.pct)]:['',''];
  const L=[['Élève',...D.flatMap(c=>[...(avecCaps?[c.id+' capsules %',c.id+' capsules lettre']:[]),c.id+' formatives %',c.id+' formatives lettre'])]];
  studs.forEach(s=>L.push([nomEl(s),...D.flatMap(c=>[...(avecCaps?col(compCapsPct(key,c.id,s)):[]),...col(compNote(key,per,c,s))])]));
  compTelecharger(compNomFichier(key,P,'competences'),L); toast('Tableau par compétence exporté');
}
