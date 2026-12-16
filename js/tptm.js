/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 5e et 6e EQMM (mécanicien de maintenance industrielle)
   Contenu original : « Cours de mécanique — théorie » 5e (fascicules UAA2, UAA3, UAA4, UAA5 : chapitres 2.1 à 2.12)
   et 6e (fascicule UAA6 : chapitres 5.1 à 5.7), référentiel SeGEC D/2024/7362/3/09.
   Ici : le plan des deux cours, le formulaire et la déclaration des chapitres. Les petits outils (tpGoal, tpVig…) sont ceux de js/tpt.js.
   Chapitres : js/tptm-5.js (5e : UAA2 et UAA3, chapitres 2.1 à 2.6 du cours) et js/tptm-6.js (6e : UAA4, UAA5 et UAA6, chapitres 2.7 à 2.12 puis 5.1 à 5.7).
   Les chapitres 2.7 à 2.12, passés de 5e en 6e, gardent leurs identifiants U57a… (rien ne change dans la progression des élèves).
   Clé interne d'un chapitre : « 51.N » en 5e, « 61.N » en 6e ; il s'affiche « N ».
   Identifiants : capsules « U51a » (U = mécanicien, 5 = 5e, 1 = chapitre), questions « U51aq1 », exercices « U51a_x ».
   Les exercices et corrigés des fascicules ne sont pas recopiés : les exercices sont nouveaux, avec des valeurs propres à chaque élève (vx).
   ========================================================= */
const TPM5='5eqmm-tpt', TPM6='6eqmm-tpt';
const TPM5_PLAN = [
  ['Reprise et grandeurs','unités SI, notices anglo-saxonnes, précision, incertitude, tolérance','UAA2','2.1'],
  ['Efforts, couples et serrage','moment, couple, équilibre d’un arbre, frottement, couple de serrage','UAA2','2.2'],
  ['Transmissions : rapports, couples et puissances','rapport, vitesse, couple, rendement, choisir un équivalent','UAA2','2.3'],
  ['Dilatation, jeux et alignement','montage à chaud, jeu interne, précharge, alignement au comparateur','UAA2','2.4'],
  ['Statique et dynamique des fluides','pression, débit, vérin, pertes de charge, cavitation','UAA3','2.5'],
  ['Grandeurs électriques utiles au mécanicien','loi d’Ohm, continuité, isolement, capteurs, IP','UAA3','2.6'],
];
const TPM6_PLAN = [
  ['Résistance des matériaux','contrainte, coefficient de sécurité, rupture, reprise d’axe','UAA4','2.7'],
  ['Métrologie et tolérances','règle du dixième, comparateur, ajustements ISO, chaîne de cotes','UAA4','2.8'],
  ['Grandeurs de l’usinage et du soudage','vitesse de coupe, taraudage, puissance de coupe, énergie linéaire','UAA4','2.9'],
  ['Usinage, assemblage et thermique','état de surface, contraintes résiduelles, montage à chaud, desserrage','UAA4','5.6'],
  ['Tribologie','régimes, ISO VG, graisses NLGI, modes d’usure','UAA5','2.10'],
  ['Thermique et dégradation des fluides','seuil des 70 °C, échauffement, analyse d’huile','UAA5','2.11'],
  ['Vibrations','fréquences, signatures, ISO 10816, tendance','UAA5','2.12'],
  ['Reprise et grandeurs du diagnostic','six grandeurs, plages de référence, valeur, écart, tendance','UAA6','5.1'],
  ['Les mécanismes de défaillance','usures, grippage, cavitation, faciès, courbe en baignoire','UAA6','5.2'],
  ['Vibrations et analyse','fréquences de roulement, bandes latérales, pièges, ISO 10816','UAA6','5.3'],
  ['Mécanique des fluides appliquée','bilan, perte de charge, coût d’une fuite, échauffement','UAA6','5.4'],
  ['Transformation et transmission du mouvement','vis-écrou, arc-boutement, chaîne cinématique, freinage','UAA6','5.5'],
  ['Synthèse et préparation de l’épreuve','démarche en sept étapes, filtres, situation complète','UAA6','5.7'],
];
const TPM_UAA = {
  UAA2:'UAA2 — Réparer et remplacer des éléments mécaniques défectueux d’un système complexe avec réglage',
  UAA3:'UAA3 — Remplacer des composants par des équivalents et les régler',
  UAA4:'UAA4 — Modifier une installation pluritechnologique à prédominance mécanique',
  UAA5:'UAA5 — Effectuer la maintenance préventive d’une installation pluritechnologique',
  UAA6:'UAA6 — Diagnostiquer et remédier à un dysfonctionnement sur une installation pluritechnologique',
};
const tpmParts = (plan, base) => { const P=[]; plan.forEach(([t,i,u],k)=>{ let p=P.find(x=>x.u===u); if(!p) P.push(p={u, t:TPM_UAA[u], chaps:[]}); p.chaps.push([base+'.'+(k+1), String(k+1), t, i]); }); return P.map(p=>({t:p.t, chaps:p.chaps})); };
const TPM_NOTE = 'Chaque capsule reprend une partie du cours de théorie et se termine par des exercices corrigés tout de suite. Les calculs ont des valeurs propres à chaque élève : compare ta démarche avec ton voisin, pas ton résultat. Écris l’unité à chaque ligne. Le geste se vérifie à l’atelier.';
COURSE_PLANS[TPM5] = { court:'Problème technique 5e', titre:'Traitement de problème technique — 5e mécanicien', kicker:'5EQMM · mécanicien de maintenance industrielle · 8 p./sem.',
  sous:'UAA2 et UAA3 · contenu original : le cours de mécanique, théorie 5e (chapitres 2.1 à 2.6)',
  noteT:'Comment travailler.', note:TPM_NOTE, parts:tpmParts(TPM5_PLAN,'51') };
COURSE_PLANS[TPM6] = { court:'Problème technique 6e', titre:'Traitement de problème technique — 6e mécanicien', kicker:'6EQMM · mécanicien de maintenance industrielle · 8 p./sem.',
  sous:'UAA4, UAA5 et UAA6 (diagnostic) · contenu original : le cours de mécanique, théorie 5e (2.7 à 2.12) et 6e (5.1 à 5.7)',
  noteT:'Comment travailler.', note:TPM_NOTE, parts:tpmParts(TPM6_PLAN,'61') };

/* déclare un chapitre : y = 5 ou 6, n = numéro dans l'année */
function defTPM(y, n, ch){
  const plan = y===5 ? TPM5_PLAN : TPM6_PLAN, p=plan[n-1];
  defChapter(Object.assign({ num:y+'1.'+n, lbl:String(n), course:y===5?TPM5:TPM6, titre:p[0], tp:'', noEval:true,
    synT:'Je fais le point', synSub:'ce que tu sais faire maintenant · '+p[2]+' · chapitre '+p[3]+' du cours',
    prereqTitle:'Ce que tu sais faire maintenant',
    prereqNote:'Chaque point se coche tout seul quand la capsule correspondante est validée. Le geste lui-même se vérifie à l’atelier, avec ton prof.' }, ch));
}
/* raccourcis de montage */
const tmDrill = (root, id, key, rows, ok, more) => mountDrillW(tpBox(root,id), key, Object.assign({rows, ok:ok||'Juste.'}, more||{}));
const tmSort = (root, id, key, cats, items, ok, more) => mountSortW(tpBox(root,id), key, Object.assign({cats, items, ok:ok||'Juste.'}, more||{}));
const tmOrder = (root, id, key, items, ok, more) => mountOrderW(tpBox(root,id), key, Object.assign({items, ok:ok||'Juste.'}, more||{}));
const tmF = (f, leg) => formula(f.split(' · ').join('<br>'), leg);
const tmErr = (t, h) => `<div class="note warn"><b>Erreur classique — ${t}</b>${h}</div>`;

/* ---------- le formulaire (bouton 📐), repris des encadrés « Formulaire » des fascicules ---------- */
FORMULAIRES[TPM5] = FORMULAIRES[TPM6] = {
  titre:'Formulaire — Mécanicien de maintenance industrielle',
  intro:'Les relations encadrées en bleu dans le cours. Cherche celle qu’il te faut, puis <b>recopie-la toi-même</b>, avec l’unité à chaque ligne. Dès qu’une notice constructeur existe, c’est elle qui prime.',
  lois:[
    ['Moment d’une force','M = F . d',[],'M : N.m — F : N — d : m (distance perpendiculaire)',''],
    ['Couple et puissance','P = C . ω',['C = 9550 . P / n','ω = 2 . π . n / 60'],'P : kW dans 9550 . P / n — n : tr/min — ω : rad/s',''],
    ['Équilibre d’un solide','ΣF = 0',['ΣM = 0'],'on écrit ΣM = 0 au point A pour trouver R_B',''],
    ['Frottement','F = µ . N',[],'µ sans unité, statique > dynamique',''],
    ['Serrage','F_0 = 0,7 . R_e . A_s',['C = K . d . F_0'],'K ≈ 0,20 sec · 0,14 lubrifié — d : m',''],
    ['Rapport de transmission','i = Z_menée / Z_menant',['n_s = n_e / i','C_s = C_e . i . η'],'i global = i_1 . i_2 … — η global = η_1 . η_2 …',''],
    ['Vitesse périphérique','v = π . D . n / 60',[],'v : m/s — D : m',''],
    ['Rendement','η = P_s / P_e',['P_perdue = P_e . (1 − η)'],'',''],
    ['Dilatation','ΔL = α . L . ΔT',['ΔT = (serrage + jeu) / (α . ⌀)'],'α acier 11,5 . 10^(−6) /K — roulement ≤ 120 °C',''],
    ['Durée de vie d’un roulement','L_10 = (C / P)^3',['L_10h = L_10 . 10^6 / (60 . n)'],'millions de tours — billes : exposant 3',''],
    ['Alignement au comparateur','H + B = G + D',['corr. verticale = (H − B) / 2','corr. horizontale = (G − D) / 2'],'mm',''],
    ['Pression','p = F / S',['1 bar = 0,1 N/mm^2 = 10^5 Pa','F (daN) = p (bar) . S (cm²)'],'bar ÷ 10 = N/mm² — 1 bar = 1 daN/cm² — 1 daN = 10 N',''],
    ['Vérin','F = p . π . D^2 / 4',['F_rentrée = p . π . (D^2 − d^2) / 4','v = Q / S'],'p : N/mm² — D, d : mm',''],
    ['Débit','Q = S . v',['S_1 . v_1 = S_2 . v_2'],'1 l/min = 16 667 mm³/s',''],
    ['Air comprimé','V_N = V . (p_rel + 1,013) / 1,013',[],'normo-litres (Nl)',''],
    ['Puissance d’un fluide','P = p . Q / 600',[],'P : kW — p : bar — Q : l/min',''],
    ['Loi d’Ohm','U = R . I',['P = U . I','P = √(3) . U . I . cos φ'],'',''],
    ['Signal 4-20 mA','valeur = (I − 4) / 16 . étendue',['I = 4 + 16 . valeur / étendue'],'I en mA',''],
    ['Contrainte','σ = F / S',['s = R_e / σ','σ = E . ε'],'MPa = N/mm² — E acier 210 000 MPa',''],
    ['Torsion d’un arbre','τ = M_t / (π . d^3 / 16)',['σ_nouvelle / σ_ancienne = (d_ancien / d_nouveau)^3'],'τ_adm ≈ 0,6 . R_e',''],
    ['Tolérance','IT = cote maxi − cote mini',['résolution ≈ IT / 10'],'',''],
    ['Vitesse de coupe','n = 1000 . V_c / (π . D)',['t = L / (f . n)'],'V_c : m/min — D : mm',''],
    ['Taraudage','⌀ perçage = ⌀ nominal − pas',[],'',''],
    ['Effort et puissance de coupe','F_c = k_c . a_p . f',['P_c = F_c . V_c / 60000'],'P_c : kW',''],
    ['Énergie linéaire','E = U . I . 60 / v',[],'E : J/mm — v : mm/min',''],
    ['Fréquence de rotation','f_r = n / 60',['f_e = Z . f_r'],'Hz',''],
    ['Roulement : fréquences de défaut','f_ext ≈ 0,4 . Z . f_r',['f_int ≈ 0,6 . Z . f_r'],'Z : éléments roulants',''],
    ['Tendance','pente = (dernière − départ) / intervalles',['délai = (seuil − dernière) / pente'],'',''],
    ['Énergie cinétique','E = J . ω^2 / 2',['P = E / t'],'J : kg.m² — ω : rad/s',''],
  ],
  valeurs:[['Valeurs à retenir',['Grandeur','Valeur'],[
    ['Conversions des notices','1 in = 25,4 mm · 1 bar = 14,5 psi · 1 lb.ft = 1,356 N.m'],
    ['Classe de vis 8.8 · 10.9','Rm 800 / Re 640 MPa · Rm 1 000 / Re 900 MPa'],
    ['Limite de chauffe d’un roulement','120 °C'],
    ['Seuil de dégradation du lubrifiant','au-delà de 70 °C, durée de vie de l’huile ÷ 2 tous les 10 °C'],
    ['Δp normal d’un groupe FRL','0,2 à 0,3 bar (remplacement vers 0,6 à 1 bar)'],
    ['Isolement (installation ≤ 500 V)','> 1 MΩ conforme · < 0,5 MΩ non conforme'],
    ['ISO 10816-3, groupe 2 (15 à 300 kW)','rigide 1,4 / 2,8 / 4,5 · souple 2,3 / 4,5 / 7,1 mm/s']]]],
};
