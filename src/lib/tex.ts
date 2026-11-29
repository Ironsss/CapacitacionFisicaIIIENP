import katex from 'katex';
import { macros } from './katex-macros.mjs';

const opts = (displayMode: boolean) => ({
  displayMode,
  throwOnError: false,
  strict: 'ignore' as const,
  macros: { ...macros },
});

/** Renderiza una expresión LaTeX completa. */
export function tex(src: string, display = false): string {
  return katex.renderToString(src, opts(display));
}

/**
 * Renderiza texto mixto: lo que está entre $...$ (en línea) o $$...$$ (bloque) se
 * convierte con KaTeX; el resto se deja como HTML (contenido escrito por nosotros).
 */
export function texMixto(texto: string): string {
  return texto.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_m, bloque, linea) =>
    bloque !== undefined ? tex(bloque, true) : tex(linea, false),
  );
}

/** Formatea un número para LaTeX con cifras significativas (estilo de la guía). */
export function numTex(x: number, cifras = 3): string {
  if (!isFinite(x)) return '\\text{—}';
  if (x === 0) return '0';
  const abs = Math.abs(x);
  const e = Math.floor(Math.log10(abs));
  if (abs >= 1e5 || abs < 1e-3) {
    let m = x / 10 ** e;
    let mStr = m.toFixed(Math.max(0, cifras - 1));
    let exp = e;
    if (Math.abs(parseFloat(mStr)) >= 10) {
      exp += 1;
      mStr = (x / 10 ** exp).toFixed(Math.max(0, cifras - 1));
    }
    return `${mStr}\\times 10^{${exp}}`;
  }
  const dec = Math.max(0, cifras - 1 - e);
  const r = Number(x.toPrecision(cifras));
  const s = r.toFixed(dec);
  const [ent, frac] = s.split('.');
  const signo = ent.startsWith('-') ? '-' : '';
  const digitos = ent.replace('-', '');
  const agrupado = digitos.length > 4 ? digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : digitos;
  return signo + agrupado + (frac ? '.' + frac : '');
}
