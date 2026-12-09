/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 6e EQMM : chapitres 1 à 13 (UAA4, UAA5, UAA6)
   Source : cours de mécanique, théorie 5e (fascicules UAA4 et UAA5 : chapitres 2.7 à 2.12) et 6e (fascicule UAA6 : chapitres 5.1 à 5.7).
   Ordre : UAA4 (2.7, 2.8, 2.9, 5.6), UAA5 (2.10, 2.11, 2.12), UAA6 (5.1 à 5.5, 5.7).
   Plan, formulaire et outils : js/tptm.js et js/tpt.js.
   ========================================================= */
(function(){
const PI=Math.PI, deg=r=>r*180/PI, rad=d=>d*PI/180;

/* ##### UAA4 et UAA5 : chapitres 2.7 à 2.12 du cours de 5e et 5.6 (identifiants U57a… gardés) ##### */
/* =================== 1 — Résistance des matériaux (2.7) =================== */
const v57a=()=>vx('U57a_s',{d:[12,16,20],F:[15,20,25],L:[1000,1500]});
const v57b=()=>vx('U57b_ax',{d:[40,50],r:[2,3],M:[300,420,500]});
defTPM(6, 1, {
  Q:{
    U57aq1:{q:'Remplacer un axe S235 par un acier traité de même diamètre réduit-il sa flexion ?',o:['Oui','Non : E est le même (210 000 MPa) ; seule la géométrie change la raideur','Seulement à chaud'],g:1,e:'Traiter un acier augmente sa résistance, pas sa raideur. L’alu, lui, fléchit trois fois plus.',r:'U57a'},
    U57aq2:{q:'Coefficient de sécurité usuel pour du levage ?',o:['1,5 à 2','2 à 4','5 à 8'],g:2,e:'Sécurité des personnes, à-coups : on ne fabrique pas ses élingues.',r:'U57a'},
    U57bq1:{q:'Zone lisse à stries concentriques puis zone grenue : c’est…',o:['une surcharge','une rupture fragile','une rupture par fatigue'],g:2,e:'La cause est en amont, dans l’historique : la dernière intervention.',r:'U57b'},
    U57bq2:{q:'Reprise au tour avec un angle vif au pied d’épaulement…',o:['sans importance si la cote est bonne','multiplie la contrainte locale par 2,5 à 3,5 : rupture en fatigue','renforce la pièce'],g:1,e:'Un congé au dixième du diamètre ramène Kt vers 1,5. Trente secondes d’usinage.',r:'U57b'},
  },
  caps:[
    {id:'U57a', sec:'2.7.1 – 2.7.3', t:'Contrainte, coefficient de sécurité, matériaux', quiz:['U57aq1','U57aq2'], ex:{keys:['U57a_s','U57a_sou'], lbl:'Tirant et soudabilité'},
     body:()=>`${tpGoal('Je calcule une contrainte, un allongement et un coefficient de sécurité, et je lis une désignation d’acier.')}
      ${tmF('σ = F ÷ S · s = Re ÷ σ · ΔL = F × L ÷ (S × E)','F en N, S en mm² → σ en MPa · E acier = 210 000 MPa')}
      ${tbl(['Situation','s usuel'],[['Charge statique bien connue','1,5 à 2'],['Machine courante, charge variable','2 à 4'],['Fatigue, chocs','4 à 6'],['Levage, sécurité des personnes','5 à 8']])}
      ${tbl(['Désignation','Lecture','Soudable sans précaution ?'],[['S235JR','construction, Re 235 MPa','oui'],['C45','0,45 % de carbone','non : préchauffage 200 – 250 °C'],['42CrMo4','faiblement allié','non : procédure qualifiée'],['EN-GJL-250','fonte grise','non : on transmet']])}
      ${(v=>exbox('U57aw',`Tirant S235 (Re = 235 MPa) ⌀ ${v.d} mm, ${v.F} kN, longueur ${v.L} mm`,''))(v57a())}
      ${exbox('U57as','Soudable sans précaution ?','')}`,
     mount:root=>{ const v=v57a(), S=PI*v.d**2/4, s=v.F*1000/S;
       tmDrill(root,'U57aw','U57a_s',[{q:'Section',unit:'mm²',ans:S},{q:'Contrainte',unit:'MPa',ans:s},{q:'Coefficient de sécurité',unit:'',ans:235/s},{q:'Allongement',unit:'mm',ans:v.F*1000*v.L/(S*210000)}],`Juste. ${235/s<5?'Insuffisant pour du levage (s ≥ 5).':'Il atteint 5 : acceptable même pour du levage.'}`);
       tmSort(root,'U57as','U57a_sou',[['oui','Oui'],['non','Non']],[['S235JR','oui'],['S355J2','oui'],['C45','non'],['42CrMo4','non'],['EN-GJL-250','non']]);
     }},
    {id:'U57b', sec:'2.7.4', t:'Pourquoi une pièce casse, et la reprise d’axe', quiz:['U57bq1','U57bq2'], ex:{keys:['U57b_ax','U57b_fac'], lbl:'Reprise et faciès'},
     body:()=>`${window.capVideo('videos/u57-rupture/capsule.mp4','Pourquoi une pièce casse (0 min 46)',2)}${tpGoal('Je lis un faciès de rupture et je décide si une reprise d’axe est acceptable, chiffres à l’appui.')}
      ${tbl(['Cause','Faciès'],[['Surcharge','striction, fibreux et mat'],['Fragilité','cristallin et brillant, les morceaux se rajustent'],['Fatigue','zone lisse à stries concentriques, puis zone grenue']])}
      ${tpRet('La rupture désigne l’endroit, pas la cause. On remonte de l’endroit à la cause : quel effort, d’où, pourquoi cette section, y avait-il une entaille ?')}
      ${tmF('τ = Mt ÷ (π d³ ÷ 16) · τ adm ≈ 0,6 × Re','reprise : σ nouvelle ÷ σ ancienne = (d ancien ÷ d nouveau)³')}
      <p>Reprendre un axe de ⌀ 40 à ⌀ 38 retire 5 % de diamètre mais fait monter la contrainte de 17 %. On vérifie aussi que la portée et le congé restent conformes, et on écrit les deux coefficients de sécurité dans le rapport.</p>
      ${(v=>exbox('U57bw',`Axe C45 (Re = 490 MPa) ⌀ ${v.d} mm, couple ${v.M} N·m, repris à ⌀ ${v.d-v.r} mm`,'Couple en N·mm : × 1 000.'))(v57b())}
      ${exbox('U57bf','Quel mode de rupture ?','')}`,
     mount:root=>{ const v=v57b(), t1=v.M*1000/(PI*v.d**3/16), t2=v.M*1000/(PI*(v.d-v.r)**3/16);
       tmDrill(root,'U57bw','U57b_ax',[{q:'τ avant reprise',unit:'MPa',ans:t1},{q:'τ après reprise',unit:'MPa',ans:t2},{q:'Coefficient de sécurité après reprise',unit:'',ans:0.6*490/t2}],`Juste. ${0.6*490/t2>=3?'s ≥ 3 : reprise validée, sous réserve du congé et de l’ajustement.':'s < 3 : reprise refusée.'}`);
       tmSort(root,'U57bf','U57b_fac',[['sur','Surcharge'],['fra','Fragile'],['fat','Fatigue']],[['Rupture après huit mois, au pied d’un cordon','fat'],['Cassure nette un matin d’hiver, faciès brillant','fra'],['Section rétrécie, aspect fibreux','sur'],['Stries concentriques autour d’un point','fat'],['Les deux morceaux se rassemblent parfaitement','fra']]);
     }},
  ],
  prereq:[{t:'Calculer une contrainte et un coefficient de sécurité ; lire une désignation d’acier.',cap:'U57a'},{t:'Lire un faciès de rupture et valider ou refuser une reprise d’axe.',cap:'U57b'}],
});

/* =================== 2 — Métrologie et tolérances (2.8) =================== */
const v58a=()=>vx('U58a_fr',{mi:[-0.03,-0.04,-0.05],ma:[0.05,0.06,0.08]});
const v58b=()=>vx('U58b_ch',{n:[4,5,6],t:[0.05,0.08,0.1],e:[35,40]});
defTPM(6, 2, {
  Q:{
    U58aq1:{q:'Un pied à coulisse numérique affiche 0,01 mm. Sa justesse réelle ?',o:['0,01 mm','de l’ordre de ± 0,03 mm','0,001 mm'],g:1,e:'Résolution n’est pas précision.',r:'U58a'},
    U58aq2:{q:'Pourquoi tient-on le micromètre par son isolant ?',o:['Pour ne pas le salir','La chaleur de la main dilate l’étrier : quelques centièmes','Pour le confort'],g:1,e:'Et on termine la fermeture au limiteur d’effort, jamais au tambour.',r:'U58a'},
    U58bq1:{q:'H7/p6 est un ajustement…',o:['avec jeu','incertain','serré'],g:2,e:'Il se monte à la presse ou, mieux, à chaud.',r:'U58b'},
    U58bq2:{q:'Comment éviter le cumul des tolérances en perçant une série de trous ?',o:['Coter de proche en proche','Coter et percer depuis une même référence','Percer plus vite'],g:1,e:'Sur fraiseuse : jamais de remise à zéro des afficheurs entre deux perçages.',r:'U58b'},
  },
  caps:[
    {id:'U58a', sec:'2.8.1 – 2.8.2', t:'Choisir et utiliser l’instrument', quiz:['U58aq1','U58aq2'], ex:{keys:['U58a_fr','U58a_ins'], lbl:'Faux-rond et choix d’instrument'},
     body:()=>`${window.capVideo('videos/u58-instrument/capsule.mp4','Choisir et utiliser l’instrument (0 min 40)',2)}${tpGoal('Je choisis l’instrument par l’IT, j’évite les erreurs de lecture et j’exploite un relevé au comparateur.')}
      ${tbl(['Tolérance','Instrument'],[['IT ≥ 1 mm','réglet, mètre'],['IT = 0,2 à 0,5 mm','pied à coulisse au 1/50'],['IT = 0,05 à 0,1 mm','vis micrométrique — le cas de l’épreuve UAA4'],['IT ≤ 0,02 mm','comparateur au millième, banc de mesure']])}
      <p>Le <b>comparateur</b> mesure un écart, pas une cote. Précontrainte d’un demi-tour, support rigide, palpeur perpendiculaire. Le <b>faux-rond</b> est l’écart total sur un tour ; l’<b>excentricité</b> en vaut la moitié.</p>
      ${tmErr('le pied à coulisse','On ne contrôle pas une tolérance de 0,05 mm au pied à coulisse. C’est la faute la plus courante de l’épreuve, et elle est éliminatoire sur l’indicateur.')}
      ${(v=>exbox('U58aw',`Comparateur sur un arbre en rotation : mini ${fr(v.mi,2)} mm, maxi + ${fr(v.ma,2)} mm`,'Le plan tolère 0,10 mm de faux-rond.'))(v58a())}
      ${exbox('U58ai','Quel instrument ?','')}`,
     mount:root=>{ const v=v58a(), F=v.ma-v.mi;
       tmDrill(root,'U58aw','U58a_fr',[{q:'Faux-rond',unit:'mm',ans:F,tol:0,abs:0.002},{q:'Excentricité',unit:'mm',ans:F/2,tol:0,abs:0.002}],F>0.1?'Juste : hors tolérance — mais on vérifie d’abord le montage de contrôle avant de rebuter.':'Juste : dans la tolérance.');
       tmSort(root,'U58ai','U58a_ins',[['pac','Pied à coulisse 1/50'],['mic','Vis micrométrique'],['comp','Comparateur au millième']],[['IT = 0,4 mm','pac'],['IT = 0,05 mm','mic'],['IT = 0,012 mm','comp'],['IT = 0,3 mm','pac'],['IT = 0,08 mm','mic']]);
     }},
    {id:'U58b', sec:'2.8.3 – 2.8.4', t:'Ajustements ISO et chaîne de cotes', quiz:['U58bq1','U58bq2'], ex:{keys:['U58b_iso','U58b_ch'], lbl:'Jeux, serrages, cumul'},
     body:()=>`${tpGoal('Je lis un ajustement ISO, je calcule jeux et serrages, et le cumul d’une chaîne de cotes.')}
      <p>La lettre <b>positionne</b> la zone, le chiffre la <b>dimensionne</b>. Minuscules pour les arbres, majuscules pour les alésages. Système à alésage normal : alésage en H.</p>
      ${tbl(['⌀ 40','Écarts'],[['H7','0 / + 25 µm'],['g6','− 9 / − 25 µm'],['k6','+ 2 / + 18 µm'],['p6','+ 26 / + 42 µm']])}
      ${tmF('jeu mini = alésage mini − arbre maxi · jeu maxi = alésage maxi − arbre mini','un jeu négatif est un serrage')}
      ${tmF('En série : IT total = IT₁ + IT₂ + … · Depuis une référence : chaque position garde sa propre tolérance','')}
      ${exbox('U58bi','Ajustements sur ⌀ 40 (tableau ci-dessus)','Réponds en mm.')}
      ${(v=>exbox('U58bw',`${v.n} trous espacés de ${v.e} mm, cotés en série à ± ${fr(v.t,2)} mm`,''))(v58b())}`,
     mount:root=>{ const v=v58b();
       tmDrill(root,'U58bi','U58b_iso',[{q:'H7/g6 : jeu mini',unit:'mm',ans:0.009,tol:0,abs:0.0005},{q:'H7/g6 : jeu maxi',unit:'mm',ans:0.050,tol:0,abs:0.0005},{q:'H7/p6 : serrage maxi',unit:'mm',ans:0.042,tol:0,abs:0.0005},{q:'H7/p6 : serrage mini',unit:'mm',ans:0.001,tol:0,abs:0.0005}],'Juste : H7/g6 tourne librement, H7/p6 se monte à chaud.');
       tmDrill(root,'U58bw','U58b_ch',[{q:'Position nominale du dernier trou',unit:'mm',ans:(v.n-1)*v.e,tol:0.001},{q:'Tolérance cumulée (±)',unit:'mm',ans:(v.n-1)*v.t,tol:0,abs:0.001},{q:'Même trou coté depuis la face de référence (±)',unit:'mm',ans:v.t,tol:0,abs:0.001}],'Juste : le dessin a changé, pas l’usinage.');
     }},
  ],
  prereq:[{t:'Choisir l’instrument par l’IT et exploiter un relevé au comparateur.',cap:'U58a'},{t:'Calculer jeux et serrages ISO et le cumul d’une chaîne de cotes.',cap:'U58b'}],
});

/* =================== 3 — Usinage et soudage (2.9) =================== */
const PAS={M6:1,M8:1.25,M10:1.5,M12:1.75,M16:2};
const v59a=()=>vx('U59a_c',{D:[40,60,80,100],Vc:[100,120,150],f:[0.15,0.2,0.25],L:[150,200,250],m:['M6','M8','M10','M12','M16']});
const v59b=()=>vx('U59b_p',{ap:[1.5,2,2.5],f:[0.2,0.25],Vc:[100,120],kc:[2000,2500],U:[22,24,26],I:[180,200,220],v:[300,350,400]});
defTPM(6, 3, {
  Q:{
    U59aq1:{q:'En dressage vers le centre, à vitesse de rotation constante…',o:['la vitesse de coupe reste la même','la vitesse de coupe s’effondre : on monte la rotation d’un ou deux crans','l’outil coupe mieux'],g:1,e:'Sur commande numérique : vitesse de coupe constante (G96), avec limitation G50.',r:'U59a'},
    U59aq2:{q:'Un M10 percé à 8,0 au lieu de 8,5…',o:['tient mieux','double presque le couple de taraudage : le taraud casse','ne change rien'],g:1,e:'⌀ perçage = ⌀ nominal − pas, sans hésiter.',r:'U59a'},
    U59bq1:{q:'La machine cale. Tu réduis d’abord…',o:['la vitesse de rotation','la profondeur de passe','rien, tu forces'],g:1,e:'Réduire la rotation augmente le couple demandé à la broche.',r:'U59b'},
    U59bq2:{q:'Où démarre la fissure de fatigue d’un support soudé ?',o:['Au milieu du cordon','Au pied du cordon','N’importe où'],g:1,e:'Angle vif, Kt de 2 à 3 : un meulage de raccordement double la tenue.',r:'U59b'},
  },
  caps:[
    {id:'U59a', sec:'2.9.1 – 2.9.3', t:'Paramètres de coupe, perçage, taraudage', quiz:['U59aq1','U59aq2'], ex:{keys:['U59a_c','U59a_vc'], lbl:'Rotation, taraudage, temps'},
     body:()=>`${window.capVideo('videos/u59-taraudage/capsule.mp4','Vitesse de coupe et taraudage (0 min 43)',2)}${tpGoal('Je calcule une vitesse de rotation, un temps d’usinage et le perçage avant taraudage.')}
      ${tmF('n = 1 000 × Vc ÷ (π × D) · t = L ÷ (f × n)','Vc en m/min, D en mm, f en mm/tr, t en min')}
      ${tbl(['Matériau','Vc carbure (m/min)'],[['Acier doux S235','120 – 200'],['Acier mi-dur C45','100 – 160'],['Inox austénitique','60 – 100'],['Fonte grise (à sec)','80 – 120'],['Aluminium','300 – 600']])}
      ${tmF('⌀ perçage = ⌀ nominal − pas','M6 → 5,0 · M8 → 6,8 · M10 → 8,5 · M12 → 10,2 · M16 → 14,0')}
      ${tpVig('Un taraud casse quand le trou est trop petit, quand les copeaux bourrent, sans lubrifiant, quand il est de travers, ou quand on veut tout faire au finisseur dans un trou borgne.')}
      ${(v=>exbox('U59aw',`Chariotage ⌀ ${v.D} mm à Vc = ${v.Vc} m/min, avance ${fr(v.f,2)} mm/tr, longueur ${v.L} mm · taraudage ${v.m}`,''))(v59a())}
      ${exbox('U59av','Classe ces matériaux de la plus haute à la plus basse vitesse de coupe (carbure)','')}`,
     mount:root=>{ const v=v59a(), n=1000*v.Vc/(PI*v.D);
       tmDrill(root,'U59aw','U59a_c',[{q:'Vitesse de rotation',unit:'tr/min',ans:n},{q:'Temps d’une passe',unit:'min',ans:v.L/(v.f*n)},{q:`⌀ de perçage avant taraudage ${v.m}`,unit:'mm',ans:+v.m.slice(1)-PAS[v.m],tol:0,abs:0.06,hint:`pas de ${fr(PAS[v.m],2)} mm.`}],'Juste : on recalcule n à chaque changement de diamètre, et on l’écrit sur la fiche.');
       tmOrder(root,'U59av','U59a_vc',['Aluminium','Acier doux S235','Acier mi-dur C45','Fonte grise','Inox austénitique']);
     }},
    {id:'U59b', sec:'2.9.2 – 2.9.4', t:'Puissance de coupe et grandeurs du soudage', quiz:['U59bq1','U59bq2'], ex:{keys:['U59b_p','U59b_def'], lbl:'Puissance et énergie'},
     body:()=>`${tpGoal('J’estime la puissance de coupe et l’énergie linéaire d’un cordon, et j’anticipe les déformations.')}
      ${tmF('Fc = kc × ap × f · Pc = Fc × Vc ÷ 60 000 · P machine = Pc ÷ η','kc ≈ 2 000 N/mm² acier doux, 2 500 acier traité · Pc en kW · η tour ≈ 0,7 à 0,8')}
      ${tmF('E = U × I × 60 ÷ v','E en J/mm, v en mm/min · plage usuelle en maintenance 0,5 à 2 kJ/mm · énergie effective × 0,8 en MAG')}
      ${tbl(['Énergie faible','Énergie élevée'],[['ZAT étroite, refroidissement rapide','ZAT large, refroidissement lent'],['risque : fissuration à froid si C > 0,25 %','risque : déformations, grain grossi'],['remède : préchauffer','remède : passes plus fines']])}
      ${(v=>exbox('U59bw',`Chariotage kc = ${v.kc} N/mm², ap = ${fr(v.ap,1)} mm, f = ${fr(v.f,2)} mm/tr, Vc = ${v.Vc} m/min, η = 0,75 · cordon MAG ${v.U} V, ${v.I} A, ${v.v} mm/min`,''))(v59b())}
      ${exbox('U59bd','Remets dans l’ordre les parades contre les déformations','')}`,
     mount:root=>{ const v=v59b(), Fc=v.kc*v.ap*v.f, Pc=Fc*v.Vc/60000;
       tmDrill(root,'U59bw','U59b_p',[{q:'Effort de coupe',unit:'N',ans:Fc},{q:'Puissance de coupe',unit:'kW',ans:Pc},{q:'Puissance demandée au moteur',unit:'kW',ans:Pc/0.75},{q:'Énergie linéaire du cordon',unit:'J/mm',ans:v.U*v.I*60/v.v}]);
       tmOrder(root,'U59bd','U59b_def',['Pointage : points courts et répartis','Bridage : serre-joints ou gabarit','Ordre des cordons : pas de pèlerin, alternance','Pré-déformation en sens inverse','Énergie minimale utile : le plus petit cordon qui remplit la fonction']);
     }},
  ],
  prereq:[{t:'Calculer vitesse de rotation, temps d’usinage et perçage avant taraudage.',cap:'U59a'},{t:'Estimer puissance de coupe et énergie linéaire, anticiper les déformations.',cap:'U59b'}],
});

/* =================== 4 — Usinage, assemblage et thermique (5.6) =================== */
const v66a=()=>vx('U66a_r',{f:[0.1,0.15,0.2,0.25],r:[0.4,0.8,1.2]});
const v66b=()=>vx('U66b_m',{D:[60,70,80],s:[0.04,0.05],j:[0.02,0.03],C:[52,86,210],d:[10,12,16]});
defTPM(6, 4, {
  Q:{
    U66aq1:{q:'Pour un meilleur état de surface, tu…',o:['ralentis la broche','réduis l’avance ou augmentes le rayon de bec','augmentes la profondeur de passe'],g:1,e:'Ralentir sous la plage de l’outil fait apparaître l’arête rapportée : la surface se dégrade.',r:'U66a'},
    U66aq2:{q:'Une pièce soudée, droite, se voile au surfaçage parce que…',o:['l’outil est usé','l’usinage rompt l’équilibre des contraintes résiduelles','la machine vibre'],g:1,e:'Parade la plus courante : ébauche, repos, puis finition.',r:'U66a'},
    U66bq1:{q:'Trois vis toujours les mêmes, du même côté, se desserrent. Tu écris…',o:['« vis resserrées »','la cause probable (effort orienté, plan de joint, vibration locale) et le contrôle proposé','rien'],g:1,e:'Un assemblage correctement précontraint ne se desserre pas : le desserrage est un symptôme.',r:'U66b'},
    U66bq2:{q:'Un carter alu chauffe : le jeu de la bague acier…',o:['diminue','augmente : la bague peut tourner dans son logement','ne change pas'],g:1,e:'α alu 23 contre 12 pour l’acier : on n’y transpose jamais un ajustement prévu pour la fonte.',r:'U66b'},
  },
  caps:[
    {id:'U66a', sec:'5.6.1 – 5.6.2', t:'État de surface et contraintes résiduelles', quiz:['U66aq1','U66aq2'], ex:{keys:['U66a_r','U66a_par'], lbl:'Rugosité et parades'},
     body:()=>`${tpGoal('Je prévois l’état de surface obtenu et j’explique pourquoi une pièce soudée se déforme à l’usinage.')}
      ${tmF('Rt ≈ f² ÷ (8 r) · Ra ≈ Rt ÷ 4','f : avance (mm/tr) · r : rayon de bec (mm) · Rt en mm, × 1 000 pour des µm')}
      <p>Diviser l’avance par deux divise la rugosité par quatre ; doubler le rayon de bec la divise par deux. Ce qui limite vraiment sur un tour d’atelier n’est presque jamais la puissance : c’est la rigidité du montage et de l’outil.</p>
      <p>Une pièce soudée est droite mais <b>sous tension</b> : cordon en traction, le reste en compression. Enlever de la matière rompt l’équilibre, et la pièce se déforme pour en retrouver un autre.</p>
      ${(v=>exbox('U66aw',`Finition avec avance ${fr(v.f,2)} mm/tr et rayon de bec ${fr(v.r,1)} mm`,'Réponds en µm.'))(v66a())}
      ${exbox('U66ap','Classe les parades contre la déformation à l’usinage, de la plus efficace à la moins efficace','')}`,
     mount:root=>{ const v=v66a(), Rt=v.f**2/(8*v.r)*1000;
       tmDrill(root,'U66aw','U66a_r',[{q:'Rugosité théorique Rt',unit:'µm',ans:Rt},{q:'Ra estimé',unit:'µm',ans:Rt/4},{q:'Ra avec une avance divisée par deux',unit:'µm',ans:Rt/16}]);
       tmOrder(root,'U66ap','U66a_par',['Détensionner avant usinage (relaxation 550 – 650 °C)','Vieillissement naturel ou vibratoire','Usiner en deux temps : ébauche, repos, finition','Usiner symétriquement']);
     }},
    {id:'U66b', sec:'5.6.3', t:'Montage à chaud, serrage et desserrage', quiz:['U66bq1','U66bq2'], ex:{keys:['U66b_m','U66b_des'], lbl:'Chauffe et précontrainte'},
     body:()=>`${window.capVideo('videos/u66-desserrage/capsule.mp4','Montage à chaud et desserrage (0 min 43)',2)}${tpGoal('Je recalcule une température de montage et une précontrainte, et je décris la chronologie du desserrage.')}
      ${tmF('ΔT = (serrage + jeu de mise en place) ÷ (α × D) · F ≈ C ÷ (0,2 × d)','α acier 12 × 10⁻⁶ · roulement ≤ 120 °C · coefficient 0,2 sec, 0,14 à 0,16 lubrifié · d en m')}
      ${tbl(['Phase','Parade'],[['Tassement (premières heures, 5 à 15 %)','resserrage après quelques heures de service'],['Relaxation (fluage, surtout à chaud)','rondelles élastiques, vis plus longues'],['Desserrage (vibrations)','précontrainte suffisante, freins filetés']])}
      ${(v=>exbox('U66bw',`Bague ⌀ ${v.D} mm, serrage ${fr(v.s,2)} mm, jeu de mise en place ${fr(v.j,2)} mm · vis M${v.d} serrée à ${v.C} N·m`,'Atelier à 20 °C.'))(v66b())}
      ${exbox('U66bd','Remets dans l’ordre les phases d’un desserrage spontané','')}`,
     mount:root=>{ const v=v66b(), dT=(v.s+v.j)/(12e-6*v.D), d=v.d/1000;
       tmDrill(root,'U66bw','U66b_m',[{q:'Élévation de température',unit:'K',ans:dT},{q:'Température de la bague',unit:'°C',ans:20+dT},{q:'Précontrainte, filet sec',unit:'kN',ans:v.C/(0.2*d)/1000},{q:'Précontrainte si le filet a été graissé (0,15)',unit:'kN',ans:v.C/(0.15*d)/1000}],`Juste. ${20+dT>120?'Au-dessus de 120 °C : on réduit le jeu de mise en place.':'Sous 120 °C : acceptable.'} Le filet graissé donne un tiers de précontrainte en plus pour le même couple.`);
       tmOrder(root,'U66bd','U66b_des',['Serrage : la précontrainte est appliquée','Tassement : peinture, rugosités, joints s’écrasent','Relaxation : le métal flue lentement','Desserrage : l’assemblage se dévisse sous vibrations']);
     }},
  ],
  prereq:[{t:'Prévoir un état de surface, expliquer la déformation d’une pièce soudée.',cap:'U66a'},{t:'Calculer une chauffe et une précontrainte, analyser un desserrage.',cap:'U66b'}],
});

/* =================== 5 — Tribologie (2.10) =================== */
const v510a=()=>vx('U510a_vg',{vg:[32,46,68,100,220]});
const v510b=()=>vx('U510b_g',{pg:[180,190,200,260],c:[2,3,4]});
defTPM(6, 5, {
  Q:{
    U510aq1:{q:'Quand s’use surtout un palier ?',o:['Pendant les heures de marche','Dans les premières secondes de chaque démarrage','À l’arrêt'],g:1,e:'À vitesse nulle on est en régime limite : le film n’existe pas encore. D’où les additifs EP.',r:'U510a'},
    U510aq2:{q:'Une SAE 90 engrenages correspond à peu près à…',o:['une ISO VG 90','une ISO VG 220','une SAE 90 moteur'],g:1,e:'On ne convertit jamais de tête : on cherche la classe ISO VG sur l’étiquette.',r:'U510a'},
    U510bq1:{q:'On remplit un palier au lithium avec de la polyurée sans purger. Le défaut…',o:['se voit au graisseur','est invisible : ramollissement ou bouchon, panne quelques semaines plus tard','est sans effet'],g:1,e:'En cas de changement de graisse, on purge complètement et on note le produit sur la fiche.',r:'U510b'},
    U510bq2:{q:'Le levier le plus puissant et le moins cher sur la durée de vie d’un roulement ?',o:['Le calcul de charge','La propreté du lubrifiant','Un roulement plus gros'],g:1,e:'Passer de 20/18/15 à 16/14/11 multiplie la durée de vie par 3 à 5.',r:'U510b'},
  },
  caps:[
    {id:'U510a', sec:'2.10.1 – 2.10.2', t:'Régimes de lubrification et huiles', quiz:['U510aq1','U510aq2'], ex:{keys:['U510a_reg','U510a_vg'], lbl:'Régimes et ISO VG'},
     body:()=>`${window.capVideo('videos/u510-lubrification/capsule.mp4','Régimes de lubrification et huiles (0 min 46)',2)}${tpGoal('Je nomme le régime de lubrification et je lis une classe ISO VG sans la confondre avec une SAE.')}
      ${tbl(['Régime','Film','Ce qui protège'],[['Limite','plus mince que la rugosité','les additifs EP et anti-usure'],['Mixte','≈ rugosité','un peu des deux'],['Hydrodynamique','> 3 × rugosité','le film d’huile seul']])}
      <p>L’épaisseur du film augmente avec la <b>viscosité</b> et la <b>vitesse</b>, diminue quand la <b>charge</b> augmente. Il n’existe pas d’huile universelle.</p>
      ${tmF('ISO VG n = n cSt à 40 °C, à ± 10 %','ISO VG 46 = 41,4 à 50,6 cSt')}
      ${tpVig('Une PAG (polyglycol) ne se mélange jamais avec une minérale ou une PAO : le mélange gélifie. Alimentaire : NSF H1 obligatoire, ce n’est pas une option.')}
      ${exbox('U510ar','Quel régime ?','')}
      ${(v=>exbox('U510aw',`Huile ISO VG ${v.vg}`,'Plage de viscosité admise à 40 °C.'))(v510a())}`,
     mount:root=>{ const v=v510a();
       tmSort(root,'U510ar','U510a_reg',[['lim','Limite'],['mix','Mixte'],['hyd','Hydrodynamique']],[['Broche de rectifieuse à 6 000 tr/min','hyd'],['Démarrage d’un réducteur chargé après un week-end','lim'],['Glissière à 50 mm/min sous forte charge','lim'],['Palier lisse en régime établi, bien conçu','hyd'],['Contact intermittent, usure lente','mix']]);
       tmDrill(root,'U510aw','U510a_vg',[{q:'Viscosité mini',unit:'cSt',ans:0.9*v.vg},{q:'Viscosité maxi',unit:'cSt',ans:1.1*v.vg}]);
     }},
    {id:'U510b', sec:'2.10.3 – 2.10.4', t:'Graisses et modes d’usure', quiz:['U510bq1','U510bq2'], ex:{keys:['U510b_us','U510b_g'], lbl:'Usure, graisse, propreté'},
     body:()=>`${tpGoal('Je choisis une graisse par sa consistance et son point de goutte, et j’identifie un mode d’usure.')}
      <p>Une graisse, c’est 80 à 90 % d’huile dans une éponge de savon. <b>NLGI 2</b> (consistance du beurre) est la graisse de maintenance ; NLGI 0 ou 00 pour les centrales ; NLGI 3 pour les paliers verticaux et chauds.</p>
      ${tmF('Température maxi d’emploi = point de goutte − 30 à 50 °C','lithium : point de goutte 180 – 200 °C · lithium complexe ≈ 260 °C')}
      ${tbl(['Mode','Ce qu’on voit','Cause à traiter'],[['Abrasion','rayures fines parallèles, surface mate','pollution : filtration, étanchéité'],['Adhésion','arrachements, coloration bleue','film rompu : viscosité, surcharge'],['Fatigue de contact','cratères à bords nets','fin de vie ou surcharge'],['Corrosion','piqûres, oxyde rouge','eau, condensation'],['Fretting','empreintes mates rougeâtres au pas des billes','vibrations machine à l’arrêt']])}
      ${tmF('Code ISO 4406 : un code de moins = deux fois moins de particules','')}
      ${exbox('U510bu','Quel mode d’usure ?','')}
      ${(v=>exbox('U510bw',`Graisse de point de goutte ${v.pg} °C · filtration qui fait gagner ${v.c} codes ISO 4406`,'Prends une marge de 40 °C sous le point de goutte.'))(v510b())}`,
     mount:root=>{ const v=v510b();
       tmSort(root,'U510bu','U510b_us',[['abr','Abrasion'],['adh','Adhésion'],['fat','Fatigue de contact'],['fre','Fretting']],[['Rayures fines parallèles, surface mate','abr'],['Coloration bleue, transfert de métal','adh'],['Cratères à bords nets, le reste intact','fat'],['Empreintes rougeâtres après huit mois de stockage','fre']]);
       tmDrill(root,'U510bw','U510b_g',[{q:'Température maxi d’emploi',unit:'°C',ans:v.pg-40,tol:0.001},{q:'Particules divisées par',unit:'',ans:2**v.c,tol:0.001}]);
     }},
  ],
  prereq:[{t:'Nommer le régime de lubrification et lire une classe ISO VG.',cap:'U510a'},{t:'Choisir une graisse et identifier un mode d’usure.',cap:'U510b'}],
});

/* =================== 6 — Thermique et dégradation des fluides (2.11) =================== */
const v511a=()=>vx('U511a_t',{Lh:[16000,20000],T:[80,90,100],Ig:[3000,4000],Tg:[85,100]});
const v511b=()=>vx('U511b_tr',{s:[[52,53,52,55,60,66],[48,49,48,51,56,62],[55,54,56,59,64,70]]});
defTPM(6, 6, {
  Q:{
    U511aq1:{q:'Un capot antibruit est posé : le moto-réducteur passe de 62 à 79 °C, production inchangée.',o:['Cause mécanique : on démonte','On a coupé la convection : ventiler ou retirer le capot','Rien à faire'],g:1,e:'Avant de démonter, on nettoie et on regarde autour.',r:'U511a'},
    U511aq2:{q:'Au-delà de 70 °C, chaque + 10 °C…',o:['ne change rien','divise par deux la durée de vie de l’huile','double la viscosité'],g:1,e:'Pour une graisse : intervalle de regraissage ÷ 2 tous les 15 °C.',r:'U511a'},
    U511bq1:{q:'Huile laiteuse qui crépite sur plaque chaude :',o:['oxydation','eau','dilution'],g:1,e:'Condensation, refroidisseur percé, joint ou flexible.',r:'U511b'},
    U511bq2:{q:'L’huile neuve en fût se verse directement dans le circuit hydraulique ?',o:['Oui, elle est neuve','Non : elle sort vers 21/19/16, on la filtre au remplissage','Seulement l’hiver'],g:1,e:'Un groupe de transfert filtrant : quelques minutes, et la durée de vie de la pompe double.',r:'U511b'},
  },
  caps:[
    {id:'U511a', sec:'2.11.1 – 2.11.2', t:'Température, seuil des 70 °C, échauffement', quiz:['U511aq1','U511aq2'], ex:{keys:['U511a_t','U511a_cau'], lbl:'Chiffrer un échauffement'},
     body:()=>`${window.capVideo('videos/u511-echauffement/capsule.mp4','Le seuil des septante degrés (0 min 41)',2)}${tpGoal('Je chiffre ce qu’un échauffement coûte au lubrifiant et je cherche la cause.')}
      ${tbl(['Organe','Normal','Alerte'],[['Palier à roulement','ambiante + 20 à 40 °C','> 70 °C'],['Carter de réducteur','50 à 80 °C','> 85 °C ou + 15 °C sur l’historique'],['Huile hydraulique','40 à 60 °C','> 70 °C']])}
      ${tmF('durée réelle = durée de référence ÷ 2^(écart au-dessus de la référence ÷ 10)','graisse : ÷ 2 tous les 15 °C au-dessus de 70 °C')}
      ${tpRet('Un échauffement qui n’a aucune cause mécanique existe : carter encrassé, ailettes bouchées, capot ajouté. C’est la première chose à regarder et la moins chère à corriger.')}
      ${(v=>exbox('U511aw',`Huile donnée pour ${v.Lh} h à 60 °C, réducteur à ${v.T} °C · graisse à regraisser toutes les ${v.Ig} h à 70 °C, palier à ${v.Tg} °C`,''))(v511a())}
      ${exbox('U511ac','Ce qui trahit chaque cause d’échauffement','')}`,
     mount:root=>{ const v=v511a();
       tmDrill(root,'U511aw','U511a_t',[{q:'Durée de vie réelle de l’huile',unit:'h',ans:v.Lh/2**((v.T-60)/10)},{q:'Intervalle de regraissage',unit:'h',ans:v.Ig/2**((v.Tg-70)/15)}],'Juste. Le vrai message n’est pas « vidangez plus souvent » : c’est « cherchez pourquoi ça chauffe ».');
       tmSort(root,'U511ac','U511a_cau',[['sur','Sur-graissage'],['pre','Précharge excessive'],['des','Désalignement'],['chg','Surcharge']],[['Apparaît juste après un appoint, graisse sortie par le joint','sur'],['Dès la première mise en route après intervention','pre'],['Les deux paliers chauffent, vibration axiale','des'],['Corrélé à la production, intensité moteur élevée','chg']]);
     }},
    {id:'U511b', sec:'2.11.2 – 2.11.3', t:'Dégradation d’un fluide et tendance', quiz:['U511bq1','U511bq2'], ex:{keys:['U511b_sen','U511b_tr'], lbl:'Diagnostic sensoriel et tendance'},
     body:()=>`${tpGoal('Je fais le diagnostic sensoriel d’une huile, je prélève correctement et je chiffre une tendance.')}
      ${tbl(['Mécanisme','Ce qu’on observe','Viscosité'],[['Oxydation','foncée, odeur âcre, vernis','augmente'],['Pollution particulaire','trouble, dépôt, filtre qui colmate vite','peu d’effet'],['Eau','laiteuse, crépite sur plaque chaude','variable'],['Dilution','odeur étrangère, très fluide','diminue']])}
      <p>On prélève <b>machine chaude et en fonctionnement</b>, toujours au même point, dans un flacon propre, en jetant les premiers centilitres. Une analyse se lit par <b>concordance de deux indicateurs</b>, jamais sur un seul chiffre.</p>
      ${tmF('pente = (dernière − départ de la dérive) ÷ nombre d’intervalles · délai = (seuil − dernière) ÷ pente','')}
      ${exbox('U511bs','Quel mécanisme ?','')}
      ${(v=>exbox('U511bw',`Palier relevé chaque semaine : ${v.s.join(' — ')} °C · alerte 70 °C, arrêt 85 °C`,'Pente sur les trois derniers relevés.'))(v511b())}`,
     mount:root=>{ const v=v511b(), s=v.s, p=(s[5]-s[3])/2;
       tmSort(root,'U511bs','U511b_sen',[['ox','Oxydation'],['eau','Eau'],['dil','Dilution'],['pol','Pollution']],[['Couleur foncée, odeur aigre','ox'],['Aspect laiteux','eau'],['Odeur de solvant, huile très fluide','dil'],['Granuleuse entre les doigts','pol'],['Collante et filante','ox']]);
       tmDrill(root,'U511bw','U511b_tr',[{q:'Pente',unit:'°C/semaine',ans:p},{q:'Délai avant le seuil d’arrêt',unit:'semaines',ans:(85-s[5])/p}],'Juste : on réagit dès que la dérive commence, pas au seuil d’alerte.');
     }},
  ],
  prereq:[{t:'Chiffrer l’effet d’un échauffement sur un lubrifiant et en chercher la cause.',cap:'U511a'},{t:'Faire un diagnostic sensoriel d’huile et chiffrer une tendance.',cap:'U511b'}],
});

/* =================== 7 — Vibrations (2.12) =================== */
const v512a=()=>vx('U512a_f',{n:[980,1450,1470,2900],Z:[17,23,31],cr:[2.1,2.6,3.2],k:[1.41,4.5]});
const v512b=()=>vx('U512b_iso',{s:[[1.6,1.8,2.4,3.3],[1.5,1.7,2.3,3.1],[1.9,2.0,2.6,3.6]]});
defTPM(6, 7, {
  Q:{
    U512aq1:{q:'Un roulement écaillé peut-il donner une vitesse globale normale ?',o:['Non','Oui : son énergie est en haute fréquence, on relève aussi l’accélération','Seulement à l’arrêt'],g:1,e:'D’où les deux valeurs du vibromètre : vitesse globale et valeur haute fréquence.',r:'U512a'},
    U512aq2:{q:'Facteur de crête de 4,7 :',o:['sinus pur','chocs : roulement ou jeu','balourd'],g:1,e:'Un sinus pur donne 1,41.',r:'U512a'},
    U512bq1:{q:'Pic dominant à 2× avec composante axiale forte :',o:['balourd','désalignement','jeu'],g:1,e:'Un balourd est purement radial, à 1×.',r:'U512b'},
    U512bq2:{q:'En zone C de l’ISO 10816, tu…',o:['arrêtes immédiatement','planifies et rapproches les relevés','ne fais rien'],g:1,e:'Zone D, ou montée brutale : arrêter et transmettre.',r:'U512b'},
  },
  caps:[
    {id:'U512a', sec:'2.12.1 – 2.12.2', t:'Fréquences et grandeurs vibratoires', quiz:['U512aq1','U512aq2'], ex:{keys:['U512a_f','U512a_gr'], lbl:'Fréquences et facteur de crête'},
     body:()=>`${tpGoal('Je convertis une vitesse en hertz, je calcule une fréquence d’engrènement et je choisis la bonne grandeur.')}
      ${tmF('fr = n ÷ 60 · f engrènement = Z × fr · facteur de crête = crête ÷ RMS','1 450 tr/min = 24,2 Hz · sinus pur : RMS = crête ÷ √2')}
      ${tbl(['Grandeur','Bande','Ce qu’elle montre'],[['Déplacement (µm)','< 10 Hz','machines lentes, arbre voilé'],['Vitesse (mm/s RMS)','10 à 1 000 Hz','balourd, désalignement, jeu — la grandeur des normes'],['Accélération (m/s²)','> 1 000 Hz','roulements naissants, cavitation']])}
      ${tpRet('Le premier geste devant un spectre : calculer fr et lire l’axe en multiples (1×, 2×, 3×). Sans cela, aucun diagnostic n’est possible.')}
      ${(v=>exbox('U512aw',`Pignon de ${v.Z} dents à ${v.n} tr/min · relevé : RMS ${fr(v.cr,1)} mm/s, crête ${fr(v.cr*v.k,2)} mm/s`,''))(v512a())}
      ${exbox('U512ag','Quelle grandeur relever ?','')}`,
     mount:root=>{ const v=v512a(), f=v.n/60;
       tmDrill(root,'U512aw','U512a_f',[{q:'Fréquence de rotation',unit:'Hz',ans:f},{q:'Fréquence d’engrènement',unit:'Hz',ans:v.Z*f},{q:'Facteur de crête',unit:'',ans:v.k}],v.k>3?'Juste : facteur de crête élevé, le signal contient des chocs.':'Juste : facteur de crête d’un sinus, pas de choc.');
       tmSort(root,'U512ag','U512a_gr',[['dep','Déplacement'],['vit','Vitesse'],['acc','Accélération']],[['Agitateur à 45 tr/min','dep'],['Balourd d’un ventilateur à 1 450 tr/min','vit'],['Défaut de roulement naissant','acc'],['Désalignement d’accouplement','vit'],['Cavitation','acc']]);
     }},
    {id:'U512b', sec:'2.12.3 – 2.12.4', t:'Signatures de défaut et ISO 10816', quiz:['U512bq1','U512bq2'], ex:{keys:['U512b_sig','U512b_iso'], lbl:'Signatures et décision'},
     body:()=>`${window.capVideo('videos/u512-signatures/capsule.mp4','Signatures de défaut et ISO 10816 (0 min 41)',2)}${tpGoal('Je nomme un défaut par la forme du spectre et je situe une valeur dans l’ISO 10816 pour décider.')}
      ${tbl(['Défaut','Fréquence','Direction'],[['Balourd','1×, pic unique','radiale'],['Désalignement','2× dominant','axiale marquée'],['Jeu mécanique','1×, 2×, 3×, 4×…, parfois 0,5×','radiale'],['Roulement','non entière (3,47×…)','radiale, haute fréquence'],['Engrènement','Z × fr, bandes latérales','radiale']])}
      ${tbl(['ISO 10816-3, groupe 2 (15 – 300 kW)','A/B','B/C','C/D'],[['Fondation rigide (massif béton)','1,4','2,8','4,5'],['Fondation souple (châssis, plots)','2,3','4,5','7,1']])}
      ${tpVig('Le voyant vert / orange / rouge d’un vibromètre de poche n’est pas un diagnostic. On note la valeur chiffrée, on la compare à la classe et à l’historique. Et on sait dire : « cela sort de mon champ d’intervention, je transmets au responsable avec le relevé ».')}
      ${exbox('U512bs','Quel défaut ?','')}
      ${(v=>exbox('U512bw',`Moteur 55 kW sur massif béton, relevés mensuels : ${v.s.map(x=>fr(x,1)).join(' — ')} mm/s RMS`,'Pente sur les trois derniers relevés.'))(v512b())}`,
     mount:root=>{ const v=v512b(), s=v.s, p=(s[3]-s[1])/2;
       tmSort(root,'U512bs','U512b_sig',[['bal','Balourd'],['des','Désalignement'],['jeu','Jeu'],['rlt','Roulement']],[['Pic seul à 1×, radial','bal'],['2× avec axiale presque égale à la radiale','des'],['Harmoniques 1× à 6× et un pic à 0,5×','jeu'],['Pic à 3,45× la fréquence de rotation','rlt']]);
       tmDrill(root,'U512bw','U512b_iso',[{q:'Pente',unit:'mm/s par mois',ans:p},{q:'Délai avant la zone D (4,5 mm/s)',unit:'mois',ans:(4.5-s[3])/p}],'Juste : zone C — on planifie, on rapproche les relevés et on transmet avec la pente et le délai.');
     }},
  ],
  prereq:[{t:'Calculer fr et une fréquence d’engrènement, choisir la grandeur vibratoire.',cap:'U512a'},{t:'Nommer un défaut à sa signature et décider avec l’ISO 10816.',cap:'U512b'}],
});

/* ##### UAA6 : chapitres 5.1 à 5.5 et 5.7 ##### */
/* =================== 8 — Reprise et grandeurs du diagnostic (5.1) =================== */
const v61a=()=>vx('U61a_od',{P:[4,7.5,11,15],n:[940,1450,2900],p:[120,160,180],Q:[18,25,30],D:[50,63,80]});
const v61b=()=>vx('U61b_tr',{s:[[52,54,53,61,68],[48,49,48,55,63],[55,56,55,62,70]]});
defTPM(6, 8, {
  Q:{
    U61aq1:{q:'Un palier est à 85 °C. Que peux-tu conclure, avec cette seule mesure ?',o:['Le roulement est mort','De l’énergie se dissipe là : il faut croiser une deuxième grandeur','Rien du tout'],g:1,e:'Une grandeur seule ouvre des hypothèses ; deux grandeurs croisées en ferment.',r:'U61a'},
    U61aq2:{q:'Un rendement peut expliquer un écart d’un facteur 10 ?',o:['Oui','Non : un facteur 10 est une erreur d’unité, de virgule ou de source','Seulement en hydraulique'],g:1,e:'Un rendement explique 10, 20, parfois 40 % d’écart, jamais un facteur 10.',r:'U61a'},
    U61bq1:{q:'Trois relevés médiocres mais comparables, ou une mesure précise et unique ?',o:['La mesure précise','Les trois relevés : ils donnent une tendance','C’est pareil'],g:1,e:'C’est la phrase à retenir du chapitre.',r:'U61b'},
    U61bq2:{q:'Seuil d’alerte franchi : la décision est de…',o:['arrêter tout de suite','planifier : rapprocher les relevés, préparer la pièce, proposer une date','ne rien faire'],g:1,e:'Au seuil d’arrêt : arrêter et transmettre, « je ne décide pas de redémarrer ».',r:'U61b'},
  },
  caps:[
    {id:'U61a', sec:'5.1.1', t:'Les six grandeurs et les ordres de grandeur', quiz:['U61aq1','U61aq2'], ex:{keys:['U61a_od','U61a_gr'], lbl:'Attendus et instruments'},
     body:()=>`${tpGoal('Je calcule l’attendu de tête ou presque, et je sais ce que chaque grandeur ne peut pas dire.')}
      ${tbl(['Grandeur','Se mesure avec','Révèle d’abord'],[['Couple (N·m)','clé dynamométrique, intensité moteur','frottement, arc-boutement, frein qui traîne'],['Vitesse (tr/min)','tachymètre, stroboscope','glissement, patinage, erreur de rapport'],['Pression (bar)','manomètre, différentiel','perte de charge, limiteur déréglé, fuite interne'],['Débit (l/min)','débitmètre, chronométrage d’une course','fuite, pompe usée, étranglement'],['Température (°C)','sonde à contact, infrarouge','frottement, lubrification, surcharge'],['Vibration (mm/s)','vibromètre','balourd, désalignement, jeu, roulement']])}
      ${tmF('C = 9 550 × P ÷ n · F = p × S · P (kW) = p (bar) × Q (l/min) ÷ 600','repères : un vérin ⌀ 80 à 6 bar pousse ≈ 3 000 N · un moteur à 1 450 tr/min donne ≈ 6,6 N·m par kW')}
      ${tmErr('« ça chauffe, donc le roulement est mort »','Trop de graisse, pas assez, mauvaise graisse, désalignement, courroie trop tendue, roulement dégradé : au moins six causes. Une vibration normale au même palier écarte le roulement.')}
      ${(v=>exbox('U61aw',`Moteur ${fr(v.P,1)} kW à ${v.n} tr/min · groupe hydraulique ${v.Q} l/min à ${v.p} bar · vérin ⌀ ${v.D} à ${v.p} bar`,'Vérifie l’ordre de grandeur avant d’écrire.'))(v61a())}
      ${exbox('U61ag','Avec quoi mesures-tu ?','')}`,
     mount:root=>{ const v=v61a();
       tmDrill(root,'U61aw','U61a_od',[{q:'Couple nominal du moteur',unit:'N·m',ans:9550*v.P/v.n},{q:'Puissance hydraulique',unit:'kW',ans:v.p*v.Q/600},{q:'Force théorique du vérin',unit:'kN',ans:v.p/10*PI*v.D**2/4/1000}]);
       tmSort(root,'U61ag','U61a_gr',[['tach','Tachymètre'],['man','Manomètre'],['vib','Vibromètre'],['pin','Pince ampèremétrique']],[['Une courroie patine-t-elle ?','tach'],['Un filtre est-il colmaté ?','man'],['Le balourd d’un ventilateur','vib'],['Un couple résistant anormal','pin']]);
     }},
    {id:'U61b', sec:'5.1.2 – 5.1.4', t:'Valeur, écart, tendance et rapport', quiz:['U61bq1','U61bq2'], ex:{keys:['U61b_tr','U61b_nat'], lbl:'Tendance et rapport'},
     body:()=>`${window.capVideo('videos/u61-tendance/capsule.mp4','Valeur, écart, tendance (0 min 40)',2)}${tpGoal('Je lis un relevé à trois niveaux, je chiffre un délai et j’écris un rapport qui distingue le mesuré de l’estimé.')}
      ${tbl(['Niveau','Se compare à','Répond à'],[['La valeur','la plage de référence','ai-je le droit de faire tourner ?'],['L’écart','l’historique, la machine jumelle, le point symétrique','qu’est-ce qui se distingue ?'],['La tendance','au moins trois relevés','combien de temps me reste-t-il ?']])}
      ${tmF('pente = (dernière − départ) ÷ nombre d’intervalles · délai = (seuil − dernière) ÷ pente','si la pente s’accélère, le délai calculé est un maximum optimiste : on le dit')}
      ${tpRet('Dans un rapport : <b>mesuré</b> (avec quoi, dans quelles conditions), <b>calculé</b> (à partir de quoi), <b>estimé</b> (sur quelle base), et <b>non mesuré</b> — une mesure manquante annoncée vaut mieux qu’un trou silencieux.')}
      ${(v=>exbox('U61bw',`Relevés mensuels : ${v.s.join(' — ')} °C · alerte 75 °C, arrêt 85 °C`,'Pente sur les trois derniers relevés.'))(v61b())}
      ${exbox('U61bn','Mesuré, calculé, estimé ou conclusion non étayée ?','')}`,
     mount:root=>{ const s=v61b().s, p=(s[4]-s[2])/2;
       tmDrill(root,'U61bw','U61b_tr',[{q:'Pente',unit:'°C/mois',ans:p},{q:'Délai avant le seuil d’alerte',unit:'mois',ans:(75-s[4])/p},{q:'Délai avant le seuil d’arrêt',unit:'mois',ans:(85-s[4])/p}],'Juste. Les premiers relevés étaient plats : la première question est « qu’est-ce qui a changé à ce moment-là ? ».');
       tmSort(root,'U61bn','U61b_nat',[['mes','Mesuré'],['cal','Calculé'],['est','Estimé'],['non','Non étayé']],[['Vibration palier 2 : 4,1 mm/s RMS, radiale horizontale, en charge','mes'],['Couple résistant 132 N·m, déduit de l’intensité relevée à 21 A','cal'],['Seuil atteint dans quatre à six semaines, sur trois relevés','est'],['Le roulement est en fin de vie','non']]);
     }},
  ],
  prereq:[{t:'Calculer l’attendu et choisir la grandeur à croiser.',cap:'U61a'},{t:'Chiffrer une tendance et rédiger un rapport honnête.',cap:'U61b'}],
});

/* =================== 9 — Les mécanismes de défaillance (5.2) =================== */
const v62a=()=>vx('U62a_l',{C:[29,41,62],P:[2.5,4,8.5],m:[1.24,1.5,1.71]});
defTPM(6, 9, {
  Q:{
    U62aq1:{q:'Une pompe de quatre mois cavite. Tu remplaces la pompe ?',o:['Oui','Non : la cause est à l’aspiration ; la neuve cavitera aussi','Oui, et on augmente la vitesse'],g:1,e:'Dépression à l’aspiration, filtre, niveau en fonctionnement : avant de toucher la pompe.',r:'U62a'},
    U62aq2:{q:'Rayures parallèles régulières : on change…',o:['le filtre et l’étanchéité, pas seulement la pièce','seulement la pièce','le lubrifiant contre un plus épais'],g:0,e:'Abrasion = lubrifiant sale. L’ongle sent un fin sillon régulier.',r:'U62a'},
    U62bq1:{q:'Un arbre qui a tourné huit ans casse en fatigue. La bonne question :',o:['« pourquoi ici ? »','« pourquoi maintenant ? » — qu’est-ce qui a changé','« qui l’a monté ? »'],g:1,e:'La rupture désigne l’endroit le plus faible, pas la cause de la surcharge.',r:'U62b'},
    U62bq2:{q:'Remplacer tous les roulements tous les six mois en vie utile…',o:['augmente la fiabilité','réintroduit des pannes de jeunesse à chaque fois','ne change rien'],g:1,e:'Le préventif systématique mal placé fabrique des pannes.',r:'U62b'},
  },
  caps:[
    {id:'U62a', sec:'5.2.1 – 5.2.2', t:'Usures, grippage, corrosion, cavitation', quiz:['U62aq1','U62aq2'], ex:{keys:['U62a_act','U62a_l'], lbl:'Action utile et surcharge'},
     body:()=>`${window.capVideo('videos/u62-defaillance/capsule.mp4','Lire une pièce déposée (0 min 41)',2)}${tpGoal('Je lis une pièce déposée pour remonter à la cause, et je chiffre l’effet d’une surcharge sur un roulement.')}
      ${tbl(['Mode','Ce qu’on voit','Action qui empêche la récidive'],[['Abrasive','rayures parallèles, cotes qui diminuent','filtration, étanchéité, propreté'],['Adhésive','arrachements, transfert, coloration','produit, quantité, périodicité, refroidissement'],['Fatigue de contact','écaillage à bords nets','vérifier la charge réelle'],['Fretting','poudre rouge-brun, marques au pas des billes','isoler des vibrations, tourner l’arbre de secours']])}
      <p><b>Cavitation</b> : bruit de gravier, à l’aspiration, surface spongieuse. <b>Érosion</b> : particules qui usinent la paroi aux coudes et restrictions, surface polie orientée dans le sens de l’écoulement.</p>
      ${tmF('L₁₀ = (C ÷ P)³ · L₁₀h = L₁₀ × 10⁶ ÷ (60 × n)','+ 25 % de charge → durée ÷ 2 · × 2 → ÷ 8')}
      ${exbox('U62as','Quelle action empêche la récidive ?','')}
      ${(v=>exbox('U62aw',`Roulement C = ${v.C} kN, charge ${fr(v.P,1)} kN à 1 450 tr/min · une courroie trop tendue multiplie la charge par ${fr(v.m,2)}`,''))(v62a())}`,
     mount:root=>{ const v=v62a(), L1=(v.C/v.P)**3, L2=(v.C/(v.P*v.m))**3;
       tmSort(root,'U62as','U62a_act',[['fil','Filtration, étanchéité'],['lub','Revoir la lubrification'],['chg','Vérifier la charge réelle'],['vib','Isoler des vibrations']],[['Rayures fines parallèles sur un coussinet','fil'],['Coloration bleutée et matière transférée','lub'],['Cratères sur une piste, durée bien sous le calcul','chg'],['Poudre rouge-brun sur une pompe de secours immobile','vib']]);
       tmDrill(root,'U62aw','U62a_l',[{q:'L₁₀h à la charge normale',unit:'h',ans:L1*1e6/87000},{q:'L₁₀h avec la courroie trop tendue',unit:'h',ans:L2*1e6/87000},{q:'Durée de vie divisée par',unit:'',ans:L1/L2}],'Juste : la tension de courroie se règle au tensiomètre, jamais au pouce.');
     }},
    {id:'U62b', sec:'5.2.1 – 5.2.4', t:'Chronologie du grippage, faciès, courbe en baignoire', quiz:['U62bq1','U62bq2'], ex:{keys:['U62b_gri','U62b_bai'], lbl:'Lire l’histoire de la pièce'},
     body:()=>`${tpGoal('Je situe un grippage dans sa chronologie, je lis un faciès et je situe une panne dans la vie de l’équipement.')}
      <p>Une coloration bleue ne s’obtient pas en une minute : si la pièce est colorée, le défaut durait depuis longtemps — et la question devient « pourquoi personne ne l’a vu ? ».</p>
      ${tbl(['Fatigue : trois questions','Ce que la réponse dit'],[['Où est l’amorce ?','changement de section, gorge, filet, marque d’outil, piqûre'],['Taille de la zone finale ?','petite = contrainte modérée, fissure longtemps propagée'],['Une ou plusieurs amorces ?','plusieurs = contrainte élevée ou surface dégradée']])}
      ${tbl(['Période','Causes typiques','Où chercher'],[['Jeunesse','montage, réglage, pièce non conforme','procédure de mise en service'],['Vie utile','corps étranger, surcharge accidentelle','ce qui a changé dans l’exploitation'],['Usure','fatigue, vieillissement','plan de maintenance préventive']])}
      ${exbox('U62bg','Remets dans l’ordre les cinq temps du grippage','')}
      ${exbox('U62bb','À quelle période de la courbe en baignoire ?','')}`,
     mount:root=>{
       tmOrder(root,'U62bg','U62b_gri',['Le film s’amincit','Les aspérités se touchent','Micro-soudures puis arrachements','Coloration bleue, brune ou paille','Soudure et blocage']);
       tmSort(root,'U62bb','U62b_bai',[['jeu','Jeunesse'],['vie','Vie utile'],['usu','Usure']],[['Trois motoréducteurs sur vingt en panne dans les six premières semaines','jeu'],['Une panne isolée après un corps étranger, la deuxième année','vie'],['Pannes qui s’accumulent la quatrième année','usu'],['Pompe neuve qui cavite','jeu']]);
     }},
  ],
  prereq:[{t:'Remonter d’une pièce déposée à la cause, chiffrer une surcharge.',cap:'U62a'},{t:'Lire un grippage, un faciès, et situer une panne sur la courbe en baignoire.',cap:'U62b'}],
});

/* =================== 10 — Vibrations et analyse (5.3) =================== */
const v63a=()=>vx('U63a_f',{n:[1450,1470,2900],Z:[8,9,11],k:[0.4,0.6]});
const v63b=()=>vx('U63b_d',{s:[[2.6,3.0,4.1,5.6],[2.4,2.9,3.9,5.3],[2.8,3.2,4.4,5.9]]});
defTPM(6, 10, {
  Q:{
    U63aq1:{q:'Un pic à 3,00× la fréquence de rotation est-il un défaut de roulement ?',o:['Oui','Non : un défaut de roulement tombe sur une fréquence non entière','Peut-être'],g:1,e:'Un pic à 3,47× est un roulement ; un pic à 3,00× ne l’est pas.',r:'U63a'},
    U63aq2:{q:'Des bandes latérales espacées de la fréquence de l’arbre d’entrée désignent…',o:['la roue de sortie','le pignon d’entrée','le moteur'],g:1,e:'Le spectre nomme l’arbre, ce qu’aucune autre mesure ne sait faire.',r:'U63a'},
    U63bq1:{q:'Machine arrêtée, le vibromètre lit encore 4,9 mm/s au même point :',o:['la machine est très dégradée','la vibration vient d’ailleurs (sol, tuyauterie, voisine)','le vibromètre est en panne'],g:1,e:'Arrêter la machine mesurée et remesurer : s’il reste du signal, il est extérieur.',r:'U63b'},
    U63bq2:{q:'5,2 mm/s sur un 45 kW : châssis mécanosoudé ou massif béton, même décision ?',o:['Oui','Non : zone C sur fondation souple, zone D sur fondation rigide','On ne peut pas savoir'],g:1,e:'Se tromper de colonne, c’est arrêter une machine saine ou laisser tourner une machine qui se détruit.',r:'U63b'},
  },
  caps:[
    {id:'U63a', sec:'5.3.1 – 5.3.3', t:'Fréquences de roulement et bandes latérales', quiz:['U63aq1','U63aq2'], ex:{keys:['U63a_f'], lbl:'Identifier un pic'},
     body:()=>`${window.capVideo('videos/u63-roulement/capsule.mp4','Reconnaître un défaut de roulement (0 min 39)',2)}${tpGoal('Je calcule les fréquences de défaut d’un roulement et je dis si un pic relevé en est un.')}
      ${tmF('bague extérieure ≈ 0,4 × Z × fr · bague intérieure ≈ 0,6 × Z × fr','Z : nombre d’éléments roulants · coefficients approchés (0,38 – 0,42 et 0,58 – 0,62) : 5 % d’écart est normal')}
      <p>La bague intérieure tourne avec l’arbre : son défaut entre et sort de la zone chargée à chaque tour, ce qui produit des <b>bandes latérales espacées de fr</b>. Un défaut de bague extérieure donne un pic net, sans bandes.</p>
      ${tpRet('L’ordre de lecture d’un spectre : fr et axe en multiples · pic dominant et son rang · harmoniques · bandes latérales · bruit de fond · trois directions.')}
      ${(v=>exbox('U63aw',`Ventilateur à ${v.n} tr/min, roulement à ${v.Z} billes · pic relevé à ${fr(v.k*v.Z*v.n/60*0.98,1)} Hz`,'Donne le rang avec deux décimales.'))(v63a())}`,
     mount:root=>{ const v=v63a(), f=v.n/60, pic=+(v.k*v.Z*f*0.98).toFixed(1);
       tmDrill(root,'U63aw','U63a_f',[{q:'Fréquence de rotation',unit:'Hz',ans:f},{q:'Défaut de bague extérieure',unit:'Hz',ans:0.4*v.Z*f},{q:'Défaut de bague intérieure',unit:'Hz',ans:0.6*v.Z*f},{q:'Rang du pic relevé',unit:'×',ans:pic/f,tol:0.01}],`Juste : rang non entier, et à 2 % de la bague ${v.k===0.4?'extérieure':'intérieure'}. ${v.k===0.6?'Confirmation à chercher : des bandes latérales espacées de fr.':'Pic net attendu, sans bandes latérales.'}`);
     }},
    {id:'U63b', sec:'5.3.3 – 5.3.4', t:'Les trois pièges et la décision ISO 10816', quiz:['U63bq1','U63bq2'], ex:{keys:['U63b_pie','U63b_d'], lbl:'Pièges et délai'},
     body:()=>`${tpGoal('Je détecte un relevé invalide par un geste sur la machine, et je décide avec la bonne colonne de l’ISO 10816.')}
      ${tbl(['Piège','Le geste qui le détecte'],[['Vitesse variable','relever toujours au même régime, noter le régime réel mesuré'],['Résonance de la structure','test au lâcher, ou faire varier légèrement le régime'],['Vibration venue d’ailleurs','arrêter la machine mesurée et remesurer']])}
      ${tbl(['ISO 10816-3','Fondation','A/B','B/C','C/D'],[['Groupe 2 (15 – 300 kW)','rigide','1,4','2,8','4,5'],['','souple','2,3','4,5','7,1'],['Groupe 1 (> 300 kW)','rigide','2,3','4,5','7,1'],['','souple','3,5','7,1','11,0']])}
      ${tpVig('La phrase attendue à l’épreuve : « le point a dérivé de tant à tant en tant de semaines ; cela sort de mon champ d’intervention, je transmets au responsable avec le relevé ».')}
      ${exbox('U63bp','Quel piège ?','')}
      ${(v=>exbox('U63bw',`Ventilateur 90 kW sur châssis mécanosoudé, relevés mensuels : ${v.s.map(x=>fr(x,1)).join(' — ')} mm/s RMS`,'Pente sur les trois derniers relevés.'))(v63b())}`,
     mount:root=>{ const s=v63b().s, p=(s[3]-s[1])/2;
       tmSort(root,'U63bp','U63b_pie',[['var','Vitesse variable'],['res','Résonance'],['ext','Vibration extérieure']],[['Relevés qui alternent haut et bas sans intervention, sur un variateur','var'],['L’amplitude change beaucoup pour une petite variation de vitesse','res'],['Il reste du signal machine arrêtée','ext'],['Une petite pompe donne une énorme vibration sur un châssis souple','res']]);
       tmDrill(root,'U63bw','U63b_d',[{q:'Seuil C/D applicable',unit:'mm/s',ans:7.1,tol:0.001},{q:'Pente',unit:'mm/s par mois',ans:p},{q:'Délai avant la zone D',unit:'mois',ans:(7.1-s[3])/p}],'Juste : groupe 2, fondation souple. La pente s’accélère : le délai est optimiste, on l’écrit.');
     }},
  ],
  prereq:[{t:'Calculer les fréquences de défaut d’un roulement et identifier un pic.',cap:'U63a'},{t:'Détecter les trois pièges et décider avec l’ISO 10816.',cap:'U63b'}],
});

/* =================== 11 — Mécanique des fluides appliquée (5.4) =================== */
const v64a=()=>vx('U64a_v',{D:[63,80,100],d:[35,36,45],p:[140,160],r:[0.74,0.7,0.78]});
const v64b=()=>vx('U64b_f',{n1:[3,4,6],n2:[1,2],h:[4000,6000],e:[0.18,0.22,0.25],Q:[20,25,30],p:[150,180]});
defTPM(6, 11, {
  Q:{
    U64aq1:{q:'La force manque mais la pression est bonne au vérin. Famille de causes ?',o:['Perte de charge dans le circuit','La force se perd dans le vérin ou le mécanisme : frottement, contre-pression, fuite interne','La pompe ne suit pas'],g:1,e:'Une seule mesure — un manomètre sur la chambre du vérin, en charge — divise le problème en deux.',r:'U64a'},
    U64aq2:{q:'Un flexible dont la nappe intérieure s’est décollée se diagnostique…',o:['à l’œil, à l’arrêt','en mesurant la pression de part et d’autre, en marche','en soufflant dedans'],g:1,e:'À l’arrêt le lambeau retombe : le flexible paraît neuf.',r:'U64a'},
    U64bq1:{q:'L’huile d’un groupe chauffe. Le premier contrôle :',o:['installer un échangeur','vérifier si le limiteur décharge en permanence','changer l’huile'],g:1,e:'Un échauffement apparu est un défaut ; un échauffement qui a toujours existé est un dimensionnement.',r:'U64b'},
    U64bq2:{q:'Une fuite de 2 mm coûte, par rapport à une de 1 mm…',o:['deux fois plus','environ quatre fois plus','autant'],g:1,e:'Le débit d’une fuite croît avec le carré du diamètre : on commence par la plus grosse.',r:'U64b'},
  },
  caps:[
    {id:'U64a', sec:'5.4.1 – 5.4.2', t:'Le raisonnement par bilan et la perte de charge', quiz:['U64aq1','U64aq2'], ex:{keys:['U64a_v','U64a_cir'], lbl:'Attendu, relevé, écart'},
     body:()=>`${window.capVideo('videos/u64-bilan/capsule.mp4','Le raisonnement par bilan (0 min 43)',2)}${tpGoal('Je calcule l’attendu d’un vérin, je l’oppose au relevé et je localise une perte de charge par mesures successives.')}
      ${tmF('attendu − relevé = écart','l’écart ferme la liste des hypothèses au lieu de l’ouvrir')}
      ${tbl(['Si…','Alors…'],[['la force manque, pression bonne au vérin','frottement interne, contre-pression, mauvaise section supposée'],['la pression n’arrive pas au vérin, bonne à la pompe','perte de charge : filtre, flexible, distributeur, limiteur'],['la pression tombe dès que le vérin travaille','la pompe ne suit pas : usure, fuite interne, limiteur']])}
      ${tmErr('la section côté tige','Un ⌀ 80 tige 36 perd 20 % de section au retour : la force y est 20 % plus faible, sans que rien ne soit usé. C’est le calcul qui était faux.')}
      <p>On relève la pression <b>de proche en proche, dans le sens de l’écoulement, machine en charge</b>. La chute qui sort de l’ordinaire désigne le tronçon. Filtre : quelques dixièmes de bar neuf. Distributeur : 3 à 8 bar. Flexible : quelques bars.</p>
      ${(v=>exbox('U64aw',`Vérin hydraulique ⌀ ${v.D}, tige ⌀ ${v.d}, ${v.p} bar · on relève en poussée ${fr(Math.round(v.r*v.p/10*PI*v.D**2/4/100)*100,0)} N`,''))(v64a())}
      ${exbox('U64ac','Relevés en charge : pompe 180 · après filtre 176 · après distributeur 171 · entrée flexible 169 · sortie flexible 128 · vérin 126 bar','Remets les tronçons de la chute la plus faible à la plus forte.')}`,
     mount:root=>{ const v=v64a(), S=PI*v.D**2/4, Sa=PI*(v.D**2-v.d**2)/4, F=v.p/10*S, R=Math.round(v.r*F/100)*100;
       tmDrill(root,'U64aw','U64a_v',[{q:'Force attendue en poussée',unit:'N',ans:F},{q:'Force attendue en traction',unit:'N',ans:v.p/10*Sa},{q:'Force manquante en poussée',unit:'%',ans:(F-R)/F*100}],'Juste : un écart de cet ordre se tranche par un manomètre sur la chambre du vérin.');
       tmOrder(root,'U64ac','U64a_cir',['Distributeur → entrée flexible : 2 bar','Sortie flexible → vérin : 2 bar','Pompe → filtre : 4 bar','Filtre → distributeur : 5 bar','Entrée → sortie flexible : 41 bar — c’est là']);
     }},
    {id:'U64b', sec:'5.4.3 – 5.4.4', t:'Le coût d’une fuite et l’échauffement hydraulique', quiz:['U64bq1','U64bq2'], ex:{keys:['U64b_f','U64b_ord'], lbl:'Chiffrer en euros'},
     body:()=>`${tpGoal('Je chiffre une fuite d’air et une puissance perdue jusqu’aux euros, pour faire accepter l’intervention.')}
      ${tmF('débit perdu à 6 bar : ⌀ 0,5 → 18 · ⌀ 1 → 72 · ⌀ 2 → 290 · ⌀ 3 → 650 Nl/min','énergie ≈ 0,10 à 0,14 kWh par Nm³ · coût = énergie × prix du kWh')}
      ${tmF('P perdue = P absorbée − P hydraulique · P hydraulique (kW) = p × Q ÷ 600','toute la puissance perdue devient de la chaleur dans l’huile')}
      ${tpVig('Ajouter un échangeur au lieu de chercher la cause : on continue à payer les kilowatts perdus, et le composant qui fuit continue de se dégrader. Et l’huile à 80 °C au lieu de 55 °C dure cinq à six fois moins.')}
      ${(v=>exbox('U64bw',`${v.n1} fuites de ⌀ 1 mm et ${v.n2} de ⌀ 2 mm à 6 bar, compresseur ${v.h} h/an, 0,12 kWh/Nm³, ${fr(v.e,2)} €/kWh · limiteur qui décharge ${v.Q} l/min à ${v.p} bar`,''))(v64b())}
      ${exbox('U64bo','Huile qui chauffe : dans quel ordre tester ?','')}`,
     mount:root=>{ const v=v64b(), q=v.n1*72+v.n2*290, kwh=q*60/1000*v.h*0.12, Pl=v.p*v.Q/600;
       tmDrill(root,'U64bw','U64b_f',[{q:'Débit total perdu',unit:'Nl/min',ans:q},{q:'Coût annuel des fuites',unit:'€',ans:kwh*v.e},{q:'Puissance dissipée par le limiteur',unit:'kW',ans:Pl},{q:'Coût annuel du limiteur',unit:'€',ans:Pl*v.h*v.e}],'Juste : un responsable libère un créneau pour des euros, pas pour « un sifflement ».');
       tmOrder(root,'U64bo','U64b_ord',['Le limiteur décharge-t-il en permanence ? (conduite de retour chaude)','Fuites internes : drainage de la pompe, dérive d’un vérin en charge','Étranglements : pression de proche en proche le long du circuit']);
     }},
  ],
  prereq:[{t:'Raisonner par bilan et localiser une perte de charge.',cap:'U64a'},{t:'Chiffrer une fuite et un échauffement en euros.',cap:'U64b'}],
});

/* =================== 12 — Transformation et transmission (5.5) =================== */
const v65a=()=>vx('U65a_v',{v:[[7,36.5],[6,31],[5,26.5]],mu:[0.12,0.15],L:[120,150,200],mu2:[0.12,0.25]});
const v65b=()=>vx('U65b_c',{P:[5.5,7.5,11],i1:[20,25],i2:[2,2.5],J:[8,12,15],n:[750,900,1000],t:[3,4,5]});
defTPM(6, 12, {
  Q:{
    U65aq1:{q:'Un système vis-écrou irréversible a un rendement…',o:['supérieur à 90 %','inférieur à 50 %, par construction','de 100 %'],g:1,e:'Irréversibilité et mauvais rendement sont la même chose vue de deux côtés.',r:'U65a'},
    U65aq2:{q:'Un chariot se bloque toujours au même endroit, sans bruit ; l’électrique est saine. Tu…',o:['changes le contacteur','débrayes et le manœuvres à la main','montes le thermique'],g:1,e:'S’il coince au même endroit sans moteur, c’est un arc-boutement : la recherche électrique s’arrête là.',r:'U65a'},
    U65bq1:{q:'Le rendement agit sur…',o:['la vitesse','le couple et la puissance, jamais la vitesse','les trois'],g:1,e:'La vitesse est divisée exactement par le rapport.',r:'U65b'},
    U65bq2:{q:'Vitesse de sortie conforme, intensité + 20 %, carter qui chauffe :',o:['glissement','frottement dans l’étage qui chauffe','défaut électrique'],g:1,e:'Vitesse basse = glissement · vitesse bonne mais couple élevé = frottement.',r:'U65b'},
  },
  caps:[
    {id:'U65a', sec:'5.5.1 – 5.5.2', t:'Vis-écrou, réversibilité et arc-boutement', quiz:['U65aq1','U65aq2'], ex:{keys:['U65a_v'], lbl:'Rendement et arc-boutement'},
     body:()=>`${tpGoal('Je calcule le rendement d’un vis-écrou, je dis s’il est réversible, et je reconnais un arc-boutement.')}
      ${tmF('tan α = p ÷ (π × d₂) · φ = arctan µ · η = tan α ÷ tan(α + φ)','irréversible si α ≤ φ · d₂ : diamètre moyen du filet')}
      ${tmF('arc-boutement si h > L ÷ (2 µ)','L : longueur de guidage · h : distance de l’effort à l’axe — guider long et pousser dans l’axe')}
      ${tpVig('L’irréversibilité ne remplace jamais une chandelle sous une charge levée : elle disparaît si le filet est usé, si la lubrification change ou sous vibrations.')}
      <p>Un guidage sec s’arc-boute là où le même guidage lubrifié passe : la perte de graissage divise la distance admissible par deux. Premier contrôle : la lubrification du guidage.</p>
      ${(v=>exbox('U65aw',`Vis à pas ${v.v[0]} mm, ⌀ moyen ${fr(v.v[1],1)} mm, µ = ${fr(v.mu,2)} · chariot guidé sur ${v.L} mm, µ = ${fr(v.mu2,2)}`,'Angles en degrés.'))(v65a())}`,
     mount:root=>{ const v=v65a(), a=Math.atan(v.v[0]/(PI*v.v[1])), f=Math.atan(v.mu);
       tmDrill(root,'U65aw','U65a_v',[{q:'Angle d’hélice α',unit:'°',ans:deg(a)},{q:'Angle de frottement φ',unit:'°',ans:deg(f)},{q:'Rendement',unit:'%',ans:Math.tan(a)/Math.tan(a+f)*100},{q:'Distance h maximale sans arc-boutement',unit:'mm',ans:v.L/(2*v.mu2)}],'Juste : α < φ, la vis est irréversible et son rendement est sous 50 %.');
     }},
    {id:'U65b', sec:'5.5.3 – 5.5.4', t:'Chaîne cinématique et freinage', quiz:['U65bq1','U65bq2'], ex:{keys:['U65b_c','U65b_lec'], lbl:'Calculer et lire l’écart'},
     body:()=>`${window.capVideo('videos/u65-chaine/capsule.mp4','Calculer une chaîne cinématique (0 min 37)',2)}${tpGoal('Je calcule une chaîne cinématique point par point, je lis l’écart au relevé et je calcule l’énergie d’un freinage.')}
      ${tmF('i global = i₁ × i₂ · η global = η₁ × η₂ · n sortie = n ÷ i · C sortie = C × i × η','vérification obligatoire : 9 550 × P ÷ n doit redonner le couple')}
      ${tmF('E = ½ J ω² · ω = 2π n ÷ 60 · P = E ÷ t','toute l’énergie devient de la chaleur dans la garniture')}
      ${tpRet('Un frein qui traîne : disque chaud, surconsommation moteur, odeur de garniture, poussière. Le contrôle décisif : alimentation coupée, faire tourner l’arbre à la main — il doit continuer sur sa lancée.')}
      ${(v=>exbox('U65bw',`Moteur ${fr(v.P,1)} kW à 1 450 tr/min → réducteur i = ${v.i1}, η = 0,94 → chaîne i = ${fr(v.i2,1)}, η = 0,97 · volant J = ${v.J} kg·m² à ${v.n} tr/min arrêté en ${v.t} s`,''))(v65b())}
      ${exbox('U65bl','Que désigne l’écart ?','')}`,
     mount:root=>{ const v=v65b(), C=9550*v.P/1450, i=v.i1*v.i2, w=2*PI*v.n/60, E=0.5*v.J*w*w;
       tmDrill(root,'U65bw','U65b_c',[{q:'Couple moteur',unit:'N·m',ans:C},{q:'Vitesse de sortie',unit:'tr/min',ans:1450/i},{q:'Couple de sortie',unit:'N·m',ans:C*i*0.94*0.97},{q:'Énergie à dissiper au freinage',unit:'kJ',ans:E/1000},{q:'Puissance moyenne de freinage',unit:'kW',ans:E/v.t/1000}]);
       tmSort(root,'U65bl','U65b_lec',[['gli','Glissement'],['fro','Frottement']],[['Vitesse de sortie 4 % sous le calcul','gli'],['Vitesse conforme, intensité + 20 %, carter chaud','fro'],['Courroie lustrée, poussière noire','gli'],['Disque de frein chaud en marche','fro']]);
     }},
  ],
  prereq:[{t:'Calculer un vis-écrou et reconnaître un arc-boutement.',cap:'U65a'},{t:'Calculer une chaîne cinématique, lire l’écart, calculer un freinage.',cap:'U65b'}],
});

/* =================== 13 — Synthèse et préparation de l’épreuve (5.7) =================== */
const v67b=()=>vx('U67b_p',{D:[80,100],p:[6],pv:[4.1,4.3,4.5],Fn:[3500,4000]});
defTPM(6, 13, {
  Q:{
    U67aq1:{q:'Quand retient-on une cause ?',o:['Quand elle est plausible','Quand au moins deux indices indépendants concordent et qu’aucun ne la contredit','Quand l’opérateur la confirme'],g:1,e:'C’est aussi le critère de l’épreuve.',r:'U67a'},
    U67aq2:{q:'La faute la plus lourde à l’épreuve :',o:['une erreur d’arrondi','nommer une pièce à remplacer sans nommer la cause','écrire trop long'],g:1,e:'Elle montre qu’on n’a pas compris à quoi sert la 6e année.',r:'U67a'},
    U67bq1:{q:'Pression réseau 5,9 bar, pression au vérin 4,3 bar. Le défaut est…',o:['dans le compresseur','entre les deux : conditionnement, tuyauterie, échappement','dans le vérin'],g:1,e:'Le premier contrôle : le filtre-régulateur, en cycle.',r:'U67b'},
  },
  caps:[
    {id:'U67a', sec:'5.7 · 5.7.2', t:'La démarche en sept étapes', quiz:['U67aq1','U67aq2'], ex:{keys:['U67a_et','U67a_fil'], lbl:'Démarche et filtres'},
     body:()=>`${window.capVideo('videos/u67-demarche/capsule.mp4','La démarche en sept étapes (0 min 47)',2)}${tpGoal('Je déroule la démarche complète sur une machine inconnue et j’élimine une hypothèse en justifiant pourquoi.')}
      ${tpOl(['<b>Recueillir</b> — symptôme, historique, ce qui a changé (une question à l’opérateur)','<b>Calculer</b> — ce que la machine devrait faire','<b>Relever</b> — aux points repérés, conditions notées','<b>Comparer</b> — attendu moins relevé','<b>Hiérarchiser</b> — rapidité de contrôle, probabilité, accessibilité','<b>Contrôler</b> — un contrôle par hypothèse, avec le résultat attendu si elle est vraie et si elle est fausse','<b>Conclure</b> — deux indices concordants, rapport écrit'])}
      ${tbl(['Filtre','Ce qu’il élimine'],[['L’ordre de grandeur','une hypothèse qui explique 3 % d’un écart de 30 %'],['La cohérence entre deux mesures','température haute avec vibration normale : pas le roulement'],['L’explication partielle','« la courroie patine » n’explique pas un carter qui chauffe']])}
      ${tpRet('Sans valeur attendue, il n’y a pas d’écart ; et sans écart, il ne reste que l’intuition et le remplacement au hasard.')}
      ${exbox('U67ae','Remets les sept étapes dans l’ordre','')}
      ${exbox('U67af','Quel filtre écarte l’hypothèse ?','')}`,
     mount:root=>{
       tmOrder(root,'U67ae','U67a_et',['Recueillir','Calculer','Relever','Comparer','Hiérarchiser','Contrôler','Conclure']);
       tmSort(root,'U67af','U67a_fil',[['og','Ordre de grandeur'],['coh','Cohérence'],['par','Explication partielle']],[['Un rendement dégradé pour expliquer une force dix fois trop faible','og'],['Palier à 80 °C, vibration au même palier parfaitement normale : « roulement mort »','coh'],['« La courroie patine » alors que le réducteur chauffe aussi','par'],['Usure des joints pour expliquer 40 bar perdus sur un seul flexible','og']]);
     }},
    {id:'U67b', sec:'5.7.1', t:'Situation complète : une presse qui ne marque plus', quiz:['U67bq1'], ex:{keys:['U67b_p','U67b_hi'], lbl:'Du symptôme à la note'},
     body:()=>`${tpGoal('Je traite une situation de bout en bout : attendu, relevé, écart, hypothèses classées.')}
      <p><b>Symptôme</b> : une presse de marquage n’imprime plus correctement depuis quinze jours, « le vérin est mou » et le cycle paraît plus lent. Rien n’a été modifié, mais deux postes ont été ajoutés sur le même réseau le mois dernier.</p>
      ${(v=>`<p><b>Données</b> : vérin ⌀ ${v.D}, réseau 6 bar, effort nécessaire ${v.Fn} N. <b>Relevé</b> : manomètre sur la chambre du vérin, en fin de descente : ${fr(v.pv,1)} bar.</p>`)(v67b())}
      ${exbox('U67bw','Calculer l’attendu, comparer','')}
      ${exbox('U67bh','Classe les hypothèses : du contrôle le plus rapide au plus lourd','')}
      ${terrain('La note qui accompagne l’intervention contient toujours cinq éléments : la valeur, la référence à laquelle on la compare, la tendance ou l’écart chiffré, le diagnostic avec ses indices, et une proposition datée.')}`,
     mount:root=>{ const v=v67b(), S=PI*v.D**2/4;
       tmDrill(root,'U67bw','U67b_p',[{q:'Section du vérin',unit:'mm²',ans:S},{q:'Force attendue à 6 bar',unit:'N',ans:0.6*S},{q:'Force réelle à la pression relevée',unit:'N',ans:v.pv/10*S},{q:'Pression minimale pour l’effort nécessaire',unit:'bar',ans:v.Fn/S*10}],'Juste : la pression est bonne au départ et mauvaise à l’arrivée — le défaut est entre les deux.');
       tmOrder(root,'U67bh','U67b_hi',['Filtre-régulateur colmaté ou déréglé (2 min)','Contre-pression à l’échappement : silencieux (5 min)','Débit insuffisant : passages, distributeur, postes ajoutés (10 min)','Fuite importante en amont : essai de chute de pression (30 min)']);
     }},
  ],
  prereq:[{t:'Dérouler la démarche en sept étapes et écarter une hypothèse.',cap:'U67a'},{t:'Traiter une situation complète, du symptôme à la note.',cap:'U67b'}],
});

})();
