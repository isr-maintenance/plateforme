/* circuit.js — version autonome : seule la fonction joli() est utilisée par le simulateur. */
/** Formate une valeur avec préfixe : 0,00375 A → « 3,75 mA » */
export function joli(v, unite) {
  const a = Math.abs(v);
  let f = 1, p = '';
  if (a !== 0 && a < 1e-3) { f = 1e-6; p = 'µ'; } else if (a !== 0 && a < 1) { f = 1e-3; p = 'm'; } else if (a >= 1e4) { f = 1e3; p = 'k'; }
  const x = v / f;
  const s = Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 10 ? x.toFixed(1) : x.toFixed(2);
  return `${String(+s).replace('.', ',')} ${p}${unite}`;
}
