import json,re,os
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src')+os.sep
bl,am,gr,rd,co,ik,mu='#5b9bf5','#f5b82e','#45c47e','#ff6b5f','#d68a4c','#e9edf3','#98a2b3'
ONES=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf']
def w(n):
    if n<20:return ONES[n]
    if n<100:
        t,u=divmod(n,10)
        if t in(2,3,4,5,6,7,9):
            b={2:'vingt',3:'trente',4:'quarante',5:'cinquante',6:'soixante',7:'septante',9:'nonante'}[t]
            return b if u==0 else (b+' et un' if u==1 and t!=9 else b+'-'+ONES[u])
        return 'quatre-vingts' if u==0 else 'quatre-vingt-'+ONES[u]
    if n<1000:
        h,r=divmod(n,100);p='cent' if h==1 else ONES[h]+' cent'+('s' if r==0 else '')
        return p+('' if r==0 else ' '+w(r))
    th,r=divmod(n,1000);p='mille' if th==1 else w(th)+' mille'
    return p+('' if r==0 else ' '+w(r))
def num(s):
    if ',' in s:
        a,b=s.split(',');return w(int(a))+' virgule '+(w(int(b)) if len(b)>1 and b[0]!='0' else ' '.join(w(int(c)) for c in b))
    return w(int(s))
UN=[('MΩ','méga-aums'),('kΩ','kilo-aums'),('tr/min','tours par minute'),('Hz','hertz'),('°','degrés'),('mm','millimètres'),('cm','centimètres'),('m','mètres'),('J','joules'),('Ω','aums'),('kA','kilo-ampères'),('mA','milliampères'),('kW','kilowatts'),('ms','millisecondes'),('mm²','millimètres carrés'),('V','volts'),('A','ampères'),('W','watts'),('s','secondes'),('%','pour cent'),('°C','degrés'),('bar','bars')]
TOK=[('RGIE','èr jé i é'),('TRMS','té èr èm èss'),('VCA','vé cé a'),('cos φ','cosinus phi'),('IP','i pé'),('IK','i ka'),('IE','i e'),('ARDM','a èr dé èm'),('VAT','vé a té'),('EPI','é pé i'),('KM1','ka èm un'),('KA1','ka a un'),('Q1','ku un'),('F1','èf un'),('M1','èm un'),('S0','èss zéro'),('S1','èss un'),('S2','èss deux'),
 ('U1','u un'),('V1','vé un'),('W1','double vé un'),('U2','u deux'),('V2','vé deux'),('W2','double vé deux'),('L1','èl un'),('L2','èl deux'),('L3','èl trois'),
 ('A1-A2','a un, a deux'),('A1 et A2','a un et a deux'),('A1 – A2','a un, a deux'),('DC','continu'),('AC','alternatif'),('OL','o èl'),('PE','pé e'),('NO','enn o'),('NF','enn èf'),('aM','a èm'),('gG','jé jé'),
 ('×',' fois '),('÷',' divisé par '),('=',' égale '),('Δ','triangle'),('≠','différent de')]
def pron(t):
    t=re.sub(r'(\d)[ \u00a0](\d{3})(?!\d)',r'\1\2',t)
    t=t.replace(' ',' ')
    for a,b in TOK: t=t.replace(a,b)
    t=re.sub(r'(\d+)-(\d+)',lambda m:num(m.group(1))+', '+num(m.group(2)),t)
    u='|'.join(re.escape(a) for a,_ in UN);d=dict(UN)
    t=re.sub(r'(\d+(?:,\d+)?) ?('+u+r')(?![\wéèà])',lambda m:num(m.group(1))+' '+d[m.group(2)],t)
    t=re.sub(r'\d+(?:,\d+)?',lambda m:num(m.group(0)),t)
    return re.sub(r'  +',' ',t)
def fix(t):
    t=re.sub(r'(\d) (\d{3})',lambda m:m.group(1)+' '+m.group(2),t)
    t=re.sub(r'(\d) (?=(?:V|A|mA|kA|Ω|kΩ|W|kW|s|ms|min|%|mm²)(?![\wéèà]))',lambda m:m.group(1)+' ',t)
    return re.sub(r' ([:;?!»])',r' \1',t)
def intro(title,sub,chips):return {'k':'intro','title':title,'sub':sub,'chips':chips,'fit':600}
def recap(cards,btn):return {'k':'recap','cards':cards,'btn':btn,'fit':600}
def banner(lines,box=None,dt=1.3):
    d={'k':'banner','lines':lines,'dt':dt}
    if box:d['box']=box;d['fill']='#1a1114' if box==rd else '#171c25'
    return d
def cards(items,title=None,cols=None,g=None,dt=1.6):
    d={'k':'cards','items':items,'dt':dt}
    if title:d['title']=title
    if cols:d['cols']=cols
    if g:d['g']=g
    return d
def steps(items,title=None,g=None,dt=1.5):
    d={'k':'steps','items':items,'dt':dt}
    if title:d['title']=title
    if g:d['g']=g
    return d
def table(head,rows,title=None,w=None,g=None,dt=1.5,rh=None):
    d={'k':'table','head':head,'rows':rows,'dt':dt}
    if title:d['title']=title
    if w:d['w']=w
    if g:d['g']=g
    if rh:d['rh']=rh
    return d
def pair(l,r):return {'k':'pair','l':l,'r':r}
def seq(items,foot=None,g=None,dt=1.5):
    d={'k':'seq','items':items,'dt':dt}
    if foot:d['foot']=foot
    if g:d['g']=g
    return d
def ranges(items,mx,tick,unit):return {'k':'ranges','items':items,'max':mx,'tick':tick,'unit':unit}
def bars(items,mx):return {'k':'bars','items':items,'max':mx}
def video(vid,titre,chap,cours,segs):
    """Écrit src/<vid>.json. segs = liste de (scène, texte affiché[, texte lu]).
    scène = une spécification (intro(), cards()…) ; la même variable utilisée dans
    plusieurs segments = la même scène qui se complète (voir g=[…])."""
    out=[];names={};specs={};base=re.sub(r'\W','_',vid)
    for s in segs:
        sc,tx=s[0],s[1];vx=s[2] if len(s)>2 and s[2] else pron(tx)
        if isinstance(sc,dict):
            if id(sc) not in names:
                nm='v_%s_%d'%(base,len(names)+1);names[id(sc)]=nm;specs[nm]=sc
            sc=names[id(sc)]
        out.append({'cle':'s%02d'%(len(out)+1),'scene':sc,'texte':fix(tx),'voix':vx})
    json.dump({'id':vid,'titre':titre,'chapitre':chap,'cours':cours,'specs':specs,'segments':out},open(SRC+vid+'.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
    return out
