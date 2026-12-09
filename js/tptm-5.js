/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 5e EQMM : chapitres 1 à 12
   Source : cours de mécanique, théorie 5e — fascicules UAA2 (2.1 à 2.4), UAA3 (2.5, 2.6), UAA4 (2.7 à 2.9), UAA5 (2.10 à 2.12).
   Plan, formulaire et outils : js/tptm.js et js/tpt.js.
   ========================================================= */
(function(){
const PI=Math.PI, sin=d=>Math.sin(d*PI/180);

/* =================== 1 — Reprise et grandeurs (2.1) =================== */
const v51a=()=>vx('U51a_conv',{p:[6,6.5,7,8],psi:[87,116,120,145],lb:[30,45,65,80],m:[80,120,250,450]});
const v51b=()=>vx('U51b_it',{D:[25,40,50,62],ei:[-0.016,-0.025,-0.03,-0.05]});
defTPM(5, 1, {
  Q:{
    U51aq1:{q:'Une pièce de 50 kg doit être élinguée. Avec quelle grandeur calcules-tu l’élingue ?',o:['Avec sa masse, 50 kg','Avec son poids, environ 491 N','Avec sa pression'],g:1,e:'On élingue une masse, on calcule avec une force : P = m × g = 50 × 9,81 = 491 N.',r:'U51a'},
    U51aq2:{q:'1 MPa vaut…',o:['1 N/mm²','1 N/m²','10 N/mm²'],g:0,e:'C’est l’égalité la plus utile du métier : une contrainte en MPa se lit directement en N/mm².',r:'U51a'},
    U51aq3:{q:'Une cote de 1″ ¹¹⁄₁₆ : comment la convertis-tu ?',o:['1,11 × 25,4','1 + 11/16 = 1,6875 in, puis × 25,4 = 42,86 mm','On ne peut pas'],g:1,e:'On convertit la fraction en décimal avant de multiplier par 25,4, jamais après.',r:'U51a'},
    U51bq1:{q:'« Au 0,05 mm » sur une fiche de travail signifie…',o:['mesurer avec un instrument au 0,05','la cote doit tenir dans une bande de 0,05 mm : il faut mesurer au 0,005 mm','une erreur de 0,05 mm est permise sur l’instrument'],g:1,e:'Règle du dixième : pour garantir une bande de 0,05 mm, il faut la vis micrométrique, pas le pied à coulisse.',r:'U51b'},
    U51bq2:{q:'Un instrument donne cinq fois la même valeur… fausse. Il est…',o:['juste mais pas fidèle','fidèle mais pas juste : on le remet à zéro','ni l’un ni l’autre'],g:1,e:'Un instrument fidèle mais faux se rattrape par une mise à zéro ; un instrument infidèle, non.',r:'U51b'},
  },
  caps:[
    {id:'U51a', sec:'2.1.1 – 2.1.2', t:'Unités SI, multiples et unités des notices', quiz:['U51aq1','U51aq2','U51aq3'], ex:{keys:['U51a_conv','U51a_gr'], lbl:'Conversions et grandeurs'},
     body:()=>`${tpGoal('Je convertis une grandeur en unité de base, je lis une notice en psi, lb·ft ou pouces, et je vérifie l’unité de mon résultat.')}
      <p>Un couple calculé en millimètres, une pression lue en psi et reportée en bar, une masse prise pour un poids : trois erreurs qui ne se voient pas sur la copie mais qui se paient sur la machine.</p>
      ${tbl(['Grandeur','Unité','Où à l’atelier'],[['Force','newton (N) = kg·m/s²','effort de serrage, charge sur un palier'],['Pression','pascal (Pa) — on travaille en bar, kPa, MPa','réseau d’air à 7 bar = 700 000 Pa'],['Couple','N·m','serrage, sortie de réducteur'],['Puissance','watt (W)','moteur, pertes d’une transmission'],['Vitesse de rotation','tr/min ou rad/s : ω = 2π n / 60','broche, arbre']])}
      ${tbl(['Unité de notice','Conversion à connaître par cœur'],[['pouce (in, ″)','1 in = 25,4 mm (exact)'],['psi','1 bar = 14,5 psi'],['lb·ft','1 lb·ft = 1,356 N·m'],['lbf','1 lbf = 4,448 N']])}
      ${tpRet('La règle de calcul, sans exception : <b>1.</b> tout convertir en unités de base ; <b>2.</b> poser l’opération ; <b>3.</b> vérifier l’unité du résultat (N × m = N·m) ; <b>4.</b> reconvertir dans l’unité de la notice. L’étape 3 est celle que tout le monde saute, et celle qui rattrape les erreurs.')}
      ${tmErr('filetages','UNC et UNF ne se montent pas dans du métrique, même quand le diamètre semble coïncider : une vis ⁵⁄₁₆″ UNC ne se visse pas dans un M8, et l’inverse détruit le taraudage.')}
      ${(v=>exbox('U51aw','Convertis comme devant la machine',`Manomètre ${fr(v.p,1)} bar · plaque compresseur ${v.psi} psi · notice ${v.lb} lb·ft · pièce de ${v.m} kg.`))(v51a())}
      ${exbox('U51ag','Quelle unité pour quelle grandeur ?','')}`,
     mount:root=>{ const v=v51a();
       tmDrill(root,'U51aw','U51a_conv',[{q:`${fr(v.p,1)} bar en kPa`,unit:'kPa',ans:v.p*100},{q:`${v.psi} psi en bar`,unit:'bar',ans:v.psi/14.5,hint:'÷ 14,5.'},{q:`${v.lb} lb·ft en N·m (réglage de la clé)`,unit:'N·m',ans:v.lb*1.356,hint:'× 1,356.'},{q:`Poids de la pièce de ${v.m} kg`,unit:'N',ans:v.m*9.81,hint:'P = m × g, g = 9,81 m/s².'}],'Juste : tu annonces le résultat dans l’unité de la notice.');
       tmSort(root,'U51ag','U51a_gr',[['N','N'],['Nm','N·m'],['bar','bar'],['kg','kg']],[['L’effort sur un palier','N'],['Le serrage d’une vis','Nm'],['Le réseau d’air de l’atelier','bar'],['La charge d’un palan (sa masse)','kg'],['La sortie d’un réducteur','Nm'],['La force d’un vérin','N']]);
     }},
    {id:'U51b', sec:'2.1.3', t:'Précision, incertitude et tolérance', quiz:['U51bq1','U51bq2'], ex:{keys:['U51b_mot','U51b_it'], lbl:'Trois mots et une cote'},
     body:()=>`${window.capVideo('videos/u51-tolerance/capsule.mp4','Précision, incertitude, tolérance (1 min 05)',1)}${tpGoal('Je distingue précision, incertitude et tolérance, et je choisis l’instrument par la règle du dixième.')}
      ${tbl(['Notion','Se rapporte à…','Qui la fixe'],[['Précision','l’instrument','le fabricant : pied à coulisse au 1/50 = 0,02 mm'],['Incertitude','la mesure','l’opérateur et les conditions : pièce chaude, serrage variable'],['Tolérance','la pièce','le bureau d’études, sur le plan : ⌀ 40 −0,00/−0,05']])}
      <p>Sur ⌀ 40 −0,00/−0,05, la pièce est bonne entre 39,95 et 40,00 mm : l’intervalle de tolérance vaut <b>IT = 0,05 mm</b>.</p>
      ${tmF('Résolution nécessaire ≈ IT ÷ 10','IT = 0,5 mm → pied à coulisse · IT = 0,05 mm → vis micrométrique (on accepte 1/5 en soignant les conditions)')}
      ${terrain('« Je l’ai pris au pied à coulisse parce que c’est ce qu’on avait sous la main » n’est pas une justification. Le choix de l’instrument se justifie par l’IT.')}
      ${exbox('U51bm','Précision, incertitude ou tolérance ?','')}
      ${(v=>exbox('U51bw',`Plan : ⌀ ${v.D} +0,00 / ${fr(v.ei,3)}`,'Donne les cotes en mm, avec trois décimales si besoin.'))(v51b())}`,
     mount:root=>{ const v=v51b();
       tmSort(root,'U51bm','U51b_mot',[['p','Précision'],['i','Incertitude'],['t','Tolérance']],[['Le comparateur est au 1/100','p'],['L’arbre doit faire 25 h6','t'],['La pièce était encore chaude : je donne ± 0,05','i'],['Le micromètre affiche au centième','p'],['Le plan donne ⌀ 62 −0,03','t'],['J’ai mesuré sans le limiteur d’effort','i']]);
       tmDrill(root,'U51bw','U51b_it',[{q:'Cote maxi',unit:'mm',ans:v.D,tol:0,abs:0.0005},{q:'Cote mini',unit:'mm',ans:v.D+v.ei,tol:0,abs:0.0005},{q:'Intervalle de tolérance IT',unit:'mm',ans:-v.ei,tol:0,abs:0.0005},{q:'Résolution nécessaire (règle du dixième)',unit:'mm',ans:-v.ei/10,tol:0,abs:0.0003}],'Juste : avec une résolution aussi fine, c’est la vis micrométrique ou le comparateur, pas le pied à coulisse.');
     }},
  ],
  prereq:[{t:'Convertir les unités des notices et vérifier l’unité d’un résultat.',cap:'U51a'},{t:'Distinguer précision, incertitude, tolérance et choisir l’instrument par l’IT.',cap:'U51b'}],
});

/* =================== 2 — Efforts, couples et serrage (2.2) =================== */
const v52a=()=>vx('U52a_mom',{F:[200,250,300],L:[300,320,400,450],a:[45,60],P:[4,5.5,7.5],n:[1450,2900]});
const v52b=()=>vx('U52a_arb',{L:[1000,1200,1500],a:[300,350,400],F:[1800,2400,3000]});
const VIS={M8:[8,36.6],M10:[10,58],M12:[12,84.3],M16:[16,157]};
const v52c=()=>vx('U52b_ser',{m:['M8','M10','M12','M16'],cl:['8.8','10.9']});
defTPM(5, 2, {
  Q:{
    U52aq1:{q:'Une poulie tire 900 N près du palier B. Quel palier est le plus chargé ?',o:['A, le plus éloigné','B, le plus proche de la charge','Les deux autant'],g:1,e:'Le palier le plus chargé est toujours le plus proche de la charge. C’est là qu’il faut le meilleur roulement.',r:'U52a'},
    U52aq2:{q:'Un moteur 4 kW passe derrière un réducteur. Que se conserve-t-il ?',o:['Le couple','La puissance, aux pertes près','La vitesse'],g:1,e:'Le couple de sortie est celui que doivent tenir la clavette et l’accouplement, pas celui du moteur.',r:'U52a'},
    U52bq1:{q:'Une vis graissée serrée au couple prévu « à sec »…',o:['est moins tendue','est beaucoup plus tendue : risque de dépasser la limite élastique','ne change rien'],g:1,e:'90 % du couple sert à vaincre le frottement : moins de frottement, plus de tension pour le même couple.',r:'U52b'},
    U52bq2:{q:'On n’a plus de 10.9. Peut-on monter une 8.8 ?',o:['Oui, c’est la même dimension','Non : la précontrainte admissible chute d’environ 30 %, ça se desserre en service','Oui si on serre plus fort'],g:1,e:'Jamais une classe inférieure : défaut invisible au montage, panne trois mois plus tard.',r:'U52b'},
  },
  caps:[
    {id:'U52a', sec:'2.2.1', t:'Moment, couple et équilibre d’un arbre', quiz:['U52aq1','U52aq2'], ex:{keys:['U52a_mom','U52a_arb'], lbl:'Moments, couple moteur, paliers'},
     body:()=>`${tpGoal('Je calcule un moment, un couple moteur et les réactions de deux paliers.')}
      ${tmF('M = F × d','d : distance perpendiculaire de l’axe à la droite d’action, en m — pas la longueur de la pièce')}
      <p>Tirer une clé en biais : seule la composante perpendiculaire travaille, <b>F × sin(angle)</b> (sin 45° = 0,707 ; sin 60° = 0,866). Le serrage est plus faible que prévu, alors que la clé dynamométrique déclenche quand même : l’erreur vient de la manière de tirer.</p>
      ${tmF('C = 9 550 × P / n','C en N·m · P en kW · n en tr/min — la formule à lire devant une plaque moteur')}
      <p><b>Équilibre d’un arbre sur deux paliers</b> : ΣM = 0 au point A donne R<sub>B</sub> directement, puis ΣF = 0 donne R<sub>A</sub>.</p>
      ${tpEx('moteur 4 kW – 1 450 tr/min derrière un réducteur i = 20, η = 0,95.','C moteur = 9 550 × 4 / 1 450 = 26,3 N·m ; en sortie 26,3 × 20 × 0,95 = 500 N·m. C’est ce couple que tient la clavette.')}
      ${(v=>exbox('U52aw',`Clé de ${v.L} mm, force ${v.F} N · moteur ${fr(v.P,1)} kW à ${v.n} tr/min`,`Puis la même clé tirée à ${v.a}° du manche.`))(v52a())}
      ${(v=>exbox('U52ab',`Arbre : paliers A et B distants de ${v.L} mm, charge radiale ${v.F} N à ${v.a} mm de A`,'ΣM = 0 en A, puis ΣF = 0.'))(v52b())}`,
     mount:root=>{ const v=v52a(), w=v52b();
       tmDrill(root,'U52aw','U52a_mom',[{q:'Moment, tiré perpendiculairement',unit:'N·m',ans:v.F*v.L/1000,hint:'d en mètres.'},{q:`Moment réel, tiré à ${v.a}°`,unit:'N·m',ans:v.F*sin(v.a)*v.L/1000,hint:'F × sin(angle) × d.'},{q:'Couple nominal du moteur',unit:'N·m',ans:9550*v.P/v.n}],'Juste : on tire perpendiculairement, au bout du manche, lentement.');
       tmDrill(root,'U52ab','U52a_arb',[{q:'Réaction R_B',unit:'N',ans:w.F*w.a/w.L,hint:'R_B × L = F × a.'},{q:'Réaction R_A',unit:'N',ans:w.F-w.F*w.a/w.L}],'Juste : le palier A, plus proche de la charge, est le plus chargé.');
     }},
    {id:'U52b', sec:'2.2.2 – 2.2.3', t:'Frottement et couple de serrage', quiz:['U52bq1','U52bq2'], ex:{keys:['U52b_ser','U52b_fen'], lbl:'Calcul du serrage, fenêtre'},
     body:()=>`${window.capVideo('videos/u52-serrage/capsule.mp4','D’où vient un couple de serrage (0 min 50)',1)}${tpGoal('J’explique d’où vient un couple prescrit et ce que coûtent un sous-serrage et un sur-serrage.')}
      ${tmF('F = µ × N','µ statique (décollement) > µ dynamique (glissement) · acier/acier : 0,15 à 0,25 sec, 0,10 à 0,12 lubrifié')}
      <p>Serrer, ce n’est pas bloquer : c’est <b>allonger la vis</b> pour qu’elle plaque les pièces comme un ressort tendu. Cet effort permanent est la <b>précontrainte</b>. Sur 100 % du couple appliqué, environ 10 % seulement tendent la vis : le reste est mangé par le frottement.</p>
      ${tbl(['Classe','Rm (MPa)','Re (MPa)'],[['8.8','800','640'],['10.9','1 000','900'],['12.9','1 200','1 080']])}
      ${tmF('F₀ = 0,7 × Re × As · C = K × d × F₀','K ≈ 0,20 à sec ou légèrement huilé · K ≈ 0,14 franchement lubrifié · d en m · As en mm² (M8 36,6 · M10 58 · M12 84,3 · M16 157)')}
      ${tpRet('Serrer en croix, en deux ou trois passes (30 %, 70 %, 100 %) · noter la valeur dans le rapport · ramener la clé au minimum après usage. Un couple ne se donne jamais sans préciser « à sec » ou « lubrifié ».')}
      ${(v=>exbox('U52bw',`Vis ${v.m} classe ${v.cl}`,`As = ${fr(VIS[v.m][1],1)} mm². Réponds en kN puis en N·m.`))(v52c())}
      ${exbox('U52bf','Sous-serrage ou sur-serrage ?','')}`,
     mount:root=>{ const v=v52c(), [d,As]=VIS[v.m], Re=v.cl==='8.8'?640:900, F0=0.7*Re*As;
       tmDrill(root,'U52bw','U52b_ser',[{q:'Précontrainte visée F₀',unit:'kN',ans:F0/1000,hint:`0,7 × ${Re} × As, en N, puis ÷ 1 000.`},{q:'Couple à sec (K = 0,20)',unit:'N·m',ans:0.2*d/1000*F0,hint:'d en mètres.'},{q:'Couple si on lubrifie volontairement (K = 0,14)',unit:'N·m',ans:0.14*d/1000*F0}],'Juste : le couple lubrifié est plus faible. Appliquer le couple « sec » sur une vis graissée la pousse au bord de sa limite élastique.');
       tmSort(root,'U52bf','U52b_fen',[['sous','Sous-serrage'],['sur','Sur-serrage']],[['Rondelle qui tourne, vis qui se desserre seule','sous'],['Oxyde rouge (fretting) au plan de joint','sous'],['Filet arraché au démontage','sur'],['Vis plus longue qu’à l’origine','sur'],['Rupture par fatigue après quelques mois','sous'],['La vis ne se réutilise jamais','sur']]);
     }},
  ],
  prereq:[{t:'Calculer un moment, un couple moteur et les réactions de deux paliers.',cap:'U52a'},{t:'Calculer un couple de serrage et reconnaître sous- et sur-serrage.',cap:'U52b'}],
});

/* =================== 3 — Transmissions (2.3) =================== */
const v53a=()=>vx('U53a_tr',{z:[[16,64,20,60],[18,72,19,57],[20,60,17,68]],n:[960,1450,2900],P:[4,5.5,7.5]});
const v53b=()=>vx('U53b_eq',{Pr:[5,6.5,7,8.5]});
defTPM(5, 3, {
  Q:{
    U53aq1:{q:'Deux étages de rapports 4 et 3 : rapport global ?',o:['7','12','1,33'],g:1,e:'Les rapports se multiplient, ils ne s’additionnent jamais. Une roue folle ne change que le sens.',r:'U53a'},
    U53aq2:{q:'« Ce moteur est plus puissant, il a plus de couple »…',o:['Toujours vrai','Faux tant qu’on n’a pas dit à quelle vitesse','Vrai en triphasé'],g:1,e:'4 kW à 2 900 tr/min donnent 13,2 N·m ; 3 kW à 700 tr/min en donnent 40,9.',r:'U53a'},
    U53bq1:{q:'Le récepteur demande 7,74 kW. Série : 5,5 / 7,5 / 9,2 / 11 kW. Tu installes…',o:['7,5 kW, c’est presque pareil','9,2 kW','11 kW pour être tranquille'],g:1,e:'On arrondit toujours à la puissance normalisée supérieure. À 7,5 kW, le moteur travaillerait à 103 % en permanence.',r:'U53b'},
    U53bq2:{q:'Un réducteur à vis sans fin chauffe de 15 °C de plus que d’habitude, à charge égale. Tu penses d’abord à…',o:['une surcharge du moteur','une dégradation de la lubrification','un défaut électrique'],g:1,e:'Le rendement a chuté : la puissance perdue sort en chaleur. Huile, niveau, roulement, désalignement.',r:'U53b'},
  },
  caps:[
    {id:'U53a', sec:'2.3.1 – 2.3.2', t:'Rapport, vitesse et couple de sortie', quiz:['U53aq1','U53aq2'], ex:{keys:['U53a_tr','U53a_cons'], lbl:'Réducteur à deux étages'},
     body:()=>`${window.capVideo('videos/u53-transmission/capsule.mp4','Rapport, vitesse et couple (0 min 49)',1)}${tpGoal('Je calcule le rapport, la vitesse et le couple en sortie d’un réducteur, et je vérifie par deux chemins.')}
      ${tmF('i = Z menée ÷ Z menant · n sortie = n entrée ÷ i · C sortie = C entrée × i × η','i global = i₁ × i₂ · η global = η₁ × η₂')}
      ${tbl(['Ce qui traverse la transmission','Se conserve ?'],[['La puissance','oui, aux pertes près (rendement)'],['La vitesse','non : divisée par le rapport'],['Le couple','non : multiplié par le rapport, au rendement près'],['Le sens','non : chaque engrènement extérieur l’inverse']])}
      ${tpRet('Toujours vérifier le couple de sortie par les deux chemins : C₁ × i × η, et 9 550 × P₂ ÷ n₂. S’ils ne concordent pas, une erreur de rapport ou de rendement s’est glissée.')}
      ${(v=>exbox('U53aw',`Moteur ${fr(v.P,1)} kW à ${v.n} tr/min · étage 1 : ${v.z[0]} → ${v.z[1]} dents · étage 2 : ${v.z[2]} → ${v.z[3]} dents`,'Rendement 0,97 par étage.'))(v53a())}
      ${exbox('U53ac','Se conserve ou ne se conserve pas ?','')}`,
     mount:root=>{ const v=v53a(), i=v.z[1]/v.z[0]*v.z[3]/v.z[2], C=9550*v.P/v.n;
       tmDrill(root,'U53aw','U53a_tr',[{q:'Couple moteur',unit:'N·m',ans:C},{q:'Rapport global',unit:'',ans:i},{q:'Vitesse de sortie',unit:'tr/min',ans:v.n/i},{q:'Couple de sortie',unit:'N·m',ans:C*i*0.97*0.97,hint:'C × i × 0,97 × 0,97.'}],'Juste. Vérifie : 9 550 × P × 0,941 ÷ n sortie redonne le même couple.');
       tmSort(root,'U53ac','U53a_cons',[['oui','Se conserve (aux pertes près)'],['non','Ne se conserve pas']],[['La puissance','oui'],['La vitesse de rotation','non'],['Le couple','non'],['Le sens de rotation','non']]);
     }},
    {id:'U53b', sec:'2.3.3', t:'Rendement, pertes et choix d’un équivalent', quiz:['U53bq1','U53bq2'], ex:{keys:['U53b_eq','U53b_eta'], lbl:'Choisir le moteur'},
     body:()=>`${tpGoal('Je calcule le rendement d’une chaîne et je justifie par le calcul la puissance d’un moteur de remplacement.')}
      ${tbl(['Organe','Rendement usuel'],[['Engrenage (1 étage)','0,96 – 0,98'],['Courroie trapézoïdale','0,94 – 0,96'],['Chaîne à rouleaux','0,96 – 0,98'],['Roue et vis sans fin','0,45 – 0,90'],['Accouplement élastique','0,98 – 0,99']])}
      ${tmF('P perdue = P entrée × (1 − η)','elle sort intégralement en chaleur — un carter qui chauffe, c’est un rendement qui chute')}
      <p>En sortie de réducteur, l’effort sur le palier vient du couple : <b>F tangentiel = C ÷ r</b>. Sur une courroie, la tension de pose le porte à 1,5 à 2 fois F tangentiel. Oublier ce coefficient est l’erreur classique du calcul de remplacement.</p>
      ${(v=>exbox('U53bw',`Récepteur : ${fr(v.Pr,1)} kW · chaîne : accouplement 0,99, réducteur 2 étages à 0,97, chaîne 0,97`,'Série normalisée : 5,5 – 7,5 – 9,2 – 11 – 15 kW.'))(v53b())}
      ${exbox('U53be','Classe ces organes du meilleur au moins bon rendement','')}`,
     mount:root=>{ const v=v53b(), eta=0.99*0.97*0.97*0.97, Pm=v.Pr/eta, Pn=[5.5,7.5,9.2,11,15].find(x=>x>=Pm);
       tmDrill(root,'U53bw','U53b_eq',[{q:'Rendement global',unit:'',ans:eta,tol:0.006},{q:'Puissance moteur nécessaire',unit:'kW',ans:Pm},{q:'Puissance normalisée à installer',unit:'kW',ans:Pn,tol:0.001,hint:'La première valeur de la série au-dessus.'}],'Juste : on arrondit toujours à la valeur supérieure, et on l’écrit.');
       tmOrder(root,'U53be','U53b_eta',['Accouplement élastique (0,98 – 0,99)','Engrenage, un étage (0,96 – 0,98)','Courroie trapézoïdale (0,94 – 0,96)','Roue et vis sans fin (0,45 – 0,90)']);
     }},
  ],
  prereq:[{t:'Calculer rapport, vitesse et couple de sortie d’un réducteur.',cap:'U53a'},{t:'Calculer un rendement global et choisir la puissance d’un moteur de remplacement.',cap:'U53b'}],
});

/* =================== 4 — Dilatation, jeux et alignement (2.4) =================== */
const v54a=()=>vx('U54a_ch',{d:[50,60,75,80],s:[0.04,0.05,0.06],j:[0.02,0.03],L:[1500,1800,2000]});
const v54b=()=>vx('U54b_al',{r:[[-0.32,-0.18],[-0.24,-0.10],[-0.40,-0.22],[-0.18,-0.12]]});
const v54c=()=>vx('U54b_l10',{C:[29.6,41],P:[3,4],dP:[1,1.5]});
defTPM(5, 4, {
  Q:{
    U54aq1:{q:'Au-delà de quelle température un roulement standard est-il perdu ?',o:['80 °C','120 °C','200 °C'],g:1,e:'Au-delà d’environ 120 °C, les bagues se déforment définitivement et le jeu ne revient jamais — sans que rien ne se voie.',r:'U54a'},
    U54aq2:{q:'Pourquoi un palier fixe et un palier libre ?',o:['Pour économiser un circlip','Pour laisser l’arbre se dilater sans écraser les roulements','Pour faciliter le graissage'],g:1,e:'Un arbre de 2 m qui passe de 20 à 70 °C s’allonge de plus d’un millimètre.',r:'U54a'},
    U54bq1:{q:'Un 6208 C3 est remplacé par un 6208 « parce que c’était la référence du magasin ». Risque ?',o:['Aucun','Jeu de fonctionnement négatif sur un arbre chaud : précharge, échauffement','Bruit léger seulement'],g:1,e:'En cas de doute, on remonte la même référence, suffixe compris, et on l’écrit dans le rapport.',r:'U54b'},
    U54bq2:{q:'Relevé : H + B ≠ G + D de plusieurs centièmes. Tu…',o:['cales quand même','refais le relevé après avoir cherché la cause (support, palpeur, jeu axial)','corriges seulement l’horizontal'],g:1,e:'Le relevé est faux : on ne touche pas aux cales.',r:'U54b'},
  },
  caps:[
    {id:'U54a', sec:'2.4.1', t:'Dilatation et montage à chaud', quiz:['U54aq1','U54aq2'], ex:{keys:['U54a_ch','U54a_moy'], lbl:'Température de montage'},
     body:()=>`${tpGoal('Je calcule une dilatation et une température de montage à chaud, et je vérifie qu’elle reste sous 120 °C.')}
      ${tmF('ΔL = α × L × ΔT · ΔT = (serrage + jeu de montage) ÷ (α × ⌀)','α (10⁻⁶/K) : fonte 10 · acier 11,5 · inox 16 · bronze 18 · alu 23 — un diamètre se dilate comme une longueur')}
      <p>On chauffe la pièce femelle pour obtenir un jeu de montage de 0,01 à 0,03 mm, et on l’emmanche à la main. On pousse toujours sur la bague serrée, jamais à travers les billes : c’est ce geste qui produit des empreintes dans les pistes, bruyantes trois semaines plus tard.</p>
      ${tpVig('Un chalumeau ne chauffe jamais un roulement : points à 400 °C, traitement thermique détruit, graisse carbonisée. Bain d’huile thermostaté, plaque chauffante ou induction.')}
      ${terrain('Quand la température de montage sort de la plage, on commence par remettre en cause la cote de l’arbre, pas la méthode.')}
      ${(v=>exbox('U54aw',`Roulement ⌀ ${v.d} mm, serrage ${fr(v.s,2)} mm, jeu de montage visé ${fr(v.j,2)} mm, atelier à 20 °C`,`Puis : un arbre acier de ${v.L} mm qui passe de 20 à 65 °C.`))(v54a())}
      ${exbox('U54am','Pour monter un roulement serré : acceptable ou interdit ?','')}`,
     mount:root=>{ const v=v54a(), dT=(v.s+v.j)/(11.5e-6*v.d);
       tmDrill(root,'U54aw','U54a_ch',[{q:'Élévation de température ΔT',unit:'K',ans:dT},{q:'Température de chauffe',unit:'°C',ans:20+dT},{q:'Allongement de l’arbre',unit:'mm',ans:11.5e-6*v.L*45}],`Juste. ${20+dT>120?'Ici on dépasse 120 °C : on réduit le jeu de montage, ou on vérifie la cote de l’arbre.':'Ici on reste sous 120 °C : montage acceptable.'}`);
       tmSort(root,'U54am','U54a_moy',[['ok','Acceptable'],['non','Interdit']],[['Chauffage par induction','ok'],['Bain d’huile thermostaté','ok'],['Chalumeau','non'],['Presse appuyée sur la bague extérieure pour monter sur l’arbre','non'],['Marteau sur la bague intérieure','non'],['Plaque chauffante','ok']]);
     }},
    {id:'U54b', sec:'2.4.2 – 2.4.3', t:'Jeux, précharge et alignement', quiz:['U54bq1','U54bq2'], ex:{keys:['U54b_al','U54b_l10','U54b_cau'], lbl:'Corrections, durée de vie, échauffement'},
     body:()=>`${window.capVideo('videos/u54-alignement/capsule.mp4','Aligner au comparateur (0 min 46)',1)}${tpGoal('Je contrôle un relevé d’alignement, je calcule les corrections et je chiffre ce que coûte un désalignement.')}
      <p>Le jeu du catalogue (C2, CN, C3, C4) n’est jamais le jeu de fonctionnement : le serrage au montage puis l’écart de température en service le réduisent. Le jeu de fonctionnement doit rester légèrement positif ou nul.</p>
      ${tmF('H + B = G + D · corr. verticale = (H − B) ÷ 2 · corr. horizontale = (G − D) ÷ 2','une valeur négative en bas : la machine mobile est trop basse, on ajoute des cales')}
      ${tmF('L₁₀ = (C ÷ P)³ millions de tours','× 2 sur la charge → ÷ 8 sur la durée de vie')}
      ${tpVig('« L’accouplement est élastique, il rattrapera » : il encaisse sans bruit, mais transmet tout l’effort aux paliers. Poussière noire au pied de la machine, élastomère fissuré, vibration axiale : il travaille en désalignement.')}
      ${(v=>exbox('U54bw',`Relevé (mm) : H = 0,00 · D = ${fr(v.r[1],2)} · B = ${fr(v.r[0],2)} · G = ${fr(v.r[0]-v.r[1],2)}`,'Vérifie d’abord la cohérence.'))(v54b())}
      ${(v=>exbox('U54bl',`Roulement C = ${fr(v.C,1)} kN, charge ${v.P} kN à 1 450 tr/min`,`Un désalignement ajoute ${fr(v.dP,1)} kN.`))(v54c())}
      ${exbox('U54bc','D’où vient cet échauffement de palier ?','')}`,
     mount:root=>{ const v=v54b(), B=v.r[0], D=v.r[1], G=B-D, w=v54c(), L1=(w.C/w.P)**3, L2=(w.C/(w.P+w.dP))**3;
       tmDrill(root,'U54bw','U54b_al',[{q:'H + B',unit:'mm',ans:B,tol:0,abs:0.005},{q:'G + D',unit:'mm',ans:G+D,tol:0,abs:0.005},{q:'Correction verticale (H − B) ÷ 2',unit:'mm',ans:-B/2,tol:0,abs:0.005},{q:'Correction horizontale (G − D) ÷ 2',unit:'mm',ans:(G-D)/2,tol:0,abs:0.005}],'Juste : relevé cohérent, on cale la machine mobile, puis on refait un relevé complet après serrage des pieds.');
       tmDrill(root,'U54bl','U54b_l10',[{q:'L₁₀ aligné',unit:'millions de tours',ans:L1},{q:'L₁₀ en heures',unit:'h',ans:L1*1e6/87000,hint:'1 450 × 60 = 87 000 tours par heure.'},{q:'L₁₀ avec le désalignement',unit:'millions de tours',ans:L2},{q:'Durée de vie perdue',unit:'%',ans:(1-L2/L1)*100}],'Juste : c’est l’argument chiffré à donner à qui propose de « laisser comme ça ».');
       tmSort(root,'U54bc','U54b_cau',[['lub','Lubrification'],['mont','Montage'],['expl','Exploitation']],[['Sur-graissage','lub'],['Sous-graissage','lub'],['Précharge excessive','mont'],['Désalignement','mont'],['Surcharge','expl']]);
     }},
  ],
  prereq:[{t:'Calculer une température de montage à chaud et choisir le moyen de chauffe.',cap:'U54a'},{t:'Exploiter un relevé d’alignement et chiffrer l’effet d’un désalignement.',cap:'U54b'}],
});

/* =================== 5 — Statique et dynamique des fluides (2.5) =================== */
const v55a=()=>vx('U55a_v',{D:[50,63,80,100],d:[20,25],p:[5,6,7],Q:[15,20,25]});
const v55b=()=>vx('U55b_dp',{dp:[0.6,0.8,1.0],D:[[10,16],[12,16],[12,14]],Dv:[50,63],c:[200,300,400],n:[10,12,15]});
defTPM(5, 5, {
  Q:{
    U55aq1:{q:'Un vérin manque de vitesse mais pas de force. Tu soupçonnes…',o:['la pression','le débit','la section'],g:1,e:'La pression fait la force, le débit fait la vitesse : ce ne sont pas les mêmes pannes.',r:'U55a'},
    U55aq2:{q:'Un vacuostat affiche −0,7 bar. Pression absolue ?',o:['−0,7 bar','0,3 bar','1,7 bar'],g:1,e:'p abs = p rel + 1,013 ≈ 0,3 bar. Il n’existe pas de pression absolue négative.',r:'U55a'},
    U55bq1:{q:'Un ⌀ 6 remplace un ⌀ 10 « parce qu’il était là ». La perte de charge est multipliée par environ…',o:['1,7','3','13'],g:2,e:'Δp varie en 1/D⁵ : (10/6)⁵ ≈ 12,9. Le poste tombe sous sa pression sans qu’aucun composant ne soit en panne.',r:'U55b'},
    U55bq2:{q:'Une pompe fait un bruit de gravier. Où traites-tu ?',o:['Au refoulement','À l’aspiration','Sur la pompe'],g:1,e:'La cavitation naît toujours à l’aspiration : vanne, niveau, crépine, viscosité, hauteur.',r:'U55b'},
  },
  caps:[
    {id:'U55a', sec:'2.5.1 – 2.5.2', t:'Pression, débit et vérin', quiz:['U55aq1','U55aq2'], ex:{keys:['U55a_v','U55a_ab'], lbl:'Force et vitesse d’un vérin'},
     body:()=>`${window.capVideo('videos/u55-verin/capsule.mp4','Force et vitesse d’un vérin (0 min 40)',1)}${tpGoal('Je calcule la force et la vitesse d’un vérin dans les deux sens, et je distingue pression relative et absolue.')}
      ${tmF('F = p × S · v = Q ÷ S','p en N/mm² (= bar ÷ 10), S en mm² → F en newtons directement')}
      ${tmF('S sortie = π D² ÷ 4 · S rentrée = π (D² − d²) ÷ 4','D : alésage, d : tige')}
      <p>À débit égal, le vérin <b>rentre plus vite</b> qu’il ne sort, et <b>tire moins fort</b> qu’il ne pousse : la section est plus petite. C’est pourquoi chaque sens a son régulateur de débit, monté à l’échappement.</p>
      ${tpVig('Le frottement des joints fait perdre 5 à 15 % de la force théorique : on ne dimensionne jamais au plus juste. Un vérin de levage vertical tient la charge par un clapet piloté, jamais par un simple distributeur.')}
      ${(v=>exbox('U55aw',`Vérin ⌀ ${v.D}, tige ⌀ ${v.d}, ${v.p} bar, débit ${v.Q} l/min`,'1 l/min = 1 000 000 mm³/min.'))(v55a())}
      ${exbox('U55ab','Pression relative ou absolue ?','')}`,
     mount:root=>{ const v=v55a(), S=PI*v.D**2/4, Sa=PI*(v.D**2-v.d**2)/4;
       tmDrill(root,'U55aw','U55a_v',[{q:'Section de poussée',unit:'mm²',ans:S},{q:'Force en sortie',unit:'N',ans:v.p/10*S},{q:'Force en rentrée',unit:'N',ans:v.p/10*Sa},{q:'Vitesse de sortie',unit:'m/min',ans:v.Q*1e6/S/1000,hint:'Q en mm³/min ÷ S, puis mm → m.'},{q:'Vitesse de rentrée',unit:'m/min',ans:v.Q*1e6/Sa/1000}],'Juste : la rentrée est plus rapide et moins forte.');
       tmSort(root,'U55ab','U55a_ab',[['rel','Relative'],['abs','Absolue']],[['Ce qu’affiche le manomètre de l’atelier','rel'],['Le calcul de consommation d’air','abs'],['Le réglage du détendeur à 6 bar','rel'],['Le taux de compression d’un vérin','abs']]);
     }},
    {id:'U55b', sec:'2.5.2 – 2.5.3', t:'Consommation d’air, pertes de charge, cavitation', quiz:['U55bq1','U55bq2'], ex:{keys:['U55b_dp','U55b_frl'], lbl:'Diagnostic de pression'},
     body:()=>`${tpGoal('J’estime une perte de charge, la consommation d’un vérin, et je diagnostique un filtre encrassé ou une cavitation.')}
      ${tmF('Δp₂ = Δp₁ × (D₁ ÷ D₂)⁵','diviser le diamètre par deux multiplie la perte par 32')}
      ${tmF('V cycle (Nl) = volume déplacé × (p rel + 1,013) ÷ 1,013','le dernier facteur est le taux de compression — un compresseur de 5,5 kW fournit environ 600 à 700 Nl/min')}
      <p><b>Le filtre encrassé</b> : on mesure la pression avant et après le groupe FRL, <b>machine en fonctionnement</b>. Normal : 0,2 à 0,3 bar. Remplacement : 0,6 à 1 bar. Et on purge le bol avant de conclure.</p>
      <p><b>La cavitation</b> : le liquide bout à froid à l’aspiration, les bulles implosent au refoulement et arrachent du métal. Bruit de gravier, débit qui chute, huile qui mousse.</p>
      ${(v=>exbox('U55bw',`Flexible ⌀ ${v.D[0]} : Δp = ${fr(v.dp,1)} bar, remplacé par un ⌀ ${v.D[1]} · vérin ⌀ ${v.Dv}, course ${v.c} mm, 6 bar, ${v.n} cycles/min`,'Pour le vérin, tige négligée : volume d’un cycle = 2 × S × course.'))(v55b())}
      ${exbox('U55bf','Remets dans l’ordre le diagnostic « la machine manque de force »','')}`,
     mount:root=>{ const v=v55b(), S=PI*v.Dv**2/4, V=2*S*v.c/1e6, Vn=V*7.013/1.013;
       tmDrill(root,'U55bw','U55b_dp',[{q:'Nouvelle perte de charge',unit:'bar',ans:v.dp*(v.D[0]/v.D[1])**5},{q:'Volume déplacé par cycle',unit:'l',ans:V},{q:'Consommation par cycle',unit:'Nl',ans:Vn},{q:'Consommation',unit:'Nl/min',ans:Vn*v.n}],'Juste : c’est ce chiffre, pas la cylindrée, qu’on compare au compresseur.');
       tmOrder(root,'U55bf','U55b_frl',['Mettre la machine en fonctionnement (à l’arrêt, un filtre encrassé ne se voit pas)','Mesurer la pression avant et après le groupe FRL','Calculer le Δp et le comparer à 0,2 – 0,3 bar','Purger le bol avant de conclure','Remplacer la cartouche, recontrôler le Δp et le noter au rapport']);
     }},
  ],
  prereq:[{t:'Calculer la force et la vitesse d’un vérin dans les deux sens.',cap:'U55a'},{t:'Estimer une perte de charge et une consommation, diagnostiquer un FRL ou une cavitation.',cap:'U55b'}],
});

/* =================== 6 — Grandeurs électriques (2.6) =================== */
const v56a=()=>vx('U56a_oh',{R:[80,120,150,200],P:[4,5.5,7.5]});
const v56b=()=>vx('U56b_ma',{E:[10,16,25],m:[0.3,0.45,0.6,0.8],I:[8.8,12,15.2]});
defTPM(5, 6, {
  Q:{
    U56aq1:{q:'Tableau électrique, variateur, câblage de puissance : qui intervient ?',o:['Le mécanicien, consigné','L’électricien habilité : « cela sort de mon champ, je transmets »','Personne'],g:1,e:'Le mécanicien remplace des composants simples hors tableau, sur installation consignée.',r:'U56a'},
    U56aq2:{q:'Un moteur mesurait 45 MΩ, il mesure 0,8 MΩ un an plus tard. Conclusion ?',o:['Conforme, rien à faire','Encore admissible, mais chute de 98 % : on note et on alerte le responsable','On le remet en route et on verra'],g:1,e:'La valeur seule ne dit rien, la tendance dit tout.',r:'U56a'},
    U56bq1:{q:'L’automate lit 0,0 mA sur un capteur 4-20 mA. Cela signifie…',o:['une pression nulle','une rupture de boucle : fil, connecteur, capteur ou alimentation','un capteur saturé'],g:1,e:'Le « zéro vivant » à 4 mA rend 0 mA impossible en fonctionnement normal.',r:'U56b'},
    U56bq2:{q:'Un arrêt d’urgence se câble en contact…',o:['NO','NF : un fil coupé arrête la machine','au choix'],g:1,e:'Sécurité positive : le défaut provoque de lui-même l’état sûr.',r:'U56b'},
  },
  caps:[
    {id:'U56a', sec:'2.6.1 – 2.6.2', t:'Loi d’Ohm, continuité et isolement', quiz:['U56aq1','U56aq2'], ex:{keys:['U56a_oh','U56a_ct'], lbl:'Calculs et lectures'},
     body:()=>`${tpGoal('J’applique la loi d’Ohm, j’interprète une continuité en comparant deux états et une mesure d’isolement par sa tendance.')}
      ${tpVig('Ce chapitre ne donne aucune habilitation. Toute mesure se fait <b>hors tension, installation consignée</b>.')}
      ${tmF('U = R × I · P = U × I · triphasé : P = √3 × U × I × cos φ','cos φ d’un moteur en charge : 0,7 à 0,9')}
      ${tbl(['Continuité lue','Interprétation'],[['< 1 Ω','conducteur sain, contact fermé'],['10 à 1 000 Ω','élément résistif normal : bobine'],['∞ (OL)','circuit coupé, contact ouvert, bobine grillée']])}
      <p>Une valeur ne se juge jamais dans l’absolu : on la compare à la notice, à un composant identique, à l’historique. Et un contact se mesure <b>dans ses deux états</b>, repos et actionné.</p>
      ${tbl(['Isolement (essai 500 V DC)','Verdict'],[['> 1 MΩ','conforme : on note valeur, date, température, état chaud ou froid'],['0,5 à 1 MΩ','douteux : on signale et on surveille'],['< 0,5 MΩ','non conforme : pas de remise sous tension, on transmet']])}
      ${(v=>exbox('U56aw',`Bobine 24 V DC de ${v.R} Ω · moteur ${fr(v.P,1)} kW – 400 V – cos φ 0,84 – rendement 0,88`,''))(v56a())}
      ${exbox('U56ac','Bobine d’électrovanne : la notice annonce 95 Ω. Que conclus-tu ?','')}`,
     mount:root=>{ const v=v56a(), Pa=v.P*1000/0.88;
       tmDrill(root,'U56aw','U56a_oh',[{q:'Courant de la bobine',unit:'A',ans:24/v.R},{q:'Puissance de la bobine',unit:'W',ans:24*24/v.R},{q:'Puissance absorbée par le moteur',unit:'W',ans:Pa,hint:'P utile ÷ rendement.'},{q:'Intensité en ligne',unit:'A',ans:Pa/(Math.sqrt(3)*400*0.84)}],'Juste : c’est cette intensité qu’on compare à la pince lors d’un relevé.');
       tmSort(root,'U56ac','U56a_ct',[['ok','Saine'],['cou','Coupée'],['cc','Court-circuit interne']],[['97 Ω','ok'],['OL (infini)','cou'],['1,2 Ω','cc'],['93 Ω','ok']]);
     }},
    {id:'U56b', sec:'2.6.3 – 2.6.4', t:'Signal d’un capteur et indice IP', quiz:['U56bq1','U56bq2'], ex:{keys:['U56b_ma','U56b_eq'], lbl:'4-20 mA et équivalent'},
     body:()=>`${window.capVideo('videos/u56-capteur/capsule.mp4','Le signal d’un capteur (0 min 44)',1)}${tpGoal('Je convertis un signal 4-20 mA et je refuse un capteur qui n’est pas équivalent.')}
      ${tmF('valeur = (I − 4) ÷ 16 × étendue · I = 4 + 16 × valeur ÷ étendue','I en mA — 0-10 V : valeur = U ÷ 10 × étendue')}
      ${tbl(['','4 – 20 mA','0 – 10 V'],[['Rupture de fil détectée','oui : 0 mA est impossible','non : 0 V peut être un vrai zéro'],['Perturbations','peu sensible','sensible'],['Longueur de câble','centaines de mètres','quelques dizaines de mètres']])}
      <p><b>PNP</b> : la sortie donne + 24 V, standard européen. <b>NPN</b> : elle tire vers 0 V. Ils ne sont pas interchangeables. <b>IP</b> : premier chiffre = solides, second = eau ; un remplaçant a un indice <b>au moins égal sur les deux chiffres</b>.</p>
      ${tpRet('Avant de déposer un capteur : référence complète, type de contact et de sortie, repérage des fils (photo), position et distance à la cible, valeur de consigne.')}
      ${(v=>exbox('U56bw',`Transmetteur 0 – ${v.E} bar, sortie 4-20 mA`,''))(v56b())}
      ${exbox('U56be','À remplacer : détecteur 3 fils PNP, NO, IP67, 24 V DC. Chaque proposition convient-elle ?','')}`,
     mount:root=>{ const v=v56b(), m=v.m*v.E;
       tmDrill(root,'U56bw','U56b_ma',[{q:`Courant à ${fr(m,2)} bar`,unit:'mA',ans:4+16*m/v.E},{q:`L’automate lit ${fr(v.I,1)} mA : pression`,unit:'bar',ans:(v.I-4)/16*v.E},{q:'Courant à 0 bar',unit:'mA',ans:4,tol:0.001}]);
       tmSort(root,'U56be','U56b_eq',[['oui','Convient'],['non','Refusé']],[['3 fils NPN, NO, IP67','non','Sens de commutation inversé.'],['3 fils PNP, NF, IP67','non','Logique inversée.'],['3 fils PNP, NO, IP54','non','Indice inférieur.'],['3 fils PNP, NO, IP69K','oui','Indice supérieur : on l’écrit au rapport.']]);
     }},
  ],
  prereq:[{t:'Appliquer la loi d’Ohm, interpréter une continuité et un isolement.',cap:'U56a'},{t:'Convertir un 4-20 mA et choisir un capteur équivalent.',cap:'U56b'}],
});

/* =================== 7 — Résistance des matériaux (2.7) =================== */
const v57a=()=>vx('U57a_s',{d:[12,16,20],F:[15,20,25],L:[1000,1500]});
const v57b=()=>vx('U57b_ax',{d:[40,50],r:[2,3],M:[300,420,500]});
defTPM(5, 7, {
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
     body:()=>`${window.capVideo('videos/u57-rupture/capsule.mp4','Pourquoi une pièce casse (0 min 46)',1)}${tpGoal('Je lis un faciès de rupture et je décide si une reprise d’axe est acceptable, chiffres à l’appui.')}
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

/* =================== 8 — Métrologie et tolérances (2.8) =================== */
const v58a=()=>vx('U58a_fr',{mi:[-0.03,-0.04,-0.05],ma:[0.05,0.06,0.08]});
const v58b=()=>vx('U58b_ch',{n:[4,5,6],t:[0.05,0.08,0.1],e:[35,40]});
defTPM(5, 8, {
  Q:{
    U58aq1:{q:'Un pied à coulisse numérique affiche 0,01 mm. Sa justesse réelle ?',o:['0,01 mm','de l’ordre de ± 0,03 mm','0,001 mm'],g:1,e:'Résolution n’est pas précision.',r:'U58a'},
    U58aq2:{q:'Pourquoi tient-on le micromètre par son isolant ?',o:['Pour ne pas le salir','La chaleur de la main dilate l’étrier : quelques centièmes','Pour le confort'],g:1,e:'Et on termine la fermeture au limiteur d’effort, jamais au tambour.',r:'U58a'},
    U58bq1:{q:'H7/p6 est un ajustement…',o:['avec jeu','incertain','serré'],g:2,e:'Il se monte à la presse ou, mieux, à chaud.',r:'U58b'},
    U58bq2:{q:'Comment éviter le cumul des tolérances en perçant une série de trous ?',o:['Coter de proche en proche','Coter et percer depuis une même référence','Percer plus vite'],g:1,e:'Sur fraiseuse : jamais de remise à zéro des afficheurs entre deux perçages.',r:'U58b'},
  },
  caps:[
    {id:'U58a', sec:'2.8.1 – 2.8.2', t:'Choisir et utiliser l’instrument', quiz:['U58aq1','U58aq2'], ex:{keys:['U58a_fr','U58a_ins'], lbl:'Faux-rond et choix d’instrument'},
     body:()=>`${window.capVideo('videos/u58-instrument/capsule.mp4','Choisir et utiliser l’instrument (0 min 40)',1)}${tpGoal('Je choisis l’instrument par l’IT, j’évite les erreurs de lecture et j’exploite un relevé au comparateur.')}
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

/* =================== 9 — Usinage et soudage (2.9) =================== */
const PAS={M6:1,M8:1.25,M10:1.5,M12:1.75,M16:2};
const v59a=()=>vx('U59a_c',{D:[40,60,80,100],Vc:[100,120,150],f:[0.15,0.2,0.25],L:[150,200,250],m:['M6','M8','M10','M12','M16']});
const v59b=()=>vx('U59b_p',{ap:[1.5,2,2.5],f:[0.2,0.25],Vc:[100,120],kc:[2000,2500],U:[22,24,26],I:[180,200,220],v:[300,350,400]});
defTPM(5, 9, {
  Q:{
    U59aq1:{q:'En dressage vers le centre, à vitesse de rotation constante…',o:['la vitesse de coupe reste la même','la vitesse de coupe s’effondre : on monte la rotation d’un ou deux crans','l’outil coupe mieux'],g:1,e:'Sur commande numérique : vitesse de coupe constante (G96), avec limitation G50.',r:'U59a'},
    U59aq2:{q:'Un M10 percé à 8,0 au lieu de 8,5…',o:['tient mieux','double presque le couple de taraudage : le taraud casse','ne change rien'],g:1,e:'⌀ perçage = ⌀ nominal − pas, sans hésiter.',r:'U59a'},
    U59bq1:{q:'La machine cale. Tu réduis d’abord…',o:['la vitesse de rotation','la profondeur de passe','rien, tu forces'],g:1,e:'Réduire la rotation augmente le couple demandé à la broche.',r:'U59b'},
    U59bq2:{q:'Où démarre la fissure de fatigue d’un support soudé ?',o:['Au milieu du cordon','Au pied du cordon','N’importe où'],g:1,e:'Angle vif, Kt de 2 à 3 : un meulage de raccordement double la tenue.',r:'U59b'},
  },
  caps:[
    {id:'U59a', sec:'2.9.1 – 2.9.3', t:'Paramètres de coupe, perçage, taraudage', quiz:['U59aq1','U59aq2'], ex:{keys:['U59a_c','U59a_vc'], lbl:'Rotation, taraudage, temps'},
     body:()=>`${window.capVideo('videos/u59-taraudage/capsule.mp4','Vitesse de coupe et taraudage (0 min 43)',1)}${tpGoal('Je calcule une vitesse de rotation, un temps d’usinage et le perçage avant taraudage.')}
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

/* =================== 10 — Tribologie (2.10) =================== */
const v510a=()=>vx('U510a_vg',{vg:[32,46,68,100,220]});
const v510b=()=>vx('U510b_g',{pg:[180,190,200,260],c:[2,3,4]});
defTPM(5, 10, {
  Q:{
    U510aq1:{q:'Quand s’use surtout un palier ?',o:['Pendant les heures de marche','Dans les premières secondes de chaque démarrage','À l’arrêt'],g:1,e:'À vitesse nulle on est en régime limite : le film n’existe pas encore. D’où les additifs EP.',r:'U510a'},
    U510aq2:{q:'Une SAE 90 engrenages correspond à peu près à…',o:['une ISO VG 90','une ISO VG 220','une SAE 90 moteur'],g:1,e:'On ne convertit jamais de tête : on cherche la classe ISO VG sur l’étiquette.',r:'U510a'},
    U510bq1:{q:'On remplit un palier au lithium avec de la polyurée sans purger. Le défaut…',o:['se voit au graisseur','est invisible : ramollissement ou bouchon, panne quelques semaines plus tard','est sans effet'],g:1,e:'En cas de changement de graisse, on purge complètement et on note le produit sur la fiche.',r:'U510b'},
    U510bq2:{q:'Le levier le plus puissant et le moins cher sur la durée de vie d’un roulement ?',o:['Le calcul de charge','La propreté du lubrifiant','Un roulement plus gros'],g:1,e:'Passer de 20/18/15 à 16/14/11 multiplie la durée de vie par 3 à 5.',r:'U510b'},
  },
  caps:[
    {id:'U510a', sec:'2.10.1 – 2.10.2', t:'Régimes de lubrification et huiles', quiz:['U510aq1','U510aq2'], ex:{keys:['U510a_reg','U510a_vg'], lbl:'Régimes et ISO VG'},
     body:()=>`${window.capVideo('videos/u510-lubrification/capsule.mp4','Régimes de lubrification et huiles (0 min 46)',1)}${tpGoal('Je nomme le régime de lubrification et je lis une classe ISO VG sans la confondre avec une SAE.')}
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

/* =================== 11 — Thermique et dégradation des fluides (2.11) =================== */
const v511a=()=>vx('U511a_t',{Lh:[16000,20000],T:[80,90,100],Ig:[3000,4000],Tg:[85,100]});
const v511b=()=>vx('U511b_tr',{s:[[52,53,52,55,60,66],[48,49,48,51,56,62],[55,54,56,59,64,70]]});
defTPM(5, 11, {
  Q:{
    U511aq1:{q:'Un capot antibruit est posé : le moto-réducteur passe de 62 à 79 °C, production inchangée.',o:['Cause mécanique : on démonte','On a coupé la convection : ventiler ou retirer le capot','Rien à faire'],g:1,e:'Avant de démonter, on nettoie et on regarde autour.',r:'U511a'},
    U511aq2:{q:'Au-delà de 70 °C, chaque + 10 °C…',o:['ne change rien','divise par deux la durée de vie de l’huile','double la viscosité'],g:1,e:'Pour une graisse : intervalle de regraissage ÷ 2 tous les 15 °C.',r:'U511a'},
    U511bq1:{q:'Huile laiteuse qui crépite sur plaque chaude :',o:['oxydation','eau','dilution'],g:1,e:'Condensation, refroidisseur percé, joint ou flexible.',r:'U511b'},
    U511bq2:{q:'L’huile neuve en fût se verse directement dans le circuit hydraulique ?',o:['Oui, elle est neuve','Non : elle sort vers 21/19/16, on la filtre au remplissage','Seulement l’hiver'],g:1,e:'Un groupe de transfert filtrant : quelques minutes, et la durée de vie de la pompe double.',r:'U511b'},
  },
  caps:[
    {id:'U511a', sec:'2.11.1 – 2.11.2', t:'Température, seuil des 70 °C, échauffement', quiz:['U511aq1','U511aq2'], ex:{keys:['U511a_t','U511a_cau'], lbl:'Chiffrer un échauffement'},
     body:()=>`${window.capVideo('videos/u511-echauffement/capsule.mp4','Le seuil des septante degrés (0 min 41)',1)}${tpGoal('Je chiffre ce qu’un échauffement coûte au lubrifiant et je cherche la cause.')}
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

/* =================== 12 — Vibrations (2.12) =================== */
const v512a=()=>vx('U512a_f',{n:[980,1450,1470,2900],Z:[17,23,31],cr:[2.1,2.6,3.2],k:[1.41,4.5]});
const v512b=()=>vx('U512b_iso',{s:[[1.6,1.8,2.4,3.3],[1.5,1.7,2.3,3.1],[1.9,2.0,2.6,3.6]]});
defTPM(5, 12, {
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
     body:()=>`${window.capVideo('videos/u512-signatures/capsule.mp4','Signatures de défaut et ISO 10816 (0 min 41)',1)}${tpGoal('Je nomme un défaut par la forme du spectre et je situe une valeur dans l’ISO 10816 pour décider.')}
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

})();
