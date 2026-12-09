/* =========================================================
   MÉCANIQUE 3e TT — Chapitre 2.4 : le mouvement circulaire uniforme
   D'après « 2.4 Le mouvement circulaire uniforme — tout ce qui tourne, en sept étapes » (v2, 24 novembre 2026) :
   le fil rouge « un tour = π × D », D en mètres, π = 3,14, la méthode des quatre cases.
   Une capsule par étape ; les valeurs des exercices sont propres à chaque élève (vx).
   ========================================================= */
(function(){
const box = (root, id) => root.querySelector('#'+id);
const fil = `<div class="note"><b>Le fil rouge de tout le chapitre</b>À chaque tour, le bord d’une pièce parcourt sa circonférence : <b>π × D</b>. Avec ça et le nombre de tours, tu peux tout calculer. Dans tout le chapitre : <b>π = 3,14</b>.</div>`;
const quatre = `<div class="note"><b>La méthode des quatre cases</b><b>1. Je convertis</b> : chaque valeur dans la bonne unité, avant tout le reste (le diamètre en mètres, la durée en minutes). C’est la case qu’on oublie, et c’est elle qui fait rater les calculs.<br><b>2. J’écris la relation</b>, sous la forme qui donne ce que je cherche.<br><b>3. Je calcule</b> : je remplace et je calcule ; je garde deux chiffres après la virgule.<br><b>4. Je réponds</b> : le résultat, avec son unité.</div>`;
const CRANS = '250 – 500 – 750 – 1 000 – 1 500 – 2 000';
const cranSous = n => [250,500,750,1000,1500,2000].filter(c=>c<=n).pop() || 250;
/* messages des erreurs fréquentes */
const E_MM = 'Tu as laissé le diamètre en millimètres : le résultat est mille fois trop grand. Mets D en mètres avant de calculer.';
const E_60 = 'Tu as oublié de diviser par 60 pour passer des minutes aux secondes.';
const E_X60 = 'Tu as multiplié par 60 au lieu de diviser.';
const E_R = 'Tu as pris le rayon pour le diamètre : D = 2 × r.';
const E_INV = 'C’est l’inverse : la grande poulie (ou la grande roue dentée) tourne le plus lentement.';

defTT(4, {
 Q:{
  T4aq1:{q:'Une meule tourne à 2 850 tr/min. Un point près de l’axe fait…',o:['moins de tours que le bord','le même nombre de tours que le bord','plus de tours que le bord'],g:1,e:'La vitesse de rotation appartient à la pièce entière : tous ses points font le même nombre de tours.',r:'T4a'},
  T4aq2:{q:'Un moteur tourne à 1 440 tr/min. Combien de tours fait-il en une seconde ?',o:['24','1 440','86 400'],g:0,e:'Une minute dure 60 secondes : 1 440 ÷ 60 = 24 tours par seconde.',r:'T4a'},
  T4bq1:{q:'Pour n’importe quel cercle, la circonférence divisée par le diamètre donne…',o:['environ 2','environ 3,14','le rayon'],g:1,e:'C’est le nombre π, qu’on prend égal à 3,14.',r:'T4b'},
  T4bq2:{q:'Une roue fait un tour en roulant, sans glisser. Elle avance de…',o:['son diamètre','son rayon','sa circonférence, π × D'],g:2,e:'Chaque point du bord touche le sol une fois : la roue avance d’une circonférence.',r:'T4b'},
  T4cq1:{q:'Sur une meule, un point situé à mi-rayon va…',o:['aussi vite que le bord','deux fois moins vite que le bord','deux fois plus vite que le bord'],g:1,e:'Il fait le même nombre de tours, mais sur un cercle deux fois plus petit.',r:'T4c'},
  T4cq2:{q:'v = π × D × n donne une vitesse en m/min si…',o:['D est en mm','D est en m et n en tr/min','n est en tr/s'],g:1,e:'D en mètres et n en tours par minute : la vitesse sort en mètres par minute. Pour des m/s, on divise par 60.',r:'T4c'},
  T4dq1:{q:'Dans le même métal, un gros foret doit tourner…',o:['plus vite qu’un petit','moins vite qu’un petit','à la même vitesse'],g:1,e:'À même n, son bord va plus vite (π × D × n). Pour garder la bonne Vc, il faut moins de tours.',r:'T4d'},
  T4dq2:{q:'Le calcul donne n = 820 tr/min. Les crans sont '+CRANS+'. Tu règles…',o:['1 000','750','500'],g:1,e:'On prend toujours le cran juste en dessous du résultat : 750.',r:'T4d'},
  T4eq1:{q:'Un élève écrit : « le moteur tourne à 1 500 tr/min, donc ω = 1 500 rad/s ». Qu’est-ce qui ne va pas ?',o:['Rien','Il confond n et ω : 1 500 tr/min, c’est 157 rad/s','Il fallait multiplier par 60'],g:1,e:'ω = 1 500 ÷ 60 × 6,28 = 157 rad/s. L’unité dit de quoi on parle.',r:'T4e'},
  T4eq2:{q:'Un quart de tour vaut…',o:['1,57 rad','6,28 rad','90 rad'],g:0,e:'Un tour = 6,28 rad, donc un quart : 6,28 ÷ 4 = 1,57 rad.',r:'T4e'},
  T4fq1:{q:'Une courroie relie une petite poulie et une grande. Laquelle tourne le plus vite ?',o:['La petite','La grande','Les deux à la même vitesse'],g:0,e:'La courroie va à la même vitesse sur les deux : la petite doit faire plus de tours pour la suivre.',r:'T4f'},
  T4fq2:{q:'i = n2 ÷ n1 = 0,5. La transmission est…',o:['un multiplicateur','un réducteur','sans effet'],g:1,e:'i < 1 : la sortie tourne moins vite que l’entrée, c’est un réducteur.',r:'T4f'},
  T4gq1:{q:'Une meule tourne à 2 850 tr/min. Laquelle de ces valeurs décrit-elle la même rotation ?',o:['2 850 rad/s','298 rad/s','47,5 rad/s'],g:1,e:'ω = 2 850 ÷ 60 × 6,28 ≈ 298 rad/s. 47,5, ce sont des tours par seconde.',r:'T4g'},
 },
 prereq:[
  {t:'Je sais calculer une vitesse de rotation en tr/min.', cap:'T4a'},
  {t:'Je sais calculer la circonférence, à partir du diamètre ou du rayon.', cap:'T4b'},
  {t:'Je sais calculer la vitesse du bord d’une pièce, en m/min et en m/s, et expliquer pourquoi le bord va plus vite que le milieu.', cap:'T4c'},
  {t:'Je sais lire une vitesse de coupe dans le tableau, calculer les tours à régler et lire un abaque.', cap:'T4d'},
  {t:'Je sais convertir un angle en tours, en degrés et en radians, et calculer ω.', cap:'T4e'},
  {t:'Je sais calculer la vitesse de sortie d’une transmission et dire si elle réduit ou multiplie.', cap:'T4f'},
  {t:'Je sais décrire une même rotation dans les quatre unités : n, ω, Vc et v.', cap:'T4g'},
 ],
 controle:[['Pourquoi le bord d’une meule va-t-il plus vite que le milieu ?','T4c'],['Comment choisit-on le cran de la perceuse ?','T4d'],['Pourquoi la grande poulie tourne-t-elle moins vite ?','T4f']],
 caps:[

 /* ---------------- Étape 1 ---------------- */
 {id:'T4a', sec:'Étape 1', t:'Compter les tours', quiz:['T4aq1','T4aq2'], ex:{keys:['T4x1','T4x2','T4x3','T4x4'], lbl:'Vitesse de rotation'},
  body:()=>`${window.capVideo('videos/t34a-tours/capsule.mp4','Compter les tours (0 min 57)',1)}<p class="lead">Une meule, une poulie, une roue de vélo, un foret : tout ce qui tourne obéit aux mêmes règles. Ce chapitre les construit une par une, en sept étapes. Le mouvement est <b>circulaire uniforme</b> quand la pièce tourne exactement du même angle à chaque seconde : un moteur, une meule, une broche <b>en régime établi</b>. Au démarrage et à l’arrêt, la vitesse change : le mouvement est varié, et les calculs de ce chapitre ne s’y appliquent pas.</p>
   ${fil}${quatre}
   ${ttGoal('Je sais ce qu’est une vitesse de rotation et je sais la calculer.')}
   ${ttSit('Une roue de vélo à l’envers','Retourne un vélo et fais tourner la roue avant. Combien de tours fait-elle en une minute ? Ce nombre, c’est sa vitesse de rotation. Sur toutes les plaques de moteurs de l’atelier, tu le liras suivi de « tr/min ».')}
   ${ttS('dec')}<div class="figure"><div id="T4aw"></div></div>
   ${ttS('ret')}${ttRet('La vitesse de rotation n, c’est le nombre de tours par minute. Tous les points d’une pièce qui tourne font le même nombre de tours : le bord comme le milieu.','n = nombre de tours ÷ durée en minutes','n en tr/min')}
   ${tbl(['Ce qui tourne','Vitesse de rotation courante'],[['Moteur asynchrone 4 pôles','≈ 1 450 tr/min'],['Moteur asynchrone 2 pôles','≈ 2 850 tr/min'],['Touret à meuler','2 850 tr/min'],['Perceuse à colonne, broche','250 à 2 500 tr/min selon le réglage'],['Tour parallèle, broche','40 à 2 000 tr/min']])}
   ${ttAtt('Si la durée est en secondes, mets-la d’abord en minutes : 30 s = 0,5 min. Et pour avoir des tours par seconde, divise les tours par minute par 60.')}
   ${ttGuide('une perceuse fait 1 200 tours en 2 minutes.','La durée est déjà en minutes : 2 min.','n = nombre de tours ÷ durée','n = 1 200 ÷ 2 = 600','n = 600 tr/min')}
   ${ttS('ex')}
   ${(v=>TX(4,'T4x1',1,`Un ventilateur fait ${n3(v.T,0)} tours en ${v.m} minutes. Calcule sa vitesse de rotation.`,[{lbl:'n',unit:'tr/min',ans:v.T/v.m}]))(vx('T4x1',{T:[4500,3600,5400,6000],m:[3,2,4]}))}
   ${(v=>TX(4,'T4x2',2,`Le tambour d’une machine à laver fait ${v.T} tours en ${v.s} secondes. Calcule sa vitesse de rotation.`,[{lbl:'n',unit:'tr/min',ans:v.T/(v.s/60),err:[[v.T/v.s,'Tu as divisé par des secondes : tu obtiens des tours par seconde. Mets d’abord la durée en minutes.']]}]))(vx('T4x2',{T:[400,300,500,600],s:[30,20,40]}))}
   ${(v=>TX(4,'T4x3',3,`Un moteur tourne à ${n3(v.n,0)} tr/min. Combien de tours fait-il en ${v.m} minutes ? Et en une seconde ?`,[{lbl:`tours en ${v.m} min`,unit:'tours',ans:v.n*v.m},{lbl:'tours en 1 s',unit:'tours',ans:v.n/60,err:[[v.n*60,E_X60]]}]))(vx('T4x3',{n:[1440,960,2880,1500],m:[5,3,4]}))}
   ${ttS('ver')}
   ${(v=>TX(4,'T4x4',4,`<b>Défi.</b> Un tambour de convoyeur tourne à ${v.n} tr/min. Combien de minutes lui faut-il pour faire ${v.T} tours ?`,[{lbl:'durée',unit:'min',ans:v.T/v.n,err:[[v.T*v.n,'Tu as multiplié : la durée, c’est le nombre de tours divisé par la vitesse.']]}]))(vx('T4x4',{n:[15,12,20,24],T:[240,180,300,360]}))}`,
  mount:root=>ttTours(box(root,'T4aw'))},

 /* ---------------- Étape 2 ---------------- */
 {id:'T4b', sec:'Étape 2', t:'La circonférence', quiz:['T4bq1','T4bq2'], ex:{keys:['T4x5','T4x6','T4x7'], lbl:'Circonférence'},
  body:()=>`${window.capVideo('videos/t34b-circonference/capsule.mp4','La circonférence (0 min 51)',1)}${ttGoal('Je sais calculer la circonférence d’une pièce, c’est-à-dire la longueur d’un tour.')}
   ${ttSit('Combien de fois le diamètre ?','Une roue fait un tour complet. La longueur de sa trace au sol, c’est la circonférence C. Combien de fois le diamètre tient-il dans cette trace ?')}
   ${ttS('dec')}<div class="figure"><div id="T4bw"></div><div class="figcap">Change le diamètre et refais un tour : trace ÷ D donne toujours le même nombre.</div></div>
   <p>Quel que soit le diamètre, la trace divisée par D donne toujours un peu plus de 3. Ce nombre a un nom : <b>π</b>. Il ne tombe jamais juste (3,14159…) ; on l’arrondit à 3,14.</p>
   ${ttS('ret')}${ttRet('La circonférence, c’est la longueur d’un tour : π fois le diamètre.','circonférence = π × D','C et D dans la même unité')}
   ${ttAtt('Si on te donne le rayon r, le diamètre vaut le double : D = 2 × r.')}
   ${ttGuide('une roue de vélo mesure 0,70 m de diamètre.','D = 0,70 m, déjà en mètres','circonférence = π × D','3,14 × 0,70 = 2,198','La circonférence vaut 2,20 m : à chaque tour, la roue avance de 2,20 m.')}
   ${ttS('ex')}
   ${(v=>TX(4,'T4x5',1,`Une poulie mesure ${v.D} mm de diamètre. Calcule sa circonférence en mètres.`,[{lbl:'circonférence',unit:'m',ans:PI3*v.D/1000,err:[[PI3*v.D,'Tu as laissé le résultat en millimètres : la question le demande en mètres.']]}]))(vx('T4x5',{D:[200,160,250,315,150]}))}
   ${(v=>TX(4,'T4x6',2,`Un disque a un rayon de ${v.r} mm. Calcule sa circonférence en millimètres.`,[{lbl:'circonférence',unit:'mm',ans:PI3*2*v.r,err:[[PI3*v.r,E_R]]}]))(vx('T4x6',{r:[50,40,75,60]}))}
   ${ttS('ver')}
   ${(v=>{ const C=PI3*v.D; return TX(4,'T4x7',3,`<b>Défi.</b> Une roue avance de ${n3(C,3)} m à chaque tour. Quel est son diamètre ? Combien de tours fait-elle pour avancer de ${n3(C*v.k,1)} m ?`,[{lbl:'D',unit:'m',ans:v.D},{lbl:'nombre de tours',unit:'tours',ans:v.k}]); })(vx('T4x7',{D:[0.5,0.6,0.7,0.4],k:[100,50,200]}))}`,
  mount:root=>ttRoue(box(root,'T4bw'))},

 /* ---------------- Étape 3 ---------------- */
 {id:'T4c', sec:'Étape 3', t:'La vitesse du bord', quiz:['T4cq1','T4cq2'], ex:{keys:['T4x8','T4x9','T4x10','T4x11'], lbl:'Vitesse circonférentielle'},
  body:()=>`${window.capVideo('videos/t34c-bord/capsule.mp4','La vitesse du bord (1 min 04)',1)}${ttGoal('Je sais calculer la vitesse d’un point du bord d’une pièce qui tourne, en m/min et en m/s.')}
   ${ttSit('De tête','Ta roue de vélo avance de 2,20 m à chaque tour (étape 2). Elle fait 200 tours par minute. De combien avance-t-elle en une minute ? Réponds de tête avant de continuer.')}
   <p>Tu viens de multiplier la circonférence par le nombre de tours par minute : tu obtiens des mètres par minute. C’est la vitesse du bord, la <b>vitesse circonférentielle</b> v. C’est la vitesse qu’aurait un point du bord s’il se détachait : sur un touret, les étincelles partent tout droit, à cette vitesse.</p>
   ${ttS('dec')}<div class="figure"><div id="T4cw"></div><div class="figcap">Déplace le point bleu vers l’axe : il fait le même nombre de tours, mais il va moins vite.</div></div>
   ${ttS('ret')}${ttRet('La vitesse du bord, c’est la circonférence multipliée par le nombre de tours par minute.','v = π × D × n','D en mètres · n en tr/min · v en m/min · en m/s : je divise par 60')}
   ${ttRet('Tous les points font le même nombre de tours, mais plus un point est loin de l’axe, plus il va vite. Un point deux fois plus loin va deux fois plus vite. Sur l’axe, il ne bouge pas.')}
   ${ttGuide('le vélo : roue de 0,70 m, 200 tr/min.','D = 0,70 m, n = 200 tr/min','v = π × D × n','3,14 × 0,70 × 200 = 439,6 m/min ; 439,6 ÷ 60 = 7,33','v = 439,6 m/min, soit 7,33 m/s')}
   ${ttS('ex')}
   ${(v=>{ const vm=PI3*v.D*v.n; return TX(4,'T4x8',1,`Une poulie de ${n3(v.D,2)} m de diamètre tourne à ${v.n} tr/min. Calcule la vitesse de son bord en m/min, puis en m/s.`,[{lbl:'v',unit:'m/min',ans:vm},{lbl:'v',unit:'m/s',ans:vm/60,err:[[vm,E_60],[vm*60,E_X60]]}]); })(vx('T4x8',{D:[0.25,0.2,0.3,0.16],n:[600,500,900,750]}))}
   ${(v=>{ const vs=PI3*v.D/1000*v.n/60; return TX(4,'T4x9',2,`Le tambour d’un convoyeur mesure ${v.D} mm de diamètre et tourne à ${v.n} tr/min. À quelle vitesse avance le tapis, en m/s ?`,[{lbl:'v du tapis',unit:'m/s',ans:vs,err:[[vs*1000,E_MM],[vs*60,E_60]]}]); })(vx('T4x9',{D:[400,320,500,250],n:[60,45,75,90]}))}
   ${(v=>{ const vs=PI3*v.D/1000*v.n/60; return TX(4,'T4x10',3,`Une meule de ${v.D} mm tourne à ${n3(v.n,0)} tr/min. Calcule la vitesse de son bord en m/s. Elle porte l’inscription « 35 m/s maximum » : peut-on l’utiliser ? Réponds dans la case 4.`,[{lbl:'v du bord',unit:'m/s',ans:vs,err:[[vs*1000,E_MM],[vs*60,E_60]]}],{ok:vs<=35?'Oui : la vitesse du bord reste sous les 35 m/s.':'Non : la vitesse du bord dépasse 35 m/s, la meule risque d’éclater.'}); })(vx('T4x10',{D:[180,200,150,250],n:[3000,2850,3600]}))}
   ${ttS('ver')}
   ${(v=>{ const vm=PI3*v.D*v.n; return TX(4,'T4x11',4,`<b>Défi.</b> Un tapis roulant avance à ${n3(vm,2)} m/min. Son tambour mesure ${n3(v.D,2)} m de diamètre. À combien de tours par minute tourne le tambour ?`,[{lbl:'n',unit:'tr/min',ans:v.n,err:[[vm*PI3*v.D,'Tu as multiplié par π × D : ici, on cherche n, donc n = v ÷ (π × D).']]}]); })(vx('T4x11',{D:[0.3,0.25,0.4,0.2],n:[60,72,45,80]}))}`,
  mount:root=>ttDisque(box(root,'T4cw'))},

 /* ---------------- Étape 4 ---------------- */
 {id:'T4d', sec:'Étape 4', t:'La vitesse de coupe', quiz:['T4dq1','T4dq2'], ex:{keys:['T4x12','T4x13','T4x14','T4x15'], lbl:'Vitesse de coupe et réglage'},
  body:()=>`${window.capVideo('videos/t34-coupe/capsule.mp4','La vitesse de coupe (1 min 08)',1)}${ttGoal('Je sais trouver dans un tableau la vitesse de coupe d’une matière, calculer la vitesse de rotation à régler, et lire un abaque.')}
   ${ttSit('Un foret qui bleuit','Quand un foret perce, son arête frotte sur la matière à une certaine vitesse. Trop vite, l’outil chauffe, bleuit et s’abîme. Trop lentement, on perd du temps. Comment choisir le bon réglage de la perceuse ?')}
   <p>Cette vitesse, c’est la vitesse du bord que tu sais déjà calculer. On l’appelle la <b>vitesse de coupe</b>, Vc, et à l’atelier on l’exprime en m/min. Sur une perceuse, D est le diamètre du foret. Sur un tour, D est le diamètre de la pièce.</p>
   ${ttS('dec')}<div class="figure"><div id="T4dw"></div><div class="figcap">Choisis la matière et le foret, puis le cran. Essaie un gros foret avec un cran élevé.</div></div>
   ${ttS('ret')}${ttRet('La vitesse de coupe, c’est la vitesse du bord, en m/min. On ne la calcule pas : on la lit dans un tableau, selon la matière usinée et la matière de l’outil.','Vc = π × D × n','D en mètres · n en tr/min · Vc en m/min')}
   <div class="scroll-x">${tbl(['Matière usinée','Vc (outil HSS)'],TT_VC.map(([m,a,b])=>[m,`${a} à ${b} m/min`]))}</div>
   <p class="small muted">Un outil en carbure supporte des vitesses trois à quatre fois plus élevées : un catalogue donne toujours la matière de l’outil avec la vitesse de coupe.</p>
   ${ttRet('On lit Vc dans le tableau, puis on calcule les tours à régler. Sur la machine, on choisit le cran <b>juste en dessous</b> du résultat.','n = Vc ÷ (π × D)','D en mètres')}
   ${ttGuide('percer de l’acier doux avec un foret de 10 mm (crans '+CRANS+').','D = 10 mm = 0,01 m ; acier doux : Vc = 25 m/min','n = Vc ÷ (π × D)','25 ÷ (3,14 × 0,01) = 796','n = 796 tr/min : je règle le cran de 750 tr/min')}
   ${ttAtt('Dans d’autres documents, tu verras Vc = π × D × n ÷ 1 000, avec D en millimètres. C’est le même calcul : le ÷ 1 000 fait la conversion des mm en m à ta place. Si tu convertis d’abord, comme ici, tu n’en as pas besoin.')}
   <h3>L’abaque : le calcul déjà fait</h3>
   <p>Un abaque remplace le calcul. Chaque courbe correspond à une vitesse de coupe. On entre par le diamètre, on monte jusqu’à la bonne courbe, et on lit la vitesse de rotation à gauche. La lecture est approchée, mais suffisante pour régler la machine.</p>
   <div class="figure"><div id="T4dab"></div></div>
   ${ttS('ex')}
   ${(v=>{ const vc=PI3*v.D/1000*v.n; return TX(4,'T4x12',1,`Sur le tour, on usine une barre d’acier doux de ${v.D} mm de diamètre à ${v.n} tr/min. Calcule la vitesse de coupe. Est-elle dans la plage de l’acier doux (25 à 30 m/min) ? Réponds dans la case 4.`,[{lbl:'Vc',unit:'m/min',ans:vc,err:[[vc*1000,E_MM]]}],{ok:vc>30?'Elle est trop élevée pour l’acier doux : il faut moins de tours.':vc<25?'Elle est un peu faible pour l’acier doux.':'Elle est dans la plage de l’acier doux.'}); })(vx('T4x12',{D:[50,40,60,80],n:[600,200,150,100]}))}
   ${(v=>{ const n=v.Vc/(PI3*v.D/1000); return TX(4,'T4x13',2,`On perce de l’aluminium avec un foret de ${v.D} mm, à Vc = ${v.Vc} m/min. Calcule la vitesse de rotation. La perceuse monte au maximum à 2 000 tr/min : que règles-tu ?`,[{lbl:'n calculé',unit:'tr/min',ans:n,err:[[n/1000,E_MM]]},{lbl:'réglage',unit:'tr/min',ans:Math.min(2000,cranSous(n)),tol:0.001,hint:'Le calcul dépasse ce que la machine sait faire : on règle le plus haut cran possible.'}]); })(vx('T4x13',{D:[8,6,10],Vc:[80,70,90]}))}
   ${(v=>{ const n=v.Vc/(PI3*v.D/1000); return TX(4,'T4x14',3,`On perce de l’acier inoxydable avec un foret de ${v.D} mm, à Vc = ${v.Vc} m/min. Calcule n et choisis le cran (${CRANS}).`,[{lbl:'n calculé',unit:'tr/min',ans:n,err:[[n/1000,E_MM]]},{lbl:'cran',unit:'tr/min',ans:cranSous(n),tol:0.001,hint:'On prend le cran juste en dessous du calcul.'}]); })(vx('T4x14',{D:[8,10,12,6],Vc:[12,15]}))}
   ${ttS('ver')}
   ${(v=>{ const vc=PI3*v.D/1000*v.n; return TX(4,'T4x15',4,`<b>Défi.</b> Un élève perce un trou de ${v.D} mm dans de l’acier doux en gardant le réglage du foret précédent, ${v.n} tr/min. Calcule la vitesse de coupe obtenue. Que va-t-il arriver au foret ? Réponds dans la case 4.`,[{lbl:'Vc',unit:'m/min',ans:vc,err:[[vc*1000,E_MM]]}],{ok:'Bien plus que les 25 à 30 m/min de l’acier doux : le foret chauffe, bleuit et s’abîme en une passe.'}); })(vx('T4x15',{D:[20,16,18],n:[750,1000]}))}`,
  mount:root=>{ ttPerceuse(box(root,'T4dw')); ttAbaque(box(root,'T4dab')); }},

 /* ---------------- Étape 5 ---------------- */
 {id:'T4e', sec:'Étape 5', t:'Les angles et la vitesse angulaire', quiz:['T4eq1','T4eq2'], ex:{keys:['T4e_ang','T4x16','T4x17','T4x18'], lbl:'Radians et ω'},
  body:()=>`${window.capVideo('videos/t34e-angulaire/capsule.mp4','Les angles et la vitesse angulaire (1 min 11)',1)}${ttGoal('Je sais passer des tours aux degrés et aux radians, et calculer une vitesse angulaire.')}
   ${ttSit('Une troisième façon de mesurer un angle','Tu connais le tour et le degré (un tour = 360°). Les formules des machines en utilisent une troisième : le radian. Pose un morceau de ficelle aussi long que le rayon le long du bord d’un cercle : l’angle qu’il découpe vaut 1 radian. Combien en faut-il pour faire le tour ?')}
   ${ttS('dec')}<div class="figure"><div id="T4ew"></div><div class="figcap">Fais tourner l’angle : dans un tour, on place un peu plus de six rayons, 2 × π = 6,28.</div></div>
   ${ttS('ret')}${ttRet('Un tour, trois façons de le dire.','1 tour = 360° = 6,28 rad')}
   <p>Avec le radian, la longueur d’un arc s’obtient par une simple multiplication : <b>arc = angle × rayon</b>. C’est pour cela que les formules de rotation utilisent le radian, jamais les degrés.</p>
   ${ttRet('La vitesse angulaire ω (oméga), c’est l’angle balayé en une seconde. D’abord les tours par seconde, puis × 6,28, parce qu’un tour vaut 6,28 rad.','ω = n ÷ 60 × 6,28','n en tr/min · ω en rad/s')}
   ${ttRet('Un point situé à r mètres de l’axe parcourt ω × r mètres par seconde. C’est une autre façon de trouver la vitesse du bord, et elle donne le même résultat.','v = ω × r','r en m · v en m/s')}
   ${ttAtt('Pour convertir, passe toujours par le tour : 90°, c’est un quart de tour, donc 6,28 ÷ 4 = 1,57 rad. Vérifie aussi le mode de ta calculatrice : DEG pour les degrés, RAD pour les radians. Et n et ω ne sont pas les mêmes nombres : 1 500 tr/min, c’est 157 rad/s, pas 1 500.')}
   ${ttGuide('un moteur tourne à 1 500 tr/min.','n = 1 500 tr/min','ω = n ÷ 60 × 6,28','1 500 ÷ 60 = 25 tours par seconde ; 25 × 6,28 = 157','ω = 157 rad/s')}
   ${ttS('ex')}
   <div class="figure exw" id="T4e_ang"></div>
   ${(v=>{ const w=v.n/60*6.28; return TX(4,'T4x16',1,`Un moteur tourne à ${n3(v.n,0)} tr/min. Calcule sa vitesse angulaire.`,[{lbl:'ω',unit:'rad/s',ans:w,err:[[v.n,'Tu confonds n et ω : 1 tr/min n’est pas 1 rad/s.'],[v.n*6.28,E_60],[v.n*60*6.28,E_X60]]}]); })(vx('T4x16',{n:[3000,1440,1500,2850,960]}))}
   ${(v=>{ const n=v.w/6.28*60; return TX(4,'T4x17',2,`Une vitesse angulaire vaut ${n3(v.w,1)} rad/s. Combien de tours par minute ?`,[{lbl:'n',unit:'tr/min',ans:n,err:[[v.w/6.28,'Tu as les tours par seconde : il faut encore multiplier par 60.']]}]); })(vx('T4x17',{w:[314,157,94.2,251.2]}))}
   ${ttS('ver')}
   ${(v=>{ const w=v.n/60*6.28; return TX(4,'T4x18',3,`<b>Défi.</b> Un disque de ${n3(v.r,2)} m de rayon tourne à ${v.n} tr/min. Calcule sa vitesse angulaire, puis la vitesse de son bord en m/s avec v = ω × r. Vérifie avec la méthode de l’étape 3.`,[{lbl:'ω',unit:'rad/s',ans:w},{lbl:'v',unit:'m/s',ans:w*v.r,err:[[w*2*v.r,'Avec v = ω × r, on prend le rayon, pas le diamètre.']]}]); })(vx('T4x18',{r:[0.15,0.1,0.2,0.12],n:[600,900,450]}))}`,
  mount:root=>{ ttRadian(box(root,'T4ew'));
    (v=>mountDrillW(box(root,'T4e_ang'),'T4e_ang',{intro:'Complète : un tour = 360° = 6,28 rad. Passe toujours par le tour.',rows:[
      {q:`${v.a} tour${v.a>1?'s':''} en degrés`,unit:'°',ans:v.a*360},{q:`${v.b} tour en radians`,unit:'rad',ans:v.b*6.28},{q:`${v.c}° en radians`,unit:'rad',ans:v.c/360*6.28},{q:`${n3(v.d*6.28,2)} rad en tours`,unit:'tours',ans:v.d}],ok:'Juste : tu passes d’une unité à l’autre en passant par le tour.'}))(vx('T4e_ang',{a:[2,3,1.5],b:[0.5,0.25,2],c:[90,180,45,270],d:[2,3,4]})); }},

 /* ---------------- Étape 6 ---------------- */
 {id:'T4f', sec:'Étape 6', t:'Les transmissions', quiz:['T4fq1','T4fq2'], ex:{keys:['T4x19','T4x20','T4x21','T4f_i','T4x22'], lbl:'Poulies, engrenages, rapport'},
  body:()=>`${window.capVideo('videos/t34f-transmission/capsule.mp4','Les transmissions (1 min 02)',1)}${ttGoal('Je sais calculer la vitesse de sortie d’une transmission par courroie, par chaîne ou par engrenages, et dire si elle réduit ou multiplie.')}
   ${ttSit('Petite et grande poulie','Une courroie relie une petite poulie et une grande. La courroie ne s’étire pas et ne glisse pas : elle avance à la même vitesse sur les deux. Laquelle des deux poulies doit tourner le plus vite pour la suivre ?')}
   <p>Une transmission relie deux arbres. L’arbre <b>menant</b> reçoit le mouvement du moteur : sa vitesse est n1. L’arbre <b>mené</b> est entraîné : sa vitesse est n2. Courroie, chaîne ou engrenages, le principe est le même : au point de contact, la vitesse est la même des deux côtés.</p>
   ${ttS('dec')}<div class="figure"><div id="T4fw"></div><div class="figcap">Change les diamètres (ou les dents) : la petite tourne vite, la grande lentement.</div></div>
   ${ttS('ret')}
   <p>La vitesse de la courroie, c’est la vitesse du bord de chaque poulie : π × D1 × n1 d’un côté, π × D2 × n2 de l’autre. Elles sont égales, et on peut enlever π des deux côtés.</p>
   ${ttRet('Ce qui est grand tourne lentement.','n1 × D1 = n2 × D2','1 : la poulie menante (le moteur) · 2 : la poulie menée')}
   ${ttRet('Pour les engrenages et les chaînes, on compte les dents Z : au point de contact, il passe autant de dents d’un côté que de l’autre.','n1 × Z1 = n2 × Z2')}
   ${ttRet('Le rapport de transmission compare les deux vitesses. i < 1 : réducteur. i > 1 : multiplicateur. i = 1 : rien ne change.','i = n2 ÷ n1')}
   ${ttGuide('n1 = 1 440 tr/min, D1 = 100 mm, D2 = 300 mm.','D1 et D2 dans la même unité : rien à convertir','n2 = n1 × D1 ÷ D2 ; i = n2 ÷ n1','1 440 × 100 ÷ 300 = 480 ; 480 ÷ 1 440 = 0,33','n2 = 480 tr/min, i = 0,33 : c’est un réducteur')}
   ${ttS('ex')}
   ${(v=>{ const n2=v.n1*v.z1/v.z2; return TX(4,'T4x19',1,`Un pignon de ${v.z1} dents tourne à ${v.n1} tr/min et entraîne une roue de ${v.z2} dents. Calcule n2 et le rapport i.`,[{lbl:'n2',unit:'tr/min',ans:n2,err:[[v.n1*v.z2/v.z1,E_INV]]},{lbl:'i',unit:'',ans:n2/v.n1}]); })(vx('T4x19',{z1:[12,15,20],n1:[900,1200,1500],z2:[24,45,60]}))}
   ${(v=>{ const n2=v.n1*v.d1/v.d2; return TX(4,'T4x20',2,`Un moteur à ${n3(v.n1,0)} tr/min porte une poulie de ${v.d1} mm ; la poulie menée mesure ${v.d2} mm. Calcule n2 et i.`,[{lbl:'n2',unit:'tr/min',ans:n2,err:[[v.n1*v.d2/v.d1,E_INV]]},{lbl:'i',unit:'',ans:n2/v.n1}]); })(vx('T4x20',{n1:[1450,1440,960],d1:[120,100,150],d2:[240,300,250]}))}
   ${(v=>{ const d2=v.n1*v.d1/v.n2; return TX(4,'T4x21',3,`On veut faire tourner une broche à ${v.n2} tr/min avec un moteur à ${n3(v.n1,0)} tr/min. La poulie du moteur mesure ${v.d1} mm. Quel diamètre faut-il pour la poulie de la broche ?`,[{lbl:'D2',unit:'mm',ans:d2,err:[[v.n2*v.d1/v.n1,E_INV]]}]); })(vx('T4x21',{n2:[500,750,600],n1:[1500,1440],d1:[80,60,100]}))}
   <div class="figure exw" id="T4f_ibox"></div>
   ${ttS('ver')}
   ${(v=>{ const n2=v.p*v.z1/v.z2; return TX(4,'T4x22',5,`<b>Défi.</b> Un vélo a un plateau de ${v.z1} dents et un pignon de ${v.z2} dents. Le cycliste pédale à ${v.p} tr/min. À quelle vitesse tourne la roue arrière ? Calcule i.`,[{lbl:'n de la roue',unit:'tr/min',ans:n2,err:[[v.p*v.z2/v.z1,'Le plateau est menant, le pignon est mené : n2 = n1 × Z1 ÷ Z2.']]},{lbl:'i',unit:'',ans:v.z1/v.z2}],{ok:'i > 1 : la chaîne du vélo est un multiplicateur.'}); })(vx('T4x22',{z1:[36,48,42],z2:[18,16,14],p:[70,80,60]}))}`,
  mount:root=>{ ttTransmission(box(root,'T4fw'));
    mountSortW(box(root,'T4f_ibox'),'T4f_i',{cats:[['r','Réducteur'],['m','Multiplicateur'],['n','Rien ne change']],items:[['i = 0,25','r'],['i = 3','m'],['i = 1','n'],['i = 0,5','r'],['i = 2,5','m'],['Pignon de 20 dents qui mène une roue de 60 dents','r'],['Grande poulie menante, petite poulie menée','m'],['Deux poulies de même diamètre','n']],intro:'Pour chaque rapport ou chaque montage, dis ce que fait la transmission.',ok:'Juste : i < 1 réduit, i > 1 multiplie.'}); }},

 /* ---------------- Étape 7 ---------------- */
 {id:'T4g', sec:'Étape 7', t:'Une rotation, quatre unités', quiz:['T4gq1'], ex:{keys:['T4x23','T4x24'], lbl:'n, ω, Vc, v'},
  body:()=>`${window.capVideo('videos/t34g-unites/capsule.mp4','Une rotation, quatre unités (1 min 15)',1)}${ttGoal('Je sais décrire une même rotation dans les quatre unités du chapitre.')}
   ${ttSit('La même meule, quatre nombres','Une meule de 200 mm tourne à 2 850 tr/min. Le moteur dit 2 850, la formule dit 298, le tableau de coupe dit 1 790, la sécurité dit 29,8. Qui a raison ?')}
   ${ttS('dec')}<div class="figure"><div id="T4gw"></div><div class="figcap">Une seule rotation, quatre façons de la dire : elles changent toutes ensemble.</div></div>
   ${ttS('ret')}
   ${tbl(['Grandeur','Unité','Ce qu’elle dit','Comment je l’obtiens'],[['<b>n</b>','tr/min','combien de tours la pièce fait par minute','la plaque, ou n = tours ÷ minutes'],['<b>ω</b>','rad/s','quel angle la pièce balaie par seconde','n ÷ 60 × 6,28'],['<b>Vc</b>','m/min','la vitesse du bord, en unités d’atelier','π × D × n, D en m'],['<b>v</b>','m/s','la vitesse du bord, en unités de base','Vc ÷ 60']])}
   ${ttRet('Tous ont raison : ce sont quatre descriptions de la même rotation. Écris toujours l’unité, c’est elle qui dit de quoi tu parles.')}
   ${ttGuide('une meule de 200 mm tourne à 2 850 tr/min.','D = 200 mm = 0,2 m','ω = n ÷ 60 × 6,28 ; Vc = π × D × n ; v = Vc ÷ 60','2 850 ÷ 60 × 6,28 = 298,3 ; 3,14 × 0,2 × 2 850 = 1 789,8 ; 1 789,8 ÷ 60 = 29,8','ω = 298,3 rad/s ; Vc = 1 789,8 m/min ; v = 29,8 m/s')}
   ${ttS('ex')}
   ${(v=>{ const vc=PI3*v.D/1000*v.n; return TX(4,'T4x23',1,`Un foret de ${v.D} mm tourne à ${n3(v.n,0)} tr/min. Calcule ω, Vc et v.`,[{lbl:'ω',unit:'rad/s',ans:v.n/60*6.28,err:[[v.n,'Tu confonds n et ω.']]},{lbl:'Vc',unit:'m/min',ans:vc,err:[[vc*1000,E_MM]]},{lbl:'v',unit:'m/s',ans:vc/60,err:[[vc,E_60]]}]); })(vx('T4x23',{D:[10,8,12,6],n:[1000,1200,800,1500]}))}
   ${ttS('ver')}
   ${(v=>{ const vs=v.V/3.6, n=vs*60/(PI3*v.D); return TX(4,'T4x24',2,`<b>Défi.</b> Une voiture roule à ${v.V} km/h. Ses roues mesurent ${n3(v.D,2)} m de diamètre. À combien de tours par minute tournent-elles ?`,[{lbl:'n',unit:'tr/min',ans:n,err:[[n/60,'Tu as des tours par seconde : il faut encore multiplier par 60.'],[v.V*1000/60/(PI3*v.D)*3.6,'Convertis d’abord les km/h en m/s (÷ 3,6) ou en m/min.']]}],{tip:'Commence par mettre la vitesse en m/min : km/h × 1 000 ÷ 60.'}); })(vx('T4x24',{V:[90,72,108,54],D:[0.68,0.6,0.64]}))}`,
  mount:root=>ttDisque(box(root,'T4gw'),{units:true,pos:false})},

 /* ---------------- Synthèse ---------------- */
 {id:'T4h', sec:'Synthèse', t:'Tout le chapitre et deux problèmes', quiz:[], ex:{keys:['T4p1','T4p2'], lbl:'Problèmes de synthèse'},
  body:()=>`<p class="lead"><b>Le fil rouge :</b> à chaque tour, le bord parcourt sa circonférence, π × D. Tout le reste en découle.</p>
   ${tbl(['Ce que je cherche','La relation','L’unité','Étape'],[['La vitesse de rotation','<b>n = tours ÷ minutes</b>','tr/min','1'],['La circonférence','<b>π × D</b>','m','2'],['La vitesse du bord','<b>v = π × D × n</b> (D en m)','m/min, ÷ 60 pour des m/s','3'],['La vitesse de coupe','<b>Vc = π × D × n</b> et <b>n = Vc ÷ (π × D)</b>','m/min','4'],['La vitesse angulaire','<b>ω = n ÷ 60 × 6,28</b>','rad/s','5'],['Les transmissions','<b>n1 × D1 = n2 × D2</b> · <b>n1 × Z1 = n2 × Z2</b> · <b>i = n2 ÷ n1</b>','—','6']])}
   <div class="note bad"><b>Les cinq erreurs qui coûtent le plus</b>
    <ul style="margin:4px 0 0 18px"><li>Oublier de mettre le diamètre en mètres : le résultat est mille fois trop grand.</li><li>Confondre n et ω : 1 500 tr/min, c’est 157 rad/s, pas 1 500.</li><li>Oublier de diviser par 60 pour passer des m/min aux m/s, ou des tr/min aux tours par seconde.</li><li>Dans une transmission, croire que la grande poulie tourne plus vite : c’est l’inverse.</li><li>Régler la machine au-dessus de la valeur calculée : on prend toujours le cran juste en dessous.</li></ul></div>
   ${ttS('ver')}<p class="small muted">Chaque question utilise les résultats des précédentes.</p>
   ${(v=>{ const n2=v.n1*v.d1/v.d2, vc=PI3*v.f/1000*n2, d2b=v.n1*v.d1/800, vcb=PI3*v.f/1000*800;
     return TX(4,'T4p1','P1',`<b>La perceuse à colonne.</b> Le moteur tourne à ${n3(v.n1,0)} tr/min et porte une poulie de ${v.d1} mm. La poulie de la broche mesure ${v.d2} mm. On perce de l’acier doux (25 à 30 m/min) avec un foret de ${v.f} mm.<br>a) Calcule la vitesse de rotation de la broche. b) Calcule la vitesse de coupe du foret : est-elle dans la plage ? c) Quelle poulie faudrait-il sur la broche pour tourner à 800 tr/min ? Vérifie la nouvelle vitesse de coupe.`,
       [{lbl:'a) n broche',unit:'tr/min',ans:n2,err:[[v.n1*v.d2/v.d1,E_INV]]},{lbl:'b) Vc',unit:'m/min',ans:vc,err:[[vc*1000,E_MM]]},{lbl:'c) D2 pour 800 tr/min',unit:'mm',ans:d2b},{lbl:'c) nouvelle Vc',unit:'m/min',ans:vcb}]); })(vx('T4p1',{n1:[1400,1450,1440],d1:[60,80,50],d2:[120,160,150],f:[10,8,12]}))}
   ${(v=>{ const nr=v.p*v.z1/v.z2, vs=PI3*v.D*nr/60, w=nr/60*6.28, pb=(20/3.6*60/(PI3*v.D))*v.z2/v.z1;
     return TX(4,'T4p2','P2',`<b>Le vélo complet.</b> Un cycliste pédale à ${v.p} tr/min. Son plateau a ${v.z1} dents, son pignon ${v.z2} dents, sa roue mesure ${n3(v.D,2)} m de diamètre.<br>a) Calcule la vitesse de rotation de la roue. b) Calcule la vitesse du vélo en m/s, puis en km/h. c) Calcule la vitesse angulaire de la roue. d) Avec le même plateau et le même pignon, à combien de tours par minute doit-il pédaler pour rouler à 20 km/h ?`,
       [{lbl:'a) n roue',unit:'tr/min',ans:nr},{lbl:'b) v',unit:'m/s',ans:vs,err:[[vs*60,E_60]]},{lbl:'b) v',unit:'km/h',ans:vs*3.6},{lbl:'c) ω',unit:'rad/s',ans:w},{lbl:'d) pédalage',unit:'tr/min',ans:pb}]); })(vx('T4p2',{p:[80,70,90],z1:[48,42,44],z2:[16,14,22],D:[0.7,0.66,0.68]}))}`,
  mount:()=>{}},
 ]
});
})();
