#!/usr/bin/env python3
"""Capsules vidéo du cours « Traitement de problème technique » 5e et 6e EQEM (P. Dachelet).
Une vidéo par chapitre, sur la capsule clé. Contenu repris des capsules de js/tpt-5.js et js/tpt-6.js.
Écrit videos/src/<id>.json (scénarios) et videos/src/scenes-tpt.js (scènes génériques, moteur de scenes-e4.js).
Les dessins propres (Grafcet, échelle 4-20 mA) sont dans videos/src/scenes-tpt-dessins.js.
Usage : python3 videos/outils/gen_tpt.py
Segment : (scène, 'texte affiché', 'texte lu' ou None). Si le texte lu manque, le texte affiché ne doit
contenir ni chiffre ni symbole (sinon le script s'arrête) : les nombres s'écrivent en lettres, en français de Belgique."""
import json, os, re
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
bl, am, gr, rd, cu, ik, mu = '#5b9bf5', '#f5b82e', '#45c47e', '#ff6b5f', '#d68a4c', '#e9edf3', '#98a2b3'

def intro(title, sub, chips): return {'k': 'intro', 'title': title, 'sub': sub, 'chips': chips, 'fit': 600}
def banner(lines, box=None, dt=1.3, g=None):
    s = {'k': 'banner', 'lines': [list(l) for l in lines], 'dt': dt}
    if box: s.update(box=box, fill='#1a1114' if box == rd else '#171c25')
    if g: s['g'] = g
    return s
def cards(items, title=None, cols=None, dt=1.6, g=None):
    s = {'k': 'cards', 'items': [list(i) for i in items], 'dt': dt}
    if title: s['title'] = title
    if cols: s['cols'] = cols
    if g: s['g'] = g
    return s
def steps(items, title=None, g=None, dt=0.5):
    s = {'k': 'steps', 'items': items, 'dt': dt}
    if title: s['title'] = title
    if g: s['g'] = g
    return s
def table(head, rows, w=None, g=None, title=None, dt=0.6, rh=None):
    s = {'k': 'table', 'head': head, 'rows': rows, 'dt': dt}
    if w: s['w'] = w
    if g: s['g'] = g
    if title: s['title'] = title
    if rh: s['rh'] = rh
    return s
def pair(l, r): return {'k': 'pair', 'l': [l[0], l[1], l[2]], 'r': [r[0], r[1], r[2]]}
def seq(items, foot=None, dt=0.5, g=None):
    s = {'k': 'seq', 'items': [list(i) for i in items], 'dt': dt}
    if foot: s['foot'] = foot
    if g: s['g'] = g
    return s
def ranges(items, mx, tick, unit, dt=1.0): return {'k': 'ranges', 'items': [list(i) for i in items], 'max': mx, 'tick': tick, 'unit': unit, 'dt': dt}
def bars(items, mx, fit=None, dt=1.0):
    s = {'k': 'bars', 'items': [list(i) for i in items], 'max': mx, 'dt': dt}
    if fit: s['fit'] = fit
    return s
def recap(cs, btn): return {'k': 'recap', 'cards': [list(c) for c in cs], 'btn': btn, 'fit': 600}
def dessin(nom): return {'k': None, 'nom': nom}   # scène dessinée à la main (scenes-tpt-dessins.js)

VIDEOS = []
def video(vid, titre, cours, ch, segs): VIDEOS.append((vid, titre, cours, ch, segs))
C5, C6 = 'Problème technique 5e', 'Problème technique 6e'

# ======================= 5e =======================
video('p51-disjoncteur', 'Choisir un disjoncteur équivalent', C5, 'CHAPITRE 1 · LES PROTECTIONS EN ARMOIRE', [
 (intro('Le disjoncteur', 'le lire, puis le remplacer à l’identique', ['In', 'Courbe', 'kA', 'Pôles']),
  'Dans cette capsule, tu vas lire un disjoncteur et choisir un équivalent, caractéristique par caractéristique.', None),
 (cards([('Thermique', 'bilame · lent|surcharges', am), ('Magnétique', 'bobine · instantané|courts-circuits', rd)]),
  'Un disjoncteur a deux déclencheurs : le thermique, lent, pour les surcharges, et le magnétique, instantané, pour les courts-circuits.', None),
 (ranges([('B', 3, 5, 'grandes longueurs de câble, circuits résistifs', bl), ('C', 5, 10, 'usage général, prises, petits moteurs', am), ('D', 10, 20, 'transformateurs, démarrages difficiles', rd)], 20, 5, '× In'),
  'La courbe dit à partir de combien de fois In le magnétique coupe : B de 3 à 5, C de 5 à 10, D de 10 à 20 fois In.',
  'La courbe dit à partir de combien de fois i n le magnétique coupe : bé, de trois à cinq ; cé, de cinq à dix ; dé, de dix à vingt fois i n.'),
 (banner([('Pouvoir de coupure', 54, am), ('en kA', 36, mu), ('≥ courant de court-circuit présumé', 38, ik)]),
  'Le pouvoir de coupure, en kA, doit être au moins égal au courant de court-circuit présumé à cet endroit.',
  'Le pouvoir de coupure, en kiloampères, doit être au moins égal au courant de court-circuit présumé à cet endroit.'),
 (banner([('Calibre In', 60, bl), ('il protège le câble', 40, ik), ('jamais au-dessus du courant admissible', 34, mu)]),
  'Le calibre protège le câble : il ne dépasse jamais le courant admissible de la canalisation.', None),
 (table(['Caractéristique', 'Pour un équivalent'], [['Nombre de pôles', 'identique'], ['Calibre In', 'identique'], ['Courbe', 'identique'], ['Pouvoir de coupure', 'égal ou supérieur'], ['Tension d’emploi', 'égale ou supérieure']], w=[1.2, 1], rh=66),
  'Pour un équivalent : mêmes pôles, même calibre, même courbe ; pouvoir de coupure et tension d’emploi égaux ou supérieurs.', None),
 (cards([('Format', 'largeur en modules|rail DIN · peigne', cu), ('Auxiliaires', 'contacts|bobine MN ou MX', bl)]),
  'Vérifie aussi le format, en modules, le peigne, et les auxiliaires : contacts, bobine MN ou MX.',
  'Vérifie aussi le format, en modules, le peigne, et les auxiliaires : contacts, bobine èm-ène ou èm-ikse.'),
 (banner([('C16 → D16 ?', 70, rd), ('deux fois plus de courant', 38, ik), ('pour couper instantanément', 38, ik)], box=rd),
  'Un C16 remplacé par un D16 parce qu’il déclenche trop souvent ? La protection des personnes peut ne plus être assurée.',
  'Un cé seize remplacé par un dé seize, parce qu’il déclenche trop souvent ? La protection des personnes peut ne plus être assurée.'),
 (recap([('Courbe|B · C · D', am), ('Pouvoir de coupure|égal ou supérieur', bl), ('Le reste|identique', gr)], 'À toi : seuils et équivalents'),
  'À retenir : on cherche la cause, on ne change pas la protection. À toi de calculer les seuils, puis de juger six équivalents.', None),
])

video('p52-mnmx', 'Les bobines MN et MX', C5, 'CHAPITRE 2 · TEMPORISÉS, MN ET MX, PARAFOUDRES', [
 (intro('Bobines MN et MX', 'deux façons de faire déclencher un disjoncteur', ['MN', 'MX', 'Sécurité positive']),
  'Dans cette capsule, tu vas distinguer la bobine MN de la bobine MX, et comprendre la sécurité positive.',
  'Dans cette capsule, tu vas distinguer la bobine èm-ène de la bobine èm-ikse, et comprendre la sécurité positive.'),
 (pair(('MN · minimum de tension', ['alimentée : disjoncteur fermé', 'tension perdue : déclenche', 'même si elle chute fort'], gr),
       ('MX · à émission de tension', ['au repos : rien', 'alimentée : déclenche', 'commande volontaire'], am)),
  'La MN maintient le disjoncteur fermé tant qu’elle est alimentée. La MX, elle, déclenche quand on l’alimente.',
  'La bobine èm-ène maintient le disjoncteur fermé tant qu’elle est alimentée. La bobine èm-ikse, elle, déclenche quand on l’alimente.'),
 (banner([('35 à 70 % de Un', 60, am), ('la MN lâche', 42, ik), ('tension disparue ou trop basse', 34, mu)]),
  'La MN déclenche si la tension disparaît ou chute, vers 35 à 70 % de la tension nominale.',
  'La bobine èm-ène déclenche si la tension disparaît ou chute, vers trente-cinq à septante pour cent de la tension nominale.'),
 (banner([('Coupure du réseau', 46, mu), ('la machine ne repart pas seule', 44, gr), ('pas de redémarrage intempestif', 34, ik)]),
  'Après une coupure du réseau, la MN empêche le redémarrage intempestif : la machine ne repart pas toute seule.',
  'Après une coupure du réseau, la bobine èm-ène empêche le redémarrage intempestif : la machine ne repart pas toute seule.'),
 (seq([('Fil coupé', 'dans la boucle|d’arrêt d’urgence', rd), ('MN', 'n’est plus|alimentée', am), ('Déclenche', 'la panne|se voit', gr)], foot='Sécurité positive'),
  'Dans une boucle d’arrêt d’urgence, un fil coupé coupe la MN : le disjoncteur déclenche, la panne se voit tout de suite.',
  'Dans une boucle d’arrêt d’urgence, un fil coupé coupe la bobine èm-ène : le disjoncteur déclenche, la panne se voit tout de suite.'),
 (banner([('MX + fil coupé', 62, rd), ('elle ne peut plus déclencher', 38, ik), ('et personne ne s’en aperçoit', 38, ik)], box=rd),
  'Avec une MX, un fil coupé l’empêche d’agir, et personne ne s’en aperçoit : elle n’est pas en sécurité positive.',
  'Avec une bobine èm-ikse, un fil coupé l’empêche d’agir, et personne ne s’en aperçoit : elle n’est pas en sécurité positive.'),
 (cards([('Arrêt à distance', 'commande|volontaire', am), ('Coupure pompier', 'depuis|l’extérieur', rd)]),
  'La MX sert donc à l’arrêt à distance, par exemple pour la coupure pompier.',
  'La bobine èm-ikse sert donc à l’arrêt à distance, par exemple pour la coupure pompier.'),
 (recap([('MN|on lui retire la tension', gr), ('MX|on l’alimente', am), ('Sécurité positive|la MN', bl)], 'À toi : MN ou MX ?'),
  'À retenir : la MN déclenche quand on lui retire la tension, la MX quand on l’alimente. À toi de classer six situations.',
  'À retenir : la bobine èm-ène déclenche quand on lui retire la tension, la bobine èm-ikse quand on l’alimente. À toi de classer six situations.'),
])

ex53 = steps(['Moteur 400 V · 8,2 A · cos φ 0,82', 'P = 1,732 × 400 × 8,2 × 0,82 = 4 658 W', 'P utile = 4 658 × 0,86 ≈ 4 000 W'], title='Exemple : retrouver la plaque', g=[0, 1, 2])
video('p53-puissances', 'Les trois puissances', C5, 'CHAPITRE 3 · ALTERNATIF ET PUISSANCES', [
 (intro('Les trois puissances', 'active, réactive, apparente', ['P · W', 'Q · var', 'S · VA']),
  'Dans cette capsule, tu vas calculer les trois puissances d’un moteur triphasé, et comprendre la compensation.', None),
 (table(['Puissance', 'En triphasé', 'Unité'], [['Active P', '√3 × U × I × cos φ', 'W'], ['Réactive Q', '√3 × U × I × sin φ', 'var'], ['Apparente S', '√3 × U × I', 'VA']], w=[1, 1.6, 0.6], dt=0.8),
  'La puissance active P se compte en watts, la réactive Q en vars, l’apparente S en voltampères.',
  'La puissance active, pé, se compte en watts ; la réactive, ku, en vars ; l’apparente, èss, en voltampères.'),
 (banner([('S² = P² + Q²', 66, am), ('cos φ = P ÷ S', 56, bl)]),
  'Elles forment un triangle : S² = P² + Q², et cos φ = P ÷ S.',
  'Elles forment un triangle : èss au carré égale pé au carré plus ku au carré, et cosinus phi égale pé divisé par èss.'),
 (ex53, 'Exemple : un moteur 400 V absorbe 8,2 A, avec un cos φ de 0,82.',
  'Exemple : un moteur de quatre cents volts absorbe huit virgule deux ampères, avec un cosinus phi de zéro virgule quatrevin deux.'),
 (ex53, 'Puissance absorbée : 1,732 × 400 × 8,2 × 0,82 = 4 658 W.',
  'Puissance absorbée : un virgule sept cent trente-deux, fois quatre cents, fois huit virgule deux, fois zéro virgule quatrevin deux : quatre mille six cent cinquante-huit watts.'),
 (ex53, 'Avec un rendement de 0,86, la puissance utile vaut environ 4 000 W : on retrouve les 4 kW de la plaque.',
  'Avec un rendement de zéro virgule quatrevin six, la puissance utile vaut environ quatre mille watts : on retrouve les quatre kilowatts de la plaque.'),
 (banner([('cos φ bas', 64, rd), ('plus de courant pour la même puissance', 38, ik), ('câbles chargés · pertes · pénalités', 32, mu)]),
  'Un mauvais cos φ, pour la même puissance utile, augmente le courant : câbles plus chargés, pertes et pénalités.',
  'Un mauvais cosinus phi, pour la même puissance utile, augmente le courant : câbles plus chargés, pertes et pénalités.'),
 (banner([('Batterie de condensateurs', 48, bl), ('Qc = P × (tan φ₁ − tan φ₂)', 42, am), ('même P · moins de S · moins de courant', 32, gr)]),
  'On le relève avec une batterie de condensateurs : P ne change pas, S diminue, et le courant aussi.',
  'On le relève avec une batterie de condensateurs : pé ne change pas, èss diminue, et le courant aussi.'),
 (recap([('P · W|active, utile', gr), ('Q · var|réactive, compensée', am), ('S · VA|apparente', bl)], 'À toi : P, Q, S et compensation'),
  'À retenir : P est la puissance active, Q la réactive que l’on compense, S l’apparente. À toi de calculer S, P, Q, puis une batterie.',
  'À retenir : pé est la puissance active, ku la réactive que l’on compense, èss l’apparente. À toi de calculer èss, pé, ku, puis une batterie.'),
])

ex54 = steps(['Alésage 50 mm · 6 bar', 'S = π × 5² ÷ 4 = 19,6 cm²', 'F = 6 × 10 × 19,6 = 1 178 N ≈ 120 kg'], title='Exemple : un vérin en sortie de tige', g=[0, 1, 2])
video('p54-verin', 'La force d’un vérin', C5, 'CHAPITRE 4 · PNEUMATIQUE, HYDRAULIQUE, MÉCANIQUE', [
 (intro('La force d’un vérin', 'de l’air comprimé au vérin', ['FRL', 'F = p × S', '1 bar = 10 N/cm²']),
  'Dans cette capsule, tu vas suivre l’air comprimé jusqu’au vérin, et calculer la force qu’il fournit.', None),
 (seq([('Production', 'compresseur · réservoir|sécheur', bl), ('Réseau', 'jusqu’à|chaque machine', bl), ('FRL', 'au pied|de la machine', am)], dt=0.8),
  'L’air part du compresseur, passe par le réservoir et le sécheur, puis le réseau, jusqu’à l’unité FRL au pied de la machine.',
  'L’air part du compresseur, passe par le réservoir et le sécheur, puis le réseau, jusqu’à l’unité èf-èr-èl, au pied de la machine.'),
 (cards([('Filtre', 'purge|du condensat', bl), ('Régulateur', 'pression|manomètre', am), ('Lubrificateur', 'de moins en moins|utilisé', cu)]),
  'F comme filtre, qui purge le condensat ; R comme régulateur, avec son manomètre ; L comme lubrificateur, de moins en moins utilisé.',
  'èf comme filtre, qui purge le condensat ; èr comme régulateur, avec son manomètre ; èl comme lubrificateur, de moins en moins utilisé.'),
 (banner([('F = p × S', 76, am), ('1 bar = 10 N/cm²', 46, bl), ('F en N = p en bar × 10 × S en cm²', 30, mu)]),
  'La force vaut la pression fois la surface du piston. Un bar, c’est dix newtons par centimètre carré.',
  'La force vaut la pression fois la surface du piston. Un bar, c’est dix niouttonnes par centimètre carré.'),
 (ex54, 'Exemple : un vérin d’alésage 50 mm, sous 6 bar.',
  'Exemple : un vérin d’alésage cinquante millimètres, sous six bars.'),
 (ex54, 'Surface du piston : π × 5² ÷ 4 = 19,6 cm².',
  'La surface du piston vaut pi, fois cinq au carré, divisé par quatre : dix-neuf virgule six centimètres carrés.'),
 (ex54, 'Force : 6 × 10 × 19,6 = 1 178 N, environ 120 kg, en sortie de tige.',
  'La force vaut six, fois dix, fois dix-neuf virgule six : mille cent septante-huit niouttonnes, environ cent vingt kilos, en sortie de tige.'),
 (banner([('En rentrée', 60, cu), ('surface du piston − surface de la tige', 36, ik), ('la force est plus petite', 40, am)]),
  'En rentrée, on retire la surface de la tige : la force est plus petite.', None),
 (recap([('FRL|au pied de la machine', bl), ('F = p × S|S en cm²', am), ('Rentrée|moins de force', cu)], 'À toi : force et pression'),
  'À retenir : la force vaut la pression fois la surface. À toi de calculer la force de ton vérin, puis la pression minimale.', None),
])

ex55 = table(['Section', 'Chute ΔU', 'En %', 'Verdict'], [['2,5 mm²', '14 V', '3,5 %', 'acceptable'], ['1,5 mm²', '23,4 V', '5,8 %', 'refusé']],
             title='Moteur 7,5 kW · 15 A · 400 V · 60 m', g=[1, 2], dt=0.8, rh=100)
video('p55-chute', 'Le courant et la chute de tension', C5, 'CHAPITRE 5 · PRÉPARER UNE MODIFICATION', [
 (intro('Dimensionner un départ', 'courant d’emploi et chute de tension', ['Ib', 'ΔU', '3 % · 5 %']),
  'Dans cette capsule, tu vas calculer le courant d’un moteur, et vérifier la chute de tension dans son câble.', None),
 (banner([('I = P ÷ (√3 × U × cos φ × η)', 48, am), ('η : rendement du moteur', 32, mu)]),
  'Courant d’emploi en triphasé : I = P ÷ (√3 × U × cos φ × η).',
  'Le courant d’emploi, en triphasé : i égale pé, divisé par racine de trois, fois u, fois cosinus phi, fois le rendement.'),
 (banner([('ΔU = √3 × ρ × L × I ÷ S', 52, bl), ('ρ ≈ 0,0225 Ω.mm²/m', 36, ik), ('en monophasé : 2 au lieu de √3', 30, mu)]),
  'Chute de tension en triphasé : ΔU = √3 × ρ × L × I ÷ S, avec ρ ≈ 0,0225 Ω.mm²/m.',
  'La chute de tension, en triphasé : racine de trois, fois rho, fois la longueur, fois le courant, divisé par la section. Rho vaut environ zéro virgule zéro deux deux cinq.'),
 (cards([('Éclairage', '3 % au plus', am), ('Autres usages', '5 % au plus|moteurs, prises', bl)]),
  'Les limites : 3 % pour l’éclairage, 5 % pour les autres usages, comme un moteur.',
  'Les limites : trois pour cent pour l’éclairage, cinq pour cent pour les autres usages, comme un moteur.'),
 (ex55, 'Exemple : un moteur de 7,5 kW, 15 A sous 400 V, à 60 m de l’armoire.',
  'Exemple : un moteur de sept virgule cinq kilowatts, quinze ampères sous quatre cents volts, à soixante mètres de l’armoire.'),
 (ex55, 'En 2,5 mm² : ΔU = 1,732 × 0,0225 × 60 × 15 ÷ 2,5 = 14 V, soit 3,5 % : acceptable.',
  'En deux virgule cinq millimètres carrés, la chute vaut quatorze volts, soit trois virgule cinq pour cent : c’est acceptable.'),
 (ex55, 'En 1,5 mm² : 23,4 V, soit 5,8 %. Plus de 5 % : cette section est refusée.',
  'En un virgule cinq millimètre carré : vingt-trois virgule quatre volts, soit cinq virgule huit pour cent. Plus de cinq pour cent : cette section est refusée.'),
 (steps(['Courant d’emploi Ib', 'Protection In ≥ Ib', 'Section : Iz ≥ In (tables du RGIE)', 'Chute de tension', 'Pouvoir de coupure', 'Type de câble selon l’environnement'], title='La méthode de choix', dt=0.45),
  'La méthode : courant d’emploi, protection, section dans les tables du RGIE, puis chute de tension, pouvoir de coupure et type de câble.',
  'La méthode : courant d’emploi, protection, section dans les tables du règlement général, puis chute de tension, pouvoir de coupure, et type de câble.'),
 (recap([('Courant|I = P ÷ (√3·U·cos φ·η)', am), ('Chute|3 % · 5 %', bl), ('Section|tables du RGIE', gr)], 'À toi : dimensionne ton moteur'),
  'À retenir : le câble doit porter le courant sans trop faire chuter la tension. À toi de dimensionner le départ de ton moteur.', None),
])

video('p56-maintenance', 'Les formes de maintenance', C5, 'CHAPITRE 6 · LA MAINTENANCE PRÉVENTIVE', [
 (intro('Les formes de maintenance', 'avant ou après la panne', ['Corrective', 'Préventive', 'Prévisionnelle']),
  'Dans cette capsule, tu vas distinguer les formes de maintenance, avec un exemple électrique pour chacune.', None),
 (pair(('Corrective', ['après la panne', 'palliative : provisoire', 'curative : définitive'], rd),
       ('Préventive', ['avant la panne', 'systématique', 'conditionnelle · prévisionnelle'], gr)),
  'La maintenance corrective agit après la panne ; la préventive agit avant, pour l’éviter.', None),
 (cards([('Palliative', 'solution provisoire|pontage autorisé du capteur', am), ('Curative', 'solution définitive|remplacement du capteur', gr)]),
  'Palliative : on ponte un capteur défectueux, avec l’accord du responsable, en attendant la pièce. Curative : on le remplace.', None),
 (cards([('Calendrier', 'resserrage annuel|des bornes', bl), ('Compteur', 'heures|cycles', bl), ('Chaque mois', 'test de l’éclairage|de secours', bl)], title='Préventive systématique'),
  'Systématique : selon le calendrier ou un compteur, comme le resserrage annuel des bornes ou le test mensuel de l’éclairage de secours.', None),
 (banner([('Conditionnelle', 62, am), ('selon l’état mesuré', 42, ik), ('échauffement au-dessus du seuil → intervention', 30, mu)]),
  'Conditionnelle : on intervient selon l’état mesuré, par exemple quand la thermographie montre un échauffement au-dessus du seuil.', None),
 (banner([('Prévisionnelle', 62, gr), ('selon l’évolution d’une mesure', 42, ik), ('l’isolement d’un moteur, d’année en année', 30, mu)]),
  'Prévisionnelle : on suit la tendance d’une mesure, comme l’isolement d’un moteur d’année en année.', None),
 (cards([('Opérations', 'quoi faire', bl), ('Périodicité', 'quand', am), ('Durée', 'combien de temps', bl), ('Compétences', 'qui', gr), ('Pièces', 'et consommables', cu), ('Sécurité', 'consignes', rd)], title='Le plan de maintenance', cols=3, dt=0.5),
  'Le plan de maintenance donne, pour chaque équipement, les opérations, la périodicité, la durée, les compétences, les pièces et les consignes.', None),
 (recap([('Corrective|palliative · curative', rd), ('Préventive|calendrier · état', bl), ('Prévisionnelle|la tendance', gr)], 'À toi : quelle forme de maintenance ?'),
  'À retenir : corrective après la panne, préventive avant, selon le calendrier, l’état ou la tendance. À toi de classer six interventions.', None),
])

# ======================= 6e =======================
ex61 = banner([('24 V · 7 Ah · 1,5 A', 50, ik), ('7 ÷ 1,5 ≈ 4,7 h', 62, gr), ('moins en pratique', 40, am), ('vieillissement · température · fin de décharge', 28, mu)], g=[0, 0, 1, 1])
video('p61-secours', 'Batteries, UPS et groupe électrogène', C6, 'CHAPITRE 1 · SOURCES DE SECOURS ET RAPPORT', [
 (intro('Les sources de secours', 'contrôler et calculer une autonomie', ['Batterie', 'UPS', 'Groupe']),
  'Dans cette capsule, tu vas contrôler les sources de secours, et calculer l’autonomie d’une batterie.', None),
 (banner([('Autonomie ≈ capacité ÷ courant', 50, am), ('heures = Ah ÷ A', 42, ik), ('énergie en Wh = U × capacité', 32, mu)]),
  'L’autonomie vaut à peu près la capacité, en ampères-heures, divisée par le courant consommé.', None),
 (ex61, 'Exemple : une batterie 24 V – 7 Ah alimente un automate de 1,5 A : environ 4,7 heures, en théorie.',
  'Exemple : une batterie de vingt-quatre volts, sept ampères-heures, alimente un automate d’un virgule cinq ampère : environ quatre virgule sept heures, en théorie.'),
 (ex61, 'En pratique, c’est moins : le vieillissement, la température et la tension de fin de décharge réduisent l’autonomie.', None),
 (pair(('En série', ['les tensions s’additionnent', '2 × 12 V = 24 V', 'capacité inchangée'], bl),
       ('En parallèle', ['les capacités s’additionnent', '2 × 7 Ah = 14 Ah', 'tension inchangée'], am)),
  'En série, les tensions s’additionnent ; en parallèle, ce sont les capacités qui s’additionnent.', None),
 (banner([('Gants · lunettes', 56, rd), ('jamais de court-circuit aux bornes', 36, ik), ('local ventilé : hydrogène en charge', 32, mu)], box=rd),
  'Une batterie se manipule avec gants et lunettes, sans court-circuiter ses bornes, dans un local ventilé.', None),
 (seq([('Redresseur', 'alternatif → continu', bl), ('Batterie', 'la réserve', am), ('Onduleur', 'continu → alternatif|vers la charge', gr)], dt=0.8),
  'Dans un UPS, le courant passe par le redresseur, la batterie, puis l’onduleur, qui alimente la charge sans coupure.',
  'Dans un u-pé-èss, le courant passe par le redresseur, la batterie, puis l’onduleur, qui alimente la charge sans coupure.'),
 (cards([('Démarrage', 'manuel|et automatique', bl), ('Essai en charge', 'pas seulement|à vide', am), ('Inverseur', 'commutation|retour au réseau', gr)], title='Le groupe électrogène'),
  'Le groupe électrogène s’essaie en charge, pas seulement à vide : on vérifie la tenue de la charge, la régulation et l’inverseur.', None),
 (recap([('Autonomie|Ah ÷ A', am), ('UPS|alarmes · autotest', bl), ('Groupe|essai en charge', gr)], 'À toi : autonomie et énergie'),
  'À retenir : l’autonomie, c’est la capacité divisée par le courant, et un groupe s’essaie en charge. À toi de calculer ta batterie.', None),
])

ex62 = steps(['Recueillir les informations sans rien toucher', 'Constater soi-même le symptôme, sans danger', 'Formuler des hypothèses (chaîne fonctionnelle)', 'Les classer : probabilité, rapidité, accès', 'Contrôler une hypothèse à la fois, par la mesure', 'Conclure, intervenir ou passer le relais, rapporter'],
             title='Les six étapes du diagnostic', g=[0, 0, 1, 1, 2, 2], dt=1.6)
video('p62-diagnostic', 'Les six étapes du diagnostic', C6, 'CHAPITRE 2 · LA MÉTHODE DE DIAGNOSTIC', [
 (intro('Les six étapes', 'une démarche, pas un coup de chance', ['Recueillir', 'Mesurer', 'Conclure']),
  'Dans cette capsule, tu vas suivre les six étapes du diagnostic, de l’arrivée sur la machine jusqu’au rapport.', None),
 (ex62, 'D’abord, recueillir les informations sans rien toucher ; puis constater soi-même le symptôme, si c’est sans danger.', None),
 (ex62, 'Ensuite, formuler des hypothèses à partir de la chaîne fonctionnelle, et les classer : probabilité, rapidité, accessibilité.', None),
 (ex62, 'Enfin, contrôler les hypothèses une à une par la mesure, puis conclure, intervenir ou passer le relais, et rapporter.', None),
 (banner([('Hypothèse éliminée ?', 54, am), ('retour à l’étape 5', 46, ik), ('avec la suivante', 38, mu)]),
  'Tant qu’une hypothèse est éliminée, tu reviens à l’étape cinq, avec l’hypothèse suivante.', None),
 (pair(('Questions ouvertes', ['« Qu’est-ce qui s’est passé ? »', 'il décrit des effets', 'toi, tu cherches des causes'], bl),
       ('Puis précises', ['à quelle étape du cycle ?', 'bruit, odeur, fuite ?', 'qu’a-t-il fait ?', 'déjà arrivé ?'], am)),
  'Avec l’opérateur, commence par des questions ouvertes, puis précise : il décrit des effets, toi, tu cherches des causes.', None),
 (cards([('IHM', 'alarmes · premier défaut|états des capteurs', bl), ('GMAO', 'historique|pannes qui reviennent', am), ('Documentation', 'schémas · Grafcet|notices · AMDEC', cu)]),
  'Regarde aussi l’IHM, l’historique de la GMAO et la documentation : une panne qui revient cache une cause non traitée.',
  'Regarde aussi l’écran de la machine, l’historique de la gé-èm-a-o, et la documentation : une panne qui revient cache une cause non traitée.'),
 (recap([('Recueillir|sans toucher', bl), ('Mesurer|une hypothèse à la fois', am), ('Rapporter|et informer', gr)], 'À toi : les six étapes'),
  'À retenir : on recueille sans toucher, on prouve par la mesure, on rapporte. À toi de remettre les six étapes dans l’ordre.', None),
])

graf = dessin('p6_graf')
video('p63-grafcet', 'Grafcet et automate : où est la panne ?', C6, 'CHAPITRE 3 · GRAFCET, API ET DISTRIBUTION', [
 (intro('Grafcet et automate', 'trouver où la machine est bloquée', ['Étape active', 'Transition', 'LED des cartes']),
  'Dans cette capsule, tu vas trouver l’étape bloquée d’un Grafcet, puis lire les LED de l’automate pour localiser la panne.',
  'Dans cette capsule, tu vas trouver l’étape bloquée d’un grafcet, puis lire les lèdes de l’automate pour localiser la panne.'),
 (graf, 'Un Grafcet, ce sont des étapes, qui portent des actions, et des transitions, franchies quand la réceptivité devient vraie.',
  'Un grafcet, ce sont des étapes, qui portent des actions, et des transitions, franchies quand la réceptivité devient vraie.'),
 (graf, 'Machine bloquée : repère d’abord l’étape active, sur l’IHM ou sur la console.',
  'Machine bloquée : repère d’abord l’étape active, sur l’écran de la machine ou sur la console.'),
 (graf, 'Soit l’action n’est pas réalisée, côté sortie ; soit la réceptivité ne devient jamais vraie, côté entrée.', None),
 (seq([('Lire', 'les entrées', bl), ('Exécuter', 'le programme', am), ('Commander', 'les sorties', gr)], foot='à chaque cycle · quelques millisecondes'),
  'À chaque cycle de quelques millisecondes, l’automate lit ses entrées, exécute le programme, puis commande ses sorties.', None),
 (cards([('Entrée', '%I0.3 · I0.3 · X3', bl), ('Sortie', '%Q0.5 · Q0.5 · Y5', gr)], title='Le repérage dépend du fabricant'),
  'Le repérage dépend du fabricant : %I0.3, I0.3 ou X3 pour une entrée ; %Q0.5, Q0.5 ou Y5 pour une sortie.',
  'Le repérage dépend du fabricant : la lettre i, ou x, pour une entrée ; la lettre ku, ou i grec, pour une sortie.'),
 (steps(['LED des cartes d’entrées et de sorties', 'Console ou logiciel en ligne', 'Comparer aux états attendus'], title='Dans cet ordre', dt=1.2),
  'Regarde d’abord les LED des cartes, puis la console ou le logiciel en ligne, et compare chaque état à l’état attendu.',
  'Regarde d’abord les lèdes des cartes, puis la console ou le logiciel en ligne, et compare chaque état à l’état attendu.'),
 (banner([('Visualiser, pas forcer', 56, rd), ('forcer une sortie : mouvement dangereux', 34, ik), ('le programme ne se modifie pas', 32, mu)], box=rd),
  'Tu visualises, tu ne forces pas : forcer une sortie peut provoquer un mouvement dangereux.', None),
 (recap([('Étape active|IHM ou console', gr), ('Entrée ou sortie ?|quelle chaîne', am), ('LED|lecture seule', bl)], 'À toi : LED et conclusions'),
  'À retenir : l’étape active, puis la chaîne d’entrée ou de sortie, puis les LED. À toi de conclure à partir de quatre observations.',
  'À retenir : l’étape active, puis la chaîne d’entrée ou de sortie, puis les lèdes. À toi de conclure à partir de quatre observations.'),
])

mes64 = table(['Mesure', 'Conditions', 'Valeur saine'],
              [['Trois enroulements', 'hors tension|barrettes retirées', 'trois valeurs égales|à ± 5 %'], ['Isolement', 'mégohmmètre 500 V|variateur débranché', '≥ 1 MΩ|souvent des centaines'],
               ['Courants', 'pince|à vide et en charge', '≤ In|équilibrés'], ['Tensions', 'sous tension|aux bornes', '400 V|équilibrés']],
              w=[1, 1.3, 1.2], g=[0, 1, 2, 3], dt=0.5, rh=88)
video('p64-moteur', 'Mesurer un moteur', C6, 'CHAPITRE 4 · MOTEURS, RÉGULATION, FLUIDES', [
 (intro('Mesurer un moteur', 'diagnostiquer par la mesure', ['Enroulements', 'Isolement', 'Courants']),
  'Dans cette capsule, tu vas mesurer un moteur asynchrone sur place, et vérifier son courant de démarrage.', None),
 (mes64, 'Les trois enroulements se mesurent hors tension, barrettes retirées : trois valeurs égales, à 5 % près.',
  'Les trois enroulements se mesurent hors tension, barrettes retirées : trois valeurs égales, à cinq pour cent près.'),
 (mes64, 'L’isolement se mesure au mégohmmètre sous 500 V, variateur débranché : au moins 1 MΩ, souvent plusieurs centaines.',
  'L’isolement se mesure au mégohmmètre sous cinq cents volts, variateur débranché : au moins un mégohm, souvent plusieurs centaines.'),
 (mes64, 'À la pince, à vide et en charge, le courant reste sous In, et les trois courants sont équilibrés.',
  'À la pince, à vide et en charge, le courant reste sous i n, et les trois courants sont équilibrés.'),
 (mes64, 'Sous tension, les trois tensions aux bornes font 400 V, équilibrées.',
  'Sous tension, les trois tensions aux bornes font quatre cents volts, équilibrées.'),
 (bars([('Direct', 8, rd, '5 à 8 × In'), ('Progressif', 4, am, '2 à 4 × In'), ('Étoile-triangle', 2.2, bl, '≈ 2 × In'), ('Variateur', 1, gr, '≈ In')], 8, fit=660, dt=0.9),
  'Au démarrage direct, le courant monte à 5 à 8 fois In ; en étoile-triangle, environ un tiers ; avec un variateur, environ In.',
  'Au démarrage direct, le courant monte à cinq à huit fois i n ; en étoile-triangle, environ un tiers ; avec un variateur, environ i n.'),
 (pair(('Transformateur', ['primaire correct', 'secondaire nul :', 'protection secondaire', 'ou enroulement coupé'], cu),
       ('Alimentation 24 V', ['elle « pompe » :', 'surcharge', 'ou court-circuit', 'en aval'], am)),
  'Secondaire nul avec un primaire correct : protection ou enroulement coupé. Une alimentation 24 V qui pompe : surcharge en aval.',
  'Secondaire nul avec un primaire correct : protection ou enroulement coupé. Une alimentation vingt-quatre volts qui pompe : surcharge en aval.'),
 (recap([('Enroulements|égaux à ± 5 %', am), ('Isolement|≥ 1 MΩ', bl), ('Courants|≤ In, équilibrés', gr)], 'À toi : pannes et démarrage'),
  'À retenir : hors tension, résistances et isolement ; sous tension, courants et tensions équilibrés. À toi de trouver les pannes types.', None),
])

ech = dessin('p6_echelle')
ex65 = steps(['Capteur 0-10 bar · mesure 5 bar', 'I = 4 + 16 × 5 ÷ 10 = 12 mA', 'Lu 8 mA : (8 − 4) ÷ 16 × 10 = 2,5 bar'], title='Exemple : un capteur de pression', g=[0, 1, 2], dt=0.6)
video('p65-capteur', 'Le capteur 4-20 mA', C6, 'CHAPITRE 5 · CAPTEUR, VARIATEUR, GROUPE', [
 (intro('Le signal 4-20 mA', 'du courant à la mesure', ['4 mA', '20 mA', '0 mA = fil coupé']),
  'Dans cette capsule, tu vas comprendre le signal 4-20 mA, et passer d’un courant à une mesure.',
  'Dans cette capsule, tu vas comprendre le signal quatre à vingt milliampères, et passer d’un courant à une mesure.'),
 (table(['Signal', 'Ce qu’il transporte'], [['TOR', '0 ou 24 V'], ['4-20 mA', 'un courant proportionnel'], ['0-10 V', 'une tension proportionnelle'], ['IO-Link', 'mesure, paramètres, diagnostic']], w=[1, 1.8], dt=0.6, rh=74),
  'Un capteur donne un signal tout ou rien, un courant de 4 à 20 mA, une tension de 0 à 10 V, ou un signal IO-Link.',
  'Un capteur donne un signal tout ou rien, un courant de quatre à vingt milliampères, une tension de zéro à dix volts, ou un signal aï-o linque.'),
 (ech, '4 mA, c’est le début de l’échelle, 20 mA la fin : entre les deux, le courant suit la mesure.',
  'Quatre milliampères, c’est le début de l’échelle ; vingt milliampères, la fin. Entre les deux, le courant suit la mesure.'),
 (ech, 'Et 0 mA ? Ce n’est pas zéro : c’est un fil coupé, ou un capteur non alimenté.',
  'Et zéro milliampère ? Ce n’est pas zéro : c’est un fil coupé, ou un capteur non alimenté.'),
 (banner([('I = 4 + 16 × mesure ÷ étendue', 48, am), ('mesure = (I − 4) ÷ 16 × étendue', 40, bl)]),
  'De la mesure au courant : I = 4 + 16 × mesure ÷ étendue. Et dans l’autre sens : mesure = (I − 4) ÷ 16 × étendue.',
  'De la mesure au courant : i égale quatre, plus seize fois la mesure divisée par l’étendue. Et dans l’autre sens : i moins quatre, divisé par seize, fois l’étendue.'),
 (ex65, 'Exemple : un capteur de pression de 0 à 10 bar, qui mesure 5 bar.',
  'Exemple : un capteur de pression de zéro à dix bars, qui mesure cinq bars.'),
 (ex65, 'Le courant vaut 4 + 16 × 5 ÷ 10 = 12 mA : le milieu de l’échelle.',
  'Le courant vaut quatre, plus seize fois cinq divisé par dix : douze milliampères, le milieu de l’échelle.'),
 (ex65, 'Dans l’autre sens, l’automate lit 8 mA : (8 − 4) ÷ 16 × 10 = 2,5 bar.',
  'Dans l’autre sens, l’automate lit huit milliampères : huit moins quatre, divisé par seize, fois dix, égale deux virgule cinq bars.'),
 (recap([('4 mA|début d’échelle', bl), ('20 mA|fin d’échelle', am), ('0 mA|fil coupé', rd)], 'À toi : signaux et 4-20 mA'),
  'À retenir : 4 mA au début, 20 mA à la fin, 0 mA pour un fil coupé. À toi de calculer le courant et la mesure de ton capteur.',
  'À retenir : quatre milliampères au début, vingt à la fin, zéro pour un fil coupé. À toi de calculer le courant et la mesure de ton capteur.'),
])

# ======================= écriture =======================
BAD = re.compile(r'[0-9%×÷=√±≥≤≈→φΔΩ²³]')
js = ['/* Traitement de problème technique 5e-6e — spécifications des scènes (généré par videos/outils/gen_tpt.py) */']
for vid, titre, cours, ch, segs in VIDEOS:
    assert 5 <= len(segs) <= 12, vid
    pre = 'p' + vid[1] + '_' + vid.split('-')[1][:6] + '_'
    names = {}; out = []
    sc, texte, voix = segs[-1]   # le récapitulatif : « À retenir » puis « À toi », sur la même scène
    if sc.get('k') == 'recap' and ' À toi' in texte:
        v = voix or texte
        segs = segs[:-1] + [(sc, texte[:texte.index(' À toi')], v[:v.index(' À toi')] if voix else None),
                            (sc, texte[texte.index(' À toi') + 1:], v[v.index(' À toi') + 1:] if voix else None)]
    for i, (sc, texte, voix) in enumerate(segs):
        if sc.get('k') is None: name = sc['nom']
        else:
            if id(sc) not in names:
                names[id(sc)] = pre + str(len(names) + 1)
                spec = {k: v for k, v in sc.items()}
                js.append(f'defE({json.dumps(names[id(sc)])},{json.dumps(spec, ensure_ascii=False)});')
            name = names[id(sc)]
        v = voix or texte
        assert not BAD.search(v), (vid, i + 1, v)
        assert len(texte) <= 172, (vid, i + 1, len(texte), texte)
        if len(texte.split()) > 25: print("  long", vid, i + 1, len(texte.split()), len(texte))
        out.append({'cle': f's{i+1:02d}', 'scene': name, 'texte': texte, 'voix': v})
    assert out[0]['texte'].startswith('Dans cette capsule, tu vas'), vid
    assert out[-2]['texte'].startswith('À retenir') and out[-1]['texte'].startswith('À toi'), vid
    json.dump({'id': vid, 'titre': titre, 'chapitre': ch, 'cours': cours, 'segments': out},
              open(os.path.join(SRC, vid + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(vid, len(out), 'segments')
open(os.path.join(SRC, 'scenes-tpt.js'), 'w').write('\n'.join(js) + '\n')
