/* =========================================================
   COMPÉTENCES DU CARNET DE COTES (bulletin Saint-Roch, encodage dans Cabanga)
   Chaque cours a 5 compétences (C1 à C5), les mêmes que dans Cabanga (Carnet de cotes › Compétences).
   Une évaluation du carnet reçoit une compétence (e.comp) ; le carnet montre alors, par élève, la moyenne de chaque compétence
   et la lettre correspondante (échelle formative de Cabanga). Deux exports aident à encoder : une fiche par évaluation
   (code, titre, compétence, pondération, points dans l'ordre alphabétique de Cabanga) et un tableau élève × compétence.
   Rien n'est ajouté côté serveur : e.comp voyage avec la liste des évaluations (action setEvals).
   ========================================================= */
const COMP_20=[20,20,20,20,20];
const COMP_DEF = {
  '3pelec|3pe-tpe': { poids:COMP_20, c:[
    ['C1','Hygiène, sécurité et méthode de travail'],
    ['C2','Lire, modifier et relever les plans et schémas, réaliser le dossier'],
    ['C3','Préparer : outillage, composants, liste de matériel et budget, documentation'],
    ['C4','Réaliser l’installation selon le RGIE : tubes, câblage, tableau, petits automatismes'],
    ['C5','Contrôler et dépanner : isolement, terre, mesures, recherche de défaut'] ] },
  '3qem|3em-tpe': { poids:COMP_20, c:[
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
function compDef(key){ const [cl,co]=key.split('|'); const c=CLASSES.find(x=>x.id===cl); const d=c&&COMP_DEF[c.fil+'|'+co]; return d?d.c.map(([id,nom],i)=>({id,nom,poids:d.poids[i]})):null; }
/* lettre formative de Cabanga pour un pourcentage */
function compLettre(p){ if(p==null) return ''; const r=Math.round(p); return r>=90?'E':r>=80?'TB':r>=70?'B':r>=60?'S':r>=50?'F':r>=31?'I':'TI'; }
/* moyenne pondérée (poids de l’évaluation) des évaluations d’une compétence dans la période, en % */
function compPct(key,per,comp,stud){
  let sw=0, sv=0, n=0;
  epreuves(key,per).filter(e=>e.comp===comp).forEach(e=>{ let v=effScore(key,per,e.id,stud); const w=+e.poids||0;
    if(v==null||v===''||v==='wait'||v==='A'||v==='D') return; if(v==='NR') v=0; v=+String(v).replace(',','.'); if(isNaN(v)||!+e.total) return;
    sw+=w; sv+=w*Math.min(v,e.total)/e.total; n++; });
  return sw>0 ? {pct:sv/sw*100, n} : null;
}
function compGlobal(key,per,stud,D){ let sw=0, sv=0; D.forEach(c=>{ const r=compPct(key,per,c.id,stud); if(r){ sw+=c.poids; sv+=c.poids*r.pct; } }); return sw>0?sv/sw:null; }
/* élèves dans l’ordre de Cabanga : NOM puis prénom (lu dans l’adresse prenom.nom.student@…) */
function compOrdre(mails){ const k=m=>{ const p=String(m).split('@')[0].split('.'); return (p[1]||p[0]||'').toLowerCase()+' '+(p[0]||'').toLowerCase(); }; return mails.slice().sort((a,b)=>k(a).localeCompare(k(b),'fr')); }
const compFr=v=>v==null||v===''||v==='wait'?'':String(v).replace('.',',');
function compSelect(i,e,D){ return `<select data-ev="${i}|comp" style="padding:3px 4px;max-width:90px"><option value="">—</option>${D.map(c=>`<option value="${c.id}" ${e.comp===c.id?'selected':''} title="${esc(c.nom)}">${c.id}</option>`).join('')}</select>`; }
/* carte « Par compétence » sous le tableau du carnet */
function compCard(key,per,studs,D){
  const eps=epreuves(key,per), sans=eps.filter(e=>!e.comp).length;
  const cell=(c,s)=>{ const r=compPct(key,per,c.id,s); return `<td style="text-align:center">${r?`<b>${compLettre(r.pct)}</b> <span class="tiny muted">${Math.round(r.pct)} %</span>`:'<span class="muted">—</span>'}</td>`; };
  return `<div class="card" style="margin-top:16px"><div class="pad row between wrap" style="border-bottom:1px solid var(--line)"><div><h3>Par compétence — pour Cabanga</h3>
    <p class="small muted" style="margin:4px 0 0">Choisis la compétence de chaque évaluation dans « Évaluations et barème ». ${sans?`<b>${sans} évaluation(s) de cette période n’ont pas de compétence.</b>`:'Toutes les évaluations de la période ont une compétence.'} Lettres : TI 0–30 · I 31–49 · F 50–59 · S 60–69 · B 70–79 · TB 80–89 · E 90–100.</p></div>
    <div class="row wrap" style="gap:6px"><button class="btn" data-ccab-ev ${eps.length?'':'disabled'}>⬇ Fiches par évaluation</button><button class="btn" data-ccab-comp ${eps.length?'':'disabled'}>⬇ Tableau par compétence</button></div></div>
    <div class="scroll-x"><table class="t"><tr><th>Élève</th>${D.map(c=>`<th style="text-align:center" title="${esc(c.nom)}">${c.id}<div class="tiny" style="text-transform:none;letter-spacing:0;font-weight:600">${c.poids} %</div></th>`).join('')}<th style="text-align:center">Total pondéré</th></tr>
    ${compOrdre(studs).map(s=>{ const g=compGlobal(key,per,s,D); return `<tr><td>${esc(nomEl(s))}</td>${D.map(c=>cell(c,s)).join('')}<td style="text-align:center">${g==null?'—':`<b>${compLettre(g)}</b> <span class="tiny muted">${Math.round(g)} %</span>`}</td></tr>`; }).join('')}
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
  const comp=e=>{ const c=D.find(x=>x.id===e.comp); return c?c.id+' '+c.nom:''; };
  const L=[['Élève',...eps.map(code)],
    ['Titre',...eps.map(e=>e.lib)],['Compétence',...eps.map(comp)],['Pondération',...eps.map(e=>compFr(e.poids))],['Sur',...eps.map(e=>compFr(e.total))],['Date',...eps.map(e=>fmtD(e.date))]];
  studs.forEach(s=>L.push([nomEl(s),...eps.map(e=>compFr(effScore(key,per,e.id,s)))]));
  compTelecharger(compNomFichier(key,P,'evaluations'),L); toast('Fiches Cabanga exportées : élèves dans l’ordre alphabétique');
}
function exportCabangaComp(key,per){
  const D=compDef(key)||[], P=periodes().find(p=>p.id===per), studs=compOrdre(carnetEleves(key));
  const L=[['Élève',...D.flatMap(c=>[c.id+' %',c.id+' lettre']),'Total pondéré %','Total lettre']];
  studs.forEach(s=>{ const g=compGlobal(key,per,s,D); L.push([nomEl(s),...D.flatMap(c=>{ const r=compPct(key,per,c.id,s); return [r?compFr(Math.round(r.pct)):'',r?compLettre(r.pct):'']; }),g==null?'':compFr(Math.round(g)),compLettre(g)]); });
  compTelecharger(compNomFichier(key,P,'competences'),L); toast('Tableau par compétence exporté');
}
