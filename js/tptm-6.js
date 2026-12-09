/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 6e EQMM : chapitres 1 à 7
   Source : cours de mécanique, théorie 6e — fascicule UAA6, chapitres 5.1 à 5.7.
   Plan, formulaire et outils : js/tptm.js et js/tpt.js.
   ========================================================= */
(function(){
const PI=Math.PI, deg=r=>r*180/PI, rad=d=>d*PI/180;

/* =================== 1 — Reprise et grandeurs du diagnostic (5.1) =================== */
const v61a=()=>vx('U61a_od',{P:[4,7.5,11,15],n:[940,1450,2900],p:[120,160,180],Q:[18,25,30],D:[50,63,80]});
const v61b=()=>vx('U61b_tr',{s:[[52,54,53,61,68],[48,49,48,55,63],[55,56,55,62,70]]});
defTPM(6, 1, {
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
     body:()=>`${window.capVideo('videos/u61-tendance/capsule.mp4','Valeur, écart, tendance (0 min 40)',1)}${tpGoal('Je lis un relevé à trois niveaux, je chiffre un délai et j’écris un rapport qui distingue le mesuré de l’estimé.')}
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

/* =================== 2 — Les mécanismes de défaillance (5.2) =================== */
const v62a=()=>vx('U62a_l',{C:[29,41,62],P:[2.5,4,8.5],m:[1.24,1.5,1.71]});
defTPM(6, 2, {
  Q:{
    U62aq1:{q:'Une pompe de quatre mois cavite. Tu remplaces la pompe ?',o:['Oui','Non : la cause est à l’aspiration ; la neuve cavitera aussi','Oui, et on augmente la vitesse'],g:1,e:'Dépression à l’aspiration, filtre, niveau en fonctionnement : avant de toucher la pompe.',r:'U62a'},
    U62aq2:{q:'Rayures parallèles régulières : on change…',o:['le filtre et l’étanchéité, pas seulement la pièce','seulement la pièce','le lubrifiant contre un plus épais'],g:0,e:'Abrasion = lubrifiant sale. L’ongle sent un fin sillon régulier.',r:'U62a'},
    U62bq1:{q:'Un arbre qui a tourné huit ans casse en fatigue. La bonne question :',o:['« pourquoi ici ? »','« pourquoi maintenant ? » — qu’est-ce qui a changé','« qui l’a monté ? »'],g:1,e:'La rupture désigne l’endroit le plus faible, pas la cause de la surcharge.',r:'U62b'},
    U62bq2:{q:'Remplacer tous les roulements tous les six mois en vie utile…',o:['augmente la fiabilité','réintroduit des pannes de jeunesse à chaque fois','ne change rien'],g:1,e:'Le préventif systématique mal placé fabrique des pannes.',r:'U62b'},
  },
  caps:[
    {id:'U62a', sec:'5.2.1 – 5.2.2', t:'Usures, grippage, corrosion, cavitation', quiz:['U62aq1','U62aq2'], ex:{keys:['U62a_act','U62a_l'], lbl:'Action utile et surcharge'},
     body:()=>`${window.capVideo('videos/u62-defaillance/capsule.mp4','Lire une pièce déposée (0 min 41)',1)}${tpGoal('Je lis une pièce déposée pour remonter à la cause, et je chiffre l’effet d’une surcharge sur un roulement.')}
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

/* =================== 3 — Vibrations et analyse (5.3) =================== */
const v63a=()=>vx('U63a_f',{n:[1450,1470,2900],Z:[8,9,11],k:[0.4,0.6]});
const v63b=()=>vx('U63b_d',{s:[[2.6,3.0,4.1,5.6],[2.4,2.9,3.9,5.3],[2.8,3.2,4.4,5.9]]});
defTPM(6, 3, {
  Q:{
    U63aq1:{q:'Un pic à 3,00× la fréquence de rotation est-il un défaut de roulement ?',o:['Oui','Non : un défaut de roulement tombe sur une fréquence non entière','Peut-être'],g:1,e:'Un pic à 3,47× est un roulement ; un pic à 3,00× ne l’est pas.',r:'U63a'},
    U63aq2:{q:'Des bandes latérales espacées de la fréquence de l’arbre d’entrée désignent…',o:['la roue de sortie','le pignon d’entrée','le moteur'],g:1,e:'Le spectre nomme l’arbre, ce qu’aucune autre mesure ne sait faire.',r:'U63a'},
    U63bq1:{q:'Machine arrêtée, le vibromètre lit encore 4,9 mm/s au même point :',o:['la machine est très dégradée','la vibration vient d’ailleurs (sol, tuyauterie, voisine)','le vibromètre est en panne'],g:1,e:'Arrêter la machine mesurée et remesurer : s’il reste du signal, il est extérieur.',r:'U63b'},
    U63bq2:{q:'5,2 mm/s sur un 45 kW : châssis mécanosoudé ou massif béton, même décision ?',o:['Oui','Non : zone C sur fondation souple, zone D sur fondation rigide','On ne peut pas savoir'],g:1,e:'Se tromper de colonne, c’est arrêter une machine saine ou laisser tourner une machine qui se détruit.',r:'U63b'},
  },
  caps:[
    {id:'U63a', sec:'5.3.1 – 5.3.3', t:'Fréquences de roulement et bandes latérales', quiz:['U63aq1','U63aq2'], ex:{keys:['U63a_f'], lbl:'Identifier un pic'},
     body:()=>`${window.capVideo('videos/u63-roulement/capsule.mp4','Reconnaître un défaut de roulement (0 min 39)',1)}${tpGoal('Je calcule les fréquences de défaut d’un roulement et je dis si un pic relevé en est un.')}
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

/* =================== 4 — Mécanique des fluides appliquée (5.4) =================== */
const v64a=()=>vx('U64a_v',{D:[63,80,100],d:[35,36,45],p:[140,160],r:[0.74,0.7,0.78]});
const v64b=()=>vx('U64b_f',{n1:[3,4,6],n2:[1,2],h:[4000,6000],e:[0.18,0.22,0.25],Q:[20,25,30],p:[150,180]});
defTPM(6, 4, {
  Q:{
    U64aq1:{q:'La force manque mais la pression est bonne au vérin. Famille de causes ?',o:['Perte de charge dans le circuit','La force se perd dans le vérin ou le mécanisme : frottement, contre-pression, fuite interne','La pompe ne suit pas'],g:1,e:'Une seule mesure — un manomètre sur la chambre du vérin, en charge — divise le problème en deux.',r:'U64a'},
    U64aq2:{q:'Un flexible dont la nappe intérieure s’est décollée se diagnostique…',o:['à l’œil, à l’arrêt','en mesurant la pression de part et d’autre, en marche','en soufflant dedans'],g:1,e:'À l’arrêt le lambeau retombe : le flexible paraît neuf.',r:'U64a'},
    U64bq1:{q:'L’huile d’un groupe chauffe. Le premier contrôle :',o:['installer un échangeur','vérifier si le limiteur décharge en permanence','changer l’huile'],g:1,e:'Un échauffement apparu est un défaut ; un échauffement qui a toujours existé est un dimensionnement.',r:'U64b'},
    U64bq2:{q:'Une fuite de 2 mm coûte, par rapport à une de 1 mm…',o:['deux fois plus','environ quatre fois plus','autant'],g:1,e:'Le débit d’une fuite croît avec le carré du diamètre : on commence par la plus grosse.',r:'U64b'},
  },
  caps:[
    {id:'U64a', sec:'5.4.1 – 5.4.2', t:'Le raisonnement par bilan et la perte de charge', quiz:['U64aq1','U64aq2'], ex:{keys:['U64a_v','U64a_cir'], lbl:'Attendu, relevé, écart'},
     body:()=>`${window.capVideo('videos/u64-bilan/capsule.mp4','Le raisonnement par bilan (0 min 43)',1)}${tpGoal('Je calcule l’attendu d’un vérin, je l’oppose au relevé et je localise une perte de charge par mesures successives.')}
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

/* =================== 5 — Transformation et transmission (5.5) =================== */
const v65a=()=>vx('U65a_v',{v:[[7,36.5],[6,31],[5,26.5]],mu:[0.12,0.15],L:[120,150,200],mu2:[0.12,0.25]});
const v65b=()=>vx('U65b_c',{P:[5.5,7.5,11],i1:[20,25],i2:[2,2.5],J:[8,12,15],n:[750,900,1000],t:[3,4,5]});
defTPM(6, 5, {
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
     body:()=>`${window.capVideo('videos/u65-chaine/capsule.mp4','Calculer une chaîne cinématique (0 min 37)',1)}${tpGoal('Je calcule une chaîne cinématique point par point, je lis l’écart au relevé et je calcule l’énergie d’un freinage.')}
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

/* =================== 6 — Usinage, assemblage et thermique (5.6) =================== */
const v66a=()=>vx('U66a_r',{f:[0.1,0.15,0.2,0.25],r:[0.4,0.8,1.2]});
const v66b=()=>vx('U66b_m',{D:[60,70,80],s:[0.04,0.05],j:[0.02,0.03],C:[52,86,210],d:[10,12,16]});
defTPM(6, 6, {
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
     body:()=>`${window.capVideo('videos/u66-desserrage/capsule.mp4','Montage à chaud et desserrage (0 min 43)',1)}${tpGoal('Je recalcule une température de montage et une précontrainte, et je décris la chronologie du desserrage.')}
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

/* =================== 7 — Synthèse et préparation de l’épreuve (5.7) =================== */
const v67b=()=>vx('U67b_p',{D:[80,100],p:[6],pv:[4.1,4.3,4.5],Fn:[3500,4000]});
defTPM(6, 7, {
  Q:{
    U67aq1:{q:'Quand retient-on une cause ?',o:['Quand elle est plausible','Quand au moins deux indices indépendants concordent et qu’aucun ne la contredit','Quand l’opérateur la confirme'],g:1,e:'C’est aussi le critère de l’épreuve.',r:'U67a'},
    U67aq2:{q:'La faute la plus lourde à l’épreuve :',o:['une erreur d’arrondi','nommer une pièce à remplacer sans nommer la cause','écrire trop long'],g:1,e:'Elle montre qu’on n’a pas compris à quoi sert la 6e année.',r:'U67a'},
    U67bq1:{q:'Pression réseau 5,9 bar, pression au vérin 4,3 bar. Le défaut est…',o:['dans le compresseur','entre les deux : conditionnement, tuyauterie, échappement','dans le vérin'],g:1,e:'Le premier contrôle : le filtre-régulateur, en cycle.',r:'U67b'},
  },
  caps:[
    {id:'U67a', sec:'5.7 · 5.7.2', t:'La démarche en sept étapes', quiz:['U67aq1','U67aq2'], ex:{keys:['U67a_et','U67a_fil'], lbl:'Démarche et filtres'},
     body:()=>`${window.capVideo('videos/u67-demarche/capsule.mp4','La démarche en sept étapes (0 min 47)',1)}${tpGoal('Je déroule la démarche complète sur une machine inconnue et j’élimine une hypothèse en justifiant pourquoi.')}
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
