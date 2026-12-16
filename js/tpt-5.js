/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 5e EQEM : chapitres 1 à 6
   Source : cours de P. Dachelet, parties 3 (UAA2, chap. 3.4 à 3.10), 4 (UAA3, 4.3 à 4.7),
   5 (UAA4, 5.2 à 5.6) et 6 (UAA5, 6.2 à 6.7). Plan, formulaire et outils : js/tpt.js.
   ========================================================= */
(function(){

/* =================== Chapitre 1 — Les protections en armoire (3.4, 3.5) =================== */
defTPT(5, 1, {
  Q:{
    P51aq1:{q:'On remplace un disjoncteur 3P C16 de 6 kA. Lequel acceptes-tu ?',o:['3P C16 de 10 kA','3P C20 de 10 kA','3P D16 de 6 kA','3P C16 de 4,5 kA'],g:0,e:'Pôles, calibre et courbe identiques ; le pouvoir de coupure peut être égal ou supérieur, jamais inférieur.',r:'P51a'},
    P51aq2:{q:'Quelle courbe pour protéger le primaire d’un transformateur (fort appel de courant) ?',o:['B','C','D'],g:2,e:'Courbe D : déclenchement instantané entre 10 et 20 × In, pour les forts appels de courant.',r:'P51a'},
    P51bq1:{q:'Un disjoncteur-moteur réglé sur l’In du moteur déclenche au démarrage. Que fais-tu ?',o:['Je monte le réglage Ir','Je vérifie la charge mécanique et la durée de démarrage','Je le remplace par un calibre plus haut'],g:1,e:'On cherche la cause : charge, durée de démarrage (classe 10, 20 ou 30). On ne « monte » pas le réglage.',r:'P51b'},
    P51bq2:{q:'Règle pratique de sélectivité entre deux disjoncteurs ?',o:['Même calibre en amont et en aval','Calibre amont au moins 2 × l’aval, courbe amont égale ou supérieure','Calibre amont plus petit que l’aval'],g:1,e:'On vérifie ensuite précisément avec les tables de sélectivité du fabricant.',r:'P51b'},
    P51cq1:{q:'Que vérifie le bouton « Test » d’un différentiel ?',o:['La valeur de déclenchement','La mécanique de déclenchement','La résistance de terre'],g:1,e:'Pour la valeur et le temps de déclenchement, il faut le testeur d’installation.',r:'P51c'},
    P51cq2:{q:'Quels conducteurs passent dans le tore d’un DDR ?',o:['Les phases seulement','Les phases et le neutre, jamais le PE','Les phases, le neutre et le PE'],g:1,e:'Si le PE passait dans le tore, le courant de défaut qui revient par le PE ne serait plus vu.',r:'P51c'},
    P51cq3:{q:'Un 300 mA instantané est en amont d’un 30 mA instantané. Est-ce sélectif ?',o:['Oui, les sensibilités suffisent','Non : il faut aussi temporiser l’amont (type S ou Δt réglé)','Non : il faut un 30 mA en amont'],g:1,e:'Sensibilité 2 à 3 fois plus grande en amont ET temps de non-déclenchement supérieur au temps de coupure de l’aval.',r:'P51c'},
  },
  caps:[
    {id:'P51a', sec:'3.4 a-c, f · rappel de 4e', pdf:54, t:'Le disjoncteur : courbes, pouvoir de coupure, équivalent', quiz:['P51aq1','P51aq2'], ex:{keys:['P51a_mag','P51a_eq'], lbl:'Seuils et équivalent'},
     body:()=>`${window.capVideo('videos/p51-disjoncteur/capsule.mp4','Choisir un disjoncteur équivalent (1 min 08)',1)}${tpRappel()}${tpGoal('Je sais lire un disjoncteur (In, courbe, pouvoir de coupure, pôles) et justifier un équivalent.')}
      <p>Un disjoncteur magnétothermique a deux déclencheurs : le <b>thermique</b> (bilame, lent) pour les surcharges et le <b>magnétique</b> (bobine, instantané) pour les courts-circuits. La courbe dit à partir de combien de fois In le magnétique coupe instantanément.</p>
      ${tbl(['Courbe','Seuil magnétique','Usage'],[['B','3 à 5 × In','grandes longueurs de câble, circuits résistifs, protection des personnes en TN'],['C','5 à 10 × In','usage général, éclairage, prises, petits moteurs'],['D','10 à 20 × In','forts appels de courant : transformateurs, moteurs à démarrage difficile']])}
      <p>Le <b>pouvoir de coupure</b> (Icn en kA) est le courant de court-circuit maximal que l’appareil coupe sans être détruit. Il doit être au moins égal au courant de court-circuit présumé à cet endroit. Le <b>calibre</b> protège le câble : il ne dépasse jamais le courant admissible de la canalisation. Valeurs usuelles du RGIE pour les circuits terminaux en cuivre : 1,5 mm² → 16 A ; 2,5 mm² → 20 A (25 A pour certains circuits de prises selon la pose) ; 4 mm² → 25 A ; 6 mm² → 32 A. Vérifie toujours dans les tables du RGIE selon la pose.</p>
      ${tbl(['Caractéristique','À respecter pour un équivalent'],[['Nombre de pôles','identique (1P+N, 2P, 3P, 4P)'],['Calibre In','identique'],['Courbe','identique'],['Pouvoir de coupure','égal ou supérieur'],['Tension d’emploi','égale ou supérieure'],['Format','largeur en modules, rail DIN, peigne compatible'],['Auxiliaires','contacts, bobine MN ou MX compatibles si présents']])}
      ${tpVig('Remplacer un C16 par un D16 « parce qu’il déclenche trop souvent » double le courant qu’il faut pour le déclenchement instantané : la protection des personnes peut ne plus être assurée. On cherche la cause, on ne change pas la protection.')}
      ${(v=>exbox('P51aw',`Un disjoncteur de calibre ${v.In} A : à partir de quel courant le déclenchement instantané est-il garanti ?`,'On prend la valeur haute de la plage de chaque courbe.'))(vx('P51a_mag',{In:[10,16,20,25,32]}))}
      ${exbox('P51ae','Disjoncteur d’origine : 3P C20 · 6 kA · 400 V · 3 modules · contact auxiliaire. Chaque proposition convient-elle ?','Justifie caractéristique par caractéristique, comme à l’épreuve.')}`,
     mount:root=>{
       const v=vx('P51a_mag',{In:[10,16,20,25,32]});
       mountDrillW(tpBox(root,'P51aw'),'P51a_mag',{rows:[{q:`Courbe B, In = ${v.In} A`,unit:'A',ans:5*v.In,hint:'B : 3 à 5 × In.'},{q:`Courbe C, In = ${v.In} A`,unit:'A',ans:10*v.In,hint:'C : 5 à 10 × In.'},{q:`Courbe D, In = ${v.In} A`,unit:'A',ans:20*v.In,hint:'D : 10 à 20 × In.'}],ok:'Juste : plus la courbe est haute, plus il faut de courant pour couper instantanément.'});
       mountSortW(tpBox(root,'P51ae'),'P51a_eq',{cats:[['oui','Convient'],['non','Refusé']],items:[
         ['3P C20 · 10 kA · 400 V','oui','Pouvoir de coupure supérieur : accepté.'],
         ['3P C25 · 10 kA','non','Le calibre ne protège plus le câble prévu pour 20 A.'],
         ['3P D20 · 6 kA','non','Courbe plus haute : la protection des personnes change.'],
         ['3P C20 · 4,5 kA','non','Pouvoir de coupure inférieur à l’original.'],
         ['4P C20 · 6 kA','non','Nombre de pôles différent.'],
         ['3P C20 · 6 kA · 440 V','oui','Tension d’emploi égale ou supérieure : accepté.']],ok:'Juste : tu as vérifié chaque caractéristique critique.'});
     }},
    {id:'P51b', sec:'3.4 b, d, e · rappel de 4e', pdf:55, t:'Fusible ou disjoncteur, sélectivité, disjoncteur-moteur', quiz:['P51bq1','P51bq2'], ex:{keys:['P51b_fd','P51b_cl'], lbl:'Choisir et régler'},
     body:()=>`${tpRappel()}${tpGoal('Je sais comparer fusible et disjoncteur, expliquer la sélectivité et régler un disjoncteur-moteur.')}
      <p>Il y a <b>sélectivité</b> quand, sur un défaut, seul le disjoncteur juste en amont du défaut déclenche : le reste de l’installation continue de tourner.</p>
      <p>Le <b>disjoncteur-moteur</b> réunit le sectionnement, la protection magnétique (fixe, environ 13 × Ir) et la protection thermique réglable Ir. On règle Ir sur le courant nominal de la plaque du moteur, pour la tension et le couplage utilisés. La <b>classe</b> dit le temps admis au démarrage : 10 pour un démarrage normal, 20 ou 30 pour les démarrages longs.</p>
      ${tpEx('moteur 400 V Y, In = 8,2 A, démarrage direct d’un convoyeur.','Disjoncteur-moteur de plage 6-10 A, molette sur 8,2 A, classe 10. S’il déclenche au démarrage : on vérifie la charge mécanique et la durée de démarrage.')}
      ${exbox('P51bf','Fusible ou disjoncteur ?','Classe chaque propriété.')}
      ${exbox('P51bc','Quelle classe de déclenchement ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P51bf'),'P51b_fd',{cats:[['f','Fusible'],['d','Disjoncteur']],items:[
         ['Pouvoir de coupure très élevé pour un faible coût','f'],['Se réarme après un défaut','d'],['Un seul peut fondre : le moteur marche sur deux phases','f','Pas de coupure omnipolaire.'],
         ['Tous les pôles s’ouvrent ensemble','d'],['Erreur fréquente : le remplacer par un calibre supérieur','f'],['Erreur fréquente : le réarmer plusieurs fois sans chercher la cause','d']],ok:'Juste.'});
       mountSortW(tpBox(root,'P51bc'),'P51b_cl',{cats:[['10','Classe 10'],['30','Classe 20 ou 30']],items:[['Convoyeur, démarrage normal','10'],['Ventilateur à forte inertie','30'],['Broyeur','30'],['Pompe centrifuge, démarrage direct normal','10']],ok:'Juste : la classe suit la durée du démarrage.'});
     }},
    {id:'P51c', sec:'3.5 · rappel de 4e', pdf:57, t:'Le différentiel et le DDR réglable', quiz:['P51cq1','P51cq2','P51cq3'], ex:{keys:['P51c_type','P51c_ra','P51c_test'], lbl:'Type, règle des 50 V, test'},
     body:()=>`${tpRappel()}${tpGoal('Je sais choisir la sensibilité, le type et la temporisation d’un différentiel, régler un DDR et le tester.')}
      <p>Les conducteurs actifs traversent un tore. Normalement, la somme des courants est nulle. Si une partie du courant s’échappe vers la terre, le tore voit un courant différentiel et le différentiel déclenche quand il dépasse le seuil : <b>entre IΔn/2 et IΔn</b>.</p>
      ${tbl(['Type','Détecte','Exemple'],[['AC','courants alternatifs sinusoïdaux','récepteurs résistifs (de moins en moins utilisé)'],['A','AC + courants pulsés redressés','usage général actuel, électronique monophasée'],['F','A + hautes fréquences mixtes','variateurs monophasés, pompes à chaleur'],['B','F + courants continus lisses','variateurs triphasés, bornes de recharge, onduleurs']])}
      <p>Le <b>DDR</b> (relais différentiel + tore séparé) commande la bobine MX ou MN d’un disjoncteur. On y règle IΔn (0,03 à 30 A), Δt (0 – 60 – 150 – 300 – 500 – 1 000 ms…) et le seuil de pré-alarme (souvent 50 % de IΔn).</p>
      ${tpRet('Sélectivité différentielle : l’amont a une sensibilité au moins 2 à 3 fois plus grande (300 mA amont / 30 mA aval) <b>et</b> un temps de non-déclenchement supérieur au temps de coupure de l’aval. En TT : Ra × IΔn ≤ 50 V.')}
      ${tpVig('Le nouveau relais doit être compatible avec le tore existant, sinon on remplace l’ensemble. Les conducteurs actifs et le neutre passent dans le tore, jamais le PE.')}
      <p><b>Tester</b> : le bouton « Test » vérifie la mécanique, pas la valeur. Le testeur d’installation mesure le courant de déclenchement (entre 0,5 et 1 × IΔn) et le temps (≤ 300 ms pour un instantané à IΔn).</p>
      ${tbl(['Déclenchement intempestif','Cause probable'],[['à la mise sous tension','défaut franc à la terre, neutre relié à la terre en aval, neutre d’un autre circuit'],['par temps humide','isolement dégradé (boîte extérieure, câble enterré)'],['au démarrage d’un variateur','fuites capacitives des filtres CEM : type adapté (F, B, « SI »), répartir les charges'],['sans raison apparente','cumul des fuites de nombreux appareils électroniques sur un même 30 mA']])}
      <p class="small">Méthode : couper tous les circuits en aval, réenclencher, remettre les circuits un par un, puis mesurer l’isolement du circuit fautif.</p>
      ${exbox('P51ct','Quel type de différentiel ?','D’après les charges en aval.')}
      ${(v=>exbox('P51cr',`Règle des 50 V en TT : un DDR réglé sur IΔn = ${fr(v.I,3)} A`,'Ra max = 50 ÷ IΔn.'))(vx('P51c_ra',{I:[0.03,0.1,0.3,0.5,1],Ra:[12,25,40,60]}))}
      ${exbox('P51cs','Remets dans l’ordre le test d’un DDR après remplacement','')}
      ${tpLien('TPÉ — remplacer un DDR à tore séparé par un modèle d’une autre marque : relevé des réglages, câblage, IΔn et Δt, test au testeur d’installation, rapport.')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P51ct'),'P51c_type',{cats:[['AC','AC'],['A','A'],['F','F'],['B','B']],items:[['Variateur triphasé','B'],['Borne de recharge','B'],['Variateur monophasé, pompe à chaleur','F'],['Usage général, électronique monophasée','A'],['Récepteur purement résistif','AC']],ok:'Juste : à l’épreuve, un type AC pour un variateur triphasé est l’équipement incompatible typique.'});
       const v=vx('P51c_ra',{I:[0.03,0.1,0.3,0.5,1],Ra:[12,25,40,60]});
       mountDrillW(tpBox(root,'P51cr'),'P51c_ra',{rows:[{q:'Résistance de terre maximale Ra',unit:'Ω',ans:50/v.I},{q:`Avec Ra = ${v.Ra} Ω : tension de contact Ra × IΔn`,unit:'V',ans:v.Ra*v.I,hint:'Ra × IΔn, en ampères.'}],ok:`Juste. ${v.Ra*v.I<=50?'Ici, la règle des 50 V est respectée.':'Ici, la règle des 50 V n’est pas respectée : il faut une meilleure terre ou un DDR plus sensible.'}`});
       mountOrderW(tpBox(root,'P51cs'),'P51c_test',{items:['Vérifier le câblage du tore (actifs et neutre dedans, PE dehors)','Régler IΔn, Δt et la pré-alarme selon le dossier','Mettre sous tension avec l’accord du prof','Appuyer sur « Test » : le disjoncteur associé déclenche','Mesurer au testeur le courant et le temps de déclenchement','Réarmer et noter les valeurs dans le rapport et le registre'],ok:'Juste.'});
     }},
  ],
  prereq:[
    {t:'Choisir un disjoncteur équivalent et justifier chaque caractéristique.', cap:'P51a'},
    {t:'Comparer fusible et disjoncteur ; régler un disjoncteur-moteur et choisir sa classe.', cap:'P51b'},
    {t:'Choisir le type et la sensibilité d’un différentiel, régler et tester un DDR.', cap:'P51c'},
  ],
});

/* =================== Chapitre 2 — Temporisés, MN/MX, surveillance, parafoudres (3.6, 3.7) =================== */
defTPT(5, 2, {
  Q:{
    P52aq1:{q:'Relais à retard au déclenchement réglé sur 6 s. La commande repasse à 0. Que fait le contact ?',o:['Il revient tout de suite au repos','Il reste basculé 6 s, puis revient au repos','Il bascule 6 s plus tard'],g:1,e:'Retard au déclenchement (B, R, OFF-delay) : il bascule tout de suite à l’alimentation et revient t secondes après la coupure.',r:'P52a'},
    P52aq2:{q:'Que relèves-tu avant de démonter un relais temporisé multifonction ?',o:['La valeur seulement','La fonction, la gamme et la valeur','La couleur et la marque'],g:1,e:'Un relais neuf est livré sur une fonction par défaut qui n’est pas forcément la bonne.',r:'P52a'},
    P52bq1:{q:'Pourquoi une bobine MN réalise-t-elle une sécurité positive ?',o:['Elle déclenche quand on l’alimente','Elle maintient le disjoncteur fermé seulement si elle est alimentée : un fil coupé fait déclencher','Elle est plus puissante qu’une MX'],g:1,e:'La MX doit être alimentée pour déclencher : un fil coupé l’empêche d’agir sans que personne ne s’en aperçoive.',r:'P52b'},
    P52bq2:{q:'Un parafoudre a un voyant rouge. Que fais-tu ?',o:['Rien, c’est normal','Je remplace la cartouche débrochable','Je le ponte'],g:1,e:'Le voyant rouge signale une cartouche défectueuse : elle se remplace.',r:'P52b'},
  },
  caps:[
    {id:'P52a', sec:'3.6 · rappel de 4e', pdf:61, t:'Le relais temporisé', quiz:['P52aq1','P52aq2'], ex:{keys:['P52a_fn','P52a_reg'], lbl:'Fonctions et réglage'},
     body:()=>`${tpRappel()}${tpGoal('Je sais reconnaître une fonction de temporisation, lire un chronogramme et régler un relais équivalent.')}
      ${tbl(['Fonction','Code usuel','Comportement'],[['Retard à l’enclenchement (travail)','A / E / ON-delay','le contact bascule t secondes après l’alimentation de la commande'],['Retard au déclenchement (repos)','B / R / OFF-delay','le contact bascule tout de suite, revient t secondes après la coupure'],['Impulsion à l’enclenchement','Wu / Ei','contact fermé pendant t à l’alimentation'],['Clignotant','Bi / Bp','alternance marche / arrêt'],['Étoile-triangle','ST / Y-Δ','deux contacts avec un temps mort de commutation']])}
      <p>Repérage : contacts temporisés 15-16-18 (ou 55-56, 67-68 selon les fabricants), bobine A1-A2, parfois une entrée de commande séparée B1. Un relais multifonction se règle par trois sélecteurs : <b>fonction</b>, <b>gamme</b> (0,1 s à 100 h) et <b>valeur</b>.</p>
      ${tpEx('un multifonction remplace un relais « travail » de 8 s.','Fonction A, gamme 1-10 s, valeur 8. On vérifie au chronomètre : le contact bascule 8 s après l’appui sur la commande.')}
      ${exbox('P52af','Quelle fonction pour quelle application ?','')}
      ${exbox('P52ar','Remets dans l’ordre le remplacement d’un relais temporisé','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P52af'),'P52a_fn',{cats:[['A','Retard enclenchement'],['B','Retard déclenchement'],['W','Impulsion'],['C','Clignotant']],items:[['Passage étoile → triangle','A'],['Démarrage différé','A'],['Ventilation qui continue après l’arrêt','B'],['Maintien d’un éclairage','B'],['Impulsion de réarmement','W'],['Signalisation de défaut','C']],ok:'Juste.'});
       mountOrderW(tpBox(root,'P52ar'),'P52a_reg',{items:['Relever fonction, gamme et valeur de l’ancien relais','Consigner et vérifier l’absence de tension','Remplacer le relais en reportant les fils un par un','Régler fonction, gamme et valeur sur le nouveau','Vérifier la temporisation au chronomètre'],ok:'Juste.'});
     }},
    {id:'P52b', sec:'3.7', pdf:63, t:'Bobines MN et MX, relais de surveillance, parafoudres', quiz:['P52bq1','P52bq2'], ex:{keys:['P52b_mn','P52b_seuil','P52b_spd'], lbl:'MN/MX, seuils, parafoudre'},
     body:()=>`${window.capVideo('videos/p52-mnmx/capsule.mp4','Les bobines MN et MX (1 min 03)',1)}${tpGoal('Je sais distinguer MN et MX, régler un relais de surveillance de réseau et reconnaître un parafoudre.')}
      ${tbl(['Auxiliaire','Fonctionnement','Usage'],[['MN — minimum de tension','maintient le disjoncteur fermé tant qu’elle est alimentée ; déclenche si la tension disparaît ou chute (≈ 35 à 70 % de Un)','empêche le redémarrage intempestif après une coupure ; boucle d’arrêt d’urgence en sécurité positive'],['MX — à émission de tension','déclenche quand on l’alimente','arrêt à distance, coupure pompier ; pas en sécurité positive']])}
      <p>Le <b>relais de surveillance</b> de réseau ouvre un contact en cas d’absence de phase, d’ordre des phases inversé, d’asymétrie, de sous-tension ou de surtension. Il protège les moteurs contre la marche sur deux phases et contre l’inversion du sens (pompes, compresseurs à vis). Son contact est câblé en série dans la commande du contacteur.</p>
      <p>Le <b>parafoudre</b> (SPD) limite les surtensions transitoires en écoulant le courant vers la terre. Caractéristiques : type, In et Imax (kA), Up (kV), Uc, nombre de pôles selon le SLT (TT : 3+1 ou 1+1 ; TN-S : 4 pôles ; TN-C : 3 pôles).</p>
      ${exbox('P52bm','MN ou MX ?','')}
      ${(v=>exbox('P52bs',`Relais de contrôle de réseau d’une pompe ${v.U} V : calcule les seuils en volts`,`Sous-tension réglée à ${v.b} %, surtension à ${v.h} %.`))(vx('P52b_seuil',{U:[400,230],b:[80,85,90],h:[110,115]}))}
      ${exbox('P52bp','Quel type de parafoudre ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P52bm'),'P52b_mn',{cats:[['mn','MN'],['mx','MX']],items:[['Déclenche quand on lui retire la tension','mn'],['Déclenche quand on l’alimente','mx'],['Boucle d’arrêt d’urgence en sécurité positive','mn'],['Coupure pompier à distance','mx'],['Empêche le redémarrage après une coupure réseau','mn'],['Un fil coupé l’empêche d’agir','mx']],ok:'Juste.'});
       const v=vx('P52b_seuil',{U:[400,230],b:[80,85,90],h:[110,115]});
       mountDrillW(tpBox(root,'P52bs'),'P52b_seuil',{rows:[{q:'Seuil de sous-tension',unit:'V',ans:v.U*v.b/100},{q:'Seuil de surtension',unit:'V',ans:v.U*v.h/100}],ok:'Juste. On ajoute une temporisation (par exemple 2 s) pour ignorer les creux de tension brefs.'});
       mountSortW(tpBox(root,'P52bp'),'P52b_spd',{cats:[['1','Type 1'],['2','Type 2'],['3','Type 3']],items:[['Origine de l’installation, bâtiment avec paratonnerre','1'],['Coup de foudre direct (onde 10/350 µs)','1'],['Tableau principal et divisionnaires','2'],['Surtensions induites (onde 8/20 µs), le plus courant','2'],['Près des équipements sensibles','3'],['Protection fine en complément d’un type 2','3']],ok:'Juste.'});
     }},
  ],
  prereq:[
    {t:'Lire un chronogramme et régler un relais temporisé équivalent.', cap:'P52a'},
    {t:'Expliquer MN et MX, régler un relais de surveillance, choisir un parafoudre.', cap:'P52b'},
  ],
});

/* =================== Chapitre 3 — Alternatif, puissances, éléments paramétrables (3.8 à 3.10) =================== */
defTPT(5, 3, {
  Q:{
    P53aq1:{q:'Pourquoi faut-il un multimètre TRMS sur la sortie d’un variateur ?',o:['Pour mesurer plus vite','Pour afficher correctement la valeur efficace d’une onde déformée','Pour mesurer la crête'],g:1,e:'Seul un appareil TRMS affiche correctement la valeur efficace d’une onde non sinusoïdale.',r:'P53a'},
    P53aq2:{q:'Dans un moteur (circuit réel), le courant est…',o:['en phase avec la tension','en retard d’un angle φ entre 0 et 90°','en avance de 90°'],g:1,e:'Impédance Z = √(R² + X²) : ni purement résistif, ni purement inductif.',r:'P53a'},
    P53bq1:{q:'Un mauvais cos φ, pour une même puissance utile…',o:['diminue le courant','augmente le courant : câbles plus chargés, pertes, pénalités','ne change rien'],g:1,e:'On le relève avec une batterie de condensateurs : la puissance active ne change pas, la puissance apparente diminue.',r:'P53b'},
    P53bq2:{q:'Moteur couplé en étoile sur un réseau 400 V : tension aux bornes d’un enroulement ?',o:['400 V','230 V','690 V'],g:1,e:'En étoile : V = U ÷ √3. En triangle : chaque enroulement reçoit 400 V.',r:'P53b'},
    P53cq1:{q:'Le nouveau module d’entrées d’un API, « équivalent mais non identique », n’est pas reconnu. Pourquoi ?',o:['Il est défectueux','Il doit souvent être déclaré dans la configuration matérielle','Il faut le câbler en NPN'],g:1,e:'L’électricien sauvegarde et transfère dans les limites de son champ d’intervention ; une modification de programme relève de l’automaticien.',r:'P53c'},
    P53cq2:{q:'Un régulateur PID oscille autour de la consigne. Que suspectes-tu d’abord ?',o:['Un gain P trop élevé ou une intégrale trop forte','Une intégrale absente','Un capteur débranché'],g:0,e:'Mais avant de toucher aux paramètres, on vérifie que le capteur et l’actionneur fonctionnent normalement.',r:'P53c'},
  },
  caps:[
    {id:'P53a', sec:'3.8 a-b', pdf:65, t:'La tension sinusoïdale et les récepteurs', quiz:['P53aq1','P53aq2'], ex:{keys:['P53a_sin','P53a_rec'], lbl:'Sinus et déphasage'},
     body:()=>`${tpGoal('Je sais décrire une grandeur sinusoïdale et le comportement d’une résistance, d’une bobine et d’un condensateur.')}
      ${formula('f = 1 ÷ T · U<sub>eff</sub> = U<sub>max</sub> ÷ √2 · ω = 2πf','À 50 Hz : T = 20 ms ; 230 V efficaces = 325 V de crête.')}
      <p>La valeur efficace est celle qui produirait le même échauffement en continu. Le multimètre affiche la valeur efficace ; seul un appareil <b>TRMS</b> l’affiche correctement pour une onde déformée (variateurs, alimentations à découpage).</p>
      ${tbl(['Récepteur','Comportement','Courant / tension'],[['Résistance','le courant suit la tension','en phase (0°)'],['Bobine (L)','réactance XL = ωL','courant en retard de 90°'],['Condensateur (C)','réactance XC = 1 ÷ (ωC)','courant en avance de 90°'],['Circuit réel (moteur)','impédance Z = √(R² + X²)','retard φ entre 0 et 90°']])}
      ${(v=>exbox('P53as',`Une tension de ${v.U} V efficaces à ${v.f} Hz`,'Calcule la crête, la période et la pulsation.'))(vx('P53a_sin',{U:[230,400,24,110],f:[50,60]}))}
      ${exbox('P53ar','Quel récepteur ?','')}`,
     mount:root=>{
       const v=vx('P53a_sin',{U:[230,400,24,110],f:[50,60]});
       mountDrillW(tpBox(root,'P53as'),'P53a_sin',{rows:[{q:'Valeur de crête Umax',unit:'V',ans:v.U*Math.SQRT2,hint:'Umax = Ueff × √2.'},{q:'Période T',unit:'ms',ans:1000/v.f,hint:'T = 1 ÷ f, en secondes, puis × 1 000.'},{q:'Pulsation ω',unit:'rad/s',ans:2*Math.PI*v.f}],ok:'Juste.'});
       mountSortW(tpBox(root,'P53ar'),'P53a_rec',{cats:[['R','Résistance'],['L','Bobine'],['C','Condensateur'],['M','Moteur']],items:[['Le courant suit la tension','R'],['Courant en retard de 90°','L'],['Courant en avance de 90°','C'],['Retard φ entre 0 et 90°','M'],['Sa réactance augmente avec la fréquence','L'],['Sa réactance diminue quand la fréquence augmente','C']],ok:'Juste.'});
     }},
    {id:'P53b', sec:'3.8 c-e', pdf:66, t:'Les trois puissances et la compensation', quiz:['P53bq1','P53bq2'], ex:{keys:['P53b_pqs','P53b_qc'], lbl:'P, Q, S et compensation'},
     body:()=>`${window.capVideo('videos/p53-puissances/capsule.mp4','Les trois puissances (1 min 12)',1)}${tpGoal('Je sais calculer P, Q et S en triphasé, et la batterie de condensateurs qui relève un cos φ.')}
      ${tbl(['Puissance','Monophasé','Triphasé','Unité'],[['Active P','U × I × cos φ','√3 × U × I × cos φ','W'],['Réactive Q','U × I × sin φ','√3 × U × I × sin φ','var'],['Apparente S','U × I','√3 × U × I','VA']])}
      ${formula('S² = P² + Q² · cos φ = P ÷ S · Q<sub>c</sub> = P × (tan φ<sub>1</sub> − tan φ<sub>2</sub>)')}
      ${tpEx('moteur 400 V, 8,2 A, cos φ 0,82, rendement 0,86.','P absorbée = 1,732 × 400 × 8,2 × 0,82 = 4 658 W. P utile = 4 658 × 0,86 ≈ 4 000 W : on retrouve les 4 kW de la plaque.')}
      ${tbl(['Couplage','Tension aux bornes d’un récepteur','Courant dans un récepteur'],[['Étoile (Y)','V = U ÷ √3 (230 V sur 400 V)','J = I'],['Triangle (Δ)','U (400 V)','J = I ÷ √3']])}
      ${(v=>exbox('P53bp',`Moteur triphasé 400 V : I = ${fr(v.I,1)} A, cos φ = ${fr(v.c,2)}`,'Calcule S, P et Q.'))(vx('P53b_pqs',{I:[6,9.5,12,18,22],c:[0.78,0.82,0.86,0.88]}))}
      ${(v=>exbox('P53bq',`Atelier de ${v.P} kW, cos φ = ${fr(v.c,2)} : on veut atteindre cos φ = 0,95`,'Les tan φ se calculent à la calculatrice (SHIFT cos, puis tan).'))(vx('P53b_qc',{P:[40,60,80,90,120],c:[0.7,0.75,0.8]}))}`,
     mount:root=>{
       const v=vx('P53b_pqs',{I:[6,9.5,12,18,22],c:[0.78,0.82,0.86,0.88]}), S=R3*400*v.I;
       mountDrillW(tpBox(root,'P53bp'),'P53b_pqs',{rows:[{q:'Puissance apparente S',unit:'VA',ans:S},{q:'Puissance active P',unit:'W',ans:S*v.c},{q:'Puissance réactive Q',unit:'var',ans:S*Math.sin(Math.acos(v.c)),hint:'sin φ se trouve à partir de cos φ (SHIFT cos, puis sin), ou Q = √(S² − P²).'}],ok:'Juste.'});
       const w=vx('P53b_qc',{P:[40,60,80,90,120],c:[0.7,0.75,0.8]}), t1=Math.tan(Math.acos(w.c)), t2=Math.tan(Math.acos(0.95));
       mountDrillW(tpBox(root,'P53bq'),'P53b_qc',{rows:[{q:'Batterie de condensateurs Qc',unit:'kvar',ans:w.P*(t1-t2)},{q:'Courant à 400 V avant compensation',unit:'A',ans:w.P*1000/(R3*400*w.c)},{q:'Courant à 400 V après compensation',unit:'A',ans:w.P*1000/(R3*400*0.95)}],ok:'Juste : même puissance utile, moins de courant dans le câble.'});
     }},
    {id:'P53c', sec:'3.9-3.10', pdf:67, t:'Éléments paramétrables et méthode de remplacement', quiz:['P53cq1','P53cq2'], ex:{keys:['P53c_var','P53c_meth'], lbl:'Variateur et méthode'},
     body:()=>`${tpGoal('Je sais relever et sauvegarder les paramètres avant de remplacer, puis recopier un paramétrage existant.')}
      ${tpNote('Ton champ d’intervention','Tu recopies un paramétrage existant, tu ne conçois pas une programmation.')}
      <p><b>Relais de protection électronique</b> : relève Ir, la classe, la protection contre la perte de phase, le réarmement (manuel ou automatique), l’entrée thermistance PTC.</p>
      <p><b>API</b> : relève la configuration (références des cartes, emplacements, sélecteurs RUN/STOP), sauvegarde le programme et les données avec l’accord du responsable, débroche le bornier, remplace la carte, vérifie qu’elle est reconnue (LED de diagnostic, RUN).</p>
      <p><b>Régulateur PID</b> : relève le type d’entrée (thermocouple J/K, Pt100, 4-20 mA), l’échelle, la consigne, Xp/Ti/Td, la sortie, les alarmes. L’autoréglage ne s’utilise qu’avec l’accord du responsable.</p>
      <p><b>Variateur</b> (n ≈ 60 × f ÷ p) : données moteur, fréquences min et max, rampes, source de commande et de consigne, affectation des entrées et sorties. Après le remplacement : autoréglage moteur si prévu, essai à basse vitesse, sens, courant, rampes.</p>
      ${exbox('P53cv','Le variateur affiche un code défaut : lequel correspond à la cause ?','')}
      ${exbox('P53cm','Remets dans l’ordre la méthode de remplacement en tableau','')}
      ${tpLien('TPÉ — remplacer un variateur par un modèle d’une autre marque : relevé des paramètres, correspondance dans la nouvelle notice (souvent en anglais), paramétrage, essais.')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P53cv'),'P53c_var',{cats:[['OC','OC'],['OV','OV'],['UV','UV'],['OH','OH'],['GF','GF'],['PH','PH']],items:[['Rampe d’accélération trop courte, moteur bloqué','OC'],['Rampe de décélération trop courte, pas de résistance de freinage','OV'],['Fusible d’alimentation fondu, perte de phase réseau','UV'],['Ventilateur arrêté, filtre colmaté','OH'],['Isolement du câble moteur dégradé','GF'],['Une phase moteur absente dans la boîte à bornes','PH']],ok:'Juste : OC surintensité, OV surtension bus DC, UV sous-tension, OH surchauffe, GF défaut terre, PH perte de phase moteur.'});
       mountOrderW(tpBox(root,'P53cm'),'P53c_meth',{items:['LMRA, consignation de l’armoire et des sources externes, VAT','Documenter : photo, croquis, repérage des fils, relevé des réglages','Sauvegarder les données numériques','Déposer le composant et nettoyer l’emplacement','Monter l’équivalent et reporter les fils un par un','Régler et paramétrer à l’identique','Contrôles, déconsignation, essais, remise en service','Rapport et mise à jour du schéma'],ok:'Juste.'});
     }},
  ],
  prereq:[
    {t:'Décrire une grandeur sinusoïdale et le déphasage des récepteurs.', cap:'P53a'},
    {t:'Calculer P, Q, S et une batterie de compensation.', cap:'P53b'},
    {t:'Sauvegarder et recopier les paramètres d’un élément paramétrable ; suivre la méthode de remplacement.', cap:'P53c'},
  ],
});

/* =================== Chapitre 4 — Pneumatique, hydraulique et mécanique (4.3 à 4.7) =================== */
defTPT(5, 4, {
  Q:{
    P54aq1:{q:'Que contient l’unité FRL au pied d’une machine ?',o:['Filtre, Régulateur, Lubrificateur','Fusible, Relais, Limiteur','Filtre, Réservoir, Lubrificateur'],g:0,e:'On y ajoute une vanne de mise en pression progressive et une vanne d’isolement cadenassable 3/2 avec échappement.',r:'P54a'},
    P54eq1:{q:'Vérin : S = 19,6 cm², pression 6 bar. Quelle force en sortie ?',o:['118 daN','1 178 daN','11,8 daN'],g:0,e:'1 bar = 1 daN/cm², donc F = 6 × 19,6 = 118 daN, soit 1 178 N.',r:'P54e'},
    P54eq2:{q:'Une fiche technique annonce 250 daN. Combien de newtons ?',o:['25 N','2 500 N','250 N'],g:1,e:'1 daN = 10 N : 250 × 10 = 2 500 N.',r:'P54e'},
    P54bq1:{q:'On remplace un distributeur monostable par un bistable. Conséquence ?',o:['Aucune','Le comportement de sécurité change : à la remise sous tension, le vérin peut bouger','Le vérin va plus vite'],g:1,e:'Le bistable garde sa position à la coupure ; le monostable retourne au repos.',r:'P54b'},
    P54bq2:{q:'Pourquoi règle-t-on la vitesse d’un vérin pneumatique sur l’échappement ?',o:['Pour économiser l’air','Le piston est poussé d’un côté et freiné de l’autre : le mouvement est régulier','Parce que c’est plus accessible'],g:1,e:'En réglant l’arrivée, le vérin avance par saccades.',r:'P54b'},
    P54dq1:{q:'Après le remplacement d’un vérin, son capteur de fin de course ne détecte plus rien. Le capteur est bien placé et câblé. Hypothèse ?',o:['Le vérin neuf n’a pas de piston magnétique','La pression est trop basse','Le distributeur est bistable'],g:0,e:'Le capteur ILS ou à effet Hall détecte l’aimant du piston à travers le tube : un vérin sans piston magnétique n’est pas un équivalent.',r:'P54d'},
    P54dq2:{q:'Distributeur 5/3 à centre fermé, aucune bobine alimentée. Que fait le vérin ?',o:['Il rentre','Il reste bloqué dans sa position : tous les orifices sont fermés','Il sort lentement'],g:1,e:'En position centrale, les cinq orifices sont fermés : l’air est emprisonné de part et d’autre du piston.',r:'P54d'},
    P54cq1:{q:'Une huile hydraulique est devenue laiteuse. Elle contient…',o:['de l’air','de l’eau','des particules'],g:1,e:'Mousseuse = air ; foncée et odorante = surchauffe.',r:'P54c'},
    P54cq2:{q:'La pompe est arrêtée. Peut-on desserrer un raccord ?',o:['Oui','Non, pas avant d’avoir déchargé l’accumulateur et vu le manomètre à 0 bar','Oui, si on porte des gants'],g:1,e:'Un jet d’huile à 200 bar traverse la peau. Les vérins verticaux sont calés ou en position basse.',r:'P54c'},
  },
  caps:[
    {id:'P54a', sec:'4.3 · rappel de 4e', pdf:75, t:'La pneumatique : de l’air comprimé à la force du vérin', quiz:['P54aq1'], ex:{keys:['P54a_F'], lbl:'Force et pression'},
     body:()=>`${window.capVideo('videos/p54-verin/capsule.mp4','La force d’un vérin (1 min 03)',1)}${tpRappel()}${tpGoal('Je sais décrire la chaîne de l’air comprimé et calculer la force d’un vérin.')}
      <p>Compresseur → réservoir (purge, soupape) → sécheur → réseau → unité <b>FRL</b> au pied de chaque machine : Filtre (purge du condensat), Régulateur de pression (manomètre), Lubrificateur (de moins en moins utilisé).</p>
      ${formula('F = p × S · 1 bar = 10<sup>5</sup> Pa = 10 N/cm²','S en cm², p en bar → F = p × 10 × S en N')}
      ${tpEx('vérin d’alésage 50 mm sous 6 bar.','S = π × 5² ÷ 4 = 19,6 cm². F = 6 × 10 × 19,6 = 1 178 N (≈ 120 kg) en sortie. En rentrée, on retire la surface de la tige.')}
      <p class="small">Sur le terrain, on donne souvent cette force en <b>décanewtons</b> : 118 daN. Voir la capsule suivante.</p>
      ${(v=>exbox('P54aw',`Vérin d’alésage ${v.D} mm sous ${v.p} bar`,`Puis : quelle pression minimale pour qu’un vérin de ${v.D} mm fournisse ${v.F} N ?`))(vx('P54a_F',{D:[32,40,50,63,80],p:[5,6,7],F:[400,600,900]}))}`,
     mount:root=>{
       const v=vx('P54a_F',{D:[32,40,50,63,80],p:[5,6,7],F:[400,600,900]}), S=Math.PI*(v.D/10)**2/4;
       mountDrillW(tpBox(root,'P54aw'),'P54a_F',{rows:[{q:'Surface du piston S',unit:'cm²',ans:S,hint:'S = π × D² ÷ 4, avec D en cm.'},{q:'Force théorique en sortie',unit:'N',ans:v.p*10*S},{q:`Pression minimale pour ${v.F} N`,unit:'bar',ans:v.F/(10*S),hint:'p = F ÷ S en N/cm², puis ÷ 10 pour des bars.'}],ok:'Juste. En pratique, on garde une marge sur la pression.'});
     }},
    {id:'P54e', sec:'4.3 b · rappel de 4e', pdf:75, t:'La force en décanewton (daN)', quiz:['P54eq1','P54eq2'], ex:{keys:['P54e_conv','P54e_F'], lbl:'Conversions et force en daN'},
     body:()=>`${tpRappel()}${tpGoal('Je sais exprimer et calculer la force d’un vérin en décanewtons, comme sur une fiche technique.')}
      <p>Sur le terrain, les techniciens et les catalogues de vérins donnent souvent la force en <b>décanewtons</b> : 1 daN = 10 N, soit à peu près le poids d’une masse de 1 kg (1 kg ≈ 9,81 N). Comme 1 bar = 10 N/cm² = <b>1 daN/cm²</b>, le calcul se fait sans le facteur 10.</p>
      ${formula('F (daN) = p (bar) × S (cm²) · p (bar) = F (daN) ÷ S (cm²)','S = π × D² ÷ 4, avec D en cm')}
      ${tbl(['Grandeur','Équivalence'],[['1 daN','10 N · ≈ 1 kg (poids)'],['1 kN','100 daN = 1 000 N'],['1 bar','10 N/cm² = 1 daN/cm² = 10<sup>5</sup> Pa']])}
      ${tpEx('vérin d’alésage 50 mm sous 6 bar.','S = 19,6 cm² ; F = 6 × 19,6 = 118 daN (1 178 N, ≈ 120 kg). En rentrée, avec une tige de 20 mm : S = π × (5² − 2²) ÷ 4 = 16,5 cm² ; F = 6 × 16,5 = 99 daN.')}
      ${tpVig('Un facteur 10 sépare le daN du N : écris toujours l’unité. La force calculée est théorique (frottement des joints, chute de pression) : prévois une marge sur la pression.')}
      ${terrain('Une fiche de vérin annonce « 118 daN à 6 bar » ? Divise par la pression : 118 ÷ 6 ≈ 19,6 cm², c’est un alésage de 50 mm. Pratique pour vérifier qu’un vérin de remplacement est équivalent.')}
      ${(v=>exbox('P54ec','Convertis',`${fr(v.a)} daN · ${fr(v.b)} kN · ${fr(v.c)} N`))(vx('P54e_conv',{a:[250,380,640,95],b:[1.5,2.2,3.6],c:[1180,870,2450,600]}))}
      ${(v=>exbox('P54ew',`Vérin d’alésage ${v.D} mm sous ${v.p} bar`,`Puis : quelle pression minimale pour qu’un vérin de ${v.c[0]} mm pousse ${v.c[1]} daN ?`))(vx('P54e_F',{D:[40,50,63,80,100],p:[4,5,6,7],c:[[32,40],[40,60],[50,90],[63,150]]}))}`,
     mount:root=>{
       const a=vx('P54e_conv',{a:[250,380,640,95],b:[1.5,2.2,3.6],c:[1180,870,2450,600]});
       mountDrillW(tpBox(root,'P54ec'),'P54e_conv',{rows:[{q:`${fr(a.a)} daN en N`,unit:'N',ans:a.a*10,tol:0.001,hint:'1 daN = 10 N.'},{q:`${fr(a.b)} kN en daN`,unit:'daN',ans:a.b*100,tol:0.001,hint:'1 kN = 1 000 N = 100 daN.'},{q:`${fr(a.c)} N en daN`,unit:'daN',ans:a.c/10,tol:0.001,hint:'Divise par 10.'}],ok:'Juste.'});
       const v=vx('P54e_F',{D:[40,50,63,80,100],p:[4,5,6,7],c:[[32,40],[40,60],[50,90],[63,150]]}), S=Math.PI*(v.D/10)**2/4, S2=Math.PI*(v.c[0]/10)**2/4;
       mountDrillW(tpBox(root,'P54ew'),'P54e_F',{rows:[{q:'Surface du piston S',unit:'cm²',ans:S,hint:'S = π × D² ÷ 4, avec D en cm.'},{q:'Force en sortie',unit:'daN',ans:v.p*S,hint:'F (daN) = p (bar) × S (cm²), sans facteur 10.'},{q:'La même force',unit:'N',ans:v.p*10*S,hint:'× 10.'},{q:`Pression minimale pour ${v.c[1]} daN (vérin de ${v.c[0]} mm)`,unit:'bar',ans:v.c[1]/S2,hint:'p (bar) = F (daN) ÷ S (cm²).'}],ok:'Juste : en daN, pression × surface donne la force directement.'});
     }},
    {id:'P54b', sec:'4.4 · rappel de 4e', pdf:76, t:'L’électropneumatique', quiz:['P54bq1','P54bq2'], ex:{keys:['P54b_iso','P54b_diag'], lbl:'Orifices et diagnostic'},
     body:()=>`${tpRappel()}${tpGoal('Je sais identifier un distributeur, lire un schéma électropneumatique et diagnostiquer un vérin.')}
      ${tbl(['Désignation','Usage'],[['3/2','vérin simple effet, vanne de coupure'],['5/2','vérin double effet'],['5/3 centre fermé, ouvert ou en pression','arrêt du vérin en position intermédiaire']])}
      <p>Un distributeur se désigne par <b>nombre d’orifices / nombre de positions</b>. Monostable : une bobine et un ressort. Bistable : deux bobines, mémoire de position.</p>
      <p>Le lien entre les schémas se fait par le repère : la bobine <b>1Y1</b> du schéma pneumatique (vérin 1A, distributeur 1V1, capteurs 1S1/1S2) est la même que celle du schéma électrique.</p>
      ${exbox('P54bi','Repérage des orifices (ISO 5599)','')}
      ${exbox('P54bd','Le vérin ne fonctionne pas : la cause est-elle électrique ou pneumatique ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P54bi'),'P54b_iso',{cats:[['a','Alimentation'],['u','Utilisation'],['e','Échappement'],['p','Pilotage']],items:[['1','a'],['2','u'],['4','u'],['3','e'],['5','e'],['12','p'],['14','p']],ok:'Juste.'});
       mountSortW(tpBox(root,'P54bd'),'P54b_diag',{cats:[['el','Électrique'],['pn','Pneumatique']],items:[['Pas de 24 V sur la bobine, LED du connecteur éteinte','el'],['Régleur de débit trop fermé','pn'],['Silencieux colmaté','pn'],['Bobine restée alimentée (sortie API forcée, contact collé)','el'],['Ressort de rappel cassé','pn'],['Bobine coupée','el'],['Fuite au joint de piston, pression basse','pn']],ok:'Juste.'});
     }},
    {id:'P54d', sec:'4.3 c, 4.4 b-c · rappel de 4e', pdf:76, t:'Actionneurs, composants pneumatiques et consignation de l’air', quiz:['P54dq1','P54dq2'], ex:{keys:['P54d_comp','P54d_F','P54d_cons'], lbl:'Composants, force, consignation'},
     body:()=>`${tpRappel()}${tpGoal('Je sais reconnaître les actionneurs et les composants d’un circuit pneumatique, calculer la force en rentrée et consigner l’air comprimé.')}
      ${tbl(['Actionneur','Fonctionnement'],[['Vérin simple effet','sortie par l’air, retour par ressort'],['Vérin double effet','sortie et rentrée par l’air ; amortissement réglable en fin de course'],['Vérin sans tige, vérin guidé, vérin compact','variantes selon l’encombrement et le guidage'],['Moteur pneumatique, pince, ventouse + générateur de vide','rotation, préhension']])}
      <p><b>Pilotage d’un distributeur</b> : électrique direct ou électropneumatique (servopiloté), manuel, pneumatique. Un <b>5/3</b> arrête le vérin en position intermédiaire : centre <b>fermé</b> (tous les orifices fermés, le vérin reste bloqué), centre <b>ouvert</b> ou centre <b>en pression</b>.</p>
      ${tbl(['Composant','Rôle','Réglage'],[['Limiteur de débit unidirectionnel (régleur)','règle la vitesse du vérin, de préférence sur l’échappement','vis de réglage, contre-écrou'],['Pressostat','donne un signal électrique à un seuil de pression','seuil et différentiel'],['Régulateur de pression / proportionnel','maintient une pression de sortie ; le proportionnel la règle par un signal 0-10 V ou 4-20 mA','molette ou consigne électrique'],['Capteur de position de vérin (ILS ou effet Hall)','détecte l’aimant du piston à travers le tube','position par coulissement dans la rainure'],['Silencieux','réduit le bruit d’échappement','à remplacer s’il est colmaté (vérin lent)']])}
      ${tpVig('Au pied de la machine, la vanne d’isolement 3/2 cadenassable avec échappement sert à la consignation : elle coupe l’arrivée <b>et</b> vide l’air du circuit. La vanne de mise en pression progressive évite un mouvement brusque des vérins à la remise en air.')}
      ${formula('F<sub>rentrée</sub> = p × 10 × S<sub>annulaire</sub> · S<sub>annulaire</sub> = π × (D² − d²) ÷ 4','D : alésage, d : diamètre de la tige, en cm · en rentrée, l’air ne pousse pas sur la surface de la tige')}
      ${terrain('Un vérin qui « ne revient pas » alors que la bobine est coupée : regarde d’abord si le distributeur est bistable. Il garde sa dernière position tant que l’autre bobine n’est pas commandée.')}
      ${exbox('P54dk','Quel composant ?','Classe chaque description.')}
      ${(v=>exbox('P54dw',`Vérin double effet : alésage ${v.c[0]} mm, tige de ${v.c[1]} mm, sous ${v.p} bar`,'Calcule la force en sortie, puis en rentrée.'))(vx('P54d_F',{c:[[50,20],[63,20],[80,25],[40,16]],p:[5,6,7]}))}
      ${exbox('P54do','Remets dans l’ordre la consignation pneumatique avant de remplacer un distributeur','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P54dk'),'P54d_comp',{cats:[['reg','Régleur de débit'],['pss','Pressostat'],['prop','Régulateur proportionnel'],['cap','Capteur ILS / Hall'],['sil','Silencieux']],items:[['Règle la vitesse du vérin','reg'],['Se règle de préférence sur l’échappement','reg'],['Donne un signal électrique à un seuil de pression','pss'],['Se règle par un seuil et un différentiel','pss'],['Règle la pression par un signal 4-20 mA','prop'],['Détecte l’aimant du piston à travers le tube','cap'],['Colmaté, il rend le vérin lent','sil']],ok:'Juste.'});
       const v=vx('P54d_F',{c:[[50,20],[63,20],[80,25],[40,16]],p:[5,6,7]}), D=v.c[0]/10, d=v.c[1]/10, S=Math.PI*D*D/4, Sa=Math.PI*(D*D-d*d)/4;
       mountDrillW(tpBox(root,'P54dw'),'P54d_F',{rows:[{q:'Surface du piston S',unit:'cm²',ans:S,hint:'S = π × D² ÷ 4, avec D en cm.'},{q:'Force en sortie',unit:'N',ans:v.p*10*S},{q:'Surface annulaire (côté tige)',unit:'cm²',ans:Sa,hint:'π × (D² − d²) ÷ 4, D et d en cm.'},{q:'Force en rentrée',unit:'N',ans:v.p*10*Sa}],ok:'Juste : la force en rentrée est toujours plus faible, la tige prend une partie de la surface.'});
       mountOrderW(tpBox(root,'P54do'),'P54d_cons',{items:['LMRA','Consigner l’électrique (bobines du distributeur)','Fermer la vanne d’isolement 3/2 et la cadenasser','Vider l’air par l’échappement de la vanne','Vérifier le manomètre à 0 bar et caler les charges','Repérer fils, raccords et tuyaux avant de démonter'],ok:'Juste : on ne desserre aucun raccord tant que le manomètre n’est pas à 0.'});
     }},
    {id:'P54c', sec:'4.5-4.7', pdf:79, t:'Hydraulique, éléments mécaniques, purge et appoint', quiz:['P54cq1','P54cq2'], ex:{keys:['P54c_roul','P54c_proc'], lbl:'Roulement et procédure'},
     body:()=>`${tpGoal('Je sais appliquer les règles de sécurité de l’hydraulique, décoder un roulement et suivre la procédure de remplacement.')}
      <p>Centrale : réservoir → pompe → <b>limiteur de pression</b> → distributeurs → actionneurs → retour. Pressions de 50 à 300 bar. L’appoint se fait toujours avec la même huile (ex. HLP 46 : 46 mm²/s à 40 °C), propre, par le filtre de remplissage.</p>
      ${tpVig('La majorité des pannes hydrauliques vient de la pollution du fluide. Nettoie les raccords avant de les ouvrir, bouche tout de suite les orifices, ne laisse jamais le réservoir ouvert.')}
      <p><b>Flexible</b> : on le remplace s’il présente une gaine fissurée ou usée jusqu’à la tresse, une bulle, un raccord corrodé ou suintant, une pliure, un écrasement, ou si sa date de fabrication dépasse la durée prescrite (souvent 6 ans). Le nouveau a la même pression de service, le même diamètre, les mêmes embouts et la même longueur.</p>
      <p><b>Roulement</b> : dans 6205-2RS, 6 = rigide à billes, 2 = série, 05 × 5 = <b>alésage 25 mm</b>, 2RS = deux joints. L’effort de montage passe par la bague qu’on emmanche, jamais à travers les billes ; montage à la presse ou au chauffe-roulement (80 à 100 °C, jamais à la flamme).</p>
      <p><b>Courroie trapézoïdale</b> : on remplace le jeu complet, on ne force jamais sur la poulie, on tend à la flèche prescrite et on recontrôle après rodage.</p>
      ${terrain('Un moteur bien câblé qui « chauffe » est souvent un problème mécanique : courroie trop tendue ou accouplement désaligné. Tu contrôles le courant à la pince ; la cause est parfois dans la mécanique.')}
      ${(v=>exbox('P54cr',`Roulement ${v.r}`,'Quel est son alésage ?'))(vx('P54c_roul',{r:['6204','6206','6208','6305','6310']}))}
      ${exbox('P54cp','Remets dans l’ordre le remplacement d’un composant électrohydraulique','')}
      ${tpLien('TPÉM — remplacer un distributeur 5/2 sur le banc électropneumatique ; sur le banc hydraulique, remplacer un pressostat, faire l’appoint, purger, régler.')}`,
     mount:root=>{
       const v=vx('P54c_roul',{r:['6204','6206','6208','6305','6310']});
       mountDrillW(tpBox(root,'P54cr'),'P54c_roul',{rows:[{q:`Alésage du ${v.r}`,unit:'mm',ans:+v.r.slice(2)*5,tol:0.001,hint:'Les deux derniers chiffres × 5.'}],ok:'Juste.'});
       mountOrderW(tpBox(root,'P54cp'),'P54c_proc',{items:['LMRA ; consigner l’électrique et le fluide (manomètre à 0, accumulateur déchargé, charges calées)','Vérifier la température du composant','Repérer fils, raccords, orientation et réglage','Démonter en récupérant le fluide, boucher les orifices','Monter l’équivalent avec des joints neufs, serrer au couple','Faire l’appoint avec une huile identique','Déconsigner progressivement et purger à basse pression','Régler à la valeur relevée, contrôler fuites et pression','Essais, remise en service, rapport'],ok:'Juste.'});
     }},
  ],
  prereq:[
    {t:'Décrire la chaîne de l’air comprimé et calculer la force d’un vérin.', cap:'P54a'},
    {t:'Calculer la force d’un vérin en décanewtons et convertir daN, N et kN.', cap:'P54e'},
    {t:'Identifier un distributeur et diagnostiquer un vérin électropneumatique.', cap:'P54b'},
    {t:'Reconnaître actionneurs et composants pneumatiques, calculer la force en rentrée, consigner l’air.', cap:'P54d'},
    {t:'Remplacer un composant hydraulique, purger, faire l’appoint ; décoder un roulement.', cap:'P54c'},
  ],
});

/* =================== Chapitre 5 — Préparer une modification (5.2 à 5.6) =================== */
defTPT(5, 5, {
  Q:{
    P55aq1:{q:'Sur un croquis d’implantation à main levée, comment dessines-tu les ajouts ?',o:['En trait fin, comme l’existant','En trait fort ou en couleur','En pointillé'],g:1,e:'Existant en trait fin, ajouts en trait fort ou en couleur ; mention « sans échelle » ; repères identiques au schéma.',r:'P55a'},
    P55bq1:{q:'Un câble surchargé chauffe. Que devient sa résistance ?',o:['Elle diminue','Elle augmente, et il chauffe encore plus','Elle ne change pas'],g:1,e:'Loi de Matthiessen : R = R₀ × (1 + α × Δθ), α ≈ 0,004 /°C pour le cuivre.',r:'P55b'},
    P55cq1:{q:'En TT, qui assure la protection des personnes ?',o:['Le disjoncteur','Le différentiel (Ra × IΔn ≤ 50 V)','Le fusible'],g:1,e:'En TT, le courant de défaut est limité par les résistances de terre : seul le différentiel peut couper.',r:'P55c'},
    P55cq2:{q:'Les conducteurs de protection : quelle section minimale jusqu’à 16 mm² ?',o:['La moitié de la phase','Égale à la phase','Toujours 2,5 mm²'],g:1,e:'Au-delà de 16 mm², selon les tables du RGIE.',r:'P55c'},
  },
  caps:[
    {id:'P55a', sec:'5.2', pdf:87, t:'Lire la fiche de travail et faire le plan d’implantation', quiz:['P55aq1'], ex:{keys:['P55a_fiche'], lbl:'Lire la fiche de travail'},
     body:()=>`${tpGoal('Je sais transformer une fiche de travail en liste de travaux et faire un croquis d’implantation coté.')}
      <p>Souligne chaque <b>verbe d’action</b> (ajouter, remplacer, raccorder, paramétrer) et chaque <b>donnée</b> (puissance, tension, distance, emplacement). Tu en tires la liste des travaux, des équipements, du matériel (câbles, protections, presse-étoupes, fixations) et des questions à poser.</p>
      <p>Intègre dès le départ : l’encombrement et l’accès pour la maintenance ; les influences externes (température, humidité, poussières, vibrations, ATEX, UV → IP, IK, type de câble) ; les distances et la séparation puissance / signaux ; les prescriptions des fabricants.</p>
      ${tpRet('Le croquis : vue de dessus en priorité · « sans échelle » · existant en trait fin, ajouts en trait fort · cotes utiles seulement · repères du schéma (=A1, B12, M3…) · légende, orientation, cartouche.')}
      ${exbox('P55af','« Ajouter une pompe triphasée 400 V de 5,5 kW à 45 m de l’armoire, raccorder son capteur de pression et paramétrer les seuils. »','Verbe d’action ou donnée ?')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P55af'),'P55a_fiche',{cats:[['v','Verbe d’action'],['d','Donnée']],items:[['ajouter','v'],['400 V','d'],['5,5 kW','d'],['45 m de l’armoire','d'],['raccorder','v'],['paramétrer','v'],['triphasée','d']],ok:'Juste : trois travaux et quatre données à reporter dans ta liste.'});
     }},
    {id:'P55b', sec:'5.3', pdf:88, t:'Dimensionner : courant, section, chute de tension', quiz:['P55bq1'], ex:{keys:['P55b_dim','P55b_meth'], lbl:'Dimensionnement'},
     body:()=>`${window.capVideo('videos/p55-chute/capsule.mp4','Le courant et la chute de tension (1 min 14)',1)}${tpGoal('Je sais calculer un courant d’emploi, vérifier une chute de tension et suivre la méthode de choix.')}
      ${formula('I = P ÷ (√3 × U × cos φ × η) · ΔU<sub>tri</sub> = √3 × ρ × L × I ÷ S','ρ ≈ 0,0225 Ω.mm²/m · limites : 3 % en éclairage, 5 % pour les autres usages · en monophasé : 2 au lieu de √3')}
      ${tpEx('moteur 7,5 kW, In = 15 A sous 400 V, à 60 m, câble 2,5 mm².','ΔU = 1,732 × 0,0225 × 60 × 15 ÷ 2,5 = 14 V, soit 3,5 % : acceptable. Avec 1,5 mm² : 23,4 V = 5,8 % → refusé.')}
      ${(v=>exbox('P55bd',`Moteur triphasé 400 V de ${fr(v.P,1)} kW, cos φ ${fr(v.c,2)}, rendement ${fr(v.e,2)}, à ${v.L} m de l’armoire en ${fr(v.S,1)} mm²`,'Calcule le courant, la chute de tension et son pourcentage.'))(vx('P55b_dim',{P:[4,5.5,7.5,11],c:[0.82,0.84,0.86],e:[0.86,0.88,0.9],L:[40,60,80],S:[2.5,4]}))}
      ${exbox('P55bm','Remets dans l’ordre la méthode de choix','')}`,
     mount:root=>{
       const v=vx('P55b_dim',{P:[4,5.5,7.5,11],c:[0.82,0.84,0.86],e:[0.86,0.88,0.9],L:[40,60,80],S:[2.5,4]}), I=v.P*1000/(R3*400*v.c*v.e), dU=R3*0.0225*v.L*I/v.S;
       mountDrillW(tpBox(root,'P55bd'),'P55b_dim',{rows:[{q:'Courant d’emploi I',unit:'A',ans:I},{q:'Chute de tension ΔU',unit:'V',ans:dU},{q:'Chute de tension en %',unit:'%',ans:dU/400*100}],ok:`Juste. ${dU/4<=5?'Moins de 5 % : acceptable pour un moteur.':'Plus de 5 % : il faut une section plus grande.'}`});
       mountOrderW(tpBox(root,'P55bm'),'P55b_meth',{items:['Calculer ou lire le courant d’emploi Ib','Choisir la protection In ≥ Ib','Choisir la section dont Iz ≥ In (tables RGIE)','Vérifier la chute de tension','Vérifier le pouvoir de coupure (et la longueur protégée en TN)','Choisir le type de câble selon l’environnement'],ok:'Juste.'});
     }},
    {id:'P55c', sec:'5.4-5.6', pdf:89, t:'Schémas, câblage et schémas de liaison à la terre', quiz:['P55cq1','P55cq2'], ex:{keys:['P55c_slt','P55c_id'], lbl:'SLT et boucle de défaut'},
     body:()=>`${tpGoal('Je sais prolonger un schéma existant, poser et repérer des câbles, et reconnaître un schéma de liaison à la terre.')}
      <p><b>Schémas de la modification</b> : on part du schéma existant et on le prolonge (même folio, mêmes repères, numéros de fils suivants) ; modifications en couleur ou dans un nuage de révision, avec indice et date.</p>
      <p><b>Câblage</b> : séparer puissance, commande et signaux ; goulotte remplie à 70 % environ au plus ; respecter les rayons de courbure ; repérer chaque câble aux deux extrémités.</p>
      <p><b>SLT</b> : 1re lettre = neutre de la source (T relié à la terre, I isolé) ; 2e lettre = masses (T prise de terre locale, N reliées au neutre).</p>
      ${tbl(['Schéma','Principe','Protection des personnes'],[['TT','neutre à la terre chez le distributeur, masses à la prise de terre de l’installation','différentiel obligatoire ; Ra × IΔn ≤ 50 V'],['TN-S','masses reliées au neutre par un PE séparé','disjoncteurs ou fusibles (le défaut devient un court-circuit) ; différentiel en complément'],['TN-C','neutre et PE confondus (PEN)','disjoncteurs ; pas de différentiel possible'],['TN-C-S','TN-C en amont, TN-S en aval','comme le TN-S en aval de la séparation'],['IT','neutre isolé ou impédant','1er défaut : pas de coupure, signalé par le CPI ; 2e défaut : coupure']])}
      ${formula('I<sub>d</sub> = U<sub>0</sub> ÷ Z<sub>s</sub>','En TN, le courant de défaut doit atteindre le seuil magnétique en moins de 0,4 s (circuits terminaux 230 V).')}
      ${exbox('P55cs','Quel schéma de liaison à la terre ?','')}
      ${(v=>exbox('P55ci',`Circuit TN 230 V, impédance de boucle Zs = ${fr(v.Z,1)} Ω, protégé par un C${v.In}`,'La coupure est instantanée si Id dépasse le seuil haut de la courbe C (10 × In).'))(vx('P55c_id',{Z:[0.8,1.2,1.5,2],In:[10,16,20]}))}`,
     mount:root=>{
       mountSortW(tpBox(root,'P55cs'),'P55c_slt',{cats:[['TT','TT'],['TNS','TN-S'],['TNC','TN-C'],['IT','IT']],items:[['Installations domestiques en Belgique (raccordées en basse tension)','TT'],['Industrie avec cabine HT/BT propre, PE séparé','TNS'],['PEN, grosses sections uniquement (≥ 10 mm² Cu)','TNC'],['Hôpitaux, process continus : pas de coupure au premier défaut','IT'],['Seul le différentiel peut couper','TT'],['Un contrôleur permanent d’isolement signale le défaut','IT']],ok:'Juste.'});
       const v=vx('P55c_id',{Z:[0.8,1.2,1.5,2],In:[10,16,20]}), Id=230/v.Z;
       mountDrillW(tpBox(root,'P55ci'),'P55c_id',{rows:[{q:'Courant de défaut Id',unit:'A',ans:Id},{q:`Seuil de déclenchement instantané garanti du C${v.In}`,unit:'A',ans:10*v.In}],ok:`Juste. ${Id>10*v.In?'Id dépasse le seuil : la coupure est instantanée.':'Id reste sous le seuil : la protection des personnes n’est pas assurée, il faut agir (section, longueur, courbe, différentiel).'}`});
     }},
  ],
  prereq:[
    {t:'Transformer une fiche de travail en liste de travaux ; croquis d’implantation coté.', cap:'P55a'},
    {t:'Calculer un courant d’emploi et une chute de tension ; suivre la méthode de choix.', cap:'P55b'},
    {t:'Reconnaître un SLT et vérifier une boucle de défaut en TN.', cap:'P55c'},
  ],
});

/* =================== Chapitre 6 — La maintenance préventive (6.2 à 6.7) =================== */
defTPT(5, 6, {
  Q:{
    P56aq1:{q:'Que contient une ligne d’un listing de contrôle ?',o:['Le point de contrôle et l’observation seulement','Point de contrôle, référence et tolérance, relevé, conforme / non conforme, observation','Le prix de la pièce'],g:1,e:'Le listing est la feuille de route de l’intervention.',r:'P56a'},
    P56bq1:{q:'Pourquoi ne dépoussière-t-on pas une armoire à la soufflette ?',o:['C’est trop lent','L’air déplace la poussière dans les appareils et peut contenir de l’eau et de l’huile','Ça use les filtres'],g:1,e:'On aspire hors tension, avec un pinceau non métallique.',r:'P56b'},
    P56bq2:{q:'À la caméra thermique, les trois phases d’un appareil sont très différentes. Pourquoi compare-t-on les phases entre elles ?',o:['Parce que la caméra est imprécise','Les points homologues doivent être à des températures voisines : un écart signale un mauvais contact','Pour gagner du temps'],g:1,e:'Écart de quelques degrés : observation ; au-delà d’une dizaine de degrés : intervention planifiée ; écart majeur : urgente (seuils de l’entreprise).',r:'P56b'},
    P56cq1:{q:'Continuité d’une liaison équipotentielle : quelle valeur attends-tu ?',o:['Faible, typiquement inférieure à 1 Ω','Au moins 1 MΩ','Environ 30 Ω'],g:0,e:'Et cohérente d’une année sur l’autre. On mesure de préférence avec un courant d’au moins 200 mA.',r:'P56c'},
    P56cq2:{q:'Chute de tension sur un contact de puissance sain, en charge ?',o:['Quelques dizaines de mV au plus','Quelques volts','Environ 10 % de la tension'],g:0,e:'Une chute plus élevée signale un contact usé ou un mauvais serrage.',r:'P56c'},
  },
  caps:[
    {id:'P56a', sec:'6.2-6.3', pdf:101, t:'Les formes de maintenance et le plan de maintenance', quiz:['P56aq1'], ex:{keys:['P56a_forme'], lbl:'Formes de maintenance'},
     body:()=>`${window.capVideo('videos/p56-maintenance/capsule.mp4','Les formes de maintenance (1 min 00)',1)}${tpGoal('Je sais distinguer les formes de maintenance et lire un plan de maintenance et un listing de contrôle.')}
      ${tbl(['Forme','Déclenchement','Exemple électrique'],[['Corrective palliative (dépannage)','après la panne, solution provisoire','pontage autorisé d’un capteur défectueux en attendant la pièce, avec l’accord du responsable'],['Corrective curative (réparation)','après la panne, solution définitive','remplacement du capteur'],['Préventive systématique','calendrier ou compteur (heures, cycles)','resserrage annuel des bornes, test mensuel de l’éclairage de secours'],['Préventive conditionnelle','selon l’état mesuré (seuil)','thermographie : intervention si l’échauffement dépasse le seuil'],['Prévisionnelle','selon l’évolution d’une mesure (tendance)','suivi de l’isolement d’un moteur dans le temps']])}
      <p>Le <b>plan de maintenance</b> donne pour chaque équipement les opérations, la périodicité, la durée, les compétences, les pièces et consommables, les consignes de sécurité. Prépare aussi ton matériel : clés dynamométriques, aspirateur, pinceaux non métalliques, caméra thermique, pince, mégohmmètre, testeur ; et les consommables (embouts, cosses, étiquettes, fusibles…). En agroalimentaire : lubrifiants H1 et outils comptés.</p>
      ${exbox('P56af','Quelle forme de maintenance ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P56af'),'P56a_forme',{cats:[['pal','Palliative'],['cur','Curative'],['sys','Systématique'],['con','Conditionnelle'],['pre','Prévisionnelle']],items:[['Test mensuel des blocs de secours','sys'],['Remplacer un fusible fondu','cur'],['Remplacer un roulement après une mesure vibratoire élevée','con'],['Ponter un capteur avec l’accord du responsable, en attendant la pièce','pal'],['Suivre la courbe d’isolement d’un moteur d’année en année','pre'],['Resserrage annuel des bornes','sys']],ok:'Juste.'});
     }},
    {id:'P56b', sec:'6.4', pdf:103, t:'Les contrôles du tableau', quiz:['P56bq1','P56bq2'], ex:{keys:['P56b_ok'], lbl:'Bonnes pratiques'},
     body:()=>`${tpGoal('Je sais contrôler et resserrer les bornes hors tension, dépoussiérer, détecter un échauffement et contrôler les gaines.')}
      <p>Signes d’un mauvais contact : oxydation (cuivre verdâtre ou noirci), décoloration de l’isolant, odeur de chaud, plastique déformé, échauffement à la caméra thermique, chute de tension entre l’entrée et la sortie d’un appareil.</p>
      ${tbl(['Organe','Couple indicatif'],[['Bornes à vis de petits appareillages (relais, borniers 2,5 mm²)','0,5 – 0,8 N.m'],['Bornes de disjoncteurs modulaires','2 – 3,5 N.m'],['Bornes de contacteurs de puissance moyenne','2,5 – 4 N.m'],['Cosses M8 sur barre','10 – 15 N.m'],['Cosses M10 sur barre','20 – 30 N.m']])}
      <p class="small muted">Ordres de grandeur : la notice du fabricant fait foi.</p>
      ${tpVig('Le resserrage se fait hors tension, après consignation, au couple prescrit. Un serrage excessif écrase le conducteur ou casse la borne. Une borne qui a chauffé se remplace, elle ne se resserre pas.')}
      <p>La <b>thermographie</b> se fait au contraire sous tension et en charge, portes ouvertes, par une personne habilitée, avec les EPI anti-arc.</p>
      ${exbox('P56bo','Bonne pratique ou erreur ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P56bo'),'P56b_ok',{cats:[['ok','Bonne pratique'],['ko','Erreur']],items:[['Resserrer les bornes hors tension, au couple, à la clé dynamométrique','ok'],['Resserrer une borne qui a bleui','ko','Une borne qui a chauffé se remplace.'],['Dépoussiérer à la soufflette','ko'],['Aspirer hors tension avec un pinceau non métallique','ok'],['Thermographie sous tension, en charge, avec les EPI anti-arc','ok'],['Tracer un trait de contrôle au feutre sur la vis et la borne','ok','On voit d’un coup d’œil si le serrage a bougé.'],['Serrer « le plus fort possible » pour être sûr','ko']],ok:'Juste.'});
     }},
    {id:'P56c', sec:'6.5-6.7', pdf:104, t:'Relever les paramètres et faire les tests', quiz:['P56cq1','P56cq2'], ex:{keys:['P56c_conv','P56c_secours'], lbl:'Unités et tests'},
     body:()=>`${tpGoal('Je sais relever une valeur avec son unité, la convertir et la comparer à la référence ; je sais tester l’équipotentialité, le relayage et l’éclairage de secours.')}
      ${tpEx('conversions courantes.','87 psi ÷ 14,5 = 6,0 bar · 120 L/min = 7,2 m³/h · 140 °F : (140 − 32) ÷ 1,8 = 60 °C.')}
      <p>Les <b>compteurs</b> (énergie, eau, air, heures, cycles) déclenchent la maintenance systématique : une consommation d’air qui augmente signale une fuite.</p>
      ${tpRet('Adapter un paramètre n’est permis que dans la plage prévue par le dossier et dans ton champ d’intervention. Toute adaptation est notée dans la GMAO, avec l’ancienne et la nouvelle valeur.')}
      <p><b>Relayage</b> : chaque commande produit l’effet attendu ; tension A1-A2 des bobines ; bruit de bobine (vibration en AC = mauvaise tension ou surface polaire sale) ; test des relais de sécurité, arrêts d’urgence et différentiels.</p>
      ${(v=>exbox('P56cv',`Relevés : manomètre ${v.p} psi · sonde ${v.F} °F · débitmètre ${v.q} L/min`,'Convertis en unités du listing.'))(vx('P56c_conv',{p:[58,87,116],F:[104,140,176],q:[60,120,250]}))}
      ${exbox('P56cs','Éclairage de secours : à quelle fréquence ?','')}`,
     mount:root=>{
       const v=vx('P56c_conv',{p:[58,87,116],F:[104,140,176],q:[60,120,250]});
       mountDrillW(tpBox(root,'P56cv'),'P56c_conv',{rows:[{q:`${v.p} psi`,unit:'bar',ans:v.p/14.5},{q:`${v.F} °F`,unit:'°C',ans:(v.F-32)/1.8},{q:`${v.q} L/min`,unit:'m³/h',ans:v.q*60/1000}],ok:'Juste.'});
       mountSortW(tpBox(root,'P56cs'),'P56c_secours',{cats:[['m','Mensuel'],['t','Mensuel ou trimestriel'],['a','Annuel']],items:[['Contrôle visuel : voyant vert, blocs propres, pictogrammes lisibles','m'],['Simulation de coupure : tous les blocs s’allument','t'],['Coupure pendant la durée nominale (souvent 1 h)','a']],ok:'Juste. Les résultats vont dans le registre de sécurité.'});
     }},
  ],
  prereq:[
    {t:'Distinguer les formes de maintenance ; lire un listing de contrôle.', cap:'P56a'},
    {t:'Contrôler les bornes, dépoussiérer, détecter un échauffement.', cap:'P56b'},
    {t:'Relever et convertir des paramètres ; tester liaisons, relayage et éclairage de secours.', cap:'P56c'},
  ],
});

})();
