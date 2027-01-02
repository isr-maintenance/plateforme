/* =========================================================
   COURS DE LABORATOIRE — 3e TT (3TTEM, sciences industrielles)
   Démarche scientifique : une situation, une question de recherche, une hypothèse, des expériences
   sur le simulateur de circuits (outils/simulateur-circuits, Logan Degossely), un rapport remis au prof.
   Un labo = un chapitre. Clé interne « 31.N » ; il s'affiche « N ».
   Identifiants : capsules « L1a », questions « L1aq1 », exercices « L1… » (L = Laboratoire, puis le numéro du labo).
   Les rappels d'électricité suivent le cours d'électricité de 3TT (Classroom de Baptiste Renard :
   Monde 1 le courant, Monde 2 la tension). Les valeurs attendues sont calculées dans le code.
   ========================================================= */
const LB_COURSE = '3tt-labo';
(function(){ const st = document.createElement('style'); st.textContent = `
.lb-simu iframe{width:100%;height:min(760px,88vh);border:1px solid var(--line,#ccd);border-radius:10px;background:#fff;display:block}
@media (max-width:900px){.lb-simu iframe{height:1250px}}
.lb-simu.plein{position:fixed;inset:0;z-index:60;background:var(--bg,#fff);padding:8px}
.lb-simu.plein iframe{height:calc(100vh - 56px)}
.lb-rapport iframe{width:100%;height:900px;border:0;display:block}
.lb-schema svg{max-width:100%;height:auto;display:block;margin:0 auto;border-radius:8px}
.tt-step{display:flex;align-items:center;gap:8px;margin:18px 0 8px}.tt-step .tt-k{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;border:2px solid var(--elec);color:var(--elec);font-weight:800;font-size:13px}
.tt-f{font-size:1.15em;font-weight:800;margin:6px 0 2px}`; document.head.appendChild(st); })();
const LB_PLAN = [
  ['La guirlande en panne', 'la tension en série · trouver un élément coupé en mesurant'],
];
COURSE_PLANS[LB_COURSE] = { court:'Laboratoire 3TT', titre:'Laboratoire — 3e TT', kicker:'3TTEM · sciences industrielles · 4 p./sem.',
  sous:'Une question, une hypothèse, des expériences sur le simulateur, un rapport',
  noteT:'Chaque labo suit la même démarche.',
  note:'Je prévois (hypothèse), j’expérimente sur le simulateur, j’explique dans mon rapport. Le prof reçoit le rapport sur la plateforme.',
  parts:[{ t:'Les labos de 3e', sub:'électricité : le circuit série', chaps: LB_PLAN.map(([t,i],k)=>['31.'+(k+1), String(k+1), t, i]) }] };

/* déclare un labo */
function defLB(n, ch){
  defChapter(Object.assign({ num:'31.'+n, lbl:String(n), course:LB_COURSE, titre:LB_PLAN[n-1][0], tp:'', noEval:true,
    synT:'Je fais le point', synSub:'ce que tu sais faire maintenant',
    prereqTitle:'Je fais le point',
    prereqNote:'Chaque point se coche tout seul quand la capsule correspondante est validée.' }, ch));
}

/* les temps de la démarche (même présentation que les étapes de Mécanique 3TT) */
const LB_STEPS = { sit:['?','La situation'], rap:['↺','Je me rappelle'], prev:['1','Je prévois'], exp:['2','J’expérimente'], obs:['3','J’observe'], exp2:['4','J’explique'] };
const lbS = k => `<div class="tt-step"><span class="tt-k">${LB_STEPS[k][0]}</span><b>${LB_STEPS[k][1]}</b></div>`;
const lbGoal = t => `<p class="small muted" style="margin:0 0 10px"><b>À la fin de cette capsule :</b> <i>${t}</i></p>`;
const lbRet = (t, f) => `<div class="note ok"><b>Je retiens</b>${t}${f?`<div class="tt-f">${f}</div>`:''}</div>`;
const lbAtt = t => `<div class="note warn"><b>Attention</b>${t}</div>`;
const lbRappel = (src, t) => `<div class="note"><b>Rappel du cours d’électricité · ${src}</b>${t}</div>`;

/* ---------- le simulateur dans une capsule ----------
   lbSimu(box, {labo, surEtat}) : ouvre outils/simulateur-circuits en mode labo (#labo=…) dans un cadre.
   surEtat(etat) reçoit le montage et les valeurs à chaque changement ; renvoie envoyer(message). */
function lbSimu(box, o){
  box.innerHTML = `<div class="lb-simu"><iframe title="Simulateur de circuits" src="outils/simulateur-circuits/index.html#labo=${encodeURIComponent(o.labo)}" loading="lazy"></iframe>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn sm" type="button" data-lbplein>⛶ Agrandir le simulateur</button></div></div>`;
  const fr = box.querySelector('iframe');
  const envoyer = m => { try { fr.contentWindow.postMessage(Object.assign({ src:'labo' }, m), location.origin); } catch(e){} };
  const recu = ev => {
    if(!box.isConnected){ window.removeEventListener('message', recu); return; }
    if(ev.origin !== location.origin || ev.source !== fr.contentWindow) return;
    const d = ev.data || {};
    if(d.src === 'simu-circuits' && d.type === 'etat' && o.surEtat) o.surEtat(d, envoyer);
  };
  window.addEventListener('message', recu);
  box.querySelector('[data-lbplein]').onclick = () => { const w = box.querySelector('.lb-simu'); const on = !w.classList.contains('plein'); w.classList.toggle('plein', on); box.querySelector('[data-lbplein]').textContent = on ? '✕ Revenir à la capsule' : '⛶ Agrandir le simulateur'; };
  return envoyer;
}

/* ---------- la guirlande du labo 1 ---------- */
const LB_SEUIL = { rouge:1.8, jaune:2.0, vert:2.2 };         // seuils des LED du simulateur
const LB_E = 9, LB_R = 470;
/* valeurs attendues du circuit de référence, pour la couleur de LED de l'élève */
function lbAttendu(coul){
  const s = LB_SEUIL[coul] || 1.8, UR = LB_E - 3*s;
  return { E:LB_E, UR, UL:s, I:UR/LB_R };
}
/* le montage de l'élève est-il la guirlande demandée ? Renvoie la liste de ce qui manque ([] = juste). */
function lbVerifGuirlande(etat, coul){
  const C = etat.comps || [], n = t => C.filter(c=>c.t===t);
  const manque = [];
  const piles = n('V'), rs = n('R'), leds = n('H');
  if(piles.length !== 1 || Math.abs((piles[0]||{}).val - LB_E) > 0.01) manque.push('une seule pile, de 9 V');
  if(rs.length !== 1 || Math.abs((rs[0]||{}).val - LB_R) > 0.5) manque.push('une seule résistance, de 470 Ω');
  if(leds.length !== 3) manque.push('trois LED');
  else if(leds.some(l=>(l.coul||'rouge') !== coul)) manque.push(`des LED ${coul}s (clique une LED pour choisir sa couleur)`);
  if(n('L').length || n('W').length || n('I').length) manque.push('rien d’autre que la pile, la résistance et les LED (et tes appareils de mesure)');
  if(C.some(c=>c.coupe)) manque.push('aucun élément coupé');
  if(manque.length) return manque;
  if(!etat.ok || etat.court) return ['un montage sans court-circuit'];
  const Ip = Math.abs(piles[0].i||0);
  if(Ip < 1e-3) return ['un circuit fermé : le courant ne passe pas (fil manquant, LED à l’envers ?)'];
  const serie = [...rs, ...leds].every(c=>Math.abs(Math.abs(c.i||0) - Ip) <= Ip*0.01);
  if(!serie) return ['tous les éléments en série, les uns à la suite des autres, sur un seul chemin'];
  return [];
}
/* la guirlande toute faite de l'enquête : éléments et fils verrouillés, un élément coupé en secret */
function lbGuirlandeEnquete(coul, panne, id){
  const c = (cid, t, x, y, rot, p) => Object.assign({ id:cid, t, x, y, rot, verrou:true }, p);
  const comps = [
    c('E','V',2,10,3,{val:LB_E, nom:'E'}),
    c('R1','R',4,4,0,{val:LB_R, nom:'R1'}),
    c('L1','H',8,4,0,{coul, nom:'LED1'}),
    c('L2','H',12,4,0,{coul, nom:'LED2'}),
    c('L3','H',16,4,0,{coul, nom:'LED3'}),
  ];
  if(panne){ const p = comps.find(x=>x.id===panne); p.coupe = true; p.cache = true; }
  const fils = [[2,8,2,4],[2,4,4,4],[6,4,8,4],[10,4,12,4],[14,4,16,4],[18,4,18,10],[18,10,2,10]];
  return { id, nom:'La guirlande en panne', comps, fils, fv:fils.length };
}
/* schéma figé d'un circuit (dessin du simulateur), avec ou sans valeurs */
async function lbSchema(box, C, aff){
  try{
    const u = f => new URL('outils/simulateur-circuits/js/' + f, document.baseURI).href;   // depuis la page, pas depuis ce fichier
    const S = await import(u('vues/simulateur.js')), M = await import(u('simu/moteur.js'));
    box.innerHTML = S.svgCircuit(C, M.resoudre(C), Object.assign({ val:true, ui:false, anim:false, coul:false }, aff||{}), 1.5);
  }catch(e){ box.innerHTML = '<p class="small muted">Schéma indisponible.</p>'; }
}
