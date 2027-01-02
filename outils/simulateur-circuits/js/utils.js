/* utils.js — version autonome (extrait de l'appli Révisions) : échappement HTML, stockage local, notification. */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let PREFIXE = 'simu-circuits.';   // préfixe des clés localStorage (à changer si besoin)
/** Plateforme ISR : un labo garde ses circuits à part (prefixe('simu-labo.L1.')). */
export function prefixe(p) { PREFIXE = p; }
export const stockage = {
  lire(cle, defaut = null) { try { const v = localStorage.getItem(PREFIXE + cle); return v === null ? defaut : JSON.parse(v); } catch { return defaut; } },
  ecrire(cle, valeur) { try { localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur)); return true; } catch { return false; } },
  supprimer(cle) { try { localStorage.removeItem(PREFIXE + cle); } catch { /* rien */ } },
};
/** Petite notification en bas de l'écran (élément #toasts requis dans la page). */
export function toast(message, duree = 2600) {
  const zone = document.getElementById('toasts'); if (!zone) return;
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = message;
  zone.appendChild(el); setTimeout(() => el.remove(), duree);
}
