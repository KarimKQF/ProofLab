/**
 * Les identités que les figures de la chaîne spin mettent en scène, vérifiées sur des spineurs
 * concrets. Chaque côté est calculé à partir de sa définition, jamais déduit de l'autre.
 */
import { describe, expect, it } from 'vitest';
import type { Cx } from '@/panneau/fourier';
import {
  bilanDuDisque, carre, chi, cis, clifford, conforme, conj, courbure3, derivees, derivesDuDisque, dirac, diracDuBord, E3, fois, foisS, gauss,
  hermite, mit, moities, norme, normale2, ovale, plus, plusS, produit, somme, sommes, type Champ, type Mat, type Spineur,
} from '@/panneau/spineurs';
import { alea } from '@/panneau/alea';

const ZERO: Mat = [[0, 0], [0, 0], [0, 0], [0, 0]];
const ID: Mat = [[1, 0], [0, 0], [0, 0], [1, 0]];
const petit = (p: Spineur) => Math.sqrt(carre(p));

/** Spineur polynomial en z et z̄, à coefficients tirés au hasard ; facteur conforme compris. */
function hasard(graine: number, k: number, quelconque = 1): Champ {
  const r = alea(graine);
  const c = Array.from({ length: 12 }, (): Cx => fois([0.2 + 0.6 * r(), 0], cis(2 * Math.PI * r())));
  return (x, y) => {
    const z: Cx = [x, y];
    const [z2, b, b2] = [fois(z, z), conj(z), fois(conj(z), conj(z))];
    const q: Cx = [x * x + y * y, 0];
    const e = conforme(k, Math.hypot(x, y)).ew ** -0.5;
    const s = (l: [Cx, Cx, number][]) => l.reduce<Cx>((a, [u, v, t]) => plus(a, fois(u, v), t), [0, 0]);
    const un: Cx = [1, 0];
    const p = s([[c[0]!, un, 1], [c[1]!, z, 1], [c[2]!, z2, 1], [c[3]!, b, quelconque], [c[4]!, q, quelconque], [c[5]!, b2, quelconque]]);
    const m = s([[c[6]!, un, 1], [c[7]!, b, 1], [c[8]!, b2, 1], [c[9]!, z, quelconque], [c[10]!, q, quelconque], [c[11]!, z2, quelconque]]);
    return [fois([e, 0], p), fois([e, 0], m)];
  };
}

describe('Relations de Clifford et involutions du bord', () => {
  const p: Spineur = [[0.3, 0.4], [-0.2, 0.9]];
  const q: Spineur = [[-0.7, 0.1], [0.5, 0.6]];
  it('v·v = −|v|² et v· est antiadjoint', () => {
    for (const [a, b] of [[1, 0], [0, 1], [0.6, -1.3]] as const) {
      expect(petit(plusS(clifford(a, b, clifford(a, b, p)), p, a * a + b * b))).toBeLessThan(1e-12);
      const s = plus(hermite(clifford(a, b, p), q), hermite(p, clifford(a, b, q)));
      expect(Math.hypot(...s)).toBeLessThan(1e-12);
    }
  });
  it('χ et s sont des involutions auto-adjointes ; χ anticommute avec ν, s commute avec ν', () => {
    for (const t of [0, 0.7, 2.9, 5.1]) {
      for (const inv of [chi, mit]) {
        expect(petit(plusS(inv(t, inv(t, p)), p, -1))).toBeLessThan(1e-12);
        expect(Math.hypot(...plus(hermite(inv(t, p), q), hermite(p, inv(t, q)), -1))).toBeLessThan(1e-12);
      }
      expect(petit(plusS(chi(t, normale2(t, p)), normale2(t, chi(t, p))))).toBeLessThan(1e-12);
      expect(petit(plusS(mit(t, normale2(t, p)), normale2(t, mit(t, p)), -1))).toBeLessThan(1e-12);
      // s ν· = ν· s = −i.
      expect(petit(plusS(mit(t, normale2(t, p)), foisS([0, 1], p)))).toBeLessThan(1e-12);
      expect(moities(t, p)[0] + moities(t, p)[1]).toBeCloseTo(carre(p), 12);
    }
  });
});

describe('Formule de Reilly sur un disque de courbure constante', () => {
  it('quadrature de Gauss exacte sur les polynômes', () => {
    for (const d of [0, 3, 11, 20]) expect(gauss(14).reduce((s, [x, w]) => s + w * x ** d, 0)).toBeCloseTo(1 / (d + 1), 12);
  });

  it.each([0.8, 0.3, 0, -0.9, -2.4])('κ = %s : chaque étape de la preuve, puis la formule', (k) => {
    for (const graine of [1, 2]) {
      const f = hasard(graine, k);
      const b = bilanDuDisque(k, f);
      expect(b.carreD).toBeCloseTo(b.laplacien + b.courbure, 5);
      expect(b.carreD).toBeCloseTo(b.dirac + b.bordG, 5);
      expect(b.laplacien).toBeCloseTo(b.gradient - b.bordN, 5);
      expect(b.gradient + b.courbure - b.dirac).toBeCloseTo(b.bordD - b.bordH, 5);
      // En un point du bord : ν·Dψ + ∇_νψ = 𝒟ψ − (H/2)ψ.
      for (const t of [0.4, 2.2, 4.9]) {
        const [x, y] = [Math.cos(t), Math.sin(t)];
        const d = derivesDuDisque(k, f, x, y);
        const g = plusS(normale2(t, d.D), plusS(foisS([x, 0], d.n1), foisS([y, 0], d.n2)));
        expect(petit(plusS(g, plusS(diracDuBord(f, t), f(x, y), -Math.sqrt(1 - k) / 2), -1))).toBeLessThan(1e-6);
      }
    }
  });

  it('la partie holomorphe et antiholomorphe résout Dψ = 0 quelle que soit la courbure', () => {
    for (const k of [0.6, -1.5]) expect(bilanDuDisque(k, hasard(3, k, 0)).dirac).toBeLessThan(1e-10);
  });

  it('sans courbure négative, le bord d’une solution hérite du signe', () => {
    for (const k of [0.8, 0.3, 0]) for (const g of [4, 5, 6]) { const b = bilanDuDisque(k, hasard(g, k, 0)); expect(b.bordD - b.bordH).toBeGreaterThan(0); }
  });
});

describe('Domaine ovale', () => {
  it.each([1, 1.3, 1.8, 2.1])('allongement %s : la moitié imposée est bien celle de φ, et la chaîne d’inégalités tient', (q) => {
    const o = ovale(q);
    expect(o.residu).toBeLessThan(1e-5);
    expect(Math.hypot(...dirac(o.psi, 0.2, -0.15).flat())).toBeLessThan(1e-7);
    expect(o.masse).toBeCloseTo(2 * Math.PI, 3);
    expect(o.bordD - o.bordH).toBeCloseTo(o.gradient, 3);
    expect(o.bordD).toBeLessThan(Math.PI + 1e-6);
    const min = Math.min(...o.bord.map((p) => p.H));
    expect(min / 2).toBeLessThanOrEqual(0.5 + 1e-9);
    expect(o.bordH).toBeGreaterThan(min * Math.PI - 1e-4);
    if (q > 1.2) expect(o.bordD).toBeLessThan(0.5 * o.masse - 0.005);
    // φ est propre pour l'opérateur du bord : −iφ' + (H/2)φ = ½φ, sur des points voisins.
    const [p0, p1, p2] = [o.bord[20]!, o.bord[21]!, o.bord[22]!];
    const d = fois([1 / (p2.s - p0.s), 0], plus(p2.phi[0], p0.phi[0], -1));
    expect(Math.hypot(...plus(plus(fois([0, -1], d), p1.phi[0], p1.H / 2), p1.phi[0], -0.5))).toBeLessThan(2e-3);
  });
});

describe('Terme de courbure en dimension 3', () => {
  it('Bianchi, Ricci, puis R/4', () => {
    for (const [a, b, c, t] of [[1.1, 0.5, 0.8, 0.7], [-1.4, 0.6, -0.3, 0.4], [1, 1, 1, 0.3]] as const) {
      const K = courbure3(a, b, c, t);
      const S = sommes(K);
      expect(K.scal).toBeCloseTo(2 * (a + b + c), 10);
      expect(S.norme).toBeLessThan(1e-12);
      expect(S.reste).toBeLessThan(1e-12);
      expect(S.ki).toBeCloseTo(K.scal / 8, 10);
      expect(S.kj).toBeCloseTo(K.scal / 8, 10);
      expect(S.total).toBeCloseTo(K.scal / 4, 10);
      for (const l of [1, 2, 3]) expect(K.R(1, 2, 3, l) + K.R(2, 3, 1, l) + K.R(3, 1, 2, l)).toBeCloseTo(0, 12);
      expect(Math.max(...[1, 2, 3].map((l) => Math.abs(K.R(1, 2, 3, l)))) > 1e-3 || a === b).toBe(true);
    }
  });
  it('les matrices e₁, e₂, e₃ vérifient les relations de Clifford', () => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) expect(norme(somme(somme(produit(E3[i]!, E3[j]!), produit(E3[j]!, E3[i]!)), ID, i === j ? 2 : 0))).toBeLessThan(1e-12);
  });
});

describe('Données initiales : τ anticommute avec les vecteurs', () => {
  // Σ = C² ⊕ C², e_i = [[0, ε_i], [ε_i, 0]] et τ = diag(1, −1) ; ε_i est l'action sur C².
  type Bloc = readonly [Mat, Mat, Mat, Mat];
  const mul = (p: Bloc, q: Bloc): Bloc => [somme(produit(p[0], q[0]), produit(p[1], q[2])), somme(produit(p[0], q[1]), produit(p[1], q[3])), somme(produit(p[2], q[0]), produit(p[3], q[2])), somme(produit(p[2], q[1]), produit(p[3], q[3]))];
  const add = (p: Bloc, q: Bloc, k = 1): Bloc => [somme(p[0], q[0], k), somme(p[1], q[1], k), somme(p[2], q[2], k), somme(p[3], q[3], k)];
  const taille = (p: Bloc) => Math.hypot(...p.map(norme));
  const NUL: Bloc = [ZERO, ZERO, ZERO, ZERO];
  const UN: Bloc = [ID, ZERO, ZERO, ID];
  const TAU: Bloc = [ID, ZERO, ZERO, somme(ZERO, ID, -1)];
  const e = (v: readonly number[]): Bloc => { const m = v.reduce<Mat>((s, x, i) => somme(s, E3[i]!, x), ZERO); return [ZERO, m, m, ZERO]; };

  it('(J·τ)² = |J|², et A est positif exactement dans le cône', () => {
    for (const v of [[3, 4, 0], [0.4, -1.1, 0.7]]) {
      const n = v.reduce((s, x) => s + x * x, 0);
      const Jt = mul(e(v), TAU);
      expect(taille(add(mul(Jt, Jt), UN, -n))).toBeLessThan(1e-9);
      expect(taille(add(mul(e(v), TAU), mul(TAU, e(v))))).toBeLessThan(1e-12);
      // Trace nulle et carré |J|² : les deux signes apparaissent.
      expect(Jt[0][0][0] + Jt[0][3][0] + Jt[3][0][0] + Jt[3][3][0]).toBeCloseTo(0, 12);
    }
  });

  it('Σ e_i·½K(e_i)·τ = −(k/2) τ et Σ A_i² = |K|²/4', () => {
    const K = [[0.9, 0.2, -0.3], [0.2, 0.5, 0.4], [-0.3, 0.4, -0.7]];
    const k = K[0]![0]! + K[1]![1]! + K[2]![2]!;
    let [s, c]: [Bloc, Bloc] = [NUL, NUL];
    for (let i = 0; i < 3; i++) {
      const A = add(NUL, mul(e(K[i]!), TAU), 0.5);
      s = add(s, mul(e([0, 1, 2].map((j) => (i === j ? 1 : 0))), A));
      c = add(c, mul(A, A));
    }
    expect(taille(add(s, TAU, k / 2))).toBeLessThan(1e-12);
    expect(taille(add(c, UN, -K.flat().reduce((x, y) => x + y * y, 0) / 4))).toBeLessThan(1e-12);
  });
});

it('dérivées par différences : contrôle sur un polynôme', () => {
  const [d1, d2] = derivees((x, y) => [[x * x * y, y], [x - y, x * y]], 0.3, -0.4);
  expect(d1.flat()).toEqual([expect.closeTo(-0.24, 6), expect.closeTo(0, 6), expect.closeTo(1, 6), expect.closeTo(-0.4, 6)]);
  expect(d2.flat()).toEqual([expect.closeTo(0.09, 6), expect.closeTo(1, 6), expect.closeTo(-1, 6), expect.closeTo(0.3, 6)]);
});
