# Plateforme technique — mode d'emploi pour Claude

Lis ce fichier en entier avant de toucher au dépôt. Il remplace les longues explications : suis-le, et ne relis pas tout le code pour « comprendre le projet ».

## Le projet en bref

- **Plateforme** des cours techniques de la section maintenance industrielle de l'Institut Saint-Roch (Marche-en-Famenne) : 3QEM, 4e à 6e EQEM et EQMM. Coordinateur : Olivier Lesenfants.
- **Site** : `https://isr-maintenance.github.io/plateforme/`, publié par GitHub Pages depuis `main`. Aucune compilation : les fichiers sont servis tels quels.
- **Serveur** : un script Google (Apps Script) sur le compte de l'école d'Olivier, avec les données dans un Google Sheet. Le code est dans `apps-script/`, et `js/api-core.js` en est une copie conforme pour le mode test local.
- **Dépôt public** : n'y mets jamais de corrigés, de données d'élèves, d'adresses mail réelles ni de secrets. Les corrigés et les évaluations formatives sont stockés côté serveur, pas dans le code.

## Ce que tu peux faire seul, et ce qui revient à Olivier

| Tu peux | Demande d'abord à Olivier |
|---|---|
| Ajouter ou corriger un chapitre, des capsules, des quiz, des exercices (`js/chapXX.js`) | Toucher à `apps-script/` (le serveur de la plateforme ou d'une app) : chaque changement doit être redéployé par Olivier |
| Corriger un texte, une coquille, une page PDF | Ajouter un nouveau cours interactif (voir « Les cours interactifs ») |
| Ajouter un outil autonome dans `outils/` | Changer la connexion, les droits, le carnet de cotes, les stages |
| Ajouter ou corriger un exercice du Simulateur PLC (`outils/simulateur-plc.html`, voir plus bas) | |

**Publier** : regarde d'abord avec quel compte GitHub la session travaille : `gh api user --jq .login`.
- **`isr-maintenance`** (le compte d'Olivier, administrateur du dépôt) : fais les vérifications ci-dessous, puis pousse directement sur `main`. Pas de *pull request* : Olivier ne veut pas valider ses propres demandes.
- **Tout autre compte** (un collègue) : travaille sur une branche, puis ouvre une *pull request* vers `main`, et fusionne-la toi-même une fois les vérifications faites (pas besoin d'attendre Olivier). Un envoi direct sur `main` reste refusé (règle « Protection main ») : tout passe par une *pull request*, et GitHub prévient Olivier de chacune (`CODEOWNERS`).

## Ajouter un chapitre (cours d'Électricité 4e)

Pour l'Électricité 3QEM (« Ampère & Fils »), voir plus bas « Le cours d'Électricité 3QEM ».

Les chapitres 2.1 à 2.11 sont des exemples complets. Copie la structure de `js/chap22.js` (calculs) ou `js/chap26.js` (classements et ordres).

1. **Le plan** est dans `js/catalog.js` (`ELEC4`). Chaque chapitre y figure avec son numéro, son titre, sa page dans le PDF et son TP.
2. **Le fichier** s'appelle `js/chapXYZ.js`, enveloppé dans `(function(){ … })();`. Il appelle `defChapter({...})` :
   - `num` : '2.4' ; `titre` ; `tp` : 'É04' ; `Q` : les questions rapides ; `caps` : les capsules ;
   - `prereq` : `[{t, cap}]`, les prérequis du TP, chacun lié à une capsule ;
   - `controle` : `[[question, capId]]`, les questions de contrôle de la synthèse ;
   - en option : `noEval: true` (pas d'évaluation formative) et `prereqTitle`.
3. **Une capsule** : `{ id, sec, t, pdf, quiz:[ids], ex:{keys:[...], lbl}, body: () => html, mount: root => {...} }`.
   - `id` : lettre du chapitre + numéro, par exemple `d3`. Préfixes déjà pris : a = 2.1, b = 2.2, c = 2.3, d = 2.4, e = 2.5, f = 2.6, g = 2.7, h = 2.8, i = 2.9, j = 2.10, k = 2.11. Un nouveau chapitre prend la lettre libre suivante.
   - `sec` : la section du cours (« 2.4.3 ») ; `pdf` : la page dans le PDF élèves.
   - `quiz` : identifiants des questions de `Q` affichées en bas de la capsule.
   - `ex.keys` : clés des exercices à réussir pour valider la capsule. Chaque clé est unique dans toute la plateforme.
4. **Une question rapide** : `id: { q, o: [choix…], g: indice de la bonne réponse, e: explication, r: capId }`. Mets 2 à 4 choix plausibles, et une explication qui dit **pourquoi**.
5. **Les exercices réutilisables** (dans `js/chapitres.js`) :
   - `mountOrderW(box, key, { items, shuffle, ok, hint })` : remettre dans l'ordre. `items` est donné dans le bon ordre ; `shuffle` est l'ordre de départ affiché.
   - `mountSortW(box, key, { cats: [[code, libellé]], items: [[texte, codeJuste, explication]], ok, hint, intro })` : classer.
   - `mountDrillW(box, key, { rows: [{ q, unit, ans, tol, hint }], ok, hint, intro })` : calculs corrigés. `ans` est **calculé dans le code** (par exemple `ans: 230/16`), jamais recopié à la main ; la tolérance par défaut est de 2 %.
   - Pour la mise en page : `exbox(id, titre, sous-titre)` (cadre d'exercice), `tbl(entêtes, lignes)`, `formula(f, légende)`, `terrain(texte)` (encadré « sur le terrain »).
   - `mountDefiW(box, { app:'banc', defi, lvl, titre, consigne })` : un défi à réussir dans le Banc de câblage. Le Banc s'ouvre dans la plateforme, directement sur ce défi ; quand l'élève le réussit, le Banc le signale et la clé est enregistrée. Clé à mettre dans `ex.keys` : `defiKey('banc', defi, lvl)` (par exemple `banc:r5:1`). Un niveau supérieur réussi compte aussi. `defi` est la clé du défi dans le Banc (`EX` dans son `index.html` : `r5` = Relais 5 · marche-arrêt avec maintien, `simple`, `vav`, `tl`, `direct`…). Pour une fiche (identification, principe, câblage), c'est la fin du câblage qui compte. Même chose avec le Labo Arduino : `app:'arduino'`, `defi` = identifiant du défi dans `DEFIS` du Labo (`n1-blink`, `n2-telerupteur`, `n3-thermostat`… ; mini-usine de tri, niveau 7 : `n7-tapis`, `n7-metal`, `n7-couleur`, `n7-tricouleur`), `lvl` toujours 1 (clé `arduino:n2-telerupteur:1`).
   - **Ordre et données propres à chaque élève** : les choix des questions rapides et les éléments de `mountSortW` / `mountOrderW` s'affichent dans un ordre tiré au sort pour chaque élève (`melange`, automatique : écris les choix dans n'importe quel ordre). Pour les calculs, utilise des **données variables** : `vx('clé', {grandeur:[valeurs]})` tire une valeur dans chaque liste, toujours la même pour un élève. Mets la valeur du cours dans la liste, et calcule `ans` à partir des valeurs tirées. Exemples : `(v=>mountDrillW(box,'b7j',{rows:[…v.a…]}))(vx('b7j',{a:[…]}))` ; `${(v=>AX(6,'A6x1',1,`… ${fr(v.I)} A …`,[{ans:v.I*v.t}]))(vx('A6x1',{I:[…],t:[…]}))}`. La vue prof (Suivi) montre les valeurs de l'élève. Les exemples guidés liés au texte du cours et les valeurs de normes (RGIE, réseau) restent fixes.
   - **Note formative par capsule** (vue prof, Suivi › clic sur un élève) : `capNote(cap)` sur 10, à partir des questions (`quiz[id].first`, `tries`) et des essais ratés des exercices (`exRate(clé)`, compteur `prog.tr`). Un nouvel exercice fait maison appelle `exRate(clé)` quand l'élève se trompe, puis `exSet(clé)` quand il réussit.
6. **Brancher le fichier** :
   - ajouter `<script src="js/chapXYZ.js?v=1"></script>` dans `index.html`, avant `js/core.js`, dans l'ordre des chapitres ;
   - ajouter le fichier à la liste `FILES` de `sw.js` et incrémenter `CACHE` (`plateforme-vN` → `plateforme-vN+1`).
7. **Ouverture** : un chapitre est fermé aux élèves tant que leur prof ne l'ouvre pas (Suivi › « Chapitres ouverts »). Rien à faire dans le code.

## La calculatrice (bouton 🧮)

- `js/calculette.js` : calculatrice scientifique flottante, disposition proche de la calculatrice de classe (SHIFT, DEG, ENG, x², √, exposant x▫ affiché en hauteur, fraction ▫/▫ empilée (numérateur → dénominateur → sortie), sin/cos/tan et inverses, log, ln, ×10ˣ, Ans, ▲ calculs précédents, ⤵ recopie dans la dernière case cliquée). Calcul sans `eval` (`calcEval`), degrés par défaut, virgule décimale.
- Bouton `calcBtn()` (attribut `data-calc`, ouvert par un écouteur global) : en-tête des capsules, tableaux en quatre colonnes, évaluations en ligne. Sur téléphone, elle s'ouvre en bas de l'écran.

## Refaire une capsule (bouton ↺)

- Chaque capsule a un bouton « Refaire cette capsule » (pied de capsule, `data-refaire`, `js/pages.js`). `capReset(cap)` (`js/chapitres.js`) efface les réponses et la validation (`quiz`, `ex`, `dr` des clés de `cap.ex.keys`) ; rien à ajouter dans un nouveau chapitre.
- **La trace reste** : les essais ratés (`prog.tr`) et le nombre d'essais des questions sont gardés, un exercice refait compte comme un essai de plus : la note formative ne remonte pas à 10. Le compteur `prog.rs[capId] = {n, t}` s'affiche dans Suivi (« ↺ refaite ×N »).
- **Plusieurs appareils** : `mergeInto` (`js/core.js`) compare les dates `rs[...].t` : la réinitialisation la plus récente gagne, un appareil resté ouvert ne ressuscite pas ce qui a été effacé. Les simulateurs et labos libres (`DR().circ`, etc.) ne sont pas effacés.

## Les capsules vidéo

- Vidéos dans `videos/<chapitre>/capsule.mp4`, lecteur `capVideo(src, titre, v)` en haut de la capsule (`js/af3-2.js`) ; `v` change quand la vidéo change (cache). Les `.mp4` ne passent pas par le cache de `sw.js`.
- **Procédure complète pour faire une vidéo (collègues compris) : `videos/PROCEDURE.md`** ; scripts dans `videos/outils/` (`gabarit.py`, `apercu.py`, `voix.py`, `build.sh`).
- Fabrication : `videos/src/` (scénario JSON `chNN.json` avec `texte` affiché et `voix` à lire, `scene.html` pour les dessins, `render.py` pour le montage). Voix de synthèse Kokoro (ff_siwis) : produite par une session Claude (réglages dans `videos/PROCEDURE.md`), un WAV par phrase nommé d'après sa `cle`. Écrire les mots comme ils se prononcent dans `voix` (« coulon », « ku », « té »). Mention de la voix sous le lecteur.

## Les cours interactifs

Trois cours ont des chapitres dans la plateforme : **Électricité 4e** (`4-elec`), **Électricité 3QEM** (`3em-elec`, « Ampère & Fils ») et **Mécanique 4e** (`4-meca`).

- Chaque chapitre appartient à un cours : `defChapter({ course:'3em-elec', … })` (par défaut `4-elec`).
- Le plan d'un cours (titre, parties, chapitres) est dans `COURSE_PLANS` (`js/catalog.js`) ; le cours y a `statut:'demo'` et un `chip`.
- **Numéro de chapitre** : le serveur n'accepte que des clés du type `2.3`. Un cours qui numérote 1, 2, 3… utilise une clé interne `0.N` et `lbl:'N'` pour l'affichage (c'est le cas du 3QEM).
- Chapitres ouverts par défaut : `OUV_DEF` dans `js/chapitres.js`. En 3QEM, c'est le **groupe de CT** de l'élève qui compte pour les cours techniques.
- **Un cours qui se fait dans une app séparée** (TP électricité 3QEM → Dossier TP) : `statut:'app'` et `module:'dossier'` dans `COURS`. La carte du cours ouvre l'app en un clic, avec la connexion automatique (`MODULES`, `openApp`).
- Ajouter un troisième cours : une entrée dans `COURSE_PLANS`, `statut:'demo'` dans `COURS`, ses chapitres avec `course`, son `OUV_DEF`. Le suivi prof, la page du cours et le lecteur s'adaptent seuls.

## Le cours d'Électricité 3QEM (Ampère & Fils)

- Fichiers : `js/af3.js` (formulaire du cours + outils), `js/af3-1.js` (chapitres 1 à 5), `af3-2.js` (6 à 11), `af3-3.js` (12 à 16), `af3-4.js` (17 à 20).
- Un chapitre se déclare avec `defAF(n, {Q, caps, prereq})` : clé `0.n`, cours, synthèse « ce que tu sais faire » (les compétences exercées du cours, chacune liée à une capsule).
- Identifiants : capsules `A6a`, questions `A6aq1`, exercices `A6x1` (A = Ampère & Fils, puis le numéro du chapitre).
- **Les exercices chiffrés** se font dans le tableau en quatre colonnes **Données · Inconnue · Formule · Solution** :
  `AX(n, clé, numéro, énoncé, [{lbl, unit, ans, tol}], {hint, tip, sans})`. `ans` est **calculé dans le code**. Tolérance par défaut 2 %, à resserrer quand une réponse fausse serait trop proche (`tol:0.004`).
  Liste de résultats vide (`[]`) : pas de correction automatique (par exemple quand le schéma manque) ; `sans` explique pourquoi, et le prof voit le tableau dans Suivi (clic sur le nom de l'élève).
  L'exercice est validé quand les quatre colonnes sont remplies, que la formule contient un « = », que les résultats sont justes et que le tableau est juste.
- **Correction du tableau** (`js/verif-tableau.js`) : 1 point par colonne, tableau sur 4. Données : chaque valeur de l'énoncé (lue automatiquement : nombre suivi d'une unité connue) avec symbole, « = », valeur et unité. Inconnue : symbole, « ? » et unité. Formule : homogène (les dimensions des deux côtés concordent, donc pas retournée) et écrite sous la forme qui donne l'inconnue (`I = …`, ou `1 / Réqu = …`). Une variation s'écrit avec Δ (`Δt`, `ΔR` : même unité que la grandeur) ; une formule que la plateforme ne sait pas lire n'est pas jugée et ne perd pas de point si elle commence par l'inconnue. Solution : résultat juste dans la case du bas et recopié avec son unité dans la colonne. Chaque colonne affiche ce qui manque. Note du tableau au premier essai dans `prog.tq[clé]` : l'exercice vaut au plus `tq/4` dans la note formative (`capNote`). Les grandeurs du cours (symbole → nom, unité, dimension) sont dans `GRANDEURS['3em-elec']` ; un cours sans `GRANDEURS` garde l'ancienne correction. Options d'un exercice : `verif:false` (pas de correction du tableau), `formule:false` (conversions, mis d'office au chapitre 20). Une nouvelle grandeur ou une nouvelle unité s'ajoute dans `GRANDEURS` ou `UNITES`.
- **Formules** (`js/formules.js`) : l'élève écrit en ligne, la plateforme affiche en vrai. `/` fait une fraction (`(ρ . L) / S`), `^` un exposant, `_` un indice (`R1` devient R₁ tout seul), `√(…)` une racine, `.` le point de multiplication. Dans le contenu : `fm('R = ρ . L / S')` (dans le texte), `fbox(formule, légende)` (encadré), `triangle(haut, gauche, droite)` (triangle mnémotechnique cliquable, haut = gauche × droite).
- **Le formulaire** (bouton 📐) : `FORMULAIRES['3em-elec']` dans `js/af3.js`. Il est en lecture seule, volontairement : l'élève recopie la formule lui-même. Toute nouvelle loi du cours s'y ajoute. Sous chaque formule, une légende donne le nom et l'unité de chaque symbole (tirée de `GRANDEURS`) ; le 4e élément d'une loi n'est plus qu'une remarque. 6e élément en option : `{sens:{t:1}}` (t = température), `{leg:false}` (pas de légende). Un clic sur une formule ferme le formulaire et la garde à l'écran dans une petite carte déplaçable (`pinFormule`, `js/formules.js`) : trois cartes au plus, elles restent quand on change de capsule.
- **Les points « à l'atelier »** : un élément de `prereq` sans capsule (`cap:null`) reçoit une clé `atel` (par exemple `A1mont`). Le prof le coche dans Suivi (« À l'atelier — validé par toi », action serveur `setAtelier`) ; l'élève ne peut pas le cocher lui-même.
- **Les séries d'exercices (devoirs)** : `js/af3-series.js`, une capsule `A{n}s` « Série d'exercices » ajoutée à la fin des chapitres 6 à 16 et 20, avec `serieAF(n, [[énoncé, résultats, options]])`. Clés `A{n}s1`, `A{n}s2`… Options en plus de `AX` : `texte:true` (question à justifier : une seule case « Ta réponse », lue par le prof), `alt:[…]` dans un résultat (autre réponse admise quand l'énoncé permet deux lectures). Les en-têtes Nom / Classe / Date du devoir papier ne sont pas repris.

## Le cours de Mécanique 4e (4EQEM + 4EQMM)

- Source : les fichiers Word du dossier Drive **Cours › 4EQMM** (cours de mécanique industrielle 4 QM) : Partie 1 Mécanique générale, Partie 2 Technologie, Partie 3 Mise en situation (UAA1).
- Fichiers : `js/meca4.js` (plan `MECA4` des 27 chapitres, `COURSE_PLANS['4-meca']`, formulaire, dessins et labos communs : levier, poulies, train de roues, poutre), `js/meca4-1.js` (chapitres 1 à 4), `meca4-2.js` (5 et 6), `meca4-3.js` (7 à 9), `meca4-4.js` (10 à 12).
- Même moteur que le 3QEM : `defMC(n, {Q, caps, prereq})`, clé `10.n` (affichée `n`), exercices en quatre colonnes `MX(n, clé, numéro, énoncé, [{lbl, unit, ans, tol, alt}], {hint})`.
- Identifiants : capsules `M6a`, questions `M6aq1`, exercices `M6x1` (M = Mécanique).
- Partie 1 (chapitres 1 à 12) en ligne. Parties 2 et 3 (chapitres 13 à 27) : dans le plan, « En préparation ». Un nouveau chapitre se met dans un fichier `js/meca4-5.js`… (à brancher dans `index.html` et `sw.js`).
- Les charges des machines simples sont en kg (kilogramme-force), comme dans le cours. Vitesse de coupe : π = 3,14, et le résultat avec π = 3 (atelier) est accepté (`alt`).
- **Mécanique 3TT** (`3tt-meca`) : `js/meca3tt.js` (plan `TT_PLAN`, `defTT(n,…)` clé `30.n`, exercices `TX`, étapes `ttS`, animations), un fichier par chapitre (`js/meca3tt-4.js` = 2.4, `js/meca3tt-5.js` = 2.5 L’accélération : capsules `T5a` à `T5g`, exercices `T5x1`…, animations `ttChariot`, `ttDemarrage`, `ttCycle`).
- Vidéos : une par chapitre, sur la capsule clé (`videos/m41-…` à `m412-…` et `m420-vernier` ; Mécanique 3TT : une par étape des chapitres 2.4 (`t34a-tours` à `t34g-unites` et `t34-coupe`) et 2.5 (`t35a-mesure` à `t35f-cycle`)), scénarios dans `videos/outils/gen_meca4.py`, voix faites dans la session avec `videos/outils/kokoro.py`.

## Le cours de Traitement de problème technique 5e et 6e EQEM (Philippe Dachelet)

- Source : « Électricien de maintenance industrielle — Cours UAA1 à UAA6 » de P. Dachelet (Word de novembre 2026 ; PDF lié aux deux cours dans la Bibliothèque).
- PDF actuel (16 décembre 2026) : version refaite par Philippe (LibreOffice, 130 pages), la force en décanewton est dans 4.3 b (p. 75), pied de page « Page N / 130 · UAAx » (UAA de la partie, ajoutée par-dessus le PDF). Même fichier Drive dans « uaa 5q em mm 26 » et « 27 ». Capsule `P54e` (daN).
- Chaque capsule a `pdf:` = page de ce PDF : le bouton « Voir dans le PDF · p. N » ouvre le PDF du cours (`data-pdfkey` = le cours), pas celui d’Électricité 4e. Si le PDF change, mets à jour ces numéros de page.
- Annexe A du PDF de décembre : 3.2 à 3.6 et 4.2 à 4.4 se voient en 4e. Philippe a choisi de les garder en 5e comme rappel : capsules `P51a`, `P51b`, `P51c`, `P52a`, `P54a`, `P54e`, `P54b`, `P54d` avec « · rappel de 4e » dans `sec` et l’encadré `tpRappel()` (`js/tpt.js`).
- Deux cours : `5eqem-tpt` (fin UAA2 et UAA3, début UAA4 et UAA5) et `6eqem-tpt` (fin UAA5, UAA6, fin UAA4), suivant l’annexe A du cours. Le TPT des mécaniciens (`eqmm`) est décrit plus bas.
- Fichiers : `js/tpt.js` (plans `TPT5_PLAN` / `TPT6_PLAN`, formulaire de l’annexe B, petits outils `tpGoal`, `tpVig`, `tpEx`…), `js/tpt-5.js` (chapitres 1 à 6 de 5e), `js/tpt-6.js` (chapitres 1 à 5 de 6e).
- `defTPT(année, n, {Q, caps, prereq})` : clé `50.n` en 5e, `60.n` en 6e (affichée `n`), `noEval:true`, synthèse « Ce que tu sais faire maintenant ».
- Identifiants : capsules `P51a` (P, année, chapitre, lettre), questions `P51aq1`, exercices `P51a_xxx`. Le `sec` d’une capsule renvoie à la section du cours Word (« 3.5 »).
- Les exercices du cours Word et leurs corrigés ne sont pas recopiés : les exercices de la plateforme sont nouveaux, avec des valeurs propres à chaque élève (`vx`).
- Deux capsules du même cours complètent le chapitre 2.8 d’Électricité 4e (commun EQEM et EQMM) : `h6` (voyants, boutons, couleurs IEC 60204-1) et `h7` (éclairage, câbles selon l’environnement).

## Le cours de Traitement de problème technique 5e et 6e EQMM (mécaniciens)

- Source : « Cours de mécanique — théorie » 5e (fascicules UAA2, UAA3, UAA4, UAA5 : chapitres 2.1 à 2.12) et 6e (fascicule UAA6 : chapitres 5.1 à 5.7), PDF de P. Dachelet.
- **Répartition par année** : `5eqmm-tpt` = UAA2 et UAA3 (chapitres 2.1 à 2.6 du cours, 6 chapitres) ; `6eqmm-tpt` = UAA4, UAA5 et UAA6 (2.7, 2.8, 2.9, 5.6 · 2.10, 2.11, 2.12 · 5.1 à 5.5, 5.7 : 13 chapitres).
- Fichiers : `js/tptm.js` (plans `TPM5_PLAN` / `TPM6_PLAN` : `[titre, sous-titre, UAA, chapitre du cours]`, formulaire, `defTPM`, raccourcis `tmDrill`, `tmSort`, `tmOrder`, `tmF`), `js/tptm-5.js`, `js/tptm-6.js`. Les petits outils (`tpGoal`, `tpVig`…) sont ceux de `js/tpt.js`.
- Capsule `U55c` « La force en décanewton (daN) » (2.5.2) : F (daN) = p (bar) × S (cm²). Le PDF du cours des mécaniciens a la même matière en page « 97 bis » (fin de 2.5.2, ajoutée le 16 décembre 2026 ; numérotation des autres pages inchangée, 245 pages). Les PDF de ce cours et de celui des électriciens sont trop lourds pour le connecteur Drive (10 Mo) : on les remplace par le dossier Google Drive synchronisé de l'ordinateur de Philippe (G:\Mon Drive\uaa 5q em mm 27\…), ce qui garde le même fichier et le même lien.
- `defTPM(année, n, {Q, caps, prereq})` : clé `51.n` en 5e, `61.n` en 6e (affichée `n`), `noEval:true`.
- Identifiants : capsules `U51a`, questions `U51aq1`, exercices `U51a_…`. Les chapitres 2.7 à 2.12, passés en 6e, **gardent leurs identifiants** `U57a` à `U512b` (ne pas les renommer : la progression des élèves y est attachée).
- Vidéos : une par chapitre, sur la capsule clé (`videos/u51-…` à `u67-…`), scénarios dans `videos/outils/gen_tptm.py`. Le titre de chapitre et l’année sont dessinés dans l’image : si un chapitre change de numéro ou d’année, régénère le scénario, vide `/tmp/videos-build/<id>`, relance `build.sh` avec les mêmes voix et augmente la version dans `capVideo`.

## Les bilans en ligne (évaluations verrouillées)

- **Le contenu d'un bilan n'est jamais dans le dépôt** : énoncés, valeurs et réponses sont sur le serveur (`bilan:<id>` dans le Google Sheet), comme les évaluations formatives. Le code public ne contient que l'affichage (`js/bilan.js`) et les dessins (`js/schemas.js`).
- **Déposer ou remplacer un bilan** : le coordinateur, connecté à la plateforme, envoie la définition avec `API.call('bilanSet', {def})` (depuis la console de son navigateur, ou par Claude dans Chrome). `def` = `{ id, course, titre, sous, consignes, ex:[{ part, enonce, scenes:[{type,p}], tokens:[…], place:{emplacement:indexDuToken}, res:[{lbl, unit, ans, tol}], pts }] }`. Garde la définition hors du dépôt.
- **Déroulement** : l'élève voit le bilan verrouillé (🔒) dans la page du cours ; le prof le déverrouille pour sa classe dans Suivi ; l'élève remplit sa copie (enregistrée au fur et à mesure, document `bilanrep:<id>|<mail>`) et la remet ; le prof corrige (points proposés : dessin juste = 1, chaque résultat juste = 1) et publie ; l'élève voit alors sa note et la correction. **Rendre une copie** (Suivi, toutes les évaluations) : « ↺ Rendre » par élève ou « ↺ Rendre N copies » pour la classe (`bilanNoter` avec `rouvrir`) ; l'évaluation est déverrouillée pour la classe si besoin. L'élève retrouve ses réponses, les améliore et remet à nouveau ; sa copie repasse « à corriger » (`bilACorriger` : remise après la dernière correction) et n'est pas publiée par « Publier N » tant qu'elle n'est pas recorrigée.
- **Dessins à compléter** (`js/schemas.js`) : `SCENES` (roues de friction, poulies, cônes, chaîne, engrenages, vis sans fin, leviers, plan incliné, treuil) portent des emplacements numérotés, sans aucune valeur. `mountPlaceW(box, key, {scenes, tokens, place})` en fait un exercice d'entraînement corrigé tout de suite.
- **Formatives en ligne** (Électricité 4e, 2.1 à 2.10 sauf 2.3) : même moteur, `def.kind:'formative'`, `def.ch:'2.x'`, id `f4e-2-x`. Une question est `kind:'texte'` (réponse ouverte notée par le prof, corrigé `cor` montré au prof, puis à l'élève après publication) ou un calcul (`res` autocorrigés, `pts` répartis). Une question peut aussi être `kind:'choix'` (choisir le bon schéma, autocorrigé) : `choix:[{type:'circuit', p:{…}}, …]` (dessin `circuitSVG` de `js/schemas.js` : côtés `g`, `h`, `d`, `b`, `par`, `ouvert`), bonne réponse dans `place:{c:index}` (retirée par le serveur comme les emplacements des dessins, aucun changement serveur), réponse de l'élève dans `d.pl.c` ; ordre des propositions tiré au sort pour chaque élève. L'élève ne voit une formative que quand elle est ouverte. Le carnet de cotes reprend la note publiée dans la colonne `F2.x`.
- **Sorties de page** : pendant une copie ouverte, quitter l'onglet, l'application ou le plein écran est noté (`bilanSave` avec `sortie`) ; le prof le voit en rouge dans Suivi (« Évaluations en ligne », relu toutes les 30 s) et dans la copie. On ne peut pas empêcher un élève de quitter la page : on le note, sans effacer sa copie.
- **Colonne « Capsules »** du carnet : `{caps:[de, à], src:'capsules'}`, moyenne des notes formatives des capsules faites de ces chapitres (une capsule pas faite ne compte pas : chacun avance à son rythme ; aucune capsule faite = pas de note), sur 10, ramenée au total choisi.
- **Mécanique 4e** : `js/meca4-ent.js` construit les exercices du bilan (`BILEX`) et les met en entraînement, avec des valeurs propres à chaque élève, dans la capsule « Comme au bilan » des chapitres 6, 7 et 9 (`M6z`, `M7z`, `M9z`). Les valeurs du bilan n'y figurent pas.

## Les personnes extérieures (invitations)

- Profs d'autres écoles, maîtres de stage, invités : le coordinateur crée une invitation dans **Accès** (`invitesCard`, actions `inviteSet` / `inviteDel`). La personne entre avec un lien personnel `#invite=<code>` ; le serveur ne garde que la signature du code (`inviteLogin` le change en jeton au nom `invite:<id>`).
- Rôle `invite` : **consultation seule** (cours, capsules, outils, Bibliothèque élèves), progression propre (`saveMyProg`). Aucune donnée d'élève, de cote ni de stage ; toute autre action est refusée par le serveur (`INVITE_OK`). Désactivée, supprimée ou expirée : accès fermé tout de suite.
- Côté client : `isInvite()`. Les apps séparées s'ouvrent sans connexion automatique pour un invité.

## L'Atelier de dessin technique (Logan Degossely)

- Outil `outils/atelier-dessin/` (modules ES, sans compilation). Il charge `js/config.js`, `js/api-core.js` et `js/api.js` de la plateforme : même adresse, donc même connexion (jeton « plateforme-jeton »). Bouton « Se connecter » s'il est ouvert seul.
- `js/plateforme.js` de l'atelier : connecté, chaque planche est enregistrée en ligne (`dessinListe`, `dessinGet`, `dessinPut`, `dessinDel`), retrouvée sur un autre appareil ; sur un ordinateur partagé, les planches d'un autre compte sont mises de côté (`archive.<adresse>`). Les planches vont dans l'onglet « dessins » du Sheet (`deps.dessins`, `Code.gs`), le résumé (exercice, meilleur score, note d'examen) dans `dessinres:<adresse>`.
- Côté prof (`js/dessins.js`) : colonne « Dessin » du carnet (cours de type mécanique : un exercice, une série ou un examen ; `e.dessin`, sur 100 à l'origine), planches dans le parcours de l'élève, « Voir » ouvre une copie dans l'atelier (`#/dessin/voir/<adresse>/<planche>`, `dessinVoir`).
- Le score vient de la correction automatique de l'atelier, calculée dans le navigateur de l'élève.
- **Vues incomplètes à terminer** (1re série du cahier) : les vues à construire ne sont plus données par leur contour en trait fort mais par leurs 4 coins en trait fin (`donne: 'coins'`, posé dans `js/dao/cahier.js` à la place de `'contour'`) : l'élève construit toute la vue, contour compris, et le contour est corrigé. Les planches déjà commencées gardent leur contour.
- **Rectangle capable** (2e série) : avant de dessiner, l'élève place la vue manquante en complétant la formule du bandeau (`formPlace`, `exo.place = {vue, essais, ok}`) : vue de gauche `X = X face + L + e = …`, largeur P × hauteur H ; vue de dessus `Y (haut) = Y bas de la face − e′ = …`, largeur L × profondeur P. La feuille reste bloquée tant que ce n'est pas juste (la fenêtre Pièce reste utilisable) ; juste : les 4 coins de la vue apparaissent. Note : 80 % le dessin, 20 % le placement (20 au premier essai, 5 de moins par essai raté, `notePlace`).
- **Arête repérée en orange** (`pc.arete`, exercices « compléter ») : l'élève ne trace pas un deuxième trait, il change le type du trait existant (fort ou interrompu, même donné) en Repère (B). La correction (`solutionCompleter`) remplace le trait fort par le repère à cet endroit (`horsDe`) ; un trait donné passé en Repère compte comme travail de l'élève ; l'ancienne façon (repère par-dessus le fort) reste juste.
- **Corriger / Reprendre** : après une correction, le bouton devient « ↺ Reprendre » (efface la correction) ; chaque correction compte un essai (`exo.essais`, gardé avec la planche). « Voir la solution » n'est montré qu'aux profs (`estProf()`, `js/plateforme.js` ; attribut `data-prof`).
- **Retouche de la cotation des perspectives** (profs) : bouton « ✎ Cotes » de la fenêtre Pièce (tous les types de pièces, `brutPerspective`), éditeur `js/vues/retouche.js` ; si le serveur refuse, la retouche reste en brouillon sur l’appareil (`atelier.cotes-brouillon.<id>`) et le message dit pourquoi. « Enregistrer pour tous » : action serveur `cotesSet` (`cotes:<id pièce>`, `{objs}` ou `{auto:1}`) ; chaque atelier relit `cotesGet` au démarrage et toutes les 90 s, par-dessus la copie figée `retouches-data.js`.
- **Éditeur de cotes** (`js/vues/retouche.js`) : la pièce se tourne de l'angle voulu autour de la verticale (curseur 0 à 359°, ⟲ ⟳ de 15°, case en degrés ; pièces à 3 profils, anciens profils, solides ; pas les pièces de révolution). Un quart de tour garde le dessin exact (`tournerPiece` de `js/dao/orientation.js`) ; un autre angle est dessiné par `svgLibre` (`js/dao/perspective.js`) à partir des arêtes vues depuis cette direction (`geo3D(pc, a)` : `aretesVue` de `prisme.js`, `segmentsVus` de `solide.js`). « Élèves : comme ici » publie l'orientation (objet marque `{t:'x', orient:q, ang:a}` dans la liste ; la flèche VF garde la vraie face avant). Les cotes sont en 3D, en coordonnées de la pièce d'origine, dessinées par `projection(rot)` (`g = {A, B, ax, D, od, mt?}`, renvoi `g = {c, dq}`, angle `g = {c, p1, p2}`) et se redessinent dans chaque orientation (`vueObjet`, `js/dao/retouches.js`) ; un objet sans `g` ne se montre que dans l'orientation où il a été posé (`oa` en degrés, ou `oq` en quarts de tour). La géométrie 3D vue (sommets, arêtes, cercles, matière) vient de `geo3D` ; celle des solides est gardée sur l'appareil pour chaque angle (`atelier.geo2.*`, `atelier.iso.*`) : quelques secondes la première fois. Outils : « + Cote » (deux éléments, mode qui reste actif), « + Arête » (un clic : sa longueur ; sur un trou : son renvoi), « + Chaîne » (points à la suite, même ligne ; Entrée : fini), « Encombrement », « Trous » (renvoi et position), « Ranger » (chaque ligne de cote hors de la pièce, tous les 7 mm, côté et arête de départ choisis pour ne pas être cachés ni se chevaucher). Les anciennes cotes 2D sont reprises en 3D à l'ouverture quand leurs points tombent sur la pièce. Aussi : fusionner / aligner / scinder, angle, renvois, flèche VF déplaçable (`t:'v'`), aimant 7 mm, zoom, « Vérifier » (chiffre ≠ mesure, doublons, chevauchements, chiffre sur la pièce, encombrement, trous sans renvoi). Le serveur garde les objets tels quels (types `q`, `r`, `x`, `a`, `v`) : rien à redéployer pour la 3D ni l'orientation.

## Les notes des applications dans le carnet (en direct)

- Bouton « + Note d'une application » du carnet (`js/appnotes.js`) : **Dossier TP** (la correction publiée d'un TP, ou la moyenne des TP remis pendant la période), **Banc de câblage** (un ou plusieurs défis : réussi = 100 %, essayé sans réussir = 0, pannes = note /20), **Labo Arduino** (un ou plusieurs défis : réussi = 100 %, essayé sans réussir = 0 ; même lecture que le Banc, `profDonnees`) et **Atelier de dessin** (`js/dessins.js`). Colonne `e.app = {a, k, id|ids}`, sur 100 à l'origine.
- Le navigateur du prof lit les apps lui-même : `ssoTicket` → action `sso` de l'app (clé de l'app) → `profEleves` (Dossier TP) ou `profDonnees` (Banc). Rien n'est recopié sur le serveur de la plateforme ; relu à l'ouverture du carnet puis chaque minute (`AN_FRAIS`). Atelier : action `dessinRes`.
- **Poids des défis** (Banc, Labo) : chaque défi pèse ses points (Banc : `bancPoids`, 1 + liaisons à câbler / 4 au demi-point, niveau 2 ×1,25, niveau 3 ×1,5, QCM de fiche 1, pannes 4 × note/20 ; la liste `EX` du Banc est lue dans l'app publiée ; Labo : le niveau du défi). La formule est la même dans le Banc (`bancPoids` de son `index.html`) : à garder identique. Une colonne peut être `k:'defi'` (un défi), `k:'liste'` (défis cochés, moyenne pondérée ; `perso[mail]` = liste propre à un élève, bouton « Défis par élève ») ou `k:'periode'` (les défis essayés pendant la période, chacun cote les siens). Au moment de l'ajout, la colonne peut être copiée dans d'autres classes du prof.
- **Onglet « Apps »** (`js/apps-resume.js`, vue prof) : un onglet par app (Banc, Labo, Dossier TP, Atelier de dessin), tri par classe de la plateforme (l'adresse de l'élève fait le lien avec l'app), détail par élève cliquable, points et note réglables (points pour avoir le maximum, note sur…), copie du tableau.
- **Classes et comptes des apps** : ils viennent de la plateforme (action `annuaire`, voir « Les apps dans la plateforme »). L'onglet Apps montre aussi les classes saisies dans l'app pour des personnes extérieures (ex. « Temps T »). Le bouton « Ajouter les classes de la plateforme dans l'app » (`resSynchro`) ne s'affiche plus quand l'app lit les comptes de la plateforme (`plateforme:true` dans `profDonnees`).
- La grille de Dossier TP est recopiée dans `DOSSIER_GRILLE` : à tenir à jour si elle change dans `apps/dossier-tp/correction.js`.

## Les apps dans la plateforme (Banc de câblage, Labo Arduino, Dossier TP)

- **Où** : `apps/banc/`, `apps/arduino/`, `apps/dossier-tp/`, servies à la même adresse que la plateforme (`…/plateforme/apps/banc/`). Une seule app à installer : la plateforme (les apps n'ont plus leur propre service worker ni leur manifeste).
- **Leurs données ne bougent pas** : chaque app garde son serveur (Apps Script + Google Sheet sur le compte de l'école d'Olivier) : résultats, journal, dossiers, corrections, catalogue, exercices. Le code de ces serveurs est dans `apps-script/banc/`, `apps-script/arduino/`, `apps-script/dossier-tp/` ; Olivier le recolle dans le script du Google Sheet de l'app et redéploie (« Gérer les déploiements › Nouvelle version », pour chaque déploiement de l'app). Comme pour `apps-script/donnees/`, demande-lui avant d'y toucher.
- **Une seule liste de comptes** : profs, coordinateur, élèves avec leur classe et leur groupe de CT, profs de chaque classe et adresses bloquées sont tenus par la plateforme. Le script de chaque app les lit avec l'action `annuaire` (sans jeton, avec la clé de l'app : propriété `PLATEFORME_CLE` du script de l'app, donnée par `clesApps()` dans `apps-script/donnees/Code.gs`), et les garde 5 minutes en cache. Coordinateur = administrateur de l'app ; prof de la plateforme = prof de l'app. Les onglets Profs, Classes et Autorisés du Sheet d'une app ne servent plus qu'aux personnes extérieures à l'école (et à la case « voit les solutions » d'un élève). La classe d'un élève de la plateforme se change dans la plateforme (Suivi), son accès se ferme dans Accès (bloquer).
- **Connexion** : la plateforme ouvre l'app avec un ticket (`#pt=`, `ssoTicket`), comme avant. Ouverte seule, l'app le demande elle-même si la plateforme est connectée dans ce navigateur : `apps/commun/pont.js`, chargé en premier dans chaque app (`data-app`, `data-compte`).
- **Anciennes adresses** (`olivier7887.github.io/banc-de-cablage/`, `…/Labo-Arduino/`, `…/dossier-tp/`) : une page de déménagement emporte ce que le navigateur gardait pour l'app (clés `banc-…`, `labo-…`, `tp3pelec:…`) dans `#migrer=…`, reprise une seule fois par `pont.js` sans rien écraser. La dernière version autonome de chaque app (pour une autre école) est gardée dans ces dépôts, étiquette `autonome-2026-12`.
- **Modifier une app** : comme le reste (branche puis *pull request*). Le Banc et le Labo restent des fichiers uniques (`index.html`) ; `bancPoids` du Banc doit rester identique à celui de `js/appnotes.js`.

## Les horaires (PDF)

- `js/horaires.js` : un PDF par classe (ou groupe de CT) et un par prof. Carte « Horaires » en haut de l'Agenda (profs) ; bouton « 🗓 Mon horaire » sur l'accueil de l'élève, et carte à déplier en haut de « Mes cours » (`horaireCours`, PDF dans la page ; « Ouvrir » seulement quand le navigateur n'affiche pas les PDF, `navigator.pdfViewerEnabled===false`).
- Serveur : `horaireSet` / `horaireGet` / `horaireDel`, méta `horaires` = `{'classe:<id>'|'prof:<adresse>': {nom, taille, n, maj, par}}`, PDF en base64 découpé dans l'onglet « dessins » (`hor:<cible>:<k>`, 40 000 caractères ; jamais de suppression de ligne, les morceaux en trop sont vidés). 1,5 Mo au plus.
- Droits : un prof voit tout ; un élève seulement sa classe et son groupe de CT (`horVisible`).
- **3QEM, horaire par combinaison** : cible `classe:<groupe TP>+<groupe CT>` (ex. `classe:3qem1+3qemct1`, lignes `horCombis()`), déposée par un prof de l'un des deux groupes. Quand elle existe, l'élève ne voit qu'elle (`horDeLEleve`), à la place des horaires de son groupe de TP et de son groupe de CT. Dépôt : l'horaire d'une classe par un prof de cette classe ou le coordinateur, l'horaire d'un prof par lui-même ou le coordinateur.

## Les rapports de TP (4e)

- `js/rapports.js` : les trois feuilles papier de l'atelier (rapport de travail, fiche de fabrication, fiche de dépannage), définies dans `RAP_TYPES` (titres et points repris des documents de l'atelier). Cours concernés : les TP de 4e (`RAP_COURS`). L'élève les ouvre depuis la carte du cours de TP (ou la page TP électricité) ; le prof dans Suivi (carte « Rapports de TP »).
- Serveur : `rapportSave` (remise), `rapportJoindre` / `rapportJoint` (annexes découpées en morceaux de 40 000 caractères), `rapportProf`, `rapportNoter` (remarques, NA/EV/ATT par objectif, critères, total /100, publication, « rendre à l'élève »). Textes et annexes dans l'onglet « dessins », résumé dans `rapres:<adresse>`. Carnet : « + Note d'une application » › Rapports de TP.
- Annexes : dessin 3 vues de l'Atelier (`#/dessin/rapport/<id>/<titre>` : planche vierge liée au rapport, bouton « Joindre au rapport », SVG autonome), capture du Banc de câblage (ouvert avec `&rapport`, bouton « Joindre au rapport de TP » dans sa capture, JPEG), photo. Les deux apps envoient l'image par `postMessage` `{src, type:'joindre', t, data}`.

## La GMAO (pannes sur les machines des ateliers)

- **Principe** : chaque machine des ateliers a une carte relais Waveshare (8, 16, 30 ou 32 relais, Modbus RTU dans TCP ou Modbus TCP). Un contact NF en série (coupure) ou NO en parallèle (court-circuit) crée la panne quand le relais est excité ; relais au repos = machine normale. Jamais dans un circuit de sécurité.
- **Fichiers** : `js/gmao.js` (onglet prof « Pannes » : tableau de bord, répartition, historique, machines et pannes ; onglet élève « Maintenance » : ordre de travail et bon d'intervention), bloc « GMAO » de `Api.gs`, agent du PC de l'atelier dans `agent-atelier/` (Node, sans dépendance, mode d'emploi `LISEZMOI.md`).
- **Données** : `gmao:cfg` (ateliers, machines : poste, IP, port, protocole, nombre de relais), `gmao:cat:<machine>` (catalogue : relais, ce qu'il coupe, type `nf`/`no`/`int`, symptôme, organe à trouver, niveau 1 à 3), `gmao:rep:<classe>` (élèves par poste, 2 au plus), `gmao:ot:<n>` (ordres de travail), `gmao:test` (pannes de test).
- **Déroulement** : le prof place les élèves (`gmaoRepSet`), lance (`gmaoLancer` : une panne au hasard par poste occupé, pas une panne déjà eue par ces élèves tant qu'il en reste) ; l'élève voit le symptôme, jamais l'organe ; il désigne l'organe (`gmaoDiag`) : juste = panne levée, relais au repos, le prof est prévenu (`vu:false`) ; puis il clôture avec son compte rendu (`gmaoClore`).
- **Chemin léger** : l'agent (`a:'agent'`, clé `AGENT_KEY` des propriétés du script, créée par `cleAgent()` dans `Code.gs`) et les navigateurs (`a:'gmaoRev'`, toutes les 8 à 15 s) passent **sans verrou et sans lire le Google Sheet** : les ordres des cartes (`GMAO_cmd`) et l'état de l'agent (`GMAO_agent`) sont dans les propriétés du script (`deps.live`). `gmLive()` recalcule les ordres après chaque changement. Ne pas faire passer ces appels par `handle` côté Apps Script.

## L'historique des versions (Olivier seul)

- Onglet « Historique » (`js/historique.js`) : chaque commit de `main` lu dans l'API publique de GitHub, avec qui (auteur de la pull request, sinon le compte qui a envoyé), quoi (message, fichiers avec un nom parlant dans `histFichier`) et quand. Les pull requests ouvertes sont en tête.
- Visible seulement pour le compte dont l'empreinte SHA-256 est `HIST_OWNER` (pas d'adresse en clair dans le dépôt). Un nouveau fichier important : ajoute son nom parlant dans `histFichier`.

## Règles de rédaction

- **Langue** : français de Belgique. Écris « septante » et « nonante », pas « soixante-dix » ni « quatre-vingt-dix ».
- **Ton** : on tutoie l'élève. Phrases courtes, vocabulaire du métier, toujours un exemple concret d'atelier.
- **Source** : le contenu vient du cours PDF du prof. Ne pas inventer de normes ni de valeurs. En cas de doute, demande.
- **Évaluations** : les questions de la plateforme ne sont **pas** celles de l'évaluation formative ; ne recopie jamais l'évaluation ni son corrigé.
- **Chiffres** : virgule décimale (230,5 V) et unités SI, avec une espace avant l'unité.

## Vérifier avant la pull request

1. `node tests/api.test.js` doit afficher uniquement des « ✓ ». C'est indispensable si `apps-script/` a changé ; dans ce cas, recopie aussi `apps-script/donnees/Api.gs` dans `js/api-core.js`.
2. Lancer un serveur local : `python3 -m http.server 8765`, à la racine du dépôt.
3. Le site appelle le vrai serveur. Pour tester sans lui, ouvre la page avec Playwright en remplaçant `API_URL` par `''` dans `js/config.js` au chargement (`page.route('**/js/config.js*', …)`) : l'app passe alors en **mode test local** (données dans le navigateur ; `API.loginLocal('prenom.nom.student@elmarche.be')` pour se connecter).
4. Ouvre chaque nouvelle capsule et réussis chaque exercice. Vérifie qu'aucune erreur n'apparaît dans la console et que la page ne déborde pas sur téléphone (390 px de large).

## Limites actuelles (à savoir avant de promettre quelque chose)

- **Cours interactifs** : Électricité 4e, Électricité 3QEM, Mécanique 4e, Mécanique 3TT, Laboratoire 3TT et Traitement de problème technique 5e-6e EQEM et EQMM. Ajouter un autre cours (TP, 5e-6e mécaniciens…) suit « Les cours interactifs » ; demande d'abord l'accord d'Olivier.
- **Taille de la progression** : tout ce qu'un élève fait est enregistré dans un seul document, limité à 45 000 caractères par le serveur. Les cases du tableau en quatre colonnes sont limitées à 250 caractères pour cette raison.
- **Les PDF des cours** sont sur Google Drive (liens dans `js/config.js` ou réglés dans Bibliothèque) ; ils ne vont pas dans le dépôt.
- **Classes ajoutées** (ex. Temps T) : le coordinateur les crée dans Accès (`classesPersoCard`, action `setClassesPerso`, document `classesPerso` = `[{id:'x-…', nom, modele}]`). Avec un `modele`, la classe reprend les cours de cette classe ; sans, elle reçoit le cours générique `outils-apps` (« Outils et apps », `statut:'outils'`, ouvre l'onglet Outils) : on peut alors lui attribuer un prof, la suivre et tenir son carnet avec les notes des apps. Bouton « Inscrire ses élèves du Banc et du Labo » : action `inscrireEleves` (élèves que les apps rangent déjà sous ce nom de classe). Le client les ajoute à `CLASSES` au démarrage (`appliquerClassesPerso`) ; le serveur les accepte partout où une classe est vérifiée (`classesEleve()`), et l'annuaire les envoie aux apps.
- **3QEM** : la classe de l'élève est son groupe de TP (`3qem1` à `3qem3`). Les cours techniques sont donnés aux groupes de CT (`3qemct1`, `3qemct2`), dans lesquels un prof place les élèves.
- **Les apps** (Banc de câblage, Dossier TP, Labo Arduino) sont dans ce dépôt, dans `apps/` : voir « Les apps dans la plateforme ».
- **Ouverture dans la plateforme** : `APPS` (`js/pages.js`). Avec `panel:true`, l'app s'ouvre dans un panneau plein écran (`openPanel`), sinon dans un nouvel onglet. Les trois apps ont `panel:true` : chacune sait qu'elle est dans la plateforme (`#plateforme&embed` : pas de bouton « ← Plateforme »). Le Banc et le Labo Arduino ouvrent un défi précis (`#defi=…`) et signalent leurs défis réussis (`postMessage` `{src, type:'reussi', k, complet, titre}` vers `https://isr-maintenance.github.io`) ; le Dossier TP n'a pas de défis. Les outils de la plateforme (`outils/…` : Lois de base, Simulateur PLC) s'ouvrent aussi dans le panneau.


## Le cours de Laboratoire 3TT (sciences industrielles, Logan Degossely)

- Cours interactif `3tt-labo` (accord d'Olivier donné, janvier 2027) : `js/labo3tt.js` (plan `LB_PLAN`, `COURSE_PLANS['3tt-labo']`, `defLB(n,…)` clé `31.n` affichée `n`, styles, outils communs) et un fichier par labo (`js/labo3tt-1.js` = labo 1). Démarche de chaque labo : situation → rappels du cours d'électricité de 3TT (Classroom de Baptiste Renard : Monde 1 le courant, Monde 2 la tension) → hypothèse verrouillée (`DR().L1hyp`) → expériences sur le simulateur de circuits → enquête → rapport.
- **Labo 1, la guirlande en panne** (pile 9 V, 470 Ω, trois LED en série) : capsules `L1a` à `L1h`, questions `L1aq1`…, exercices `L1r1`…`L1r3` (rappels), `L1hyp`, `L1mont` (montage vérifié en direct, `lbVerifGuirlande`), `L1mes` (référence), `L1coupe` / `L1coupeR` (LED 2 puis résistance coupées), `L1enq` + `L1ctl` (enquête), `L1rap` (rapport remis). Couleur des LED propre à chaque élève (`vx('L1coul')`) ; valeurs attendues calculées par `lbAttendu` (seuils des LED du simulateur).
- **Simulateur dans une capsule** : `lbSimu(box, {labo, surEtat})` ouvre `outils/simulateur-circuits/index.html#labo=<id>` dans un cadre. Mode labo du simulateur : circuits gardés à part (`simu-labo.<id>.`), valeurs lues seulement sur les appareils posés, palette simple ; messages `postMessage` (même adresse) : le simulateur envoie `{src:'simu-circuits', type:'etat', id, comps:[{t, val, coul, u, i…}]}`, la capsule envoie `{src:'labo', type:'charger'|'reparer'}`. Enquête : `lbGuirlandeEnquete` (éléments et fils verrouillés, `verrou`, `fv`), panne cachée (`coupe` + `cache`) tirée au sort par élève (`vx('L1enq')`).
- **Rapport** : `outils/labo3tt-rapport1.html`, dans la capsule `L1h` (cadre à hauteur automatique). La capsule y recopie l'hypothèse et les mesures (message `remplir`, sans écraser ce que l'élève a écrit) ; remise avec `rapportSave` (id `labo-guirlande`), prof : onglet « Rapports reçus » dans le même cadre (`rapportProf`, note /20, `rapportNoter`). Brouillon sur l'appareil (`labo-guirlande.v1`). Pas encore dans Suivi › Rapports ni dans le carnet (accord d'Olivier). L'exemple de rapport ne porte jamais sur la guirlande.
- Vidéos : `videos/l31a-guirlande` (situation) et `videos/l31b-mesurer` (rappels), scénarios dans `videos/outils/gen_labo3tt.py`, voix Kokoro faites dans la session.
- Nouveau labo : une ligne dans `LB_PLAN`, un fichier `js/labo3tt-N.js` (à brancher dans `index.html` et `sw.js`), préfixe `LN`.

## Le Simulateur de circuits (Logan Degossely)

- Dossier `outils/simulateur-circuits/` (modules ES, sans compilation), carte `circuits` de `MODULES` (onglet Outils, ouvert à tous). Repris de l'appli « Révisions » de Logan : `js/simu/moteur.js` (calcul en courant continu : analyse nodale, diodes par itération, utilisable seul avec `resoudre(circuit)`), `js/vues/simulateur.js` (éditeur SVG, `vueSimulateur(el)`), petits fichiers d'adaptation (`utils.js`, `store.js`, `matieres.js`, `circuit.js`, `icones.js`). Garder la mention d'auteur en tête des fichiers.
- Adapté au secondaire : palette « Simple · 3e-4e » (pile, résistance, lampe, interrupteur, LED, ampèremètre, voltmètre ; `SIMPLE`) ou « Complet · 5e-6e » (+ générateur réglable, source de courant, diode, Zener, masse), choix gardé sur l'appareil (`simu-circuits.simu.niveau`) ; tensions affichées en V (0,6 V plutôt que 600 mV) ; conseils en phrases simples (`conseils()` : circuit ouvert, voltmètre en série, ampèremètre en parallèle, LED ou diode sans résistance, LED au-delà de 30 mA, lampe surchargée) ; bouton « ✓ Terminer le fil » pour les écrans tactiles ; grille mise en cache.
- **Moteur réglé pour les circuits coupés** (janvier 2027) : fil 1e-3 Ω, diode bloquée en inverse `GOFF` 1 GΩ, diode sous son seuil `GOFF_D` 100 kΩ, fuite `GMIN` 1e-11 S. Une LED coupée donne 9 V à ses bornes et 0 V ailleurs (avant : 7,2 V, précision des nombres dépassée). À revérifier avec de vrais voltmètres posés si on retouche ces valeurs.
- Pas d'exemples tout faits (ceux de l'appli d'origine venaient du bachelier, retirés à la demande de Logan).
- Circuits enregistrés sur l'appareil (`localStorage`, clés `simu-circuits.`). Format d'un circuit : `{id, nom, comps:[{id, t, x, y, rot, val, nom…}], fils:[[x1,y1,x2,y2]…]}` (carreaux de 24 px). Il sert aux manipulations du cours Laboratoire de 3TT (mode labo : voir ce cours). Un élément se coupe et se répare (`coupe`, bouton « ✂ Couper »).

## Le Simulateur PLC (Philippe Dachelet)

- **Fichier unique** : `outils/simulateur-plc.html` (HTML, CSS et script dans le même fichier). Il s'ouvre dans le panneau de la plateforme depuis Outils (carte `plc` de `MODULES`, `js/pages.js`). Auteur : Philippe Dachelet.
- **Ce fichier est la version de référence.** On ne repart jamais d'une ancienne copie (page Claude, fichier local) : on écraserait les changements publiés depuis. Ajoute toujours dans le fichier du dépôt.
- **Publier** : comme le reste, une branche puis une *pull request* vers `main`, que tu fusionnes toi-même une fois les vérifications faites. Une fois fusionné, l'exercice est en ligne pour tout le monde une ou deux minutes plus tard. Rien à changer dans `sw.js` ni dans `apps-script/`.

**Ajouter un exercice** (ce qu'il faut toucher, tout dans `outils/simulateur-plc.html`) :
1. **Le programme** : une entrée dans `PRESETS`, `clé:['Titre affiché', () => ({ ...io(entrées, sorties, 'scène'), rungs:[…] })]`.
   - `io` : jusqu'à 8 entrées `{n:'Nom', m:1}` (`m:1` = bouton poussoir, `m:0` = interrupteur ou capteur) et 8 sorties `{n:'Nom', c:'g'}` (couleur `g` vert, `o` orange, `r` rouge, `b` bleu, `w` blanc).
   - Un réseau : `R('Commentaire', ['ligne 1', 'ligne 2'…], ['ligne,colonne'…])`. Chaque ligne a **7 cases** séparées par une espace : `-` vide, `W` fil, `NO:I0.0`, `NC:I0.1`, `P:` / `N:` fronts, `Q:Q0.0`, `S:` / `R:` mise à 1 / à 0, `TON:T0:5000` (ms), `TOF:`, `CTU:C0:5`, `CMP:AIW0:<:20`, `PID:AIW0:AIW1:3:8:0.5` (mesure, consigne, Kp, Ti en s, Td en s). La bobine est en 7e case. Le 3e argument liste les liaisons verticales (`'0,0'` : case colonne 0 de la ligne 0 reliée à la ligne du dessous).
   - Adresses : I0.0–I1.7, Q0.0–Q0.7, M0–M15, T0–T15, C0–C7, AIW0–AIW1, AQW0.
2. **L'explication** : une entrée `clé:{h:`<p>…</p>`}` dans `EX` (même clé). Sans elle, la zone « Explication de l'exemple » reste vide.
3. **En option** : le GRAFCET (`GRAF[clé]` avec `GF([étapes], [transitions])`, et `GNOTE[clé]`), un pupitre (`PUP[clé]`).
4. **Une nouvelle maquette** (seulement si aucune scène de `SCN` ne convient) : une entrée dans `SCN`, son animation dans `stepScene` et `drawScene` (`if(S=='clé'){…}`), ses boutons dans `renderPC`. C'est la partie la plus lourde : réutilise une scène existante quand c'est possible.

**Vérifier** : serveur local (`python3 -m http.server 8765`), ouvrir `outils/simulateur-plc.html`, choisir le nouvel exemple, passer en RUN, actionner les entrées et voir la maquette réagir, sans erreur dans la console, aussi à 390 px de large. Recharger aussi les anciens exemples : aucun ne doit être cassé.

## Déposer le PDF d'un cours (profs)

Les PDF ne vont jamais dans ce dépôt. Ils vont dans le dossier Google Drive **Cours** d'Olivier, partagé en Éditeur avec les profs (il apparaît dans « Partagés avec moi ») : https://drive.google.com/drive/folders/1l2d0A9bqAI-9klFyZh0m2rtmpJhbl9Xn

1. **Vérifie le PDF** : aucun nom d'élève, aucune cote, aucune adresse. Les corrigés et les évaluations formatives vont dans des PDF séparés, jamais dans la version élèves.
2. **Nomme-le** comme ceux d'Olivier, sans accents ni espaces : `Cours_Matiere_4e_eleves.pdf`, `Cours_Matiere_4e_PROF_avec_corriges.pdf`, `Cours_Matiere_4e_evaluations_formatives_PROF.pdf` (par exemple `Cours_Mecanique_4e_eleves.pdf`).
3. **Dépose-le** dans le dossier Cours, avec le navigateur du prof (Claude dans Chrome). Si tu ne peux pas envoyer le fichier toi-même, demande au prof de le glisser dans le dossier, puis continue.
4. **Partage** : la version élèves en lecture pour toute l'école (Accès général : ELMA, lecteur), comme `Cours_Electricite_4e_eleves.pdf`. Les versions PROF gardent seulement l'accès du dossier (les profs) : n'y touche pas.
5. **Lie la version élèves à la plateforme** : connecté avec le compte du prof, onglet **Bibliothèque** (vue prof), ajoute le lien Drive au bon cours. Ce lien est enregistré sur le serveur : rien à changer dans le dépôt pour cette étape.
6. **Ne supprime ni ne modifie** aucun autre fichier du dossier Cours.
7. Pour des chapitres interactifs ensuite, suis « Ajouter un chapitre » (branche et pull request), en tenant compte des « Limites actuelles ».

## Compétences du carnet (`js/competences.js`)

- Cabanga a 5 compétences par cours (C1 à C5) ; `COMP_DEF` les décrit (cours de 3e et CT élec 4EQMM), avec leur poids. Les capsules et chapitres sont rangés par compétence dans `CH_COMP` / `CAP_COMP` (une capsule peut en avoir plusieurs : `'C2,C3'`) ; une évaluation F2.x prend celle de son chapitre, sinon les cases C1 à C5 du carnet (`e.comp`, texte `'C1,C3'`).
- Par compétence : **cote capsules** (capsules faites seulement, chapitres ouverts à la classe, toute l'année) et **cote formatives** (évaluations de la période). TP de 3e : la grille de correction de Dossier TP a une ligne par compétence (`normes` C1, `processus` C2, `communication` C3, `realisation` C4, `controle` C5, total /215) ; les anciennes corrections (`produit` /45) sont lues en 1/3 réalisation, 2/3 contrôle (`grilleNorm`, `dossierGrilleNorm`).
- Exports pour Cabanga (pas d'import dans Cabanga) : fiches par évaluation et tableau par compétence, élèves par ordre alphabétique de nom.
