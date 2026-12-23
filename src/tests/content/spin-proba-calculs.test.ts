/**
 * Parcours « Géométrie spinorielle » et « Probabilités » : recalcul indépendant.
 *
 * Même règle que pour le parcours Lie (lie-calculs.test.ts) : chaque contrôle fermé des
 * modules est recalculé par une méthode distincte de celle du texte (matrices complexes
 * explicites, plongements et différences finies, tir sur une équation différentielle,
 * quadrature d'une densité, énumération). Un contrôle sans recalcul fait échouer le test.
 * Une seconde série vérifie numériquement les identités que les démonstrations utilisent :
 * formule de Green, formule de Reilly, Lichnerowicz avec K, identité modifiée de l'article.
 */
import { describe, expect, it } from 'vitest';
import { THEOREM_MODULES } from '@/content';
import { THEOREM_CATALOG, WORLDS } from '@/content/catalog';
import type { ClosedCheckData } from '@/content/schema';
import { parseRational, toNumber } from '@/core/math/rational';

const TOL = 1e-7;
type Vec = number[];
type C = [number, number];
type CV = C[];
type CM = C[][];

/* ───────────────────── Outils : complexes, matrices, dérivées, quadratures ───────────────────── */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261222);
const al = () => rnd() * 2 - 1;

const c = (re: number, im = 0): C => [re, im];
const cadd = (a: C, b: C, s = 1): C => [a[0] + s * b[0], a[1] + s * b[1]];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const conj = (a: C): C => [a[0], -a[1]];
const I: C = [0, 1];

const vadd = (a: CV, b: CV, s = 1): CV => a.map((x, i) => cadd(x, b[i]!, s));
const vscale = (a: CV, s: C): CV => a.map((x) => cmul(x, s));
/** Produit hermitien ⟨a,b⟩ = Σ a conj(b), linéaire à gauche. */
const herm = (a: CV, b: CV): C => a.reduce<C>((s, x, i) => cadd(s, cmul(x, conj(b[i]!))), c(0));
const norm2 = (a: CV): number => herm(a, a)[0];
const act = (M: CM, v: CV): CV => M.map((r) => r.reduce<C>((s, x, i) => cadd(s, cmul(x, v[i]!)), c(0)));
const prod = (A: CM, B: CM): CM => A.map((r) => B[0]!.map((_, j) => r.reduce<C>((s, x, k) => cadd(s, cmul(x, B[k]![j]!)), c(0))));
const lin = (A: CM, B: CM, s: C = c(1)): CM => A.map((r, i) => r.map((x, j) => cadd(x, cmul(s, B[i]![j]!))));
const mscale = (A: CM, s: C): CM => A.map((r) => r.map((x) => cmul(x, s)));
const id = (n: number): CM => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => c(i === j ? 1 : 0)));
const kron = (A: CM, B: CM): CM => A.flatMap((ra) => B.map((rb) => ra.flatMap((a) => rb.map((b) => cmul(a, b)))));
const dist = (A: CM, B: CM): number => Math.hypot(...A.flatMap((r, i) => r.flatMap((x, j) => [x[0] - B[i]![j]![0], x[1] - B[i]![j]![1]])));
const tr = (A: CM): C => A.reduce<C>((s, r, i) => cadd(s, r[i]!), c(0));

const S1: CM = [[c(0), c(1)], [c(1), c(0)]];
const S2: CM = [[c(0), c(0, -1)], [c(0, 1), c(0)]];
const S3: CM = [[c(1), c(0)], [c(0), c(-1)]];
/** Vecteurs de R³ sur C² : e_j = iσ_j. */
const E3 = [S1, S2, S3].map((s) => mscale(s, I));
const E2 = E3.slice(0, 2);
/** Vecteurs de R⁵ (donc de R⁴) sur C⁴, construits par produits tensoriels. */
const E5 = [kron(S1, id(2)), kron(S2, id(2)), kron(S3, S1), kron(S3, S2), kron(S3, S3)].map((s) => mscale(s, I));
/** Vecteurs de R³ sur C⁴ et involution τ qui anticommute avec eux. */
const E3T = [S1, S2, S3].map((s) => mscale(kron(s, S1), I));
const TAU = kron(id(2), S3);
const vec = (E: CM[], v: Vec): CM => v.reduce<CM>((M, x, i) => lin(M, E[i]!, c(x)), mscale(E[0]!, c(0)));

/** Dérivée centrée d'ordre 4. */
const d = (f: (t: number) => number, t: number, h = 1e-3): number => (8 * (f(t + h) - f(t - h)) - (f(t + 2 * h) - f(t - 2 * h))) / (12 * h);
const shift = (x: Vec, i: number, h: number): Vec => x.map((v, k) => (k === i ? v + h : v));
const pd = (f: (x: Vec) => number, x: Vec, i: number, h = 1e-3) => d((t) => f(shift(x, i, t)), 0, h);
type SpinorField = (x: Vec) => CV;
const dSpin = (f: SpinorField, x: Vec, i: number, h = 1e-3): CV => {
  const at = (t: number) => f(shift(x, i, t));
  const a = vadd(at(h), at(-h), -1);
  const b = vadd(at(2 * h), at(-2 * h), -1);
  return vscale(vadd(vscale(a, c(8)), b, -1), c(1 / (12 * h)));
};
/** Opérateur de Dirac plat D = Σ e_i ∂_i. */
const dirac = (E: CM[], f: SpinorField, n: number): SpinorField => (x) => {
  let s = act(E[0]!, dSpin(f, x, 0));
  for (let i = 1; i < n; i++) s = vadd(s, act(E[i]!, dSpin(f, x, i)));
  return s;
};

/** Nœuds et poids de Gauss–Legendre sur [a,b]. */
function gauss(n: number, a: number, b: number): { x: number; w: number }[] {
  const out: { x: number; w: number }[] = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos((Math.PI * (i - 0.25)) / (n + 0.5));
    let dp = 0;
    for (let k = 0; k < 60; k++) {
      let p1 = 1;
      let p2 = 0;
      for (let j = 1; j <= n; j++) [p1, p2] = [((2 * j - 1) * z * p1 - (j - 1) * p2) / j, p1];
      dp = (n * (z * p1 - p2)) / (z * z - 1);
      const dz = p1 / dp;
      z -= dz;
      if (Math.abs(dz) < 1e-15) break;
    }
    out.push({ x: (a + b) / 2 + ((b - a) / 2) * z, w: (b - a) / ((1 - z * z) * dp * dp) });
  }
  return out;
}
const quad = (f: (x: number) => number, a: number, b: number, n = 60): number => gauss(n, a, b).reduce((s, g) => s + g.w * f(g.x), 0);
const tours = (n: number) => Array.from({ length: n }, (_, k) => (2 * Math.PI * k) / n);

interface Point { x: Vec; w: number }
const disque = (r: number): Point[] => gauss(10, 0, r).flatMap((g) => tours(24).map((t) => ({ x: [g.x * Math.cos(t), g.x * Math.sin(t)], w: (g.w * g.x * 2 * Math.PI) / 24 })));
const cercle = (r: number): Point[] => tours(24).map((t) => ({ x: [r * Math.cos(t), r * Math.sin(t)], w: (2 * Math.PI * r) / 24 }));
const sphere = (r: number): Point[] =>
  gauss(8, -1, 1).flatMap((g) => tours(16).map((t) => {
    const s = Math.sqrt(1 - g.x * g.x);
    return { x: [r * s * Math.cos(t), r * s * Math.sin(t), r * g.x], w: (g.w * r * r * 2 * Math.PI) / 16 };
  }));
const boule = (r: number): Point[] => gauss(7, 0, r).flatMap((g) => sphere(1).map((p) => ({ x: p.x.map((v) => v * g.x), w: p.w * g.w * g.x * g.x })));
const integrer = (pts: Point[], f: (x: Vec) => number) => pts.reduce((s, p) => s + p.w * f(p.x), 0);

/** Divergence du champ de normales x/|x| (ou de son opposé) : c'est la courbure moyenne. */
const divNormale = (x: Vec, signe = 1) => x.reduce((s, _, i) => s + pd((y) => (signe * y[i]!) / Math.hypot(...y), x, i), 0);
const direction = (n: number, r: number): Vec => {
  const v = Array.from({ length: n }, al);
  const m = Math.hypot(...v);
  return v.map((x) => (x * r) / m);
};

/** Base orthonormée de l'orthogonal de ν (Gram–Schmidt sur la base canonique). */
function tangents(nu: Vec): Vec[] {
  const out: Vec[] = [];
  for (let i = 0; i < nu.length && out.length < nu.length - 1; i++) {
    let v: Vec = nu.map((_, k) => (k === i ? 1 : 0));
    for (const u of [nu, ...out]) {
      const s = u.reduce((a, x, k) => a + x * v[k]!, 0);
      v = v.map((x, k) => x - s * u[k]!);
    }
    const m = Math.hypot(...v);
    if (m > 1e-3) out.push(v.map((x) => x / m));
  }
  return out;
}
/**
 * Opérateur de Dirac du bord de la boule de rayon r, écrit avec la connexion du bord :
 * 𝒟ψ = Σ_a ν·e_a·(∂_{e_a}ψ + ½ S(e_a)·ν·ψ), S = Id / r.
 */
function diracBord(E: CM[], f: SpinorField, x: Vec, r: number): CV {
  const nu = x.map((v) => v / r);
  const N = vec(E, nu);
  let out: CV = f(x).map(() => c(0));
  for (const e of tangents(nu)) {
    const A = vec(E, e);
    let der: CV = f(x).map(() => c(0));
    e.forEach((ei, i) => { der = vadd(der, vscale(dSpin(f, x, i), c(ei))); });
    const sigma = vadd(der, act(A, act(N, f(x))), 1 / (2 * r));
    out = vadd(out, act(N, act(A, sigma)));
  }
  return out;
}
/** Valeur propre portée par un spineur constant sur la sphère de rayon r de Rⁿ. */
function valeurPropreConstante(n: number, r: number): number {
  const E = n <= 3 ? E3.slice(0, n) : E5.slice(0, n);
  const psi: CV = E[0]!.map(() => c(al(), al()));
  const x = direction(n, r);
  const Dpsi = diracBord(E, () => psi, x, r);
  const q = herm(Dpsi, psi);
  const lambda = q[0] / norm2(psi);
  expect(Math.hypot(...vadd(Dpsi, vscale(psi, c(lambda)), -1).flat())).toBeLessThan(TOL);
  return lambda;
}

/** Première valeur propre de i d/ds de signe donné, par tir : intégrer ψ' = −iλψ, chercher ψ(L) = εψ(0). */
function tir(L: number, eps: 1 | -1, signe: 1 | -1): number {
  const fin = (lambda: number): C => {
    const N = 1500;
    const h = L / N;
    let y: C = [1, 0];
    const f = (z: C): C => cmul([0, -lambda], z);
    for (let k = 0; k < N; k++) {
      const k1 = f(y);
      const k2 = f(cadd(y, k1, h / 2));
      const k3 = f(cadd(y, k2, h / 2));
      const k4 = f(cadd(y, k3, h));
      y = [y[0] + (h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6, y[1] + (h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6];
    }
    return [y[0] * eps, y[1] * eps];
  };
  const pas = 0.3 / L;
  for (let a = pas; a < 60 / L; a += pas) {
    let lo = a;
    let hi = a + pas;
    const g = (l: number) => fin(signe * l)[1];
    let glo = g(lo);
    if (glo * g(hi) > 0) continue;
    for (let k = 0; k < 60; k++) {
      const m = (lo + hi) / 2;
      const gm = g(m);
      if (glo * gm <= 0) hi = m;
      else [lo, glo] = [m, gm];
    }
    const l = (lo + hi) / 2;
    if (fin(signe * l)[0] > 0) return signe * l;
  }
  throw new Error('aucune valeur propre trouvée');
}

/** Symboles de Christoffel par le plongement : ⟨∂_i∂_jF, ∂_lF⟩ = Γ^k_ij g_kl. */
function christoffel(F: (u: Vec) => Vec, u: Vec, i: number, j: number): Vec {
  const comp = F(u).length;
  const D1 = (a: number, w: Vec): Vec => Array.from({ length: comp }, (_, m) => pd((z) => F(z)[m]!, w, a, 1e-2));
  const Fij = Array.from({ length: comp }, (_, m) => pd((z) => D1(j, z)[m]!, u, i, 1e-2));
  const T = [D1(0, u), D1(1, u)];
  const dot = (a: Vec, b: Vec) => a.reduce((s, v, k) => s + v * b[k]!, 0);
  const g = [[dot(T[0]!, T[0]!), dot(T[0]!, T[1]!)], [dot(T[1]!, T[0]!), dot(T[1]!, T[1]!)]] as const;
  const b = [dot(Fij, T[0]!), dot(Fij, T[1]!)];
  const det = g[0][0]! * g[1][1]! - g[0][1]! * g[1][0]!;
  return [(b[0]! * g[1][1]! - b[1]! * g[0][1]!) / det, (g[0][0]! * b[1]! - g[1][0]! * b[0]!) / det];
}
const polaire = ([r, t]: Vec): Vec => [r! * Math.cos(t!), r! * Math.sin(t!)];
const spherique = ([t, p]: Vec): Vec => [Math.sin(t!) * Math.cos(p!), Math.sin(t!) * Math.sin(p!), Math.cos(t!)];
const catenoide = ([u, v]: Vec): Vec => [Math.cosh(u!) * Math.cos(v!), Math.cosh(u!) * Math.sin(v!), u!];

/** Courbures principales d'une surface paramétrée (valeurs propres de X ↦ ∇_X ν). */
function courbures(F: (u: Vec) => Vec, u: Vec): Vec {
  const T = (a: number, w: Vec): Vec => [0, 1, 2].map((m) => pd((z) => F(z)[m]!, w, a, 1e-2));
  const cross = (a: Vec, b: Vec): Vec => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
  const nu = (w: Vec): Vec => {
    const n = cross(T(0, w), T(1, w));
    const m = Math.hypot(...n);
    return n.map((x) => x / m);
  };
  const dot = (a: Vec, b: Vec) => a.reduce((s, v, k) => s + v * b[k]!, 0);
  const [a, b] = [T(0, u), T(1, u)];
  const dn = [0, 1].map((i) => [0, 1, 2].map((m) => pd((z) => nu(z)[m]!, u, i, 1e-2)));
  const g = [dot(a, a), dot(a, b), dot(b, b)];
  const h = [dot(dn[0]!, a), dot(dn[0]!, b), dot(dn[1]!, a), dot(dn[1]!, b)];
  const det = g[0]! * g[2]! - g[1]! ** 2;
  // S = h g⁻¹ : trace et déterminant suffisent.
  const t = (h[0]! * g[2]! - h[1]! * g[1]! - h[2]! * g[1]! + h[3]! * g[0]!) / det;
  const dt = (h[0]! * h[3]! - h[1]! * h[2]!) / det;
  const r = Math.sqrt(Math.max(0, t * t - 4 * dt));
  return [(t - r) / 2, (t + r) / 2];
}

/** Minimum d'une fonction unimodale sur [a,b]. */
function minimum(f: (t: number) => number, a: number, b: number): number {
  for (let k = 0; k < 200; k++) {
    const u = a + (b - a) / 3;
    const v = b - (b - a) / 3;
    if (f(u) < f(v)) b = v;
    else a = u;
  }
  return f((a + b) / 2);
}
/** Norme de H ν + P T pour la métrique de Lorentz : minimum de H ch t − P sh t. */
const normeLorentz = (H: number, P: number) => minimum((t) => H * Math.cosh(t) - P * Math.sinh(t), -8, 8);

/** Somme des mineurs principaux 2×2 : ½((tr K)² − |K|²). */
const mineurs = (K: number[][]) => K.reduce((s, r, i) => s + r.reduce((a, _, j) => (j > i ? a + K[i]![i]! * K[j]![j]! - K[i]![j]! * K[j]![i]! : a), 0), 0);

/** Valeurs propres distinctes d'une matrice hermitienne (Jacobi sur la forme réelle doublée). */
function spectre(A: CM): Vec {
  const n = A.length;
  const M = Array.from({ length: 2 * n }, (_, i) => Array.from({ length: 2 * n }, (_, j) => {
    const [re, im] = A[i % n]![j % n]!;
    return i < n === j < n ? re : i < n ? -im : im;
  }));
  for (let sweep = 0; sweep < 60; sweep++) {
    for (let p = 0; p < 2 * n; p++) {
      for (let q = p + 1; q < 2 * n; q++) {
        if (Math.abs(M[p]![q]!) < 1e-15) continue;
        const th = 0.5 * Math.atan2(2 * M[p]![q]!, M[q]![q]! - M[p]![p]!);
        const [co, si] = [Math.cos(th), Math.sin(th)];
        for (let k = 0; k < 2 * n; k++) [M[k]![p], M[k]![q]] = [co * M[k]![p]! - si * M[k]![q]!, si * M[k]![p]! + co * M[k]![q]!];
        for (let k = 0; k < 2 * n; k++) [M[p]![k], M[q]![k]] = [co * M[p]![k]! - si * M[q]![k]!, si * M[p]![k]! + co * M[q]![k]!];
      }
    }
  }
  const vals = M.map((r, i) => r[i]!).sort((a, b) => a - b);
  return vals.filter((v, i) => i === 0 || v - vals[i - 1]! > 1e-6);
}

/** Moindres carrés : coefficients de la projection de y sur l'espace engendré par les colonnes. */
function projection(cols: number[][], y: number[], p: number[]): number[] {
  const n = cols.length;
  const A = cols.map((ci) => [...cols.map((cj) => ci.reduce((s, v, k) => s + p[k]! * v * cj[k]!, 0)), ci.reduce((s, v, k) => s + p[k]! * v * y[k]!, 0)]);
  for (let i = 0; i < n; i++) {
    const piv = A.slice(i).reduce((b, r, k) => (Math.abs(r[i]!) > Math.abs(A[b]![i]!) ? i + k : b), i);
    [A[i], A[piv]] = [A[piv]!, A[i]!];
    for (let k = 0; k < n; k++) if (k !== i) {
      const f = A[k]![i]! / A[i]![i]!;
      A[k] = A[k]!.map((v, j) => v - f * A[i]![j]!);
    }
  }
  return A.map((r, i) => r[n]! / r[i]!);
}

const de = [1, 2, 3, 4, 5, 6];
const sixieme = de.map(() => 1 / 6);
const indic = (test: (x: number) => boolean) => de.map((x) => (test(x) ? 1 : 0));

/** Moyenne et variance de la loi de densité proportionnelle à f. */
function moments(f: (x: number) => number, a: number, b: number): Vec {
  const Z = quad(f, a, b, 120);
  const m = quad((x) => x * f(x), a, b, 120) / Z;
  return [m, quad((x) => (x - m) ** 2 * f(x), a, b, 120) / Z];
}

/** Spineur polynomial au hasard, de degré ≤ 2, à valeurs dans C^dim. */
function spineurAuHasard(n: number, dim: number): SpinorField {
  const mono: ((x: Vec) => number)[] = [() => 1];
  for (let i = 0; i < n; i++) {
    mono.push((x) => x[i]!);
    for (let j = i; j < n; j++) mono.push((x) => x[i]! * x[j]!);
  }
  const coef = Array.from({ length: dim }, () => mono.map(() => c(al(), al())));
  return (x) => coef.map((ligne) => ligne.reduce<C>((s, k, m) => cadd(s, k, mono[m]!(x)), c(0)));
}
const puissance = (k: number): SpinorField => ([x, y]) => {
  let z: C = [1, 0];
  for (let j = 0; j < k; j++) z = cmul(z, [x!, y!]);
  return [z, c(0)];
};
const gradient2 = (f: SpinorField, x: Vec) => x.reduce((s, _, i) => s + norm2(dSpin(f, x, i)), 0);

const RHO = Math.asinh(3 / 4);
/** Courbure moyenne de la sphère géodésique hyperbolique : dérivée logarithmique de son aire. */
const HhypSphere = d((r) => Math.log(4 * Math.PI * Math.sinh(r) ** 2), RHO);

/** Espérance de f(G) pour G gaussienne centrée de variance v. */
const gaussien = (f: (x: number) => number, v = 1): number => {
  const s = Math.sqrt(v);
  return quad((x) => (f(s * x) * Math.exp(-0.5 * x * x)) / Math.sqrt(2 * Math.PI), -14, 14, 160);
};
/** Double intégrale de min(s,t) sur [0,T]² : covariance du mouvement brownien. */
const covBrown = (T: number): number => quad((s) => quad((x) => x, 0, s, 8) + s * (T - s), 0, T, 12);
/** Variance de Σ poids(t)·accroissement : les accroissements sont indépendants. */
const varianceParAccroissements = (poids: (t: number) => number, T: number, n: number): number =>
  Array.from({ length: n }, (_, i) => poids(((i + 0.5) * T) / n) ** 2 * (T / n)).reduce((a, b) => a + b, 0);
/** Écart-type de la fréquence de piles sur n lancers, par énumération de la loi binomiale. */
const ecartFrequence = (n: number): number => {
  let logC = -n * Math.log(2);
  let v = 0;
  for (let k = 0; k <= n; k++) {
    v += Math.exp(logC) * (k / n - 0.5) ** 2;
    logC += Math.log((n - k) / (k + 1));
  }
  return Math.sqrt(v);
};
/** Marche équilibrée dans ]−a, b[ : probabilité de sortir en b et durée moyenne, par élimination de Gauss. */
const sortie = (a: number, b: number): [number, number] => {
  const n = a + b - 1;
  const resoudre = (second: number[]) => {
    const c2 = Array<number>(n).fill(0);
    const d2 = Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      const m = 1 + 0.5 * (i ? c2[i - 1]! : 0);
      c2[i] = -0.5 / m;
      d2[i] = (second[i]! + 0.5 * (i ? d2[i - 1]! : 0)) / m;
    }
    const x = Array<number>(n).fill(0);
    for (let i = n - 1; i >= 0; i--) x[i] = d2[i]! - (i < n - 1 ? c2[i]! * x[i + 1]! : 0);
    return x[a - 1]!;
  };
  return [resoudre(Array.from({ length: n }, (_, i) => (i === n - 1 ? 0.5 : 0))), resoudre(Array<number>(n).fill(1))];
};
/** Solution en temps 1 de v' = f(v), par Runge–Kutta. */
const rk = (f: (v: number) => number, v0: number, T: number, n = 4000): number => {
  let v = v0;
  const h = T / n;
  for (let i = 0; i < n; i++) {
    const k1 = f(v), k2 = f(v + (h / 2) * k1), k3 = f(v + (h / 2) * k2), k4 = f(v + h * k3);
    v += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return v;
};

/* ───────────────────── Un recalcul par contrôle ───────────────────── */

const RECOMPUTED: Record<string, () => number[]> = {
  /* Surfaces et bord */
  // Aire par tranches verticales, x = 3 sin t.
  'stokes.facile#valeur': () => [quad((t) => 2 * 2 * Math.sqrt(1 - Math.sin(t) ** 2) * 3 * Math.cos(t), -Math.PI / 2, Math.PI / 2) / Math.PI],
  // Intégrale curviligne directe.
  'stokes.facile#variant#fin': () => [tours(64).reduce((s, t) => {
    const [x, y] = [Math.cos(t), Math.sin(t)];
    return s + ((3 * x - y) * -y + (x + 4 * y) * x) * ((2 * Math.PI) / 64);
  }, 0) / Math.PI],
  // Variation d'angle le long d'un carré qui entoure l'origine.
  'ce-stokes-trou#ce': () => {
    const bord = [[1, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]] as const;
    let s = 0;
    for (let k = 0; k < 4; k++) s += quad((u) => {
      const [a, b] = [bord[k]!, bord[k + 1]!];
      const [x, y] = [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])];
      return (-y * (b[0] - a[0]) + x * (b[1] - a[1])) / (x * x + y * y);
    }, 0, 1);
    return [s / Math.PI];
  },
  'levi-civita.facile#valeur': () => [christoffel(polaire, [2, 0.7], 1, 1)[0]!, christoffel(polaire, [2, 0.7], 0, 1)[1]!],
  'levi-civita.facile#variant#fin': () => [christoffel(spherique, [Math.PI / 4, 0.3], 1, 1)[0]!, christoffel(spherique, [Math.PI / 4, 0.3], 0, 1)[1]!],
  'ce-christoffel-plat#ce': () => [christoffel(polaire, [3, -0.4], 1, 1)[0]!],
  'courbure-moyenne.facile#valeur': () => [divNormale(direction(3, 3))],
  'courbure-moyenne.facile#variant#fin': () => [divNormale(direction(5, 2))],
  'courbure-moyenne.intermediaire#col': () => courbures(catenoide, [0, 0.9]),
  'ce-courbure-normale-interieure#ce': () => [divNormale(direction(3, 1), -1)],

  /* Spineurs */
  'clifford.facile#trois': () => {
    const M = prod(prod(E3[0]!, E3[1]!), E3[2]!);
    const k = tr(M)[0] / 2;
    expect(dist(M, mscale(id(2), c(k)))).toBeLessThan(TOL);
    return [k];
  },
  'clifford.facile#variant#fin': () => {
    const v = vec(E5, Array.from({ length: 5 }, al));
    const M = E5.reduce<CM>((s, e) => lin(s, prod(prod(e, v), e)), mscale(v, c(0)));
    const k = tr(prod(M, v))[0] / tr(prod(v, v))[0];
    expect(dist(M, mscale(v, c(k)))).toBeLessThan(TOL);
    return [k];
  },
  'clifford.difficile#exemple': () => {
    const g = prod(E3[1]!, E3[0]!);
    const inv = prod(E3[0]!, E3[1]!);
    expect(dist(prod(g, inv), id(2))).toBeLessThan(TOL);
    const M = prod(prod(g, E3[0]!), inv);
    return [0, 1].map((j) => tr(prod(M, E3[j]!))[0] / -2);
  },
  'ce-clifford-commute#ce': () => {
    const M = prod(E3[0]!, E3[1]!);
    return [tr(prod(M, M))[0] / 2];
  },
  'dirac-cercle.facile#valeur': () => [tir(4 * Math.PI, 1, 1), tir(4 * Math.PI, -1, 1)],
  'dirac-cercle.facile#variant#fin': () => [tir((2 * Math.PI) / 3, -1, 1), tir((2 * Math.PI) / 3, -1, -1)],
  'dirac-cercle.intermediaire#valeur': () => [valeurPropreConstante(2, 3)],
  'ce-dirac-cercle-domaine#ce': () => {
    // ⟨Dψ,φ⟩ − ⟨ψ,Dφ⟩ avec ψ = s, φ = 1 : partie imaginaire de ∫ iψ'.
    return [quad((s) => d((t) => t, s), 0, 1)];
  },
  'lichnerowicz.facile#valeur': () => {
    const psi: SpinorField = ([x, y]) => [c(x! ** 2 + 3 * y! ** 2), c(0)];
    const v = dirac(E2, dirac(E2, psi, 2), 2)([0.3, -0.8]);
    expect(Math.hypot(v[0]![1], ...v[1]!)).toBeLessThan(1e-6);
    return [v[0]![0]];
  },
  // R = 2 × produit des courbures principales de la sphère unité, puis λ² ≥ R/4.
  'lichnerowicz.facile#variant#fin': () => {
    const [a, b] = courbures(spherique, [1.1, 0.4]);
    return [(2 * a! * b!) / 4];
  },
  'ce-lichnerowicz-racine#ce': () => {
    const psi: SpinorField = ([x]) => [[Math.cos(2 * x!), Math.sin(2 * x!)], [Math.cos(2 * x!), Math.sin(2 * x!)]];
    const x = [0.37, 0.2];
    const Dpsi = dirac(E2, psi, 2)(x);
    const l = herm(Dpsi, psi(x));
    expect(Math.abs(l[1])).toBeLessThan(TOL);
    return [l[0] / norm2(psi(x))];
  },

  /* Dirac sur un domaine à bord */
  'conditions-bord.facile#P': () => {
    const P = mscale(lin(id(2), prod(E2[1]!, S3)), c(0.5));
    expect(dist(prod(P, P), P)).toBeLessThan(TOL);
    P.flat().forEach((z) => expect(Math.abs(z[1])).toBeLessThan(TOL));
    return P.flat().map((z) => z[0]);
  },
  // Le rang d'un projecteur est le nombre de ses valeurs propres égales à 1.
  'conditions-bord.facile#variant#fin': () => {
    const P = mscale(lin(id(2), prod(E2[0]!, S3)), c(0.5));
    const vals = spectre(P);
    expect(vals).toHaveLength(2);
    expect(Math.abs(vals[0]!) + Math.abs(vals[1]! - 1)).toBeLessThan(TOL);
    return [1];
  },
  'ce-bord-trop#ce': () => {
    // iψ' = i avec ψ(0) = 0 : on avance ψ par pas égaux.
    let psi: C = [0, 0];
    for (let k = 0; k < 100; k++) psi = cadd(psi, cmul(I, [0, -1]), 1 / 100);
    return [psi[0]];
  },
  'reilly-spinorielle.facile#valeur': () => [integrer(disque(1), (x) => gradient2(puissance(3), x)) / Math.PI],
  'reilly-spinorielle.facile#variant#fin': () => [integrer(disque(2), (x) => gradient2(puissance(2), x)) / Math.PI],
  'reilly-spinorielle.intermediaire#boule': () => [valeurPropreConstante(4, 2)],
  'ce-reilly-constant#ce': () => [valeurPropreConstante(3, 4)],
  'borne-bord.facile#min': () => [2 * valeurPropreConstante(3, 3)],
  'borne-bord.facile#variant#fin': () => [2 * valeurPropreConstante(4, 2)],
  'ce-borne-hyperbolique#ce': () => [HhypSphere / 2 - valeurPropreConstante(3, Math.sinh(RHO))],

  /* Lire un article */
  'donnees-initiales.facile#valeur': () => [2 / 2 + mineurs([[1, 0, 0], [0, 1, 0], [0, 0, 1]])],
  'donnees-initiales.facile#variant#fin': () => [-6 / 2 + mineurs([[1, 0, 0], [0, 1, 0], [0, 0, 1]])],
  'donnees-initiales.intermediaire#valeur': () => spectre(mscale(lin(mscale(id(4), c(5)), prod(vec(E3T, [3, 4, 0]), TAU)), c(0.5))),
  'ce-dominante-R#ce': () => [mineurs([[2, 0, 0], [0, -2, 0], [0, 0, 0]])],
  'raulot.facile#norme': () => [normeLorentz(5 / 4, 3 / 4)],
  'raulot.facile#variant#fin': () => [2 * valeurPropreConstante(3, 3)],
  'raulot.intermediaire#valeur': () => [HhypSphere, normeLorentz(HhypSphere, 2), valeurPropreConstante(3, Math.sinh(RHO))],
  'ce-raulot-H#ce': () => [HhypSphere / 2 - valeurPropreConstante(3, Math.sinh(RHO))],

  /* Probabilités par la mesure */
  'esperance-conditionnelle.facile#valeurs': () => projection([indic((x) => x % 2 === 1), indic((x) => x % 2 === 0)], de, sixieme),
  'esperance-conditionnelle.facile#variant#fin': () => projection([indic((x) => x <= 2), indic((x) => x > 2)], de, sixieme),
  'esperance-conditionnelle.intermediaire#de': () => {
    const [a, b] = projection([indic((x) => x % 2 === 1), indic((x) => x % 2 === 0)], de, sixieme);
    const m = de.map((x) => (x % 2 ? a! : b!));
    const E = (f: (i: number) => number) => de.reduce((s, _, i) => s + f(i) / 6, 0);
    const mu = E((i) => de[i]!);
    return [E((i) => (de[i]! - m[i]!) ** 2), E((i) => (m[i]! - mu) ** 2)];
  },
  'ce-conditionnelle-affine#ce': () => {
    const Y = [-1, 0, 1];
    const p = [1 / 3, 1 / 3, 1 / 3];
    const X = Y.map((y) => y * y);
    const [b, a] = projection([[1, 1, 1], Y], X, p);
    return [Y.reduce((s, y, i) => s + p[i]! * (X[i]! - b! - a! * y) ** 2, 0)];
  },
  'grands-nombres.facile#n': () => {
    let n = 1;
    while (0.25 / n / 0.1 ** 2 > 0.05 * (1 + 1e-12)) n++;
    return [n];
  },
  'grands-nombres.facile#variant#fin': () => {
    let n = 1;
    while (0.25 / n / 0.05 ** 2 > 0.05 * (1 + 1e-12)) n++;
    return [n];
  },
  'grands-nombres.difficile#variant-closed#0': () => {
    let s = 0;
    for (let m = 0; m < 16; m++) s += [0, 1, 2, 3].reduce((a, k) => a + ((m >> k) & 1 ? 1 : -1), 0) ** 4 / 16;
    return [s];
  },
  // X₁ = ±2, recopié dix fois.
  'ce-grands-nombres-dependance#ce': () => [[-2, 2].reduce((s, x) => s + (Array.from({ length: 10 }, () => x).reduce((a, v) => a + v, 0) / 10) ** 2 / 2, 0)],
  // Densité du couple, restreinte à la droite y = 5 puis renormalisée.
  'vecteurs-gaussiens.facile#valeurs': () => {
    const [A, B, K] = [5, 4, 2];
    const det = A * B - K * K;
    return moments((x) => Math.exp(-0.5 * ((B * (x - 1) ** 2 - 2 * K * (x - 1) * (5 - 3) + A * (5 - 3) ** 2) / det)), 2 - 20, 2 + 20);
  },
  // Loi de départ × vraisemblance de la mesure.
  'vecteurs-gaussiens.facile#variant#fin': () => moments((w) => Math.exp(-0.5 * w * w) * Math.exp((-0.5 * (2 - w) ** 2) / 0.25), 1.6 - 6, 1.6 + 6),
  'ce-gaussien-signe#ce': () => {
    const f = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
    const E = (k: number) => quad((x) => x ** k * f(x), -14, 14, 160);
    return [E(4) - E(2) ** 2];
  },

  /* Martingales et mouvement brownien */
  'theoreme-central-limite.facile#ecart': () => [ecartFrequence(400)],
  'theoreme-central-limite.facile#variant#ecart': () => [ecartFrequence(1600)],
  // Fonction caractéristique de la loi de Cauchy en 1/100, par quadrature sur 1000 périodes et queue explicite.
  'ce-tcl-cauchy#ce': () => {
    const s = 1 / 100;
    const h = (y: number) => (1 - Math.cos(y)) / (s * s + y * y);
    let I = quad(h, 0, 0.02, 40) + quad(h, 0.02, 0.2, 40) + quad(h, 0.2, 2 * Math.PI, 40);
    for (let k = 1; k < 1000; k++) I += quad(h, 2 * Math.PI * k, 2 * Math.PI * (k + 1), 24);
    const Y = 2 * Math.PI * 1000;
    I += (Math.PI / 2 - Math.atan(Y / s)) / s - 2 / Y ** 3;
    return [-100 * Math.log(1 - ((2 * s) / Math.PI) * I)];
  },
  'arret-martingales.facile#p': () => [sortie(3, 7)[0]],
  'arret-martingales.facile#duree': () => [sortie(3, 7)[1]],
  'arret-martingales.facile#variant#fin': () => sortie(4, 6),
  'arret-martingales.difficile#variant-closed#0': () => [(4 * 100 ** 2 * ecartFrequence(100) ** 2) / 40 ** 2],
  // Marche tuée en 1 : position moyenne au moment de l'arrêt, sachant qu'il a eu lieu avant 400 pas.
  'ce-arret-premier-passage#ce': () => {
    let loi = new Map<number, number>([[0, 1]]);
    let [masse, moment] = [0, 0];
    for (let n = 0; n < 400; n++) {
      const suite = new Map<number, number>();
      for (const [x, q] of loi) for (const pas of [-1, 1]) {
        if (x + pas === 1) { masse += q / 2; moment += (q / 2) * (x + pas); } else suite.set(x + pas, (suite.get(x + pas) ?? 0) + q / 2);
      }
      loi = suite;
    }
    return [moment / masse];
  },
  'variation-brownienne.facile#var': () => [varianceParAccroissements((x) => (x < 1 ? 2 : 1), 3, 300)],
  'variation-brownienne.facile#variant#fin': () => [varianceParAccroissements((x) => (x < 2 ? 2 : 1), 5, 500)],
  'ce-variation-lisse#ce': () => [Array.from({ length: 100 }, (_, i) => ((i + 1) / 100 - i / 100) ** 2).reduce((a, b) => a + b, 0)],

  /* Calcul d'Itô */
  // I = 2B₂ − ∫B et J = (B₂² − 2)/2 : lois du mouvement brownien, sans l'isométrie.
  'isometrie-ito.facile#valeurs': () => [
    4 * 2 - 2 * 2 * quad((s) => s, 0, 2) + covBrown(2),
    gaussien((x) => ((x * x - 2) / 2) ** 2, 2),
    gaussien((x) => x * ((x * x - 2) / 2), 2),
  ],
  // ∫(1−s)dB = ∫B, et ∫B²dB = B₁³/3 − ∫B.
  'isometrie-ito.facile#variant#fin': () => [covBrown(1), gaussien((x) => x ** 6) / 9 - (2 / 3) * quad((s) => 3 * s, 0, 1) + covBrown(1)],
  'ce-ito-droite#ce': () => [Array.from({ length: 50 }, (_, i) => (i + 1) / 50 - Math.min((i + 1) / 50, i / 50)).reduce((a, b) => a + b, 0)],
  'formule-ito.facile#fin': () => [gaussien((x) => x ** 4, 2)],
  'formule-ito.facile#variant#fin': () => [gaussien((x) => x ** 6, 2)],
  'formule-ito.intermediaire#variant-closed#0': () => [covBrown(1)],
  // E ln X d'une loi log-normale, à partir de ses deux premiers moments (deux équations ordinaires).
  'formule-ito.difficile#taux': () => {
    const [mu, sigma] = [0.1, 0.2];
    return [2 * Math.log(rk((v) => mu * v, 1, 1)) - 0.5 * Math.log(rk((v) => (2 * mu + sigma * sigma) * v, 1, 1))];
  },
  'formule-ito.difficile#variant-closed#0': () => [rk((v) => 1 - 4 * v, 0, 8)],
  'ce-ito-carre#ce': () => [gaussien((x) => (x * x) / 2, 2)],
  'girsanov.facile#valeurs': () => {
    const [m, v] = moments((x) => Math.exp(2 * x - 2 - 0.5 * x * x), 2 - 12, 2 + 12);
    return [m!, v! + m! * m!];
  },
  'girsanov.facile#variant#fin': () => {
    const [m, v] = moments((x) => Math.exp(-0.5 * x - 0.5 - (x * x) / 8), -2 - 24, -2 + 24);
    return [m!, v! + m! * m!];
  },
  'ce-girsanov-amplitude#ce': () => [32 * gaussien((x) => (2 * x) ** 2, 1 / 32)],
  'feynman-kac.facile#val': () => [gaussien((g) => (2 + g) ** 2, 2)],
  'feynman-kac.facile#variant#fin': () => [gaussien((g) => (2 + g) ** 3, 2)],
  // ½u″ = −1 aux différences finies : même système que la marche équilibrée.
  'feynman-kac.intermediaire#variant-closed#0': () => [sortie(30, 70)[1] / 100],
  // ln E exp(−∫X), pour ∫X gaussienne de moyenne 2x + 1 et de variance ∬min.
  'feynman-kac.difficile#valeurs': () => {
    const F = (x: number) => Math.log(gaussien((g) => Math.exp(-(2 * x + quad((s) => 0.5 * s, 0, 2) + g)), covBrown(2)));
    return [F(0) - F(1), F(0)];
  },
  'ce-fk-convexite#ce': () => [Math.log(gaussien((g) => Math.exp(-3 - g), 2))],
};

/* ───────────────────── Collecte des contrôles ───────────────────── */

interface Found { key: string; check: ClosedCheckData }

function controles(): Found[] {
  const mondes = new Set(WORLDS.filter((w) => w.track === 'spin' || w.track === 'proba').map((w) => w.n));
  const ids = new Set(THEOREM_CATALOG.filter((e) => mondes.has(e.world)).map((e) => e.id));
  const out: Found[] = [];
  for (const m of THEOREM_MODULES) {
    if (!ids.has(m.theorem.id)) continue;
    for (const e of m.exercises) {
      for (const n of e.proof.nodes) if (n.check) out.push({ key: `${e.id}#${n.id}`, check: n.check });
      (e.closedChecks ?? []).forEach((k, i) => out.push({ key: `${e.id}#closed#${i}`, check: k }));
      for (const n of e.variant.proof?.nodes ?? []) if (n.check) out.push({ key: `${e.id}#variant#${n.id}`, check: n.check });
      (e.variant.closedChecks ?? []).forEach((k, i) => out.push({ key: `${e.id}#variant-closed#${i}`, check: k }));
    }
    for (const k of m.counterexamples) out.push({ key: `${k.id}#ce`, check: k.check });
  }
  return out;
}
const num = (s: string): number => {
  const r = parseRational(s);
  if (!r) throw new Error(`Valeur attendue illisible : ${s}`);
  return toNumber(r);
};

describe('Géométrie spinorielle et probabilités : recalcul indépendant des contrôles fermés', () => {
  const found = controles();

  it('chaque contrôle a son recalcul, et chaque résultat porte un contrôle', () => {
    expect(new Set(found.filter((f) => !f.key.startsWith('ce-')).map((f) => f.key.split('.')[0])).size).toBe(21);
    expect(found.map((f) => f.key).sort()).toEqual(Object.keys(RECOMPUTED).sort());
  });

  it.each(found.map((f) => [f.key, f] as const))('%s', (key, f) => {
    const values = RECOMPUTED[key]!();
    const attendu = f.check.kind === 'rational' ? [f.check.expected] : f.check.kind === 'rational-vector' ? f.check.expected : null;
    expect(attendu, `${key} : type de contrôle non prévu`).not.toBeNull();
    expect(values).toHaveLength(attendu!.length);
    attendu!.forEach((e, i) => expect(Math.abs(values[i]! - num(e)), `${key}[${i}] = ${values[i]}`).toBeLessThan(TOL));
  });
});

/* ───────────────────── Identités utilisées par les démonstrations ───────────────────── */

describe('Identités des démonstrations, vérifiées sur des exemples au hasard', () => {
  it('relations de Clifford et signe de e₁e₂', () => {
    for (const E of [E3, E5, E3T]) {
      E.forEach((a, i) => E.forEach((b, j) => {
        const s = lin(prod(a, b), prod(b, a));
        expect(dist(s, mscale(id(a.length), c(i === j ? -2 : 0)))).toBeLessThan(1e-12);
      }));
    }
    expect(dist(prod(E3[0]!, E3[1]!), mscale(E3[2]!, c(-1)))).toBeLessThan(1e-12);
    E3T.forEach((e) => expect(dist(prod(e, TAU), mscale(prod(TAU, e), c(-1)))).toBeLessThan(1e-12));
  });

  it('formule de Green : ∫⟨Dψ,φ⟩ − ⟨ψ,Dφ⟩ = ∫⟨ν·ψ,φ⟩ sur le disque', () => {
    const [psi, phi] = [spineurAuHasard(2, 2), spineurAuHasard(2, 2)];
    for (const part of [0, 1] as const) {
      const gauche = integrer(disque(1.3), (x) => cadd(herm(dirac(E2, psi, 2)(x), phi(x)), herm(psi(x), dirac(E2, phi, 2)(x)), -1)[part]);
      const droite = integrer(cercle(1.3), (x) => herm(act(vec(E2, x.map((v) => v / 1.3)), psi(x)), phi(x))[part]);
      expect(gauche).toBeCloseTo(droite, 6);
    }
  });

  it('𝒟ψ = ν·Dψ + ∇_νψ + (H/2)ψ, et 𝒟 anticommute avec ν', () => {
    for (const [n, E, r] of [[2, E2, 0.8], [3, E3, 1.7]] as const) {
      const psi = spineurAuHasard(n, 2);
      const x = direction(n, r);
      const nu = x.map((v) => v / r);
      let normal: CV = [c(0), c(0)];
      nu.forEach((v, i) => { normal = vadd(normal, vscale(dSpin(psi, x, i), c(v))); });
      const droite = vadd(vadd(act(vec([...E], nu), dirac([...E], psi, n)(x)), normal), psi(x), (n - 1) / r / 2);
      expect(Math.hypot(...vadd(diracBord([...E], psi, x, r), droite, -1).flat())).toBeLessThan(1e-8);
      const nuPsi: SpinorField = (y) => act(vec([...E], y.map((v) => v / Math.hypot(...y))), psi(y));
      const echange = vadd(diracBord([...E], nuPsi, x, r), act(vec([...E], nu), diracBord([...E], psi, x, r)));
      expect(Math.hypot(...echange.flat())).toBeLessThan(1e-8);
    }
  });

  it('formule de Reilly spinorielle sur le disque et sur la boule', () => {
    for (const [n, E, r, dedans, bord] of [[2, E2, 1.2, disque(1.2), cercle(1.2)], [3, E3, 0.9, boule(0.9), sphere(0.9)]] as const) {
      const psi = spineurAuHasard(n, 2);
      const gauche = integrer(dedans, (x) => gradient2(psi, x) - norm2(dirac([...E], psi, n)(x)));
      const droite = integrer(bord, (x) => herm(diracBord([...E], psi, x, r), psi(x))[0] - ((n - 1) / r / 2) * norm2(psi(x)));
      expect(gauche).toBeCloseTo(droite, 6);
    }
  });

  it('identité modifiée par un champ X (théorème 4 de l’article, cas compact)', () => {
    const psi = spineurAuHasard(2, 2);
    const k = Array.from({ length: 6 }, al);
    const X = ([x, y]: Vec): Vec => [k[0]! + k[1]! * x! + k[2]! * x! * y!, k[3]! + k[4]! * y! + k[5]! * x! * x!];
    const div = (x: Vec) => pd((z) => X(z)[0]!, x, 0) + pd((z) => X(z)[1]!, x, 1);
    const dedans = integrer(disque(1), (x) => {
      const v = X(x);
      const E = -2 * (v[0]! ** 2 + v[1]! ** 2) + 2 * div(x);
      const croise = v.reduce((s, vi, i) => s + norm2(vadd(dSpin(psi, x, i), psi(x), vi)), 0);
      return 0.5 * gradient2(psi, x) + 0.5 * croise + 0.25 * E * norm2(psi(x)) - norm2(dirac(E2, psi, 2)(x));
    });
    const bord = integrer(cercle(1), (x) => {
      const eta = 1 - (X(x)[0]! * x[0]! + X(x)[1]! * x[1]!);
      return herm(diracBord(E2, psi, x, 1), psi(x))[0] - 0.5 * eta * norm2(psi(x));
    });
    expect(dedans).toBeCloseTo(bord, 6);
  });

  it('formule de Lichnerowicz avec un tenseur K variable', () => {
    const psi = spineurAuHasard(3, 4);
    const co = Array.from({ length: 6 }, () => Array.from({ length: 4 }, al));
    const idx = [[0, 1, 2], [1, 3, 4], [2, 4, 5]] as const;
    const K = (x: Vec) => idx.map((r) => r.map((m) => co[m]![0]! + co[m]![1]! * x[0]! + co[m]![2]! * x[1]! + co[m]![3]! * x[2]!));
    const Atau = (x: Vec, i: number) => mscale(prod(vec(E3T, K(x)[i]!), TAU), c(0.5));
    const nab = (f: SpinorField, i: number, signe: 1 | -1): SpinorField => (x) => vadd(vscale(dSpin(f, x, i, 1e-2), c(signe)), act(Atau(x, i), f(x)));
    const Dt = (f: SpinorField): SpinorField => (x) => [0, 1, 2].reduce<CV>((s, i) => vadd(s, act(E3T[i]!, nab(f, i, 1)(x))), f(x).map(() => c(0)));
    const x = [0.2, -0.4, 0.5];
    const k = K(x);
    const tk = (y: Vec) => K(y).reduce((s, r, i) => s + r[i]!, 0);
    const mu = 0.5 * (tk(x) ** 2 - k.flat().reduce((s, v) => s + v * v, 0));
    const J = [0, 1, 2].map((i) => [0, 1, 2].reduce((s, j) => s + pd((y) => K(y)[j]![i]!, x, j), 0) - pd(tk, x, i));
    const lap = [0, 1, 2].reduce<CV>((s, i) => vadd(s, nab(nab(psi, i, 1), i, -1)(x)), psi(x).map(() => c(0)));
    const terme = vadd(vscale(psi(x), c(mu / 2)), act(prod(vec(E3T, J), TAU), psi(x)), 0.5);
    expect(Math.hypot(...vadd(Dt(Dt(psi))(x), vadd(lap, terme), -1).flat())).toBeLessThan(1e-7);
  });

  it('caténoïde |u| ≤ 2 : aire 98,3, plus grande que celle des deux disques, 88,9', () => {
    const aire = 2 * Math.PI * quad((u) => {
      const Fu = Math.hypot(Math.sinh(u), 1);
      return Fu * Math.cosh(u);
    }, -2, 2);
    expect(aire).toBeCloseTo(Math.PI * (4 + Math.sinh(4)), 8);
    expect(aire.toFixed(1)).toBe('98.3');
    expect((2 * Math.PI * Math.cosh(2) ** 2).toFixed(1)).toBe('88.9');
  });

  it('règle de la tour sans inclusion des tribus : le contre-exemple donne bien ¼ X₂', () => {
    const p = (a: number, b: number) => (a === b ? 3 / 8 : 1 / 8);
    const s = [-1, 1];
    const parX1 = (a: number) => s.reduce((t, b) => t + b * p(a, b), 0) / s.reduce((t, b) => t + p(a, b), 0);
    for (const b of s) {
      const v = s.reduce((t, a) => t + parX1(a) * p(a, b), 0) / s.reduce((t, a) => t + p(a, b), 0);
      expect(v).toBeCloseTo(b / 4, 12);
    }
  });

  it('moment d’ordre 4 : la formule n m₄ + 3n(n−1)σ⁴ sur une loi non symétrique', () => {
    // X = −1 (probabilité 2/3) ou 2 (probabilité 1/3) : centrée, σ² = 2, m₄ = 6.
    const n = 5;
    let e = 0;
    for (let m = 0; m < 3 ** n; m++) {
      let [s, k] = [0, m];
      for (let i = 0; i < n; i++) {
        s += k % 3 === 2 ? 2 : -1;
        k = Math.floor(k / 3);
      }
      e += s ** 4 / 3 ** n;
    }
    expect(e).toBeCloseTo(n * 6 + 3 * n * (n - 1) * 4, 9);
  });

  it('Tchebychev majore largement : la vraie probabilité pour n = 500 et p = ½', () => {
    let logC = -500 * Math.log(2);
    let proba = 0;
    for (let k = 0; k <= 500; k++) {
      if (Math.abs(k / 500 - 0.5) >= 0.1 - 1e-12) proba += Math.exp(logC);
      logC += Math.log((500 - k) / (k + 1));
    }
    expect(proba).toBeLessThan(1e-4);
  });
});
