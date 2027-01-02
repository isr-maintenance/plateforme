#!/usr/bin/env python3
"""Capsules vidéo du cours de Laboratoire 3TT (js/labo3tt-1.js), labo 1 « La guirlande en panne ».
l31a-guirlande : la situation et la question de recherche (capsule L1a).
l31b-mesurer   : rappels du cours d'électricité de 3TT (Monde 1 le courant, Monde 2 la tension), capsule L1b.
Lancer : python3 videos/outils/gen_labo3tt.py   → écrit src/l31a-guirlande.json et src/l31b-mesurer.json
Segment : (scène, 'texte affiché'[, 'texte lu']). « LED » se lit « lèd » : texte lu écrit à la main."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from infra import *
C='Laboratoire 3TT'; H='LABO 1 · LA GUIRLANDE EN PANNE'

video('l31a-guirlande','La guirlande en panne',H,C,[
 (intro('La guirlande en panne','trouver la panne en mesurant',['Hypothèse','Mesures','Rapport']),
  'Dans cette capsule, tu vas découvrir la situation du labo et la question à laquelle tu vas répondre.'),
 (banner([('Une guirlande de signalisation',52,ik),('ne s’allume plus',58,rd)]),
  'Dans l’atelier, une guirlande de signalisation ne s’allume plus.'),
 (cards([('Pile','9 V',am),('Résistance','470 Ω',bl),('3 LED','en série',gr)]),
  'Elle est faite d’une pile de 9 V, d’une résistance de 470 Ω et de trois LED, toutes en série.',
  'Elle est faite d’une pile de neuf volts, d’une résistance de quatre cent septante aums et de trois lèdes, toutes en série.'),
 (banner([('Interdit de tout démonter',54,rd),('on trouve la panne en mesurant',42,ik)],box=rd),
  'Le technicien n’a pas le droit de tout démonter : il doit trouver l’élément en panne uniquement avec des mesures.'),
 (banner([('La question de recherche',46,ik),('Un élément est coupé :',44,am),('que deviennent le courant et les tensions ?',38,am)]),
  'Ta question : quand un élément d’un circuit série est coupé, que deviennent le courant et les tensions ?'),
 (seq([(1,'Je prévois',bl),(2,'J’expérimente',am),(3,'J’explique',gr)],foot='hypothèse · simulateur · rapport'),
  'Tu vas d’abord prévoir, puis expérimenter sur le simulateur, et enfin expliquer dans ton rapport.'),
 (banner([('Une hypothèse fausse ?',54,ik),('c’est normal : le labo la vérifie',44,gr)]),
  'Une hypothèse fausse n’est pas une faute : l’expérience est justement là pour la vérifier.'),
 (recap([('Prévoir|hypothèse',bl),('Mesurer|simulateur',am),('Expliquer|rapport',gr)],'À toi : les rappels'),
  'À retenir : prévoir, mesurer, expliquer. À toi de revoir les appareils de mesure avant de commencer.'),
])

video('l31b-mesurer','Mesurer le courant et la tension',H,C,[
 (intro('Mesurer','le courant et la tension',['A','V']),
  'Dans cette capsule, tu vas revoir comment on mesure le courant et la tension.'),
 (cards([('Le courant','I|en ampères (A)',am),('La tension','U|en volts (V)',bl)]),
  'Le courant se note I et se mesure en ampères. La tension se note U et se mesure en volts.',
  'Le courant se note i et se mesure en ampères. La tension se note u et se mesure en volts.'),
 (banner([('L’ampèremètre',58,am),('en série : dans le circuit',44,ik)]),
  'L’ampèremètre se branche en série : on ouvre le circuit et on le place dedans, pour que le courant le traverse.'),
 (banner([('Le voltmètre',58,bl),('en parallèle : aux bornes',44,ik)]),
  'Le voltmètre se branche en parallèle : ses deux fils touchent les deux bornes de l’élément, sans ouvrir le circuit.'),
 (table(['Pour mesurer…','J’utilise…','Je branche…'],[['le courant I','l’ampèremètre','en série'],['la tension U','le voltmètre','en parallèle']],w=[300,300,280]),
  'Retiens ce tableau : l’ampèremètre en série, le voltmètre en parallèle.'),
 (banner([('1 A = 1000 mA',66,am),('1 V = 1000 mV',66,bl)]),
  'Pour convertir : un ampère vaut mille milliampères, et un volt vaut mille millivolts.',
  'Pour convertir : un ampère vaut mille milliampères, et un volt vaut mille millivolts.'),
 (banner([('En série',54,ik),('le même courant partout',52,am)]),
  'Dans un circuit série, il n’y a qu’un seul chemin : le même courant traverse tous les éléments.'),
 (banner([('U pile = U1 + U2 + U3',62,bl),('la loi des tensions',42,ik)]),
  'La tension de la pile se partage entre les éléments : c’est la loi des tensions.',
  'La tension de la pile se partage entre les éléments : u pile égale u un plus u deux plus u trois. C’est la loi des tensions.'),
 (recap([('A|en série',am),('V|en parallèle',bl),('U pile|se partage',gr)],'À toi : série ou parallèle ?'),
  'À retenir : l’ampèremètre en série, le voltmètre en parallèle, et la tension de la pile se partage. À toi de classer et de calculer.'),
])
