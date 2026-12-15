/* =========================================================
   COURS DE MÉCANIQUE — 3e TT (3TTEM, technique de transition, électromécanique)
   Contenu original : « Cours de mécanique — 3e TT » de Logan De Gossely (Institut Saint-Roch, 2026),
   programme FESeC D/2005/7362/3/42. Chapitres 2.1 à 2.10 ; ici : le plan, le formulaire, la méthode
   des quatre cases et les animations communes. Un fichier par chapitre : js/meca3tt-N.js.
   Clé interne d'un chapitre : « 30.N » ; il s'affiche « 2.N ».
   Identifiants : capsules « T4a », questions « T4aq1 », exercices « T4x1 » (T = 3e TT).
   Une capsule = une étape du chapitre, toujours dans le même ordre : situation de départ, je découvre,
   je retiens, je m'exerce, je vérifie. Les manipulations, mesures et relevés sont au cours de Laboratoire.
   Les réponses sont calculées dans le code (π = 3,14 comme au cours), jamais recopiées.
   ========================================================= */
const TT_COURSE='3tt-meca';
const PI3 = 3.14;                       // la valeur du cours
const TT_PLAN = [
  ['Le vocabulaire, les grandeurs et les unités','grandeurs, unités, multiples, conversions'],
  ['Les mouvements','repère, trajectoire, translation, rotation, hélicoïdal'],
  ['Le mouvement rectiligne uniforme','v = d ÷ t, diagrammes'],
  ['Le mouvement circulaire uniforme','π × D, vitesse du bord, vitesse de coupe, transmissions'],
  ['L’accélération','a = Δv ÷ Δt'],
  ['Les forces','caractéristiques, poids et masse'],
  ['Les systèmes de forces','résultante, décomposition'],
  ['Le moment et le couple','M = F × d'],
  ['L’équilibre statique','somme des forces, somme des moments'],
  ['Synthèse et préparation des évaluations',''],
];
COURSE_PLANS[TT_COURSE] = { court:'Mécanique 3TT', titre:'Cours de Mécanique — 3e TT', kicker:'3TTEM · technique de transition · électromécanique · 2 p./sem.',
  sous:'Décrire et calculer les mouvements et les forces · contenu original : le cours de mécanique 3e TT de l’Institut Saint-Roch',
  noteT:'Pour chaque calcul : la méthode des quatre cases.',
  note:'Je convertis, j’écris la relation, je calcule, je réponds. Le résultat est vérifié tout de suite, et chaque élève a ses propres valeurs.',
  parts:[{ t:'L’année de 3e', sub:'décrire et mesurer : cinématique et statique', chaps: TT_PLAN.map(([t,i],k)=>['30.'+(k+1), '2.'+(k+1), t, i]) }] };

/* déclare un chapitre : chaque capsule monte aussi ses tableaux de calcul */
function defTT(n, ch){
  (ch.prereq||[]).forEach((x,i)=>{ if(!x.cap && !x.atel) x.atel='T'+n+'at'+i; });
  ch.caps.forEach(c=>{ const m=c.mount; c.mount=root=>{ if(m) m(root); mountAllDIFS(root); }; });
  defChapter(Object.assign({ num:'30.'+n, lbl:'2.'+n, course:TT_COURSE, titre:TT_PLAN[n-1][0], tp:'', noEval:true,
    synT:'Je fais le point', synSub:'ce que tu sais faire maintenant',
    prereqTitle:'Je fais le point',
    prereqNote:'Chaque point se coche tout seul quand la capsule correspondante est validée.' }, ch));
}
/* la méthode des quatre cases du cours (mêmes clés que le tableau en quatre colonnes) */
const TT_COLS = [['d','1. Je convertis','ex. D = 200 mm = 0,2 m'],['f','2. J’écris la relation','ex. v = π × D × n'],['i','3. Je calcule','ex. 3,14 × 0,2 × 600 = 376,8'],['s','4. Je réponds','le résultat, avec son unité']];
const TX = (n, key, num, enonce, res, more) => DX(key, Object.assign({ course:TT_COURSE, chap:'30.'+n, n:num, enonce, res, cols:TT_COLS }, more||{}));
/* les cinq temps d'une capsule */
const ttStep = (k, t) => `<div class="tt-step"><span class="tt-k">${k}</span><b>${t}</b></div>`;
const TT_STEPS = { sit:['1','Situation de départ'], dec:['2','Je découvre'], ret:['3','Je retiens'], ex:['4','Je m’exerce'], ver:['5','Je vérifie'] };
const ttS = k => ttStep(...TT_STEPS[k]);
const ttSit = (titre, txt) => `${ttS('sit')}<div class="note"><b>${titre}</b>${txt}</div>`;
const ttRet = (t, f, u) => `<div class="note ok"><b>Je retiens</b>${t}${f?`<div class="tt-f">${f}</div>`:''}${u?`<div class="small muted">${u}</div>`:''}</div>`;
const ttAtt = t => `<div class="note warn"><b>Attention</b>${t}</div>`;
const ttGoal = t => `<p class="small muted" style="margin:0 0 10px"><b>À la fin de cette étape :</b> <i>${t}</i></p>`;
/* un exemple guidé, présenté dans les quatre cases */
const ttGuide = (titre, c1, c2, c3, c4) => `<div class="figure"><div class="tiny muted" style="margin-bottom:6px"><b>Exemple guidé</b> — ${titre}</div>
  ${tbl(['La case','Ce que j’écris'],[['<b>1. Je convertis</b>',c1],['<b>2. J’écris la relation</b>',c2],['<b>3. Je calcule</b>',c3],['<b>4. Je réponds</b>',`<b>${c4}</b>`]])}</div>`;
/* nombres : virgule décimale, espace des milliers */
const n3 = (x, d=2) => fr(x, d);

/* ---------- le formulaire du cours (bouton 📐) ---------- */
FORMULAIRES[TT_COURSE] = {
  titre:'Formulaire — Mécanique 3e TT',
  intro:'Les relations du cours, dans l’ordre des chapitres. Cherche celle qu’il te faut, puis <b>recopie-la toi-même</b> dans la case « J’écris la relation ». Dans tout le cours : π = 3,14.',
  lois:[
    ['Vitesse de rotation','n = tours ÷ minutes',['tours = n × minutes'],'n : tr/min — 1 tr/min = 1 ÷ 60 tour par seconde','2.4'],
    ['Circonférence','C = π × D',['D = C ÷ π','D = 2 × r'],'C et D dans la même unité','2.4'],
    ['Vitesse du bord','v = π × D × n',['v (m/s) = v (m/min) ÷ 60'],'D : m — n : tr/min — v : m/min','2.4'],
    ['Vitesse de coupe','Vc = π × D × n',['n = Vc ÷ (π × D)'],'D : m — n : tr/min — Vc : m/min · on règle le cran juste en dessous','2.4'],
    ['Angles','1 tour = 360° = 6,28 rad',['90° = 1,57 rad'],'','2.4'],
    ['Vitesse angulaire','ω = n ÷ 60 × 6,28',['v = ω × r'],'n : tr/min — ω : rad/s — r : m — v : m/s','2.4'],
    ['Transmission par poulies','n1 × D1 = n2 × D2',['n2 = n1 × D1 ÷ D2'],'1 : menante (le moteur) — 2 : menée','2.4'],
    ['Engrenages et chaînes','n1 × Z1 = n2 × Z2',['n2 = n1 × Z1 ÷ Z2'],'Z : nombre de dents','2.4'],
    ['Rapport de transmission','i = n2 ÷ n1',[],'i < 1 : réducteur · i > 1 : multiplicateur · i = 1 : rien ne change','2.4'],
    ['Accélération','a = (v − v0) ÷ t',['v = v0 + a × t','t = (v − v0) ÷ a','au départ de l’arrêt : a = v ÷ t'],'a : m/s² — v (finale) et v0 (initiale) : m/s — t : s · a négative = la vitesse diminue','2.5'],
    ['Distance pendant la variation','d = (v0 + v) ÷ 2 × t',[],'d : m · seulement si l’accélération reste constante pendant toute la phase','2.5'],
    ['Accélération de la pesanteur','g = 9,81 m/s²',[],'on ne l’arrondit jamais à 10','2.5'],
    ['Diagramme vitesse-temps','pente = a ; aire = d',[],'la pente donne l’accélération, l’aire sous la courbe la distance parcourue','2.5'],
  ]};

/* =========================================================
   ANIMATIONS — SVG, couleurs du thème (clair et sombre), aucun fond coloré
   ========================================================= */
let ttCss=false;
function ttStyle(){ if(ttCss) return; ttCss=true; const s=document.createElement('style'); s.textContent=`
.tt-step{display:flex;align-items:center;gap:8px;margin:18px 0 8px}.tt-step .tt-k{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;border:2px solid var(--meca);color:var(--meca);font-weight:800;font-size:13px}
.tt-f{font-size:1.15em;font-weight:800;margin:6px 0 2px}
.ttw{min-width:0;max-width:100%}.ttw .ctrl{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px 10px;align-items:center;font-size:13px;margin-top:8px}.ttw .ctrl select{min-width:0;width:100%}.ttw .seg{flex-wrap:wrap}
.ttw input[type=range]{width:100%}.ttw .out{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.ttw .out span{border:1px solid var(--line);border-radius:8px;padding:4px 9px;font-size:13px}.ttw .out b{font-variant-numeric:tabular-nums}
.ttw svg{width:100%;max-width:520px;display:block;margin:0 auto;touch-action:manipulation}
.ttw .verdict{margin-top:8px;font-size:13.5px;font-weight:700}`; document.head.appendChild(s); }
/* boucle d'animation qui s'arrête quand le bloc quitte la page */
function ttLoop(el, f){ let t0=performance.now(); const tick=t=>{ if(!document.body.contains(el)) return; f(Math.min(0.05,(t-t0)/1000)); t0=t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
const ttSlider = (id, lbl, min, max, step, val) => `<label for="${id}">${lbl}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-o="${id}"></output>`;
const C_INK='var(--ink)', C_MU='var(--muted)', C_LN='var(--line)', C_AC='var(--meca)', C_RED='var(--bad)', C_BLUE='#2f6fd6';
const arrowSVG = (x1,y1,x2,y2,c,w=2.5) => { const a=Math.atan2(y2-y1,x2-x1), h=9; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-0.4)} ${y2-h*Math.sin(a-0.4)} L${x2-h*Math.cos(a+0.4)} ${y2-h*Math.sin(a+0.4)} z" fill="${c}"/>`; };
const discSVG = (cx,cy,R,ang,spokes=4) => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C_INK}" stroke-width="2"/>${[...Array(spokes)].map((_,k)=>{ const a=ang+k*2*Math.PI/spokes; return `<line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(a)}" y2="${cy+R*Math.sin(a)}" stroke="${C_MU}" stroke-width="1.5"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="4" fill="${C_INK}"/>`;


/* petit graphique SVG tracé en direct : axes gradués, courbes, zone, point courant (couleurs du thème) */
const ttNice = v => { const p=Math.pow(10,Math.floor(Math.log10(v))), m=v/p; return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=4?4:m<=5?5:10)*p; };
function ttGraph(o){
  if(o.nice) o.y1=ttNice(o.y1);
  const W=520, H=o.h||200, L=52, R=14, T=16, B=38, X=x=>L+(x-(o.x0||0))/((o.x1)-(o.x0||0))*(W-L-R), Y=y=>H-B-(y-(o.y0||0))/((o.y1)-(o.y0||0))*(H-T-B);
  const tick=(a,b,n)=>[...Array(n+1)].map((_,k)=>a+(b-a)*k/n);
  const g=[], fmt=v=>n3(v, Math.abs(v)<10&&v%1?1:0);
  tick(o.x0||0,o.x1,o.nx||5).forEach(v=>g.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H-B}" stroke="${C_LN}"/><text x="${X(v)}" y="${H-B+14}" text-anchor="middle" font-size="10" fill="${C_MU}">${fmt(v)}</text>`));
  tick(o.y0||0,o.y1,o.ny||4).forEach(v=>g.push(`<line x1="${L}" y1="${Y(v)}" x2="${W-R}" y2="${Y(v)}" stroke="${C_LN}"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="10" fill="${C_MU}">${fmt(v)}</text>`));
  if(o.area) g.push(`<polygon points="${o.area.map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="${o.areaC||C_AC}" opacity="0.16"/>`);
  (o.texts||[]).forEach(([x,y,t,c])=>g.push(`<text x="${X(x)}" y="${Y(y)}" text-anchor="middle" font-size="11" font-weight="700" fill="${c||C_INK}">${t}</text>`));
  if(o.band) g.push(`<rect x="${L}" y="${Y(Math.min(o.band[1],o.y1))}" width="${W-L-R}" height="${Math.max(0,Y(Math.max(o.band[0],o.y0||0))-Y(Math.min(o.band[1],o.y1)))}" fill="var(--ok)" opacity="0.18"/><text x="${W-R-4}" y="${Y(Math.min(o.band[1],o.y1))+12}" text-anchor="end" font-size="10" fill="var(--ok)">${o.bandLbl||''}</text>`);
  (o.series||[]).forEach(sr=>{ const pts=sr.pts.filter(([x,y])=>x>=(o.x0||0)&&x<=o.x1&&y>=(o.y0||0)-1e-9&&y<=o.y1*1.0001).map(([x,y])=>`${X(x).toFixed(1)},${Y(y).toFixed(1)}`); if(pts.length>1) g.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${sr.c||C_AC}" stroke-width="${sr.w||2.5}" ${sr.dash?'stroke-dasharray="5 4"':''}/>`); });
  (o.dots||[]).forEach(([x,y,c,lbl])=>{ if(x<(o.x0||0)||x>o.x1||y>o.y1) return; const right=X(x)>W-150; g.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${c||C_RED}"/>${lbl?`<text x="${right?X(x)-8:X(x)+8}" y="${Y(y)-8}" text-anchor="${right?'end':'start'}" font-size="11" font-weight="700" fill="${c||C_RED}">${lbl}</text>`:''}`); });
  g.push(`<line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" stroke="${C_INK}"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" stroke="${C_INK}"/>
    <text x="${W-R}" y="${H-6}" text-anchor="end" font-size="11" fill="${C_INK}">${o.xl}</text><text x="${L+4}" y="${T-4}" font-size="11" fill="${C_INK}">${o.yl}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphique : ${o.yl} en fonction de ${o.xl}" style="margin-top:8px">${g.join('')}</svg>`;
}

/* 1 · Compter les tours : un disque tourne, un chrono accéléré compte les tours pendant une minute */
function ttTours(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<svg viewBox="0 0 520 220" role="img" aria-label="Disque qui tourne et chronomètre"></svg>
    <div class="ctrl">${ttSlider('tn','Vitesse du moteur',60,3000,60,1440)}</div>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm primary" data-go type="button">▶ Compter pendant 1 minute</button><span class="small muted">le chrono va dix fois plus vite que le vrai</span></div>
    <div class="out"></div><div data-g></div>`;
  const s=el.querySelector('#tn'), o=el.querySelector('[data-o="tn"]'), out=el.querySelector('.out'), svg=el.querySelector('svg'), gr=el.querySelector('[data-g]');
  let ang=0, run=false, t=0, tours=0, last=-1;
  const upd=()=>{ o.textContent=s.value+' tr/min'; };
  s.oninput=()=>{ upd(); run=false; t=0; tours=0; };
  el.querySelector('[data-go]').onclick=()=>{ run=true; t=0; tours=0; };
  upd();
  ttLoop(el, dt=>{
    const n=+s.value, vis=n/60*0.12;                         // rotation affichée ralentie, proportionnelle à n
    ang+=dt*2*Math.PI*vis*(run?10:1);
    if(run){ t+=dt*10; tours=Math.min(n, n*t/60); if(t>=60){ t=60; run=false; } }
    const sec=Math.floor(t), mk=ang;
    svg.innerHTML=`${discSVG(140,110,85,ang,6)}<circle cx="${140+85*Math.cos(mk)}" cy="${110+85*Math.sin(mk)}" r="7" fill="${C_RED}"/>
      <circle cx="380" cy="110" r="70" fill="none" stroke="${C_INK}" stroke-width="2"/>${[...Array(12)].map((_,k)=>{const a=k*Math.PI/6; return `<line x1="${380+62*Math.sin(a)}" y1="${110-62*Math.cos(a)}" x2="${380+70*Math.sin(a)}" y2="${110-70*Math.cos(a)}" stroke="${C_MU}"/>`;}).join('')}
      ${arrowSVG(380,110,380+58*Math.sin(t/60*2*Math.PI),110-58*Math.cos(t/60*2*Math.PI),C_AC,2.5)}
      <text x="380" y="205" text-anchor="middle" font-size="13" fill="${C_INK}">${sec} s</text>`;
    if(Math.floor(t*4)!==last){ last=Math.floor(t*4); gr.innerHTML=ttGraph({x1:60,nx:6,y1:3000,ny:6,xl:'temps (s)',yl:'tours comptés',series:[{pts:[[0,0],[t,n*t/60]]}],dots:t>0?[[t,n*t/60,C_RED,t>=60?`${n3(n,0)} tours en 1 min`:'']]:[]}); }
    out.innerHTML=`<span>Tours comptés : <b>${n3(Math.floor(tours),0)}</b></span><span>Durée : <b>${sec} s</b></span>${t>=60?`<span>Vitesse de rotation : <b>${n3(n,0)} tr/min</b></span><span>Par seconde : <b>${n3(n/60,1)} tours</b></span>`:''}`;
  });
}

/* 2 · La circonférence : une roue fait un tour en roulant et laisse sa trace au sol */
function ttRoue(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<svg viewBox="0 0 520 195" role="img" aria-label="Roue qui roule d’un tour" style="overflow:hidden"></svg>
    <div class="ctrl">${ttSlider('rd','Diamètre D',40,150,5,100)}</div>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm primary" data-go type="button">▶ Faire un tour</button></div><div class="out"></div><div data-g></div>`;
  const s=el.querySelector('#rd'), o=el.querySelector('[data-o="rd"]'), out=el.querySelector('.out'), svg=el.querySelector('svg'), gr=el.querySelector('[data-g]');
  let p=0, run=false; const faits=[];
  const graph=()=>{ gr.innerHTML=ttGraph({x1:160,nx:8,y1:500,ny:5,xl:'diamètre D (mm)',yl:'trace d’un tour (mm)',series:faits.length>1?[{pts:[[0,0],[155,155*Math.PI]],dash:true,c:C_MU}]:[],dots:faits.map(d=>[d,Math.PI*d,C_RED])})+`<div class="tiny muted">${faits.length<2?'Fais rouler deux ou trois roues de diamètres différents : les points s’alignent.':'Les points sont alignés sur une droite qui passe par 0 : la trace vaut toujours 3,14 fois le diamètre.'}</div>`; };                                       // p : fraction du tour
  const draw=()=>{ const D=+s.value, K=0.74, R=D*0.5*K, x0=22+R, y=175, x=x0+p*Math.PI*D*K, ang=p*2*Math.PI;
    svg.innerHTML=`<line x1="10" y1="${y}" x2="510" y2="${y}" stroke="${C_INK}" stroke-width="2"/>
      <line x1="${x0}" y1="${y+2}" x2="${x}" y2="${y+2}" stroke="${C_RED}" stroke-width="5"/>
      ${discSVG(x,y-R,R,ang-Math.PI/2,4)}<circle cx="${x+R*Math.cos(ang+Math.PI/2)}" cy="${y-R+R*Math.sin(ang+Math.PI/2)}" r="6" fill="${C_RED}"/>
      <line x1="${x-R}" y1="${y-R}" x2="${x+R}" y2="${y-R}" stroke="${C_AC}" stroke-dasharray="4 3"/><text x="${x}" y="${y-R-6}" text-anchor="middle" font-size="12" fill="${C_AC}">D</text>`;
    const C=Math.PI*D;
    out.innerHTML=`<span>D = <b>${D} mm</b></span>${p>=1?`<span>Trace au sol (un tour) : <b>${n3(C,0)} mm</b></span><span>Trace ÷ D = <b>${n3(C/D,2)}</b></span>`:'<span class="muted">Fais faire un tour à la roue, puis compare la trace au diamètre.</span>'}`; };
  s.oninput=()=>{ o.textContent=s.value+' mm'; p=0; run=false; draw(); };
  el.querySelector('[data-go]').onclick=()=>{ p=0; run=true; };
  o.textContent=s.value+' mm'; draw();
  graph();
  ttLoop(el, dt=>{ if(!run) return; p=Math.min(1,p+dt/2.2); if(p>=1){ run=false; const D=+s.value; if(!faits.includes(D)) faits.push(D); graph(); } draw(); });
}

/* 3 et 7 · Le disque : D, n et position du point ; vitesse du bord et d'un point intérieur, quatre unités */
function ttDisque(el, opts={}){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<svg viewBox="0 0 520 260" role="img" aria-label="Disque, vitesse du bord et d’un point intérieur"></svg>
    <div class="ctrl">${ttSlider('dd','Diamètre D',50,400,10,200)}${ttSlider('dn','Vitesse n',100,3000,50,1000)}${opts.pos!==false?ttSlider('dp','Point bleu',0,100,10,50):''}</div><div class="out"></div><div data-g></div>`;
  const q=id=>el.querySelector('#'+id), out=el.querySelector('.out'), svg=el.querySelector('svg'), gr=el.querySelector('[data-g]');
  let ang=0;
  const vals=()=>{ const D=+q('dd').value/1000, n=+q('dn').value, f=q('dp')?+q('dp').value/100:0.5; return {D,n,f,v:PI3*D*n}; };
  const upd=()=>{ const {D,n,f,v}=vals(); el.querySelector('[data-o="dd"]').textContent=q('dd').value+' mm'; el.querySelector('[data-o="dn"]').textContent=n+' tr/min'; if(q('dp')) el.querySelector('[data-o="dp"]').textContent=q('dp').value+' % du rayon';
    out.innerHTML = opts.units
      ? `<span>n = <b>${n3(n,0)} tr/min</b></span><span>ω = <b>${n3(n/60*6.28,1)} rad/s</b></span><span>Vc = <b>${n3(v,1)} m/min</b></span><span>v = <b>${n3(v/60,2)} m/s</b></span>`
      : `<span>Un tour du bord : <b>${n3(PI3*D,3)} m</b></span><span>Bord : <b>${n3(v,1)} m/min</b> = <b>${n3(v/60,2)} m/s</b></span>${q('dp')?`<span style="color:${C_BLUE}">Point bleu : <b>${n3(v*f/60,2)} m/s</b></span>`:''}`;
    if(!opts.units){ const r=D/2*1000; gr.innerHTML=ttGraph({x1:200,nx:4,y1:65,ny:5,xl:'distance à l’axe (mm)',yl:'vitesse (m/s)',series:[{pts:[[0,0],[r,v/60]]}],dots:[[r,v/60,C_RED,'bord'],...(q('dp')?[[r*f,v*f/60,C_BLUE,'']]:[])]})+'<div class="tiny muted">Une droite qui part de l’axe : deux fois plus loin, deux fois plus vite.</div>'; } };
  ['dd','dn','dp'].forEach(id=>{ if(q(id)) q(id).oninput=upd; }); upd();
  ttLoop(el, dt=>{ const {D,n,f,v}=vals(); ang+=dt*2*Math.PI*n/60*0.08;
    const R=30+(D*1000-50)/350*85, cx=180, cy=130, bx=cx+R*Math.cos(ang), by=cy+R*Math.sin(ang), px=cx+R*f*Math.cos(ang), py=cy+R*f*Math.sin(ang), tx=-Math.sin(ang), ty=Math.cos(ang), L=Math.min(150, v/60*7);
    svg.innerHTML=`${discSVG(cx,cy,R,ang,4)}${q('dp')?`<circle cx="${cx}" cy="${cy}" r="${R*f}" fill="none" stroke="${C_LN}" stroke-dasharray="4 3"/>`:''}
      ${L>4?arrowSVG(bx,by,bx+tx*L,by+ty*L,C_RED):''}<circle cx="${bx}" cy="${by}" r="6" fill="${C_RED}"/>
      ${q('dp')?`${L*f>4?arrowSVG(px,py,px+tx*L*f,py+ty*L*f,C_BLUE):''}<circle cx="${px}" cy="${py}" r="6" fill="${C_BLUE}"/>`:''}
      <text x="360" y="60" font-size="13" fill="${C_RED}">● le bord</text>${q('dp')?`<text x="360" y="82" font-size="13" fill="${C_BLUE}">● le point bleu</text>`:''}
      <text x="360" y="108" font-size="12" fill="${C_MU}">la flèche : sa vitesse</text>`; });
}

/* 4 · La perceuse : matière, foret, calcul de n, choix du cran ; l'outil bleuit si c'est trop vite */
const TT_VC = [['Acier doux',25,30],['Acier mi-dur',20,25],['Acier inoxydable',10,15],['Fonte',18,25],['Laiton, bronze',40,60],['Aluminium',60,100],['Matières plastiques',50,100]];
const TT_CRANS = [250,500,750,1000,1500,2000];
function ttPerceuse(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<div class="ctrl"><label for="pm">Matière</label><select id="pm">${TT_VC.map(([m,a,b],i)=>`<option value="${i}">${m} · ${a}–${b}</option>`).join('')}</select><span></span>${ttSlider('pd','Foret D',2,25,1,10)}</div>
    <svg viewBox="0 0 520 170" role="img" aria-label="Perceuse et foret"></svg>
    <div class="small" style="margin-top:6px">Choisis le cran de la perceuse :</div><div class="seg" data-cr>${TT_CRANS.map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('')}</div>
    <div class="out"></div><div class="verdict"></div><div data-g></div>`;
  const q=id=>el.querySelector('#'+id), out=el.querySelector('.out'), ver=el.querySelector('.verdict'), svg=el.querySelector('svg'), gr=el.querySelector('[data-g]');
  let cran=null, ang=0;
  const state=()=>{ const [m,a,b]=TT_VC[+q('pm').value], D=+q('pd').value/1000, vm=(a+b)/2, n=vm/(PI3*D); return {m,a,b,D,n}; };
  const upd=()=>{ const {m,a,b,D,n}=state(); el.querySelector('[data-o="pd"]').textContent=q('pd').value+' mm';
    const sug=[...TT_CRANS].reverse().find(c=>c<=n)||TT_CRANS[0];
    const ymax=Math.max(40, Math.ceil(PI3*D*2000*1.05/20)*20);
    gr.innerHTML=ttGraph({x1:2000,nx:4,y1:ymax,ny:4,xl:'cran de la perceuse (tr/min)',yl:'Vc (m/min)',band:[a,b],bandLbl:`zone correcte : ${m.toLowerCase()}`,series:[{pts:[[0,0],[2000,PI3*D*2000]]}],dots:TT_CRANS.map(c=>[c,PI3*D*c,c===cran?C_RED:C_MU,c===cran?`${c}`:''])})+'<div class="tiny muted">Chaque point est un cran : le bon est celui qui tombe dans la zone verte, ou juste en dessous.</div>';
    out.innerHTML=`<span>Vc conseillée : <b>${a} à ${b} m/min</b></span><span>Avec ${n3((a+b)/2,1)} m/min : n = <b>${n3(n,0)} tr/min</b></span>`;
    el.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on', +x.dataset.c===cran));
    if(cran==null){ ver.innerHTML='<span class="muted">Choisis un cran.</span>'; return; }
    const vc=PI3*D*cran;
    ver.innerHTML = vc>b ? `<span style="color:var(--bad)">Vc = ${n3(vc,1)} m/min : trop vite pour ${m.toLowerCase()}. Le foret chauffe et bleuit.</span>`
      : vc<a ? (cran===sug?`<span style="color:var(--ok)">Vc = ${n3(vc,1)} m/min : un peu lent, mais c’est le cran juste en dessous du calcul. C’est le bon choix.</span>`:`<span style="color:var(--amber)">Vc = ${n3(vc,1)} m/min : trop lent. L’outil frotte et on perd du temps. Le cran juste en dessous de ${n3(n,0)}, c’est ${sug}.</span>`)
      : `<span style="color:var(--ok)">Vc = ${n3(vc,1)} m/min : dans la plage. C’est juste.</span>`; };
  el.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{ cran=+x.dataset.c; upd(); });
  q('pm').onchange=()=>{ cran=null; upd(); }; q('pd').oninput=()=>{ cran=null; upd(); }; upd();
  ttLoop(el, dt=>{ const {b,D}=state(); const n=cran||0, hot=cran && PI3*D*cran>b; ang+=dt*n/60*2*Math.PI*0.05;
    const w=6+D*1000*1.6, x=260, col=hot?'#2f5fd6':C_INK;
    svg.innerHTML=`<rect x="${x-50}" y="8" width="100" height="40" rx="6" fill="none" stroke="${C_INK}" stroke-width="2"/><text x="${x}" y="33" text-anchor="middle" font-size="12" fill="${C_MU}">broche · ${cran||'—'} tr/min</text>
      <rect x="${x-w/2}" y="48" width="${w}" height="80" fill="none" stroke="${col}" stroke-width="${hot?3:2}"/>${[0,1,2,3].map(k=>{ const y=52+((k*20+ang*30)%80); return `<line x1="${x-w/2}" y1="${y}" x2="${x+w/2}" y2="${Math.min(128,y+12)}" stroke="${col}" stroke-width="1.5"/>`; }).join('')}
      <path d="M${x-w/2} 128 L${x} ${128+w*0.5} L${x+w/2} 128" fill="none" stroke="${col}" stroke-width="2"/>
      <line x1="120" y1="${150}" x2="400" y2="150" stroke="${C_INK}" stroke-width="3"/><text x="410" y="154" font-size="12" fill="${C_MU}">pièce</text>
      <text x="${x+w/2+8}" y="90" font-size="12" fill="${C_AC}">D = ${q('pd').value} mm</text>`; });
}

/* 4 · L'abaque : n en fonction de D, une courbe par vitesse de coupe ; lecture en trois gestes */
function ttAbaque(el, opts={}){
  ttStyle(); el.classList.add('ttw');
  const VCS=[10,15,20,25,30,40,50,60,80,100], X0=50, X1=500, Y0=250, Y1=20, DM=30, NM=3000;
  const X=d=>X0+(d/DM)*(X1-X0), Y=n=>Y0-(Math.min(n,NM)/NM)*(Y0-Y1);
  el.innerHTML=`<svg viewBox="0 0 520 285" role="img" aria-label="Abaque des vitesses de rotation"></svg>
    <div class="ctrl">${ttSlider('ad','Diamètre D',2,30,1,opts.d||16)}<label for="av">Vitesse de coupe</label><select id="av">${VCS.map(v=>`<option ${v===(opts.vc||25)?'selected':''}>${v}</option>`).join('')}</select><span>m/min</span></div><div class="out"></div>`;
  const q=id=>el.querySelector('#'+id), svg=el.querySelector('svg'), out=el.querySelector('.out');
  const draw=()=>{ const d=+q('ad').value, vc=+q('av').value, n=vc/(PI3*d/1000);
    el.querySelector('[data-o="ad"]').textContent=d+' mm';
    const grid=[...Array(7)].map((_,k)=>`<line x1="${X0}" y1="${Y(k*500)}" x2="${X1}" y2="${Y(k*500)}" stroke="${C_LN}"/><text x="${X0-6}" y="${Y(k*500)+4}" text-anchor="end" font-size="10" fill="${C_MU}">${k*500}</text>`).join('')
      + [0,5,10,15,20,25,30].map(v=>`<line x1="${X(v)}" y1="${Y0}" x2="${X(v)}" y2="${Y1}" stroke="${C_LN}"/><text x="${X(v)}" y="${Y0+14}" text-anchor="middle" font-size="10" fill="${C_MU}">${v}</text>`).join('');
    const curves=VCS.map(v=>{ const pts=[]; for(let x=1;x<=DM;x+=0.25){ const nn=v/(PI3*x/1000); if(nn<=NM) pts.push(`${X(x).toFixed(1)},${Y(nn).toFixed(1)}`); } const last=pts[pts.length-1].split(',');
      return `<polyline points="${pts.join(' ')}" fill="none" stroke="${v===vc?C_AC:C_MU}" stroke-width="${v===vc?3:1.2}"/><text x="${+last[0]+3}" y="${+last[1]-3}" font-size="9.5" fill="${v===vc?C_AC:C_MU}">${v}</text>`; }).join('');
    const read = n<=NM ? `${arrowSVG(X(d),Y0,X(d),Y(n)+3,C_RED,2)}${arrowSVG(X(d),Y(n),X0+3,Y(n),C_RED,2)}<circle cx="${X(d)}" cy="${Y(n)}" r="4" fill="${C_RED}"/>` : '';
    svg.innerHTML=`${grid}${curves}${read}<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="${C_INK}"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" stroke="${C_INK}"/>
      <text x="${X1}" y="${Y0+28}" text-anchor="end" font-size="11" fill="${C_INK}">diamètre D (mm)</text><text x="${X0+4}" y="${Y1-6}" font-size="11" fill="${C_INK}">n (tr/min)</text>`;
    out.innerHTML = n<=NM ? `<span>1. J’entre par D = <b>${d} mm</b></span><span>2. Je monte jusqu’à la courbe <b>${vc} m/min</b></span><span>3. Je lis à gauche : <b>≈ ${n3(Math.round(n/50)*50,0)} tr/min</b></span><span class="muted">(le calcul donne ${n3(n,0)})</span>`
      : `<span>Hors de l’abaque : il faudrait ${n3(n,0)} tr/min, plus que 3 000.</span>`; };
  q('ad').oninput=draw; q('av').onchange=draw; draw();
}

/* 5 · Le radian : un angle, en tours, en degrés et en radians ; l'arc égal au rayon */
function ttRadian(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<svg viewBox="0 0 520 230" role="img" aria-label="Angle en tours, degrés et radians"></svg>
    <div class="ctrl">${ttSlider('ra','Angle',0,720,15,57)}</div><div class="out"></div>`;
  const s=el.querySelector('#ra'), svg=el.querySelector('svg'), out=el.querySelector('.out');
  const draw=()=>{ const deg=+s.value, rad=deg/360*6.28, R=85, cx=150, cy=115;
    el.querySelector('[data-o="ra"]').textContent=deg+'°';
    const a=Math.min(deg,359.9)*Math.PI/180, large=Math.min(deg,359.9)>180?1:0;
    const ticks=[...Array(7)].map((_,k)=>{ const t=k*1; if(t>2*Math.PI) return ''; return `<line x1="${cx+R*Math.cos(-t)}" y1="${cy+R*Math.sin(-t)}" x2="${cx+(R+10)*Math.cos(-t)}" y2="${cy+(R+10)*Math.sin(-t)}" stroke="${C_AC}" stroke-width="2"/><text x="${cx+(R+22)*Math.cos(-t)}" y="${cy+(R+22)*Math.sin(-t)+4}" text-anchor="middle" font-size="10" fill="${C_AC}">${k} rad</text>`; }).join('');
    svg.innerHTML=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C_INK}" stroke-width="2"/>${ticks}
      <path d="M${cx+R} ${cy} A${R} ${R} 0 ${large} 0 ${cx+R*Math.cos(-a)} ${cy+R*Math.sin(-a)}" fill="none" stroke="${C_RED}" stroke-width="5"/>
      <line x1="${cx}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="${C_INK}" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${cx+R*Math.cos(-a)}" y2="${cy+R*Math.sin(-a)}" stroke="${C_INK}" stroke-width="2"/>
      <text x="${cx+R/2}" y="${cy+16}" text-anchor="middle" font-size="11" fill="${C_MU}">rayon r</text>
      <text x="300" y="70" font-size="14" fill="${C_INK}">${n3(deg/360,3)} tour</text><text x="300" y="100" font-size="14" fill="${C_INK}">${deg}°</text><text x="300" y="130" font-size="14" font-weight="700" fill="${C_RED}">${n3(rad,2)} rad</text>
      <text x="300" y="165" font-size="11" fill="${C_MU}">longueur de l’arc rouge = ${n3(rad,2)} × r</text>`;
    out.innerHTML=`<span>1 rad : l’arc est aussi long que le rayon</span><span>1 tour = 360° = <b>6,28 rad</b></span>`; };
  s.oninput=draw; draw();
}

/* 6 · Les transmissions : poulies et courroie, ou engrenages ; n2, i, réducteur ou multiplicateur */
function ttTransmission(el){
  ttStyle(); el.classList.add('ttw');
  const st={mode:'p'};
  el.innerHTML=`<div class="seg" data-md><button type="button" data-m="p" class="on">Poulies et courroie</button><button type="button" data-m="g">Engrenages</button></div>
    <svg viewBox="0 0 520 236" role="img" aria-label="Transmission" style="overflow:hidden"></svg><div class="ctrl"></div><div class="out"></div><div data-g></div>`;
  const svg=el.querySelector('svg'), ctrl=el.querySelector('.ctrl'), out=el.querySelector('.out'), gr=el.querySelector('[data-g]');
  let a1=0, a2=0;
  const build=()=>{ ctrl.innerHTML = st.mode==='p' ? ttSlider('t1','D1 menante',40,300,10,100)+ttSlider('t2','D2 menée',40,300,10,300)+ttSlider('tn1','n1 moteur',300,3000,10,1440)
      : ttSlider('t1','Z1 menant',8,60,1,12)+ttSlider('t2','Z2 mené',8,60,1,24)+ttSlider('tn1','n1 moteur',100,3000,10,900);
    ctrl.querySelectorAll('input').forEach(i=>i.oninput=upd); el.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===st.mode)); upd(); };
  const vals=()=>{ const g=id=>+el.querySelector('#'+id).value; const A=g('t1'), B=g('t2'), n1=g('tn1'); return {A,B,n1,n2:n1*A/B}; };
  const upd=()=>{ const {A,B,n1,n2}=vals(), u=st.mode==='p'?' mm':' dents', i=n2/n1;
    el.querySelector('[data-o="t1"]').textContent=A+u; el.querySelector('[data-o="t2"]').textContent=B+u; el.querySelector('[data-o="tn1"]').textContent=n1+' tr/min';
    const lo=st.mode==='p'?40:8, hi=st.mode==='p'?300:60, pts=[]; for(let x=lo;x<=hi;x+=(hi-lo)/60) pts.push([x,n1*A/x]);
    gr.innerHTML=ttGraph({x0:0,x1:hi,nx:st.mode==='p'?6:6,y1:Math.max(n1*A/lo,n1)*1.02,nice:true,ny:4,xl:st.mode==='p'?'D2 de la poulie menée (mm)':'Z2 de la roue menée (dents)',yl:'n2 (tr/min)',series:[{pts}],dots:[[B,n2,C_RED,`${n3(n2,0)} tr/min`]]})+'<div class="tiny muted">Plus la menée est grande, plus elle tourne lentement : la courbe descend.</div>';
    out.innerHTML=`<span>n2 = <b>${n3(n2,0)} tr/min</b></span><span>i = n2 ÷ n1 = <b>${n3(i,2)}</b></span><span><b>${i<0.995?'réducteur':i>1.005?'multiplicateur':'rien ne change'}</b></span>${st.mode==='p'?`<span>courroie : <b>${n3(PI3*A/1000*n1/60,2)} m/s</b> sur les deux poulies</span>`:''}`; };
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ st.mode=b.dataset.m; build(); });
  build();
  const gear=(cx,cy,Z,ang,m)=>{ const R=Z*m, pts=[]; const h=Math.PI/Z*0.32, dt=Math.min(4, R*0.08); for(let k=0;k<Z*2;k++){ const a=ang+k*Math.PI/Z, r=k%2?R-dt:R+dt*0.6; pts.push(`${cx+r*Math.cos(a-h)},${cy+r*Math.sin(a-h)}`,`${cx+r*Math.cos(a+h)},${cy+r*Math.sin(a+h)}`); } return {R, s:`<polygon points="${pts.join(' ')}" fill="none" stroke="${C_INK}" stroke-width="1.6"/><line x1="${cx}" y1="${cy}" x2="${cx+R*0.75*Math.cos(ang)}" y2="${cy+R*0.75*Math.sin(ang)}" stroke="${C_RED}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C_INK}"/>`}; };
  ttLoop(el, dt=>{ const {A,B,n1,n2}=vals(); a1+=dt*2*Math.PI*n1/60*0.04; a2+=dt*2*Math.PI*n2/60*0.04*(st.mode==='g'?-1:1);
    if(st.mode==='p'){ const k=0.55, r1=A/2*k, r2=B/2*k, x1=120, x2=370, y=110, d=x2-x1, g=Math.asin((r2-r1)/d), sg=Math.sin(g), cg=Math.cos(g);
      svg.innerHTML=`<path d="M${x1-r1*sg} ${y-r1*cg} L${x2-r2*sg} ${y-r2*cg} M${x1-r1*sg} ${y+r1*cg} L${x2-r2*sg} ${y+r2*cg}" stroke="${C_MU}" stroke-width="4"/>
        <path d="M${x1-r1*sg} ${y-r1*cg} A${r1} ${r1} 0 1 0 ${x1-r1*sg} ${y+r1*cg}" fill="none" stroke="${C_MU}" stroke-width="4"/><path d="M${x2-r2*sg} ${y-r2*cg} A${r2} ${r2} 0 1 1 ${x2-r2*sg} ${y+r2*cg}" fill="none" stroke="${C_MU}" stroke-width="4"/>
        ${discSVG(x1,y,r1,a1,3)}${discSVG(x2,y,r2,a2,3)}<text x="${x1+8}" y="228" text-anchor="end" font-size="12" fill="${C_INK}">1 · menante</text><text x="${x2-8}" y="228" text-anchor="start" font-size="12" fill="${C_INK}">2 · menée</text>`; }
    else { /* échelle : les deux roues tiennent dans le dessin (largeur 500, hauteur 190), quel que soit le nombre de dents */
      const m=Math.min(3.2, 235/(A+B), 92/Math.max(A,B)), R1=A*m, R2=B*m, y=105, x1=260-(R1+R2)/2, x2=x1+R1+R2+1;
      const G1=gear(x1,y,A,a1,m), G2=gear(x2,y,B,a2+Math.PI/B,m);
      svg.innerHTML=`${G1.s}${G2.s}<text x="${x1+8}" y="228" text-anchor="end" font-size="12" fill="${C_INK}">1 · pignon menant</text><text x="${x2-8}" y="228" text-anchor="start" font-size="12" fill="${C_INK}">2 · roue menée</text>`; }
  });
}

Object.assign(window, { ttTours, ttRoue, ttDisque, ttPerceuse, ttAbaque, ttRadian, ttTransmission });

/* =========================================================
   CHAPITRE 2.5 — L'ACCÉLÉRATION
   ========================================================= */
/* 2.5 · Le chariot : la vitesse change de a à chaque seconde ; flèche verte = vitesse, flèche ambre = accélération */
function ttChariot(el, o={}){
  ttStyle(); el.classList.add('ttw');
  const id=el.id||'c5';
  el.innerHTML=`<svg viewBox="0 0 520 150" role="img" aria-label="Chariot sur un rail, sa vitesse et son accélération"></svg>
    <div class="ctrl">${o.signe?ttSlider(id+'v0','Vitesse au départ v0 (m/s)',0,3,0.1,2.4):''}${ttSlider(id+'a','Accélération a (m/s²)',o.signe?-1.2:0.1,o.signe?1.2:1.2,0.1,o.signe?-0.6:0.5)}</div>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm primary" data-go type="button">▶ Lancer pendant 5 s</button><span class="small muted">flèche verte : la vitesse · flèche ambre : l’accélération</span></div>
    <div class="out"></div><div data-g></div>`;
  const sa=el.querySelector('#'+id+'a'), sv=el.querySelector('#'+id+'v0'), svg=el.querySelector('svg'), out=el.querySelector('.out'), gr=el.querySelector('[data-g]');
  const oa=el.querySelector(`[data-o="${id}a"]`), ov=sv&&el.querySelector(`[data-o="${id}v0"]`);
  let run=false, t=0, last=-1;
  const A=()=>+sa.value, V0=()=>sv?+sv.value:0;
  const vit=tt=>{ const a=A(), v0=V0(); if(a<0){ const ts=v0/-a; return tt>=ts?0:v0+a*tt; } return v0+a*tt; };
  const pos=tt=>{ const a=A(), v0=V0(); const te=a<0?Math.min(tt,v0/-a):tt; return v0*te+a*te*te/2; };
  const upd=()=>{ oa.textContent=n3(A(),1).replace('-','− ')+' m/s²'; if(ov) ov.textContent=n3(V0(),1)+' m/s'; run=false; t=0; last=-1; };
  sa.oninput=upd; if(sv) sv.oninput=upd;
  el.querySelector('[data-go]').onclick=()=>{ run=true; t=0; last=-1; };
  upd();
  ttLoop(el, dt=>{
    if(run){ t+=dt; if(t>=5){ t=5; run=false; } }
    const v=vit(t), x=pos(t), X0=30, k=440/30, cx=X0+Math.min(30,x)*k, a=A();
    const va=Math.min(120,v*22), aa=Math.abs(a)*40*Math.sign(a);
    svg.innerHTML=`<line x1="20" y1="112" x2="500" y2="112" stroke="${C_INK}" stroke-width="2"/>${[...Array(7)].map((_,i)=>`<line x1="${X0+i*5*k}" y1="112" x2="${X0+i*5*k}" y2="118" stroke="${C_MU}"/><text x="${X0+i*5*k}" y="132" text-anchor="middle" font-size="10" fill="${C_MU}">${i*5} m</text>`).join('')}
      <rect x="${cx-24}" y="80" width="48" height="24" rx="3" fill="none" stroke="${C_INK}" stroke-width="2"/><circle cx="${cx-14}" cy="108" r="5" fill="none" stroke="${C_INK}" stroke-width="2"/><circle cx="${cx+14}" cy="108" r="5" fill="none" stroke="${C_INK}" stroke-width="2"/>
      ${va>2?arrowSVG(cx,62,cx+va,62,'var(--ok)',3):''}${Math.abs(aa)>2?arrowSVG(cx,40,cx+aa,40,C_AC,3):''}
      <text x="16" y="22" font-size="13" fill="${C_INK}">t = ${n3(t,1)} s · v = ${n3(v,2)} m/s · chemin : ${n3(x,1)} m</text>`;
    const s=Math.floor(t);
    if(s!==last){ last=s;
      const pts=[...Array(51)].map((_,i)=>[i/10,vit(i/10)]).filter(([tt])=>tt<=t+1e-9);
      const vmax=Math.max(0.5,...[...Array(51)].map((_,i)=>vit(i/10)));
      gr.innerHTML=ttGraph({x1:5,nx:5,y1:vmax,nice:true,ny:4,h:170,xl:'temps (s)',yl:'vitesse (m/s)',series:[{pts:pts.length>1?pts:[[0,vit(0)],[0,vit(0)]]}],dots:[...Array(s+1)].map((_,i)=>[i,vit(i),C_RED])});
      out.innerHTML=[...Array(s+1)].map((_,i)=>`<span>${i} s : <b>${n3(vit(i),1)} m/s</b></span>`).join('')+(t>=5&&a>0?`<span>La vitesse a gagné <b>${n3(a,1)} m/s</b> à chaque seconde.</span>`:'')+(t>=5&&a<0?`<span>Elle a perdu <b>${n3(-a,1)} m/s</b> à chaque seconde${vit(5)===0?' jusqu’à l’arrêt':''}… et le chariot a toujours avancé.</span>`:'');
    }
  });
}

/* 2.5 · Le démarrage : triangle sous la droite (distance réelle) et rectangle « à pleine vitesse » */
function ttDemarrage(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<div class="ctrl">${ttSlider('d5v','Vitesse atteinte v (m/s)',0.4,3,0.2,1.2)}${ttSlider('d5t','Durée du démarrage t (s)',1,10,1,4)}</div><div data-g></div><div class="out"></div>`;
  const sv=el.querySelector('#d5v'), st=el.querySelector('#d5t'), gr=el.querySelector('[data-g]'), out=el.querySelector('.out');
  const upd=()=>{ const v=+sv.value, t=+st.value, d=v/2*t;
    el.querySelector('[data-o="d5v"]').textContent=n3(v,1)+' m/s'; el.querySelector('[data-o="d5t"]').textContent=t+' s';
    gr.innerHTML=ttGraph({x1:10,nx:10,y1:3,ny:6,h:190,xl:'temps (s)',yl:'vitesse (m/s)',area:[[0,0],[t,v],[t,0]],series:[{pts:[[0,v],[t,v]],c:C_MU,dash:true},{pts:[[0,0],[t,v]]}],texts:[[t*0.66,v*0.25,n3(d,2)+' m']],dots:[[t,v,C_RED,`${n3(v,1)} m/s`]]});
    out.innerHTML=`<span>Pendant le démarrage : <b>(0 + ${n3(v,1)}) ÷ 2 × ${t} = ${n3(d,2)} m</b> (le triangle)</span><span>À pleine vitesse pendant ${t} s : ${n3(v,1)} × ${t} = ${n3(v*t,2)} m (le rectangle en tirets)</span><span>Le démarrage fait <b>la moitié</b>.</span>`; };
  sv.oninput=upd; st.oninput=upd; upd();
}

/* 2.5 · Le cycle d'une machine : démarrage, régime établi, freinage ; le trapèze et son aire */
function ttCycle(el){
  ttStyle(); el.classList.add('ttw');
  el.innerHTML=`<div class="ctrl">${ttSlider('y5a','Rampe de montée (s)',1,10,1,4)}${ttSlider('y5v','Vitesse de travail (m/s)',0.2,2,0.1,1.2)}${ttSlider('y5b','Régime établi (s)',0,30,1,20)}${ttSlider('y5c','Rampe de descente (s)',1,10,1,3)}</div><div data-g></div><div data-t></div>`;
  const q=k=>el.querySelector('#y5'+k), gr=el.querySelector('[data-g]'), tb=el.querySelector('[data-t]');
  const upd=()=>{ const t1=+q('a').value, v=+q('v').value, t2=+q('b').value, t3=+q('c').value, T=t1+t2+t3;
    el.querySelector('[data-o="y5a"]').textContent=t1+' s'; el.querySelector('[data-o="y5v"]').textContent=n3(v,1)+' m/s'; el.querySelector('[data-o="y5b"]').textContent=t2+' s'; el.querySelector('[data-o="y5c"]').textContent=t3+' s';
    const d1=v/2*t1, d2=v*t2, d3=v/2*t3, P=[[0,0],[t1,v],[t1+t2,v],[T,0]];
    gr.innerHTML=ttGraph({x1:Math.max(10,T),nice:false,nx:5,y1:2,ny:4,h:190,xl:'temps (s)',yl:'vitesse (m/s)',area:P,series:[{pts:P}],texts:[[t1/2,v*0.55+0.12,'+ '+n3(v/t1,2)+' m/s²',C_AC],[T-t3/2,v*0.55+0.12,'− '+n3(v/t3,2)+' m/s²',C_RED]]});
    tb.innerHTML=tbl(['Phase','Durée','Vitesse','Accélération','Distance'],[['Démarrage',t1+' s','0 → '+n3(v,1)+' m/s','+ '+n3(v/t1,2)+' m/s²',n3(d1,2)+' m'],['Régime établi',t2+' s',n3(v,1)+' m/s','0',n3(d2,2)+' m'],['Freinage',t3+' s',n3(v,1)+' → 0 m/s','− '+n3(v/t3,2)+' m/s²',n3(d3,2)+' m'],['<b>Total</b>','<b>'+T+' s</b>','','','<b>'+n3(d1+d2+d3,2)+' m</b> = l’aire du trapèze']]); };
  ['a','v','b','c'].forEach(k=>q(k).oninput=upd); upd();
}

