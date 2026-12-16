/* =========================================================
   TRAITEMENT DE PROBLÈME TECHNIQUE — 5e et 6e EQEM (électricien de maintenance industrielle)
   Contenu original : « Électricien de maintenance industrielle — structure et notes de cours UAA1 à UAA6 »,
   Philippe Dachelet (Institut Saint-Roch, novembre 2026 ; version PDF du 9 décembre 2026, 128 pages), référentiel SeGEC D/2024/7362/3/08.
   Chaque capsule a son « sec » (section du cours) et son « pdf » (page du PDF lié au cours dans la Bibliothèque).
   Ici : le plan des deux cours, le formulaire (annexe B du cours) et les petits outils communs.
   Chapitres : js/tpt-5.js (5e : fin UAA2 et UAA3, début UAA4 et UAA5) et js/tpt-6.js (6e : fin UAA5, UAA6, fin UAA4).
   Clé interne d'un chapitre : « 50.N » en 5e, « 60.N » en 6e ; il s'affiche « N ».
   Identifiants : capsules « P51a », questions « P51aq1 », exercices « P51a_x » (P = problème technique, 5 = 5e, 1 = chapitre).
   Les réponses des calculs sont calculées dans le code, avec des valeurs propres à chaque élève (vx).
   ========================================================= */
const TPT5='5eqem-tpt', TPT6='6eqem-tpt';
const TPT5_PLAN = [
  ['Les protections en armoire','rappel de 4e · disjoncteur, disjoncteur-moteur, différentiel, DDR réglable','UAA2'],
  ['Temporisés, bobines MN et MX, surveillance, parafoudres','chronogrammes, sécurité positive, surtensions','UAA2'],
  ['Courant alternatif, puissances, éléments paramétrables','P, Q, S, cos φ, variateur, API, PID','UAA2'],
  ['Pneumatique, hydraulique et mécanique','force d’un vérin, distributeurs, purge, appoint, roulements','UAA3'],
  ['Préparer une modification','fiche de travail, dimensionnement, chute de tension, SLT','UAA4'],
  ['La maintenance préventive','formes de maintenance, contrôles du tableau, relevés, tests','UAA5'],
];
const TPT6_PLAN = [
  ['Sources de secours et rapport de maintenance','batteries, UPS, groupe électrogène, anomalies, GMAO','UAA5'],
  ['La méthode de diagnostic','six étapes, QQOCCP, 5M, dichotomie, priorités','UAA6'],
  ['Grafcet, API et distribution','étape bloquée, LED des cartes, lois, TGBT, SLT en défaut','UAA6'],
  ['Moteurs, régulation, fluides : décider et rapporter','mesures sur un moteur, PID, passer le relais, rapport ERP','UAA6'],
  ['Modifier : capteur numérique, variateur, groupe électrogène','4-20 mA, IO-Link, réseaux, équipement incompatible','UAA4'],
];
const tptParts = (plan, base) => { const P=[]; plan.forEach(([t,i,u],k)=>{ let p=P.find(x=>x.u===u); if(!p) P.push(p={u, t:TPT_UAA[u], chaps:[]}); p.chaps.push([base+'.'+(k+1), String(k+1), t, i]); }); return P.map(p=>({t:p.t, chaps:p.chaps})); };
const TPT_UAA = {
  UAA2:'UAA2 — Remplacer des éléments électriques dans les tableaux et les régler',
  UAA3:'UAA3 — Remplacer des composants électriques, électropneumatiques, électrohydrauliques et mécaniques',
  UAA4:'UAA4 — Modifier une installation pluritechnologique sur base de données directrices',
  UAA5:'UAA5 — Effectuer la maintenance préventive d’une installation pluritechnologique',
  UAA6:'UAA6 — Diagnostiquer un dysfonctionnement électrique, hydraulique et pneumatique',
};
const TPT_NOTE = 'Chaque capsule reprend une partie du cours et se termine par des exercices corrigés tout de suite. Les calculs ont des valeurs propres à chaque élève : compare ta démarche avec ton voisin, pas ton résultat. Le geste se vérifie à l’atelier.';
COURSE_PLANS[TPT5] = { court:'Problème technique 5e', titre:'Traitement de problème technique — 5e', kicker:'5EQEM · électricien de maintenance industrielle · 8 p./sem.',
  sous:'Fin de l’UAA2 et de l’UAA3, début de l’UAA4 et de l’UAA5 · contenu original : le cours de P. Dachelet (UAA1 à UAA6)',
  noteT:'Comment travailler.', note:TPT_NOTE, parts:tptParts(TPT5_PLAN,'50') };
COURSE_PLANS[TPT6] = { court:'Problème technique 6e', titre:'Traitement de problème technique — 6e', kicker:'6EQEM · électricien de maintenance industrielle · 8 p./sem.',
  sous:'Fin de l’UAA5, UAA6 (diagnostic) et fin de l’UAA4 · contenu original : le cours de P. Dachelet (UAA1 à UAA6)',
  noteT:'Comment travailler.', note:TPT_NOTE, parts:tptParts(TPT6_PLAN,'60') };

/* déclare un chapitre : y = 5 ou 6, n = numéro dans l'année */
function defTPT(y, n, ch){
  const plan = y===5 ? TPT5_PLAN : TPT6_PLAN;
  defChapter(Object.assign({ num:y+'0.'+n, lbl:String(n), course:y===5?TPT5:TPT6, titre:plan[n-1][0], tp:'', noEval:true,
    synT:'Je fais le point', synSub:'ce que tu sais faire maintenant · '+plan[n-1][2],
    prereqTitle:'Ce que tu sais faire maintenant',
    prereqNote:'Chaque point se coche tout seul quand la capsule correspondante est validée. Le geste lui-même se vérifie à l’atelier, avec ton prof.' }, ch));
}
/* petits blocs de texte */
const tpRappel = () => `<div class="note"><b>Rappel de 4e</b>Selon l’annexe A du cours, cette matière se voit en 4e. Ici, tu la revois et tu l’appliques avant d’aller plus loin.</div>`;
const tpGoal = t => `<p class="small muted" style="margin:0 0 10px"><b>À la fin de cette capsule :</b> <i>${t}</i></p>`;
const tpNote = (t, h) => `<div class="note"><b>${t}</b>${h}</div>`;
const tpRet = h => `<div class="note ok"><b>À retenir</b>${h}</div>`;
const tpVig = h => `<div class="note warn"><b>Point de vigilance</b>${h}</div>`;
const tpEx = (t, h) => `<div class="figure"><div class="tiny muted" style="margin-bottom:6px"><b>Exemple résolu</b> — ${t}</div>${h}</div>`;
const tpLien = h => `<p class="small muted"><b>Lien TP —</b> ${h}</p>`;
const tpOl = L => `<ol style="margin:6px 0 10px 20px">${L.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const tpUl = L => `<ul style="margin:6px 0 10px 20px">${L.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const tpBox = (root, id) => root.querySelector('#'+id);
const R3 = Math.sqrt(3);

/* ---------- le formulaire du cours (bouton 📐), repris de l'annexe B ---------- */
FORMULAIRES[TPT5] = FORMULAIRES[TPT6] = {
  titre:'Formulaire — Électricien de maintenance industrielle',
  intro:'Les relations du cours (annexe B). Cherche celle qu’il te faut, puis <b>recopie-la toi-même</b>. Réseau belge : 230 V / 400 V – 50 Hz. Cuivre en service : ρ ≈ 0,0225 Ω.mm²/m.',
  lois:[
    ['Loi d’Ohm','U = R . I',['I = U / R','R = U / I'],'U : V — R : Ω — I : A',''],
    ['Pouillet','R = ρ . L / S',[],'ρ Cu ≈ 0,0225 Ω.mm²/m en service — L : m — S : mm²',''],
    ['Matthiessen','R = R_0 . (1 + α . Δθ)',[],'α Cu ≈ 0,004 /°C',''],
    ['Joule','P = R . I^2',['W = P . t'],'W en J ou kWh (1 kWh = 3,6 MJ)',''],
    ['Chute de tension, monophasé','ΔU = 2 . ρ . L . I / S',[],'≤ 3 % en éclairage, ≤ 5 % pour les autres usages',''],
    ['Chute de tension, triphasé','ΔU = √(3) . ρ . L . I / S',[],'mêmes limites',''],
    ['Alternatif','f = 1 / T',['ω = 2 . π . f','U_eff = U_max / √(2)'],'50 Hz : T = 20 ms, ω = 314 rad/s',''],
    ['Réactances','X_L = ω . L',['X_C = 1 / (ω . C)','Z = √(R^2 + X^2)'],'Ω',''],
    ['Puissances, monophasé','P = U . I . cos φ',['Q = U . I . sin φ','S = U . I'],'W — var — VA',''],
    ['Puissances, triphasé','P = √(3) . U . I . cos φ',['Q = √(3) . U . I . sin φ','S = √(3) . U . I'],'U : tension entre phases',''],
    ['Triangle des puissances','S^2 = P^2 + Q^2',['cos φ = P / S'],'',''],
    ['Compensation','Q_c = P . (tan φ_1 − tan φ_2)',[],'var (kvar si P en kW)',''],
    ['Triphasé','U = √(3) . V',[],'400 = 1,732 × 230',''],
    ['Rendement','η = P_u / P_a',[],'',''],
    ['Courant d’emploi, triphasé','I = P / (√(3) . U . cos φ . η)',['I = P / (U . cos φ . η) (monophasé)'],'P : puissance utile',''],
    ['Moteur','n_s = 60 . f / p',['g = (n_s − n) / n_s','C = 9550 . P / n'],'p : paires de pôles — P en kW — C en N.m',''],
    ['Transformateur','U_2 / U_1 = N_2 / N_1',['S ≈ U_1 . I_1 ≈ U_2 . I_2'],'m = U₂ ÷ U₁',''],
    ['Défaut à la terre','I_d = U_0 / Z_s',['R_a . IΔn ≤ 50 V (TT)'],'',''],
    ['Signal 4-20 mA','I = 4 + 16 . mesure / étendue',['mesure = (I − 4) / 16 . étendue'],'I en mA',''],
    ['Pression, force','F = p . S',['1 bar = 10 N/cm² = 1 daN/cm² = 10^5 Pa','F (daN) = p (bar) . S (cm²)'],'1 daN = 10 N ≈ 1 kg (poids)',''],
    ['Batterie','autonomie ≈ capacité / courant',['E = U . capacité'],'h — Wh',''],
    ['Perçage','n = 1000 . V_c / (π . d)',[],'n : tr/min — Vc : m/min — d : mm',''],
  ],
  valeurs:[['Valeurs à retenir',['Grandeur','Valeur'],[
    ['Réseau belge','230 V / 400 V – 50 Hz'],['Tension limite de sécurité (milieu sec)','50 V AC'],
    ['Différentiel, protection des personnes','30 mA'],['Différentiel général domestique','300 mA'],['Résistance de terre (habitation)','≤ 30 Ω'],
    ['Isolement minimal (230/400 V, essai 500 V DC)','0,5 MΩ (RGIE) — une valeur saine est bien plus élevée'],
    ['Vitesses de synchronisme à 50 Hz','3 000 – 1 500 – 1 000 – 750 tr/min (2 – 4 – 6 – 8 pôles)'],
    ['Conversions','1 HP ≈ 0,746 kW · 1 bar ≈ 14,5 psi · °F = 1,8 × °C + 32']]]],
};
