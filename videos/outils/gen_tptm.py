#!/usr/bin/env python3
"""Capsules vidéo du cours « Traitement de problème technique » 5e et 6e EQMM (mécanicien de maintenance).
Une vidéo par chapitre, sur la capsule clé. Contenu repris des capsules de js/tptm-5.js et js/tptm-6.js
(source : cours de mécanique, théorie 5e et 6e).
5e = UAA2 et UAA3 (u51 à u56) ; 6e = UAA4, UAA5 et UAA6 (u57 à u512, u61 à u67). Moteur : outils/infra.py (gabarit), scènes génériques uniquement.
Lancer : python3 videos/outils/gen_tptm.py   → écrit src/u5*.json et src/u6*.json
Segment : (scène, 'texte affiché'[, 'texte lu']). Dès qu'un chiffre, un symbole ou un sigle est affiché, le texte lu est écrit à la main."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from infra import *
C5='Problème technique 5e'; C6='Problème technique 6e'

# ============================ 5e ============================
video('u51-tolerance','Précision, incertitude, tolérance','CHAPITRE 1 · REPRISE ET GRANDEURS',C5,[
 (intro('Trois mots','qui ne parlent pas du même objet',['Précision','Incertitude','Tolérance']),
  'Dans cette capsule, tu vas distinguer précision, incertitude et tolérance, et choisir le bon instrument.'),
 (cards([('Précision','l’instrument|le fabricant la fixe',bl),('Incertitude','la mesure|l’opérateur, les conditions',am),('Tolérance','la pièce|le plan la fixe',gr)]),
  'La précision parle de l’instrument, l’incertitude de la mesure, la tolérance de la pièce.'),
 (banner([('⌀ 40 −0,00 / −0,05',60,am),('bonne entre 39,95 et 40,00 mm',38,ik),('IT = 0,05 mm',44,gr)]),
  'Sur un diamètre 40 moins 0,05, la pièce est bonne entre 39,95 et 40 mm : l’intervalle de tolérance vaut 0,05 mm.',
  'Sur un diamètre quarante, moins zéro virgule zéro cinq, la pièce est bonne entre trente-neuf virgule nonante-cinq et quarante millimètres : l’intervalle de tolérance vaut zéro virgule zéro cinq millimètre.'),
 (banner([('Résolution ≈ IT ÷ 10',60,am),('la règle du dixième',38,ik)]),
  'La règle du dixième : l’instrument doit être dix fois plus fin que la tolérance à contrôler.'),
 (table(['Tolérance','Instrument'],[['IT = 0,5 mm','pied à coulisse au 1/50'],['IT = 0,05 mm','vis micrométrique'],['IT ≤ 0,02 mm','comparateur au millième']]),
  'Pour 0,5 mm, le pied à coulisse suffit. Pour 0,05 mm, il faut la vis micrométrique.',
  'Pour zéro virgule cinq millimètre, le pied à coulisse suffit. Pour zéro virgule zéro cinq millimètre, il faut la vis micrométrique.'),
 (banner([('« Au 0,05 mm »',56,rd),('ne veut pas dire « mesurer au 0,05 »',36,ik)],box=rd),
  'Au 0,05 mm sur une fiche, c’est une bande de 0,05 mm à tenir : on mesure donc au 0,005 mm.',
  'Au zéro virgule zéro cinq millimètre sur une fiche, c’est une bande de zéro virgule zéro cinq millimètre à tenir : on mesure donc au zéro virgule zéro zéro cinq millimètre.'),
 (pair(('Fidèle mais faux',['cinq fois la même valeur','décalée de la vraie','→ remise à zéro'],am),('Infidèle',['des valeurs dispersées','à chaque mesure','→ on l’écarte'],rd)),
  'Un instrument fidèle mais faux se rattrape par une remise à zéro. Un instrument infidèle s’écarte.'),
 (recap([('Précision|l’instrument',bl),('Tolérance|la pièce',gr),('IT ÷ 10|la résolution',am)],'À toi : choisis l’instrument'),
  'À retenir : on justifie l’instrument par la tolérance. À toi de classer les trois mots et de calculer ta cote.'),
])

video('u52-serrage','D’où vient un couple de serrage','CHAPITRE 2 · EFFORTS, COUPLES ET SERRAGE',C5,[
 (intro('Le couple de serrage','on serre pour tendre la vis',['Précontrainte','Frottement','Classe']),
  'Dans cette capsule, tu vas comprendre d’où vient le couple prescrit et ce que coûte un mauvais serrage.'),
 (banner([('Serrer, ce n’est pas bloquer',52,am),('c’est tendre la vis comme un ressort',38,ik)]),
  'Serrer, c’est allonger la vis pour qu’elle plaque les pièces comme un ressort tendu : c’est la précontrainte.'),
 (bars([('tension de la vis',10,gr,'10 %'),('frottement',90,rd,'90 %')],100),
  'Sur tout le couple appliqué, environ 10 % seulement tendent la vis. Le reste est mangé par le frottement.',
  'Sur tout le couple appliqué, environ dix pour cent seulement tendent la vis. Le reste est mangé par le frottement.'),
 (banner([('F₀ = 0,7 × Re × As',52,am),('C = K × d × F₀',52,am),('K ≈ 0,20 à sec · 0,14 lubrifié',34,ik)]),
  'On vise 70 % de la limite élastique. Puis le couple vaut K fois d fois la précontrainte.',
  'On vise septante pour cent de la limite élastique. Puis le couple vaut ka, fois dé, fois la précontrainte.'),
 (banner([('Vis graissée, couple « à sec »',46,rd),('→ beaucoup trop tendue',40,ik)],box=rd),
  'Une vis graissée serrée au couple prévu à sec est beaucoup trop tendue : elle peut dépasser sa limite.'),
 (pair(('Sous-serrage',['se desserre seule','oxyde rouge au joint','casse en fatigue'],am),('Sur-serrage',['filet arraché','vis allongée','ne se réutilise jamais'],rd)),
  'Trop peu, ça se desserre et ça casse en fatigue. Trop, la vis s’allonge et ne se réutilise jamais.'),
 (steps(['Serrer en croix, en deux ou trois passes','Noter la valeur dans le rapport','Ramener la clé au minimum après usage'],'Trois réflexes',g=[0,0,0],dt=0.8),
  'Trois réflexes : serrer en croix en plusieurs passes, noter la valeur, et ramener la clé au minimum.'),
 (recap([('Précontrainte|tendre la vis',am),('À sec|ou lubrifié',bl),('Jamais|une classe inférieure',rd)],'À toi : calcule ton serrage'),
  'À retenir : un couple se donne toujours à sec ou lubrifié. À toi de calculer le serrage de ta vis.'),
])

video('u53-transmission','Rapport, vitesse et couple','CHAPITRE 3 · TRANSMISSIONS',C5,[
 (intro('Une transmission','échange de la vitesse contre du couple',['Rapport','Vitesse','Couple']),
  'Dans cette capsule, tu vas calculer la vitesse et le couple à la sortie d’un réducteur.'),
 (banner([('i = Z menée ÷ Z menant',54,am),('deux étages : i = i₁ × i₂',40,ik)]),
  'Le rapport se calcule par les dents. Sur deux étages, les rapports se multiplient, ils ne s’additionnent jamais.',
  'Le rapport se calcule par les dents. Sur deux étages, les rapports se multiplient, ils ne s’additionnent jamais.'),
 (table(['Ce qui traverse','Se conserve ?'],[['la puissance','oui, aux pertes près'],['la vitesse','non : divisée par i'],['le couple','non : multiplié par i × η']],g=[0,1,2],dt=0.3),
  'La puissance se conserve aux pertes près. La vitesse est divisée par le rapport, le couple multiplié.'),
 (banner([('C sortie = C × i × η',56,am),('n sortie = n ÷ i',46,am)]),
  'Couple de sortie : couple moteur fois rapport fois rendement. La vitesse, elle, est divisée par le rapport.'),
 (banner([('4 kW à 2 900 tr/min → 13,2 N·m',40,ik),('3 kW à 700 tr/min → 40,9 N·m',40,am)]),
  'Plus de puissance ne veut pas dire plus de couple : tout dépend de la vitesse.',
  'Plus de puissance ne veut pas dire plus de couple : quatre kilowatts à deux mille neuf cents tours par minute donnent treize newtons-mètres, trois kilowatts à sept cents tours en donnent quarante et un.'),
 (banner([('Deux chemins, un résultat',48,gr),('C₁ × i × η  =  9 550 × P₂ ÷ n₂',40,ik)]),
  'Vérifie toujours par deux chemins : les deux couples de sortie doivent concorder.'),
 (recap([('i|se multiplient',am),('Vitesse|÷ i',bl),('Couple|× i × η',gr)],'À toi : ton réducteur à deux étages'),
  'À retenir : le rendement agit sur le couple, jamais sur la vitesse. À toi de calculer ton réducteur.'),
])

AL=table(['Relevé','Formule'],[['Cohérence','H + B = G + D'],['Vertical','(H − B) ÷ 2'],['Horizontal','(G − D) ÷ 2']],g=[0,1,2],dt=0.3)
video('u54-alignement','Aligner au comparateur','CHAPITRE 4 · DILATATION, JEUX ET ALIGNEMENT',C5,[
 (intro('L’alignement','ce que l’accouplement ne rattrape pas',['Comparateur','Cales','Durée de vie']),
  'Dans cette capsule, tu vas exploiter un relevé d’alignement et chiffrer ce que coûte un désalignement.'),
 (banner([('« L’accouplement rattrapera »',50,rd),('il encaisse, mais charge les paliers',36,ik)],box=rd),
  'L’accouplement élastique encaisse sans bruit, mais il transmet tout l’effort aux paliers.'),
 (AL,'D’abord la cohérence : haut plus bas doit égaler gauche plus droite. Sinon, le relevé est faux.'),
 (AL,'La correction verticale vaut haut moins bas, divisé par deux : ce sont les cales.'),
 (AL,'La correction horizontale vaut gauche moins droite, divisé par deux : c’est le déplacement latéral.'),
 (banner([('Valeur négative en bas',46,am),('→ machine mobile trop basse : on cale',38,ik)]),
  'Une valeur négative en bas signifie que la machine mobile est trop basse : on ajoute des cales.'),
 (banner([('L₁₀ = (C ÷ P)³',58,am),('× 2 sur la charge → ÷ 8 sur la durée',38,ik)]),
  'La durée de vie suit le cube : doubler la charge divise la durée de vie du roulement par huit.'),
 (recap([('H + B|= G + D',bl),('Cales|(H − B) ÷ 2',am),('Charge × 2|durée ÷ 8',rd)],'À toi : ton relevé'),
  'À retenir : on vérifie la cohérence avant de toucher aux cales. À toi d’exploiter ton relevé.'),
])

video('u55-verin','Force et vitesse d’un vérin','CHAPITRE 5 · STATIQUE ET DYNAMIQUE DES FLUIDES',C5,[
 (intro('Le vérin','la pression fait la force, le débit la vitesse',['Pression','Débit','Section']),
  'Dans cette capsule, tu vas calculer la force et la vitesse d’un vérin dans les deux sens.'),
 (pair(('Pression',['fait la force','F = p × S'],am),('Débit',['fait la vitesse','v = Q ÷ S'],bl)),
  'La pression fait la force, le débit fait la vitesse. Ce ne sont pas les mêmes pannes.'),
 (banner([('6 bar = 0,6 N/mm²',54,am),('bar ÷ 10 → N/mm²',38,ik)]),
  'Astuce : la pression en bar divisée par dix donne des newtons par millimètre carré.',
  'Astuce : la pression en bars divisée par dix donne des newtons par millimètre carré.'),
 (cards([('Sortie','π D² ÷ 4|toute la section',gr),('Rentrée','π (D² − d²) ÷ 4|moins la tige',am)]),
  'En sortie, toute la section pousse. En rentrée, la tige en occupe une partie.'),
 (banner([('Rentrée : moins forte',46,am),('mais plus rapide',46,bl)]),
  'À débit égal, le vérin rentre plus vite qu’il ne sort, et tire moins fort qu’il ne pousse.'),
 (banner([('Pression relative',46,ik),('+ 1,013 bar = pression absolue',40,am)]),
  'Le manomètre lit une pression relative. Pour la consommation d’air, on ajoute la pression atmosphérique.',
  'Le manomètre lit une pression relative. Pour la consommation d’air, on ajoute la pression atmosphérique.'),
 (recap([('F|p × S',am),('v|Q ÷ S',bl),('Rentrée|moins forte',rd)],'À toi : ton vérin'),
  'À retenir : force par la pression, vitesse par le débit. À toi de calculer ton vérin.'),
])

video('u56-capteur','Le signal d’un capteur','CHAPITRE 6 · GRANDEURS ÉLECTRIQUES',C5,[
 (intro('Le capteur','remplacer par un vrai équivalent',['4-20 mA','PNP','IP']),
  'Dans cette capsule, tu vas convertir un signal 4-20 mA et refuser un capteur qui n’est pas équivalent.',
  'Dans cette capsule, tu vas convertir un signal quatre, vingt milliampères, et refuser un capteur qui n’est pas équivalent.'),
 (banner([('Hors tension',52,rd),('installation consignée',38,ik)],box=rd),
  'D’abord : tout se mesure et se remplace hors tension, installation consignée.'),
 (banner([('valeur = (I − 4) ÷ 16 × étendue',48,am)]),
  'La valeur vaut le courant moins quatre, divisé par seize, fois l’étendue de mesure.'),
 (pair(('4 – 20 mA',['zéro vivant à 4 mA','0 mA = rupture de fil'],gr),('0 – 10 V',['0 V : vrai zéro','ou capteur mort ?'],am)),
  'Avec le quatre, vingt milliampères, zéro milliampère signale une rupture. Avec le zéro, dix volts, on ne sait pas.',
  'Avec le quatre, vingt milliampères, zéro milliampère signale une rupture de fil. Avec le zéro, dix volts, on ne sait pas.'),
 (cards([('PNP','sort du + 24 V|standard européen',bl),('NPN','tire vers 0 V|non interchangeable',rd)]),
  'Un capteur PNP et un capteur NPN ne s’échangent pas : l’entrée ne verrait jamais le signal.',
  'Un capteur pé enn pé et un capteur enn pé enn ne s’échangent pas : l’entrée ne verrait jamais le signal.'),
 (banner([('IP : au moins égal',50,am),('sur les deux chiffres',38,ik)]),
  'L’indice de protection du remplaçant doit être au moins égal, sur les deux chiffres.',
  'L’indice de protection du remplaçant doit être au moins égal, sur les deux chiffres.'),
 (recap([('Contact|NO ou NF',bl),('Sortie|PNP ou NPN',am),('IP|au moins égal',gr)],'À toi : choisis le remplaçant'),
  'À retenir : on compare caractéristique par caractéristique. À toi de choisir le bon remplaçant.'),
])

video('u57-rupture','Pourquoi une pièce casse','CHAPITRE 1 · RÉSISTANCE DES MATÉRIAUX',C6,[
 (intro('La rupture','lire la cassure, décider la reprise',['Faciès','Entaille','Reprise']),
  'Dans cette capsule, tu vas lire un faciès de rupture et décider si une reprise d’axe est acceptable.'),
 (table(['Cause','Faciès'],[['Surcharge','fibreux, mat, striction'],['Fragilité','cristallin, brillant'],['Fatigue','stries, puis zone grenue']],g=[0,0,0]),
  'Surcharge : fibreux et mat. Fragilité : brillant et cristallin. Fatigue : des stries, puis une zone grenue.'),
 (banner([('La rupture désigne l’endroit,',48,am),('pas la cause',48,am)]),
  'La rupture désigne l’endroit, pas la cause. On remonte de l’endroit vers la cause.'),
 (pair(('Angle vif',['Kt de 2,5 à 3,5','casse en fatigue'],rd),('Congé',['Kt vers 1,5','trente secondes d’usinage'],gr)),
  'Un angle vif au pied d’un épaulement multiplie la contrainte. Un congé la ramène, pour trente secondes d’usinage.'),
 (banner([('σ nouvelle ÷ σ ancienne',46,am),('= (d ancien ÷ d nouveau)³',46,am)]),
  'En torsion et en flexion, la contrainte varie comme le cube du rapport des diamètres.'),
 (banner([('⌀ 40 → ⌀ 38',52,ik),('− 5 % de diamètre · + 17 % de contrainte',38,rd)]),
  'Reprendre un axe de 40 à 38 retire 5 % de diamètre, mais fait monter la contrainte de 17 %.',
  'Reprendre un axe de quarante à trente-huit retire cinq pour cent de diamètre, mais fait monter la contrainte de dix-sept pour cent.'),
 (recap([('Faciès|la cause',bl),('Congé|toujours',gr),('Cube|du diamètre',am)],'À toi : valide ta reprise'),
  'À retenir : on écrit les deux coefficients de sécurité au rapport. À toi de valider ta reprise d’axe.'),
])

video('u58-instrument','Choisir et utiliser l’instrument','CHAPITRE 2 · MÉTROLOGIE ET TOLÉRANCES',C6,[
 (intro('La métrologie','le prouver avec le bon instrument',['IT','Micromètre','Comparateur']),
  'Dans cette capsule, tu vas choisir l’instrument par la tolérance et éviter les erreurs de lecture.'),
 (banner([('Résolution n’est pas précision',50,rd),('afficher au 0,01 ≠ être juste au 0,01',36,ik)],box=rd),
  'Un pied à coulisse qui affiche le centième n’est pas juste au centième. Résolution n’est pas précision.'),
 (banner([('0,05 mm au pied à coulisse ?',50,rd),('faute éliminatoire à l’épreuve',38,ik)],box=rd),
  'On ne contrôle jamais une tolérance de 0,05 mm au pied à coulisse : c’est la faute la plus courante.',
  'On ne contrôle jamais une tolérance de zéro virgule zéro cinq millimètre au pied à coulisse : c’est la faute la plus courante.'),
 (steps(['Limiteur d’effort pour finir la fermeture','Mise à zéro vérifiée avant la série','Tenu par l’isolant, pas par l’étrier'],'Le micromètre',g=[0,0,0],dt=0.8),
  'Au micromètre : finir au limiteur d’effort, vérifier le zéro, et le tenir par son isolant.'),
 (cards([('Faux-rond','écart total sur un tour',am),('Excentricité','la moitié du faux-rond',bl)]),
  'Au comparateur, le faux-rond est l’écart total sur un tour. L’excentricité en vaut la moitié.'),
 (recap([('IT ÷ 10|résolution',am),('Micromètre|au limiteur',bl),('Faux-rond|écart total',gr)],'À toi : ton relevé au comparateur'),
  'À retenir : l’instrument se justifie par la tolérance. À toi d’exploiter ton relevé au comparateur.'),
])

video('u59-taraudage','Vitesse de coupe et taraudage','CHAPITRE 3 · USINAGE ET SOUDAGE',C6,[
 (intro('Les réglages','quatre chiffres justes',['Vc','n','Perçage','Temps']),
  'Dans cette capsule, tu vas calculer une vitesse de rotation, un temps d’usinage et un perçage avant taraudage.'),
 (banner([('n = 1 000 × Vc ÷ (π × D)',54,am),('Vc en m/min · D en mm',36,ik)]),
  'La vitesse de rotation vaut mille fois la vitesse de coupe, divisée par pi fois le diamètre.'),
 (banner([('Le diamètre change ?',48,am),('→ on recalcule n',44,gr)]),
  'À chaque changement de diamètre, on recalcule la rotation. En dressage, elle doit monter vers le centre.'),
 (banner([('⌀ perçage = ⌀ nominal − pas',52,am),('M10 → 8,5 mm',44,gr)]),
  'Avant de tarauder : diamètre nominal moins le pas. Un M10 se perce à 8,5 mm.',
  'Avant de tarauder : diamètre nominal moins le pas. Un èm dix se perce à huit virgule cinq millimètres.'),
 (cards([('Trou trop petit','couple doublé',rd),('Copeaux qui bourrent','débourrer',rd),('Pas de lubrifiant','casse programmée',rd),('Taraud de travers','casse au 3e tour',rd)],cols=2),
  'Un taraud casse quand le trou est trop petit, quand les copeaux bourrent, sans lubrifiant ou de travers.'),
 (banner([('t = L ÷ (f × n)',56,am),('le temps d’une passe, en minutes',36,ik)]),
  'Le temps d’une passe vaut la longueur divisée par l’avance fois la rotation.'),
 (recap([('n|1 000 Vc ÷ πD',am),('Taraudage|nominal − pas',gr),('t|L ÷ f n',bl)],'À toi : tes réglages'),
  'À retenir : on recalcule et on écrit les réglages sur la fiche. À toi de calculer les tiens.'),
])

video('u510-lubrification','Régimes de lubrification et huiles','CHAPITRE 5 · TRIBOLOGIE',C6,[
 (intro('La lubrification','la moitié des pannes',['Régimes','ISO VG','Mélanges']),
  'Dans cette capsule, tu vas nommer le régime de lubrification et lire une huile sans te tromper de classe.'),
 (table(['Régime','Ce qui protège'],[['Limite','les additifs'],['Mixte','un peu des deux'],['Hydrodynamique','le film d’huile seul']],g=[0,0,0]),
  'Trois régimes : limite, mixte, hydrodynamique. Au mieux, le film d’huile sépare complètement les surfaces.'),
 (banner([('Au démarrage',54,rd),('vitesse nulle → régime limite',40,ik)],box=rd),
  'L’essentiel de l’usure se produit au démarrage : à vitesse nulle, le film n’existe pas encore.'),
 (banner([('ISO VG 46',60,am),('46 cSt à 40 °C, ± 10 %',40,ik)]),
  'Une ISO VG 46, c’est 46 centistokes à 40 degrés, à plus ou moins 10 %.',
  'Une i so vé gé quarante-six, c’est quarante-six centistokes à quarante degrés, à plus ou moins dix pour cent.'),
 (banner([('SAE 90 engrenages ≈ ISO VG 220',46,am),('on ne convertit jamais de tête',36,ik)]),
  'Une SAE 90 engrenages correspond à une ISO VG 220. On cherche la classe sur l’étiquette, jamais de tête.',
  'Une èss a e nonante engrenages correspond à une i so vé gé deux cent vingt. On cherche la classe sur l’étiquette, jamais de tête.'),
 (banner([('PAG + minérale',52,rd),('le mélange gélifie',40,ik)],box=rd),
  'Une huile polyglycol ne se mélange jamais avec une minérale : le mélange gélifie.'),
 (recap([('Démarrage|régime limite',rd),('ISO VG|cSt à 40 °C',am),('Jamais|de mélange',bl)],'À toi : nomme le régime'),
  'À retenir : il n’existe pas d’huile universelle. À toi de nommer chaque régime.'),
])

video('u511-echauffement','Le seuil des septante degrés','CHAPITRE 6 · THERMIQUE ET FLUIDES',C6,[
 (intro('L’échauffement','ce qu’il coûte au lubrifiant',['70 °C','÷ 2','Cause']),
  'Dans cette capsule, tu vas chiffrer ce qu’un échauffement coûte au lubrifiant, et en chercher la cause.'),
 (banner([('Au-delà de 70 °C',56,am),('+ 10 °C → durée de l’huile ÷ 2',40,rd)]),
  'Au-delà de septante degrés, chaque dizaine de degrés en plus divise par deux la durée de vie de l’huile.'),
 (bars([('60 °C',20000,gr,'20 000 h'),('80 °C',5000,am,'5 000 h'),('100 °C',1250,rd,'1 250 h')],25000),
  'Une huile prévue pour vingt mille heures à soixante degrés n’en fera que cinq mille à quatre-vingts.'),
 (banner([('Graisse : ÷ 2 tous les 15 °C',48,am),('au-dessus de 70 °C',38,ik)]),
  'Pour une graisse, l’intervalle de regraissage est divisé par deux tous les quinze degrés.'),
 (cards([('Capot ajouté','convection coupée',am),('Carter encrassé','chaleur piégée',am),('Ailettes bouchées','rien de mécanique',am)]),
  'Avant de démonter, regarde autour : un capot, un carter sale, et la température monte sans défaut mécanique.'),
 (banner([('« Vidangez plus souvent » ?',46,rd),('non : cherchez pourquoi ça chauffe',40,gr)]),
  'Le bon message n’est pas « vidangez plus souvent », mais « cherchez pourquoi ça chauffe ».'),
 (recap([('70 °C|le seuil',am),('+ 10 °C|huile ÷ 2',rd),('Cause|d’abord',gr)],'À toi : chiffre l’échauffement'),
  'À retenir : un échauffement se chiffre, puis se traite à la cause. À toi de le chiffrer.'),
])

video('u512-signatures','Signatures de défaut et ISO 10816','CHAPITRE 7 · VIBRATIONS',C6,[
 (intro('Les vibrations','nommer le défaut, décider',['Signature','Zone','Tendance']),
  'Dans cette capsule, tu vas nommer un défaut par sa signature vibratoire et décider avec la norme.'),
 (banner([('fr = n ÷ 60',58,am),('puis lire en multiples : 1×, 2×, 3×',38,ik)]),
  'Premier geste : la fréquence de rotation, puis on lit le spectre en multiples.'),
 (table(['Défaut','Signature'],[['Balourd','1×, radial'],['Désalignement','2×, axial marqué'],['Jeu','1×, 2×, 3×, 4×…'],['Roulement','non entier']],g=[0,0,1,1],dt=0.4),
  'Le balourd est à une fois, radial. Le désalignement à deux fois, avec une forte composante axiale.'),
 (table(['Défaut','Signature'],[['Balourd','1×, radial'],['Désalignement','2×, axial marqué'],['Jeu','1×, 2×, 3×, 4×…'],['Roulement','non entier']],g=[0,0,0,0]),
  'Le jeu donne une longue série d’harmoniques. Le roulement tombe sur une fréquence non entière.'),
 (table(['Zone','Décision'],[['A, B','surveiller'],['C','planifier'],['D','arrêter et transmettre']],g=[0,0,0]),
  'En zone C, on planifie et on rapproche les relevés. En zone D, on arrête et on transmet.'),
 (banner([('Le voyant coloré',50,am),('n’est pas un diagnostic',40,ik)]),
  'Le voyant vert, orange, rouge n’est pas un diagnostic : on note toujours la valeur chiffrée.'),
 (recap([('1×|balourd',bl),('2× axial|désalignement',am),('Zone C|planifier',gr)],'À toi : nomme le défaut'),
  'À retenir : la forme du spectre nomme le défaut, la valeur dit la gravité. À toi de jouer.'),
])

# ===== 6e (UAA6, et 5.6 en UAA4) — les vidéos u57 à u512 sont aussi en 6e (UAA4 et UAA5) =====
TR=table(['Niveau','Répond à'],[['La valeur','ai-je le droit de tourner ?'],['L’écart','qu’est-ce qui se distingue ?'],['La tendance','combien de temps me reste-t-il ?']],g=[0,1,2],dt=0.3)
video('u61-tendance','Valeur, écart, tendance','CHAPITRE 8 · GRANDEURS DU DIAGNOSTIC',C6,[
 (intro('Lire un relevé','à trois niveaux',['Valeur','Écart','Tendance']),
  'Dans cette capsule, tu vas lire un relevé à trois niveaux et écrire un rapport honnête.'),
 (TR,'La valeur se compare à la plage de référence : elle dit seulement si tu peux faire tourner.'),
 (TR,'L’écart se compare à l’historique, à une machine jumelle, au point symétrique.'),
 (TR,'La tendance se lit sur au moins trois relevés : c’est le seul niveau qui permet de planifier.'),
 (banner([('délai = (seuil − dernière) ÷ pente',46,am),('pente qui accélère → délai optimiste',36,ik)]),
  'Le délai vaut l’écart au seuil divisé par la pente. Si la pente accélère, on le dit.'),
 (cards([('Mesuré','avec quoi, comment',gr),('Calculé','à partir de quoi',bl),('Estimé','sur quelle base',am),('Non mesuré','on l’annonce',rd)],cols=4),
  'Dans le rapport, on sépare le mesuré, le calculé, l’estimé, et on annonce ce qui n’a pas pu être mesuré.'),
 (recap([('Valeur|la plage',bl),('Écart|l’historique',am),('Tendance|le délai',gr)],'À toi : chiffre ta tendance'),
  'À retenir : trois relevés comparables valent mieux qu’une mesure unique. À toi de chiffrer ta tendance.'),
])

video('u62-defaillance','Lire une pièce déposée','CHAPITRE 9 · MÉCANISMES DE DÉFAILLANCE',C6,[
 (intro('La pièce déposée','raconte ce qui lui est arrivé',['Usure','Cavitation','Charge']),
  'Dans cette capsule, tu vas lire une pièce déposée pour remonter à la cause, et non à la pièce à changer.'),
 (pair(('Abrasion',['rayures parallèles','→ lubrifiant sale','filtration, joints'],am),('Adhésion',['arrachements, bleui','→ film rompu','lubrification'],rd)),
  'Rayures parallèles : le lubrifiant est sale. Arrachements et coloration : le film s’est rompu.'),
 (cards([('Fatigue de contact','écaillage|vérifier la charge',bl),('Fretting','poudre rouge-brun|vibrations à l’arrêt',co)]),
  'L’écaillage renvoie à la charge réelle. La poudre rouge-brun, aux vibrations machine à l’arrêt.'),
 (banner([('Pompe qui cavite',52,rd),('la cause est à l’aspiration',40,ik)],box=rd),
  'Une pompe qui cavite n’est pas la cause : c’est la victime. On traite l’aspiration.'),
 (banner([('L₁₀ = (C ÷ P)³',58,am),('+ 25 % de charge → durée ÷ 2',40,rd)]),
  'Avec le cube, vingt-cinq pour cent de charge en plus divisent la durée de vie par deux.'),
 (banner([('Une courroie trop tendue',46,am),('coûte la moitié du roulement',40,ik)]),
  'Une courroie tendue « pour être sûr » coûte la moitié de la vie du roulement. On la règle au tensiomètre.'),
 (recap([('Abrasion|filtration',am),('Adhésion|lubrification',rd),('Écaillage|charge',bl)],'À toi : l’action utile'),
  'À retenir : on nomme la cause, pas la pièce. À toi de choisir l’action qui empêche la récidive.'),
])

video('u63-roulement','Reconnaître un défaut de roulement','CHAPITRE 10 · VIBRATIONS ET ANALYSE',C6,[
 (intro('Le roulement','dans le spectre',['fr','Bague ext.','Bague int.']),
  'Dans cette capsule, tu vas calculer les fréquences de défaut d’un roulement et identifier un pic.'),
 (banner([('Bague extérieure ≈ 0,4 × Z × fr',48,am),('Bague intérieure ≈ 0,6 × Z × fr',48,am)]),
  'Bague extérieure : zéro virgule quatre fois le nombre de billes fois la fréquence de rotation. Intérieure : zéro virgule six.'),
 (pair(('Pic à 3,00×',['multiple entier','→ défaut d’arbre'],bl),('Pic à 3,47×',['non entier','→ roulement'],am)),
  'Un pic sur un multiple entier vient de l’arbre. Un pic non entier vient du roulement.'),
 (cards([('Bague intérieure','tourne avec l’arbre|bandes latérales à fr',am),('Bague extérieure','fixe|pic net, sans bandes',bl)]),
  'La bague intérieure tourne avec l’arbre : son pic porte des bandes latérales. L’extérieure donne un pic net.'),
 (banner([('5 % d’écart',52,gr),('entre calcul et relevé : normal',38,ik)]),
  'Un écart de cinq pour cent entre le calcul et le relevé est normal : les coefficients sont approchés.'),
 (recap([('fr|n ÷ 60',bl),('Non entier|roulement',am),('Bandes|bague intérieure',gr)],'À toi : identifie ton pic'),
  'À retenir : on calcule, on compare, on vérifie le rang. À toi d’identifier ton pic.'),
])

video('u64-bilan','Le raisonnement par bilan','CHAPITRE 11 · MÉCANIQUE DES FLUIDES APPLIQUÉE',C6,[
 (intro('Le bilan','attendu moins relevé',['Attendu','Relevé','Écart']),
  'Dans cette capsule, tu vas opposer l’attendu au relevé, et localiser une perte de charge.'),
 (banner([('attendu − relevé = écart',56,am),('l’écart ferme la liste',38,ik)]),
  'Attendu moins relevé égale écart. L’écart ferme la liste des hypothèses au lieu de l’ouvrir.'),
 (cards([('Pression bonne au vérin','force qui se perd|dans le vérin',am),('Pression qui n’arrive pas','perte de charge|dans le circuit',bl),('Pression qui tombe en charge','la pompe|ne suit pas',rd)]),
  'Trois familles seulement : la force se perd dans le vérin, la pression se perd en route, ou la pompe ne suit pas.'),
 (banner([('Un manomètre sur la chambre',46,gr),('divise le problème en deux',40,ik)]),
  'Une seule mesure, un manomètre sur la chambre du vérin en charge, divise le problème en deux.'),
 (banner([('Oublier la section côté tige',46,rd),('20 % d’écart « inexpliqué »',40,ik)],box=rd),
  'Oublier la section côté tige crée un faux écart : c’est le calcul qui était faux, pas le vérin.'),
 (banner([('De proche en proche,',48,am),('en marche, dans le sens du fluide',40,ik)]),
  'On relève la pression de proche en proche, machine en charge. La chute anormale désigne le tronçon.'),
 (recap([('Attendu|d’abord',am),('Écart|en %',bl),('En marche|jamais à l’arrêt',gr)],'À toi : localise la chute'),
  'À retenir : un flexible décollé ne se voit qu’en charge. À toi de localiser la chute anormale.'),
])

video('u65-chaine','Calculer une chaîne cinématique','CHAPITRE 12 · TRANSFORMATION ET TRANSMISSION',C6,[
 (intro('La chaîne cinématique','trouver l’étage défaillant',['Calcul','Relevé','Écart']),
  'Dans cette capsule, tu vas calculer une chaîne point par point et lire l’écart au relevé.'),
 (banner([('Rapports × rapports',48,am),('rendements × rendements',48,am)]),
  'Les rapports se multiplient entre eux, les rendements aussi.'),
 (banner([('Le rendement agit sur le couple',46,gr),('jamais sur la vitesse',46,rd)]),
  'Le rendement agit sur le couple et la puissance, jamais sur la vitesse.'),
 (pair(('Vitesse trop basse',['glissement','courroie, limiteur'],am),('Vitesse bonne, couple élevé',['frottement','dans l’étage qui chauffe'],rd)),
  'Vitesse trop basse : quelque chose glisse. Vitesse bonne mais couple élevé : quelque chose frotte.'),
 (banner([('E = ½ J ω²',58,am),('toute l’énergie chauffe la garniture',36,ik)]),
  'Au freinage, toute l’énergie cinétique devient de la chaleur dans la garniture.'),
 (banner([('Frein qui traîne ?',50,am),('à la main, l’arbre doit filer',40,gr)]),
  'Un frein qui traîne : alimentation coupée, l’arbre tourné à la main doit continuer sur sa lancée.'),
 (recap([('Calcul|étage par étage',bl),('Vitesse basse|glissement',am),('Couple haut|frottement',rd)],'À toi : ta chaîne'),
  'À retenir : l’étage où l’écart apparaît est l’étage défaillant. À toi de calculer ta chaîne.'),
])

video('u66-desserrage','Montage à chaud et desserrage','CHAPITRE 4 · USINAGE, ASSEMBLAGE ET THERMIQUE',C6,[
 (intro('L’assemblage','ce que le montage laisse dans la pièce',['Chauffe','Précontrainte','Desserrage']),
  'Dans cette capsule, tu vas recalculer une chauffe et une précontrainte, et analyser un desserrage.'),
 (banner([('ΔT = (serrage + jeu) ÷ (α × D)',48,am),('roulement : 120 °C au maximum',38,rd)]),
  'L’élévation de température vaut le serrage plus le jeu, divisé par alpha fois le diamètre. Jamais plus de cent vingt degrés.'),
 (banner([('Filet graissé',52,rd),('un tiers de précontrainte en plus',40,ik)],box=rd),
  'Un filet graissé au couple prévu à sec donne un tiers de précontrainte en plus : la vis peut casser.'),
 (steps(['Serrage : la précontrainte','Tassement : les surfaces s’écrasent','Relaxation : le métal flue','Desserrage : ça dévisse'],'Les quatre phases',g=[0,0,1,1],dt=0.6),
  'D’abord le serrage, puis le tassement des premières heures, d’où le resserrage prévu.'),
 (steps(['Serrage : la précontrainte','Tassement : les surfaces s’écrasent','Relaxation : le métal flue','Desserrage : ça dévisse'],'Les quatre phases',g=[0,0,0,0]),
  'Ensuite la relaxation, surtout à chaud, puis le desserrage sous vibrations.'),
 (banner([('« Vis resserrée »',52,rd),('ne règle rien',40,ik)],box=rd),
  'Un assemblage bien précontraint ne se desserre pas. Resserrer sans chercher la cause, c’est attendre la casse.'),
 (recap([('120 °C|au maximum',rd),('Graissé|couple réduit',am),('Desserrage|un symptôme',bl)],'À toi : chauffe et précontrainte'),
  'À retenir : on nomme la cause du desserrage. À toi de calculer ta chauffe et ta précontrainte.'),
])

ET=steps(['Recueillir','Calculer','Relever','Comparer','Hiérarchiser','Contrôler','Conclure'],'La démarche',g=[0,0,1,1,2,2,2],dt=0.4)
video('u67-demarche','La démarche en sept étapes','CHAPITRE 13 · SYNTHÈSE ET ÉPREUVE',C6,[
 (intro('Le diagnostic','une méthode, pas une intuition',['7 étapes','3 filtres','Le rapport']),
  'Dans cette capsule, tu vas dérouler la démarche complète sur une machine que tu ne connais pas.'),
 (ET,'Un, recueillir le symptôme et ce qui a changé. Deux, calculer ce que la machine devrait faire.'),
 (ET,'Trois, relever aux points repérés. Quatre, comparer : l’écart désigne la zone.'),
 (ET,'Cinq, classer les hypothèses. Six, un contrôle par hypothèse. Sept, conclure par écrit.'),
 (cards([('Ordre de grandeur','3 % pour 30 % d’écart ?',am),('Cohérence','deux mesures d’accord ?',bl),('Explication partielle','tous les symptômes ?',rd)]),
  'Trois filtres écartent une hypothèse : l’ordre de grandeur, la cohérence entre mesures, l’explication partielle.'),
 (banner([('Deux indices concordants',50,gr),('et aucun qui contredit',42,ik)]),
  'On retient une cause quand deux indices indépendants concordent et qu’aucun ne la contredit.'),
 (banner([('Sans valeur attendue,',48,am),('pas d’écart',48,am)]),
  'Sans valeur attendue, il n’y a pas d’écart. Sans écart, il ne reste que le remplacement au hasard.'),
 (recap([('Calculer|l’attendu',am),('Croiser|deux grandeurs',bl),('Nommer|la cause',gr)],'À toi : remets la démarche en ordre'),
  'À retenir : on nomme la cause, pas la pièce. À toi de remettre la démarche en ordre.'),
])
print('19 scénarios écrits dans videos/src/')
