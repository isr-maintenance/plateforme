/* =========================================================
   MOTEUR DES CHAPITRES
   Le 2.3 (relais.js) garde son code propre ; les autres chapitres
   (2.1, 2.2…) sont décrits par des données : capsules, texte,
   questions rapides et exercices interactifs génériques.
   ========================================================= */
const CHAPTERS = {};
/* ---------- ordre mélangé, propre à chaque élève ----------
   Les choix d'une question et les éléments d'un exercice s'affichent dans un ordre tiré au sort,
   le même pour un élève à chaque visite (graine = son adresse + l'identifiant), différent d'un élève à l'autre.
   Les indices d'origine ne changent pas : la correction et les réponses enregistrées restent valables. */
function graine(txt){ let h=2166136261; for(const c of String(txt)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
function hasard(seed){ let a=seed||1; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function melange(id, n, pasIdentite){
  const r=hasard(graine(((typeof S!=='undefined'&&S.me&&S.me.mail)||'')+'|'+id)), p=[...Array(n).keys()];
  for(let i=n-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [p[i],p[j]]=[p[j],p[i]]; }
  if(pasIdentite && n>1 && p.every((v,i)=>v===i)) p.reverse();   // pour remettre dans l'ordre : jamais déjà rangé
  return p;
}
function defChapter(ch){ ch.course=ch.course||'4-elec'; ch.caps.forEach(c=>{ c.chap=ch.num; }); CHAPTERS[ch.num]=ch; if(ch.Q) Object.assign(Q, ch.Q); }
/* numéro affiché : « 2.3 » en 4e ; en 3QEM la clé interne « 0.6 » s'affiche « 6 » */
const chapLbl = num => { const ch=CHAPTERS[num]; return ch&&ch.lbl ? ch.lbl : num; };
const courseOfChap = num => (CHAPTERS[num]||{}).course || '4-elec';
function chapOf(capId){
  if(!capId) return null;
  if(capId.startsWith('syn:')) return CHAPTERS[capId.slice(4)]||null;
  if(capId==='test'||capId==='fv') return CHAPTERS['2.3'];
  return Object.values(CHAPTERS).find(ch=>ch.caps.some(c=>c.id===capId))||null;
}
function capById(id){ for(const ch of Object.values(CHAPTERS)){ const c=ch.caps.find(x=>x.id===id); if(c) return c; } return null; }
/* note formative d'une capsule validée, sur 10 : chaque question et chaque exercice réussi du premier coup = 1,
   au 2e ou 3e essai = ½, plus tard = ¼ (les exercices sans essai enregistré comptent comme réussis du premier coup).
   Tableau en quatre colonnes vérifié (js/verif-tableau.js) : l'exercice vaut au plus la note du tableau au premier essai, sur 4
   (prog.tq[clé]) : une unité oubliée coûte une partie du point. */
const essaiPts = n => n<=0 ? 1 : n<=2 ? 0.5 : 0.25;
function capDetail(cap){
  const p=P(), tr=p.tr||{}, q=(cap.quiz||[]).map(id=>{ const a=p.quiz[id]||{}; return { id, ok:!!a.ok, essais:a.ok?(a.first?0:Math.max(1,(a.tries||2)-1)):null }; });
  const tq=p.tq||{}, ex=(cap.ex&&cap.ex.keys?cap.ex.keys:[]).map(k=>({ k, ok:!!p.ex[k], essais:p.ex[k]?(tr[k]||0):(tr[k]||null), tq:tq[k]!=null?tq[k]:null }));
  return { q, ex };
}
function capNote(cap){
  if(!capDone(cap)) return null;
  const d=capDetail(cap), pts=d.q.concat(d.ex).map(x=>x.tq!=null?Math.min(essaiPts(x.essais||0), x.tq/4):essaiPts(x.essais||0));
  return pts.length ? Math.round(pts.reduce((a,b)=>a+b,0)/pts.length*20)/2 : null;
}
function chapNote(num){ const ch=CHAPTERS[num]; if(!ch) return null; const n=ch.caps.map(capNote).filter(x=>x!=null); return n.length ? Math.round(n.reduce((a,b)=>a+b,0)/n.length*2)/2 : null; }
function chapCapsDone(num){ const ch=CHAPTERS[num]; return ch ? ch.caps.filter(capDone).length : 0; }
function chapResume(num){ const ch=CHAPTERS[num]; const c=ch.caps.find(x=>!capDone(x)); return c?c.id:(ch.legacy?'test':'syn:'+num); }
/* point « à l'atelier » : coché par le prof (stocké côté serveur, l'élève ne peut pas le changer) */
const atelOk = x => !!(x.atel && P().atel && P().atel[x.atel]);
/* un essai raté sur un exercice : sert à la note formative de la capsule (vue prof) */
function exRate(k){ const p=P(); if(p.ex[k]) return; if(!p.tr||typeof p.tr!=='object') p.tr={}; p.tr[k]=(p.tr[k]||0)+1; save(); }
function exSet(k){ const p=P(); if(!p.ex[k]){ p.ex[k]=true; save(); } updateTocChecks(); }
function DR(){ const p=P(); if(!p.dr||typeof p.dr!=='object') p.dr={}; return p.dr; }

/* ---------- « Refaire cette capsule » ----------
   L'élève efface ses réponses et la validation d'une capsule pour la refaire. On garde la trace : les essais ratés (p.tr)
   et le nombre d'essais des questions restent, donc la note formative ne monte pas par magie ; le compteur p.rs[capId]
   = {n: nombre de fois, t: date} est visible du prof (Suivi) et sert à la fusion entre appareils (mergeInto). */
function capKeys(cap){
  const ex=cap.ex; if(ex && typeof ex==='object') return { ex:ex.keys||[], steps:false, ohm:false };
  const m={ parts:['parts'], coil:['coil'], pins:['pins1','pins2'], calc:['calc'] };
  return { ex:m[ex]||[], steps:ex==='steps', ohm:ex==='ohm' };
}
function capHasWork(cap){
  const p=P(), k=capKeys(cap), dr=p.dr||{};
  return cap.quiz.some(id=>p.quiz[id] && p.quiz[id].sel!=null)
    || k.ex.some(x=>p.ex[x] || (dr[x] && typeof dr[x]==='object' && Object.keys(dr[x]).some(f=>f!=='r' && String(dr[x][f]||'').trim())))
    || (k.steps && p.steps.length>0) || (k.ohm && Object.keys(p.ohm).length>0);
}
/* efface le travail de la capsule dans la progression p (sans compter la réinitialisation) */
function capWipe(cap, p){
  const k=capKeys(cap), dr=p.dr||{};
  cap.quiz.forEach(id=>{ const a=p.quiz[id]; if(a) p.quiz[id]={ sel:null, ok:false, first:false, tries:a.tries||0 }; });
  k.ex.forEach(x=>{ delete p.ex[x]; delete dr[x]; delete WS[x]; });
  if(k.steps) p.steps=[];
  if(k.ohm) p.ohm={};
}
function capReset(cap){
  const p=P();
  if(!p.tr||typeof p.tr!=='object') p.tr={};
  capKeys(cap).ex.forEach(x=>{ if(p.ex[x]) p.tr[x]=(p.tr[x]||0)+1; });   // un exercice refait compte comme un nouvel essai : la note ne remonte pas à 10 sur la même capsule
  capWipe(cap, p);
  if(!p.rs||typeof p.rs!=='object') p.rs={};
  const r=p.rs[cap.id]||{ n:0 }; p.rs[cap.id]={ n:r.n+1, t:Date.now() };
  save();
}

/* chapitres ouverts : le prof les ouvre pour sa classe et son cours (Suivi). Par défaut : les trois premiers.
   En 3QEM, les cours techniques sont donnés aux groupes de CT : c'est le groupe de CT de l'élève qui compte. */
const OUV_DEF={ '4-elec':['2.1','2.2','2.3'], '3em-elec':['0.1','0.2','0.3'], '4-meca':['10.1','10.2','10.3'], '3tt-meca':['30.4'], '3tt-labo':['31.1'], '5eqem-tpt':['50.1','50.2'], '6eqem-tpt':['60.1','60.2'], '5eqmm-tpt':['51.1','51.2'], '6eqmm-tpt':['61.1','61.2'] };
function classeDuCours(course){
  const co=COURS.find(c=>c.id===course);
  if(S.me && S.me.role==='eleve' && co && co.type!=='tp' && /^3qem/.test(S.me.classe||'') && S.me.ct) return S.me.ct;
  return S.eleveClass;
}
const ouvKey = (cl, course='4-elec') => (cl||classeDuCours(course))+'|'+course;
function chapsOuverts(cl, course='4-elec'){ const o=(S.ouv||{})[ouvKey(cl,course)]; return Array.isArray(o)?o:(OUV_DEF[course]||[]); }
function chapOpen(num){ return S.role==='prof' || isInvite() || chapsOuverts(null, courseOfChap(num)).includes(num); }
const chapNums = (course='4-elec') => Object.keys(CHAPTERS).filter(k=>CHAPTERS[k].course===course).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
/* cours dont les chapitres sont dans la plateforme */
const courseHasChaps = id => Object.values(CHAPTERS).some(ch=>ch.course===id);

/* le 2.3 dans le registre (ses capsules, ses pages PDF) */
defChapter({ num:'2.3', titre:'Le relais électromécanique', tp:'É03', caps:CAPS, legacy:true, pdf:[53,53,54,54,55,57,59,61] });

/* ---------- petits outils ---------- */
const num = v => { if(v==null) return NaN; const s=String(v).trim().replace(/\s| | /g,'').replace(',','.'); return s===''?NaN:+s; };
const fr = (x,d=2) => (Math.round(x*10**d)/10**d).toLocaleString('fr-BE',{maximumFractionDigits:d});
const WS = {};  // état d'écran des exercices (non enregistré)
function wDone(box, html){ box.innerHTML = `<div class="fb good">${html}</div>`; }

/* ---------- exercice : un défi à réussir dans une app (Banc de câblage) ----------
   mountDefiW(box, { app:'banc', defi:'clé du défi dans l’app', lvl:1, titre, consigne })
   Clé d'exercice à mettre dans ex.keys de la capsule : defiKey('banc','clé',1) → « banc:clé:1 ».
   L'app s'ouvre dans la plateforme, directement sur le défi ; quand l'élève le réussit, l'app le signale
   et la clé est enregistrée (un niveau supérieur réussi compte aussi). */
const defiKey = (app, defi, lvl=1) => `${app}:${defi}:${lvl}`;
function mountDefiW(box, cfg){
  const lvl=cfg.lvl||1, key=defiKey(cfg.app, cfg.defi, lvl), M=(typeof MODULES!=='undefined' && MODULES[cfg.app])||{t:'l’app'};
  const paint=()=>{
    if(P().ex[key]){ wDone(box, `<b>Défi réussi dans ${esc(M.t)} ✓</b>${cfg.titre?` — ${esc(cfg.titre)}`:''}`); return; }
    box.innerHTML=`<p style="margin:0 0 10px">${cfg.consigne||`Réussis ce défi dans ${esc(M.t)}${lvl>1?`, au niveau ${lvl}`:''}.`}</p>
      <button class="btn primary" type="button" data-defigo>Faire le défi dans ${esc(M.t)}</button>
      <p class="tiny muted" style="margin:8px 0 0">Le défi s’ouvre ici. Quand tu l’as réussi, reviens avec « ← Retour » : il sera coché.</p>`;
    box.querySelector('[data-defigo]').onclick=()=>openApp(cfg.app,{defi:`${cfg.defi}:${lvl}`});
  };
  paint();
}

/* ---------- exercice : remettre dans l'ordre ---------- */
function mountOrderW(box, key, cfg){
  box._w={key,cfg};
  const st = WS[key] || (WS[key]={ slots:[], fb:'' });
  const order = melange(key, cfg.items.length, true);   // ordre de départ tiré au sort pour chaque élève (cfg.shuffle n'est plus utilisé)
  const draw = ()=>{
    if(P().ex[key]){ wDone(box, `<b>${cfg.ok||'Ordre correct.'}</b><ol style="margin:6px 0 0 18px">${cfg.items.map(x=>`<li>${x}</li>`).join('')}</ol>`); return; }
    const n=cfg.items.length;
    box.innerHTML = `<p class="small" style="margin:0 0 8px">${cfg.intro?cfg.intro+' ':''}<b>Comment faire :</b> clique sur les étiquettes du bas, dans le bon ordre. La première que tu cliques va dans la case 1, la suivante dans la case 2, et ainsi de suite. Tu t’es trompé ? Clique sur une case pour la vider. Quand les cases sont remplies, clique sur « Vérifier ».</p>
      <div class="ordw">${cfg.items.map((_,i)=>`<button class="slot" data-oslot="${i}"><span class="n">${i+1}</span>${st.slots[i]!=null?cfg.items[st.slots[i]]:'<span class="muted">…</span>'}</button>`).join('')}</div>
      <div class="order-pool" style="margin-top:10px">${order.filter(i=>!st.slots.includes(i)).map(i=>`<button data-opool="${i}">${cfg.items[i]}</button>`).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn sm primary" data-ock ${st.slots.filter(x=>x!=null).length<n?'disabled':''}>Vérifier</button><button class="btn sm ghost" data-oclr>Tout reprendre</button><span class="small">${st.fb}</span></div>`;
    box.querySelectorAll('[data-opool]').forEach(b=>b.onclick=()=>{ const i=[...Array(n).keys()].find(i=>st.slots[i]==null); st.slots[i]=+b.dataset.opool; st.fb=''; draw(); });
    box.querySelectorAll('[data-oslot]').forEach(b=>b.onclick=()=>{ st.slots[+b.dataset.oslot]=null; draw(); });
    box.querySelector('[data-oclr]').onclick=()=>{ st.slots=[]; st.fb=''; draw(); };
    const ck=box.querySelector('[data-ock]'); ck.onclick=()=>{
      const bad=st.slots.map((v,i)=>v===i?null:i+1).filter(x=>x!=null);
      if(!bad.length){ exSet(key); }
      else exRate(key), st.fb=`<span style="color:var(--bad)">${bad.length} position${bad.length>1?'s':''} à revoir (n° ${bad.join(', ')}). ${cfg.hint||''}</span>`;
      draw(); };
  };
  draw();
}

/* ---------- exercice : classer chaque élément dans une catégorie ---------- */
function mountSortW(box, key, cfg){
  box._w={key,cfg};
  const st = WS[key] || (WS[key]={ sel:{}, checked:false });
  const draw = ()=>{
    const done=!!P().ex[key];
    box.innerHTML = `${cfg.intro?`<p class="small" style="margin-top:0">${cfg.intro}</p>`:''}<div class="sortw">${melange(key, cfg.items.length).map(i=>{ const [lbl,good,why]=cfg.items[i];
      const s=done?good:st.sel[i], ok=s===good;
      return `<div class="srow ${done||st.checked&&s!=null?(ok?'good':'wrong'):''}"><div class="lbl">${lbl}${(done||st.checked&&!ok&&s!=null)&&why?`<div class="tiny muted">${why}</div>`:''}</div>
        <div class="seg">${cfg.cats.map(([k,l])=>`<button class="${s===k?'on':''}" data-sit="${i}" data-sc="${k}" ${done?'disabled':''}>${l}</button>`).join('')}</div></div>`; }).join('')}</div>
      ${done?`<div class="fb good" style="margin-top:10px"><b>${cfg.ok||'Tout est juste.'}</b></div>`:`<div class="row" style="margin-top:10px"><button class="btn sm primary" data-sck ${Object.keys(st.sel).length<cfg.items.length?'disabled':''}>Vérifier</button><span class="small" data-sfb></span></div>`}`;
    if(done) return;
    box.querySelectorAll('[data-sit]').forEach(b=>b.onclick=()=>{ st.sel[+b.dataset.sit]=b.dataset.sc; st.checked=false; draw(); });
    box.querySelector('[data-sck]').onclick=()=>{
      const bad=cfg.items.filter(([,g],i)=>st.sel[i]!==g).length;
      if(!bad){ exSet(key); draw(); return; }
      exRate(key); st.checked=true; draw(); box.querySelector('[data-sfb]').innerHTML=`<span style="color:var(--bad)">${bad} réponse${bad>1?'s':''} à revoir (en rouge). ${cfg.hint||''}</span>`; };
  };
  draw();
}

/* ---------- exercice : série de calculs corrigés ---------- */
/* rows : [{q, unit, ans, tol (relative, défaut 2 %), hint}] — les réponses sont calculées dans le code, pas recopiées */
/* Nombre de décimales à donner : le plus petit arrondi qui reste juste (dans la moitié de la tolérance). r.dec impose la valeur. */
function decRequis(r){
  if(r.dec!=null) return r.dec;
  const a=Number(r.ans); if(!isFinite(a)) return null;
  for(let d=0; d<=3; d++){ const k=10**d; if(Math.abs(Math.round(a*k)/k-a)<1e-9) return d; }   // valeur exacte courte (57,5) : ses décimales
  const tol=Math.max(Math.abs(a)*(r.tol!=null?r.tol:0.02), r.abs||1e-9);
  for(let d=0; d<=4; d++){ const k=10**d; if(Math.abs(Math.round(a*k)/k-a)<=tol/2) return d; }
  return null;
}
const decTxt = r => { const d=decRequis(r); if(d==null) return ''; return `<span class="ddec">→ réponse ${d>0?`avec ${d} décimale${d>1?'s':''}`:Number.isInteger(Number(r.ans))?'en nombre entier':'arrondie à l’unité'}</span>`; };

function mountDrillW(box, key, cfg){
  box._w={key,cfg};
  const dr=DR(), vals = dr[key] || (dr[key]={});
  const st = WS[key] || (WS[key]={ checked:false });
  const okRow=(r,i)=>{ let v=num(vals[i]); if(isNaN(v) && typeof parseVal==='function') v=parseVal(vals[i]); if(isNaN(v)) return false; const tol=r.tol!=null?r.tol:0.02; return Math.abs(v-r.ans) <= Math.max(Math.abs(r.ans)*tol, r.abs||1e-9); };
  const draw=()=>{
    const done=!!P().ex[key];
    box.innerHTML = `${cfg.intro?`<p class="small" style="margin-top:0">${cfg.intro}</p>`:''}<div class="drill">${cfg.rows.map((r,i)=>{
      const ok=okRow(r,i), show=done||st.checked&&vals[i]!=null&&vals[i]!=='';
      return `<div class="drow ${show?(ok||done?'good':'wrong'):''}"><span class="dn">${i+1}</span><span class="dq">${r.q}${done?'':decTxt(r)}</span>
        <span class="din"><input type="text" inputmode="decimal" data-dv="${i}" value="${esc(done&&!ok?fr(r.ans,4):vals[i]||'')}" ${done?'disabled':''} aria-label="Réponse ${i+1}"><span class="u">${r.unit||''}</span></span>
        ${show&&!ok&&!done&&r.hint?`<span class="dh">${r.hint}</span>`:''}</div>`; }).join('')}</div>
      ${done?`<div class="fb good" style="margin-top:10px"><b>${cfg.ok||'Toutes les réponses sont justes.'}</b></div>`
        :`<div class="row" style="margin-top:10px"><button class="btn sm primary" data-dck>Vérifier</button>${typeof calcBtn==='function'?calcBtn():''}<span class="small" data-dfb></span></div>`}`;
    if(done) return;
    box.querySelectorAll('[data-dv]').forEach(inp=>inp.oninput=()=>{ vals[+inp.dataset.dv]=inp.value; st.checked=false; inp.closest('.drow').className='drow'; });
    box.querySelector('[data-dck]').onclick=()=>{
      const n=cfg.rows.filter(okRow).length; save();
      if(n===cfg.rows.length){ exSet(key); draw(); return; }
      exRate(key); st.checked=true; draw(); box.querySelector('[data-dfb]').innerHTML=`<b>${n}/${cfg.rows.length}</b> juste${n>1?'s':''}. <span style="color:var(--bad)">Corrige les lignes en rouge.</span> ${cfg.hint||''}`; };
  };
  draw();
}

/* ---------- blocs de texte réutilisables ---------- */
const terrain = t => `<div class="note terrain"><b>Sur le terrain — à quoi ça sert vraiment</b>${t}</div>`;
const formula = (f, leg) => `<div class="formula"><div class="f">${f}</div>${leg?`<div class="tiny muted">${leg}</div>`:''}</div>`;
const tbl = (head, rows) => `<div class="scroll-x"><table class="t"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?`<b>${c}</b>`:c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const exbox = (id, title, sub) => `<div class="figure exw"><div class="row between wrap"><b>${title}</b><span class="chip amber">exercice</span></div>${sub?`<div class="small muted" style="margin:4px 0 10px">${sub}</div>`:'<div style="height:10px"></div>'}<div id="${id}"></div></div>`;

/* ---------- page de fin de chapitre : synthèse, évaluation, prérequis du TP ---------- */
function synHTML(num){
  const ch=CHAPTERS[num], open=typeof fcorOpen==='function' && fcorOpen(num), f=(S.fcor||[]).find(x=>x.ch===num);
  const pre=ch.prereq||[], nOk=pre.filter(x=>x.cap&&capDone(capById(x.cap))).length;
  return `<div class="cap-body"><div class="kicker">Fin du chapitre ${chapLbl(num)}</div><h2>Synthèse et évaluation</h2>
    ${ch.noEval?'':`<div class="card pad" style="margin:12px 0"><div class="row between wrap"><div><div class="kicker">Évaluation formative ${num}</div>
      <b>${f?esc(f.titre):esc(ch.titre)}</b><div class="small muted">${ch.evalInfo||'Elle se passe sur papier, en classe, avec ton prof.'} ${open?'Elle est terminée : tu peux relire les questions et le corrigé.':'Quand elle sera corrigée, tu pourras relire ici les questions et le corrigé.'}</div></div>
      ${open?`<button class="btn primary" data-fcor="${num}">Évaluation et corrigé</button>`:'<span class="chip">🔒 après l’évaluation</span>'}</div></div>`}
    <h3>${ch.prereqTitle||`Ce que tu dois maîtriser avant d'entrer au TP ${ch.tp}`}</h3>
    <p class="small muted">${ch.prereqNote||'Chaque point se coche quand la capsule correspondante est validée. Le geste lui-même se vérifie à l’atelier, avec ton prof.'}</p>
    <div class="fv">${pre.map(x=>{ const c=x.cap&&capById(x.cap), ok=c?capDone(c):atelOk(x); return `<div class="it ${ok?'ok':''}"><span class="lamp"></span><span>${x.t}</span><span class="src">${c?`${c.sec} · ${c.t}${ok?'':`<br><button class="revoir btn sm ghost" style="padding:2px 0" data-goto="${c.id}">y aller →</button>`}`:x.atel?(ok?'à l’atelier · ✓ validé par ton prof':'à l’atelier : ton prof le valide quand il t’a vu faire'):'à l’atelier'}</span></div>`; }).join('')}</div>
    <div class="small muted" style="margin-top:6px">${nOk}/${pre.filter(x=>x.cap).length} points de théorie validés${pre.some(x=>x.atel)?` · ${pre.filter(x=>x.atel&&atelOk(x)).length}/${pre.filter(x=>x.atel).length} à l’atelier`:''}</div>
    ${(ch.controle||[]).length?`<h3 style="margin-top:20px">Questions de contrôle</h3>
    <p class="small muted">Les questions de la synthèse du cours. Réponds-y de tête ou dans ton cahier : si une réponse ne vient pas, relis la capsule indiquée.</p>`:''}
    <ol class="ctrlq">${(ch.controle||[]).map(([q,cap])=>`<li>${q}${cap?` <button class="revoir" data-goto="${cap}">${capById(cap).sec}</button>`:''}</li>`).join('')}</ol>
  </div>
  <div class="cap-foot"><button class="btn" data-cap="${ch.caps[ch.caps.length-1].id}">← ${ch.caps[ch.caps.length-1].t}</button><span></span><button class="btn primary" data-back="course">Retour au cours</button></div>`;
}
