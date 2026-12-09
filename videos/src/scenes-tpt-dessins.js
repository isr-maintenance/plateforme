/* Traitement de problème technique 5e-6e — dessins propres (préfixe p6_) */
FIT.p6_graf=560;
SCL.p6_graf=(p,A)=>{
  const wire='#c9ced8',X=300,S=70;
  const ln=(g,d,c,w)=>el('path',{d,fill:'none',stroke:c||wire,'stroke-width':w||4,'stroke-linejoin':'round'},g);
  const step=(g,y,n,init)=>{box(g,X-S/2,y,S,S,C.panel,C.ink,4);if(init)box(g,X-S/2+7,y+7,S-14,S-14,'none',C.ink,2);T(g,X,y+S/2+12,n,34,C.ink,{a:'middle',w:800});};
  const tr=(g,y,txt)=>{el('line',{x1:X-26,y1:y,x2:X+26,y2:y,stroke:C.ink,'stroke-width':6},g);T(g,X+42,y+9,txt,24,C.muted,{w:600});};
  const act=(g,y,txt)=>{ln(g,`M${X+S/2} ${y+S/2} H${X+70}`);box(g,X+70,y+10,250,50,C.panel,C.line,6);T(g,X+195,y+43,txt,24,C.ink,{a:'middle',w:700});};
  let g=grp(A(0,0));p.appendChild(g);
  ln(g,`M${X} 190 V250 M${X} 320 V380 M${X} 450 V520 H170 V100 H${X} V120`);
  el('path',{d:`M${X-8} 108 L${X} 120 L${X+8} 108`,fill:'none',stroke:wire,'stroke-width':4},g);
  step(g,120,'0',true);step(g,250,'1');step(g,380,'2');
  tr(g,220,'départ cycle');tr(g,350,'capteur 1S2');tr(g,485,'capteur 1S1');
  act(g,250,'sortir le vérin · Y1');act(g,380,'rentrer le vérin · Y2');
  // segment 0 : légende
  const a0=A(0,0.6)*(1-A(1,0));g=grp(a0);p.appendChild(g);
  const leg=(g,y,h,txt,col)=>{box(g,720,y,500,96,C.panel,col,16);T(g,750,y+42,h,30,col,{w:800});T(g,750,y+78,txt,24,C.ink,{w:600});};
  leg(g,140,'Étape','une situation stable',C.ink);leg(g,260,'Action','ce que l’étape commande',C.blue);leg(g,380,'Transition','franchie si la réceptivité est vraie',C.amber);
  // segment 1 : étape active
  const a1=A(1,0);g=grp(a1,0);p.appendChild(g);
  box(g,X-S/2,380,S,S,C.green,C.green,4);T(g,X,380+S/2+12,'2',34,'#0b2415',{a:'middle',w:800});
  el('circle',{cx:X,cy:380+S/2,r:56,fill:'none',stroke:C.green,'stroke-width':4,opacity:0.7},g);
  g=grp(a1*(1-A(2,0)));p.appendChild(g);
  box(g,720,200,500,190,C.panel,C.green,20);T(g,970,275,'Étape active : 2',42,C.green,{a:'middle',w:800});T(g,970,335,'lue sur l’IHM ou la console',26,C.ink,{a:'middle',w:600});
  // segment 2 : les deux chaînes
  const a2=A(2,0);g=grp(a2,0);p.appendChild(g);
  box(g,X+66,384,258,62,'none',C.red,8);el('line',{x1:X-34,y1:485,x2:X+34,y2:485,stroke:C.amber,'stroke-width':10},g);
  g=grp(A(2,0.4));p.appendChild(g);
  box(g,720,130,500,170,'#3a1512',C.red,18);T(g,745,178,'Action non réalisée',32,C.red,{w:800});T(g,745,222,'chaîne de sortie :',26,C.ink,{w:600});T(g,745,262,'sortie API, relais, bobine, distributeur',22,C.muted,{w:600});
  g=grp(A(2,2.2));p.appendChild(g);
  box(g,720,330,500,170,C.amberSoft,C.amber,18);T(g,745,378,'Réceptivité jamais vraie',32,C.amber,{w:800});T(g,745,422,'chaîne d’entrée :',26,C.ink,{w:600});T(g,745,462,'capteur, câble, entrée API',22,C.muted,{w:600});
};
FIT.p6_echelle=560;
SCL.p6_echelle=(p,A)=>{
  const x=mA=>180+46*mA,Y=340;
  let g=grp(A(0,0));p.appendChild(g);
  el('line',{x1:x(0),y1:Y,x2:x(20)+30,y2:Y,stroke:C.ink,'stroke-width':4},g);
  [0,4,8,12,16,20].forEach(m=>{el('line',{x1:x(m),y1:Y-10,x2:x(m),y2:Y+10,stroke:C.ink,'stroke-width':3},g);T(g,x(m),Y+48,String(m),28,C.ink,{a:'middle',w:700});});
  T(g,x(20)+50,Y+48,'mA',26,C.muted,{w:700});
  g=grp(A(0,0.5));p.appendChild(g);
  box(g,x(4),Y-90,x(20)-x(4),60,C.blueSoft,C.blue,30);
  T(g,(x(4)+x(20))/2,Y-50,'le courant suit la mesure',30,C.blue,{a:'middle',w:800});
  g=grp(A(0,1.4));p.appendChild(g);
  T(g,x(4),Y-130,'4 mA',34,C.green,{a:'middle',w:800});T(g,x(4),Y-170,'début d’échelle',24,C.muted,{a:'middle',w:600});
  T(g,x(20),Y-130,'20 mA',34,C.amber,{a:'middle',w:800});T(g,x(20),Y-170,'fin d’échelle',24,C.muted,{a:'middle',w:600});
  const a1=A(1,0);g=grp(a1,0);p.appendChild(g);
  box(g,x(0)-20,Y-30,x(4)-x(0)+20,60,'#3a1512','none',14);
  el('circle',{cx:x(0),cy:Y,r:18,fill:C.red},g);
  g=grp(A(1,0.5));p.appendChild(g);
  box(g,140,430,1000,110,'#3a1512',C.red,22);
  T(g,640,478,'0 mA : fil coupé ou capteur non alimenté',34,C.red,{a:'middle',w:800});
  T(g,640,518,'le zéro de la mesure, c’est 4 mA : le « zéro vivant »',24,C.ink,{a:'middle',w:600});
};
