/* =========================================================
   CAPSULES « PASSERELLE VERS LA 5e » — 4e EQEM + EQMM
   Quatre capsules ajoutées à des chapitres existants, pour préparer le Traitement de problème technique de 5e
   (électriciens et mécaniciens). Contenu repris du cours de mécanique, théorie 5e (chapitres 2.1 à 2.4),
   au niveau des prérequis de 4e.
   Électricité 4e, chapitre 2.9 : i9 · Mécanique 4e, chapitres 11, 12 et 20 : M11d, M12c, M20k.
   Chargé après les chapitres concernés (chap29.js, meca4-4.js, meca4-5.js) et avant core.js.
   ========================================================= */
(function(){
const box = (root, id) => root.querySelector('#'+id);
/* ajoute une capsule à un chapitre déjà déclaré, avec ses questions et son point de synthèse */
function passerelle(num, cap, Qs, prereq){
  const ch = CHAPTERS[num]; if(!ch) return;
  cap.chap = num; ch.caps.push(cap); Object.assign(Q, Qs);
  if(ch.Q) Object.assign(ch.Q, Qs);
  if(prereq && Array.isArray(ch.prereq)) ch.prereq.push({t:prereq, cap:cap.id});
}
const pGoal = t => `<p class="small muted" style="margin:0 0 10px"><b>Passerelle vers la 5e —</b> <i>${t}</i></p>`;

/* ---------- Électricité 4e, 2.9 : du moteur à la machine ---------- */
const vI6 = () => vx('i9cpl', {P:[1.5,2.2,4,5.5,7.5], n:[1450,2900,960], i:[10,20,25]});
passerelle('2.9', {id:'i9', sec:'Passerelle 5e', t:'Du moteur à la machine : couple et réducteur', quiz:['i9q1','i9q2'], ex:{keys:['i9cpl','i9cons'], lbl:'Couple et réducteur'},
  body:()=>`${pGoal('Je lis sur la plaque ce que le moteur donne à la machine, et ce que le réducteur en fait.')}
    <p>La plaque donne la <b>puissance mécanique</b> sur l’arbre et la <b>vitesse</b>. Le mécanicien en déduit le <b>couple</b> : c’est lui que doivent tenir la clavette, l’accouplement et les vis du châssis.</p>
    ${formula('C = 9 550 × P ÷ n','C en N·m · P en kW · n en tr/min')}
    <p>Derrière un réducteur de rapport i, la vitesse est divisée par i et le couple multiplié par i, au rendement η près : <b>C sortie = C × i × η</b>. La puissance, elle, se conserve aux pertes près.</p>
    ${terrain('Remplacer un moteur « à puissance égale » n’est pas neutre : un 7,5 kW à 1 450 tr/min donne deux fois le couple d’un 7,5 kW à 2 900 tr/min. La clavette et l’accouplement voient deux fois plus d’effort.')}
    ${(v=>exbox('i9w',`Moteur ${fr(v.P,1)} kW à ${v.n} tr/min, réducteur i = ${v.i}, rendement 0,95`,''))(vI6())}
    ${exbox('i9c','À travers un réducteur, que devient chaque grandeur ?','')}`,
  mount:root=>{ const v=vI6(), C=9550*v.P/v.n;
    mountDrillW(box(root,'i9w'),'i9cpl',{rows:[{q:'Couple du moteur',unit:'N·m',ans:C},{q:'Vitesse de sortie',unit:'tr/min',ans:v.n/v.i},{q:'Couple de sortie',unit:'N·m',ans:C*v.i*0.95}],ok:'Juste : c’est le couple de sortie que la clavette doit tenir, pas celui du moteur.'});
    mountSortW(box(root,'i9c'),'i9cons',{cats:[['div','Divisé par i'],['mul','Multiplié par i (au rendement près)'],['cons','Conservé (aux pertes près)']],items:[['La vitesse de rotation','div'],['Le couple','mul'],['La puissance','cons']],ok:'Juste.'});
  }},
  { i9q1:{q:'Deux moteurs de 4 kW, l’un à 2 900 tr/min, l’autre à 1 450 tr/min. Lequel donne le plus de couple ?',o:['Celui à 2 900 tr/min','Celui à 1 450 tr/min : deux fois plus','Les deux autant'],g:1,e:'C = 9 550 × P ÷ n : à puissance égale, moins de vitesse, plus de couple.',r:'i9'},
    i9q2:{q:'Le rendement d’un réducteur agit sur…',o:['la vitesse de sortie','le couple et la puissance de sortie','rien'],g:1,e:'La vitesse est divisée exactement par le rapport ; les pertes diminuent le couple et la puissance.',r:'i9'} },
  null);   // pas de point de synthèse : en 2.9, la liste prépare le TP É10

/* ---------- Mécanique 4e, chapitre 11 : l'arbre sur deux paliers ---------- */
const vM11 = () => vx('M11dx', {L:[800,1000,1200], a:[200,250,300], F:[1200,1800,2400]});
passerelle('10.11', {id:'M11d', sec:'Passerelle 5e', t:'L’arbre sur deux paliers : quel palier souffre le plus ?', quiz:['M11dq1'], ex:{keys:['M11dx'], lbl:'Réactions des paliers'},
  body:()=>`${pGoal('J’applique la méthode des moments à un arbre de machine pour trouver la charge de chaque palier.')}
    <p>Un arbre qui porte une poulie ou une roue dentée est une <b>poutre sur deux appuis</b> : les deux paliers. La méthode des moments du chapitre donne la charge de chaque palier.</p>
    ${formula('Moments en A : R_B × L = F × a · puis R_A = F − R_B','a : distance de la charge au palier A · L : entraxe des paliers')}
    ${terrain('Le palier le plus chargé est toujours le plus <b>proche</b> de la charge. C’est lui qui lâchera le premier : c’est là qu’il faut le meilleur roulement — ou rapprocher la poulie du milieu.')}
    ${(v=>exbox('M11dw',`Paliers A et B distants de ${v.L} mm, poulie qui tire ${v.F} N à ${v.a} mm du palier A`,'Réponds en N.'))(vM11())}`,
  mount:root=>{ const v=vM11(), RB=v.F*v.a/v.L;
    mountDrillW(box(root,'M11dw'),'M11dx',{rows:[{q:'Réaction du palier B',unit:'N',ans:RB,hint:'R_B × L = F × a.'},{q:'Réaction du palier A',unit:'N',ans:v.F-RB,hint:'R_A = F − R_B.'}],ok:'Juste : le palier A, plus proche de la poulie, porte la plus grande part.'});
  }},
  { M11dq1:{q:'La poulie est à 200 mm du palier A et à 800 mm du palier B. Quel palier est le plus chargé ?',o:['A','B','Les deux autant'],g:0,e:'Le palier le plus proche de la charge est le plus chargé — contre-intuitif, mais c’est la loi des moments.',r:'M11d'} },
  'Trouver la charge de chaque palier d’un arbre (passerelle 5e)');

/* ---------- Mécanique 4e, chapitre 12 : la clé dynamométrique ---------- */
const vM12 = () => vx('M12cx', {L:[300,320,400], F:[150,200,250], a:[[45,0.707],[60,0.866],[30,0.5]], lb:[30,45,60]});
passerelle('10.12', {id:'M12c', sec:'Passerelle 5e', t:'La clé dynamométrique et le serrage', quiz:['M12cq1','M12cq2'], ex:{keys:['M12cx','M12cs'], lbl:'Serrer juste'},
  body:()=>`${pGoal('Je serre au bon couple : je tire perpendiculairement, je lis une notice en lb·ft, et je sais ce que coûte un mauvais serrage.')}
    <p>Serrer une vis, ce n’est pas « bloquer » : c’est <b>tendre la vis</b> pour qu’elle plaque les pièces comme un ressort. Le couple prescrit sert à obtenir cette tension.</p>
    <p>Si on tire la clé <b>en biais</b>, seule la partie de la force perpendiculaire au manche travaille : à 60°, on ne garde que 0,866 × F ; à 45°, 0,707 × F ; à 30°, la moitié. La clé déclenche quand même : le serrage est faux sans que personne ne le voie.</p>
    ${formula('Notice américaine : 1 lb·ft = 1,356 N·m','une prescription de 80 N·m se règle sur 59 lb·ft, et inversement')}
    ${terrain('Trois réflexes : serrer en croix et en deux ou trois passes sur une bride · noter la valeur dans le rapport · ramener la clé au minimum de sa plage après usage.')}
    ${(v=>exbox('M12cw',`Clé de ${v.L} mm, force de ${v.F} N · notice : ${v.lb} lb·ft`,`Puis la même force tirée à ${v.a[0]}° du manche (facteur ${fr(v.a[1],3)}).`))(vM12())}
    ${exbox('M12cb','Trop peu serré ou trop serré ?','')}`,
  mount:root=>{ const v=vM12(), M=v.F*v.L/1000;
    mountDrillW(box(root,'M12cw'),'M12cx',{rows:[{q:'Moment, tiré perpendiculairement',unit:'N·m',ans:M,hint:'d en mètres.'},{q:`Moment réel, tiré à ${v.a[0]}°`,unit:'N·m',ans:M*v.a[1]},{q:`Réglage de la clé pour ${v.lb} lb·ft`,unit:'N·m',ans:v.lb*1.356}],ok:'Juste : on tire perpendiculairement, au bout du manche, sans à-coup.'});
    mountSortW(box(root,'M12cb'),'M12cs',{cats:[['sous','Sous-serrage'],['sur','Sur-serrage']],items:[['La vis se desserre toute seule','sous'],['Le filet s’arrache au démontage','sur'],['La rondelle tourne, oxyde rouge au plan de joint','sous'],['La vis est plus longue qu’à l’origine','sur']],ok:'Juste : une vis sur-serrée ne se réutilise jamais.'});
  }},
  { M12cq1:{q:'On ajoute un tube de rallonge sur une clé dynamométrique. Le serrage obtenu…',o:['reste juste','est faux : le bras de levier a changé','est plus précis'],g:1,e:'On n’ajoute jamais de rallonge sur une clé dynamométrique : on prend une clé plus longue.',r:'M12c'},
    M12cq2:{q:'Une vis graissée serrée au couple prévu « à sec » est…',o:['moins tendue','beaucoup plus tendue : elle peut dépasser sa limite','tendue pareil'],g:1,e:'Le couple sert surtout à vaincre le frottement : moins de frottement, plus de tension pour le même couple.',r:'M12c'} },
  'Serrer au couple prescrit et éviter sous- et sur-serrage (passerelle 5e)');

/* ---------- Mécanique 4e, chapitre 20 : précision, incertitude, tolérance ---------- */
const vM20 = () => vx('M20kx', {D:[25,40,50,62], ei:[-0.03,-0.05,-0.2,-0.5]});
passerelle('10.20', {id:'M20k', sec:'Passerelle 5e', t:'Précision, incertitude et tolérance', quiz:['M20kq1'], ex:{keys:['M20kw','M20kx'], lbl:'Trois mots et la règle du dixième'},
  body:()=>`${pGoal('Je ne confonds plus précision, incertitude et tolérance, et je choisis l’instrument par la règle du dixième.')}
    ${tbl(['Mot','Se rapporte à…','Exemple'],[['Précision','l’instrument','pied à coulisse au 1/50 : 0,02 mm'],['Incertitude','la mesure','± 0,03 mm parce que la pièce est chaude'],['Tolérance','la pièce (le plan)','⌀ 40 −0,00/−0,05 : la pièce doit tenir dans 0,05 mm']])}
    ${formula('L’instrument doit être dix fois plus fin que la tolérance','IT = 0,5 mm → pied à coulisse · IT = 0,05 mm → micromètre')}
    ${terrain('« Au 0,05 mm » sur une fiche de travail ne veut pas dire « mesurer avec un instrument au 0,05 » : la cote doit tenir dans une bande de 0,05 mm, donc il faut mesurer au micromètre.')}
    ${exbox('M20kb','Précision, incertitude ou tolérance ?','')}
    ${(v=>exbox('M20kd',`Plan : ⌀ ${v.D} +0,00 / ${fr(v.ei,2)}`,'Réponds en mm.'))(vM20())}`,
  mount:root=>{ const v=vM20();
    mountSortW(box(root,'M20kb'),'M20kw',{cats:[['p','Précision'],['i','Incertitude'],['t','Tolérance']],items:[['Le comparateur est au 1/100','p'],['L’arbre doit faire 25 h6','t'],['J’ai mesuré la pièce encore chaude','i'],['Le micromètre lit le centième','p']],ok:'Juste.'});
    mountDrillW(box(root,'M20kd'),'M20kx',{rows:[{q:'Cote mini',unit:'mm',ans:v.D+v.ei,tol:0,abs:0.0005},{q:'Intervalle de tolérance IT',unit:'mm',ans:-v.ei,tol:0,abs:0.0005},{q:'Résolution nécessaire (IT ÷ 10)',unit:'mm',ans:-v.ei/10,tol:0,abs:0.0003}],ok:`Juste : ${-v.ei>=0.2?'le pied à coulisse au 1/50 suffit.':'il faut le micromètre.'}`});
  }},
  { M20kq1:{q:'Le plan demande une tolérance de 0,05 mm. Tu contrôles avec…',o:['le pied à coulisse au 1/50','le micromètre','le réglet'],g:1,e:'Règle du dixième : 0,05 ÷ 10 = 0,005 mm. Le micromètre lit 0,01 mm : c’est le minimum acceptable.',r:'M20k'} },
  'Distinguer précision, incertitude et tolérance (passerelle 5e)');
})();
