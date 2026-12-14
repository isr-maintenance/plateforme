/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 6e EQEM : chapitres 1 à 5
   Source : cours de P. Dachelet, parties 6 (UAA5, chap. 6.8 et 6.9), 7 (UAA6, 7.2 à 7.11bis)
   et 5 (UAA4, 5.7 à 5.9). Plan, formulaire et outils : js/tpt.js.
   ========================================================= */
(function(){

/* =================== Chapitre 1 — Sources de secours et rapport de maintenance (6.8, 6.9) =================== */
defTPT(6, 1, {
  Q:{
    P61aq1:{q:'Pourquoi essayer un groupe électrogène en charge et pas seulement à vide ?',o:['Pour consommer le carburant','À vide, on ne vérifie ni la tenue de la charge ni la régulation, et un diesel qui tourne souvent à vide s’encrasse','Parce que la loi l’impose'],g:1,e:'Idéalement au moins 30 à 50 % de la puissance.',r:'P61a'},
    P61aq2:{q:'Tension de floating d’un bloc plomb de 12 V ?',o:['Environ 12,0 V','Environ 13,5 à 13,8 V','Environ 15 V'],g:1,e:'Contrôle aussi : gonflement, fuite, sulfatation aux bornes, serrage, date de fabrication.',r:'P61a'},
    P61bq1:{q:'Une borne qui a chauffé dans un circuit de puissance…',o:['peut attendre le prochain arrêt annuel','demande une intervention rapide','se resserre sous tension'],g:1,e:'Un câble à la gaine abîmée peut être protégé provisoirement et remplacé au prochain arrêt planifié ; une borne qui a chauffé, non.',r:'P61b'},
  },
  caps:[
    {id:'P61a', sec:'6.8', pdf:104, t:'Batteries, UPS et groupe électrogène', quiz:['P61aq1','P61aq2'], ex:{keys:['P61a_bat'], lbl:'Autonomie et énergie'},
     body:()=>`${window.capVideo('videos/p61-secours/capsule.mp4','Batteries, UPS et groupe électrogène (1 min 05)',1)}${tpGoal('Je sais contrôler une batterie, un UPS et un groupe électrogène, et calculer une autonomie.')}
      ${formula('Autonomie ≈ capacité (Ah) ÷ courant (A) · Énergie (Wh) = U × capacité','En série, les tensions s’additionnent ; en parallèle, les capacités s’additionnent.')}
      ${tpEx('batterie 24 V – 7 Ah pour un automate de 1,5 A.','Autonomie théorique ≈ 4,7 h ; moins en pratique (vieillissement, température, tension de fin de décharge).')}
      ${tpVig('Une batterie se manipule avec gants et lunettes, sans court-circuiter les bornes, dans un local ventilé (hydrogène en charge pour les batteries plomb ouvertes).')}
      <p><b>UPS</b> (onduleur, no-break) : réseau → redresseur → batterie → onduleur → charge. Contrôles : alarmes, autotest des batteries, température, ventilation, test de transfert avec l’accord du responsable, by-pass de maintenance.</p>
      <p><b>Groupe électrogène</b> : démarrage manuel et automatique, 400 V / 50 Hz, essai en charge, commutation de l’inverseur, retour au réseau, niveaux, batterie de démarrage, fuites, compteur d’heures. Le moteur thermique relève du mécanicien ou du fournisseur.</p>
      ${(v=>exbox('P61aw',`Batterie 12 V – ${v.C} Ah qui alimente ${fr(v.I,1)} A`,'Puis : deux de ces batteries montées en série.'))(vx('P61a_bat',{C:[7,12,18,40],I:[1.5,2.5,4]}))}`,
     mount:root=>{
       const v=vx('P61a_bat',{C:[7,12,18,40],I:[1.5,2.5,4]});
       mountDrillW(tpBox(root,'P61aw'),'P61a_bat',{rows:[{q:'Autonomie théorique',unit:'h',ans:v.C/v.I},{q:'Deux en série : tension',unit:'V',ans:24,tol:0.001},{q:'Deux en série : capacité',unit:'Ah',ans:v.C,tol:0.001,hint:'En série, la capacité reste celle d’une batterie.'},{q:'Deux en série : énergie stockée',unit:'Wh',ans:24*v.C}],ok:'Juste.'});
     }},
    {id:'P61b', sec:'6.9', pdf:105, t:'Détecter, traiter et rapporter les anomalies', quiz:['P61bq1'], ex:{keys:['P61b_sens','P61b_lim'], lbl:'Détecter et décider'},
     body:()=>`${tpGoal('Je sais détecter une anomalie avec mes sens, rester dans mon champ d’intervention et rédiger le rapport en GMAO.')}
      ${tbl(['Sens','Ce qui alerte'],[['Vue','câble endommagé, boîtier fissuré, voyant de défaut, trace de brûlure, fuite, flexible craquelé'],['Ouïe','bourdonnement de contacteur, grésillement (arc), bruit de roulement, sifflement d’air'],['Toucher (avec prudence, hors parties actives)','échauffement anormal d’un carter, vibrations'],['Odorat','odeur de chaud, d’isolant brûlé, d’ozone, de gasoil']])}
      <p>Tu présentes au responsable les interventions possibles, <b>provisoire ou définitive</b>, en argumentant : durée, matériel disponible, planning de production, risque si l’on attend.</p>
      <p><b>En GMAO</b> : équipement (site → ligne → machine → sous-ensemble), ordre de travail, type, mesures avec unités (elles alimentent les courbes de tendance), description factuelle, pièces, temps, statut, et une demande de travail avec priorité pour chaque anomalie non traitée.</p>
      ${exbox('P61bs','Quel sens t’alerte ?','')}
      ${exbox('P61bl','Qui remédie ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P61bs'),'P61b_sens',{cats:[['v','Vue'],['o','Ouïe'],['t','Toucher'],['n','Odorat']],items:[['Grésillement dans l’armoire','o'],['Odeur d’ozone','n'],['Voyant de défaut allumé','v'],['Carter anormalement chaud','t'],['Sifflement d’air','o'],['Flexible craquelé','v']],ok:'Juste.'});
       mountSortW(tpBox(root,'P61bl'),'P61b_lim',{cats:[['seul','Moi, en préventif'],['aval','Moi, avec l’aval du responsable'],['autre','Personne compétente']],items:[['Resserrer une borne desserrée','seul'],['Remplacer un voyant ou un presse-étoupe','seul'],['Dépoussiérer un filtre de ventilation','seul'],['Remplacer un câble de capteur pendant la production','aval'],['Réparer une fuite importante sur un vérin hydraulique','autre']],ok:'Juste. Toute anomalie dangereuse se signale immédiatement.'});
     }},
  ],
  prereq:[
    {t:'Contrôler une batterie, un UPS, un groupe ; calculer une autonomie.', cap:'P61a'},
    {t:'Détecter une anomalie, proposer une intervention, rapporter en GMAO.', cap:'P61b'},
  ],
});

/* =================== Chapitre 2 — La méthode de diagnostic (7.2, 7.3) =================== */
defTPT(6, 2, {
  Q:{
    P62aq1:{q:'Que fais-tu en arrivant sur une machine en panne ?',o:['Je démonte le composant suspect','Je recueille les informations sans rien toucher','Je réarme tout'],g:1,e:'Opérateur, IHM, historique, documentation, puis tu constates toi-même le symptôme si c’est sans danger.',r:'P62a'},
    P62bq1:{q:'Dans le QQOCCP, quand poses-tu la question « Pourquoi ? » ?',o:['En premier','En dernier','Jamais'],g:1,e:'D’abord les faits (qui, quoi, où, quand, comment, combien), ensuite seulement le pourquoi (intervention ou modification récente ?).',r:'P62b'},
    P62bq2:{q:'Moteur arrêté ← thermique déclenché ← marche sur deux phases ← fusible fondu ← porte-fusible oxydé. Que traite le remplacement du fusible seul ?',o:['La cause racine','Le symptôme','Rien'],g:1,e:'Remplacer le porte-fusible traite la cause : c’est l’arbre des causes.',r:'P62b'},
    P62cq1:{q:'Le moteur M3 ne démarre pas. Par quoi commences-tu ?',o:['La bobine de KM3, après consignation','La LED de la sortie API, au milieu de la chaîne, sans rien ouvrir','La carte de sortie'],g:1,e:'Allumée : le défaut est entre la sortie et la bobine. Éteinte : l’automate ne commande pas, on regarde ses entrées.',r:'P62c'},
  },
  caps:[
    {id:'P62a', sec:'7.2 a, 7.3', pdf:109, t:'Les six étapes et le recueil d’informations', quiz:['P62aq1'], ex:{keys:['P62a_etapes'], lbl:'Les six étapes'},
     body:()=>`${window.capVideo('videos/p62-diagnostic/capsule.mp4','Les six étapes du diagnostic (59 s)',1)}${tpGoal('Je sais suivre une démarche structurée et interroger l’opérateur.')}
      <p>On boucle sur l’étape 5 tant que l’hypothèse est éliminée.</p>
      <p><b>L’opérateur</b> : questions ouvertes d’abord (« Qu’est-ce qui s’est passé ? »), puis précises (étape du cycle, bruit, odeur, fuite, ce qu’il a fait, si c’est déjà arrivé). Il décrit des effets ; toi, tu cherches des causes.</p>
      <p><b>L’IHM</b> : messages d’alarme (code, horodatage, premier défaut apparu), états des capteurs, valeurs de process comparées aux consignes. <b>L’historique GMAO</b> : une panne qui revient signale une cause racine non traitée ; une intervention récente est souvent liée. <b>La documentation</b> : schémas, Grafcet, notices, AMDEC (pannes standard).</p>
      ${exbox('P62ae','Remets les six étapes du diagnostic dans l’ordre','')}`,
     mount:root=>{
       mountOrderW(tpBox(root,'P62ae'),'P62a_etapes',{items:['Recueillir les informations sans rien toucher','Constater soi-même le symptôme, si c’est sans danger','Formuler des hypothèses à partir de la chaîne fonctionnelle','Classer les hypothèses : probabilité, rapidité, accessibilité','Contrôler les hypothèses une à une, par la mesure','Conclure, intervenir ou passer le relais, rapporter, informer'],ok:'Juste.'});
     }},
    {id:'P62b', sec:'7.2 b-c', pdf:109, t:'QQOCCP, 5M et arbre des causes', quiz:['P62bq1','P62bq2'], ex:{keys:['P62b_5m'], lbl:'Les 5M'},
     body:()=>`${tpGoal('Je sais bien poser le problème et ne pas me focaliser sur une seule piste.')}
      ${tbl(['Question','Exemple (convoyeur arrêté)'],[['Qui ?','qui a constaté ? qui a agi depuis ?'],['Quoi ?','que se passe-t-il exactement ? message, voyant ?'],['Où ?','quelle machine, quel poste, quelle étape du cycle ?'],['Quand ?','depuis quand ? au démarrage, en cours de cycle, après un changement de série ?'],['Comment ?','arrêt brutal ou progressif ? bruit, odeur, fumée ?'],['Combien ?','une fois, à chaque cycle, de façon intermittente ?'],['Pourquoi ? (en dernier)','une intervention ou une modification récente ?']])}
      <p>Le diagramme d’<b>Ishikawa</b> (arêtes de poisson) range les causes possibles en cinq familles : Matériel, Méthode, Main-d’œuvre, Milieu, Matière. L’<b>arbre des causes</b> remonte du fait constaté en se demandant à chaque niveau « qu’a-t-il fallu pour que cela se produise ? ».</p>
      ${exbox('P62bm','Dans quelle famille des 5M ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P62bm'),'P62b_5m',{cats:[['mat','Matériel'],['met','Méthode'],['mo','Main-d’œuvre'],['mil','Milieu'],['mati','Matière']],items:[['Composant défectueux','mat'],['Mauvais réglage, mauvaise procédure','met'],['Erreur de manipulation','mo'],['Humidité, poussière, coupure réseau','mil'],['Produit hors tolérance qui n’est pas détecté','mati']],ok:'Juste.'});
     }},
    {id:'P62c', sec:'7.2 d-f', pdf:110, t:'Chaîne fonctionnelle, dichotomie et priorités', quiz:['P62cq1'], ex:{keys:['P62c_dic','P62c_prio'], lbl:'Dichotomie et priorités'},
     body:()=>`${tpGoal('Je sais parcourir une chaîne fonctionnelle par dichotomie et classer mes hypothèses.')}
      <p>Toute action suit une chaîne : alimentation → protection → commande (conditions, API) → pré-actionneur → actionneur → effecteur ; et en retour : capteur → entrée API.</p>
      <p><b>Dichotomie</b> : on mesure au milieu de la chaîne. Signal présent : le défaut est en aval ; absent : en amont. On recommence sur la moitié fautive. Sur 8 éléments, 3 mesures suffisent au lieu de 8.</p>
      ${tbl(['Hypothèse','Probabilité','Rapidité / accessibilité','Ordre'],[['Relais thermique déclenché','élevée','visible en façade, immédiat','1'],['Capteur de présence déréglé','moyenne','LED du capteur, 1 min','2'],['Bobine du contacteur coupée','faible','consignation + mesure, 10 min','3'],['Carte de sortie API défectueuse','très faible','long, demande des pièces','4']])}
      ${(v=>exbox('P62cd',`Une chaîne fonctionnelle de ${v.n} éléments`,'Combien de mesures au maximum pour trouver l’élément fautif par dichotomie ?'))(vx('P62c_dic',{n:[8,12,16,20,32]}))}
      ${exbox('P62cp','Le convoyeur s’arrête en cours de cycle, message « attente pièce ». Classe tes contrôles','')}`,
     mount:root=>{
       const v=vx('P62c_dic',{n:[8,12,16,20,32]});
       mountDrillW(tpBox(root,'P62cd'),'P62c_dic',{rows:[{q:`${v.n} éléments`,unit:'mesures',ans:Math.ceil(Math.log2(v.n)),tol:0.001,hint:'Divise par deux jusqu’à n’avoir plus qu’un élément, et compte les divisions.'}],ok:'Juste.'});
       mountOrderW(tpBox(root,'P62cp'),'P62c_prio',{items:['Regarder la LED du détecteur de présence','Regarder la LED de l’entrée API correspondante','Contrôler le câble et le bornier du détecteur','Remplacer le détecteur'],ok:'Juste : d’abord ce qui est probable, rapide et accessible ; on ne remplace qu’avec une preuve.'});
     }},
  ],
  prereq:[
    {t:'Suivre les six étapes et interroger l’opérateur.', cap:'P62a'},
    {t:'Poser le problème (QQOCCP) et chercher les causes (5M, arbre des causes).', cap:'P62b'},
    {t:'Parcourir une chaîne par dichotomie et classer les hypothèses.', cap:'P62c'},
  ],
});

/* =================== Chapitre 3 — Grafcet, API et distribution (7.4 à 7.7) =================== */
defTPT(6, 3, {
  Q:{
    P63aq1:{q:'La machine est bloquée à une étape du Grafcet. Où est la panne ?',o:['Toujours dans le programme','Dans l’action non réalisée (chaîne de sortie) ou dans la réceptivité qui ne devient pas vraie (chaîne d’entrée)','Dans l’alimentation générale'],g:1,e:'On identifie l’étape active (IHM ou console), puis on choisit la chaîne à contrôler.',r:'P63a'},
    P63aq2:{q:'Peux-tu forcer une sortie d’automate pour tester un vérin ?',o:['Oui, c’est plus rapide','Non : tu visualises, tu ne forces pas et tu ne modifies pas le programme','Oui, si l’opérateur est d’accord'],g:1,e:'Forcer une sortie peut provoquer un mouvement dangereux. À l’épreuve, la panne n’est jamais dans la programmation.',r:'P63a'},
    P63bq1:{q:'Résistance d’un enroulement mesurée à chaud : par rapport à froid, elle est…',o:['plus faible','plus élevée','identique'],g:1,e:'Loi de Matthiessen : R = R₀ (1 + α Δθ).',r:'P63b'},
    P63cq1:{q:'Un défaut d’alimentation se recherche…',o:['de l’amont vers l’aval','de l’aval vers l’amont, jusqu’au premier point où la tension est correcte','au hasard'],g:1,e:'On trace sur l’unifilaire le chemin du TGBT jusqu’à l’équipement, avec chaque protection et chaque point de mesure.',r:'P63c'},
  },
  caps:[
    {id:'P63a', sec:'7.4-7.5', pdf:112, t:'Lire un Grafcet et visualiser les E/S d’un API', quiz:['P63aq1','P63aq2'], ex:{keys:['P63a_api'], lbl:'LED et conclusions'},
     body:()=>`${window.capVideo('videos/p63-grafcet/capsule.mp4','Grafcet et automate : où est la panne ? (1 min 03)',1)}${tpGoal('Je sais trouver l’étape active et la transition bloquée, puis comparer les états des E/S aux états attendus.')}
      ${tbl(['Élément','Représentation','Signification'],[['Étape initiale','carré double','état au démarrage'],['Étape','carré numéroté','situation stable ; actions dans un rectangle à droite'],['Transition','trait horizontal sur la liaison','franchie quand l’étape précédente est active et que la réceptivité est vraie'],['Divergence en OU','trait simple','choix entre deux séquences'],['Divergence en ET','double trait','séquences simultanées']])}
      <p>L’API lit ses entrées, exécute le programme et commande ses sorties, à chaque cycle (quelques ms). Repérage selon le fabricant : %I0.3 / I0.3 / X3 (entrée), %Q0.5 / Q0.5 / Y5 (sortie). On regarde d’abord les LED des cartes, puis la console ou le logiciel en ligne, en lecture seule.</p>
      ${exbox('P63al','Que conclus-tu ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P63al'),'P63a_api',{cats:[['in','Entre capteur et entrée'],['cfg','Carte ou configuration'],['out','En aval de la sortie'],['cond','Condition non remplie']],items:[['Capteur actionné, LED du capteur allumée, LED de l’entrée éteinte','in','Câble, bornier, fusible de la carte.'],['LED de l’entrée allumée, mais la variable ne change pas dans le programme','cfg','Passer le relais à l’automaticien.'],['Sortie à 1 (LED allumée), actionneur immobile','out','Câble, relais d’interface, bobine, pré-actionneur, énergie.'],['Sortie à 0 alors que l’étape est active','cond','Chercher la condition de sécurité ou de verrouillage.']],ok:'Juste.'});
     }},
    {id:'P63b', sec:'7.6', pdf:114, t:'Les lois de l’électricité au service du diagnostic', quiz:['P63bq1'], ex:{keys:['P63b_lois'], lbl:'Quelle loi ?'},
     body:()=>`${tpGoal('Je sais mobiliser une loi de l’électricité pour interpréter une mesure.')}
      ${tbl(['Loi','Énoncé','Utilité en diagnostic'],[['Ohm','U = R × I','tension sans courant → circuit ouvert ; courant élevé → résistance trop faible'],['Pouillet','R = ρ × L ÷ S','chute de tension sur un câble long : le contacteur « colle » mal en bout de ligne'],['Matthiessen','R = R₀ (1 + α Δθ)','un enroulement mesuré à chaud est plus résistant'],['Joule','P = R × I²','un mauvais contact chauffe : caméra thermique'],['Laplace','F = B × I × L','principe du moteur : couple proportionnel au courant'],['Lenz','le courant induit s’oppose à sa cause','surtension à l’ouverture d’une bobine → diode de roue libre ou varistance'],['Foucault','courants induits dans les masses','échauffement ; tôles feuilletées des moteurs et transformateurs']])}
      <p>Un condensateur de démarrage claqué empêche un moteur monophasé de démarrer (il ronfle). Des condensateurs vieillis dans une alimentation donnent une tension ondulée. En série, un accumulateur défectueux fait chuter toute la batterie.</p>
      ${exbox('P63bl','Quelle loi explique l’observation ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P63bl'),'P63b_lois',{cats:[['ohm','Ohm'],['pou','Pouillet'],['jou','Joule'],['len','Lenz']],items:[['Une borne desserrée est chaude à la caméra','jou'],['Tension présente aux bornes, mais aucun courant','ohm'],['En bout de 80 m de câble fin, le contacteur vibre','pou'],['On ajoute une diode de roue libre sur une bobine 24 V DC','len']],ok:'Juste.'});
     }},
    {id:'P63c', sec:'7.7', pdf:115, t:'La distribution : TGBT, mesures de ligne, SLT en défaut', quiz:['P63cq1'], ex:{keys:['P63c_mes','P63c_slt'], lbl:'Mesures et SLT'},
     body:()=>`${tpGoal('Je sais suivre l’arborescence de distribution, interpréter les tensions de ligne et de phase, et reconnaître un SLT en défaut.')}
      <p>Cabine HT/BT ou raccordement → <b>TGBT</b> (arrivée, disjoncteur général, comptage, compensation, départs) → canalisations → tableaux divisionnaires → armoires de machines → départs.</p>
      ${tbl(['Mesure','Réseau sain','Anomalie'],[['L1-L2, L2-L3, L3-L1','400 V','valeur nulle ou faible : phase perdue'],['L-N','230 V','très inégales en charge : neutre coupé'],['N-PE','< quelques V','élevée : neutre mal raccordé, ou N et PE inversés'],['Ordre des phases','direct','inversé après intervention : moteurs à l’envers']])}
      <p>Comparer les trois courants et la puissance : surcharge mécanique (P et I élevés), moteur à vide (I modéré, P faible, cos φ bas), perte de phase (deux courants élevés, un nul).</p>
      ${exbox('P63cm','Que révèle la mesure ?','')}
      ${exbox('P63cs','Premier défaut d’isolement : qu’observes-tu ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P63cm'),'P63c_mes',{cats:[['ph','Phase perdue'],['n','Neutre coupé'],['ord','Ordre des phases'],['pe','N et PE inversés ou mal raccordés']],items:[['L2-L3 = 0 V, L3-L1 = 0 V','ph'],['L1-N = 180 V, L2-N = 270 V en charge','n'],['Après remplacement du câble, la pompe tourne à l’envers','ord'],['N-PE = 40 V','pe'],['Courants 9,8 / 9,9 / 0 A','ph']],ok:'Juste.'});
       mountSortW(tpBox(root,'P63cs'),'P63c_slt',{cats:[['TT','TT'],['TN','TN-S'],['IT','IT']],items:[['Le différentiel déclenche et ne se réarme pas tant que le défaut est là','TT'],['Court-circuit phase-PE : disjoncteur déclenché, parfois des traces d’arc','TN'],['Pas de déclenchement, alarme du contrôleur permanent d’isolement','IT']],ok:'Juste. En IT, on localise le défaut avant qu’un second ne provoque la coupure.'});
     }},
  ],
  prereq:[
    {t:'Trouver l’étape active d’un Grafcet et lire les LED des cartes d’un API.', cap:'P63a'},
    {t:'Interpréter une mesure avec les lois de l’électricité.', cap:'P63b'},
    {t:'Suivre la distribution depuis le TGBT et reconnaître une anomalie de réseau.', cap:'P63c'},
  ],
});

/* =================== Chapitre 4 — Moteurs, régulation, fluides : décider et rapporter (7.8 à 7.11bis) =================== */
defTPT(6, 4, {
  Q:{
    P64aq1:{q:'Enroulements d’un moteur arrêté : 2,4 / 2,4 / 0,8 Ω. Conclusion ?',o:['Tout est normal','Court-circuit entre spires sur le troisième enroulement','Une phase manque au réseau'],g:1,e:'Trois valeurs saines sont égales à ± 5 %. Contrôle aussi l’isolement.',r:'P64a'},
    P64aq2:{q:'Isolement d’un moteur sain, au mégohmmètre 500 V ?',o:['Environ 1 Ω','Au moins 1 MΩ, souvent plusieurs centaines de MΩ','Exactement 0,5 MΩ'],g:1,e:'Hors tension, variateur débranché.',r:'P64a'},
    P64bq1:{q:'Régulateur de four : mesure figée à 20 °C, sortie à 100 %, le four est chaud. Hypothèse ?',o:['Le PID est mal réglé','La sonde ou son câble est défectueux','La résistance est coupée'],g:1,e:'Le régulateur croit le four froid et chauffe à fond : danger de surchauffe. Une Pt100 fait environ 108 Ω à 20 °C.',r:'P64b'},
    P64cq1:{q:'Une réparation provisoire est…',o:['interdite','toujours sûre, documentée et suivie d’une réparation définitive planifiée','définitive si elle tient'],g:1,e:'On décide selon la sécurité, la pièce disponible, la production, l’arrêt et le temps standard.',r:'P64c'},
  },
  caps:[
    {id:'P64a', sec:'7.8', pdf:116, t:'Moteurs, démarrages et transformateurs : diagnostiquer par la mesure', quiz:['P64aq1','P64aq2'], ex:{keys:['P64a_pan','P64a_dem'], lbl:'Pannes et démarrages'},
     body:()=>`${window.capVideo('videos/p64-moteur/capsule.mp4','Mesurer un moteur (1 min 00)',1)}${tpGoal('Je sais mesurer un moteur in situ, vérifier un courant de démarrage et reconnaître les pannes types.')}
      ${tbl(['Démarrage','Courant de démarrage','Couple'],[['Direct','5 à 8 × In','1,5 à 2,5 × Cn'],['Étoile-triangle','≈ 1/3 du direct (≈ 2 × In)','1/3 du direct'],['Démarreur progressif','2 à 4 × In, réglable','progressif'],['Variateur de fréquence','≈ In','disponible dès l’arrêt']])}
      ${tbl(['Mesure','Conditions','Valeur saine'],[['Résistance des trois enroulements','hors tension, barrettes retirées','trois valeurs égales (± 5 %)'],['Isolement','hors tension, 500 V, variateur débranché','≥ 1 MΩ, souvent plusieurs centaines'],['Courant à vide et en charge','pince','≤ In, trois courants équilibrés'],['Tension aux bornes','sous tension','400 V équilibrés']])}
      <p><b>Transformateur</b> : secondaire nul avec un primaire correct → protection secondaire ou enroulement coupé ; secondaire faible en charge → surcharge ou mauvaise prise. <b>Alimentation 24 V</b> qui « pompe » → surcharge ou court-circuit en aval.</p>
      ${exbox('P64ap','Moteur asynchrone : cause probable ?','')}
      ${(v=>exbox('P64ad',`Moteur de In = ${fr(v.In,1)} A, démarrage direct à 6 × In`,'Quel courant attends-tu à la pince « inrush » ?'))(vx('P64a_dem',{In:[8.2,11,15,22]}))}`,
     mount:root=>{
       mountSortW(tpBox(root,'P64ap'),'P64a_pan',{cats:[['ali','Pas d’alimentation'],['ph','Phase manquante'],['iso','Défaut d’isolement'],['ord','Ordre des phases'],['meca','Mécanique (relais)']],items:[['Ne démarre pas, aucun bruit','ali'],['Ronfle sans démarrer','ph'],['Fait déclencher le différentiel à la mise sous tension','iso'],['Tourne à l’envers','ord'],['Vibre, bruit de roulement','meca']],ok:'Juste.'});
       const v=vx('P64a_dem',{In:[8.2,11,15,22]});
       mountDrillW(tpBox(root,'P64ad'),'P64a_dem',{rows:[{q:'Démarrage direct',unit:'A',ans:6*v.In},{q:'Même moteur en étoile-triangle (1/3 du direct)',unit:'A',ans:2*v.In}],ok:'Juste.'});
     }},
    {id:'P64b', sec:'7.9', pdf:119, t:'La régulation P, PI, PID', quiz:['P64bq1'], ex:{keys:['P64b_pid'], lbl:'Symptômes de régulation'},
     body:()=>`${tpGoal('Je sais décrire une boucle de régulation et reconnaître une régulation déréglée.')}
      <p>Une boucle : consigne, capteur (mesure), régulateur (compare et calcule), actionneur (vanne, résistance, variateur), procédé.</p>
      ${tbl(['Action','Effet','Paramètre'],[['P','réagit proportionnellement à l’écart ; laisse un écart résiduel','Xp (%) ou Kp'],['I','supprime l’écart résiduel ; trop forte → oscillations','Ti (s)'],['D','anticipe les variations rapides ; sensible au bruit','Td (s)']])}
      ${terrain('Avant de toucher aux paramètres PID, vérifie la chaîne matérielle : le capteur mesure-t-il juste, l’actionneur répond-il ? Dans la majorité des cas, la panne est là.')}
      ${exbox('P64bs','Diagnostic probable ?','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P64bs'),'P64b_pid',{cats:[['i','I absente ou trop faible, ou actionneur saturé'],['osc','P trop élevé ou I trop forte'],['lent','Gain trop faible'],['cap','Capteur ou câble']],items:[['La mesure reste sous la consigne','i'],['La mesure oscille autour de la consigne','osc'],['Réponse très lente','lent'],['Mesure figée, régulateur à 100 %','cap']],ok:'Juste.'});
     }},
    {id:'P64c', sec:'7.10-7.11bis', pdf:119, t:'Passer le relais, décider, rapporter, informer', quiz:['P64cq1'], ex:{keys:['P64c_rel','P64c_cas'], lbl:'Relais et étude de cas'},
     body:()=>`${tpGoal('Je sais contrôler la partie électrique d’une chaîne fluide, passer le relais, rédiger le rapport ERP et informer l’opérateur.')}
      <p>Si la bobine est alimentée et que le distributeur ne bascule pas, ou si la pression est correcte et que le vérin ne bouge pas, l’origine est pneumatique, hydraulique ou mécanique : tu <b>passes le relais</b>, avec une information exploitable (machine, symptôme, contrôles et mesures, ce qui est éliminé, hypothèse retenue).</p>
      <p><b>Rapport ERP</b> : les contrôles et les mesures dans l’ordre où tu les as faits, avec valeurs et unités. C’est ce qui prouve ta démarche dichotomique. <b>L’opérateur</b> : explique simplement la cause, ce qui a été fait et les précautions (ne pas réarmer plusieurs fois un thermique), puis vérifie qu’il a compris.</p>
      ${tpNote('Cas — « La presse reste bloquée en bas »','L’IHM montre l’étape 3 « remontée », sans message de défaut. L’opérateur a entendu un petit claquement. La chaîne de sortie est en cause : sortie API → relais d’interface → bobine b du distributeur 4/3 → distributeur → vérin.')}
      ${exbox('P64cr','Électricien ou relais ?','')}
      ${exbox('P64cc','Cas de la presse : remets tes contrôles dans l’ordre','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P64cr'),'P64c_rel',{cats:[['el','Je contrôle (électricien)'],['re','Je passe le relais']],items:[['Pas de tension sur la bobine du distributeur','el'],['Bobine alimentée, distributeur qui ne bascule pas','re'],['Moteur de pompe qui tourne à l’envers','el'],['Accouplement de la pompe cassé','re'],['Thermostat de l’échangeur qui ne commute pas','el'],['Limiteur de pression déréglé','re']],ok:'Juste.'});
       mountOrderW(tpBox(root,'P64cc'),'P64c_cas',{items:['LED de la sortie Q1.4 : allumée, la commande existe','LED du connecteur de la bobine Y2 : éteinte','Tension au connecteur : 0 V','Tension en sortie du relais KA14 : 24 V','Bornier X3:42 entre les deux : fil sorti, vis desserrée','Consigner, caler le coulisseau, resserrer avec un embout neuf, essai'],ok:'Juste : la panne est trouvée sans rien démonter avant d’avoir une preuve par la mesure.'});
     }},
  ],
  prereq:[
    {t:'Mesurer un moteur, vérifier un démarrage, reconnaître les pannes types.', cap:'P64a'},
    {t:'Reconnaître une régulation déréglée après avoir vérifié capteur et actionneur.', cap:'P64b'},
    {t:'Passer le relais, rédiger le rapport ERP dans l’ordre, informer l’opérateur.', cap:'P64c'},
  ],
});

/* =================== Chapitre 5 — Modifier : capteur numérique, variateur, groupe électrogène (5.7 à 5.9) =================== */
defTPT(6, 5, {
  Q:{
    P65aq1:{q:'L’automate lit 0 mA sur une entrée 4-20 mA. Que se passe-t-il ?',o:['La mesure est à zéro','Fil coupé ou capteur non alimenté','Le capteur est saturé'],g:1,e:'Le « zéro vivant » à 4 mA permet de détecter un fil coupé.',r:'P65a'},
    P65bq1:{q:'Un réseau Modbus RTU sur RS-485 : où place-t-on les résistances de terminaison de 120 Ω ?',o:['Sur chaque appareil','Aux deux extrémités de la ligne','Au maître seulement'],g:1,e:'Topologie en ligne, adresses de 1 à 247.',r:'P65b'},
    P65cq1:{q:'Pourquoi un inverseur de sources est-il verrouillé mécaniquement ?',o:['Pour faire moins de bruit','Pour qu’il soit impossible de fermer les deux contacteurs ensemble, même si un contact est soudé','Pour économiser une bobine'],g:1,e:'Sinon : court-circuit entre sources non synchronisées et renvoi de tension sur le réseau du distributeur.',r:'P65c'},
    P65cq2:{q:'Après le raccordement d’un groupe, que vérifies-tu sur les deux sources ?',o:['La couleur des câbles','L’ordre des phases','La marque du groupe'],g:1,e:'Sinon, les moteurs tournent à l’envers sur le groupe.',r:'P65c'},
  },
  caps:[
    {id:'P65a', sec:'5.7 a-b', pdf:90, t:'Les signaux et le capteur 4-20 mA', quiz:['P65aq1'], ex:{keys:['P65a_sig','P65a_ma'], lbl:'Signaux et 4-20 mA'},
     body:()=>`${window.capVideo('videos/p65-capteur/capsule.mp4','Le capteur 4-20 mA (1 min 07)',1)}${tpGoal('Je sais distinguer les signaux, raccorder et paramétrer un capteur, et calculer un signal 4-20 mA.')}
      ${tbl(['Signal','Caractéristique','Câblage'],[['TOR','0 ou 24 V','2 ou 3 fils, non blindé'],['4-20 mA','courant proportionnel ; 4 mA = début d’échelle, 0 mA = fil coupé','2 fils (boucle alimentée) ou 3-4 fils, blindé'],['0-10 V','tension proportionnelle ; sensible aux chutes de tension','3 fils, blindé'],['IO-Link','numérique point à point, mesure + paramètres + diagnostic','câble capteur 3 fils M12, ≤ 20 m'],['Bus de terrain','plusieurs appareils adressés sur un câble','câble spécifique, terminaisons']])}
      ${formula('I = 4 + 16 × mesure ÷ étendue','mesure = (I − 4) ÷ 16 × étendue')}
      <p>Paramètres d’un capteur numérique : unité, échelle (points 4 et 20 mA), seuils SP (enclenchement) et RP (retour), fenêtre ou hystérésis, NO/NC, PNP/NPN, temporisations, verrouillage du clavier. Vérifie dans la notice si l’entrée analogique est active (elle fournit l’alimentation de boucle) ou passive.</p>
      ${exbox('P65as','Quel signal ?','')}
      ${(v=>exbox('P65am',`Capteur 0-${v.E} ${v.u}, sortie 4-20 mA`,`Calcule le courant pour ${fr(v.m,1)} ${v.u}, puis la mesure quand l’automate lit ${fr(v.I,1)} mA.`))(vx('P65a_ma',{E:[6,10,16],u:['bar'],m:[2,3,4.5],I:[7,9,12,14.5]}))}
      ${tpLien('TPÉ — ajouter un capteur de pression IO-Link ou 4-20 mA sur le banc : implantation, câblage jusqu’à l’automate, seuils, valeur lue sur l’IHM.')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P65as'),'P65a_sig',{cats:[['tor','TOR'],['ma','4-20 mA'],['v','0-10 V'],['io','IO-Link']],items:[['Un fil coupé se voit : 0 mA','ma'],['Mesure, paramètres et diagnostic sur un câble M12 standard','io'],['Sensible aux chutes de tension sur les longues distances','v'],['0 ou 24 V, non blindé','tor']],ok:'Juste.'});
       const v=vx('P65a_ma',{E:[6,10,16],u:['bar'],m:[2,3,4.5],I:[7,9,12,14.5]});
       mountDrillW(tpBox(root,'P65am'),'P65a_ma',{rows:[{q:`Courant pour ${fr(v.m,1)} ${v.u}`,unit:'mA',ans:4+16*v.m/v.E},{q:`Mesure pour ${fr(v.I,1)} mA`,unit:v.u,ans:(v.I-4)/16*v.E}],ok:'Juste.'});
     }},
    {id:'P65b', sec:'5.7 c-d', pdf:91, t:'Les réseaux et le câblage DATA', quiz:['P65bq1'], ex:{keys:['P65b_res','P65b_rj'], lbl:'Réseaux et RJ45'},
     body:()=>`${tpGoal('Je sais reconnaître les réseaux courants et poser un câblage DATA propre.')}
      ${tbl(['Réseau','Support','Remarque'],[['Modbus RTU','RS-485, paire torsadée blindée','maître/esclaves, adresses 1 à 247, terminaisons 120 Ω aux deux extrémités'],['Modbus TCP, Profinet, EtherNet/IP','Ethernet, RJ45 ou M12 cat. 5e/6','adresses IP ou noms, switchs'],['Profibus DP','RS-485, câble violet','terminaisons sur les connecteurs d’extrémité'],['AS-i','câble plat jaune 2 fils','raccordement par perçage du câble'],['IO-Link','point à point via un maître','paramètres stockés dans le maître']])}
      ${tpUl(['le câble prévu par le constructeur, pas un câble quelconque','séparé de la puissance (20 à 30 cm, ou croisement à 90°, ou cloison)','blindage à la masse aux deux extrémités (colliers CEM), sauf prescription contraire','RJ45 sertis selon la même norme aux deux bouts, testés au testeur de câble'])}
      ${exbox('P65br','Quel réseau ?','')}
      ${exbox('P65bj','Câblage RJ45 selon T568B (le plus courant) : broches 1 à 8','')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P65br'),'P65b_res',{cats:[['mb','Modbus RTU'],['pb','Profibus DP'],['as','AS-i'],['io','IO-Link']],items:[['Câble plat jaune, raccordement par perçage','as'],['Câble violet','pb'],['Adresses 1 à 247, terminaisons 120 Ω','mb'],['Les paramètres sont gardés dans le maître : remplacement facilité','io']],ok:'Juste.'});
       mountOrderW(tpBox(root,'P65bj'),'P65b_rj',{items:['blanc-orange','orange','blanc-vert','bleu','blanc-bleu','vert','blanc-brun','brun'],ok:'Juste : T568B.'});
     }},
    {id:'P65c', sec:'5.8-5.9', pdf:92, t:'Variateur, relais, différentiel, groupe électrogène', quiz:['P65cq1','P65cq2'], ex:{keys:['P65c_comp','P65c_ge'], lbl:'Compatibilité et groupe'},
     body:()=>`${tpGoal('Je sais vérifier chaque équipement avant de l’installer, détecter l’équipement incompatible et raccorder un groupe par un inverseur.')}
      ${tpVig('À l’épreuve, un des équipements fournis n’est pas compatible : c’est un piège volontaire. Vérifie chacun (tension, puissance, type de signal, type de différentiel, couplage…) et rédige une justification technique.')}
      ${tbl(['Équipement','Vérifier'],[['Différentiel','pôles, calibre, sensibilité, type (AC, A, F, B) selon les charges, sélectivité'],['Relais thermique','plage contenant In, classe, montage compatible'],['Variateur','alimentation mono/tri, puissance ≥ moteur, courant ≥ In, tension de sortie compatible avec le couplage'],['Capteur','grandeur et étendue, type de signal compatible avec l’entrée, raccord process'],['Groupe électrogène','kVA ≥ besoins (avec les appels au démarrage), tension, phases, régime de neutre']])}
      <p><b>L’inverseur de sources</b> alimente les circuits secourus soit par le réseau, soit par le groupe, jamais les deux. Sans lui, le groupe renvoie de la tension sur le réseau : danger mortel pour les techniciens du distributeur.</p>
      ${exbox('P65cc','L’équipement fourni convient-il ?','')}
      ${(v=>exbox('P65cg',`Besoins secourus : pompe ${fr(v.p,1)} kW, éclairage ${fr(v.e,1)} kW, automates 0,5 kW`,'Avec cos φ global 0,8. Le démarrage direct de la pompe imposera ensuite un groupe nettement plus gros, ou un démarreur progressif.'))(vx('P65c_ge',{p:[3,4,5.5],e:[1,1.5,2]}))}
      ${tpLien('TPÉ — raccorder un petit groupe électrogène à un tableau secouru par un inverseur à contacteurs verrouillés ; ordre des phases ; essai de commutation.')}`,
     mount:root=>{
       mountSortW(tpBox(root,'P65cc'),'P65c_comp',{cats:[['ok','Convient'],['ko','Incompatible']],items:[['Différentiel type AC pour un départ variateur triphasé','ko','Il faut un type B.'],['Relais thermique 6-10 A pour un moteur de In 8,2 A','ok'],['Capteur 0-10 V sur une entrée d’automate 4-20 mA','ko'],['Variateur monophasé sur un réseau triphasé 400 V','ko'],['Moteur 230/400 V couplé en étoile sur une sortie variateur 400 V','ok'],['Relais thermique 1-1,6 A pour un moteur de In 2,5 A','ko','La plage ne contient pas In.']],ok:'Juste : pour chaque refus, tu écris la caractéristique en cause et tu demandes la bonne pièce.'});
       const v=vx('P65c_ge',{p:[3,4,5.5],e:[1,1.5,2]}), P=v.p+v.e+0.5;
       mountDrillW(tpBox(root,'P65cg'),'P65c_ge',{rows:[{q:'Puissance active totale P',unit:'kW',ans:P},{q:'Puissance apparente S en régime établi',unit:'kVA',ans:P/0.8}],ok:'Juste. La notice du groupe donne sa capacité de démarrage moteur.'});
     }},
  ],
  prereq:[
    {t:'Raccorder et paramétrer un capteur ; calculer un signal 4-20 mA.', cap:'P65a'},
    {t:'Reconnaître un réseau et poser un câblage DATA.', cap:'P65b'},
    {t:'Détecter l’équipement incompatible ; raccorder un groupe par un inverseur.', cap:'P65c'},
  ],
});

})();
