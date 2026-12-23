/** Géométrie élémentaire des figures de preuve. Fonctions pures. */
export type P2 = [number, number];
export type V3 = [number, number, number];

export const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
export const add = (a: P2, b: P2, k = 1): P2 => [a[0] + k * b[0], a[1] + k * b[1]];
export const mul = (a: P2, k: number): P2 => [k * a[0], k * a[1]];
export const dot = (a: P2, b: P2): number => a[0] * b[0] + a[1] * b[1];
export const norm = (a: P2): number => Math.hypot(a[0], a[1]);
export const dist = (a: P2, b: P2): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const milieu = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
export const tourne = ([x, y]: P2, a: number): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

export const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
export const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul3 = (a: V3, k: number): V3 => [k * a[0], k * a[1], k * a[2]];
export const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const dist3 = (a: V3, b: V3): number => norm3(sub3(a, b));
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit3 = (a: V3): V3 => {
  const n = norm3(a);
  return n < 1e-12 ? [0, 0, 1] : [a[0] / n, a[1] / n, a[2] / n];
};
/** Base orthonormée du plan orthogonal à n. */
export function base2(n: V3): [V3, V3] {
  const u = unit3(n);
  const a: V3 = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e1 = unit3(cross(a, u));
  return [e1, cross(u, e1)];
}
/** Rotation d'axe u (normalisé ici) et d'angle a, appliquée à v. */
export function rotation(u: V3, a: number, v: V3): V3 {
  const k = unit3(u);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return add3(add3(mul3(v, c), cross(k, v), s), k, dot3(k, v) * (1 - c));
}

/** Hauteurs d'étiquettes ramenées à `e` au moins l'une de l'autre, sans changer d'ordre et en bougeant le moins possible. */
export function ecarter(h: readonly number[], e: number): number[] {
  const rang = h.map((_, i) => i).sort((i, j) => h[i]! - h[j]! || i - j);
  const paquets: { somme: number; n: number }[] = [];
  rang.forEach((i, k) => {
    let p = { somme: h[i]! - k * e, n: 1 };
    while (paquets.length && paquets.at(-1)!.somme / paquets.at(-1)!.n > p.somme / p.n) {
      const q = paquets.pop()!;
      p = { somme: p.somme + q.somme, n: p.n + q.n };
    }
    paquets.push(p);
  });
  const places = paquets.flatMap((p) => Array.from({ length: p.n }, () => p.somme / p.n));
  const out = [...h];
  rang.forEach((i, k) => (out[i] = places[k]! + k * e));
  return out;
}

/** Point du segment [a, b] le plus proche de x. */
export function procheSegment(x: P2, a: P2, b: P2): P2 {
  const ab = sub(b, a);
  const t = Math.min(1, Math.max(0, dot(sub(x, a), ab) / (dot(ab, ab) || 1)));
  return add(a, ab, t);
}
/** Appartenance à un polygone (bord compris à eps près). */
export function dansPolygone(x: P2, poly: readonly P2[], eps = 1e-9): boolean {
  let dedans = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (dist(x, procheSegment(x, a, b)) <= eps) return true;
    if (a[1] > x[1] !== b[1] > x[1] && x[0] < ((b[0] - a[0]) * (x[1] - a[1])) / (b[1] - a[1]) + a[0]) dedans = !dedans;
  }
  return dedans;
}
/** Point d'un polygone plein le plus proche de x. */
export function prochePolygone(x: P2, poly: readonly P2[]): P2 {
  if (dansPolygone(x, poly)) return x;
  let best: P2 = poly[0]!;
  let d = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const q = procheSegment(x, poly[i]!, poly[(i + 1) % poly.length]!);
    const e = dist(x, q);
    if (e < d) {
      d = e;
      best = q;
    }
  }
  return best;
}

/** Nombre français pour une formule LaTeX : 1,52 s'écrit 1{,}52. */
export const nb = (v: number, d = 2): string => {
  if (!Number.isFinite(v)) return v > 0 ? '+\\infty' : v < 0 ? '-\\infty' : '?';
  const r = Math.abs(v) < 0.5 * 10 ** -d ? 0 : v;
  return r.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: false }).replace(',', '{,}').replace('−', '-');
};
/** Vecteur en ligne. */
export const vec = (v: readonly number[], d = 2): string => `(${v.map((x) => nb(x, d)).join('\\,;\\,')})`;
