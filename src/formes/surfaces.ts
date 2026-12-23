/** Paramétrages des surfaces du jeu (scènes guidées et galerie de formes). Formules exactes. */
import type { Carte, V3 } from './geometrie';

const { sin, cos, sinh, cosh, sqrt, tanh, PI, abs } = Math;
export const TAU = 2 * PI;

/** Sphère : u colatitude, v longitude. */
export const sphere = (r = 1): Carte => (u, v) => [r * sin(u) * cos(v), r * sin(u) * sin(v), r * cos(u)];
export const ellipsoide = (a: number, b: number, c: number): Carte => (u, v) => [a * sin(u) * cos(v), b * sin(u) * sin(v), c * cos(u)];
/** Tore : u autour du trou, v autour du tube. */
export const tore = (R = 1, r = 0.45): Carte => (u, v) => [(R + r * cos(v)) * cos(u), (R + r * cos(v)) * sin(u), r * sin(v)];
export const cylindre = (r = 0.8): Carte => (u, v) => [r * cos(u), r * sin(u), v];
/** Cône de pente a, pointe à l'origine, v ≥ 0 distance horizontale à l'axe. */
export const cone = (a = 1): Carte => (u, v) => [v * cos(u), v * sin(u), -a * v];
export const selle = (a = 0.5): Carte => (u, v) => [u, v, a * (u * u - v * v)];
export const paraboloide = (a = 0.5): Carte => (u, v) => [u, v, a * (u * u + v * v)];
/** Ruban de Möbius : u ∈ [0, 2π], v ∈ [−l, l]. */
export const moebius = (R = 1): Carte => (u, v) => [(R + v * cos(u / 2)) * cos(u), (R + v * cos(u / 2)) * sin(u), v * sin(u / 2)];
/** Bouteille de Klein « en huit » : u ∈ [0, 2π], v ∈ [0, 2π]. */
export const klein = (R = 1.15, r = 0.5): Carte => (u, v) => {
  const w = R + r * (cos(u / 2) * sin(v) - sin(u / 2) * sin(2 * v));
  return [w * cos(u), w * sin(u), r * (sin(u / 2) * sin(v) + cos(u / 2) * sin(2 * v))];
};
/**
 * Famille isométrique caténoïde ↔ hélicoïde : α = π/2 donne le caténoïde, α = 0 l'hélicoïde.
 * La métrique vaut ch²(v)(du² + dv²) pour tout α.
 */
export const enroulee = (alpha: number, k = 1): Carte => (u, v) => {
  const [c, s] = [k * cos(alpha), k * sin(alpha)];
  return [c * sinh(v) * sin(u) + s * cosh(v) * cos(u), -c * sinh(v) * cos(u) + s * cosh(v) * sin(u), c * u + s * v];
};
/** Pseudosphère (tractrice tournée) : u angle, v ≥ 0 ; courbure −1. */
export const pseudosphere = (r = 1): Carte => (u, v) => [(r * cos(u)) / cosh(v), (r * sin(u)) / cosh(v), r * (v - tanh(v))];
export const enneper = (k = 0.34): Carte => (u, v) => [k * (u - (u * u * u) / 3 + u * v * v), k * (v - (v * v * v) / 3 + v * u * u), k * (u * u - v * v)];

/**
 * Surface de Boy, immersion du plan projectif (formule de Bryant et Kusner) : le disque
 * |z| ≤ 1, deux points opposés du bord ayant la même image. u rayon, v angle.
 */
export const boy = (k = 0.85): Carte => (u, v) => {
  type C = [number, number];
  const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a: C, b: C): C => {
    const d = b[0] * b[0] + b[1] * b[1];
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  };
  const pw = (n: number): C => [u ** n * cos(n * v), u ** n * sin(n * v)];
  const z = pw(1);
  const [z3, z4, z6] = [pw(3), pw(4), pw(6)];
  const den: C = [z6[0] + sqrt(5) * z3[0] - 1, z6[1] + sqrt(5) * z3[1]];
  const a = div(mul(z, [1 - z4[0], -z4[1]]), den);
  const b = div(mul(z, [1 + z4[0], z4[1]]), den);
  const c = div([1 + z6[0], z6[1]], den);
  const g: V3 = [-1.5 * a[1], -1.5 * b[0], c[1] - 0.5];
  const n = g[0] ** 2 + g[1] ** 2 + g[2] ** 2;
  return [(k * g[0]) / n, (k * g[1]) / n, (k * g[2]) / n + 0.75 * k];
};

/** Sphère cabossée r(θ, φ) = 1 + a·b(θ, φ) : reste une sphère déformée, sans se recouper. */
export type Bosses = 'trois' | 'haltere' | 'hasard';
export const cabossee = (type: Bosses, a: number): Carte => (u, v) => {
  const s = sin(u);
  const b =
    type === 'trois'
      ? 0.55 * s * s * s * cos(3 * v)
      : type === 'haltere'
        ? 0.62 * (cos(2 * u) + 0.1) * 0.85
        : 0.3 * s * s * cos(2 * v + 1) + 0.28 * cos(3 * u) + 0.26 * s * s * s * s * sin(4 * v) + 0.2 * s * cos(u) * cos(v);
  const r = 1 + a * b;
  return [r * s * cos(v), r * s * sin(v), r * cos(u)];
};

/** Du ballon au cube : sphère unité de la norme ‖·‖_p, étirée au rayon r. p = 2 : sphère ; p grand : cube. */
export const cube = (p: number, r = 0.95): Carte => (u, v) => {
  const d: V3 = [sin(u) * cos(v), sin(u) * sin(v), cos(u)];
  const n = (abs(d[0]) ** p + abs(d[1]) ** p + abs(d[2]) ** p) ** (1 / p);
  return [(r * d[0]) / n, (r * d[1]) / n, (r * d[2]) / n];
};

/** Fonction dont le niveau 0 est une surface à deux trous. */
export const deuxTrous = (x: number, y: number, z: number): number => {
  const [X, Y] = [x * 0.82, y * 0.82];
  const huit = X * X * (1 - X * X) - Y * Y;
  return huit * huit + (z * z) / 2 - 0.028;
};
