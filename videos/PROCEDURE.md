# Faire une capsule vidéo (même style que celles d'Olivier)

Une capsule vidéo dure de 40 s à 1 min 30. Elle s'affiche en haut d'une capsule du cours, avec une voix de synthèse (Kokoro, voix `ff_siwis`) et un écran animé qui change à chaque phrase. Cette procédure est faite pour être suivie **avec Claude** (une session sur le dépôt, avec ton compte GitHub) : dis-lui « lis `videos/PROCEDURE.md` et fais la vidéo de la capsule X du chapitre Y ».

Tout ce qu'il faut est dans le dépôt : `videos/src/` (moteur de dessin et de montage) et `videos/outils/` (scripts). Rien à installer à part Python, Playwright, Chrome et ffmpeg, déjà présents dans la session de Claude.

## 1. Le style, en dix règles

1. **Une vidéo = une capsule clé** du cours (une notion, un geste, une règle). Pas la synthèse du chapitre, pas les exercices : ils restent dans la capsule.
2. **Entre 5 et 12 segments.** Un segment = **une phrase lue** = **un écran** qui évolue. Une phrase fait de 8 à 25 mots (sous-titre : deux lignes au maximum, environ 170 caractères).
3. **Le premier segment** est toujours : « Dans cette capsule, tu vas … » (l'objectif, en une phrase). **Le dernier** est toujours un « À retenir : … » suivi de « À toi de … » : ce que l'élève fait ensuite dans la capsule (exercice, quiz, défi).
4. **On tutoie** l'élève. Phrases courtes, vocabulaire du métier, un exemple d'atelier plutôt qu'une définition abstraite.
5. **Français de Belgique** : septante, nonante (la voix lit « septante » si tu l'écris en chiffres : voir §3). Virgule décimale, espace avant l'unité (`230,5 V`).
6. **Le contenu vient du cours PDF du prof.** Aucune norme, aucune valeur inventée. En cas de doute : demande.
7. **Ne recopie jamais une évaluation formative** ni son corrigé, ni des valeurs d'un bilan.
8. **Un seul message par écran** : un titre, un mot-clé, trois fiches, cinq étapes… Si l'écran est chargé, découpe en deux segments.
9. **Couleurs fixes** (elles se retrouvent d'une vidéo à l'autre) : bleu = information ou norme, ambre = grandeur ou point clé, vert = bon geste ou résultat, rouge = danger ou erreur, cuivre = mécanique ou matière.
10. **Pas de musique, pas d'effets** : la voix et l'écran suffisent. La vidéo se regarde aussi sans le son (le sous-titre dit tout).

## 2. Les étapes

### Étape 1 · Choisir la capsule et écrire le scénario

1. Repère l'identifiant de la capsule dans le fichier du chapitre (`js/chapXYZ.js`, par exemple `d3`).
2. Choisis un **identifiant de vidéo** court et unique, en minuscules : `<cours><chapitre>-<mot>` (exemples existants : `e24-contacteur`, `ch14-parallele`, `e27-terre`). Il sert de nom de dossier : `videos/<id>/capsule.mp4`.
3. Copie le gabarit :
   ```
   cp videos/outils/gabarit.py videos/outils/gen_<id>.py
   ```
4. Dans ce fichier, change `COURS` (texte affiché en haut à droite, par exemple `Mécanique 4e`), `CH` (en haut à gauche, par exemple `CHAPITRE 3 · LES LEVIERS`), l'identifiant et la liste des segments. Chaque segment est : `(scène, 'texte affiché et lu'[, 'texte lu s'il est différent'])`.
5. Génère le scénario : `python3 videos/outils/gen_<id>.py` → écrit `videos/src/<id>.json`.

**Les scènes disponibles** (voir le gabarit et `videos/src/scenes-e4.js`) :

| Scène | Usage | Exemple |
|---|---|---|
| `intro(titre, sous-titre, [pastilles])` | 1er segment | `intro('Les leviers','trois points à repérer',['Appui','Force','Charge'])` |
| `banner([(texte, taille, couleur), …])` | une phrase-clé en grand ; `box=rd` l'encadre en rouge | `banner([('Un levier',64,am),('une barre qui tourne…',38,ik)])` |
| `cards([(titre, 'ligne1\|ligne2', couleur), …])` | 2 à 6 fiches | `cards([('Force','côté effort',bl)])` |
| `steps([…], titre, g=[0,1,2])` | étapes numérotées qui apparaissent une à une | voir le gabarit |
| `table(entêtes, lignes, g=…)` | tableau ; une ligne par segment avec `g` | `table(['Grandeur','Geste'],[['Tension','à cheval']])` |
| `pair((titre, [lignes], couleur), (titre, [lignes], couleur))` | comparaison à deux colonnes (bon / mauvais) | |
| `seq([(n, 'texte', couleur), …], foot=…)` | trois temps enchaînés par des flèches | |
| `ranges`, `bars` | plages de valeurs, barres comparées | |
| `recap([(…),(…),(…)], 'À toi : …')` | dernier segment, trois fiches maximum | |

**Une scène qui se complète sur plusieurs segments** : déclare-la une fois dans une variable, puis mets la même variable dans plusieurs segments. `g=[0,1,2]` dit à quel segment chaque élément apparaît (0 = le premier segment qui utilise la scène). Les `dt` règlent le retard entre éléments.

**Un dessin qui n'existe pas** (levier, poulie, engrenage, schéma…) : crée `videos/src/scenes-<nom>.js` sur le modèle de `z4_relais` dans `scenes-e4.js` (`SCL['m_levier']=(p,A,ph)=>{…}` ; `A(segment, retard)` donne la transparence d'un élément ; `box`, `T`, `el`, `arrow`, `chip`, `grp` sont déjà définis ; `FIT['m_levier']=560` fixe la hauteur utile). Ajoute la ligne `<script src="scenes-<nom>.js"></script>` en bas de `videos/src/scene.html`, et utilise `'m_levier'` comme nom de scène dans le segment. Préfixe toujours tes noms de scènes (`m_`…) pour ne pas écraser ceux des autres. Le dessin occupe la zone de y = 110 à y = 565 (sur 1280 × 720) ; le sous-titre occupe le bas.

### Étape 2 · Regarder les écrans AVANT de demander les voix

```
python3 videos/outils/apercu.py <id>
```

Les images sont dans `/tmp/videos-apercu/<id>/s01.png`, `s02.png`… Regarde-les (Claude peut les ouvrir). Vérifie : rien ne déborde, aucun texte ne chevauche un autre, la fin de chaque phrase est lisible, la dernière image est la bonne. Corrige le fichier `gen_<id>.py`, relance, regarde à nouveau. **Corriger à ce stade ne coûte rien ; après les voix, tout est à refaire.**

### Étape 3 · Faire lire les phrases à voix haute (le texte « voix »)

Le texte lu n'est pas toujours le texte affiché : `infra.py` (fonction `pron`) l'écrit pour la voix :
- les nombres en lettres (`0,6 A` → « zéro virgule six ampères », `70` → « septante ») ;
- les unités en toutes lettres (`Ω` → « aums », `kW` → « kilowatts ») ;
- les sigles prononcés (`RGIE` → « èr jé i é », `KM1` → « ka èm un »).

Ouvre `videos/src/<id>.json` et relis le champ `voix` de chaque segment **comme une phrase à dire à haute voix**. Corrige ce qui sonne faux de deux façons :
- ponctuellement : donne le texte lu en 3e élément du segment : `(scène, 'Un moment de 12 N·m.', 'Un moment de douze newtons-mètres.')` ;
- durablement : ajoute le mot dans les listes `UN` (unités) ou `TOK` (sigles) de `videos/outils/infra.py`. Écris le mot **comme il se prononce** (`aum`, `ku`, `té`, `coulon`) : la synthèse lit au pied de la lettre.

Pour les formules, écris-les comme on les dit : « i égale u divisé par r », pas `I = U / R`.

### Étape 4 · Fabriquer les voix (le son)

Le son de la vidéo, c'est **uniquement la voix** : pas de musique, pas de bruitage. Elle est produite par **Kokoro 1.0**, voix française **`ff_siwis`**, vitesse normale, phonèmes par espeak-ng, en **WAV mono 24 kHz, un fichier par phrase**. N'importe quelle session Claude avec un shell peut le faire (Olivier le fait dans sa conversation « Banc » ; elle reconstruit l'outil à chaque fois, car Kokoro n'est pas préinstallé). Il faut juste lui donner le texte à lire et les réglages, toujours les mêmes, pour que ta voix soit identique à celle des autres vidéos.

**Le plus simple : dans ta session même.** `videos/outils/kokoro.py` fabrique les voix avec exactement le même modèle et les mêmes réglages (mode d'emploi en tête du fichier : deux paquets pip et deux fichiers du modèle à télécharger depuis GitHub, une fois par session). `python3 videos/outils/kokoro.py <id> /tmp/voix-<id>` écrit `s01.wav`… ; il signale aussi un mot lu à l'anglaise (écris-le comme il se prononce, par exemple « niouton »). Passe alors directement au point 3. Sinon, fais-les fabriquer par une autre conversation :

1. **Pousse d'abord ton scénario** (`videos/src/<id>.json`) sur ta branche : la conversation qui fabrique les voix le lit dans le dépôt public `isr-maintenance/plateforme`. Sinon, fabrique un fichier à lui envoyer : `python3 videos/outils/voix.py <id> > voix-<id>.json` (plusieurs vidéos : `voix.py id1 id2`), format `{"<id>": [{"cle":"s01","voix":"…"}, …]}`.
2. **Donne-lui cette consigne** (en remplaçant `<id>`) :
   > Génère la voix off de la vidéo `<id>` avec les mêmes réglages que d'habitude : Kokoro 1.0, voix ff_siwis, vitesse normale, WAV mono 24 kHz. Un WAV par phrase, lu depuis le champ `voix` de `videos/src/<id>.json` (dépôt `isr-maintenance/plateforme`, branche `<ta-branche>`), nommé d'après `cle` (`s01.wav`, `s02.wav`…), dans un zip avec un dossier `<id>/`. Les mots sont écrits comme ils se prononcent : ne les corrige pas. Vérifie le format et qu'aucun fichier ne sature.
3. Récupère le zip et **écoute-le en entier**. Compare avec une vidéo existante : même voix, même débit. Une phrase mal lue (mot mal prononcé, chiffre faux) : corrige le champ `voix` (étape 3), redemande **seulement cette phrase** et remplace son wav.
4. Dézippe : tu dois avoir un dossier `<id>/` contenant `s01.wav` … `sNN.wav`.

Le reste du son est automatique (étape 5) : chaque phrase est calée 0,3 s après le début de son écran, et le volume est normalisé à −16 LUFS, le même pour toutes les vidéos. Ne touche pas au volume toi-même.

### Étape 5 · Fabriquer la vidéo

```
videos/outils/build.sh <id> <dossier-des-wav>
```

Le script dessine chaque écran, cale chaque phrase 0,3 s après le début de son segment, normalise le son (−16 LUFS), puis dépose `videos/<id>/capsule.mp4` et `videos/<id>/durees.json`. Il écrit à la fin la durée à reporter dans le titre : `OK durée 1 min 12 → (1 min 12)`. Prévois quelques minutes de calcul.

Si le script répond `ÉCHEC`, lis le fichier `erreurs.log` qu'il indique. Cause la plus fréquente : un wav manquant (un segment sans voix).

### Étape 6 · Insérer la vidéo dans la capsule

Dans le fichier du chapitre, au tout début du `body` de la capsule, **juste après l'apostrophe inverse** :

```js
body: () => `
  ${window.capVideo('videos/<id>/capsule.mp4','Titre de la vidéo (1 min 12)',1)}
  … le reste de la capsule, inchangé …
```

- Le titre est celui de la vidéo, suivi de la durée entre parenthèses.
- Le dernier nombre (`1`) est le numéro de version de la vidéo : **augmente-le** si tu remplaces plus tard la vidéo (sinon les navigateurs gardent l'ancienne).
- Mécanique 4e (`js/meca4-N.js`, `defMC`) et 3QEM (`js/af3-N.js`, `defAF`) : même ligne, au début du `body` de la capsule concernée. Dans `js/relais.js`, elle va juste après `case 'cX': return \``.

Puis, comme pour tout fichier modifié (voir `CLAUDE.md`) : augmente le `?v=` du fichier du chapitre dans `index.html` **et** dans la liste `FILES` de `sw.js`, et incrémente `CACHE` dans `sw.js` (`plateforme-vN` → `plateforme-vN+1`). Les `.mp4` ne passent pas par le cache du service worker : rien d'autre à faire pour eux.

### Étape 7 · Contrôler

1. Lance un serveur local : `python3 -m http.server 8765` à la racine du dépôt.
2. Ouvre la page en **mode test local** (voir `CLAUDE.md`, « Vérifier avant la pull request », point 3), connecte-toi (`API.loginLocal('prenom.nom@elmarche.be')`), ouvre la capsule avec `openCap('<idCapsule>')`.
3. Vérifie : la vidéo est là, elle se lit, la durée est la bonne ; aucune erreur dans la console ; la page ne déborde pas sur téléphone (largeur 390 px).
4. Regarde la vidéo **une fois en entier avec le son**, au casque.

### Étape 8 · Publier

Suis la règle de `CLAUDE.md` (« Publier ») : vérifie le compte (`gh api user --jq .login`) ; si ce n'est pas `isr-maintenance`, travaille sur une **branche** et ouvre une **pull request** vers `main`. Olivier relit et fusionne.

À mettre dans le commit : le(s) `src/<id>.json`, `videos/<id>/` (le `.mp4` et `durees.json`), ton `outils/gen_<id>.py`, le fichier du chapitre, `index.html` et `sw.js`. **Pas** les wav ni le zip des voix (trop lourds, inutiles une fois la vidéo faite). Une vidéo pèse de 2 à 6 Mo : ne dépose pas des dizaines de vidéos dans une seule pull request, fais des lots de 5 à 10.

## 3. Les pièges déjà rencontrés

- **Le texte déborde du cadre** : raccourcis la ligne (les tailles se réduisent seules, mais pas à l'infini), ou coupe l'écran en deux segments.
- **`'|'` dans `pair`** : le retour à la ligne `|` fonctionne dans `cards`, `table` et `recap`, pas dans `pair`.
- **Un sigle mal lu** (« VAT », « KM1 »…) : ajoute-le dans `TOK` de `infra.py`, ou écris la voix à la main en 3e élément.
- **`7 000 V`, `1 000 kg`** : l'espace de milliers est insécable (le script s'en charge) ; copie le texte du cours plutôt que de le retaper.
- **Chiffres en `soixante-dix`** : `pron` écrit « septante » et « nonante ». Si tu écris un nombre en lettres toi-même, utilise ces mots.
- **Vidéo remplacée mais l'ancienne s'affiche** : augmente le numéro de version dans `capVideo`.
- **Deux vidéos qui se marchent dessus** : un identifiant de vidéo ou un nom de scène déjà pris. Garde des préfixes distincts.
- **Aperçu OK mais rendu différent** : relance `apercu.py` sur le même scénario ; le rendu final utilise exactement le même moteur, avec des animations en plus.
- **Ne pas toucher** aux vidéos et aux scénarios des autres chapitres, ni à `render.py`, sauf accord d'Olivier.
