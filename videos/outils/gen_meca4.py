#!/usr/bin/env python3
"""Capsules vidéo du cours de Mécanique 4e (4EQEM + 4EQMM) et de Mécanique 3TT (chapitre 4).
Une vidéo par chapitre, sur la capsule clé. Contenu repris des capsules de js/meca4-1.js … js/meca4-5.js
et js/meca3tt-4.js (source : le cours de mécanique industrielle 4 QM et le cours de 3TT).
Mécanique 4e : m41 à m412 et m420 ; 3TT : t34. Moteur : outils/infra.py (gabarit), scènes génériques uniquement.
Lancer : python3 videos/outils/gen_meca4.py   → écrit src/m4*.json et src/t34-coupe.json
Segment : (scène, 'texte affiché'[, 'texte lu']). Dès qu'un chiffre, un symbole ou une lettre de formule
est affiché, le texte lu est écrit à la main. Les charges des machines simples sont en kg (kilogrammes-force), comme dans le cours."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from infra import *
C4='Mécanique 4e'; C3='Mécanique 3TT'

# ---------------------------------------------------------------- 1 · M1b
P3=cards([('Cinématique','les mouvements|sans les forces',bl),('Dynamique','les mouvements|avec les forces',am),('Statique','le repos|l’équilibre',gr)],g=[0,1,2],dt=0.6)
video('m41-parties','Les trois parties de la mécanique','CHAPITRE 1 · INTRODUCTION À LA MÉCANIQUE',C4,[
 (intro('La mécanique','trois parties, trois questions',['Cinématique','Dynamique','Statique']),
  'Dans cette capsule, tu vas distinguer les trois parties de la mécanique.'),
 (banner([('Le levier et la roue',60,am),('≈ 150 000 ans',44,ik),('la plus ancienne des sciences techniques',34,mu)]),
  'La mécanique est la plus ancienne des sciences techniques : le levier et la roue remontent à environ 150 000 ans.',
  'La mécanique est la plus ancienne des sciences techniques : le levier et la roue remontent à environ cent cinquante mille ans.'),
 (P3,'La cinématique étudie les mouvements des corps, sans s’occuper des forces qui les provoquent.'),
 (P3,'La dynamique étudie aussi les mouvements, mais en tenant compte cette fois des forces qui les provoquent.'),
 (P3,'La statique étudie les conditions pour qu’un corps reste au repos, ou en mouvement uniforme.'),
 (table(['Partie','Dans ce cours'],[['Cinématique','mouvements, MRU, vitesse de coupe, transmissions'],['Dynamique','leviers, poulies, palans, treuils, crics, plans inclinés'],['Statique','forces, poutres, moments, centre de gravité']],w=[260,760]),
  'Dans ce cours : les mouvements et les transmissions, puis les machines simples, puis les forces et l’équilibre.'),
 (cards([('Ça bouge,','sans parler de forces|→ cinématique',bl),('Ça bouge,','à cause des forces|→ dynamique',am),('Ça ne bouge pas','l’équilibre|→ statique',gr)]),
  'Pour classer une question, demande-toi si ça bouge, et si on s’occupe des forces qui font bouger.'),
 (recap([('Cinématique|les mouvements',bl),('Dynamique|+ les forces',am),('Statique|l’équilibre',gr)],'À toi : classe les questions'),
  'À retenir : cinématique, dynamique, statique. À toi de dire à quelle partie appartient chaque question.'),
])

# ---------------------------------------------------------------- 2 · M2b
video('m42-mouvement','Décrire un mouvement','CHAPITRE 2 · LES MOUVEMENTS',C4,[
 (intro('Un mouvement','quatre éléments pour le décrire',['Origine','Trajectoire','Sens','Vitesse']),
  'Dans cette capsule, tu vas décrire un mouvement avec ses quatre éléments.'),
 (banner([('Un mobile',64,am),('un corps qui se déplace par rapport à un autre',36,ik)]),
  'Un corps est en mouvement par rapport à un autre quand la distance qui les sépare varie. On l’appelle un mobile.'),
 (banner([('Le colis sur le convoyeur',48,ik),('immobile par rapport au tapis',40,gr),('en mouvement par rapport au sol',40,am)]),
  'Le colis posé sur le convoyeur est immobile par rapport au tapis, mais en mouvement par rapport au sol.'),
 (steps(['L’origine : le point de départ','La trajectoire : la ligne suivie','Le sens : continu ou alternatif','La vitesse : uniforme ou variée'],'Quatre éléments',g=[0,0,0,0],dt=0.7),
  'Un mouvement se décrit par quatre éléments : l’origine, la trajectoire, le sens et la vitesse.'),
 (table(['Trajectoire','Exemple'],[['Rectiligne','la mâchoire mobile d’un étau'],['Circulaire','une poulie, un mandrin'],['Hélicoïdale','le vissage d’un écrou'],['Parabolique','un jet d’eau']],w=[320,620]),
  'La trajectoire peut être rectiligne, comme la mâchoire d’un étau, circulaire comme un mandrin, ou hélicoïdale comme un écrou qu’on visse.'),
 (pair(('Le sens',['continu : toujours le même','alternatif : tantôt dans un sens,','tantôt dans l’autre'],bl),('La vitesse',['uniforme : elle reste constante','variée : elle change'],am)),
  'Le sens est continu ou alternatif. La vitesse est uniforme quand elle reste constante, variée quand elle change.'),
 (recap([('Trajectoire|la ligne suivie',am),('Sens|continu ou alternatif',bl),('Vitesse|uniforme ou variée',gr)],'À toi : trouve la trajectoire'),
  'À retenir : une origine, une trajectoire, un sens et une vitesse. À toi de reconnaître la trajectoire de chaque mobile.'),
])

# ---------------------------------------------------------------- 3 · M3a
video('m43-mru','Le mouvement rectiligne uniforme','CHAPITRE 3 · LE MOUVEMENT RECTILIGNE UNIFORME',C4,[
 (intro('Le MRU','en ligne droite, à vitesse constante',['Rectiligne','Uniforme','e = v · t']),
  'Dans cette capsule, tu vas reconnaître un mouvement rectiligne uniforme et utiliser sa formule.'),
 (cards([('Rectiligne','en ligne droite',bl),('Uniforme','à vitesse constante',am)]),
  'Rectiligne veut dire en ligne droite. Uniforme veut dire que la vitesse reste constante.'),
 (banner([('20 m en 5 s',60,am),('puis encore 20 m en 5 s…',40,ik),('des espaces égaux en des temps égaux',36,gr)]),
  'Le mobile parcourt des espaces égaux en des temps égaux : 20 m toutes les 5 s.',
  'Le mobile parcourt des espaces égaux en des temps égaux : vingt mètres toutes les cinq secondes.'),
 (banner([('e = v · t',80,am),('e en m · v en m/s · t en s',38,ik)]),
  'L’espace parcouru est égal à la vitesse multipliée par le temps.',
  'L’espace parcouru est égal à la vitesse multipliée par le temps.'),
 (cards([('v = e / t','pour la vitesse',am),('t = e / v','pour le temps',bl)]),
  'Pour trouver la vitesse, divise l’espace par le temps. Pour trouver le temps, divise l’espace par la vitesse.'),
 (banner([('v = 20 m / 5 s',56,ik),('v = 4 m/s',70,gr)]),
  'Dans l’exemple : 20 m divisés par 5 s, la vitesse vaut 4 m/s.',
  'Dans l’exemple : vingt mètres divisés par cinq secondes, la vitesse vaut quatre mètres par seconde.'),
 (cards([('e','en mètres · m',bl),('v','en mètres par seconde · m/s',am),('t','en secondes · s',gr)]),
  'Calcule toujours en unités SI : l’espace en mètres, la vitesse en mètres par seconde, le temps en secondes.',
  'Calcule toujours en unités èss i : l’espace en mètres, la vitesse en mètres par seconde, le temps en secondes.'),
 (recap([('e = v · t',am),('Espaces égaux|temps égaux',gr),('Unités SI|m · m/s · s',bl)],'À toi : réponds aux questions'),
  'À retenir : e = v · t, en unités SI. À toi de répondre aux questions, puis de faire les exercices sur le MRU.',
  'À retenir : l’espace égale la vitesse fois le temps, en unités èss i. À toi de répondre aux questions, puis de faire les exercices du èm èr u.'),
])

# ---------------------------------------------------------------- 4 · M4a
VN=cards([('Vitesse de coupe · Vc','le chemin du tranchant|en 1 minute · m/min',am),('Vitesse de rotation · n','le nombre de tours|en 1 minute · tr/min',bl)],g=[0,1])
video('m44-coupe','Vitesse de coupe et vitesse de rotation','CHAPITRE 4 · VITESSE DE COUPE ET VITESSE DE ROTATION',C4,[
 (intro('Vitesse de coupe','et vitesse de rotation',['Vc · m/min','n · tr/min']),
  'Dans cette capsule, tu vas relier la vitesse de coupe et la vitesse de rotation d’une machine.'),
 (VN,'La vitesse de coupe, c’est le chemin parcouru en 1 minute par un point du tranchant de l’outil, en mètres par minute.',
  'La vitesse de coupe, c’est le chemin parcouru en une minute par un point du tranchant de l’outil, en mètres par minute.'),
 (VN,'La vitesse de rotation, c’est le nombre de tours faits en 1 minute, en tours par minute.',
  'La vitesse de rotation, c’est le nombre de tours faits en une minute, en tours par minute.'),
 (banner([('1 tour = π · d',64,am),('n tours = π · d · n',50,ik)]),
  'En 1 tour, un point de la pièce parcourt la circonférence : π · d. En n tours, π · d · n.',
  'En un tour, un point de la pièce parcourt la circonférence : pi fois dé. En enne tours, pi fois dé fois enne.'),
 (banner([('Vc = π · d · n / 1000',62,am),('d en mm · n en tr/min · Vc en m/min',36,ik)]),
  'À l’atelier, le diamètre est en millimètres : on divise par 1 000 pour obtenir des mètres par minute.',
  'À l’atelier, le diamètre est en millimètres : on divise par mille pour obtenir des mètres par minute.'),
 (banner([('n = 1000 · Vc / (π · d)',60,am),('la vitesse à régler sur la machine',36,ik)]),
  'Pour régler la machine, on retourne la formule : n = 1000 · Vc / (π · d).',
  'Pour régler la machine, on retourne la formule : enne égale mille fois vé cé, divisé par pi fois dé.'),
 (banner([('Foret de 3 mm · Vc = 30 m/min',42,ik),('n = 1000 × 30 / (3 × 3)',48,am),('≈ 3 333 tr/min',60,gr)]),
  'Exemple du cours, avec π arrondi à 3 : un foret de 3 mm, à 30 m/min, doit tourner à environ 3 333 tr/min.',
  'Exemple du cours, avec pi arrondi à trois : un foret de trois millimètres, à trente mètres par minute, doit tourner à environ trois mille trois cent trente-trois tours par minute.'),
 (cards([('Le fabricant','donne Vc|selon la matière',bl),('Toi','tu calcules n',am),('La machine','tu prends la vitesse|la plus proche',gr)]),
  'Le fabricant de l’outil donne la vitesse de coupe. Toi, tu calcules n et tu choisis la vitesse la plus proche sur la machine.',
  'Le fabricant de l’outil donne la vitesse de coupe. Toi, tu calcules enne et tu choisis la vitesse la plus proche sur la machine.'),
 (recap([('Vc|en m/min',am),('n|en tr/min',bl),('d|en mm',gr)],'À toi : réponds aux questions'),
  'À retenir : Vc = π · d · n / 1000. À toi de répondre aux questions, puis de faire les exercices.',
  'À retenir : vé cé égale pi fois dé fois enne, divisé par mille. À toi de répondre aux questions, puis de faire les exercices.'),
])

# ---------------------------------------------------------------- 5 · M5a
video('m45-transmission','Transmettre ou transformer un mouvement','CHAPITRE 5 · TRANSMISSION ET TRANSFORMATION',C4,[
 (intro('Transmettre ou transformer','un mouvement',['Transmission','Transformation']),
  'Dans cette capsule, tu vas distinguer une transmission d’une transformation de mouvement.'),
 (cards([('Organe menant','celui qui entraîne',am),('Organe mené','celui qui est entraîné',bl)]),
  'Il y a toujours un organe menant, qui entraîne, et un organe mené, qui est entraîné.'),
 (banner([('Transmission',64,bl),('le même mouvement passe de l’un à l’autre',36,ik),('rotation → rotation',46,am)]),
  'Une transmission communique le mouvement sans en changer la nature : une rotation donne une rotation.'),
 (cards([('Roues dentées','les dents se poussent',bl),('Poulies','par une courroie',bl),('Pignons','par une chaîne',bl)]),
  'Exemples de transmission : des roues dentées, des poulies avec une courroie, une chaîne et ses pignons.'),
 (banner([('Transformation',64,co),('le mouvement change de nature',36,ik),('rotation → translation',46,am)]),
  'Une transformation change la nature du mouvement : une rotation devient une translation, ou l’inverse.'),
 (table(['Mécanisme','Ce qui se passe'],[['Vis et écrou','la vis tourne, l’écrou avance'],['Bielle-manivelle','la rotation devient un va-et-vient'],['Pignon et crémaillère','la crémaillère avance en ligne droite']],w=[380,620]),
  'La vis tourne et l’écrou avance. La rotation de la manivelle devient un va-et-vient. Le pignon fait avancer la crémaillère.'),
 (banner([('Le menant et le mené font-ils',40,ik),('le même mouvement ?',40,ik),('oui → transmission · non → transformation',38,am)]),
  'Pour trancher, compare le menant et le mené : s’ils font le même mouvement, c’est une transmission.'),
 (recap([('Transmission|même mouvement',bl),('Transformation|change de nature',co),('Menant|puis mené',am)],'À toi : classe les mécanismes'),
  'À retenir : la transmission garde le mouvement, la transformation le change. À toi de classer les mécanismes.'),
])

# ---------------------------------------------------------------- 6 · M6a
video('m46-poulies','Poulies, courroies et roues de friction','CHAPITRE 6 · LES RAPPORTS DE TRANSMISSION',C4,[
 (intro('Poulies et courroies','la vitesse de la poulie menée',['d · N = d’ · N’','Glissement','Sens']),
  'Dans cette capsule, tu vas calculer la vitesse d’une poulie menée.'),
 (banner([('d · N = d’ · N’',80,am),('diamètre × vitesse : le même des deux côtés',36,ik)]),
  'Pour deux poulies reliées par une courroie, le diamètre multiplié par la vitesse est le même des deux côtés.'),
 (cards([('d · N','diamètre et vitesse|de la poulie menante',am),('d’ · N’','diamètre et vitesse|de la poulie menée',bl)]),
  'd et N : la poulie menante. d’ et N’ : la poulie menée. Les vitesses sont en tours par minute.',
  'Dé et enne, c’est la poulie menante. Dé prime et enne prime, c’est la poulie menée. Les vitesses sont en tours par minute.'),
 (banner([('N’ = N · d / d’',70,am),('la vitesse de la poulie menée',38,ik)]),
  'On en tire la vitesse de la poulie menée : N’ = N · d / d’.',
  'On en tire la vitesse de la poulie menée : enne prime égale enne fois dé, divisé par dé prime.'),
 (banner([('La petite poulie',54,am),('tourne plus vite que la grande',42,ik)]),
  'La petite poulie tourne toujours plus vite que la grande. C’est la même chose pour les roues de friction.'),
 (bars([('Courroie',5,am,'3 à 5 %'),('Roues de friction',15,rd,'10 à 15 %')],20),
  'Attention au glissement : 3 à 5 % avec une courroie, 10 à 15 % avec des roues de friction.',
  'Attention au glissement : trois à cinq pour cent avec une courroie, dix à quinze pour cent avec des roues de friction.'),
 (pair(('Courroie ouverte',['les deux poulies','tournent dans le même sens'],gr),('Courroie croisée',['elle inverse','le sens de rotation'],am)),
  'Avec une courroie ouverte, les poulies tournent dans le même sens. Une courroie croisée inverse le sens.'),
 (recap([('d · N = d’ · N’',am),('Petite poulie|plus vite',bl),('Glissement|3 à 5 %',rd)],'À toi : les deux exercices'),
  'À retenir : d · N = d’ · N’. À toi de faire les deux exercices.',
  'À retenir : dé fois enne égale dé prime fois enne prime. À toi de faire les deux exercices.'),
])

# ---------------------------------------------------------------- 7 · M7b
video('m47-levier','La loi des leviers','CHAPITRE 7 · LES LEVIERS',C4,[
 (intro('La loi des leviers','une seule loi pour les trois genres',['Force','Charge','Appui']),
  'Dans cette capsule, tu vas appliquer la loi des leviers pour trouver une force ou une charge.'),
 (banner([('Un levier',68,am),('une barre rigide qui pivote autour d’un appui',36,ik)]),
  'Un levier est une barre rigide qui pivote autour d’un appui.'),
 (table(['Genre','Au milieu','Exemple'],[['Inter-appui','l’appui','pied de biche'],['Inter-résistant','la charge','brouette'],['Inter-moteur','la force','grue de levage']],w=[340,280,380]),
  'Selon ce qui est au milieu, le levier est inter-appui comme un pied de biche, inter-résistant comme une brouette, ou inter-moteur.'),
 (banner([('F · L = Q · l',84,am),('la force × son bras = la charge × son bras',36,ik)]),
  'Pour les trois genres, la loi est la même : la force fois son bras de levier égale la charge fois le sien.'),
 (cards([('L','le bras de la force|de l’appui jusqu’à F',am),('l','le bras de la charge|de l’appui jusqu’à Q',bl)]),
  'Les bras de levier se mesurent toujours à partir de l’appui, et dans la même unité.'),
 (cards([('F = Q · l / L','pour la force',am),('Q = F · L / l','pour la charge',gr)]),
  'Pour trouver la force, multiplie la charge par son bras, puis divise par le bras de la force.'),
 (banner([('La force perpendiculaire',52,rd),('au bras de levier',42,ik)],box=rd),
  'Attention : il faut toujours considérer la force perpendiculaire au bras de levier.'),
 (recap([('F · L = Q · l',am),('Les bras|depuis l’appui',bl),('Même unité',gr)],'À toi : les trois exercices'),
  'À retenir : F · L = Q · l, avec les bras mesurés depuis l’appui. À toi de faire les trois exercices.',
  'À retenir : èf fois grand èl égale ku fois petit èl, avec les bras mesurés depuis l’appui. À toi de faire les trois exercices.'),
])

# ---------------------------------------------------------------- 8 · M8a
PL=cards([('Poulie fixe','F = Q|change la direction',bl),('Poulie mobile','F = Q / 2|câble deux fois plus long',am),('Palan','F = Q / n|n brins porteurs',gr)],g=[0,1,2],dt=0.6)
video('m48-palan','Poulies et palans','CHAPITRE 8 · POULIES, PALANS, TREUILS ET CRICS',C4,[
 (intro('Poulies et palans','soulever plus lourd que soi',['Poulie fixe','Poulie mobile','Palan']),
  'Dans cette capsule, tu vas calculer l’effort pour lever une charge avec des poulies.'),
 (banner([('Ce qu’on gagne en force,',50,gr),('on le perd en chemin parcouru',50,am),('la règle d’or des machines simples',34,mu)]),
  'La règle d’or des machines simples : ce qu’on gagne en force, on le perd en chemin parcouru.'),
 (PL,'La poulie fixe ne fait que changer la direction de l’effort : la force est égale à la charge.'),
 (PL,'La poulie mobile divise l’effort par deux, mais il faut tirer deux fois plus de câble.'),
 (PL,'Le palan répartit la charge sur les brins qui la portent : la force, c’est la charge divisée par le nombre de brins.'),
 (banner([('500 kg sur 6 brins',52,ik),('F = 500 / 6 ≈ 83 kg',56,am),('lever de 16 m : 16 × 6 = 96 m de câble',38,co)]),
  'Exemple du cours : 500 kg sur 6 brins, il faut environ 83 kg. Mais pour lever de 16 m, on tire 96 m de câble.',
  'Exemple du cours : cinq cents kilos sur six brins, il faut environ quatre-vingt-trois kilos. Mais pour lever de seize mètres, on tire nonante-six mètres de câble.'),
 (banner([('Le palan différentiel',52,am),('F = Q · (R − r) / (2 · R)',52,ik),('R et r proches : on force moins',38,gr)]),
  'Dans le palan différentiel, plus la différence entre les deux rayons est petite, moins il faut forcer.'),
 (recap([('Fixe|F = Q',bl),('Mobile|F = Q / 2',am),('Palan|F = Q / n',gr)],'À toi : les deux exercices'),
  'À retenir : compte les brins qui portent la charge. À toi de faire les deux exercices.'),
])

# ---------------------------------------------------------------- 9 · M9a
PI=table(['Cas','L’effort','Formule'],[['1','parallèle au plan','F = Q · sin α'],['2','horizontal','H = Q · tg α'],['3','à un angle β du plan','F = Q · sin α / cos β']],w=[120,420,440],g=[0,1,2])
video('m49-plan','Le plan incliné','CHAPITRE 9 · PLANS INCLINÉS, VIS ET COINS',C4,[
 (intro('Le plan incliné','la deuxième machine simple',['sin α','tg α','Rampe']),
  'Dans cette capsule, tu vas calculer l’effort pour monter une charge sur un plan incliné.'),
 (banner([('Un plan rigide incliné',52,am),('d’un angle α, supposé sans frottement',38,ik)]),
  'Le plan incliné est un plan rigide, supposé sans frottement, incliné d’un angle α.',
  'Le plan incliné est un plan rigide, supposé sans frottement, incliné d’un angle alpha.'),
 (PI,'Premier cas, l’effort est parallèle au plan : F = Q · sin α.',
  'Premier cas, l’effort est parallèle au plan : èf égale ku fois sinus alpha.'),
 (PI,'Deuxième cas, l’effort est horizontal : H = Q · tg α.',
  'Deuxième cas, l’effort est horizontal : ache égale ku fois tangente alpha.'),
 (PI,'Troisième cas, l’effort fait un angle β avec le plan : on divise encore par cos β.',
  'Troisième cas, l’effort fait un angle bêta avec le plan : on divise encore par cosinus bêta.'),
 (banner([('Calculatrice en mode DEG',54,am),('pour sin, cos et tg',42,ik)]),
  'Pour sin, cos et tg, mets ta calculatrice en mode degrés.',
  'Pour sinus, cosinus et tangente, mets ta calculatrice en mode degrés.'),
 (pair(('Pente douce',['moins d’effort','mais une rampe plus longue'],gr),('Pente raide',['plus d’effort','mais une rampe plus courte'],am)),
  'Une pente plus douce demande moins d’effort, mais une rampe plus longue.'),
 (cards([('Rampe','de chargement',bl),('Tapis','incliné',bl),('Glissière','de pièces',bl)]),
  'À l’atelier, une rampe de chargement, un tapis incliné ou une glissière de pièces sont des plans inclinés.'),
 (recap([('Parallèle|Q · sin α',am),('Horizontal|Q · tg α',bl),('Mode DEG',gr)],'À toi : les deux exercices'),
  'À retenir : effort parallèle au plan, F = Q · sin α. À toi de faire les deux exercices.',
  'À retenir : effort parallèle au plan, èf égale ku fois sinus alpha. À toi de faire les deux exercices.'),
])

# ---------------------------------------------------------------- 10 · M10b
VF=steps(['Le point d’application : où elle agit','La direction : la droite sur laquelle elle agit','Le sens : vers où pointe la flèche','L’intensité : la longueur, selon l’échelle'],'Les quatre caractéristiques',g=[0,0,1,1],dt=0.8)
video('m410-force','Représenter une force','CHAPITRE 10 · LES FORCES',C4,[
 (intro('Une force','se dessine par un vecteur',['Point','Direction','Sens','Intensité']),
  'Dans cette capsule, tu vas représenter une force par un vecteur, à l’échelle.'),
 (banner([('Une force',68,am),('se dessine par une flèche : le vecteur',38,ik)]),
  'Une force se représente par une flèche : on l’appelle un vecteur.'),
 (VF,'Un vecteur a un point d’application, comme le crochet d’une grue, et une direction : horizontale, verticale ou oblique.'),
 (VF,'Il a aussi un sens, donné par la pointe de la flèche, et une intensité, donnée par sa longueur.'),
 (banner([('Échelle : 1 cm = 100 N',52,bl),('500 N → une flèche de 5 cm',56,am)]),
  'À l’échelle de 1 cm pour 100 N, une force de 500 N se dessine par une flèche de 5 cm.',
  'À l’échelle d’un centimètre pour cent nioutons, une force de cinq cents nioutons se dessine par une flèche de cinq centimètres.'),
 (cards([('Longueur','= force ÷ échelle',am),('Force','= longueur × échelle',gr)]),
  'Pour trouver la longueur, divise la force par l’échelle. Pour retrouver la force, multiplie la longueur par l’échelle.'),
 (recap([('Point|direction',bl),('Sens|intensité',am),('Échelle|cm pour N',gr)],'À toi : dessine à l’échelle'),
  'À retenir : quatre caractéristiques et une échelle. À toi de dessiner les vecteurs à l’échelle.'),
])

# ---------------------------------------------------------------- 11 · M11c
PO=steps(['Les forces : F1 + F2 = RA + RB','Les moments par rapport à A : leur somme est nulle','RB par les moments, puis RA par différence'],'Deux conditions d’équilibre',g=[0,1,2],dt=0.6)
video('m411-poutre','L’équilibre des poutres','CHAPITRE 11 · FORCES PARALLÈLES ET ÉQUILIBRE DES POUTRES',C4,[
 (intro('L’équilibre des poutres','ce que supporte chaque appui',['RA','RB','Moments']),
  'Dans cette capsule, tu vas calculer ce que supporte chaque appui d’une poutre.'),
 (banner([('Une poutre sur deux appuis',50,ik),('A et B la repoussent : RA et RB',44,am)]),
  'Une poutre chargée repose sur deux appuis, A et B. Chacun la repousse avec une réaction : RA et RB.',
  'Une poutre chargée repose sur deux appuis, a et bé. Chacun la repousse avec une réaction : èr a et èr bé.'),
 (PO,'Première condition : la somme des charges est égale à la somme des réactions.'),
 (PO,'Deuxième condition : par rapport à l’appui A, les moments qui font tourner dans un sens égalent ceux qui font tourner dans l’autre.',
  'Deuxième condition : par rapport à l’appui a, les moments qui font tourner dans un sens égalent ceux qui font tourner dans l’autre.'),
 (PO,'Tu trouves RB avec les moments, puis RA par différence.',
  'Tu trouves èr bé avec les moments, puis èr a par différence.'),
 (banner([('Poutre de 10 m · 14 t de charges',42,ik),('10 × 2 + 4 × 7 = 48 = RB × 10',46,am),('RB = 4,8 t · RA = 9,2 t',56,gr)]),
  'Exemple du cours : une poutre de 10 m et 14 t de charges. Les moments donnent RB = 4,8 t, donc RA = 9,2 t.',
  'Exemple du cours : une poutre de dix mètres et quatorze tonnes de charges. Les moments donnent èr bé égale quatre virgule huit tonnes, donc èr a égale neuf virgule deux tonnes.'),
 (cards([('Pont roulant','le chemin de roulement',co),('Palonnier','chaque élingue',co),('Passerelle','chaque appui',co)]),
  'Avant de lever ou de poser une charge, on vérifie ce que supporte chaque appui ou chaque élingue.'),
 (recap([('Les forces|= RA + RB',am),('Les moments|nuls en A',bl),('RA|par différence',gr)],'À toi : les deux exercices'),
  'À retenir : la somme des forces, puis les moments par rapport à A. À toi de faire les deux exercices.',
  'À retenir : la somme des forces, puis les moments par rapport à a. À toi de faire les deux exercices.'),
])

# ---------------------------------------------------------------- 12 · M12a
video('m412-moment','Le moment d’une force et le couple','CHAPITRE 12 · LE MOMENT D’UNE FORCE',C4,[
 (intro('Le moment d’une force','l’effet de rotation',['M = F · d','N·m','Couple']),
  'Dans cette capsule, tu vas calculer le moment d’une force et reconnaître un couple.'),
 (banner([('L’effet de rotation',54,ik),('dépend de la force ET de la distance',42,am)]),
  'Sur une poutre encastrée, l’effet de rotation dépend à la fois de la force et de sa distance à l’encastrement.'),
 (banner([('M = F · d',84,am),('M en N·m · F en N · d en m',38,ik)]),
  'Leur produit s’appelle le moment : M = F · d, en N·m.',
  'Leur produit s’appelle le moment : èm égale èf fois dé, en niouton-mètres.'),
 (banner([('d : la distance perpendiculaire',48,am),('entre le point O et la force',40,ik)]),
  'Attention : d est la distance perpendiculaire entre le point de rotation et la force.',
  'Attention : dé est la distance perpendiculaire entre le point de rotation et la force.'),
 (pair(('Sens horlogique',['moment positif (+)'],gr),('Sens anti-horlogique',['moment négatif (−)'],am)),
  'Par convention, le moment est positif dans le sens horlogique, et négatif dans le sens anti-horlogique.'),
 (banner([('Le couple',64,am),('deux forces égales, parallèles, de sens contraires',36,ik),('pas de résultante : il fait tourner',40,gr)]),
  'Un couple, ce sont deux forces égales, parallèles et de sens contraires. Il n’a pas de résultante : il fait tourner.'),
 (banner([('Une rallonge sur la clé',50,rd),('d augmente, le moment aussi',42,ik),('le filetage peut s’arracher',40,rd)],box=rd),
  'Une rallonge sur la clé augmente d, donc le moment, pour la même force : tu risques d’arracher le filetage.',
  'Une rallonge sur la clé augmente la distance, donc le moment, pour la même force : tu risques d’arracher le filetage.'),
 (recap([('M = F · d',am),('En N·m',bl),('d|perpendiculaire',gr)],'À toi : les trois exercices'),
  'À retenir : M = F · d, avec la distance perpendiculaire. À toi de faire les trois exercices.',
  'À retenir : èm égale èf fois dé, avec la distance perpendiculaire. À toi de faire les trois exercices.'),
])

# ---------------------------------------------------------------- 20 · M20b
LV=steps(['Le zéro du vernier : les mm entiers à sa gauche','Le trait qui coïncide : son numéro × la précision','J’additionne les deux'],'Les trois temps',g=[0,1,2],dt=0.6)
video('m420-vernier','Lire un vernier','CHAPITRE 20 · L’OUTILLAGE DU MÉCANICIEN',C4,[
 (intro('Lire un vernier','en trois temps',['Règle','Vernier','Addition']),
  'Dans cette capsule, tu vas lire un pied à coulisse au vernier, en trois temps.'),
 (cards([('La règle','les millimètres entiers',bl),('Le vernier','la fraction de millimètre',am)]),
  'La règle donne les millimètres entiers. Le vernier, la petite échelle mobile, donne la fraction de millimètre.'),
 (banner([('Sur la règle, le « 5 »',50,ik),('= 50 mm',64,am),('les nombres indiquent les cm',36,mu)]),
  'Attention : sur la règle, les nombres indiquent les centimètres. Le 5 correspond à 50 mm.',
  'Attention : sur la règle, les nombres indiquent les centimètres. Le cinq correspond à cinquante millimètres.'),
 (table(['Vernier','Divisions','Un trait vaut'],[['1/10','10','0,1 mm'],['1/20','20','0,05 mm'],['1/50','50','0,02 mm']],w=[300,300,380]),
  'Selon le modèle, un trait du vernier vaut 0,1 mm, 0,05 mm ou 0,02 mm. Le 1/50 est le plus courant à l’atelier.',
  'Selon le modèle, un trait du vernier vaut zéro virgule un millimètre, zéro virgule zéro cinq ou zéro virgule zéro deux millimètre. Le un cinquantième est le plus courant à l’atelier.'),
 (LV,'Un : repère le zéro du vernier. Le trait de la règle juste à sa gauche donne les millimètres entiers.'),
 (LV,'Deux : cherche le trait du vernier qui coïncide avec un trait de la règle, et multiplie son numéro par la précision.'),
 (LV,'Trois : additionne les deux.'),
 (banner([('6 mm + 6 × 0,1 mm',54,ik),('= 6,6 mm',70,gr)]),
  'Exemple au 1/10 : le zéro est après 6 mm et le 6e trait coïncide. Lecture : 6,6 mm.',
  'Exemple au un dixième : le zéro est après six millimètres et le sixième trait coïncide. Lecture : six virgule six millimètres.'),
 (banner([('Becs fermés :',46,ik),('le zéro en face du zéro ?',50,am),('sinon, l’instrument est faussé : signale-le',36,rd)]),
  'Avant de mesurer, ferme les becs : le zéro du vernier doit être en face du zéro de la règle. Sinon, signale-le.'),
 (recap([('Règle|mm entiers',bl),('Vernier|la fraction',am),('J’additionne',gr)],'À toi : remets la lecture dans l’ordre'),
  'À retenir : les millimètres sur la règle, la fraction sur le vernier, puis on additionne. À toi de remettre la lecture dans l’ordre.'),
])

# ============================ 3TT · chapitre 4 · T4d ============================
EX=steps(['D = 10 mm = 0,01 m · acier doux : Vc = 25 m/min','n = 25 ÷ (3,14 × 0,01) = 796 tr/min','Le cran juste en dessous : 750 tr/min'],'Percer de l’acier doux',g=[0,1,2],dt=0.6)
video('t34-coupe','La vitesse de coupe','CHAPITRE 2.4 · LE MOUVEMENT CIRCULAIRE UNIFORME',C3,[
 (intro('La vitesse de coupe','régler la perceuse',['Vc','Le tableau','n']),
  'Dans cette capsule, tu vas trouver la vitesse de rotation à régler sur une perceuse.'),
 (banner([('Un foret qui bleuit',58,rd),('il a tourné trop vite',42,ik)],box=rd),
  'Trop vite, le foret chauffe, bleuit et s’abîme. Trop lentement, on perd du temps.'),
 (banner([('Vc = π × D × n',70,am),('la vitesse du bord, en m/min',40,ik)]),
  'La vitesse de coupe, c’est la vitesse du bord de l’outil, en mètres par minute. Sur une perceuse, D est le diamètre du foret.',
  'La vitesse de coupe, c’est la vitesse du bord de l’outil, en mètres par minute. Sur une perceuse, dé est le diamètre du foret.'),
 (table(['Matière usinée','Vc (outil HSS)'],[['Acier doux','25 à 30 m/min'],['Acier inoxydable','10 à 15 m/min'],['Aluminium','60 à 100 m/min']],w=[460,460]),
  'On ne calcule pas la vitesse de coupe : on la lit dans un tableau, selon la matière usinée et la matière de l’outil.'),
 (banner([('n = Vc ÷ (π × D)',66,am),('D en mètres · n en tr/min',40,ik)]),
  'Puis on calcule les tours à régler : n = Vc ÷ (π × D), avec D en mètres.',
  'Puis on calcule les tours à régler : enne égale vé cé, divisé par pi fois dé, avec dé en mètres.'),
 (EX,'Exemple : un foret de 10 mm dans de l’acier doux. On convertit : 0,01 m, et on lit 25 m/min.',
  'Exemple : un foret de dix millimètres dans de l’acier doux. On convertit : zéro virgule zéro un mètre, et on lit vingt-cinq mètres par minute.'),
 (EX,'On calcule : 25 divisé par 3,14 fois 0,01, cela donne 796 tr/min.',
  'On calcule : vingt-cinq, divisé par trois virgule quatorze fois zéro virgule zéro un, cela donne sept cent nonante-six tours par minute.'),
 (EX,'Sur la machine, on choisit le cran juste en dessous : 750 tr/min.',
  'Sur la machine, on choisit le cran juste en dessous : sept cent cinquante tours par minute.'),
 (banner([('÷ 1 000 avec D en mm',50,bl),('c’est le même calcul',42,ik)]),
  'Dans d’autres documents, tu verras divisé par 1 000, avec D en millimètres : c’est le même calcul.',
  'Dans d’autres documents, tu verras divisé par mille, avec dé en millimètres : c’est le même calcul.'),
 (recap([('Vc|dans le tableau',bl),('n|= Vc ÷ (π × D)',am),('Le cran|juste en dessous',gr)],'À toi : calcule tes réglages'),
  'À retenir : on lit Vc, on calcule n, on prend le cran juste en dessous. À toi de calculer tes réglages.',
  'À retenir : on lit vé cé, on calcule enne, on prend le cran juste en dessous. À toi de calculer tes réglages.'),
])

# ============================ 3TT · chapitre 2.4 · une vidéo par étape (T4a à T4g) ============================
H3='CHAPITRE 2.4 · LE MOUVEMENT CIRCULAIRE UNIFORME'

EXa=steps(['Je convertis : 2 min, déjà en minutes','J’écris : n = tours ÷ durée','Je calcule : 1 200 ÷ 2 = 600','Je réponds : n = 600 tr/min'],'Les quatre cases · 1 200 tours en 2 min',g=[0,0,1,1],dt=0.6)
video('t34a-tours','Compter les tours',H3,C3,[
 (intro('Compter les tours','la vitesse de rotation',['n','tr/min']),
  'Dans cette capsule, tu vas calculer une vitesse de rotation.'),
 (banner([('Une roue de vélo à l’envers',50,ik),('combien de tours en une minute ?',46,am)]),
  'Retourne un vélo et fais tourner la roue avant : combien de tours fait-elle en une minute ?'),
 (banner([('n = tours ÷ minutes',68,am),('n en tr/min',40,ik)]),
  'Ce nombre, c’est la vitesse de rotation n : le nombre de tours divisé par la durée en minutes.',
  'Ce nombre, c’est la vitesse de rotation, enne : le nombre de tours divisé par la durée en minutes.'),
 (banner([('Le bord comme le milieu',52,ik),('font le même nombre de tours',46,gr)]),
  'Tous les points d’une pièce qui tourne font le même nombre de tours : le bord comme le milieu.'),
 (table(['Ce qui tourne','Vitesse courante'],[['Moteur asynchrone 4 pôles','≈ 1 450 tr/min'],['Moteur asynchrone 2 pôles','≈ 2 850 tr/min'],['Touret à meuler','2 850 tr/min'],['Tour parallèle, broche','40 à 2 000 tr/min']],w=[560,420]),
  'Sur les plaques des moteurs de l’atelier, tu lis environ 1 450 ou 2 850 tr/min.',
  'Sur les plaques des moteurs de l’atelier, tu lis environ mille quatre cent cinquante ou deux mille huit cent cinquante tours par minute.'),
 (banner([('30 s = 0,5 min',64,rd),('les secondes d’abord en minutes',40,ik)],box=rd),
  'Attention : si la durée est en secondes, mets-la d’abord en minutes. 30 s, c’est 0,5 min.',
  'Attention : si la durée est en secondes, mets-la d’abord en minutes. Trente secondes, c’est zéro virgule cinq minute.'),
 (EXa,'Exemple : une perceuse fait 1 200 tours en 2 minutes. La durée est déjà en minutes, et n égale les tours divisés par la durée.',
  'Exemple : une perceuse fait mille deux cents tours en deux minutes. La durée est déjà en minutes, et enne égale les tours divisés par la durée.'),
 (EXa,'On calcule 1 200 divisé par 2 : n = 600 tr/min.',
  'On calcule mille deux cents divisé par deux : enne égale six cents tours par minute.'),
 (recap([('n|en tr/min',am),('Tours|÷ minutes',bl),('Secondes|→ minutes',rd)],'À toi : calcule n'),
  'À retenir : la vitesse de rotation, ce sont des tours par minute. À toi de calculer les vitesses de rotation.'),
])

video('t34b-circonference','La circonférence',H3,C3,[
 (intro('La circonférence','la longueur d’un tour',['π','C = π × D']),
  'Dans cette capsule, tu vas calculer la longueur d’un tour : la circonférence.'),
 (banner([('Un tour de roue',58,ik),('la trace au sol = la circonférence C',42,am)]),
  'Une roue fait un tour complet. La longueur de sa trace au sol, c’est la circonférence.'),
 (banner([('trace ÷ D',66,am),('toujours un peu plus de 3',42,ik)]),
  'Quel que soit le diamètre, la trace divisée par le diamètre donne toujours un peu plus de 3.',
  'Quel que soit le diamètre, la trace divisée par le diamètre donne toujours un peu plus de trois.'),
 (banner([('π ≈ 3,14',80,am),('3,14159… arrondi à 3,14',38,ik)]),
  'Ce nombre s’appelle π. Il ne tombe jamais juste : on l’arrondit à 3,14.',
  'Ce nombre s’appelle pi. Il ne tombe jamais juste : on l’arrondit à trois virgule quatorze.'),
 (banner([('C = π × D',84,am),('C et D dans la même unité',38,ik)]),
  'La circonférence, c’est π fois le diamètre, les deux dans la même unité.',
  'La circonférence, c’est pi fois le diamètre, les deux dans la même unité.'),
 (banner([('Si on te donne le rayon :',46,ik),('D = 2 × r',68,rd)],box=rd),
  'Attention : si on te donne le rayon, le diamètre vaut le double.'),
 (banner([('Roue de 0,70 m',50,ik),('3,14 × 0,70 = 2,198',54,am),('C ≈ 2,20 m',66,gr)]),
  'Exemple : une roue de vélo de 0,70 m. 3,14 fois 0,70, cela fait 2,20 m : à chaque tour, la roue avance de 2,20 m.',
  'Exemple : une roue de vélo de zéro virgule septante mètre. Trois virgule quatorze fois zéro virgule septante, cela fait deux virgule vingt mètres : à chaque tour, la roue avance de deux virgule vingt mètres.'),
 (recap([('C = π × D',am),('π ≈ 3,14',bl),('D = 2 × r',rd)],'À toi : calcule la circonférence'),
  'À retenir : la circonférence, c’est π fois le diamètre. À toi de calculer les circonférences.',
  'À retenir : la circonférence, c’est pi fois le diamètre. À toi de calculer les circonférences.'),
])

EXc=steps(['D = 0,70 m · n = 200 tr/min','v = 3,14 × 0,70 × 200 = 439,6 m/min','439,6 ÷ 60 = 7,33 m/s'],'Le vélo',g=[0,1,2],dt=0.6)
video('t34c-bord','La vitesse du bord',H3,C3,[
 (intro('La vitesse du bord','la vitesse circonférentielle',['v = π × D × n','m/min','m/s']),
  'Dans cette capsule, tu vas calculer la vitesse d’un point du bord d’une pièce qui tourne.'),
 (banner([('2,20 m par tour × 200 tr/min',48,ik),('≈ 440 m par minute',58,am)]),
  'Ta roue de vélo avance de 2,20 m par tour et fait 200 tours par minute : environ 440 m par minute.',
  'Ta roue de vélo avance de deux virgule vingt mètres par tour et fait deux cents tours par minute : environ quatre cent quarante mètres par minute.'),
 (banner([('v = π × D × n',76,am),('D en m · n en tr/min · v en m/min',36,ik)]),
  'La vitesse du bord, c’est la circonférence multipliée par le nombre de tours par minute.'),
 (banner([('m/min ÷ 60 = m/s',64,bl),('pour des mètres par seconde',38,ik)]),
  'Le résultat est en mètres par minute. Pour des mètres par seconde, divise par 60.',
  'Le résultat est en mètres par minute. Pour des mètres par seconde, divise par soixante.'),
 (banner([('Sur un touret à meuler',50,ik),('les étincelles partent tout droit',44,am),('à la vitesse du bord',40,ik)]),
  'Sur un touret, les étincelles partent tout droit, à la vitesse du bord : celle qu’aurait un point qui se détache.'),
 (pair(('Loin de l’axe',['même nombre de tours','il va plus vite'],am),('Près de l’axe',['même nombre de tours','il va moins vite'],bl)),
  'Tous les points font le même nombre de tours, mais plus un point est loin de l’axe, plus il va vite.'),
 (EXc,'Exemple : la roue de vélo de 0,70 m tourne à 200 tr/min.',
  'Exemple : la roue de vélo de zéro virgule septante mètre tourne à deux cents tours par minute.'),
 (EXc,'On calcule 3,14 fois 0,70 fois 200 : 439,6 m/min.',
  'On calcule trois virgule quatorze fois zéro virgule septante fois deux cents : quatre cent trente-neuf virgule six mètres par minute.'),
 (EXc,'On divise par 60 : 7,33 m/s.',
  'On divise par soixante : sept virgule trente-trois mètres par seconde.'),
 (recap([('v = π × D × n',am),('D|en mètres',bl),('÷ 60|pour des m/s',gr)],'À toi : calcule la vitesse du bord'),
  'À retenir : v = π × D × n, avec D en mètres. À toi de calculer la vitesse du bord.',
  'À retenir : vé égale pi fois dé fois enne, avec dé en mètres. À toi de calculer la vitesse du bord.'),
])

EXe=steps(['1 500 ÷ 60 = 25 tours par seconde','25 × 6,28 = 157 rad/s'],'Un moteur à 1 500 tr/min',g=[0,1],dt=0.6)
video('t34e-angulaire','Les angles et la vitesse angulaire',H3,C3,[
 (intro('Les angles','et la vitesse angulaire',['Tour','Degré','Radian','ω']),
  'Dans cette capsule, tu vas passer des tours aux degrés et aux radians, et calculer une vitesse angulaire.'),
 (banner([('1 radian',68,am),('l’angle découpé par une ficelle',40,ik),('aussi longue que le rayon',40,ik)]),
  'Pose une ficelle aussi longue que le rayon sur le bord d’un cercle : l’angle qu’elle découpe vaut un radian.'),
 (banner([('1 tour = 360° = 6,28 rad',60,am),('2 × π = 6,28',42,ik)]),
  'Dans un tour, on place un peu plus de six rayons : un tour vaut 360 degrés, ou 6,28 radians.',
  'Dans un tour, on place un peu plus de six rayons : un tour vaut trois cent soixante degrés, ou six virgule vingt-huit radians.'),
 (banner([('90° = ¼ de tour',56,ik),('6,28 ÷ 4 = 1,57 rad',58,am)]),
  'Pour convertir, passe toujours par le tour : 90 degrés, c’est un quart de tour, donc 1,57 rad.',
  'Pour convertir, passe toujours par le tour : nonante degrés, c’est un quart de tour, donc un virgule cinquante-sept radian.'),
 (banner([('ω = n ÷ 60 × 6,28',64,am),('n en tr/min · ω en rad/s',40,ik)]),
  'La vitesse angulaire ω, c’est l’angle balayé en une seconde : les tours par seconde, fois 6,28.',
  'La vitesse angulaire, oméga, c’est l’angle balayé en une seconde : les tours par seconde, fois six virgule vingt-huit.'),
 (EXe,'Exemple : un moteur à 1 500 tr/min fait 25 tours par seconde.',
  'Exemple : un moteur à mille cinq cents tours par minute fait vingt-cinq tours par seconde.'),
 (EXe,'25 fois 6,28 : ω = 157 rad/s.',
  'Vingt-cinq fois six virgule vingt-huit : oméga égale cent cinquante-sept radians par seconde.'),
 (banner([('1 500 tr/min = 157 rad/s',54,rd),('n et ω ne sont pas les mêmes nombres',38,ik)],box=rd),
  'Attention : n et ω ne sont pas les mêmes nombres. 1 500 tr/min, c’est 157 rad/s, pas 1 500.',
  'Attention : enne et oméga ne sont pas les mêmes nombres. Mille cinq cents tours par minute, c’est cent cinquante-sept radians par seconde, pas mille cinq cents.'),
 (banner([('v = ω × r',76,am),('une autre façon de trouver la vitesse du bord',34,ik)]),
  'Un point à r mètres de l’axe va à ω fois r mètres par seconde : une autre façon de trouver la vitesse du bord.',
  'Un point à èr mètres de l’axe va à oméga fois èr mètres par seconde : une autre façon de trouver la vitesse du bord.'),
 (recap([('1 tour|= 6,28 rad',bl),('ω|= n ÷ 60 × 6,28',am),('n ≠ ω',rd)],'À toi : radians et ω'),
  'À retenir : un tour vaut 6,28 radians, et ω part des tours par seconde. À toi de calculer.',
  'À retenir : un tour vaut six virgule vingt-huit radians, et oméga part des tours par seconde. À toi de calculer.'),
])

EXf=steps(['n2 = 1 440 × 100 ÷ 300 = 480 tr/min','i = 480 ÷ 1 440 = 0,33 → réducteur'],'Moteur à 1 440 tr/min · poulies 100 et 300 mm',g=[0,1],dt=0.6)
video('t34f-transmission','Les transmissions',H3,C3,[
 (intro('Les transmissions','réduire ou multiplier la vitesse',['n1 × D1 = n2 × D2','Z','i']),
  'Dans cette capsule, tu vas calculer la vitesse de sortie d’une transmission.'),
 (cards([('Arbre menant · n1','reçoit le mouvement|du moteur',am),('Arbre mené · n2','il est entraîné',bl)]),
  'L’arbre menant reçoit le mouvement du moteur, à la vitesse n1. L’arbre mené est entraîné, à la vitesse n2.',
  'L’arbre menant reçoit le mouvement du moteur, à la vitesse enne un. L’arbre mené est entraîné, à la vitesse enne deux.'),
 (banner([('Au point de contact,',48,ik),('la vitesse est la même des deux côtés',44,am)]),
  'Courroie, chaîne ou engrenages : au point de contact, la vitesse est la même des deux côtés.'),
 (banner([('n1 × D1 = n2 × D2',68,am),('ce qui est grand tourne lentement',42,ik)]),
  'Pour des poulies : n1 × D1 = n2 × D2. Ce qui est grand tourne lentement.',
  'Pour des poulies : enne un fois dé un égale enne deux fois dé deux. Ce qui est grand tourne lentement.'),
 (banner([('n1 × Z1 = n2 × Z2',68,am),('engrenages et chaînes : on compte les dents',36,ik)]),
  'Pour les engrenages et les chaînes, on compte les dents : n1 × Z1 = n2 × Z2.',
  'Pour les engrenages et les chaînes, on compte les dents : enne un fois zède un égale enne deux fois zède deux.'),
 (cards([('i < 1','réducteur',gr),('i = 1','rien ne change',bl),('i > 1','multiplicateur',am)]),
  'Le rapport i = n2 ÷ n1. Plus petit que 1, c’est un réducteur ; plus grand que 1, un multiplicateur.',
  'Le rapport i égale enne deux divisé par enne un. Plus petit que un, c’est un réducteur ; plus grand que un, un multiplicateur.'),
 (EXf,'Exemple : un moteur à 1 440 tr/min, une poulie de 100 mm qui entraîne une poulie de 300 mm. On trouve 480 tr/min.',
  'Exemple : un moteur à mille quatre cent quarante tours par minute, une poulie de cent millimètres qui entraîne une poulie de trois cents millimètres. On trouve quatre cent quatre-vingts tours par minute.'),
 (EXf,'Le rapport vaut 480 divisé par 1 440, soit 0,33 : c’est un réducteur.',
  'Le rapport vaut quatre cent quatre-vingts divisé par mille quatre cent quarante, soit zéro virgule trente-trois : c’est un réducteur.'),
 (recap([('n1 × D1|= n2 × D2',am),('n1 × Z1|= n2 × Z2',bl),('i = n2 ÷ n1',gr)],'À toi : poulies, engrenages, rapport'),
  'À retenir : ce qui est grand tourne lentement. À toi de calculer les transmissions.'),
])

TU=table(['Grandeur','Unité','Ce qu’elle dit'],[['n','tr/min','les tours par minute'],['ω','rad/s','l’angle balayé par seconde'],['Vc','m/min','la vitesse du bord, à l’atelier'],['v','m/s','la vitesse du bord, en unités de base']],w=[220,220,580],g=[0,0,1,1])
EXg=steps(['D = 200 mm = 0,2 m','ω = 2 850 ÷ 60 × 6,28 = 298,3 rad/s','Vc = 3,14 × 0,2 × 2 850 = 1 789,8 m/min','v = 1 789,8 ÷ 60 = 29,8 m/s'],'La meule de 200 mm à 2 850 tr/min',g=[0,0,1,2],dt=0.6)
video('t34g-unites','Une rotation, quatre unités',H3,C3,[
 (intro('Une rotation','quatre unités',['n','ω','Vc','v']),
  'Dans cette capsule, tu vas décrire une même rotation dans les quatre unités du chapitre.'),
 (banner([('Meule de 200 mm à 2 850 tr/min',46,ik),('2 850 · 298 · 1 790 · 29,8',54,am),('qui a raison ?',42,ik)]),
  'Une meule de 200 mm tourne à 2 850 tr/min. Le moteur dit 2 850, la formule 298, le tableau 1 790, la sécurité 29,8. Qui a raison ?',
  'Une meule de deux cents millimètres tourne à deux mille huit cent cinquante tours par minute. Le moteur dit deux mille huit cent cinquante, la formule deux cent nonante-huit, le tableau mille sept cent nonante, la sécurité vingt-neuf virgule huit. Qui a raison ?'),
 (TU,'n compte les tours par minute ; ω, l’angle balayé chaque seconde.',
  'Enne compte les tours par minute ; oméga, l’angle balayé chaque seconde.'),
 (TU,'Vc et v disent la vitesse du bord : en mètres par minute à l’atelier, en mètres par seconde en unités de base.',
  'Vé cé et vé disent la vitesse du bord : en mètres par minute à l’atelier, en mètres par seconde en unités de base.'),
 (EXg,'On convertit le diamètre : 0,2 m. Puis ω = 2 850 ÷ 60 × 6,28 = 298,3 rad/s.',
  'On convertit le diamètre : zéro virgule deux mètre. Puis oméga égale deux mille huit cent cinquante divisé par soixante, fois six virgule vingt-huit : deux cent nonante-huit virgule trois radians par seconde.'),
 (EXg,'La vitesse de coupe : 3,14 fois 0,2 fois 2 850, cela fait 1 789,8 m/min.',
  'La vitesse de coupe : trois virgule quatorze fois zéro virgule deux fois deux mille huit cent cinquante, cela fait mille sept cent quatre-vingt-neuf virgule huit mètres par minute.'),
 (EXg,'Divisée par 60, la vitesse du bord vaut 29,8 m/s.',
  'Divisée par soixante, la vitesse du bord vaut vingt-neuf virgule huit mètres par seconde.'),
 (banner([('Tous ont raison',62,gr),('quatre façons de dire la même rotation',40,ik)]),
  'Tous ont raison : ce sont quatre descriptions de la même rotation.'),
 (banner([('Écris toujours l’unité',56,am),('c’est elle qui dit de quoi tu parles',40,ik)]),
  'Écris toujours l’unité : c’est elle qui dit de quoi tu parles.'),
 (recap([('n|tr/min',am),('ω|rad/s',bl),('Vc · v|m/min · m/s',gr)],'À toi : n, ω, Vc et v'),
  'À retenir : une rotation, quatre unités. À toi de décrire la rotation dans les quatre.'),
])

# ---------------- Mécanique 3TT · chapitre 2.5 : l'accélération ----------------
H5='CHAPITRE 2.5 · L’ACCÉLÉRATION'

video('t35a-mesure','Ce que mesure une accélération',H5,C3,[
 (intro('L’accélération','de combien la vitesse change',['a','m/s²']),
  'Dans cette capsule, tu vas découvrir ce que mesure une accélération.'),
 (banner([('Le convoyeur démarre',54,ik),('de 0 à 1,2 m/s… en quelques secondes',42,am)]),
  'Un convoyeur ne passe jamais d’un coup de l’arrêt à sa vitesse de travail : il lui faut quelques secondes.'),
 (banner([('a = variation de vitesse ÷ durée',56,am),('a en m/s²',42,ik)]),
  'L’accélération, c’est la variation de vitesse divisée par la durée de cette variation. Elle s’exprime en mètres par seconde carrée.'),
 (banner([('m/s²',90,am),('mètres par seconde, par seconde',42,ik)]),
  'Lis-la mètres par seconde, par seconde : de combien de mètres par seconde la vitesse change à chaque seconde.'),
 (table(['Après…','avec a = 2 m/s²'],[['0 s','0 m/s'],['1 s','2 m/s'],['2 s','4 m/s'],['3 s','6 m/s']],w=[420,420]),
  'Avec 2 m/s², la vitesse passe de 0 à 2, puis 4, puis 6 m/s.',
  'Avec deux mètres par seconde carrée, la vitesse passe de zéro à deux, puis quatre, puis six mètres par seconde.'),
 (pair(('La vitesse',['en m/s','où j’en suis'],bl),('L’accélération',['en m/s²','à quel rythme ça change'],am)),
  'Ne confonds pas les deux : la vitesse dit où tu en es, l’accélération dit à quel rythme elle change.'),
 (banner([('Vitesse constante',54,ik),('accélération nulle',58,rd)],box=rd),
  'Attention : un convoyeur peut rouler vite avec une accélération nulle. Sa vitesse ne change plus.'),
 (recap([('a|en m/s²',am),('Gain|par seconde',bl),('v|≠ a',rd)],'À toi : lis une accélération'),
  'À retenir : l’accélération, c’est le gain de vitesse à chaque seconde. À toi de calculer des vitesses avec une accélération.'),
])

video('t35b-signe','Accélérer, freiner',H5,C3,[
 (intro('Accélérer, freiner','le signe de l’accélération',['+','−']),
  'Dans cette capsule, tu vas distinguer accélération et décélération.'),
 (table(['Le mouvement est…','L’accélération est…'],[['accéléré','positive'],['décéléré (retardé)','négative'],['uniforme','nulle']],w=[460,420]),
  'Quand la vitesse augmente, l’accélération est positive. Quand elle diminue, elle est négative. Quand elle ne change pas, elle est nulle.'),
 (banner([('Il freine… mais il avance',54,ik),('a négative ≠ recul',60,rd)],box=rd),
  'Attention : une accélération négative n’est pas un recul. Un chariot qui freine avance toujours.'),
 (banner([('Uniformément varié',56,am),('a reste la même pendant toute la phase',40,ik)]),
  'Quand l’accélération garde la même valeur pendant toute la phase, le mouvement est uniformément varié. C’est le seul que tu calcules.'),
 (table(['Situation','Accélération'],[['Ascenseur qui démarre','0,8 à 1,2 m/s²'],['Voiture ordinaire','2 à 3 m/s²'],['Freinage d’urgence','− 7 à − 9 m/s²'],['Convoyeur chargé','0,2 à 0,5 m/s²']],w=[500,380]),
  'Quelques ordres de grandeur : un convoyeur chargé démarre doucement, un freinage d’urgence est très violent.'),
 (banner([('g = 9,81 m/s²',80,am),('tout ce qui tombe, quelle que soit sa masse',38,ik)]),
  'Tout ce qui tombe librement accélère de 9,81 m/s². On la note g.',
  'Tout ce qui tombe librement accélère de neuf virgule quatre-vingt-un mètres par seconde carrée. On la note gé.'),
 (banner([('Jamais 10',70,rd),('2 % d’erreur sur un élingage, c’est trop',40,ik)],box=rd),
  'Ne l’arrondis jamais à 10 : 2 % d’erreur sur un calcul d’élingage, ce n’est pas acceptable.',
  'Ne l’arrondis jamais à dix : deux pour cent d’erreur sur un calcul d’élingage, ce n’est pas acceptable.'),
 (recap([('+|ça accélère',gr),('−|ça freine',rd),('g|9,81 m/s²',am)],'À toi : classe les mouvements'),
  'À retenir : le signe de l’accélération dit si la vitesse augmente ou diminue. À toi de classer les mouvements.'),
])

EX5=steps(['Je relève : v0 = 0 ; v = 1,2 m/s ; t = 4 s','J’écris : a = (v − v0) ÷ t','Je calcule : (1,2 − 0) ÷ 4 = 0,3','Je réponds : a = 0,3 m/s²'],'Les quatre cases · le convoyeur',g=[0,0,1,1],dt=0.6)
video('t35c-relation','Calculer une accélération',H5,C3,[
 (intro('Calculer une accélération','la relation de base',['a = (v − v0) ÷ t']),
  'Dans cette capsule, tu vas calculer une accélération, une vitesse ou une durée.'),
 (banner([('a = (v − v0) ÷ t',76,am),('v finale · v0 initiale · t durée',40,ik)]),
  'L’accélération, c’est la vitesse finale moins la vitesse initiale, divisée par la durée.'),
 (banner([('v = v0 + a × t',64,bl),('t = (v − v0) ÷ a',64,gr)]),
  'Retournée, elle donne la vitesse finale, ou la durée.'),
 (banner([('Au départ de l’arrêt',52,ik),('a = v ÷ t',80,am)]),
  'Au départ de l’arrêt, la vitesse initiale vaut zéro : l’accélération vaut la vitesse divisée par la durée.'),
 (EX5,'Exemple : un convoyeur passe de 0 à 1,2 m/s en 4 s.',
  'Exemple : un convoyeur passe de zéro à un virgule deux mètre par seconde en quatre secondes.'),
 (EX5,'On calcule 1,2 ÷ 4 : a = 0,3 m/s².',
  'On calcule un virgule deux divisé par quatre : l’accélération vaut zéro virgule trois mètre par seconde carrée.'),
 (banner([('15 m/s → arrêt en 6 s',52,ik),('(0 − 15) ÷ 6 = − 2,5 m/s²',54,rd)],box=rd),
  'Un chariot à 15 m/s s’arrête en 6 s : a = − 2,5 m/s². Garde le signe moins.',
  'Un chariot à quinze mètres par seconde s’arrête en six secondes : moins deux virgule cinq mètres par seconde carrée. Garde le signe moins.'),
 (recap([('a|(v − v0) ÷ t',am),('v|v0 + a × t',bl),('t|(v − v0) ÷ a',gr)],'À toi : les quatre cases'),
  'À retenir : une seule relation, trois façons de l’écrire. À toi de calculer avec les quatre cases.'),
])

video('t35d-distance','La distance de démarrage',H5,C3,[
 (intro('La distance de démarrage','pendant que la vitesse change',['d','m']),
  'Dans cette capsule, tu vas calculer la distance parcourue pendant un démarrage ou un freinage.'),
 (banner([('1,2 × 4 = 4,8 m ?',66,rd),('non : il n’a pas roulé à 1,2 m/s tout le temps',38,ik)],box=rd),
  'Le convoyeur atteint 1,2 m/s en 4 s. A-t-il fait 4,8 m ? Non : sa vitesse n’était pas constante.',
  'Le convoyeur atteint un virgule deux mètre par seconde en quatre secondes. Peut-on dire qu’il a fait quatre virgule huit mètres ? Non : sa vitesse n’était pas constante.'),
 (banner([('vitesse moyenne = (v0 + v) ÷ 2',54,am),('si l’accélération reste constante',40,ik)]),
  'Si l’accélération reste constante, la vitesse moyenne vaut la moyenne de la vitesse de début et de la vitesse de fin.'),
 (banner([('d = (v0 + v) ÷ 2 × t',72,am),('d en m',40,ik)]),
  'La distance, c’est cette vitesse moyenne multipliée par la durée.'),
 (banner([('(0 + 1,2) ÷ 2 × 4',58,ik),('d = 2,4 m',74,gr),('la moitié de 4,8 m',40,am)]),
  'Pour le convoyeur : (0 + 1,2) ÷ 2 × 4 = 2,4 m. La moitié.',
  'Pour le convoyeur : zéro plus un virgule deux, divisé par deux, fois quatre, donne deux virgule quatre mètres. La moitié.'),
 (banner([('Moteur réel',56,ik),('plus fort au début : un ordre de grandeur',40,rd)],box=rd),
  'Attention : un moteur réel accélère plus fort au début qu’à la fin. La formule donne alors un ordre de grandeur.'),
 (recap([('d|(v0 + v) ÷ 2 × t',am),('Pas|d = v × t',rd),('a|constante',bl)],'À toi : la distance'),
  'À retenir : pendant un démarrage, on prend la vitesse moyenne. À toi de calculer des distances de démarrage et de freinage.'),
])

video('t35e-diagramme','Le diagramme vitesse-temps',H5,C3,[
 (intro('Le diagramme vitesse-temps','deux lectures',['pente','aire']),
  'Dans cette capsule, tu vas lire une accélération et une distance sur un diagramme vitesse-temps.'),
 (banner([('vitesse en hauteur',52,bl),('temps en largeur',52,ik)]),
  'On porte la vitesse en hauteur et le temps en largeur.'),
 (banner([('Une droite inclinée',56,ik),('= un mouvement uniformément varié',42,am)]),
  'Un mouvement uniformément varié donne une droite inclinée : montante s’il accélère, descendante s’il freine.'),
 (banner([('pente = a',80,am),('comme la pente du d-t donnait la vitesse',38,ik)]),
  'La pente de cette droite, c’est l’accélération. Comme la pente du diagramme déplacement-temps donnait la vitesse.'),
 (banner([('aire = d',80,gr),('vitesse × temps = distance',42,ik)]),
  'L’aire sous la courbe, c’est la distance parcourue : vitesse fois temps donne une distance.'),
 (pair(('Rectangle',['vitesse constante','d = v × t'],bl),('Triangle',['départ de l’arrêt','d = v × t ÷ 2'],am)),
  'Sous un plateau, l’aire est un rectangle. Sous une montée depuis l’arrêt, c’est un triangle : base fois hauteur divisé par deux.'),
 (banner([('Lis les axes',58,rd),('avec leurs unités',44,ik)],box=rd),
  'Attention : lis les valeurs sur les axes avec leurs unités, et prends deux points bien lisibles.'),
 (recap([('Pente|= a',am),('Aire|= d',gr),('Axes|m/s et s',bl)],'À toi : lis le diagramme'),
  'À retenir : la pente donne l’accélération, l’aire donne la distance. À toi de lire les diagrammes.'),
])

video('t35f-cycle','Le cycle d’une machine',H5,C3,[
 (intro('Le cycle d’une machine','trois phases',['montée','plateau','descente']),
  'Dans cette capsule, tu vas décomposer le cycle d’une machine en trois phases.'),
 (steps(['Le démarrage : la vitesse monte','Le régime établi : la vitesse reste constante','Le freinage : la vitesse descend'],'Trois phases',g=[0,0,0],dt=0.7),
  'Presque tous les cycles ont trois phases : un démarrage, un régime établi et un freinage.'),
 (banner([('Un trapèze',72,am),('montée · plateau · descente',42,ik)]),
  'Sur le diagramme vitesse-temps, elles forment un trapèze.'),
 (table(['Phase','Durée','Distance'],[['Démarrage','4 s','2,4 m'],['Régime établi','20 s','24 m'],['Freinage','3 s','1,8 m'],['Total','27 s','28,2 m']],w=[380,240,280]),
  'Le convoyeur : 2,4 m pour démarrer, 24 m en régime, 1,8 m pour freiner. 28,2 m en 27 s.',
  'Le convoyeur : deux virgule quatre mètres pour démarrer, vingt-quatre mètres en régime, un virgule huit mètre pour freiner. Vingt-huit virgule deux mètres en vingt-sept secondes.'),
 (banner([('Une ligne par phase',56,ik),('puis on additionne',52,gr)]),
  'Je calcule chaque phase sur sa ligne, puis j’additionne.'),
 (pair(('Rampe trop courte',['la charge glisse,','le pont roulant balance'],rd),('Rampe trop longue',['on perd','de la cadence'],am)),
  'Sur le terrain, ce trapèze se règle dans le variateur : ce sont les rampes. Trop courtes, la charge glisse ou le pont roulant balance. Trop longues, on perd de la cadence.'),
 (recap([('Démarrage|+ a',gr),('Régime|a = 0',bl),('Freinage|− a',rd)],'À toi : le cycle complet'),
  'À retenir : un cycle, trois phases, un trapèze. À toi de calculer le cycle complet d’une machine.'),
])
