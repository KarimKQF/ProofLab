/**
 * Exercices à nombres nouveaux : tirage reproductible, calcul exact et écriture des nombres
 * tirés. Un même numéro de tirage redonne toujours le même exercice.
 */
import * as Q from '@/core/math/rational';
import type { Rational } from '@/core/math/rational';
import type { ClosedCheckData } from '../schema';

export interface Etape {
  /** La question est l'énoncé du contrôle ; elle est décidée exactement. */
  check: ClosedCheckData;
  /** Un coup de pouce, sans la réponse. */
  aide?: string;
  /** Le calcul, avec les nombres du tirage. */
  correction: string;
}

export interface Tirage {
  enonce: string;
  etapes: Etape[];
  /** Ce que l'exercice montre du résultat. */
  bilan: string;
  /** Nombres tirés, pour la figure et pour le contrôle indépendant des tests. */
  donnees: Record<string, number | number[]>;
}

export interface Entrainement {
  theoremId: string;
  titre: string;
  tirer(a: Alea): Tirage;
}

/* ───────────────────────── Tirage ───────────────────────── */

export interface Alea {
  /** Entier entre a et b, bornes comprises. */
  entier(a: number, b: number): number;
  /** Entier non nul entre −n et n. */
  nonNul(n: number): number;
  parmi<T>(xs: readonly T[]): T;
  signe(): 1 | -1;
}

/** Suite pseudo-aléatoire déterminée par le numéro du tirage (mulberry32). */
export function alea(graine: number): Alea {
  let s = (Math.imul(graine + 1, 0x9e3779b1) ^ 0x5bd1e995) >>> 0;
  const u = (): number => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const entier = (a: number, b: number) => a + Math.floor(u() * (b - a + 1));
  return {
    entier,
    nonNul: (n) => {
      const k = entier(1, 2 * n);
      return k > n ? n - k : k;
    },
    parmi: (xs) => xs[entier(0, xs.length - 1)]!,
    signe: () => (u() < 0.5 ? 1 : -1),
  };
}

/* ───────────────────────── Calcul exact ───────────────────────── */

/** Un entier, ou un rationnel exact. */
export type N = number | Rational;

export const r = (n: number, d = 1): Rational => Q.rat(n, d);
export const q = (x: N): Rational => (typeof x === 'number' ? Q.rat(x) : x);
export const plus = (...xs: N[]): Rational => xs.reduce<Rational>((s, x) => Q.add(s, q(x)), Q.ZERO);
export const fois = (...xs: N[]): Rational => xs.reduce<Rational>((s, x) => Q.mul(s, q(x)), Q.ONE);
export const moins = (a: N, b: N): Rational => Q.sub(q(a), q(b));
export const opp = (a: N): Rational => Q.neg(q(a));
export const sur = (a: N, b: N): Rational => Q.div(q(a), q(b));
export const puiss = (a: N, n: number): Rational => Q.pow(q(a), n);
export const carre = (a: N): Rational => Q.pow(q(a), 2);
export const num = (a: N): number => Q.toNumber(q(a));
export const estNul = (a: N): boolean => Q.isZero(q(a));
export const min2 = (a: N, b: N): Rational => (Q.cmp(q(a), q(b)) <= 0 ? q(a) : q(b));
/** Plus petit entier supérieur ou égal. */
export const plafond = (a: N): number => {
  const x = q(a);
  return -Number(-x.n / x.d - (-x.n % x.d < 0n ? 1n : 0n));
};
/** Plus grand entier inférieur ou égal. */
export const plancher = (a: N): number => -plafond(opp(a));

/** Polynômes en une variable, coefficients par degré croissant. */
export type Poly = Rational[];
export const poly = (...c: N[]): Poly => c.map(q);
export const pPlus = (a: Poly, b: Poly): Poly => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => plus(a[i] ?? 0, b[i] ?? 0));
export const pFois = (a: Poly, b: Poly): Poly => {
  const out: Rational[] = Array.from({ length: a.length + b.length - 1 }, () => Q.ZERO);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] = plus(out[i + j]!, fois(x, y)))));
  return out;
};
export const pDerive = (a: Poly): Poly => (a.length < 2 ? [Q.ZERO] : a.slice(1).map((c, i) => fois(c, i + 1)));
export const pEn = (a: Poly, x: N): Rational => a.reduceRight<Rational>((s, c) => plus(fois(s, x), c), Q.ZERO);
/** Intégrale exacte entre a et b. */
export const pIntegre = (p: Poly, a: N, b: N): Rational => {
  const F: Poly = [Q.ZERO, ...p.map((c, i) => sur(c, i + 1))];
  return moins(pEn(F, b), pEn(F, a));
};

/* ───────────────────────── Écriture ───────────────────────── */

/** Un nombre, en LaTeX. */
export function tex(x: N): string {
  const v = q(x);
  if (v.d === 1n) return v.n.toString();
  return `${v.n < 0n ? '-' : ''}\\frac{${v.n < 0n ? -v.n : v.n}}{${v.d}}`;
}
/** Facteur d'un produit : entre parenthèses s'il est négatif. */
export const fac = (x: N): string => (Q.isNeg(q(x)) ? `(${tex(x)})` : tex(x));
/** Base d'une puissance : entre parenthèses s'il est négatif ou fractionnaire. */
export const base = (x: N): string => {
  const v = q(x);
  return v.d === 1n && v.n >= 0n ? tex(v) : v.d === 1n ? `(${tex(v)})` : `\\big(${tex(v)}\\big)`;
};
export const vec = (xs: readonly N[]): string => `\\left(${xs.map(tex).join(',\\,')}\\right)`;
export const mat = (rows: readonly (readonly N[])[]): string => `\\begin{pmatrix}${rows.map((l) => l.map(tex).join('&')).join('\\\\')}\\end{pmatrix}`;

type Termes = readonly (readonly [N, string])[];

/** Combinaison « 3x-2y+5 » : les termes nuls disparaissent, les coefficients ±1 aussi. */
export function comb(termes: Termes): string {
  let out = '';
  for (const [c0, nom] of termes) {
    const c = q(c0);
    if (Q.isZero(c)) continue;
    const abs = Q.isNeg(c) ? Q.neg(c) : c;
    const corps = nom === '' ? tex(abs) : Q.eq(abs, Q.ONE) ? nom : `${tex(abs)}${/^[\d\\(]/.test(nom) && !/^\\(alpha|beta|xi|pi|lambda|theta|sigma|partial|delta)/.test(nom) ? '\\,' : ''}${nom}`;
    out += Q.isNeg(c) ? `-${corps}` : out ? `+${corps}` : corps;
  }
  return out || '0';
}

const puissanceTex = (x: string, n: number) => (n === 0 ? '' : n === 1 ? x : `${x}^{${n}}`);
/** Polynôme, du plus haut degré au plus bas. */
export const pTex = (p: Poly, x = 'x'): string => comb([...p].map((c, i) => [c, puissanceTex(x, i)] as const).reverse());

/** Somme écrite telle quelle, « 4-3+0 » : pour montrer un calcul. */
export const somme = (xs: readonly N[]): string => xs.map((x, i) => (i > 0 && !Q.isNeg(q(x)) ? `+${tex(x)}` : tex(x))).join('');
/** Produit scalaire développé, « 2\times3+1\times(-1) ». */
export const scalTex = (a: readonly N[], b: readonly N[]): string => a.map((x, i) => `${i > 0 ? fac(x) : tex(x)}\\times${fac(b[i]!)}`).join('+');

/** Un nombre tel qu'on le tape au clavier. */
export const src = (x: N): string => {
  const s = Q.toString(q(x));
  return /[-/]/.test(s) ? `(${s})` : s;
};
/** Combinaison telle qu'on la tape au clavier : « 4*x^2-x/3+1 ». */
export const combSrc = (termes: Termes): string => {
  let out = '';
  for (const [c0, brut] of termes) {
    const c = q(c0);
    if (Q.isZero(c)) continue;
    const abs = Q.isNeg(c) ? Q.neg(c) : c;
    const nom = brut.replace(/\^1$/, '').replace(/^\w+\^0$/, '');
    const corps = nom === '' ? Q.toString(abs) : `${abs.n === 1n ? '' : `${abs.n}*`}${nom}${abs.d === 1n ? '' : `/${abs.d}`}`;
    out += Q.isNeg(c) ? `-${corps}` : out ? `+${corps}` : corps;
  }
  return out || '0';
};
export const pSrc = (p: Poly, x = 'x'): string => combSrc([...p].map((c, i) => [c, i === 0 ? '' : `${x}^${i}`] as const).reverse());
/** e puissance un nombre, au clavier et en LaTeX : e⁰ et e¹ s'écrivent 1 et e. */
export const expSrc = (x: N): string => (Q.isZero(q(x)) ? '1' : Q.eq(q(x), Q.ONE) ? 'e' : `exp(${Q.toString(q(x))})`);
export const expTex = (x: N): string => (Q.isZero(q(x)) ? '1' : Q.eq(q(x), Q.ONE) ? 'e' : `e^{${tex(x)}}`);

/** Valeur attendue d'un contrôle rationnel. */
export const rep = (x: N): string => Q.toString(q(x));
export const reps = (xs: readonly N[]): string[] => xs.map(rep);

export const factorielle = (n: number): number => (n < 2 ? 1 : n * factorielle(n - 1));

/** « 1 intervalle », « 3 intervalles ». */
export const pluriel = (n: number, mot: string): string => `${n} ${mot}${n > 1 ? 's' : ''}`;
