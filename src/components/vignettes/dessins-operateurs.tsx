/** Une vignette par planche de l'atlas des opérateurs. */
import type { ReactNode } from 'react';
import { A, ar, c, e, g, gr, l, L, M, O, p, t, T, V } from './trait';

const barres = (h: number[], x0: number, pas: number, base: number, s: (i: number) => string, w = 7) => h.map((v, i) => l(x0 + pas * i, base, x0 + pas * i, base - v, s(i), w));

export const DESSINS_OPERATEURS: Record<string, ReactNode> = {
  'norme-operateur': g(c(80, 50, 22, 'none', L, 1.6), e(80, 50, 56, 22, A, A, 2.4, 0.12), ar(80, 50, 136, 50, O, 2.6), ar(80, 50, 80, 28, T, 2.2), t(118, 42, '‖A‖', O, 13)),
  'domaine-adjoint': g(l(80, 14, 80, 88, L, 1.2, '4 4'), ar(22, 74, 66, 74, A, 2.4), ar(22, 74, 48, 32, O, 2.4), ar(94, 74, 138, 74, M, 2), ar(94, 74, 128, 22, V, 2.4), t(56, 90, 'Au', A, 14), t(42, 24, 'v', O, 14), t(132, 90, 'u', M, 14), t(110, 26, 'A*v', V, 14)),
  'spectre-resolvante': g(l(12, 70, 148, 70), ...[34, 80, 126].map((x) => c(x, 70, 4.6, O)), c(92, 28, 4.6, A), l(92, 28, 80, 70, A, 2, '5 4'), t(104, 27, 'z', A, 15), c(80, 70, 43.7, 'none', L, 1)),
  'compacite-fredholm': g(l(12, 84, 150, 84), ...barres([66, 33, 22, 16.5, 13.2, 11, 9.4, 8.3, 7.3], 22, 15, 84, (i) => (i < 4 ? A : O), 8), l(74, 16, 74, 92, M, 1.3, '4 4'), t(112, 40, '→ 0', O, 15)),
  'spectral-compact': g(l(26, 84, 134, 16, O, 1.6, '5 4'), l(55, 10, 105, 90, O, 1.6, '5 4'), e(80, 50, 20, 44, A, A, 2.4, 0.12, 58), ar(80, 50, 117, 27, A, 2.6), ar(80, 50, 98, 39, M, 2.4)),
  'operateurs-integraux': g(l(16, 84, 146, 84), l(24, 92, 24, 12), p(gr((x) => 46 - 20 * Math.sin((x - 24) / 15), 24, 138), L, 2.2), l(24, 84, 138, 30, A, 3), t(120, 24, 'Ku', A, 14)),
  'modes-dirichlet': g(l(14, 50, 146, 50, L, 1.2), p(gr((x) => { const u = ((x - 20) / 120) * Math.PI; return 50 - 17 * Math.sin(u) - 17 * Math.sin(2 * u) - 9 * Math.sin(3 * u); }, 20, 140), L, 1.8), p(gr((x) => { const u = ((x - 20) / 120) * Math.PI; return 50 - 30 * Math.sin(u) - 7.5 * Math.sin(2 * u) - 2 * Math.sin(3 * u); }, 20, 140), A, 2.8), p(gr((x) => 50 - 30 * Math.sin(((x - 20) / 120) * Math.PI), 20, 140), O, 2, 'none', 1, '5 4')),
  'spectral-general': g(l(14, 80, 146, 80, A, 5), p('M 14 78 H 72 V 20 H 90 V 78 H 146', O, 2.4, O, 0.12), l(81, 12, 81, 90, V, 1.4, '4 4'), t(98, 20, 'c', V, 14)),
  'calcul-fonctionnel': g(l(14, 82, 146, 82), ...[[34, 38, 38], [80, 19, 38], [126, 9.5, 38]].flatMap(([x, u, v], i) => [l(x! - 7, 82, x! - 7, 82 - u!, L, 9), l(x! + 6, 82, x! + 6, 82 - v! * [0.55, 1, 1.75][i]!, A, 9)]), t(46, 24, 'f(λ)', A, 15)),
  'formes-friedrichs': g(l(20, 86, 146, 86), l(20, 86, 20, 10), p(gr((x) => 86 - 16 * (1 - Math.exp(-(x - 20) / 12)), 20, 144), L, 2.2), p(gr((x) => 86 - 36 * (1 - Math.exp(-(x - 20) / 26)), 20, 144), A, 2.4), p(gr((x) => 86 - 6.3 * Math.sqrt(x - 20), 20, 144), O, 2.6), ar(143, 17, 148, 14, O, 2)),
  'semi-groupes': g(l(12, 84, 150, 84), ...barres([64, 47, 35, 26, 19, 14, 10], 24, 19, 84, () => A, 6), ...barres([54, 34, 21, 13, 8, 5, 3], 32, 19, 84, () => T, 6), p(gr((x) => 84 - 66 * Math.exp(-(x - 22) / 64), 22, 148), O, 1.8, 'none', 1, '5 4')),
  'spectral-generalise': g(e(42, 50, 16, 32, O, O, 2.2, 0.14), ar(66, 50, 92, 50, M, 2), c(122, 50, 27, A, A, 2.4, 0.14), ar(42, 50, 53, 27, O, 2.2), ar(122, 50, 141, 31, A, 2.4), t(80, 40, 'B½', M, 13)),
};
