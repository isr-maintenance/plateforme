#!/usr/bin/env node
/* =====================================================================
   AGENT DES PANNES — PC de l'atelier (Institut Saint-Roch, GMAO de la plateforme)

   Toutes les 2 secondes, l'agent :
     1. demande à la plateforme quelles pannes doivent être actives (machine par machine) ;
     2. commande les cartes relais Waveshare en Modbus (RTU dans TCP, ou Modbus TCP) ;
     3. renvoie l'état réel de chaque carte (le prof le voit dans l'onglet « Pannes »).

   Lancer :   node agent-pannes.js            (lit agent-config.json, dans le même dossier)
   Arrêter :  Ctrl+C — tous les relais retombent au repos (machines en fonctionnement normal).

   Si la plateforme ne répond plus, les pannes en cours restent telles quelles ; l'agent réessaie.
   Aucune installation à part Node.js (version 18 ou plus récente) : https://nodejs.org
   ===================================================================== */
'use strict';
const net = require('net');
const fs = require('fs');
const path = require('path');
const VERSION = '1.0';

/* ---------------- configuration ---------------- */
const FICHIER = path.join(__dirname, 'agent-config.json');
let conf;
try { conf = JSON.parse(fs.readFileSync(FICHIER, 'utf8')); }
catch (e) { console.error('✖ Fichier agent-config.json introuvable ou illisible : copie agent-config.exemple.json et complète-le.'); process.exit(1); }
if (!conf.url || !conf.cle || /COLLE/.test(conf.cle)) { console.error('✖ Complète « url » et « cle » dans agent-config.json.'); process.exit(1); }
const INTERVALLE = Math.max(1000, +conf.intervalle_ms || 2000);
const log = (...a) => console.log(new Date().toLocaleTimeString('fr-BE'), ...a);

/* ---------------- une carte relais ---------------- */
function crc16(b) {
  let c = 0xFFFF;
  for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = (c & 1) ? (c >>> 1) ^ 0xA001 : c >>> 1; }
  return c;
}
class Carte {
  constructor(mid, c) {
    this.mid = mid; this.ip = c.ip; this.port = c.port; this.mode = c.mode; this.nb = c.nb || 16;
    this.sock = null; this.connecte = false; this.err = ''; this.buf = Buffer.alloc(0);
    this.attente = null; this.file = []; this.tid = 0; this.retry = null; this.ferme = false;
    this.voulu = new Set(); this.inter = new Set(); this.pulse = new Set(); this.ecrit = ''; this.tEcrit = 0; this.lu = []; this.ok = false;
    this.connecter();
  }
  cle() { return `${this.ip}:${this.port}:${this.mode}:${this.nb}`; }
  connecter() {
    if (this.sock || this.ferme) return;
    const s = net.createConnection({ host: this.ip, port: this.port }); this.sock = s; s.setNoDelay(true);
    s.setTimeout(4000, () => s.destroy(new Error('pas de réponse')));
    s.on('connect', () => { s.setTimeout(0); this.connecte = true; this.err = ''; this.ecrit = ''; log(`✔ ${this.mid} : carte connectée (${this.ip}:${this.port})`); this.pomper(); });
    s.on('data', d => { this.buf = Buffer.concat([this.buf, d]); this.lire(); });
    s.on('error', e => { this.err = e.code === 'ECONNREFUSED' ? 'connexion refusée (port ?)' : /UNREACH|TIMEDOUT/.test(e.code || '') ? 'carte injoignable (IP ou réseau ?)' : (e.code || e.message); });
    s.on('close', () => {
      if (this.sock !== s) return;
      if (this.connecte) log(`✖ ${this.mid} : connexion perdue (${this.err || 'fermée'})`);
      this.sock = null; this.connecte = false; this.ok = false; this.buf = Buffer.alloc(0);
      if (this.attente) { clearTimeout(this.attente.timer); this.attente.reject(new Error(this.err || 'fermée')); this.attente = null; }
      this.file.splice(0).forEach(q => q.reject(new Error('non connectée')));
      if (!this.ferme && !this.retry) this.retry = setTimeout(() => { this.retry = null; this.connecter(); }, 3000);
    });
  }
  fermer() { this.ferme = true; clearTimeout(this.retry); if (this.sock) this.sock.destroy(); }
  trame(pdu) {
    if (this.mode === 'rtu') { const b = Buffer.concat([Buffer.from([1]), pdu]), c = crc16(b); return { tid: null, data: Buffer.concat([b, Buffer.from([c & 0xFF, c >> 8])]) }; }
    this.tid = (this.tid + 1) & 0xFFFF; const h = Buffer.alloc(7);
    h.writeUInt16BE(this.tid, 0); h.writeUInt16BE(0, 2); h.writeUInt16BE(pdu.length + 1, 4); h[6] = 1;
    return { tid: this.tid, data: Buffer.concat([h, pdu]) };
  }
  requete(pdu) {
    return new Promise((resolve, reject) => {
      if (!this.connecte) { this.connecter(); return reject(new Error(this.err || 'non connectée')); }
      this.file.push({ pdu, resolve, reject }); this.pomper();
    });
  }
  pomper() {
    if (this.attente || !this.connecte || !this.file.length) return;
    const q = this.file.shift(), t = this.trame(q.pdu);
    this.attente = { ...q, tid: t.tid };
    this.attente.timer = setTimeout(() => { const a = this.attente; this.attente = null; this.buf = Buffer.alloc(0); a.reject(new Error('pas de réponse (protocole RTU/TCP ?)')); this.pomper(); }, 1500);
    this.buf = Buffer.alloc(0); this.sock.write(t.data);
  }
  fin(err, pdu) { const a = this.attente; if (!a) return; this.attente = null; clearTimeout(a.timer); this.buf = Buffer.alloc(0); err ? a.reject(err) : a.resolve(pdu); this.pomper(); }
  lire() {
    while (this.attente) {
      let pdu; const b = this.buf;
      if (this.mode === 'rtu') {
        if (b.length < 5) return;
        const fc = b[1], len = (fc & 0x80) ? 5 : (fc >= 1 && fc <= 4) ? 5 + b[2] : 8;
        if (b.length < len) return;
        const c = crc16(b.subarray(0, len - 2));
        if ((c & 0xFF) !== b[len - 2] || (c >> 8) !== b[len - 1]) return this.fin(new Error('réponse illisible (protocole TCP ?)'));
        pdu = Buffer.from(b.subarray(1, len - 2));
      } else {
        if (b.length < 7) return;
        if (b.readUInt16BE(2) !== 0) return this.fin(new Error('réponse non Modbus TCP (protocole RTU ?)'));
        const len = 6 + b.readUInt16BE(4); if (b.length < len) return;
        const t = b.readUInt16BE(0); pdu = Buffer.from(b.subarray(7, len)); this.buf = b.subarray(len);
        if (t !== this.attente.tid) continue;
      }
      if (pdu[0] & 0x80) return this.fin(new Error('erreur Modbus n° ' + pdu[1]));
      return this.fin(null, pdu);
    }
  }
  /* toutes les bobines d'un coup (FC 0F), relais 1 = bit 0 */
  ecrireTout(set) {
    const nbo = Math.ceil(this.nb / 8), d = Buffer.alloc(nbo);
    set.forEach(n => { if (n >= 1 && n <= this.nb) d[(n - 1) >> 3] |= 1 << ((n - 1) & 7); });
    return this.requete(Buffer.concat([Buffer.from([0x0F, 0, 0, 0, this.nb, nbo]), d]));
  }
  ecrireUn(n, on) { return this.requete(Buffer.from([0x05, 0, n - 1, on ? 0xFF : 0, 0])); }
  lireTout() {
    return this.requete(Buffer.from([0x01, 0, 0, 0, this.nb])).then(p => {
      const L = []; for (let i = 0; i < this.nb; i++) if ((p[2 + (i >> 3)] >> (i & 7)) & 1) L.push(i + 1); return L;
    });
  }
  /* ce qu'on veut sur la carte : relais fixes + faux contacts en cours d'impulsion */
  masque() { const s = new Set(this.voulu); this.pulse.forEach(n => s.add(n)); return [...s].sort((a, b) => a - b); }
  async appliquer() {
    if (!this.connecte) { this.ok = false; return; }
    try {
      const m = this.masque(), k = m.join(',');
      if (k !== this.ecrit || Date.now() - this.tEcrit > 10000) { await this.ecrireTout(m); this.ecrit = k; this.tEcrit = Date.now(); }
      this.lu = await this.lireTout(); this.ok = true; this.err = '';
    } catch (e) { this.ok = false; this.err = e.message; }
  }
  /* faux contact : coupures brèves au hasard, tant que le relais est dans la liste */
  fauxContact(n) {
    if (!this.inter.has(n) || this.ferme) return;
    this.pulse.add(n); this.ecrireUn(n, true).catch(() => {});
    setTimeout(() => {
      this.pulse.delete(n); this.ecrireUn(n, this.voulu.has(n)).catch(() => {});
      setTimeout(() => this.fauxContact(n), 600 + Math.random() * 2400);   // repos 0,6 à 3 s
    }, 120 + Math.random() * 480);                                        // coupure 0,1 à 0,6 s
  }
  maj(c) {
    this.voulu = new Set((c.bits || []).map(Number));
    const nv = new Set((c.inter || []).map(Number));
    nv.forEach(n => { if (!this.inter.has(n)) { this.inter.add(n); this.fauxContact(n); } });
    [...this.inter].forEach(n => { if (!nv.has(n)) this.inter.delete(n); });
  }
}

/* ---------------- boucle principale ---------------- */
const cartes = new Map();   // machine → Carte
let rev = -1, horsLigne = false;
async function appelPlateforme() {
  const etat = {};
  cartes.forEach((c, mid) => { etat[mid] = { ok: c.ok, bits: c.lu, err: c.ok ? '' : c.err }; });
  const r = await fetch(conf.url, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ a: 'agent', p: { k: conf.cle, v: VERSION, cartes: etat } }) });
  const t = await r.text(); let j;
  try { j = JSON.parse(t); } catch (e) { throw new Error('réponse inattendue du serveur (déploiement Apps Script à jour ?)'); }
  if (!j.ok) throw new Error(j.msg || 'refus du serveur');
  return j.cmd || { rev: 0, cartes: {} };
}
async function tour() {
  try {
    const cmd = await appelPlateforme();
    if (horsLigne) { log('✔ Plateforme de nouveau joignable'); horsLigne = false; }
    if (cmd.rev !== rev) { rev = cmd.rev; const n = Object.values(cmd.cartes).reduce((s, c) => s + c.bits.length + c.inter.length, 0); log(`Ordres reçus : ${Object.keys(cmd.cartes).length} carte(s), ${n} panne(s) active(s)`); }
    Object.keys(cmd.cartes).forEach(mid => {
      const c = cmd.cartes[mid], k = `${c.ip}:${c.port}:${c.mode}:${c.nb || 16}`;
      let carte = cartes.get(mid);
      if (carte && carte.cle() !== k) { carte.ecrireTout([]).catch(() => {}).finally(() => carte.fermer()); cartes.delete(mid); carte = null; }
      if (!carte) { carte = new Carte(mid, c); cartes.set(mid, carte); }
      carte.maj(c);
    });
    cartes.forEach((carte, mid) => { if (!cmd.cartes[mid]) { carte.maj({}); carte.ecrireTout([]).catch(() => {}).finally(() => carte.fermer()); cartes.delete(mid); } });
  } catch (e) {
    if (!horsLigne) log('⚠ Plateforme injoignable : ' + e.message + ' — les pannes en cours restent telles quelles');
    horsLigne = true;
  }
  await Promise.all([...cartes.values()].map(c => c.appliquer()));
  setTimeout(tour, INTERVALLE);
}

log(`Agent des pannes ${VERSION} — Ctrl+C pour arrêter (les relais retombent au repos)`);
tour();

let quitte = false;
async function quitter() {
  if (quitte) return; quitte = true;
  log('Remise au repos de tous les relais…');
  await Promise.all([...cartes.values()].map(c => { c.inter.clear(); c.voulu.clear(); c.pulse.clear(); return c.ecrireTout([]).catch(() => {}); }));
  process.exit(0);
}
process.on('SIGINT', quitter);
process.on('SIGTERM', quitter);

