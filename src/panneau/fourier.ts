/** Calculs partagés par les figures de Fourier et des espaces fractionnaires. Fonctions pures. */
import { integrale } from './communs';
import { nb } from './geometrie';

const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
/** Fonction Gamma (Lanczos). Infinie aux pôles 0, −1, −2, … */
export function gamma(x: number): number {
  if (x <= 0 && Number.isInteger(x)) return Infinity;
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  const t = x + 6.5;
  const a = LANCZOS.reduce((s, g, i) => s + g / (x + i), 0.9999999999998099);
  return Math.sqrt(2 * Math.PI) * t ** (x - 0.5) * Math.exp(-t) * a;
}

export type Cx = readonly [number, number];
/** ∫ e^{−ixξ} f(x) dx sur [a, b] : partie réelle et partie imaginaire. */
export const tourneEtSomme = (f: (x: number) => number, xi: number, a: number, b: number, n = 1200): Cx => [integrale((x) => Math.cos(x * xi) * f(x), a, b, n), -integrale((x) => Math.sin(x * xi) * f(x), a, b, n)];

/** Nombre complexe pour une formule : 0,42 − 1,3 i. */
export function complexe([a, b]: Cx, d = 2): string {
  const [x, y] = [nb(a, d), nb(Math.abs(b), d)];
  if (y === '0') return x;
  const im = `${y === '1' ? '' : `${y}\\,`}i`;
  return x === '0' ? `${b < 0 ? '-' : ''}${im}` : `${x}${b < 0 ? '-' : '+'}${im}`;
}

/** Constante C_{1,s} de la semi-norme de Gagliardo sur la droite. */
export const constante1 = (s: number): number => (s > 0 && s < 1 ? (2 * Math.sqrt(Math.PI) * 4 ** -s * gamma(1 - s)) / (s * gamma(s + 0.5)) : Infinity);
/** C_{d,s} divisée par l'aire de la sphère unité de R^d. */
export const constanteMoyenne = (d: number, s: number): number => (s > 0 && s < 1 ? (4 ** -s * gamma(1 - s) * gamma(d / 2)) / (s * gamma(s + d / 2)) : Infinity);
export const aireSphere = (d: number): number => (2 * Math.PI ** (d / 2)) / gamma(d / 2);

/** Fonction de Bessel J₀ (Abramowitz et Stegun, erreur < 10⁻⁷). */
export function bessel0(x: number): number {
  const a = Math.abs(x);
  if (a < 3) {
    const t = (a / 3) ** 2;
    return 1 + t * (-2.2499997 + t * (1.2656208 + t * (-0.3163866 + t * (0.0444479 + t * (-0.0039444 + t * 0.00021)))));
  }
  const t = 3 / a;
  const f = 0.79788456 + t * (-0.00000077 + t * (-0.0055274 + t * (-0.00009512 + t * (0.00137237 + t * (-0.00041125 + t * 0.00013558)))));
  const p = a - 0.78539816 + t * (-0.04166397 + t * (-0.00003954 + t * (0.00262573 + t * (-0.00054125 + t * (-0.00029333 + t * 0.00013558)))));
  return (f * Math.cos(p)) / Math.sqrt(a);
}
/** Moyenne de |e^{i r ω₁} − 1|² sur la sphère unité de R^d, pour d = 1, 2, 3. */
export const ecartMoyen = (d: number, r: number): number => 2 - 2 * (d === 1 ? Math.cos(r) : d === 2 ? bessel0(r) : r < 1e-6 ? 1 : Math.sin(r) / r);
