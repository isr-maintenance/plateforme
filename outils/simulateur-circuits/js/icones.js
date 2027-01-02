/* icones.js — version autonome : seules les icônes utilisées par le simulateur. */
export const ICONES = {
  'fleche-g': '<path d="M15 18l-6-6 6-6"/>',
  croix: '<path d="M18 6 6 18M6 6l12 12"/>',
  telecharger: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
};
export function icone(nom, classe = '') {
  return `<svg class="ic ${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom] || ''}</svg>`;
}
