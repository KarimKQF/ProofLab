/** Calculs des scènes guidées : matrices de rotation, lois discrètes. Fonctions pures, testées. */
export type V3 = [number, number, number];
export type M3 = [V3, V3, V3];

export const TAU = 2 * Math.PI;

/** Quaternion unitaire (w, x, y, z). */
export type Quat = [number, number, number, number];

export const quatAxe = ([x, y, z]: V3, angle: number): Quat => {
  const s = Math.sin(angle / 2);
  return [Math.cos(angle / 2), s * x, s * y, s * z];
};
export const quatMul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
/** Rotation associée : q et −q donnent la même. */
export const quatVec = ([w, x, y, z]: Quat, v: V3): V3 => {
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};

/**
 * Ceinture : au point t ∈ [0, 1] (0 : mur, 1 : boule), la rotation est
 *   γ_s(t) = R_{u(s)}(2πt) · R_e(θt − 2πt),   u(s) = cos(πs) e + sin(πs) f,
 * où e est l'axe de la ceinture et f un axe orthogonal. Pour s = 0 c'est une torsion d'angle
 * θ, pour s = 1 une torsion d'angle θ − 4π. Les deux bouts ne bougent jamais quand s varie :
 * γ_s(0) = 1 et γ_s(1) = R_e(θ), car un tour complet autour de u(s) est l'identité.
 */
export function ceinture(theta: number, s: number, t: number, e: V3 = [1, 0, 0], f: V3 = [0, 0, 1]): Quat {
  if (s === 0) return quatAxe(e, theta * t);
  const c = Math.cos(Math.PI * s);
  const d = Math.sin(Math.PI * s);
  const u: V3 = [c * e[0] + d * f[0], c * e[1] + d * f[1], c * e[2] + d * f[2]];
  return quatMul(quatAxe(u, TAU * t), quatAxe(e, (theta - TAU) * t));
}

/** Loi de la somme de n tirages indépendants de loi p sur {0, 1, …} (convolution exacte). */
export function loiSomme(p: readonly number[], n: number): number[] {
  let out = [1];
  for (let k = 0; k < n; k++) {
    const next = new Array<number>(out.length + p.length - 1).fill(0);
    out.forEach((a, i) => p.forEach((b, j) => (next[i + j]! += a * b)));
    out = next;
  }
  return out;
}
export const moyenne = (p: readonly number[]): number => p.reduce((s, x, k) => s + k * x, 0);
export const varianceDe = (p: readonly number[]): number => {
  const m = moyenne(p);
  return p.reduce((s, x, k) => s + (k - m) ** 2 * x, 0);
};
export const gauss = (x: number, m = 0, s = 1): number => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(TAU));

const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Transport parallèle autour du triangle géodésique pôle → équateur → pôle, d'ouverture φ,
 * sur la sphère de rayon 1. t ∈ [0, 3] : une unité par côté. Le long d'une géodésique, un
 * vecteur transporté garde son angle avec la tangente ; β est son angle de départ.
 */
export function transportTriangle(phi: number, beta: number, t: number): { p: V3; v: V3 } {
  const leg = Math.min(2, Math.max(0, Math.floor(t)));
  const k = Math.min(1, Math.max(0, t - leg));
  let p: V3;
  let e1: V3;
  if (leg === 0) {
    const a = (k * Math.PI) / 2;
    p = [Math.sin(a), 0, Math.cos(a)];
    e1 = [Math.cos(a), 0, -Math.sin(a)];
  } else if (leg === 1) {
    p = [Math.cos(k * phi), Math.sin(k * phi), 0];
    e1 = [0, 0, -1];
  } else {
    const a = ((1 - k) * Math.PI) / 2;
    p = [Math.cos(phi) * Math.sin(a), Math.sin(phi) * Math.sin(a), Math.cos(a)];
    e1 = [Math.cos(phi) * Math.cos(a), Math.sin(phi) * Math.cos(a), -Math.sin(a)];
  }
  const e2 = cross3(p, e1);
  return { p, v: add3([Math.cos(beta) * e1[0], Math.cos(beta) * e1[1], Math.cos(beta) * e1[2]], e2, Math.sin(beta)) };
}

/** Facteur d'aire d'un petit carré poussé de t le long de la normale : det(I + tS). */
export const facteurAire = (k1: number, k2: number, t: number): number => (1 + t * k1) * (1 + t * k2);

/** Réflexion du plan par rapport à la droite d'angle m, faite à la fraction s ∈ [0, 1]. */
export function reflechir([x, y]: readonly [number, number], m: number, s = 1): [number, number] {
  const a: [number, number] = [-Math.sin(m), Math.cos(m)];
  const d = x * a[0] + y * a[1];
  return [x - 2 * s * d * a[0], y - 2 * s * d * a[1]];
}

/** Valeurs permises de λ sur [−R, R] : λ ∈ offset + pas·ℤ. */
export function suite(offset: number, pas: number, R: number): number[] {
  const out: number[] = [];
  for (let k = Math.ceil((-R - offset) / pas - 1e-9); offset + k * pas <= R + 1e-9; k++) out.push(offset + k * pas);
  return out;
}
/** Distance de λ à la suite offset + pas·ℤ. */
export const ecartSuite = (l: number, offset: number, pas: number): number => {
  const r = (l - offset) / pas;
  return Math.abs(r - Math.round(r)) * pas;
};

/** Moyenne et écart quadratique d'une fonction sur [a, b] (règle du point milieu). */
export function moyenneSur(f: (x: number) => number, a: number, b: number, n = 400): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + ((i + 0.5) * (b - a)) / n);
  return s / n;
}
