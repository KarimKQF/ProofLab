/** Vignettes des scènes sur les variétés et le mouvement brownien (160 × 100). */
import type { ReactNode } from 'react';
import { A, ar, c, cb, e, g, l, L, M, O, p, T, V } from './trait';

const TAU = 2 * Math.PI;
/** Projection d'un point de l'espace dans la vignette. */
const proj = (x: number, y: number, z: number, k = 30, ox = 80, oy = 52): [number, number] => [ox + k * (0.92 * x - 0.4 * y), oy + k * (0.22 * x + 0.5 * y - 0.86 * z)];
const moebius = (u: number, v: number) => proj((1.35 + v * Math.cos(u / 2)) * Math.cos(u), (1.35 + v * Math.cos(u / 2)) * Math.sin(u), v * Math.sin(u / 2));
/** Marche en zigzag reproductible, pour une allure brownienne. */
const zigzag = (graine: number, n: number, pas: number): number[] => {
  let s = graine;
  let y = 0;
  return Array.from({ length: n }, (_, i) => {
    s = (s * 16807) % 2147483647;
    if (i) y += (s / 2147483647 - 0.5) * pas;
    return y;
  });
};
const chemin = (ys: number[], x0: number, dx: number, y0: number) => ys.map((y, i) => `${i ? 'L' : 'M'} ${(x0 + i * dx).toFixed(1)} ${(y0 + y).toFixed(1)}`).join(' ');

export const DESSINS_VARIETES: Record<string, ReactNode> = {
  loupe: g(c(56, 58, 32, A, A, 2, 0.14), c(70, 30, 4, O), c(116, 42, 27, 'var(--surface)', O, 2.6), p('M 90.5 44 Q 116 36.5 141.5 44', A, 2.8), l(135, 61, 148, 78, O, 4), l(73, 29, 90, 34, M, 1.2, '3 3')),
  niveaux: g(
    ...[-1, 1].map((s) => p(cb((y) => [34 + s * Math.sqrt(90 + y * y * 0.62), 50 + y], -34, 34), A, 2.4)),
    l(62, 16, 98, 84, O, 2.4), l(98, 16, 62, 84, O, 2.4), c(80, 50, 4, O),
    ...[-1, 1].map((s) => p(cb((x) => [126 + x, 50 + s * Math.sqrt(120 + x * x * 1.6)], -22, 22), A, 2.4)),
  ),
  'cartes-sphere': g(c(80, 50, 29, A, A, 2, 0.12), l(10, 50, 150, 50, L, 2), l(80, 21, 134, 50, O, 2), c(80, 21, 3.4, 'var(--text)'), c(104.5, 34.2, 4, A), c(134, 50, 4.4, O), p(cb((u) => [80 + 29 * Math.cos(u), 50 + 8 * Math.sin(u)], 0, Math.PI), V, 1.4)),
  recollements: g(
    p(`${cb((u) => moebius(u, -0.5), 0, TAU, 90)} ${cb((u) => moebius(u, 0.5), 0, TAU, 90)}`, V, 2),
    ...Array.from({ length: 22 }, (_, i) => { const u = (TAU * i) / 22; const [a, b] = [moebius(u, -0.5), moebius(u, 0.5)]; return l(a[0], a[1], b[0], b[1], i === 0 ? O : A, i === 0 ? 3.4 : 1.1); }),
  ),
  geodesiques: g(c(80, 50, 38, A, A, 1.8, 0.1), p(cb((u) => [80 - 13 * Math.cos(u), 50 - 38 * Math.sin(u)], 0, 1.5), O, 2.6), p(cb((u) => [80 + 13 * Math.cos(u), 50 - 38 * Math.sin(u)], 0, 1.5), V, 2.6), l(67, 50, 93, 50, T, 2, '4 3'), c(67, 50, 3.6, O), c(93, 50, 3.6, V), p(cb((u) => [80 + 38 * Math.cos(u), 50 + 9 * Math.sin(u)], 0, Math.PI), L, 1.2)),
  'gauss-bonnet': g(p(cb((u) => { const r = 29 * (1 + 0.3 * Math.cos(3 * u)); return [80 + r * Math.cos(u) * 1.15, 51 - r * Math.sin(u)]; }, 0, TAU, 100), A, 2.4, A, 0.12), ...[0, 1, 2].map((k) => c(80 + 33 * 1.15 * Math.cos((TAU * k) / 3), 51 - 33 * Math.sin((TAU * k) / 3), 7, O, undefined, 0, 0.55)), ...[0, 1, 2].map((k) => c(80 + 17 * 1.15 * Math.cos((TAU * (k + 0.5)) / 3), 51 - 17 * Math.sin((TAU * (k + 0.5)) / 3), 6, '#3b82d8', undefined, 0, 0.6))),
  plier: g(...[-1, 1].map((s) => p(cb((y) => [44 + s * 12 * Math.cosh(y / 21), 50 + y], -34, 34), A, 2.4)), e(44, 16, 31, 6, 'none', A, 2), e(44, 84, 31, 6, 'none', A, 2), ar(80, 50, 92, 50, M, 1.8), p(cb((u) => [122 + 22 * Math.cos(u), 84 - 11 * u + 5 * Math.sin(u)], 0, 6.2), O, 2.4), p(cb((u) => [122 - 22 * Math.cos(u), 84 - 11 * u - 5 * Math.sin(u)], 0, 6.2), O, 2.4), l(122, 12, 122, 88, L, 1.4)),
  peigner: g(c(80, 50, 38, A, A, 1.8, 0.1), ...[0.55, 1, 1.5, 2.05, 2.6].flatMap((h, j) => Array.from({ length: 5 }, (_, i) => { const x = 80 + 38 * Math.sin(h) * Math.sin(((i - 2) * Math.PI) / 5.4); const y = 50 - 36 * Math.cos(h) + 5 * Math.sin(h) * Math.cos(((i - 2) * Math.PI) / 5.4); const w = 11 * Math.sin(h) * Math.cos(((i - 2) * Math.PI) / 5.6) ** 0.6; return <g key={`${j}${i}`}>{l(x - w / 2, y, x + w / 2, y, T, 1.7)}</g>; })), c(80, 15, 4.4, O)),
  'droite-tore': g(p('M 46 14 H 118 V 86 H 46 Z', L, 1.8), ...Array.from({ length: 9 }, (_, k) => (k * Math.SQRT2) % 1).flatMap((v, k) => { const du = Math.min(1, (1 - v) / Math.SQRT2); const s = [l(46 + 0, 86 - 72 * v, 46 + 72 * du, 86 - 72 * Math.min(1, v + Math.SQRT2 * du), O, 1.8)]; if (du < 1) { const d2 = Math.min(1 - du, 1 / Math.SQRT2); s.push(l(46 + 72 * du, 86, 46 + 72 * (du + d2), 86 - 72 * Math.SQRT2 * d2, O, 1.8)); } return s.map((x, i) => <g key={`${k}${i}`}>{x}</g>); }), l(46, 14, 46, 86, V, 3)),
  hopf: g(e(62, 52, 33, 24, 'none', O, 3.4, 1, -16), p(cb((u) => [98 + 31 * Math.cos(u), 48 + 26 * Math.sin(u)], 2.72, 2.72 + 5.35, 80), V, 3.4), e(80, 50, 66, 36, 'none', L, 1.1)),
  'brownien-loupe': g(p(chemin(zigzag(7321, 30, 26), 10, 2.9, 62), A, 1.8), c(116, 44, 29, 'var(--surface)', O, 2.6), p(chemin(zigzag(9157, 26, 17), 92, 1.95, 46), A, 2), l(136, 65, 148, 82, O, 4), e(68, 58, 6, 6, 'none', O, 1.8)),
};
