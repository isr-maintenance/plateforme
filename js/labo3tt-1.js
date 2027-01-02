/* =========================================================
   LABORATOIRE 3e TT — Labo 1 : la guirlande en panne
   Électricité 3TT, Monde 2 (la tension en série). Démarche : situation → rappels → hypothèse (verrouillée)
   → montage sur le simulateur → mesures de référence → élément coupé → enquête (panne cachée, tirée au sort
   pour chaque élève) → rapport remis au prof (outils/labo3tt-rapport1.html, dans la dernière capsule).
   Couleur des LED propre à chaque élève (vx) : les valeurs attendues en découlent (seuils du simulateur).
   ========================================================= */
(function(){
const box = (root, id) => root.querySelector('#'+id);
const V = (vid, titre) => window.capVideo(`videos/${vid}/capsule.mp4`, titre, 1);
const coul = () => vx('L1coul', { c:['rouge','jaune','vert'] }).c;
const Z = { abs:0.05 };                                          // réponse 0 : on accepte 0 à 0,05
const lignes = (A, I) => [                                         // même ordre que le tableau du rapport
  Object.assign({ q:'U<sub>pile</sub> (aux bornes de la pile)', unit:'V', ans:A.E }, A.E ? {} : Z),
  Object.assign({ q:'U<sub>R</sub> (aux bornes de la résistance)', unit:'V', ans:A.UR }, A.UR ? {} : Z),
  Object.assign({ q:'U<sub>LED1</sub>', unit:'V', ans:A.U1 }, A.U1 ? {} : Z),
  Object.assign({ q:'U<sub>LED2</sub>', unit:'V', ans:A.U2 }, A.U2 ? {} : Z),
  Object.assign({ q:'U<sub>LED3</sub>', unit:'V', ans:A.U3 }, A.U3 ? {} : Z),
  Object.assign({ q:'I (lu sur l’ampèremètre)', unit:'mA', ans:I*1000 }, I ? {} : Z),
];
const fil = `<div class="note"><b>Le fil rouge du labo</b>Dans l’atelier, une guirlande de signalisation ne s’allume plus. Tu n’as pas le droit de la démonter : tu dois trouver l’élément en panne <b>uniquement avec des mesures</b>. Aujourd’hui, c’est toi le technicien de maintenance.</div>`;
const question = `<div class="note ok"><b>La question de recherche</b>Quand un élément d’un circuit série est coupé, que deviennent le courant et les tensions, et comment repérer cet élément avec un voltmètre ?</div>`;

defLB(1, {
 Q:{
  L1aq1:{q:'Pourquoi le technicien doit-il trouver la panne avec des mesures ?',o:['Parce qu’il n’a pas le droit de tout démonter','Parce que les LED sont trop petites pour être vues','Parce que le voltmètre répare la panne'],g:0,e:'C’est la situation du labo : démonter prend du temps et peut abîmer la guirlande. Les mesures montrent où est la panne sans rien démonter.',r:'L1a'},
  L1aq2:{q:'Dans quel ordre travaille-t-on au labo ?',o:['J’expérimente, puis j’écris ce que j’avais prévu','Je prévois (hypothèse), j’expérimente, puis j’explique dans mon rapport','J’écris le rapport, puis je fais l’expérience'],g:1,e:'On prévoit d’abord : sinon, on « prévoit » ce qu’on vient de voir. L’expérience vérifie l’hypothèse, le rapport explique.',r:'L1a'},
  L1bq1:{q:'Pour mesurer le courant qui traverse une LED, l’ampèremètre se branche…',o:['en parallèle, aux bornes de la LED','en série : on ouvre le circuit et on le place dedans','n’importe comment, il se débrouille'],g:1,e:'Le courant doit traverser l’ampèremètre : on le met dans le circuit, en série.',r:'L1b'},
  L1bq2:{q:'Dans un circuit série avec une pile de 9 V, U<sub>R</sub> = 3 V et U<sub>LED</sub> = 2 V pour deux LED. Que vaut la tension de la troisième LED ?',o:['2 V','9 V','7 V'],g:0,e:'Loi des tensions : 9 = 3 + 2 + 2 + U, donc U = 2 V.',r:'L1b'},
  L1cq1:{q:'Une hypothèse qui se révèle fausse à la fin du labo…',o:['fait perdre tous les points du labo','est normale : l’expérience sert justement à la vérifier','doit être corrigée avant de remettre le rapport'],g:1,e:'Une hypothèse se vérifie. Si elle est fausse, tu l’expliques dans ta conclusion : c’est la démarche scientifique.',r:'L1c'},
  L1dq1:{q:'Une LED du montage ne s’allume pas et aucun courant ne passe. Que vérifies-tu d’abord ?',o:['Le sens de la LED : triangle dans le sens du courant','La couleur de la LED','La taille du fil'],g:0,e:'Une LED ne laisse passer le courant que dans un sens. Montée à l’envers, elle bloque tout le circuit série.',r:'L1d'},
  L1eq1:{q:'Dans la guirlande, le courant mesuré entre la pile et la résistance, et le courant mesuré après la LED 3…',o:['sont égaux','diminuent à chaque LED','sont nuls'],g:0,e:'En série, il n’y a qu’un seul chemin : le même courant traverse tous les éléments.',r:'L1e'},
  L1eq2:{q:'Tu additionnes U<sub>R</sub>, U<sub>LED1</sub>, U<sub>LED2</sub> et U<sub>LED3</sub>. Tu dois retrouver…',o:['0 V','la tension de la pile','le courant'],g:1,e:'Loi des tensions en série : la tension de la pile se partage entre tous les éléments.',r:'L1e'},
  L1fq1:{q:'Une LED est coupée. Le voltmètre placé aux bornes d’une LED intacte indique…',o:['0 V','9 V','1,8 V, comme avant'],g:0,e:'Plus aucun courant ne passe : l’élément intact ne reçoit plus rien, sa tension tombe à 0 V.',r:'L1f'},
  L1fq2:{q:'Aux bornes de l’élément coupé, le voltmètre indique…',o:['0 V','toute la tension de la pile','la moitié de la tension de la pile'],g:1,e:'Loi des tensions : 9 = 0 + 0 + 0 + U(coupé). Toute la tension se retrouve aux bornes de la coupure.',r:'L1f'},
  L1gq1:{q:'Pour trouver l’élément coupé d’une guirlande en série, le voltmètre est bien utile car…',o:['il indique toute la tension de la pile aux bornes de l’élément coupé','il montre un courant énorme dans l’élément coupé','il fait s’allumer la guirlande'],g:0,e:'Sur chaque élément intact : 0 V. Sur l’élément coupé : 9 V. C’est lui qui « se dénonce ».',r:'L1g'},
 },
 prereq:[
  {t:'Je sais expliquer la situation du labo et sa question de recherche.', cap:'L1a'},
  {t:'Je sais brancher un ampèremètre en série, un voltmètre en parallèle, et appliquer la loi des tensions en série.', cap:'L1b'},
  {t:'Je sais écrire une hypothèse justifiée avant d’expérimenter.', cap:'L1c'},
  {t:'Je sais monter un circuit série à partir de son schéma.', cap:'L1d'},
  {t:'Je sais mesurer les tensions et le courant d’un circuit série et vérifier la loi des tensions.', cap:'L1e'},
  {t:'Je sais prévoir et expliquer les mesures quand un élément est coupé.', cap:'L1f'},
  {t:'Je sais localiser un élément coupé avec un voltmètre et contrôler la réparation.', cap:'L1g'},
  {t:'Je sais rédiger un rapport de laboratoire complet.', cap:'L1h'},
 ],
 controle:[['Pourquoi le courant est-il le même partout dans la guirlande ?','L1e'],['Que lit le voltmètre aux bornes de l’élément coupé, et pourquoi ?','L1f'],['Comment le voltmètre permet-il de trouver la panne sans rien démonter ?','L1g']],
 caps:[

 /* ---------------- La situation ---------------- */
 {id:'L1a', sec:'Labo 1', t:'La situation et la question de recherche', quiz:['L1aq1','L1aq2'], ex:{keys:[], lbl:'Situation'},
  body:()=>`${V('l31a-guirlande','La guirlande en panne (0 min 49)')}
   <p class="lead">Ce labo met en œuvre ce que tu as vu au cours d’électricité sur la tension en série. Tu vas prévoir, mesurer et expliquer, comme un technicien et comme un scientifique.</p>
   ${fil}
   ${lbGoal('Je sais ce que je cherche et comment le labo va se dérouler.')}
   ${lbS('sit')}
   <div class="figure"><div id="L1afig" class="lb-schema"></div><div class="figcap">La guirlande : une pile de 9 V, une résistance de 470 Ω et trois LED, toutes en série. Tes LED sont <b>${coul()}s</b>.</div></div>
   ${question}
   <div class="note"><b>L’objectif</b>Utiliser les lois du circuit série pour localiser une panne à partir de mesures. À la fin du labo, tu sais mesurer les tensions et le courant d’un circuit série, vérifier la loi des tensions, prévoir puis expliquer ce qui se passe quand un élément est coupé, et rédiger un rapport.</div>
   ${tbl(['Capsule','Ce que tu fais'],[
     ['Je me rappelle','les appareils de mesure et la loi des tensions'],
     ['Je prévois','ton hypothèse, verrouillée avant la suite'],
     ['J’expérimente','tu montes la guirlande sur le simulateur'],
     ['J’observe (1)','les mesures du circuit qui fonctionne'],
     ['J’observe (2)','les mesures quand un élément est coupé'],
     ['L’enquête','une guirlande en panne rien que pour toi'],
     ['J’explique','ton rapport, remis à ton prof sur la plateforme']])}
   ${lbAtt('Garde tes mesures : elles se recopient toutes seules dans ton rapport à la fin du labo.')}`,
  mount:root=>lbSchema(box(root,'L1afig'), lbGuirlandeEnquete(coul(), null, 'fig'), { val:true })},

 /* ---------------- Rappels ---------------- */
 {id:'L1b', sec:'Labo 1 · rappels', t:'Je me rappelle : mesurer le courant et la tension', quiz:['L1bq1','L1bq2'], ex:{keys:['L1r1','L1r2','L1r3'], lbl:'Rappels'},
  body:()=>`${V('l31b-mesurer','Mesurer le courant et la tension (0 min 56)')}
   ${lbGoal('Je sais brancher les appareils de mesure et je connais la loi des tensions en série.')}
   ${lbS('rap')}
   ${lbRappel('Monde 1 : le courant','Le courant électrique se note <b>I</b> et se mesure en <b>ampères (A)</b>. Dans les petits circuits, on parle souvent en <b>milliampères</b> : 1 A = 1000 mA. Il se mesure avec un <b>ampèremètre</b>, branché <b>en série</b> : on ouvre le circuit et on place l’appareil dedans, pour que le courant le traverse.')}
   ${lbRappel('Monde 2 : la tension','La tension se note <b>U</b> et se mesure en <b>volts (V)</b> (1 V = 1000 mV). Elle se mesure avec un <b>voltmètre</b>, branché <b>en parallèle</b> : ses deux fils touchent les deux bornes de l’élément, sans ouvrir le circuit.')}
   <div class="figure"><div id="L1bfig" class="lb-schema"></div><div class="figcap">L’ampèremètre <b>A</b> est dans le circuit (en série). Le voltmètre <b>V</b> est « à cheval » sur la lampe (en parallèle). La flèche bleue montre la tension, la flèche rouge le sens du courant.</div></div>
   ${lbRet('Dans un circuit série, il n’y a qu’un seul chemin : <b>le même courant</b> traverse tous les éléments. La tension de la pile se partage entre les éléments : c’est la <b>loi des tensions</b>.','U<sub>pile</sub> = U<sub>1</sub> + U<sub>2</sub> + U<sub>3</sub> + …')}
   <div class="note"><b>L’image de la rivière</b>Le courant, c’est l’eau qui coule : en série, toute l’eau passe partout, elle ne se perd pas. La tension, c’est la hauteur de la chute : la pile remonte l’eau, et chaque élément lui fait redescendre une partie de la hauteur. Au bout du circuit, toute la hauteur gagnée a été redescendue.</div>
   ${exbox('L1r1w','Exercice 1 · Série ou parallèle ?','Classe chaque phrase.')}
   ${exbox('L1r2w','Exercice 2 · Les conversions','Réponds dans l’unité demandée.')}
   ${exbox('L1r3w','Exercice 3 · La loi des tensions','Calcule la tension qui manque.')}`,
  mount:root=>{
   lbSchema(box(root,'L1bfig'), { comps:[
     { id:'E', t:'V', x:2, y:8, rot:3, val:9, nom:'E' },
     { id:'A', t:'A', x:4, y:4, rot:0, nom:'A' },
     { id:'L', t:'L', x:10, y:6, rot:1, un:9, pn:1.8, nom:'Lampe' },
     { id:'U', t:'U', x:14, y:6, rot:1, nom:'V' }],
     fils:[[2,6,2,4],[2,4,4,4],[6,4,10,4],[10,4,14,4],[14,4,14,6],[10,8,10,10],[14,8,14,10],[14,10,2,10],[2,10,2,8]] }, { val:true, ui:true });
   mountSortW(box(root,'L1r1w'), 'L1r1', { cats:[['s','En série (dans le circuit)'],['p','En parallèle (aux bornes)']], items:[
     ['L’ampèremètre','s','Le courant doit le traverser : il est dans le circuit.'],
     ['Le voltmètre','p','Il compare les deux bornes d’un élément : il est à cheval dessus.'],
     ['On ouvre le circuit pour le brancher','s','C’est le cas de l’ampèremètre.'],
     ['Ses deux fils touchent les deux bornes de l’élément','p','C’est le cas du voltmètre.'],
     ['Il mesure un courant, en ampères','s','Ampèremètre : en série.'],
     ['Il mesure une tension, en volts','p','Voltmètre : en parallèle.']],
     ok:'Bravo : ampèremètre en série, voltmètre en parallèle.' });
   (v=>mountDrillW(box(root,'L1r2w'), 'L1r2', { rows:[
     { q:`${fr(v.i,0)} mA = ? A`, unit:'A', ans:v.i/1000, hint:'Divise par 1000.' },
     { q:`${fr(v.a,2)} A = ? mA`, unit:'mA', ans:v.a*1000, hint:'Multiplie par 1000.' },
     { q:`${fr(v.m,0)} mV = ? V`, unit:'V', ans:v.m/1000, hint:'Divise par 1000.' }],
     ok:'Conversions justes.' }))(vx('L1r2',{ i:[15,20,25,40,120], a:[0.02,0.035,0.25,0.4], m:[600,1800,2200,4500] }));
   (v=>mountDrillW(box(root,'L1r3w'), 'L1r3', { rows:[
     { q:`Pile de ${fr(v.E,0)} V, résistance ${fr(v.R,1)} V, première lampe ${fr(v.L,1)} V. La seconde lampe ?`, unit:'V', ans:v.E-v.R-v.L, hint:'U<sub>pile</sub> = U<sub>R</sub> + U<sub>1</sub> + U<sub>2</sub> : retire de la pile ce qui est déjà connu.' },
     { q:`Pile de ${fr(v.E,0)} V, deux LED de ${fr(v.D,1)} V chacune. La résistance ?`, unit:'V', ans:v.E-2*v.D, hint:'Les deux LED comptent chacune.' }],
     ok:'Tu sais appliquer la loi des tensions.' }))(vx('L1r3',{ E:[6,9,12], R:[1.5,2,2.5], L:[1,1.5,2], D:[1.8,2,2.2] }));
  }},

 /* ---------------- L'hypothèse ---------------- */
 {id:'L1c', sec:'Labo 1 · je prévois', t:'Je prévois : mon hypothèse', quiz:['L1cq1'], ex:{keys:['L1hyp'], lbl:'Hypothèse'},
  body:()=>`${lbGoal('J’écris ce que je pense qu’il va se passer, et pourquoi, avant toute mesure.')}
   ${lbS('prev')}
   <p>Tu n’as pas encore ouvert le simulateur, et c’est voulu. Imagine la guirlande qui fonctionne, puis <b>un seul</b> de ses éléments qui se coupe (une LED grille, un fil casse dans la résistance…).</p>
   ${question}
   <div class="note"><b>Pour t’aider à réfléchir</b>Pense à l’image de la rivière : que devient l’eau si le lit est barré à un endroit ? Et pense à la loi des tensions : la pile donne toujours ses 9 V, où se retrouvent-ils ?</div>
   <div class="figure" id="L1cw"></div>
   ${lbAtt('Une fois validée, ton hypothèse ne se modifie plus. C’est normal qu’elle soit fausse : le labo est là pour la vérifier. Ce qui compte, c’est de la justifier (« … parce que … »).')}`,
  mount:root=>{
   const b = box(root,'L1cw');
   const Qs = [['a','a) Le courant dans le circuit…','Je pense que le courant… parce que…'],['b','b) La tension aux bornes des éléments qui ne sont pas en panne…','Je pense que… parce que…'],['c','c) La tension aux bornes de l’élément coupé…','Je pense que… parce que…']];
   const draw = () => {
    const h = DR().L1hyp;
    if(h && h.t){ b.innerHTML = `<b>Mon hypothèse</b> <span class="chip ok">validée le ${new Date(h.t).toLocaleDateString('fr-BE')}</span>${Qs.map(([k,l])=>`<p style="margin:8px 0 0"><b>${l}</b><br>${esc(h[k]||'')}</p>`).join('')}`; return; }
    b.innerHTML = `<b>Quand un élément de la guirlande est coupé, je pense que…</b>${Qs.map(([k,l,ph])=>`<label class="small" style="display:block;margin-top:10px"><b>${l}</b><textarea data-hk="${k}" maxlength="400" rows="3" style="width:100%;margin-top:4px" placeholder="${ph}"></textarea></label>`).join('')}
      <div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-hok>Valider mon hypothèse</button><span class="small" data-hfb></span></div>`;
    const brouillon = DR().L1hypB || {};
    b.querySelectorAll('[data-hk]').forEach(t=>{ t.value = brouillon[t.dataset.hk]||''; t.oninput=()=>{ const d=DR(); d.L1hypB = Object.assign(d.L1hypB||{}, {[t.dataset.hk]:t.value.slice(0,400)}); save(); }; });
    b.querySelector('[data-hok]').onclick = () => {
     const v = {}; b.querySelectorAll('[data-hk]').forEach(t=>v[t.dataset.hk]=t.value.trim().slice(0,400));
     if(Object.values(v).some(x=>x.length < 10)){ b.querySelector('[data-hfb]').innerHTML = '<span style="color:var(--bad)">Complète les trois parties, avec une justification.</span>'; return; }
     const d = DR(); d.L1hyp = Object.assign(v, { t:Date.now() }); delete d.L1hypB; save(); exSet('L1hyp'); draw();
    };
   };
   draw();
  }},

 /* ---------------- Le montage ---------------- */
 {id:'L1d', sec:'Labo 1 · j’expérimente', t:'J’expérimente : je monte la guirlande', quiz:['L1dq1'], ex:{keys:['L1mont'], lbl:'Montage'},
  body:()=>`${lbGoal('Je monte un circuit série à partir de son schéma, sur le simulateur.')}
   ${lbS('exp')}
   <p>Monte la guirlande dans le simulateur : une <b>pile de 9 V</b>, une <b>résistance de 470 Ω</b> et <b>trois LED ${coul()}s</b>, toutes en série. La plateforme vérifie ton montage en direct.</p>
   ${tbl(['Pour…','Fais ceci'],[
     ['poser un élément','clique-le à gauche, puis clique sur la grille ; <b>R</b> ou « Tourner » le fait pivoter'],
     ['relier','outil <b>Fil</b> : clique une borne, puis la suivante ; « Terminer le fil » pour arrêter'],
     ['régler une valeur','clique l’élément : la pile (9), la résistance (470), la couleur des LED'],
     ['le sens des LED','le triangle pointe dans le sens du courant, qui sort par le <b>+</b> de la pile']])}
   <div id="L1dsim"></div>
   <div class="figure" id="L1dst"></div>`,
  mount:root=>{
   const st = box(root,'L1dst'), c = coul();
   const etat = (txt, cls) => { st.innerHTML = `<b>Mon montage</b><div class="fb ${cls||''}" style="margin-top:6px">${txt}</div>`; };
   if(P().ex.L1mont) etat('✓ Ta guirlande est juste. Passe aux mesures.', 'good');
   if(!P().ex.L1hyp){ box(root,'L1dsim').innerHTML = '<div class="note warn"><b>D’abord ton hypothèse</b>Le simulateur s’ouvre quand ton hypothèse est validée (capsule « Je prévois »).</div>'; return; }
   lbSimu(box(root,'L1dsim'), { labo:'L1', surEtat:e=>{
    if(!(e.comps||[]).length){ if(!P().ex.L1mont) etat('Ta grille est vide : commence par poser la pile.'); return; }
    const m = lbVerifGuirlande(e, c);
    if(!m.length){ if(!P().ex.L1mont) exSet('L1mont'); etat('✓ Ta guirlande est juste : les LED s’allument. Passe aux mesures.', 'good'); }
    else if(!P().ex.L1mont) etat(`Il faut encore : ${m.join(' ; ')}.`);
   }});
  }},

 /* ---------------- Les mesures de référence ---------------- */
 {id:'L1e', sec:'Labo 1 · j’observe', t:'J’observe : la guirlande qui fonctionne', quiz:['L1eq1','L1eq2'], ex:{keys:['L1mes'], lbl:'Mesures de référence'},
  body:()=>`${lbGoal('Je mesure les tensions et le courant du circuit qui fonctionne, et je vérifie la loi des tensions.')}
   ${lbS('obs')}
   <p>C’est ton <b>circuit de référence</b> : tu compareras tout le reste avec lui. Sur le simulateur, les valeurs ne s’affichent <b>que sur les appareils que tu poses</b>, comme à l’atelier.</p>
   ${tbl(['Mesure','Comment'],[
     ['les tensions','pose un <b>voltmètre</b> et relie ses deux bornes aux deux bornes de l’élément (pile, résistance, chaque LED)'],
     ['le courant','ouvre le circuit (enlève un fil) et mets l’<b>ampèremètre</b> à sa place, en série']])}
   <div id="L1esim"></div>
   ${exbox('L1ew','Mon relevé · circuit de référence','Recopie ce que lisent tes appareils, avec deux décimales. Il se recopie dans ton rapport.')}
   ${lbRet('Le courant est le même partout dans la guirlande. La somme des tensions des éléments est égale à la tension de la pile.','U<sub>pile</sub> = U<sub>R</sub> + U<sub>LED1</sub> + U<sub>LED2</sub> + U<sub>LED3</sub>')}`,
  mount:root=>{
   const A = lbAttendu(coul());
   if(!P().ex.L1mont) box(root,'L1esim').innerHTML = '<div class="note warn"><b>D’abord le montage</b>Monte la guirlande dans la capsule « J’expérimente ». Tu la retrouves ici.</div>';
   else lbSimu(box(root,'L1esim'), { labo:'L1' });
   mountDrillW(box(root,'L1ew'), 'L1mes', { rows: lignes({ E:A.E, UR:A.UR, U1:A.UL, U2:A.UL, U3:A.UL }, A.I),
     hint:'Une valeur fausse ? Vérifie que ton voltmètre touche bien les deux bornes de l’élément, et que tes LED ont la bonne couleur.',
     ok:'Relevé juste. Additionne les tensions de la résistance et des LED : tu retrouves celle de la pile.' });
  }},

 /* ---------------- Un élément coupé ---------------- */
 {id:'L1f', sec:'Labo 1 · j’observe', t:'J’observe : un élément coupé', quiz:['L1fq1','L1fq2'], ex:{keys:['L1coupe','L1coupeR'], lbl:'Élément coupé'},
  body:()=>`${lbGoal('Je mesure ce qui se passe quand un élément est coupé, et je compare avec mon hypothèse.')}
   ${lbS('obs')}
   <p>Dans le simulateur, clique un élément, puis <b>« ✂ Couper (panne) »</b> : une croix rouge le marque. <b>« ✓ Réparer »</b> le remet en état. Refais toutes tes mesures, aux mêmes endroits que pour la référence.</p>
   <div id="L1fsim"></div>
   ${exbox('L1fw1','Essai A · la LED 2 est coupée','Coupe la LED 2, puis relève tout.')}
   ${exbox('L1fw2','Essai B · la résistance est coupée','Répare la LED 2, coupe la résistance, puis relève tout.')}
   <div id="L1fexp"></div>`,
  mount:root=>{
   const A = lbAttendu(coul());
   if(!P().ex.L1mont) box(root,'L1fsim').innerHTML = '<div class="note warn"><b>D’abord le montage</b>Monte la guirlande dans la capsule « J’expérimente ».</div>';
   else lbSimu(box(root,'L1fsim'), { labo:'L1' });
   mountDrillW(box(root,'L1fw1'), 'L1coupe', { rows: lignes({ E:A.E, UR:0, U1:0, U2:A.E, U3:0 }, 0),
     hint:'Regarde bien l’élément coupé : c’est là que la pile « se retrouve ».', ok:'Relevé juste pour l’essai A.' });
   mountDrillW(box(root,'L1fw2'), 'L1coupeR', { rows: lignes({ E:A.E, UR:A.E, U1:0, U2:0, U3:0 }, 0),
     hint:'As-tu bien réparé la LED 2 avant de couper la résistance ?', ok:'Relevé juste pour l’essai B.' });
   const exp = box(root,'L1fexp');
   const maj = () => {
    if(!(P().ex.L1coupe && P().ex.L1coupeR)){ exp.innerHTML = ''; return; }
    if(exp.dataset.fait) return; exp.dataset.fait = '1';
    const h = DR().L1hyp || {};
    exp.innerHTML = `${lbS('exp2')}
     <div class="note"><b>Mon hypothèse, pour comparer</b>a) ${esc(h.a||'—')}<br>b) ${esc(h.b||'—')}<br>c) ${esc(h.c||'—')}</div>
     ${lbRet('Un élément coupé ouvre le circuit série : <b>plus aucun courant</b> ne passe, nulle part. Les éléments intacts n’ont plus de tension à leurs bornes (0 V). <b>Toute la tension de la pile</b> se retrouve aux bornes de l’élément coupé : la loi des tensions reste vraie.','9 V = 0 V + 0 V + 0 V + U<sub>coupé</sub>  →  U<sub>coupé</sub> = 9 V')}
     <div class="figure"><div id="L1ffig" class="lb-schema"></div><div class="figcap">La LED 2 est coupée (croix rouge). Le voltmètre V1, sur la LED 1 intacte, lit 0 V ; le voltmètre V2, sur la LED 2 coupée, lit toute la tension de la pile.</div></div>
     <p class="small muted">Ton hypothèse était juste, ou non ? Tu l’expliqueras dans la conclusion de ton rapport, point par point.</p>`;
    const C = lbGuirlandeEnquete(coul(), 'L2', 'fig'); C.comps.find(x=>x.id==='L2').cache = false;
    C.comps.push({ id:'V1', t:'U', x:8, y:7, rot:0, nom:'V1' }, { id:'V2', t:'U', x:12, y:7, rot:0, nom:'V2' });
    C.fils.push([8,4,8,7],[10,4,10,7],[12,4,12,7],[14,4,14,7]);
    lbSchema(box(root,'L1ffig'), C, { val:true, ui:false });
   };
   maj(); root.addEventListener('click', () => setTimeout(maj, 60));
  }},

 /* ---------------- L'enquête ---------------- */
 {id:'L1g', sec:'Labo 1 · l’enquête', t:'L’enquête : la guirlande en panne', quiz:['L1gq1'], ex:{keys:['L1enq','L1ctl'], lbl:'Enquête'},
  body:()=>`${lbGoal('Je localise un élément coupé avec mon voltmètre, je le désigne, puis je contrôle la réparation.')}
   ${lbS('obs')}
   <p>Voici une guirlande <b>en panne</b>, rien que pour toi : un de ses éléments est coupé, mais tu ne vois pas lequel. Tu ne peux ni la démonter ni la modifier : pose tes <b>appareils de mesure</b> autour, compare avec ton circuit de référence, et désigne l’élément fautif.</p>
   <div id="L1gsim"></div>
   <div class="figure" id="L1gw"></div>
   <div id="L1gctl"></div>`,
  mount:root=>{
   const c = coul(), A = lbAttendu(c), panne = vx('L1enq', { p:['R1','L1','L2','L3'] }).p;
   const NOMS = { R1:'la résistance R1', L1:'la LED 1', L2:'la LED 2', L3:'la LED 3' };
   const id = 'enq1-' + c, w = box(root,'L1gw');
   let volt = false, envoyer = null;
   const ctl = () => { if(!P().ex.L1enq || box(root,'L1gctl').dataset.fait) return; box(root,'L1gctl').dataset.fait = '1';
    box(root,'L1gctl').innerHTML = exbox('L1gcw','Mesure de contrôle','La guirlande est réparée : mesure pour vérifier que tout remarche.');
    mountDrillW(box(root,'L1gcw'), 'L1ctl', { rows:[
     { q:'Le courant dans la guirlande', unit:'mA', ans:A.I*1000 },
     { q:`La tension aux bornes de ${NOMS[panne]}`, unit:'V', ans: panne==='R1' ? A.UR : A.UL }],
     ok:'Réparation contrôlée : la guirlande fonctionne comme ton circuit de référence.' }); };
   const draw = () => {
    const d = DR().L1enq || {};
    if(d.ok){ w.innerHTML = `<b>Mon diagnostic</b><div class="fb good" style="margin-top:6px">✓ C’était bien <b>${NOMS[d.el]}</b>${d.n ? ` (trouvé après ${d.n} erreur${d.n>1?'s':''})` : ' (trouvé du premier coup)'}. Elle est réparée.</div>`; ctl(); return; }
    w.innerHTML = `<b>Quel élément est coupé ?</b><div class="small muted" style="margin:4px 0 8px">${volt ? 'Choisis l’élément que tes mesures désignent.' : 'Pose d’abord au moins un voltmètre sur la guirlande.'}</div>
     <div class="row wrap">${Object.entries(NOMS).map(([k,t])=>`<button class="btn" type="button" data-el="${k}" ${volt?'':'disabled'}>${t}</button>`).join('')}</div><div class="small" data-efb style="margin-top:6px"></div>`;
    w.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{
     const dd = DR(); dd.L1enq = dd.L1enq || { n:0 };
     if(b.dataset.el === panne){ dd.L1enq.ok = true; dd.L1enq.el = panne; dd.L1enq.t = Date.now(); save(); exSet('L1enq'); if(envoyer) envoyer({ type:'reparer' }); draw(); return; }
     dd.L1enq.n = (dd.L1enq.n||0) + 1; save(); exRate('L1enq');
     w.querySelector('[data-efb]').innerHTML = `<span style="color:var(--bad)">Ce n’est pas ${NOMS[b.dataset.el]}. Que lit ton voltmètre à ses bornes ? Compare avec ton circuit de référence.</span>`;
    });
   };
   draw();
   envoyer = lbSimu(box(root,'L1gsim'), { labo:'L1-enquete', surEtat:(e, env)=>{
    if(e.id !== id){ env({ type:'charger', circuit: lbGuirlandeEnquete(c, (DR().L1enq||{}).ok ? null : panne, id) }); return; }
    const v = (e.comps||[]).some(x=>x.t==='U' && !x.verrou);
    if(v !== volt){ volt = v; draw(); }
   }});
  }},

 /* ---------------- Le rapport ---------------- */
 {id:'L1h', sec:'Labo 1 · j’explique', t:'J’explique : mon rapport de laboratoire', quiz:[], ex:{keys:['L1rap'], lbl:'Rapport remis'},
  body:()=>`${lbGoal('Je rédige mon rapport et je le remets à mon prof sur la plateforme.')}
   ${lbS('exp2')}
   <p>Ton hypothèse et tes mesures sont déjà recopiées dans le rapport. À toi d’écrire le reste : le matériel, le calcul en quatre étapes, l’analyse, la conclusion point par point, le bon d’intervention et ton regard critique. Regarde l’<b>exemple de rapport</b> (il porte sur une autre expérience) et la <b>grille sur 20</b>.</p>
   <div class="lb-rapport"><iframe title="Mon rapport" src="outils/labo3tt-rapport1.html" loading="lazy"></iframe></div>`,
  mount:root=>{
   const fr_ = root.querySelector('.lb-rapport iframe');
   const val = (k, i) => ((DR()[k]||{})[i]) ?? '';
   const recu = ev => {
    if(!root.isConnected){ window.removeEventListener('message', recu); return; }
    if(ev.origin !== location.origin || ev.source !== fr_.contentWindow) return;
    const d = ev.data || {};
    if(d.src !== 'labo-rapport') return;
    if(d.type === 'hauteur') fr_.style.height = Math.max(600, d.h + 20) + 'px';
    if(d.type === 'remis' && !P().ex.L1rap) exSet('L1rap');
    if(d.type === 'pret'){
     const h = DR().L1hyp || {}, v = { h1:h.a, h2:h.b, h3:h.c, hypOk:h.t, coupeA:P().ex.L1coupe?'LED 2':'', coupeB:P().ex.L1coupeR?'la résistance':'' };
     ['Upile','UR','U1','U2','U3','Ia'].forEach((k,i)=>{ v['m_'+k+'_ref'] = val('L1mes', i); v['m_'+k+'_A'] = val('L1coupe', i); v['m_'+k+'_B'] = val('L1coupeR', i); });
     try { fr_.contentWindow.postMessage({ src:'labo', type:'remplir', valeurs:v }, location.origin); } catch(e){}
    }
   };
   window.addEventListener('message', recu);
  }},
 ]
});
})();
