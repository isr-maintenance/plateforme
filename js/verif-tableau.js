/* =========================================================
   VÉRIFICATION DU TABLEAU EN QUATRE COLONNES
   La correction ne regarde plus seulement le résultat final : elle lit aussi
   les Données, l'Inconnue, la Formule et la Solution écrites par l'élève.
   Chaque colonne vaut 1 point (le tableau est noté sur 4) :
     · Données  : chaque valeur de l'énoncé avec son symbole, « = », la valeur et l'unité (I = 3 A) ;
     · Inconnue : le symbole de ce qu'on cherche, « ? » et l'unité attendue (R = ? Ω) ;
     · Formule  : homogène (pas retournée : R = I / U est refusé) et écrite sous la forme qui donne l'inconnue ;
     · Solution : le résultat juste, recopié dans la colonne avec son unité.
   Une unité oubliée coûte une partie des points de la case.
   Options d'un exercice : verif:false (pas de vérification du tableau), formule:false (conversions : la formule n'est pas jugée).
   Les grandeurs d'un cours (symbole → nom, unité, dimension) sont dans GRANDEURS[cours] :
   elles servent aussi aux légendes du formulaire (📐). Un cours sans GRANDEURS garde
   l'ancienne correction (résultat seul). Un exercice peut s'en passer avec verif:false.
   ========================================================= */

/* ---------- 1. Les unités : dimension [V, A, s, m, °C] et facteur vers l'unité SI ---------- */
const VT_V=[1,0,0,0,0], VT_A=[0,1,0,0,0], VT_S=[0,0,1,0,0], VT_M=[0,0,0,1,0], VT_K=[0,0,0,0,1], VT_0=[0,0,0,0,0];
const vtMul=(a,b,k)=>a.map((x,i)=>x+(k==null?1:k)*b[i]);
const vtEq=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-9);
const VT_OHM=vtMul(VT_V,VT_A,-1), VT_W=vtMul(VT_V,VT_A), VT_J=vtMul(VT_W,VT_S), VT_C=vtMul(VT_A,VT_S),
      VT_M2=vtMul(VT_M,VT_M), VT_RHO=vtMul(VT_OHM,VT_M), VT_PK=vtMul(VT_0,VT_K,-1), VT_DENS=vtMul(VT_A,VT_M2,-1), VT_HZ=vtMul(VT_0,VT_S,-1);
const UNITES = {};
[ [VT_V,{V:1,mV:1e-3,kV:1e3,'µV':1e-6,MV:1e6}],
  [VT_A,{A:1,mA:1e-3,kA:1e3,'µA':1e-6}],
  [VT_OHM,{'Ω':1,'kΩ':1e3,'MΩ':1e6,'mΩ':1e-3}],
  [VT_W,{W:1,kW:1e3,MW:1e6,mW:1e-3,Wc:1,kWc:1e3}],
  [VT_J,{J:1,kJ:1e3,MJ:1e6,mWh:3.6,Wh:3600,kWh:3.6e6,MWh:3.6e9}],
  [VT_S,{s:1,ms:1e-3,min:60,h:3600,j:86400}],
  [VT_C,{C:1,Cb:1,Ah:3600,mAh:3.6}],
  [VT_M,{m:1,km:1e3,dm:0.1,cm:0.01,mm:1e-3}],
  [VT_M2,{'m²':1,'dm²':1e-2,'cm²':1e-4,'mm²':1e-6}],
  [VT_RHO,{'Ω·mm²/m':1e-6,'Ωmm²/m':1e-6,'Ω·m':1,'Ωm':1}],
  [VT_K,{'°C':1}],
  [VT_PK,{'/°C':1,'1/°C':1,'°C⁻¹':1}],
  [VT_DENS,{'A/mm²':1e6,'A/m²':1}],
  [VT_HZ,{Hz:1,kHz:1e3}],
  [VT_0,{'%':0.01}],
].forEach(([d,L])=>Object.keys(L).forEach(u=>UNITES[u]={d,f:L[u]}));
const VT_NOMS = {volt:'V',volts:'V','ampère':'A','ampères':'A',ampere:'A',amperes:'A',ohm:'Ω',ohms:'Ω',watt:'W',watts:'W',joule:'J',joules:'J',
  seconde:'s',secondes:'s',jour:'j',jours:'j',sec:'s',minute:'min',minutes:'min',heure:'h',heures:'h','mètre':'m','mètres':'m',metre:'m',metres:'m',coulomb:'C',coulombs:'C'};
/* écriture d'une unité ramenée à la forme de la table : « mm2 » → « mm² », « Ω.mm²/m » → « Ω·mm²/m », « ohms » → « Ω » */
function vtNormU(u){
  let s=String(u||'').trim().replace(/^[([]\s*|\s*[)\]]$/g,'').trim();
  if(VT_NOMS[s.toLowerCase()]) return VT_NOMS[s.toLowerCase()];
  s=s.replace(/Ω/g,'Ω').replace(/μ/g,'µ').replace(/ohms?/gi,'Ω').replace(/\s+/g,'').replace(/[()]/g,'').replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\^-1/g,'⁻¹')
     .replace(/([a-z])2(?![0-9])/g,'$1²').replace(/[.*×⋅]/g,'·').replace(/^°?C·?⁻¹$/,'/°C').replace(/^deg?C$/i,'°C').replace(/^°c$/,'°C');
  return s;
}
const vtUnit = u => { const n=vtNormU(u); return n && UNITES[n] ? Object.assign({u:n}, UNITES[n]) : null; };
const VT_UNIT_RE = Object.keys(UNITES).concat(Object.keys(VT_NOMS)).sort((a,b)=>b.length-a.length).map(u=>u.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|');

/* ---------- 2. Les grandeurs d'un cours ---------- */
const GRANDEURS = {};   // cours → { symbole: {n, u, d:[dimensions]} ou [sens…] }
const vtG = (n, u, ...d) => ({ n, u, d });
GRANDEURS['3em-elec'] = {
  U:vtG('tension','en volts (V)',VT_V), E:vtG('force électromotrice (f.é.m.)','en volts (V)',VT_V), V:vtG('tension','en volts (V)',VT_V),
  I:vtG('intensité du courant','en ampères (A)',VT_A), R:vtG('résistance','en ohms (Ω)',VT_OHM),
  r:[vtG('résistance interne','en ohms (Ω)',VT_OHM), vtG('rayon','en millimètres (mm)',VT_M)],
  P:vtG('puissance','en watts (W)',VT_W), W:vtG('énergie','en joules (J) ou en wattheures (Wh, kWh)',VT_J),
  Q:vtG('quantité d’électricité','en coulombs (Cb) ou en ampères-heures (Ah)',VT_C),
  t:[vtG('temps','en secondes (s) ou en heures (h)',VT_S), vtG('température','en degrés Celsius (°C)',VT_K)],
  'ρ':vtG('résistivité','en Ω·mm²/m',VT_RHO), L:vtG('longueur','en mètres (m)',VT_M), l:vtG('longueur','en mètres (m)',VT_M),
  S:vtG('section','en millimètres carrés (mm²)',VT_M2), d:vtG('diamètre','en millimètres (mm)',VT_M), D:vtG('diamètre','en millimètres (mm)',VT_M),
  'α':vtG('coefficient de température','par degré Celsius (/°C)',VT_PK), 'θ':vtG('température','en degrés Celsius (°C)',VT_K),
  J:vtG('densité de courant','en ampères par millimètre carré (A/mm²)',VT_DENS),
  n:vtG('nombre d’éléments','sans unité',VT_0), 'π':vtG('pi','≈ 3,14, sans unité',VT_0),
  RT:vtG('résistance totale','en ohms (Ω)',VT_OHM), IT:vtG('courant total','en ampères (A)',VT_A), UT:vtG('tension totale','en volts (V)',VT_V),
  'Réqu':vtG('résistance équivalente','en ohms (Ω)',VT_OHM), Req:vtG('résistance équivalente','en ohms (Ω)',VT_OHM), 'Réq':vtG('résistance équivalente','en ohms (Ω)',VT_OHM),
  R0:vtG('résistance à 0 °C','en ohms (Ω)',VT_OHM), Rt:vtG('résistance à la température t','en ohms (Ω)',VT_OHM),
  UL:vtG('chute de tension en ligne','en volts (V)',VT_V), UG:vtG('tension du générateur (à la source)','en volts (V)',VT_V), UR:vtG('tension aux bornes du récepteur','en volts (V)',VT_V),
  RL:vtG('résistance de la ligne (aller-retour)','en ohms (Ω)',VT_OHM), IL:vtG('courant dans la ligne','en ampères (A)',VT_A),
  Vt:vtG('calibre voulu du voltmètre','en volts (V)',VT_V), Vm:vtG('tension du cadre mobile à pleine échelle','en volts (V)',VT_V),
  Im:vtG('courant du cadre mobile à pleine échelle','en ampères (A)',VT_A), Rm:vtG('résistance du cadre mobile','en ohms (Ω)',VT_OHM),
  Ra:vtG('résistance additionnelle','en ohms (Ω)',VT_OHM), Rs:vtG('résistance du shunt','en ohms (Ω)',VT_OHM), Is:vtG('courant dans le shunt','en ampères (A)',VT_A),
};
const VT_SUB = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
const vtSens = e => Array.isArray(e) ? e : [e];
/* un symbole écrit par l'élève (R1, R_1, R₁, Réqu, IT, f.é.m.…) → la grandeur du cours, ou null */
function vtSym(course, raw){
  const G=GRANDEURS[course]; if(!G || raw==null) return null;
  let s=String(raw).trim().replace(/[₀-₉]/g,c=>VT_SUB[c]).replace(/_/g,'');
  if(!s) return null;
  if(/^f\.?é\.?m\.?$/i.test(s) || /^fem$/i.test(s)) s='E';
  if(/^d\.?d\.?p\.?$/i.test(s)) s='U';
  if(G[s]) return { sym:s, sens:vtSens(G[s]), base:s, idx:'' };
  if(/^Δ./.test(s)){ const g=vtSym(course,s.slice(1)); if(g) return Object.assign({},g,{sym:s}); }   // Δt, ΔR : une variation a l’unité de la grandeur
  for(let k=s.length-1;k>=1;k--){ const b=s.slice(0,k), rest=s.slice(k);
    if(G[b] && b!=='π' && /^[0-9A-Za-zÀ-ÿ]+$/.test(rest)) return { sym:s, sens:vtSens(G[b]), base:b, idx:rest }; }
  return null;
}
const vtDims = g => g ? [].concat(...g.sens.map(x=>x.d)) : [];
/* nom des grandeurs qui s'expriment dans une dimension donnée : « une tension (U) » */
function vtQuiL(course, dim){
  const G=GRANDEURS[course]||{}, L=[], ks=Object.keys(G).filter(k=>k.length===1);
  [ks.filter(k=>!Array.isArray(G[k])), ks.filter(k=>Array.isArray(G[k]))].forEach(K=>K.forEach(k=>vtSens(G[k]).forEach(x=>{ if(x.d.some(dd=>vtEq(dd,dim)) && !L.find(l=>l[0]===x.n)) L.push([x.n,k]); })));
  return L;
}
const vtQui = (course, dim) => { const L=vtQuiL(course,dim); return L.length ? `${L[0][0]} (${L[0][1]})` : ''; };
const vtQuiSym = (course, dim) => { const L=vtQuiL(course,dim); return L.length ? L[0][1] : ''; };
const vtNomG = g => g.sens.map(x=>x.n).join(' ou ');

/* ---------- 3. Lire une formule et vérifier qu'elle est homogène ---------- */
const VT_SUP = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'};
function vtTokens(src){
  const T=[], s=String(src); let i=0;
  const isL=c=>/[A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ωµΩ]/.test(c);
  while(i<s.length){
    const c=s[i];
    if(/\s/.test(c)){ i++; continue; }
    const ab=/^(?:[a-zà-ÿ]\.){2,}/.exec(s.slice(i)); if(ab && (i===0 || !isL(s[i-1]))){ T.push({t:'id',v:ab[0]}); i+=ab[0].length; continue; }
    if(/[0-9]/.test(c)){ let j=i; while(j<s.length && (/[0-9]/.test(s[j]) || (s[j]===','&&/[0-9]/.test(s[j+1]||'')))) j++; T.push({t:'num',v:parseFloat(s.slice(i,j).replace(',','.'))}); i=j; continue; }
    if(c in VT_SUP){ let j=i, v=''; while(j<s.length && s[j] in VT_SUP){ v+=VT_SUP[s[j]]; j++; } T.push({t:'op',v:'^'}); T.push({t:'num',v:parseFloat(v)}); i=j; continue; }
    if(c==='π'){ T.push({t:'id',v:'π'}); i++; continue; }
    if(isL(c)){ let j=i+1; while(j<s.length && (isL(s[j])&&s[j]!=='π'&&!/[0-9₀-₉]/.test(s[j-1]) || /[0-9₀-₉_]/.test(s[j]))) j++; T.push({t:'id',v:s.slice(i,j)}); i=j; continue; }
    if(s.startsWith('sqrt',i)){ T.push({t:'op',v:'√'}); i+=4; continue; }
    T.push({t:'op',v:({'×':'*','·':'*','.':'*','⋅':'*','∙':'*','•':'*','✕':'*','−':'-','÷':'/',':':'/'})[c]||c}); i++;
  }
  return T;
}
/* dimension d'une expression, les symboles étant déjà remplacés par leur dimension (A : id → dimension) ; lance 'H' si une somme mélange des dimensions */
function vtDimExpr(T, A){
  let p=0;
  const peek=()=>T[p], isOp=v=>T[p]&&T[p].t==='op'&&T[p].v===v;
  const expr=()=>{ let d=term(); while(isOp('+')||isOp('-')){ p++; const e=term(); if(d===null||e===null){ d=d||e; continue; } if(!vtEq(d,e)) throw 'H'; } return d; };
  const term=()=>{ let d=factor();
    for(;;){
      if(isOp('*')){ p++; d=vtMul(d,factor()); continue; }
      if(isOp('/')){ p++; d=vtMul(d,factor(),-1); continue; }
      const k=peek(); if(k && (k.t==='num'||k.t==='id'||(k.t==='op'&&(k.v==='('||k.v==='√')))){ d=vtMul(d,factor()); continue; }   // produit sans point : 2 π r
      return d; } };
  const factor=()=>{ let d=unary(); if(isOp('^')){ p++; let neg=false; if(isOp('-')){ neg=true; p++; } let e;
      if(isOp('(')){ p++; e=T[p]&&T[p].t==='num'?T[p].v:NaN; if(isOp('-')){ p++; e=-(T[p]&&T[p].v); } p++; if(isOp(')')) p++; }
      else { e=T[p]&&T[p].t==='num'?T[p].v:NaN; p++; }
      if(neg) e=-e; if(!isFinite(e)) throw 'X'; d=d.map(x=>x*e); } return d; };
  const unary=()=>{ if(isOp('-')||isOp('+')){ p++; return unary(); } return prim(); };
  const prim=()=>{ const k=T[p]; if(!k) throw 'X';
    if(k.t==='num'){ p++; return VT_0; }
    if(k.t==='id'){ p++; const d=A[k.v]; if(!d) throw 'X'; return d; }
    if(k.v==='('){ p++; const d=expr(); if(isOp(')')) p++; return d; }
    if(k.v==='√'){ p++; return prim().map(x=>x/2); }
    throw 'X'; };
  const d=expr(); if(p<T.length) throw 'X'; return d;
}
/* une ligne de formule : 'ok', 'H' (pas homogène), 'nb' (des nombres à la place des lettres), 'inc' (symbole inconnu : on ne juge pas) */
function vtFormule(course, line){
  line=String(line).replace(/[\s.·,;:!]+$/,'');   // le point final d’une phrase n’est pas une multiplication
  const parts=String(line).split(/=|≈/).map(x=>x.trim());
  if(parts.length<2 || parts.some(x=>!x || /\?/.test(x))) return { st:'inc' };
  const toks=parts.map(vtTokens), ids=[...new Set([].concat(...toks.map(t=>t.filter(k=>k.t==='id').map(k=>k.v))))];
  if(!ids.length) return { st:'calc' };                         // que des nombres : c'est un calcul
  /* chaque symbole : ses dimensions possibles (R1 → Ω ; t → s ou °C ; « UI » collé → U·I aussi) */
  const opts={};
  for(const id of ids){
    const g=vtSym(course,id); let o=g?vtDims(g):[];
    if(id.length>1 && !/^(?:[a-zà-ÿ]\.){2,}$/i.test(id)){ const ch=[...id]; if(ch.every(c=>vtSym(course,c))){ let acc=[VT_0]; ch.forEach(c=>{ const n=[]; acc.forEach(a=>vtDims(vtSym(course,c)).forEach(dd=>n.push(vtMul(a,dd)))); acc=n.slice(0,16); }); o=o.concat(acc); } }
    if(!o.length) return { st:'inc', id };
    opts[id]=o;
  }
  const lhs=toks[0].length===1&&toks[0][0].t==='id' ? toks[0][0].v
          : toks[0].length===3&&toks[0][0].t==='num'&&toks[0][0].v===1&&toks[0][1].v==='/'&&toks[0][2].t==='id' ? toks[0][2].v : null;   // « I = … » ou « 1 / Réqu = … »
  let n=0, ok=false, lu=false, lhsDims=[];
  const assign=(i,A)=>{
    if(ok || n>512) return;
    if(i===ids.length){ n++; try{ const D=toks.map(t=>vtDimExpr(t,A)); lu=true; if(D.every(d=>vtEq(d,D[0]))){ ok=true; if(lhs) lhsDims=[A[lhs]]; } }catch(e){ if(e==='H') lu=true; } return; }
    for(const d of opts[ids[i]]){ A[ids[i]]=d; assign(i+1,A); if(ok) return; }
  };
  assign(0,{});
  if(ok) return { st:'ok', lhs, lhsDims };
  if(!lu) return { st:'inc' };                                  // écriture que la plateforme ne sait pas lire : on ne juge pas
  const hasNum=toks.some(t=>t.some(k=>k.t==='num'&&![1,2,3,4].includes(k.v)));
  return { st: hasNum?'nb':'H', lhs };
}

/* ---------- 4. Les nombres avec leur unité dans un texte (énoncé, colonne Solution) ---------- */
const VT_NUM = '(?<![A-Za-zÀ-ÿ0-9,_.])(-?(?:\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+|\\d+)(?:,\\d+)?(?:\\s*[·.×x*]\\s*10\\s*(?:\\^\\s*\\(?-?\\d+\\)?|[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?)';
const VT_QTE = new RegExp(VT_NUM+'\\s*('+VT_UNIT_RE+')(?![A-Za-zÀ-ÿ0-9²³])','g');
function vtQuantites(txt){
  const s=String(txt||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\^\s*\(?\s*([23])\s*\)?/g,(m,c)=>c==='2'?'²':'³').replace(/\b(mm|cm|dm|km|m)\s*([23])(?![0-9,])/g,(m,u,c)=>u+(c==='2'?'²':'³')).replace(/([a-zA-Zµ])\s+([²³])/g,'$1$2')   // mm^2 (bouton x²), mm2, mm ² → mm².replace(/Ω\s*[.·×*⋅]?\s*mm\s*[²2]\s*\/\s*m\b/g,'Ω·mm²/m');
  const L=[]; let m; VT_QTE.lastIndex=0;
  while((m=VT_QTE.exec(s))){
    const u=vtUnit(m[2]); const v=parseVal(m[1]); if(!u||!isFinite(v)) continue;
    let si=v*u.f, end=m.index+m[0].length;
    if(u.u==='h'){ const mm=/^\s*(\d{1,2})(?:\s*min)?(?![\d,])/.exec(s.slice(end)); if(mm){ si+= +mm[1]*60; end+=mm[0].length; } }   // « 2 h 30 »
    const q={ v, u:u.u, d:u.d, si, i:m.index, end, txt:m[0] };
    const prev=L[L.length-1];
    if(prev && vtEq(prev.d,q.d) && /^\s*\(\s*$/.test(s.slice(prev.end,q.i))){ (prev.alt=prev.alt||[]).push(q.si); prev.end=end; VT_QTE.lastIndex=end; continue; }   // « 2,5 Ah (2 500 mAh) » : la même valeur
    L.push(q); VT_QTE.lastIndex=end;
  }
  return L;
}
const vtMemeVal = (a, b) => Math.abs(a-b) <= Math.max(Math.abs(b)*0.002, 1e-12);

/* ---------- 5. Lire les cases Données et Inconnue ---------- */
const VT_ID = '(?:(?:[a-zà-ÿ]\\.){2,}|[A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ωµ][A-Za-zÀ-ÖØ-öø-ÿΑ-Ωα-ω0-9₀-₉_]*)';
function vtLignes(txt){
  return String(txt||'').split(/\n|;/).map(l=>l.trim().replace(/^(?:[a-h]|[0-9])\s*[).]\s+/,'')).filter(Boolean)
    .flatMap(l=>l.split(new RegExp('\\s+(?='+VT_ID+'\\s*=)')))
    .map(l=>l.replace(/[,\s]*(?:\bet\b)?[,\s]*$/,'').trim()).filter(Boolean);
}
/* « U = 230 V » → {sym:'U', v:230, unit:{…}} ; « 230 V » → sym:null ; « R = 2,2 . 10^3 Ω » */
function vtDonnee(line){
  const m=new RegExp('^('+VT_ID+')\\s*=\\s*(.+)$').exec(line);
  const sym=m?m[1]:null, rhs=(m?m[2]:line).trim();
  if(m && /^[^0-9]*$/.test(rhs)) return null;                   // « R = ρ . L / S » : pas une donnée chiffrée
  const flat=rhs.replace(/\s+$/,''); let mauvais=null;
  for(let k=flat.length;k>0;k--){
    if(!/[0-9⁰¹²³⁴⁵⁶⁷⁸⁹)]/.test(flat[k-1])) continue;
    const v=parseVal(flat.slice(0,k)); if(!isFinite(v)) continue;
    const reste=flat.slice(k).trim();
    if(!reste) return { sym, v, unit:null, raw:line };
    const u=vtUnit(reste); if(u) return { sym, v, unit:u, raw:line };
    if(!mauvais) mauvais={ sym, v, unit:null, uBad:reste, raw:line };
  }
  return mauvais;
}
/* « R = ? Ω », « R ? (Ω) », « R en Ω », « R = ? » */
function vtInconnue(line){
  const m=new RegExp('^('+VT_ID+')\\s*(.*)$').exec(line.trim()); if(!m) return null;
  const q=/\?/.test(m[2]);
  let rest=m[2].replace(/^=\s*/,'').replace(/\?/g,'').replace(/^\s*=\s*/,'').replace(/^\s*en\s+/i,'').replace(/[()[\]]/g,' ').trim();
  let unit=rest?vtUnit(rest):null;
  if(!unit && rest){ const w=rest.split(/[\s,]+/).filter(Boolean); for(let k=w.length-1;k>=0 && !unit;k--) unit=vtUnit(w[k]); }   // « Q = ? Ah et Cb », « Rt à 85 °C = ? Ω »
  return { sym:m[1], q, unit, uTxt:rest };
}

/* ---------- 6. La vérification complète d'un exercice ----------
   renvoie null si ce cours ou cet exercice n'est pas vérifié ; sinon
   { cols:{d,i,f,s:{sc (0 à 1), msg:[…]}}, total (sur 4) } */
function verifTableau(cfg, d){
  const course=cfg&&cfg.course;
  if(!cfg || cfg.texte || cfg.verif===false || !GRANDEURS[course] || !(cfg.res||[]).length) return null;
  const res=(cfg.res||[]).map((r,i)=>({ r, i, u:vtUnit(r.unit) }));
  const dimsRes=[]; res.forEach(x=>{ if(x.u && !vtEq(x.u.d,VT_0) && !dimsRes.find(dd=>vtEq(dd,x.u.d))) dimsRes.push(x.u.d); });
  const out={};
  const col=(k,sc,msg)=>{ out[k]={ sc:Math.max(0,Math.min(1,sc)), msg:[...new Set(msg)].slice(0,3) }; };

  /* Données */
  { const msg=[], items=[]; const att=vtQuantites(cfg.enonce).filter(q=>q.si!==0 && !vtEq(q.d,VT_0));
    const uniq=[]; att.forEach(q=>{ if(!uniq.find(x=>vtEq(x.d,q.d)&&vtMemeVal(x.si,q.si))) uniq.push(q); });
    const ent=vtLignes(d.d).map(vtDonnee).filter(Boolean), used=new Set();
    uniq.forEach(q=>{
      const vals=[q.si].concat(q.alt||[]);
      let k=ent.findIndex((e,j)=>!used.has(j) && e.unit && vtEq(e.unit.d,q.d) && vals.some(v=>vtMemeVal(e.v*e.unit.f,v)));
      if(k<0) k=ent.findIndex((e,j)=>!used.has(j) && !e.unit && (vtMemeVal(e.v,q.v) || vals.some(v=>vtMemeVal(e.v,v))));
      if(k<0){ items.push(0); msg.push(`Il manque la donnée ${esc(q.txt.trim())}.`); return; }
      used.add(k); const e=ent[k]; let p=0.5;
      if(e.unit) p+=0.25; else msg.push(`Ajoute l’unité après ${esc(e.raw)} : ${esc(q.u)}.`);
      const g=e.sym?vtSym(course,e.sym):null;
      if(!e.sym) msg.push(`Écris le symbole devant ${esc(e.raw)} (par exemple ${vtQuiSym(course,q.d)||'X'} = …).`);
      else if(g && !vtDims(g).some(dd=>vtEq(dd,q.d))) msg.push(`${esc(e.sym)} (${esc(vtNomG(g))}) ne s’exprime pas en ${esc(q.u)}. Une valeur en ${esc(q.u)}, c’est : ${vtQui(course,q.d)||'une autre grandeur'}.`);
      else p+=0.25;
      items.push(p);
    });
    ent.forEach((e,j)=>{ if(used.has(j)) return; const g=e.sym?vtSym(course,e.sym):null, sansU=g&&vtDims(g).some(dd=>vtEq(dd,VT_0));
      if(!e.unit && !sansU){ items.push(0.5); msg.push(e.uBad?`Unité inconnue dans ${esc(e.raw)}.`:`Ajoute l’unité après ${esc(e.raw)}.`); }
      else if(!e.sym){ items.push(0.5); msg.push(`Écris le symbole devant ${esc(e.raw)}.`); }
      else if(g && e.unit && !vtDims(g).some(dd=>vtEq(dd,e.unit.d))){ items.push(0.5); msg.push(`${esc(e.sym)} (${esc(vtNomG(g))}) ne s’exprime pas en ${esc(e.unit.u)}.`); } });
    if(!uniq.length && !ent.length && String(d.d||'').trim()) items.push(1);
    col('d', items.length?items.reduce((a,b)=>a+b,0)/items.length:1, msg); }

  /* Inconnue */
  { const msg=[], items=[]; const ent=vtLignes(d.i).map(vtInconnue).filter(Boolean);
    dimsRes.forEach(dim=>{
      const ru=res.find(x=>x.u&&vtEq(x.u.d,dim)), qui=vtQui(course,dim), qs=vtQuiSym(course,dim)||'X';
      const symOk=e=>{ const g=vtSym(course,e.sym); return g && vtDims(g).some(dd=>vtEq(dd,dim)); };
      const e=ent.find(e=>symOk(e)&&e.unit&&vtEq(e.unit.d,dim)) || ent.find(symOk) || ent.find(e=>e.unit&&vtEq(e.unit.d,dim));
      if(!e){ items.push(0); msg.push(`Écris ce que tu cherches : ${esc(qs)} = ? ${esc(ru.r.unit)}.`); return; }
      let p=0;
      if(symOk(e)) p+= e.q?0.5:0.25; else msg.push(`${esc(e.sym)} n’est pas la bonne grandeur. On cherche : ${qui||'une grandeur en '+esc(ru.r.unit)}.`);
      if(symOk(e) && !e.q) msg.push(`Mets un « ? » : ${esc(e.sym)} = ? ${esc(ru.r.unit)}.`);
      if(e.unit && vtEq(e.unit.d,dim)) p+=0.5;
      else if(e.unit) msg.push(`L’unité de ${esc(e.sym)} n’est pas ${esc(e.unit.u)} : on l’attend en ${esc(ru.r.unit)}.`);
      else msg.push(`Ajoute l’unité de l’inconnue : ${esc(e.sym)} = ? ${esc(ru.r.unit)}.`);
      items.push(p);
    });
    col('i', items.length?items.reduce((a,b)=>a+b,0)/items.length:1, msg); }

  /* Formule (formule:false : exercice de conversion, une seule relation avec « = » suffit) */
  if(cfg.formule===false) col('f', 1, []);
  else { const msg=[]; const L=String(d.f||'').split(/\n|;|⇒|=>|→|->|\bdonc\b/).map(l=>l.trim().replace(/^(?:[a-h]|[0-9])\s*[).]\s+/,'')).filter(l=>/=/.test(l)).map(l=>Object.assign({l},vtFormule(course,l)));
    const jug=L.filter(x=>x.st==='ok'||x.st==='H'||x.st==='nb'), bons=L.filter(x=>x.st==='ok');
    L.filter(x=>x.st==='H').forEach(x=>msg.push(`${fm(x.l)} n’est pas juste : les unités ne correspondent pas des deux côtés. Formule retournée ?`));
    L.filter(x=>x.st==='nb').forEach(x=>msg.push(`${fm(x.l)} : écris la formule avec les lettres ; les nombres vont dans la Solution.`));
    const lhsLu=x=>{ const g=vtSym(course,String(x.l).split(/=|≈/)[0]); return g?vtDims(g):[]; };   // formule qu’on ne sait pas lire : on regarde seulement ce qu’elle donne
    const cov=dimsRes.map(dim=>{ const c=bons.some(x=>x.lhsDims&&x.lhsDims.some(dd=>vtEq(dd,dim))) || L.some(x=>x.st==='inc'&&lhsLu(x).some(dd=>vtEq(dd,dim)));
      if(!c){ const q=vtQuiSym(course,dim); msg.push(q?`Écris la formule sous la forme qui donne l’inconnue : <b>${esc(q)} = …</b>`:`Écris la formule sous la forme qui donne l’inconnue.`); }
      return c?1:0; });
    const scH = jug.length ? bons.length/jug.length : 1, scC = cov.length ? cov.reduce((a,b)=>a+b,0)/cov.length : 1;
    col('f', 0.5*scH+0.5*scC, msg); }

  /* Solution */
  { const msg=[], items=[]; const qs=vtQuantites(d.s), nus=[]; { const re=new RegExp(VT_NUM,'g'); let m; const s=String(d.s||''); while((m=re.exec(s))) nus.push(parseVal(m[1])); }
    res.forEach(x=>{ const r=x.r, okIn=okVal(r,(d.r||[])[x.i]); let p=okIn?0.5:0;
      if(!okIn) msg.push(`${esc(r.lbl||'Le résultat')} : la valeur dans la case du bas n’est pas juste.`);
      const tolR=Object.assign({},r,{tol:Math.max(r.tol??0.02,0.02)});
      const avecU = x.u ? qs.some(q=>vtEq(q.d,x.u.d) && okVal(tolR, q.si/x.u.f))
                        : nus.some(v=>okVal(tolR,v)) && (!String(r.unit||'').trim() || String(d.s||'').includes(String(r.unit).trim()));
      if(avecU) p+=0.5;
      else if(nus.some(v=>okVal(tolR,v))){ p+=0.25; msg.push(`Dans la Solution, écris l’unité après ton résultat : … ${esc(r.unit)}.`); }
      else if(okIn) msg.push(String(r.unit||'').trim() ? `Recopie ton résultat avec son unité à la fin de la Solution : ${esc(r.lbl&&r.lbl.length<12?r.lbl:'…')} = ${frN(r.ans)} ${esc(r.unit)}.` : `Recopie ton résultat à la fin de la Solution.`);
      items.push(p); });
    col('s', items.reduce((a,b)=>a+b,0)/items.length, msg); }

  const total=Math.round(['d','i','f','s'].reduce((a,k)=>a+out[k].sc,0)*100)/100;
  return { cols:out, total };
}
/* affichage d'une note sur 4 : 3,25 */
const vtPts = x => (Math.round(x*100)/100).toLocaleString('fr-BE',{maximumFractionDigits:2});

/* ---------- 7. Légende des symboles d'une formule (formulaire 📐) ---------- */
function vtLegende(course, formules, sens){
  if(!GRANDEURS[course]) return '';
  const vus=[], L=[];
  formules.forEach(f=>vtTokens(fmAutoSub(f).replace(/_/g,'')).forEach(k=>{ if(k.t==='id' && !vus.includes(k.v)){ vus.push(k.v); } }));
  const fait=new Set();
  vus.forEach(id=>{ const g=vtSym(course,id); if(!g || fait.has(id)) return;
    const s=g.sens[(sens&&sens[g.base])||0]||g.sens[0];
    if(g.idx && /^[0-9]+$/.test(g.idx) && !GRANDEURS[course][g.sym]){   // R1, R2, R3 : une seule ligne
      const fr=vus.filter(x=>{ const h=vtSym(course,x); return h && h.base===g.base && /^[0-9]+$/.test(h.idx) && !GRANDEURS[course][h.sym]; });
      fr.forEach(x=>fait.add(x));
      L.push(`<div>${fr.map(x=>`<span class="fm-in">${fm(x)}</span>`).join(', ')} : ${esc(s.n)} n° ${fr.map(x=>vtSym(course,x).idx).join(', ')}, ${esc(s.u)}</div>`); return; }
    fait.add(id);
    const nom = g.idx && !GRANDEURS[course][g.sym] ? `${s.n} (${g.idx})` : s.n;
    L.push(`<div><span class="fm-in">${fm(id)}</span> : ${esc(nom)}, ${esc(s.u)}</div>`); });
  return L.length ? `<div class="fm-leg">${L.join('')}</div>` : '';
}
