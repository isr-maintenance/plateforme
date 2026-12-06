/* =========================================================
   HORAIRES EN PDF — un par classe (ou groupe de CT) et un par prof
   Serveur : horaireSet / horaireGet / horaireDel (bloc « horaires » de Api.gs).
   - Un prof voit tous les horaires (onglet Agenda, carte « Horaires ») ; il dépose celui de ses classes
     et le sien. Le coordinateur peut tout déposer.
   - Un élève ne voit que l'horaire de sa classe (et de son groupe de CT en 3QEM) : bouton sur son accueil.
   S.horaires = { 'classe:<id>' | 'prof:<adresse>': {nom, taille, n, maj, par} } (reçu au démarrage, déjà filtré pour l'élève).
   ========================================================= */
const HOR_MAX = 1500000;   // 1,5 Mo
const horTaille = o => o < 1e6 ? Math.max(1, Math.round(o/1000))+' Ko' : String(Math.round(o/1e5)/10).replace('.',',')+' Mo';
const horDate = t => t ? new Date(t).toLocaleDateString('fr-BE', { day:'numeric', month:'short', year:'numeric' }) : '';
function horPeutDeposer(cible){
  if(!isProf()) return false; if(isCoord()) return true;
  const [type, id] = [cible.slice(0, cible.indexOf(':')), cible.slice(cible.indexOf(':')+1)];
  return type==='prof' ? id===S.me.mail : AFFECT.some(a=>a.cl===id && a.profs.includes(ME));
}

/* ouvrir : le PDF est relu sur le serveur (droits vérifiés là-bas), puis montré dans un nouvel onglet */
async function horOuvrir(cible){
  const w = window.open('about:blank', '_blank');   // ouvert tout de suite, sinon le navigateur le bloque
  if(w) try{ w.document.write('<p style="font:16px system-ui;padding:20px">Chargement de l’horaire…</p>'); }catch(e){}
  const r = await act('horaireGet', { cible });
  if(!r){ if(w) w.close(); return; }
  const b64 = r.data.slice(r.data.indexOf(',')+1), bin = atob(b64), u = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([u], { type:'application/pdf' }));
  if(w) w.location.href = url; else location.href = url;
  setTimeout(()=>URL.revokeObjectURL(url), 120000);
}
function horDeposer(cible){
  const i = document.createElement('input'); i.type='file'; i.accept='application/pdf,.pdf';
  i.onchange = () => {
    const f = i.files[0]; if(!f) return;
    if(f.type && f.type!=='application/pdf'){ toast('Choisis un fichier PDF'); return; }
    if(f.size > HOR_MAX){ toast('PDF trop lourd : 1,5 Mo au plus'); return; }
    const fr = new FileReader();
    fr.onload = async () => {
      let data = String(fr.result); if(!/^data:application\/pdf;base64,/.test(data)) data = 'data:application/pdf;base64,'+data.slice(data.indexOf(',')+1);
      toast('Envoi de l’horaire…');
      const r = await act('horaireSet', { cible, nom:f.name.slice(0,80), data }, 'Horaire enregistré');
      if(r){ S.horaires = Object.assign({}, S.horaires, { [cible]: r.h }); render(); }
    };
    fr.readAsDataURL(f);
  };
  i.click();
}
async function horRetirer(cible){
  if(!confirm('Retirer cet horaire ?')) return;
  const r = await act('horaireDel', { cible }, 'Horaire retiré');
  if(r){ const H = Object.assign({}, S.horaires); delete H[cible]; S.horaires = H; render(); }
}
/* boutons (délégation : marche sur toutes les pages) */
document.addEventListener('click', e=>{
  const b = e.target.closest('[data-horvoir],[data-hordep],[data-hordel]'); if(!b) return;
  e.preventDefault();
  if(b.dataset.horvoir) horOuvrir(b.dataset.horvoir);
  else if(b.dataset.hordep) horDeposer(b.dataset.hordep);
  else horRetirer(b.dataset.hordel);
});

/* une ligne : nom, état, boutons */
function horLigne(cible, titre){
  const h = (S.horaires||{})[cible], dep = horPeutDeposer(cible);
  return `<tr><td><b>${esc(titre)}</b></td>
    <td class="small muted">${h?`${esc(h.nom)} · ${horTaille(h.taille)} · ${horDate(h.maj)}${h.par?' · '+esc(h.par):''}`:'—'}</td>
    <td><div class="row wrap" style="gap:4px;justify-content:flex-end">${h?`<button class="btn sm" data-horvoir="${esc(cible)}">Voir</button>`:''}
      ${dep?`<button class="btn sm ${h?'ghost':'primary'}" data-hordep="${esc(cible)}">${h?'Remplacer':'Déposer le PDF'}</button>`:''}
      ${dep&&h?`<button class="btn sm ghost" data-hordel="${esc(cible)}">Retirer</button>`:''}</div></td></tr>`;
}
/* carte des profs (en haut de l'Agenda) */
function horairesCard(){
  if(!isProf()) return '';
  const moi = 'prof:'+S.me.mail, autres = (S.access.profs||[]).filter(p=>p.mail!==S.me.mail);
  return `<div class="card" style="margin-bottom:16px"><div class="pad" style="border-bottom:1px solid var(--line)"><h3>Horaires</h3>
    <p class="small muted" style="margin:4px 0 0">Un PDF par classe et un par prof. Les profs voient tout ; un élève ne voit que l’horaire de sa classe (et de son groupe de CT), sur son accueil. Tu déposes celui des classes où tu donnes cours, et le tien.</p></div>
    <div class="scroll-x"><table class="t">
      <tr><th colspan="3">Mon horaire</th></tr>${horLigne(moi, ME)}
      <tr><th colspan="3">Les classes</th></tr>${CLASSES.map(c=>horLigne('classe:'+c.id, c.nom)).join('')}
      ${autres.length?`<tr><th colspan="3">Les autres profs</th></tr>${autres.map(p=>horLigne('prof:'+p.mail, p.nom)).join('')}`:''}
    </table></div></div>`;
}
/* bouton de l'élève (accueil) */
function horaireEleve(){
  if(S.role!=='eleve') return '';
  const L = [[S.me.classe, ''], [S.me.ct, 'cours techniques']].filter(([id])=>id && (S.horaires||{})['classe:'+id]);
  if(!L.length) return '';
  return `<div class="row wrap" style="gap:10px;margin:0 0 16px">${L.map(([id, q])=>`<button class="btn primary" data-horvoir="classe:${esc(id)}">🗓 Mon horaire${q?' ('+q+')':''}</button>`).join('')}</div>`;
}
