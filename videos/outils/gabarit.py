#!/usr/bin/env python3
"""GABARIT — copie ce fichier (ex. : outils/gen_mecanique1.py), change l'identifiant, les textes et les scènes.
Lancer : python3 outils/gen_mecanique1.py   → écrit src/<id>.json
Chaque ligne de video(...) = un segment = UNE phrase lue = UN écran qui évolue."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from infra import *          # intro, banner, cards, steps, table, pair, seq, ranges, bars, recap + couleurs bl am gr rd co ik mu
COURS='Mécanique 4e'; CH='CHAPITRE 3 · LES LEVIERS'

# Une scène réutilisée dans plusieurs segments : on la déclare UNE fois, g=[…] dit quel élément
# apparaît à quel segment (0 = 1er segment qui l'utilise, 1 = le suivant…).
ETAPES=steps(['1 · Repérer l’appui','2 · Repérer la force et la charge','3 · Mesurer les bras de levier'],'Résoudre un levier',g=[0,1,2],dt=0.4)

video('exemple-gabarit','Exemple : un levier',CH,COURS,[
 # 1) intro : toujours en premier. « Dans cette capsule, tu vas … »
 (intro('Les leviers','trois points à repérer',['Appui','Force','Charge']),
  'Dans cette capsule, tu vas voir comment repérer les trois points d’un levier.'),
 # 2) banner : une phrase-clé en grand
 (banner([('Un levier',64,am),('une barre qui tourne autour d’un appui',38,ik)]),
  'Un levier est une barre rigide qui tourne autour d’un point d’appui.'),
 # 3) la même scène en trois segments
 (ETAPES,'Un : tu repères l’appui, le point fixe autour duquel la barre tourne.'),
 (ETAPES,'Deux : tu repères la force que tu exerces et la charge à déplacer.'),
 (ETAPES,'Trois : tu mesures la distance de chacune à l’appui. Ce sont les bras de levier.'),
 # 4) cards : des petites fiches (titre | ligne1|ligne2)
 (cards([('Bras de force','côté de l’effort',bl),('Bras de charge','côté de la charge',am)]),
  'Le bras de force est du côté de l’effort, le bras de charge du côté de la charge.'),
 # 5) fin : recap, puis « À toi … » (le bouton = l’exercice de la capsule). 3 fiches max.
 (recap([('Appui|point fixe',bl),('Force|côté effort',am),('Charge|côté charge',gr)],'À toi : repère les trois points'),
  'À retenir : appui, force, charge. À toi de repérer les trois points sur les schémas.'),
 # Si la phrase lue doit s’écrire autrement que l’affichage, 3e élément du tuple :
 # (scène, 'Un moment de 12 kg.', 'Un moment de douze kilos.')
])
