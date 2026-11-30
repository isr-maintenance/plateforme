/* Électricité 4e — scènes génériques pilotées par des spécifications (e4-specs.js) + quelques dessins propres */
const fitS=(t,w,s)=>Math.min(s,w/(Math.max(1,String(t).length)*0.54));
const gstep=(s,i)=>(s.g&&s.g[i])||0;
const gpos=(s,i)=>{let n=0;for(let k=0;k<i;k++)if(gstep(s,k)===gstep(s,i))n++;return n;};
const RE={
 intro:(p,A,ph,s)=>introS(p,A,s.title,s.sub,s.chips.map(t=>[t,String(t).length*15+56]),null),
 recap:(p,A,ph,s)=>recapS(p,A,s.cards,s.btn),
 banner:(p,A,ph,s)=>{const L=s.lines,tot=L.reduce((a,l)=>a+(l[1]||40)*1.55,0);let y=Math.max(190,360-tot/2)+20;
   if(s.box){box(p,100,y-70,1080,tot+70,s.fill||C.panel,s.box,28);} L.forEach(([t,sz,col],i)=>{const g=grp(A(gstep(s,i),0.3+gpos(s,i)*(s.dt||1.3)));p.appendChild(g);const z=fitS(t,1000,sz||40);T(g,640,y+z*0.4,t,z,col||C.ink,{a:'middle',w:800});y+=(sz||40)*1.55;});},
 cards:(p,A,ph,s)=>{let y0=135;if(s.title){const g=grp(A(0,0));p.appendChild(g);T(g,640,175,s.title,38,C.ink,{a:'middle',w:800});y0=215;}
   const n=s.items.length,cols=s.cols||(n<=3?n:(n==4?2:3)),rows=Math.ceil(n/cols),gap=24,H=565-y0,cw=(1160-(cols-1)*gap)/cols,ch=Math.min(s.ch||230,(H-(rows-1)*gap)/rows),top=y0+(H-(rows*ch+(rows-1)*gap))*0.4;
   s.items.forEach(([h,sub,col],i)=>{const g=grp(A(gstep(s,i),0.4+gpos(s,i)*(s.dt||1.6)));p.appendChild(g);const x=60+(i%cols)*(cw+gap),y=top+Math.floor(i/cols)*(ch+gap);col=col||C.blue;
     box(g,x,y,cw,ch,C.panel,col,20);const hs=fitS(h,cw-30,36),lines=sub?String(sub).split('|'):[],th=hs+lines.length*36;let ty=y+(ch-th)/2+hs*0.85;
     T(g,x+cw/2,ty,h,hs,col,{a:'middle',w:800});lines.forEach((l,j)=>T(g,x+cw/2,ty+hs*0.25+36*(j+1),l,fitS(l,cw-30,26),C.ink,{a:'middle',w:600}));});},
 steps:(p,A,ph,s)=>{const n=s.items.length,top=s.title?215:140,rh=Math.min(80,(560-top)/n-8);
   if(s.title){const g=grp(A(0,0));p.appendChild(g);T(g,640,175,s.title,38,C.ink,{a:'middle',w:800});}
   s.items.forEach((t,i)=>{const g=grp(A(gstep(s,i),0.4+gpos(s,i)*(s.dt||1.5)));p.appendChild(g);const y=top+i*(rh+8),col=(s.cols&&s.cols[i])||C.line;box(g,100,y,1080,rh,C.panel,col,14);el('circle',{cx:152,cy:y+rh/2,r:22,fill:C.amber},g);T(g,152,y+rh/2+9,String(i+1),26,'#0b0b0b',{a:'middle',w:800});T(g,205,y+rh/2+10,t,fitS(t,950,30),C.ink,{w:700});});},
 table:(p,A,ph,s)=>{const tw=s.w||s.head.map(()=>1),tot=tw.reduce((a,b)=>a+b,0),X=[];let x=60;tw.forEach(w=>{const ww=1160*w/tot;X.push([x,ww]);x+=ww;});
   const top=s.title?215:140,nr=s.rows.length,rh=Math.min(s.rh||86,(565-top-50)/nr);
   if(s.title){const g=grp(A(0,0));p.appendChild(g);T(g,640,175,s.title,38,C.ink,{a:'middle',w:800});}
   let g=grp(A(0,0));p.appendChild(g);s.head.forEach((h,j)=>{box(g,X[j][0],top,X[j][1],50,C.blueSoft,C.line,0);T(g,X[j][0]+X[j][1]/2,top+34,h,fitS(h,X[j][1]-16,26),C.blue,{a:'middle',w:700});});
   s.rows.forEach((r,i)=>{const gg=grp(A(gstep(s,i),0.5+gpos(s,i)*(s.dt||1.5)));p.appendChild(gg);const y=top+50+i*rh;r.forEach((c,j)=>{box(gg,X[j][0],y,X[j][1],rh,C.panel,C.line,0);const L=String(c).split('|'),fs=Math.min(j==0?30:26,Math.max(18,(rh-8)/L.length/1.25));L.forEach((l,k)=>T(gg,X[j][0]+X[j][1]/2,y+rh/2+fs*0.35-(L.length-1)*fs*0.62+k*fs*1.25,l,fitS(l,X[j][1]-16,fs),j==0?(s.c0||C.amber):C.ink,{a:'middle',w:j==0?800:600}));});});},
 pair:(p,A,ph,s)=>{[s.l,s.r].forEach(([h,L,col],i)=>{const g=grp(A(gstep(s,i),0.4));p.appendChild(g);const x=60+i*600;box(g,x,150,560,400,C.panel,col,22);T(g,x+280,222,h,fitS(h,520,42),col,{a:'middle',w:800});L.forEach((l,j)=>T(g,x+280,300+j*(L.length>4?56:66),l,fitS(l,520,28),C.ink,{a:'middle',w:600}));});},
 seq:(p,A,ph,s)=>{const n=s.items.length,gap=56,w=(1160-(n-1)*gap)/n;s.items.forEach(([c,sub,col],i)=>{const g=grp(A(gstep(s,i),0.4+gpos(s,i)*(s.dt||1.5)));p.appendChild(g);const x=60+i*(w+gap);col=col||C.blue;box(g,x,230,w,250,C.panel,col,20);T(g,x+w/2,320,c,fitS(c,w-20,50),col,{a:'middle',w:800});
     String(sub).split('|').forEach((l,k)=>T(g,x+w/2,380+k*34,l,fitS(l,w-20,24),C.ink,{a:'middle',w:600}));if(i<n-1)arrow(g,x+w+6,355,x+w+gap-6,355,C.muted,4);});
   if(s.foot){const g=grp(A(gstep(s,n-1),0.4+n*(s.dt||1.5)));p.appendChild(g);T(g,640,550,s.foot,32,C.green,{a:'middle',w:800});}},
 ranges:(p,A,ph,s)=>{const mx=s.max,X0=300,W=800;let g=grp(A(0,0));p.appendChild(g);for(let v=0;v<=mx;v+=s.tick){const x=X0+W*v/mx;el('line',{x1:x,y1:170,x2:x,y2:170+s.items.length*110,stroke:C.line,'stroke-width':2},g);T(g,x,150,String(v),22,C.muted,{a:'middle',w:600});}T(g,X0+W+30,150,s.unit,24,C.muted,{w:700});
   s.items.forEach(([lab,a,b,sub,col],i)=>{const gg=grp(A(gstep(s,i),0.4+gpos(s,i)*(s.dt||1.5)));p.appendChild(gg);const y=190+i*110;T(gg,260,y+46,lab,50,col,{a:'end',w:800});box(gg,X0+W*a/mx,y+10,W*(b-a)/mx,52,col,'none',26);T(gg,X0+W*(b+0.4)/mx,y+48,a+' à '+b,28,C.ink,{w:800});T(gg,X0,y+96,sub,24,C.muted,{w:600});});},
 bars:(p,A,ph,s)=>{const mx=s.max,X0=360,W=760;s.items.forEach(([lab,v,col,txt],i)=>{const g=grp(A(gstep(s,i),0.4+gpos(s,i)*(s.dt||1.8)));p.appendChild(g);const y=190+i*130;T(g,330,y+52,lab,32,C.ink,{a:'end',w:700});box(g,X0,y+10,Math.max(30,W*v/mx),64,col,'none',32);T(g,X0+Math.max(30,W*v/mx)+20,y+55,txt,34,col,{w:800});});}
};
function defE(name,s){FIT[name]=s.fit||(s.k=='intro'||s.k=='recap'?600:570);SCL[name]=(p,A,ph)=>RE[s.k](p,A,ph,s);}
/* ---- dessins propres ---- */
FIT.z4_relais=560;
SCL.z4_relais=(p,A)=>{
  const a1=A(1,0);let g=grp(1);p.appendChild(g);
  box(g,120,330,240,170,C.panel,C.amber,16);for(let i=0;i<6;i++)el('path',{d:`M${150+i*32} 470 q 12 -50 24 0`,fill:'none',stroke:C.copper,'stroke-width':5},g);el('rect',{x:225,y:310,width:30,height:20,fill:'#9aa3b2'},g);
  T(g,240,540,'bobine A1–A2',26,C.amber,{a:'middle',w:700});
  box(g,740,180,200,36,'#10243a',C.line,6);box(g,740,430,200,36,'#10243a',C.line,6);T(g,1000,205,'NF',30,C.green,{w:800});T(g,1000,457,'NO',30,C.red,{w:800});
  el('circle',{cx:360,cy:260,r:10,fill:C.ink},g);T(g,330,235,'pivot / commun',22,C.muted,{a:'middle',w:600});
  const R=grp(A(0,0)*(1-a1));p.appendChild(R);const rx=740,ry=198;el('line',{x1:360,y1:260,x2:rx,y2:ry,stroke:C.ink,'stroke-width':9,'stroke-linecap':'round'},R);el('circle',{cx:rx,cy:ry,r:11,fill:C.green},R);T(R,540,150,'au repos : NF fermé, NO ouvert',32,C.green,{a:'middle',w:800});
  const W=grp(a1);p.appendChild(W);const wx=740,wy=448;el('line',{x1:360,y1:260,x2:wx,y2:wy,stroke:C.amber,'stroke-width':9,'stroke-linecap':'round'},W);el('circle',{cx:wx,cy:wy,r:11,fill:C.red},W);T(W,540,150,'bobine alimentée : NO fermé, NF ouvert',32,C.amber,{a:'middle',w:800});
  el('circle',{cx:240,cy:300,r:34,fill:C.amber,opacity:0.25*a1},W);
};
FIT.z4_plaque=560;
SCL.z4_plaque=(p,A)=>{
  const term=(g,x,y,t)=>{box(g,x,y,70,60,C.panel,C.ink,8);T(g,x+35,y+40,t,26,C.ink,{a:'middle',w:800});};
  const top=['W2','U2','V2'],bot=['U1','V1','W1'];
  const panel=(g,x0,title,col)=>{box(g,x0,150,540,400,C.panel,col,22);T(g,x0+270,205,title,40,col,{a:'middle',w:800});top.forEach((t,i)=>term(g,x0+60+i*150,260,t));bot.forEach((t,i)=>term(g,x0+60+i*150,380,t));return;};
  let g=grp(A(0,0));p.appendChild(g);panel(g,60,'Étoile (Y)',C.blue);
  el('line',{x1:95,y1:250,x2:455,y2:250,stroke:C.amber,'stroke-width':9,'stroke-linecap':'round'},g);T(g,330,490,'une barrette en haut',28,C.ink,{a:'middle',w:700});T(g,330,528,'230 V par enroulement',28,C.blue,{a:'middle',w:800});
  g=grp(A(1,0));p.appendChild(g);panel(g,680,'Triangle (Δ)',C.green);
  [0,1,2].forEach(i=>el('line',{x1:735+i*150,y1:322,x2:735+i*150,y2:378,stroke:C.amber,'stroke-width':9,'stroke-linecap':'round'},g));
  T(g,950,490,'trois barrettes verticales',28,C.ink,{a:'middle',w:700});T(g,950,528,'400 V par enroulement',28,C.green,{a:'middle',w:800});
};
FIT.z4_maintien=560;
SCL.z4_maintien=(p,A)=>{
  const a1=A(1,0),a2=A(2,0);let g=grp(A(0,0));p.appendChild(g);
  const wire='#c9ced8';const L=(g,d,c,w)=>el('path',{d,fill:'none',stroke:c||wire,'stroke-width':w||5,'stroke-linejoin':'round'},g);
  L(g,'M80 330 H160 M310 330 H360 M480 330 H540 M540 330 V240 H620 M540 330 V420 H620 M780 240 H850 V330 M780 420 H850 V330 M850 330 H900 M1020 330 H1100');
  let h=grp(a1);p.appendChild(h);L(h,'M80 330 H540 M540 330 V240 H850 V330 H900',C.amber,8);el('circle',{cx:960,cy:330,r:60,fill:C.amber,opacity:0.35},h);T(h,700,160,'on appuie sur marche',34,C.amber,{a:'middle',w:800});
  h=grp(a2);p.appendChild(h);L(h,'M80 330 H540 M540 330 V420 H850 V330 H900',C.green,8);T(h,700,500,'on relâche : KA1 se tient lui-même',34,C.green,{a:'middle',w:800});
  const bx=(g,x,y,w,hh,t,col)=>{box(g,x,y,w,hh,C.panel,col,10);T(g,x+w/2,y+hh/2+9,t,24,col,{a:'middle',w:800});};
  g=grp(A(0,0));p.appendChild(g);
  bx(g,160,300,150,60,'S0 · arrêt urg.',C.red);bx(g,360,300,120,60,'S1 · arrêt',C.red);bx(g,620,210,160,60,'S2 · marche',C.green);bx(g,620,390,160,60,'KA1 · NO',C.amber);
  el('circle',{cx:960,cy:330,r:60,fill:C.panel,stroke:C.amber,'stroke-width':5},g);T(g,960,342,'KA1',34,C.amber,{a:'middle',w:800});
  T(g,80,300,'L1',26,C.muted,{w:700});T(g,1100,300,'N',26,C.muted,{a:'end',w:700});
};
FIT.z4_chaine=560;
SCL.z4_chaine=(p,A)=>{
  const a1=A(1,0);let g=grp(A(0,0));p.appendChild(g);const wire='#c9ced8';
  const bx=(g,x,t,col)=>{box(g,x,300,200,70,C.panel,col,12);T(g,x+100,345,t,fitS(t,180,24),col,{a:'middle',w:800});};
  el('path',{d:'M60 335 H1220',stroke:wire,'stroke-width':5},g);bx(g,90,'arrêt d’urgence',C.red);bx(g,340,'bouton arrêt',C.red);bx(g,590,'carter · thermique',C.red);bx(g,840,'bobine KM1',C.amber);
  T(g,640,200,'tous les arrêts : contacts à ouverture, en série',34,C.ink,{a:'middle',w:800});T(g,640,470,'courant présent : la machine peut marcher',34,C.green,{a:'middle',w:800});
  g=grp(a1);p.appendChild(g);box(g,0,0,0,0,'none','none',0);el('rect',{x:520,y:318,width:60,height:34,fill:C.bg},g);el('path',{d:'M520 335 l12 -18 M548 352 l12 -20',stroke:C.red,'stroke-width':6,'stroke-linecap':'round'},g);
  box(g,100,440,1080,110,'#3a1512',C.red,24);T(g,640,505,'fil cassé : plus de courant, la machine s’arrête',38,C.red,{a:'middle',w:800});
};
