/* =========================================================
   MÉCANIQUE 3e TT — Chapitre 2.5 : l'accélération
   D'après « Cours de mécanique — 3e TT », chapitre 2.5 (L. De Gossely, Institut Saint-Roch, 2026) :
   2.5.1 accélération et décélération, 2.5.2 la relation entre vitesse, temps et accélération,
   2.5.3 le diagramme du mouvement varié. Même déroulé que le 2.4 : une capsule par étape,
   une vidéo par étape, la méthode des quatre cases, des valeurs propres à chaque élève (vx).
   Les exercices sont nouveaux : ni ceux du cours ni ceux de l'évaluation ne sont recopiés.
   ========================================================= */
(function(){
const box = (root, id) => root.querySelector('#'+id);
const fil = `<div class="note"><b>Le fil rouge de tout le chapitre</b>Aucune machine ne passe d’un coup de l’arrêt à sa vitesse de travail. Entre les deux, la vitesse change, et ce changement prend du temps. L’accélération dit <b>de combien la vitesse change à chaque seconde</b>.</div>`;
const V = (key, vid, titre) => window.capVideo(`videos/${vid}/capsule.mp4`, titre, 1);
/* messages des erreurs fréquentes */
const E_SIGNE = 'Il freine : la vitesse diminue, l’accélération est négative. Écris le signe moins (−).';
const E_INV = 'Tu as divisé dans le mauvais sens : a = variation de vitesse ÷ durée.';
const E_VT = 'Pendant un démarrage, la vitesse n’est pas constante : on ne peut pas écrire d = v × t. Prends la vitesse moyenne, (v0 + v) ÷ 2.';
const E_KMH = 'Mets d’abord la vitesse en m/s : km/h ÷ 3,6.';
const G = 9.81;

defTT(5, {
 Q:{
  T5aq1:{q:'Une accélération de 3 m/s² veut dire que…',o:['la vitesse vaut 3 m/s','la vitesse augmente de 3 m/s à chaque seconde','le mobile parcourt 3 m à chaque seconde'],g:1,e:'m/s² se lit « mètres par seconde, par seconde » : la vitesse gagne 3 m/s chaque seconde (0, 3, 6, 9 m/s…).',r:'T5a'},
  T5aq2:{q:'Un convoyeur démarre de l’arrêt avec une accélération de 0,5 m/s². Sa vitesse après 4 s vaut…',o:['0,5 m/s','2 m/s','4,5 m/s'],g:1,e:'Il gagne 0,5 m/s à chaque seconde : 4 × 0,5 = 2 m/s.',r:'T5a'},
  T5bq1:{q:'Un chariot freine mais continue d’avancer. Son accélération est…',o:['positive','nulle','négative'],g:2,e:'Sa vitesse diminue : l’accélération est négative. Le signe de l’accélération ne dit pas dans quel sens il va.',r:'T5b'},
  T5bq2:{q:'Pourquoi n’arrondit-on pas g = 9,81 m/s² à 10 ?',o:['Parce que 10 est trop difficile à retenir','Parce que l’écart de 2 % n’est pas acceptable, par exemple sur un calcul d’élingage','Parce que g vaut exactement 9,81 partout sur Terre'],g:1,e:'Arrondir à 10, c’est se tromper d’environ 2 % : trop pour une charge suspendue.',r:'T5b'},
  T5cq1:{q:'Un chariot roulant à 15 m/s s’arrête en 6 s. Son accélération vaut…',o:['+ 2,5 m/s²','− 2,5 m/s²','− 90 m/s²'],g:1,e:'a = (0 − 15) ÷ 6 = − 2,5 m/s². Le signe moins dit que c’est un freinage.',r:'T5c'},
  T5cq2:{q:'Pour trouver la durée d’un démarrage, j’écris…',o:['t = (v − v0) ÷ a','t = a ÷ (v − v0)','t = (v − v0) × a'],g:0,e:'On retourne a = (v − v0) ÷ t : la durée vaut la variation de vitesse divisée par l’accélération.',r:'T5c'},
  T5dq1:{q:'Pendant un démarrage de 0 à 1,2 m/s en 4 s, un convoyeur parcourt…',o:['4,8 m','2,4 m','0,3 m'],g:1,e:'Vitesse moyenne : (0 + 1,2) ÷ 2 = 0,6 m/s ; 0,6 × 4 = 2,4 m. La moitié de ce qu’il ferait à pleine vitesse.',r:'T5d'},
  T5dq2:{q:'La formule d = (v0 + v) ÷ 2 × t donne une valeur exacte…',o:['pour tous les démarrages','seulement si l’accélération reste constante pendant toute la phase','seulement pour les freinages'],g:1,e:'Un moteur réel accélère plus fort au début qu’à la fin : la formule donne alors un ordre de grandeur.',r:'T5d'},
  T5eq1:{q:'Sur un diagramme vitesse-temps, la pente de la droite donne…',o:['la distance parcourue','l’accélération','la durée'],g:1,e:'La pente, c’est la variation de vitesse divisée par la durée : l’accélération.',r:'T5e'},
  T5eq2:{q:'Sur un diagramme vitesse-temps, l’aire sous la courbe donne…',o:['la distance parcourue','l’accélération','la vitesse moyenne'],g:0,e:'Vitesse × temps = distance : l’aire sous la courbe, c’est le chemin parcouru.',r:'T5e'},
  T5fq1:{q:'Le diagramme vitesse-temps du cycle type d’une machine a la forme…',o:['d’un triangle','d’un trapèze : une montée, un plateau, une descente','d’une droite horizontale'],g:1,e:'Démarrage (montée oblique), régime établi (plateau), freinage (descente oblique) : un trapèze.',r:'T5f'},
  T5fq2:{q:'Sur un variateur, on règle des rampes trop courtes. Que risque-t-on ?',o:['Rien','La charge glisse sur le convoyeur ou le pont roulant balance','On perd de la cadence'],g:1,e:'Rampe trop courte = accélération trop forte. Trop longue : on perd de la cadence.',r:'T5f'},
 },
 prereq:[
  {t:'Je sais dire ce que mesure une accélération et lire son unité, le m/s².', cap:'T5a'},
  {t:'Je sais distinguer accélération et décélération, et je connais g = 9,81 m/s².', cap:'T5b'},
  {t:'Je sais calculer une accélération, une vitesse finale ou une durée avec a = (v − v0) ÷ t.', cap:'T5c'},
  {t:'Je sais calculer la distance parcourue pendant un démarrage ou un freinage.', cap:'T5d'},
  {t:'Je sais lire l’accélération (la pente) et la distance (l’aire) sur un diagramme vitesse-temps.', cap:'T5e'},
  {t:'Je sais décomposer le cycle d’une machine en trois phases et calculer la distance totale.', cap:'T5f'},
 ],
 controle:[['Une accélération négative veut-elle dire que l’objet recule ?','T5b'],['Pourquoi ne peut-on pas écrire d = v × t pendant un démarrage ?','T5d'],['Que donnent la pente et l’aire d’un diagramme vitesse-temps ?','T5e']],
 caps:[

 /* ---------------- Étape 1 ---------------- */
 {id:'T5a', sec:'Étape 1', t:'Ce que mesure une accélération', quiz:['T5aq1','T5aq2'], ex:{keys:['T5x1','T5x2'], lbl:'Accélération'},
  body:()=>`${V('T5a','t35a-mesure','Ce que mesure une accélération (0 min 53)')}<p class="lead">Au chapitre 2.3, la vitesse restait constante. Dans la réalité, une machine démarre, accélère, freine et s’arrête. Ce chapitre apprend à décrire et à calculer ces changements de vitesse, en six étapes.</p>
   ${fil}
   ${ttGoal('Je sais dire ce que mesure une accélération et lire son unité.')}
   ${ttSit('Le convoyeur qui démarre','Tu appuies sur le bouton marche d’un convoyeur. Il ne passe pas d’un coup de l’arrêt à 1,2 m/s : il lui faut quelques secondes. Comment dire s’il démarre vite ou doucement ?')}
   ${ttS('dec')}<div class="figure"><div id="T5aw"></div><div class="figcap">Choisis l’accélération, puis lance le chariot : regarde de combien sa vitesse augmente à chaque seconde.</div></div>
   ${ttS('ret')}${ttRet('L’accélération d’un point, c’est la variation de sa vitesse divisée par la durée de cette variation. Elle se note a.','a en mètres par seconde carrée : m/s²','Lis-le « mètres par seconde, par seconde » : de combien de m/s la vitesse change à chaque seconde.')}
   ${tbl(['Après…','avec a = 2 m/s²'],[['0 s (départ)','0 m/s'],['1 s','2 m/s'],['2 s','4 m/s'],['3 s','6 m/s']])}
   ${ttAtt('Ne confonds pas la vitesse (m/s) et l’accélération (m/s²). Un convoyeur peut rouler vite avec une accélération nulle : sa vitesse ne change plus.')}
   ${ttS('ex')}
   ${(v=>TX(5,'T5x1',1,`Un chariot part de l’arrêt avec une accélération de ${n3(v.a,1)} m/s². Quelle est sa vitesse après 1 s ? Et après ${v.t} s ?`,[{lbl:'v après 1 s',unit:'m/s',ans:v.a},{lbl:`v après ${v.t} s`,unit:'m/s',ans:v.a*v.t,err:[[v.a+v.t,'Il ne faut pas additionner : la vitesse gagne '+n3(v.a,1)+' m/s à chaque seconde, donc '+v.t+' fois.']]}]))(vx('T5x1',{a:[0.5,0.4,0.6,0.8],t:[3,4,5,6]}))}
   ${ttS('ver')}
   ${(v=>TX(5,'T5x2',2,`<b>Défi.</b> On relève la vitesse d’un tapis roulant chaque seconde : 0 m/s, puis ${n3(v.a,1)} m/s, puis ${n3(2*v.a,1)} m/s, puis ${n3(3*v.a,1)} m/s. Quelle est son accélération ? Quelle vitesse aura-t-il après ${v.t} s, s’il continue ainsi ?`,[{lbl:'a',unit:'m/s²',ans:v.a},{lbl:`v après ${v.t} s`,unit:'m/s',ans:v.a*v.t}]))(vx('T5x2',{a:[0.2,0.3,0.25,0.15],t:[5,6,8]}))}`,
  mount:root=>ttChariot(box(root,'T5aw'))},

 /* ---------------- Étape 2 ---------------- */
 {id:'T5b', sec:'Étape 2', t:'Accélérer, freiner', quiz:['T5bq1','T5bq2'], ex:{keys:['T5x3','T5x4'], lbl:'Le signe et la pesanteur'},
  body:()=>`${V('T5b','t35b-signe','Accélérer, freiner (0 min 54)')}${ttGoal('Je sais distinguer accélération et décélération, et je connais l’accélération de la pesanteur.')}
   ${ttSit('Le chariot qui freine','Un chariot roule à 2,4 m/s, puis on freine. Il ralentit… mais il avance toujours. Son accélération est-elle positive ou négative ? Et recule-t-il ?')}
   ${ttS('dec')}<div class="figure"><div id="T5bw"></div><div class="figcap">Mets une accélération négative : la flèche ambre part vers l’arrière, la flèche verte reste vers l’avant. Le chariot ralentit, il ne recule pas.</div></div>
   ${ttS('ret')}
   ${tbl(['Le mouvement est…','L’accélération est…','Exemple'],[['<b>accéléré</b>','positive : la vitesse augmente','démarrage d’un convoyeur, chute d’un objet'],['<b>décéléré</b> (ou retardé)','négative : la vitesse diminue','freinage, arrêt d’une broche'],['<b>uniforme</b>','nulle : la vitesse ne change pas','régime établi (chapitre 2.3)']])}
   ${ttRet('Le signe de l’accélération dit si la vitesse augmente ou diminue. C’est le signe de la vitesse qui dit dans quel sens on va : les deux sont indépendants. Le mouvement est <b>uniformément varié</b> quand l’accélération garde la même valeur pendant toute la phase.')}
   ${ttAtt('Une accélération négative n’est pas un recul. Un chariot qui freine en avançant a une accélération négative et une vitesse positive.')}
   ${tbl(['Accélération courante','Valeur'],[['Chute libre : accélération de la pesanteur','<b>9,81 m/s²</b>'],['Démarrage d’un ascenseur','0,8 à 1,2 m/s²'],['Démarrage d’une voiture ordinaire','2 à 3 m/s²'],['Freinage d’urgence d’une voiture','− 7 à − 9 m/s²'],['Démarrage d’un convoyeur chargé','0,2 à 0,5 m/s²']])}
   ${ttRet('Tout corps qui tombe librement, quelle que soit sa masse, accélère de 9,81 m/s². On la note g. Elle relie la masse au poids : on la retrouve au chapitre 2.6.','g = 9,81 m/s²','Jamais 10 : l’écart de 2 % n’est pas acceptable sur un calcul d’élingage.')}
   ${ttS('ex')}<div id="T5x3w"></div>
   ${ttS('ver')}
   ${(v=>TX(5,'T5x4',1,`<b>Défi.</b> Une clé tombe d’un échafaudage. De combien sa vitesse augmente-t-elle à chaque seconde ? Quelle est sa vitesse après ${n3(v.t,1)} s de chute ?`,[{lbl:'gain par seconde',unit:'m/s',ans:G},{lbl:`v après ${n3(v.t,1)} s`,unit:'m/s',ans:G*v.t,err:[[10*v.t,'Tu as pris g = 10 : prends 9,81 m/s².']]}]))(vx('T5x4',{t:[0.5,0.6,0.8,1.2,1.5]}))}`,
  mount:root=>{ ttChariot(box(root,'T5bw'),{signe:true});
    mountSortW(box(root,'T5x3w'),'T5x3',{intro:'Range chaque situation : l’accélération est-elle positive, négative ou nulle ?',
      cats:[['p','Positive : la vitesse augmente'],['n','Négative : la vitesse diminue'],['z','Nulle : la vitesse ne change pas']],
      items:[['Le convoyeur démarre quand on appuie sur marche.','p','Sa vitesse passe de 0 à sa vitesse de travail : elle augmente.'],
        ['Le pont roulant ralentit avant d’arriver au-dessus de la palette.','n','Il avance toujours, mais sa vitesse diminue : accélération négative.'],
        ['Le tapis roule à 0,8 m/s depuis dix minutes.','z','Régime établi : la vitesse ne change plus.'],
        ['On coupe le moteur : la broche du tour s’arrête.','n','La vitesse diminue jusqu’à zéro : c’est une décélération.'],
        ['Une vis tombe de l’établi.','p','Chute libre : sa vitesse augmente de 9,81 m/s à chaque seconde.'],
        ['L’ascenseur monte entre deux étages à vitesse constante.','z','Il bouge, mais sa vitesse ne change pas : accélération nulle.']],
      ok:'Bien : le signe de l’accélération dit si la vitesse augmente ou diminue, pas dans quel sens on va.',
      hint:'Ne regarde pas si ça avance ou si ça recule : regarde seulement si la vitesse augmente, diminue ou reste la même.'}); }},

 /* ---------------- Étape 3 ---------------- */
 {id:'T5c', sec:'Étape 3', t:'Calculer une accélération', quiz:['T5cq1','T5cq2'], ex:{keys:['T5x5','T5x6','T5x7','T5x8','T5x9'], lbl:'a = (v − v0) ÷ t'},
  body:()=>`${V('T5c','t35c-relation','Calculer une accélération (0 min 49)')}${ttGoal('Je sais calculer une accélération, une vitesse finale ou une durée.')}
   ${ttSit('Démarrer doucement ou vite ?','Deux convoyeurs atteignent tous les deux 1,2 m/s. Le premier met 4 s, le second 2 s. Lequel accélère le plus, et de combien ?')}
   ${ttS('dec')}<p>L’accélération, c’est la variation de vitesse divisée par la durée. Le premier gagne 1,2 m/s en 4 s : 0,3 m/s à chaque seconde. Le second gagne la même vitesse en 2 s : 0,6 m/s à chaque seconde. Il accélère deux fois plus.</p>
   ${ttS('ret')}${ttRet('L’accélération vaut la vitesse finale moins la vitesse initiale, divisée par la durée de la variation.','a = (v − v0) ÷ t','a en m/s² · v (finale) et v0 (initiale) en m/s · t en secondes')}
   ${tbl(['Je cherche l’accélération','Je cherche la vitesse finale','Je cherche la durée'],[['<b>a = (v − v0) ÷ t</b>','<b>v = v0 + a × t</b>','<b>t = (v − v0) ÷ a</b>']])}
   <p>Quand le mouvement part de l’arrêt, v0 vaut zéro et la relation devient <b>a = v ÷ t</b>. C’est le cas le plus fréquent.</p>
   ${ttAtt('Si la vitesse diminue, v − v0 est négatif : l’accélération aussi. Garde le signe moins, il dit que c’est un freinage. Et une vitesse en km/h se met d’abord en m/s : ÷ 3,6.')}
   ${ttGuide('un convoyeur passe de 0 à 1,2 m/s en 4 s.','v0 = 0 m/s ; v = 1,2 m/s ; t = 4 s : tout est déjà en m/s et en s.','a = (v − v0) ÷ t','a = (1,2 − 0) ÷ 4 = 0,3','a = 0,3 m/s²')}
   ${ttGuide('un chariot roulant à 15 m/s s’arrête en 6 s.','v0 = 15 m/s ; v = 0 m/s ; t = 6 s','a = (v − v0) ÷ t','a = (0 − 15) ÷ 6 = − 2,5','a = − 2,5 m/s² : le signe moins dit que c’est un freinage.')}
   ${ttS('ex')}
   ${(v=>TX(5,'T5x5',1,`Un chariot de manutention passe de 0 à ${n3(v.v,1)} m/s en ${v.t} s. Calcule son accélération.`,[{lbl:'a',unit:'m/s²',ans:v.v/v.t,err:[[v.t/v.v,E_INV],[v.v*v.t,E_INV]]}]))(vx('T5x5',{v:[1.6,2.4,2,1.8,1.2],t:[4,8,5,6]}))}
   ${(v=>TX(5,'T5x6',2,`Un convoyeur roulant à ${n3(v.v,1)} m/s est arrêté en ${v.t} s. Calcule son accélération et donne son signe.`,[{lbl:'a',unit:'m/s²',ans:-v.v/v.t,err:[[v.v/v.t,E_SIGNE]]}]))(vx('T5x6',{v:[0.9,1.2,0.6,1.5],t:[3,2,4]}))}
   ${(v=>TX(5,'T5x7',3,`Une pièce tombe de l’établi pendant ${n3(v.t,1)} s. Quelle vitesse atteint-elle en touchant le sol ?`,[{lbl:'v',unit:'m/s',ans:G*v.t,err:[[10*v.t,'Prends g = 9,81 m/s², pas 10.']]}]))(vx('T5x7',{t:[0.3,0.4,0.45,0.5]}))}
   ${(v=>TX(5,'T5x8',4,`Un ascenseur démarre avec une accélération de ${n3(v.a,1)} m/s² et doit atteindre ${n3(v.v,1)} m/s. Combien de temps dure son démarrage ?`,[{lbl:'t',unit:'s',ans:v.v/v.a,err:[[v.a*v.v,E_INV],[v.a/v.v,E_INV]]}]))(vx('T5x8',{a:[0.8,1,1.2],v:[1.2,1.5,2.4,1.8]}))}
   ${ttS('ver')}
   ${(v=>{ const w=v.n/60*6.28; return TX(5,'T5x9',5,`<b>Défi.</b> La broche d’un tour passe de 0 à ${n3(v.n,0)} tr/min en ${n3(v.t,1)} s. Calcule d’abord sa vitesse angulaire finale (chapitre 2.4), puis son accélération angulaire, en rad/s².`,[{lbl:'ω finale',unit:'rad/s',ans:w,err:[[v.n,'Tu confonds n et ω : ω = n ÷ 60 × 6,28.']]},{lbl:'accélération angulaire',unit:'rad/s²',ans:w/v.t,err:[[v.n/v.t,'Calcule d’abord ω en rad/s, puis divise par la durée.']]}]); })(vx('T5x9',{n:[1500,1200,900,1800],t:[2.5,2,3]}))}`,
  mount:()=>{}},

 /* ---------------- Étape 4 ---------------- */
 {id:'T5d', sec:'Étape 4', t:'La distance de démarrage', quiz:['T5dq1','T5dq2'], ex:{keys:['T5x10','T5x11','T5x12'], lbl:'Distance pendant la variation'},
  body:()=>`${V('T5d','t35d-distance','La distance de démarrage (0 min 51)')}${ttGoal('Je sais calculer la distance parcourue pendant un démarrage ou un freinage.')}
   ${ttSit('Où s’arrête la palette ?','Le convoyeur met 4 s pour passer de 0 à 1,2 m/s. Pendant ce temps, la palette avance déjà. De combien ? Peut-on écrire 1,2 × 4 = 4,8 m ?')}
   ${ttS('dec')}<div class="figure"><div id="T5dw"></div><div class="figcap">La surface sous la droite, c’est le chemin parcouru pendant le démarrage. Compare-la au rectangle en tirets : le chemin qu’il ferait à pleine vitesse.</div></div>
   <p>Pendant un démarrage, la vitesse n’est pas constante : on ne peut donc pas écrire d = v × t. Mais si le mouvement est uniformément varié, la vitesse moyenne vaut simplement la moyenne des vitesses de début et de fin.</p>
   ${ttS('ret')}${ttRet('La distance parcourue pendant la variation vaut la vitesse moyenne, (v0 + v) ÷ 2, multipliée par la durée.','d = (v0 + v) ÷ 2 × t','valable uniquement si l’accélération est constante pendant toute la phase')}
   ${ttAtt('Cette formule ne vaut pas pour n’importe quel démarrage. Un moteur réel accélère plus fort au début qu’à la fin : la formule donne alors un ordre de grandeur, pas une valeur exacte.')}
   ${ttGuide('le convoyeur passe de 0 à 1,2 m/s en 4 s.','v0 = 0 m/s ; v = 1,2 m/s ; t = 4 s','d = (v0 + v) ÷ 2 × t','d = (0 + 1,2) ÷ 2 × 4 = 2,4','d = 2,4 m : la moitié de ce qu’il aurait parcouru à pleine vitesse.')}
   ${ttS('ex')}
   ${(v=>TX(5,'T5x10',1,`Un chariot passe de 0 à ${n3(v.v,1)} m/s en ${v.t} s. Calcule la distance parcourue pendant ce démarrage.`,[{lbl:'d',unit:'m',ans:v.v/2*v.t,err:[[v.v*v.t,E_VT]]}]))(vx('T5x10',{v:[1.6,2,1.2,2.4],t:[4,5,6,8]}))}
   ${(v=>TX(5,'T5x11',2,`Un tapis roulant à ${n3(v.v,1)} m/s est freiné jusqu’à l’arrêt en ${v.t} s. Calcule son accélération, puis la distance qu’il parcourt encore pendant le freinage.`,[{lbl:'a',unit:'m/s²',ans:-v.v/v.t,err:[[v.v/v.t,E_SIGNE]]},{lbl:'d',unit:'m',ans:v.v/2*v.t,err:[[v.v*v.t,E_VT]]}]))(vx('T5x11',{v:[0.8,1.2,1.5,0.9],t:[2,3,4]}))}
   ${ttS('ver')}
   ${(v=>{ const t=v.v/v.a; return TX(5,'T5x12',3,`<b>Défi.</b> Un monte-charge démarre de l’arrêt avec une accélération de ${n3(v.a,1)} m/s² jusqu’à ${n3(v.v,1)} m/s. Combien de temps dure ce démarrage ? Quelle hauteur a-t-il déjà parcourue ?`,[{lbl:'t',unit:'s',ans:t,err:[[v.a*v.v,E_INV]]},{lbl:'d',unit:'m',ans:v.v/2*t,err:[[v.v*t,E_VT]]}]); })(vx('T5x12',{a:[0.5,0.8,1,0.6],v:[1.2,1.6,2,1.5]}))}`,
  mount:root=>ttDemarrage(box(root,'T5dw'))},

 /* ---------------- Étape 5 ---------------- */
 {id:'T5e', sec:'Étape 5', t:'Le diagramme vitesse-temps', quiz:['T5eq1','T5eq2'], ex:{keys:['T5x13','T5x14'], lbl:'Lire un diagramme'},
  body:()=>`${V('T5e','t35e-diagramme','Le diagramme vitesse-temps (0 min 49)')}${ttGoal('Je sais lire une accélération et une distance sur un diagramme vitesse-temps.')}
   ${ttSit('Le relevé du variateur','Le variateur d’un convoyeur affiche la courbe de sa vitesse en fonction du temps. Sans aucun autre calcul, peut-on y lire l’accélération et la distance parcourue ?')}
   ${ttS('dec')}<p>Sur un diagramme vitesse-temps, un mouvement uniformément varié se traduit par une <b>droite inclinée</b> : montante s’il accélère, descendante s’il freine. La pente de cette droite est l’accélération, exactement comme la pente du diagramme déplacement-temps était la vitesse (chapitre 2.3).</p>
   <div class="figure">${ttGraph({x1:10,nx:5,y1:3,ny:3,h:180,xl:'temps (s)',yl:'vitesse (m/s)',area:[[0,0],[4,1.2],[4,0]],series:[{pts:[[0,0],[4,1.2],[10,1.2]]}],texts:[[2.6,0.25,'aire = 2,4 m'],[1.4,1.05,'pente = 0,3 m/s²',C_AC]],dots:[[4,1.2,C_RED,'1,2 m/s à 4 s']]})}<div class="figcap">Le démarrage du convoyeur : la pente donne l’accélération, l’aire du triangle la distance.</div></div>
   ${ttS('ret')}${ttRet('Les deux lectures d’un diagramme vitesse-temps : <b>la pente donne l’accélération</b> ; <b>l’aire sous la courbe donne la distance parcourue</b>. Elles valent pour tous les mouvements, uniformes ou variés.','pente = (v2 − v1) ÷ (t2 − t1)','aire d’un rectangle : v × t · aire d’un triangle : v × t ÷ 2')}
   ${ttAtt('Lis les valeurs sur les axes, avec leurs unités : la vitesse en m/s, le temps en s. Prends deux points bien lisibles de la droite.')}
   ${ttS('ex')}
   ${(v=>{ const t2=v.t1+v.dt, v2=v.v1+v.a*v.dt; return TX(5,'T5x13',1,`Sur ce diagramme vitesse-temps, on relève deux points de la droite. Calcule l’accélération.${ttGraph({x1:Math.ceil((t2+2)/2)*2,nx:5,y1:Math.ceil(v2+0.6),ny:4,h:170,xl:'temps (s)',yl:'vitesse (m/s)',series:[{pts:[[Math.max(0,v.t1-v.v1/v.a),Math.max(0,v.v1-v.a*v.t1)],[t2+1,v2+v.a]]}],dots:[[v.t1,v.v1,C_RED,`${v.t1} s ; ${n3(v.v1,1)} m/s`],[t2,v2,C_RED,`${t2} s ; ${n3(v2,1)} m/s`]]})}`,[{lbl:'a',unit:'m/s²',ans:v.a,err:[[v2/t2,'Prends la différence des vitesses et la différence des temps entre les deux points.']]}]); })(vx('T5x13',{t1:[2,3],dt:[4,5,6],v1:[0.6,0.9],a:[0.3,0.25,0.2]}))}
   ${ttS('ver')}
   ${(v=>TX(5,'T5x14',2,`<b>Défi.</b> Une navette démarre de l’arrêt et atteint ${n3(v.v,1)} m/s en ${v.t1} s, puis roule ${v.t2} s à cette vitesse. Calcule l’aire sous la courbe pour chaque partie : quelle distance la navette a-t-elle parcourue en tout ?${ttGraph({x1:v.t1+v.t2,nx:5,y1:Math.ceil(v.v+0.4),ny:4,h:170,xl:'temps (s)',yl:'vitesse (m/s)',area:[[0,0],[v.t1,v.v],[v.t1+v.t2,v.v],[v.t1+v.t2,0]],series:[{pts:[[0,0],[v.t1,v.v],[v.t1+v.t2,v.v]]}]})}`,[{lbl:'triangle',unit:'m',ans:v.v*v.t1/2,err:[[v.v*v.t1,'L’aire d’un triangle, c’est base × hauteur ÷ 2.']]},{lbl:'rectangle',unit:'m',ans:v.v*v.t2},{lbl:'distance totale',unit:'m',ans:v.v*v.t1/2+v.v*v.t2}]))(vx('T5x14',{v:[1.2,1.6,2,1.5],t1:[4,5,6],t2:[10,12,15]}))}`,
  mount:()=>{}},

 /* ---------------- Étape 6 ---------------- */
 {id:'T5f', sec:'Étape 6', t:'Le cycle d’une machine', quiz:['T5fq1','T5fq2'], ex:{keys:['T5x15','T5x16'], lbl:'Le cycle en trois phases'},
  body:()=>`${V('T5f','t35f-cycle','Le cycle d’une machine (0 min 46)')}${ttGoal('Je sais décomposer le cycle d’une machine en trois phases et calculer la distance totale.')}
   ${ttSit('Un aller du convoyeur','Le convoyeur démarre en 4 s jusqu’à 1,2 m/s, tourne 20 s à cette vitesse, puis s’arrête en 3 s. Quelle distance a parcourue la palette ?')}
   ${ttS('dec')}<div class="figure"><div id="T5fw"></div><div class="figcap">Règle les deux rampes et le régime établi : le tableau se remplit, et l’aire du trapèze donne la distance totale.</div></div>
   ${ttS('ret')}${ttRet('Presque tous les cycles industriels ont trois phases : un <b>démarrage</b>, un <b>régime établi</b> et un <b>freinage</b>. Sur le diagramme vitesse-temps, elles forment un <b>trapèze</b> : une montée oblique, un plateau horizontal, une descente oblique. Je calcule chaque phase sur sa ligne, puis j’additionne.')}
   ${tbl(['Phase','Durée','Vitesse','Accélération','Distance'],[['Démarrage','4 s','0 → 1,2 m/s','+ 0,3 m/s²','(0 + 1,2) ÷ 2 × 4 = 2,4 m'],['Régime établi','20 s','1,2 m/s','0','1,2 × 20 = 24 m'],['Freinage','3 s','1,2 → 0 m/s','− 0,4 m/s²','(1,2 + 0) ÷ 2 × 3 = 1,8 m'],['<b>Total</b>','<b>27 s</b>','','','<b>28,2 m</b>']])}
   ${terrain('Ce trapèze, c’est la forme que l’on programme dans un variateur de vitesse ou un automate : on y règle un temps de rampe de montée et un temps de rampe de descente. Trop courts, la charge glisse sur le convoyeur ou le pont roulant balance ; trop longs, on perd de la cadence. C’est un réglage que tout technicien de maintenance rencontre.')}
   ${ttAtt('Les démarrages réels n’ont pas une accélération parfaitement constante. On les approche par des phases uniformément variées : ça suffit largement pour dimensionner et pour comprendre.')}
   ${ttS('ex')}
   ${(v=>{ const d1=v.v/2*v.t1, d2=v.v*v.t2, d3=v.v/2*v.t3; return TX(5,'T5x15',1,`Un chariot accélère de 0 à ${n3(v.v,1)} m/s en ${v.t1} s, roule ${v.t2} s à cette vitesse, puis freine jusqu’à l’arrêt en ${v.t3} s. Calcule l’accélération et la distance de chaque phase, puis la distance totale et la durée totale.`,
     [{lbl:'a démarrage',unit:'m/s²',ans:v.v/v.t1},{lbl:'d démarrage',unit:'m',ans:d1,err:[[v.v*v.t1,E_VT]]},{lbl:'d régime',unit:'m',ans:d2},{lbl:'a freinage',unit:'m/s²',ans:-v.v/v.t3,err:[[v.v/v.t3,E_SIGNE]]},{lbl:'d freinage',unit:'m',ans:d3,err:[[v.v*v.t3,E_VT]]},{lbl:'distance totale',unit:'m',ans:d1+d2+d3},{lbl:'durée totale',unit:'s',ans:v.t1+v.t2+v.t3}]); })(vx('T5x15',{v:[1.6,1.2,2,0.8],t1:[4,5,8],t2:[10,12,15],t3:[2,4]}))}
   ${ttS('ver')}
   ${(v=>{ const t=2*v.d/v.v; return TX(5,'T5x16',2,`<b>Défi.</b> Un pont roulant se déplace à ${n3(v.v,1)} m/s. On veut qu’il s’arrête sur ${n3(v.d,2)} m. Quelle durée de rampe de descente faut-il régler ? Quelle accélération cela représente-t-il ?`,[{lbl:'t',unit:'s',ans:t,err:[[v.d/v.v,'Pendant le freinage, la vitesse moyenne n’est que (v + 0) ÷ 2 : t = d ÷ vitesse moyenne.']]},{lbl:'a',unit:'m/s²',ans:-v.v/t,err:[[v.v/t,E_SIGNE]]}]); })(vx('T5x16',{v:[0.5,0.4,0.6,0.8],d:[1,1.2,1.5,2]}))}`,
  mount:root=>ttCycle(box(root,'T5fw'))},

 /* ---------------- Synthèse ---------------- */
 {id:'T5g', sec:'Synthèse', t:'Tout le chapitre et un problème', quiz:[], ex:{keys:['T5p1'], lbl:'Problème de synthèse'},
  body:()=>`<p class="lead"><b>Le fil rouge :</b> l’accélération dit de combien la vitesse change à chaque seconde. Sur le diagramme vitesse-temps, c’est la pente ; la distance, c’est l’aire.</p>
   ${tbl(['Ce que je cherche','La relation','L’unité','Étape'],[['L’accélération','<b>a = (v − v0) ÷ t</b> ; au départ de l’arrêt : a = v ÷ t','m/s²','1 et 3'],['La vitesse finale','<b>v = v0 + a × t</b>','m/s','3'],['La durée','<b>t = (v − v0) ÷ a</b>','s','3'],['La distance pendant la variation','<b>d = (v0 + v) ÷ 2 × t</b>','m','4'],['La chute libre','<b>g = 9,81 m/s²</b>','m/s²','2'],['Sur un diagramme v-t','<b>pente = a</b> ; <b>aire = d</b>','','5 et 6']])}
   <div class="note bad"><b>Les quatre erreurs qui coûtent le plus</b>
    <ul style="margin:4px 0 0 18px"><li>Oublier le signe moins d’un freinage : la vitesse diminue, l’accélération est négative.</li><li>Écrire d = v × t pendant un démarrage : il faut la vitesse moyenne, (v0 + v) ÷ 2.</li><li>Laisser une vitesse en km/h : ÷ 3,6 pour des m/s.</li><li>Prendre g = 10 au lieu de 9,81.</li></ul></div>
   ${ttS('ver')}<p class="small muted">Chaque question utilise les résultats des précédentes.</p>
   ${(v=>{ const vs=v.V/3.6, a1=vs/v.t1, d1=vs/2*v.t1, t2=v.d2/vs, d3=vs/2*v.t3;
     return TX(5,'T5p1','P1',`<b>Le chariot filoguidé.</b> Dans l’atelier, un chariot automatique roule à ${n3(v.V,1)} km/h en régime établi. Il démarre de l’arrêt en ${v.t1} s, parcourt ${v.d2} m à vitesse constante, puis s’arrête en ${v.t3} s.<br>a) Mets la vitesse en m/s. b) Calcule l’accélération du démarrage. c) Calcule la distance du démarrage. d) Combien de temps dure le régime établi ? e) Calcule l’accélération du freinage. f) Quelle distance totale le chariot parcourt-il, et en combien de temps ?`,
       [{lbl:'a) v',unit:'m/s',ans:vs,err:[[v.V*3.6,'Pour passer des km/h aux m/s, on divise par 3,6.']]},{lbl:'b) a démarrage',unit:'m/s²',ans:a1,err:[[v.V/v.t1,E_KMH]]},{lbl:'c) d démarrage',unit:'m',ans:d1,err:[[vs*v.t1,E_VT]]},{lbl:'d) durée du régime',unit:'s',ans:t2},{lbl:'e) a freinage',unit:'m/s²',ans:-vs/v.t3,err:[[vs/v.t3,E_SIGNE]]},{lbl:'f) distance totale',unit:'m',ans:d1+v.d2+d3},{lbl:'f) durée totale',unit:'s',ans:v.t1+t2+v.t3}]); })(vx('T5p1',{V:[3.6,5.4,4.5,7.2],t1:[2,3,4],d2:[18,24,30],t3:[2,3]}))}`,
  mount:()=>{}},
 ]
});
})();
