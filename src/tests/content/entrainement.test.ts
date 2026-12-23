/**
 * Exercices à nombres nouveaux : sur de nombreux tirages, chaque texte se compile, chaque
 * réponse de référence est acceptée, et chaque valeur est retrouvée par un calcul
 * indépendant (intégration numérique, recherche directe, dénombrement).
 */
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { THEOREM_CATALOG } from '@/content';
import { ENTRAINEMENT_DE, ENTRAINEMENTS, tirage } from '@/content/entrainement';
import type { Tirage } from '@/content/entrainement';
import { evaluateCheck, referenceAnswer, type ClosedCheck } from '@/core/math/closed-checks';
import { enTex, lire, valeurEn } from '@/core/math/formule';
import { parseRational, toNumber } from '@/core/math/rational';
import { assertMixedText } from './validate';

const GRAINES = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);

describe('Exercices à nombres nouveaux', () => {
  it('un générateur par résultat, dans l’ordre du catalogue', () => {
    expect(ENTRAINEMENTS.map((e) => e.theoremId)).toEqual(THEOREM_CATALOG.map((c) => c.id));
  });

  it.each(ENTRAINEMENTS.map((e) => [e.theoremId, e] as const))('%s : textes et réponses sur 40 tirages', (id, e) => {
    const enonces = new Set<string>();
    for (const g of GRAINES) {
      const ou = `${id}#${g}`;
      const d = tirage(e, g);
      expect(tirage(e, g), `${ou} : le même numéro redonne le même exercice`).toEqual(d);
      enonces.add(JSON.stringify(d.donnees));
      expect(d.etapes.length, ou).toBeGreaterThanOrEqual(2);
      for (const texte of [d.enonce, d.bilan, ...d.etapes.flatMap((s) => [s.check.prompt, s.correction, s.aide ?? ''])]) {
        assertMixedText(texte, ou);
        // Écritures maladroites : « +- », « --», « 1x » isolé, nombre indéfini.
        expect(/\+-|--|NaN|undefined|Infinity|\[object/.test(texte.replace(/\$\$?/g, '')), `${ou} : « ${texte} »`).toBe(false);
      }
      for (const s of d.etapes) {
        const check = s.check as ClosedCheck;
        expect(evaluateCheck(check, referenceAnswer(check)!).status, `${ou} : ${check.prompt}`).toBe('valide');
        if (check.kind === 'rational-vector') {
          expect(check.labels?.length, ou).toBe(check.expected.length);
          check.labels?.forEach((l) => assertMixedText(l, ou));
        }
        if (check.kind === 'formule') {
          expect(() => katex.renderToString(`${check.gauche} ${enTex(lire(check.expected, check), check)}`, { throwOnError: true }), ou).not.toThrow();
          for (const p of check.pieges ?? []) expect(evaluateCheck(check, { kind: 'formule', value: p.valeur }).status, `${ou} : piège ${p.valeur}`).toBe('incorrect');
        }
      }
    }
    // Les données changent vraiment d'un tirage à l'autre.
    expect(enonces.size, id).toBeGreaterThanOrEqual(12);
  });
});

/* ───────────────────────── Contrôle indépendant ───────────────────────── */

type Valeurs = Record<string, number>;
/** Réponse attendue recalculée : un nombre, une liste, ou une fonction des variables de la formule. */
type Reponse = number | number[] | ((v: Valeurs) => number);
type D = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const simpson = (f: (x: number) => number, a: number, b: number, n = 400): number => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const deriv = (f: (x: number) => number, x: number, h = 1e-4) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
const deriv2 = (f: (x: number) => number, x: number, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
/** Minimum d'une fonction sur une grille raffinée. */
const minimum = (f: (x: number) => number, a: number, b: number): { x: number; y: number } => {
  let [u, v] = [a, b];
  let best = { x: a, y: Infinity };
  for (let k = 0; k < 8; k++) {
    for (let i = 0; i <= 200; i++) {
      const x = u + ((v - u) * i) / 200;
      const y = f(x);
      if (y < best.y) best = { x, y };
    }
    const w = (v - u) / 100;
    [u, v] = [Math.max(a, best.x - w), Math.min(b, best.x + w)];
  }
  return best;
};
const tour = (f: (t: number) => number) => minimum(f, 0, 2 * Math.PI).y;
const premier = (ok: (n: number) => boolean, de = 1): number => {
  let n = de;
  while (!ok(n)) n++;
  return n;
};
const solve2 = (M: number[][], b: number[]): number[] => {
  const det = M[0]![0]! * M[1]![1]! - M[0]![1]! * M[1]![0]!;
  return [(b[0]! * M[1]![1]! - M[0]![1]! * b[1]!) / det, (M[0]![0]! * b[1]! - M[1]![0]! * b[0]!) / det];
};
const mul = (A: number[][], B: number[][]) => A.map((l) => B[0]!.map((_, j) => l.reduce((s, x, k) => s + x * B[k]![j]!, 0)));
const expm = (A: number[][]) => {
  let S: number[][] = A.map((l, i) => l.map((_, j) => (i === j ? 1 : 0)));
  let P = S;
  for (let k = 1; k < 60; k++) {
    P = mul(P, A).map((l) => l.map((x) => x / k));
    S = S.map((l, i) => l.map((x, j) => x + P[i]![j]!));
  }
  return S;
};
const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0);
const PI = Math.PI;

const CONTROLE: Record<string, (d: D) => Reponse[]> = {
  projection: ({ n, c, x, z }) => {
    // Le point du bord le plus proche de x, cherché le long de la droite.
    const b0 = [(n[0] * c) / dot(n, n), (n[1] * c) / dot(n, n)];
    const at = (s: number) => [b0[0]! - s * n[1], b0[1]! + s * n[0]];
    const s = minimum((u) => Math.hypot(at(u)[0]! - x[0], at(u)[1]! - x[1]), -20, 20).x;
    const p = at(s);
    return [dot(n, x) - c, p, (x[0] - p[0]!) * (z[0] - p[0]!) + (x[1] - p[1]!) * (z[1] - p[1]!)];
  },
  riesz: ({ A, l }) => {
    const w = solve2([[A[0], A[1]], [A[2], A[3]]], l);
    // ‖ℓ‖ = sup ℓ(v)/‖v‖_A, cherché sur toutes les directions.
    const sup = -tour((t) => {
      const v = [Math.cos(t), Math.sin(t)];
      return -dot(l, v) / Math.sqrt(A[0] * v[0]! ** 2 + 2 * A[1] * v[0]! * v[1]! + A[3] * v[1]! ** 2);
    });
    return [w, sup * sup];
  },
  'hahn-banach': ({ m, c }) => {
    const S = Math.abs(m[0]) + Math.abs(m[1]);
    // Parmi les (α, β) avec αm₁+βm₂=c, celui dont le max est le plus petit.
    const best = minimum((al) => Math.max(Math.abs(al), Math.abs((c - al * m[0]) / m[1])), -10, 10);
    return [Math.abs(c) / S, [best.x, (c - best.x * m[0]) / m[1]]];
  },
  stampacchia: ({ al, be }) => {
    const B = (v: number[]) => [al * v[0]! - be * v[1]!, be * v[0]! + al * v[1]!];
    const v = [Math.cos(0.7), Math.sin(0.7)];
    const [A, M2] = [dot(B(v), v), dot(B(v), B(v))];
    const m = minimum((r) => 1 - 2 * r * A + r * r * M2, 0, 5);
    return [[A, M2], m.x, m.y];
  },
  'banach-steinhaus': ({ p, d, Nn, cInv, B }) => {
    let [s, t] = [0, 0];
    for (let k = 1; k <= 400; k++) {
      t += (p / d) ** k;
      if (k === Nn) s = t;
    }
    return [s, t, premier((n) => n > B * cInv)];
  },
  'application-ouverte': ({ A, b }) => {
    const long = (t: number) => Math.hypot(A * Math.cos(t) + b * Math.sin(t), b * Math.cos(t) + A * Math.sin(t));
    const rho = tour(long);
    return [[A + b, A - b], rho, 1 / rho];
  },
  'graphe-ferme': ({ L, C }) => [(v) => (v.n! * L ** (v.n! - 1)) / L ** v.n!, premier((n) => n / L > C)],
  distributions: ({ c, p, q0, s, v, A, B }) => {
    const J = s * c + v - (p * c + q0);
    // ⟨u'',φ⟩ = ∫uφ'' avec φ(x) = (A + B(x−c))·e^{−(x−c)²/2} sur un grand intervalle.
    const phi = (x: number) => (A + B * (x - c)) * Math.exp(-((x - c) ** 2) / 2);
    const g = simpson((x) => (p * x + q0) * deriv2(phi, x), c - 12, c, 4000) + simpson((x) => (s * x + v) * deriv2(phi, x), c, c + 12, 4000);
    return [J, s - p, g];
  },
  poincare: ({ L, k, cube }) => {
    const u = (x: number) => k * x ** (1 + cube) * (L - x);
    const N1 = simpson((x) => deriv(u, x) ** 2, 0, L);
    const N0 = simpson((x) => u(x) ** 2, 0, L);
    return [N1, N0, N0 / N1];
  },
  'poincare-wirtinger': ({ A, b, c }) => {
    const u = (x: number) => A * x * x + b * x + c;
    const m = simpson(u, 0, 1);
    return [m, simpson((x) => (u(x) - m) ** 2, 0, 1), simpson((x) => deriv(u, x) ** 2, 0, 1)];
  },
  'lax-milgram': ({ A, b, w, f }) => {
    const B = [[A, b + w], [b - w, A]];
    const al = tour((t) => {
      const v = [Math.cos(t), Math.sin(t)];
      return dot([dot(B[0]!, v), dot(B[1]!, v)], v);
    });
    return [al, solve2(B, f), dot(f, f) / al ** 2];
  },
  trace: ({ L, g0, g1, c }) => {
    const u = (x: number) => g0 + ((g1 - g0) * x) / L;
    const w = (x: number) => u(x) + c * x * (L - x);
    return [(v) => u(v.x!), simpson((x) => deriv(u, x) ** 2, 0, L), simpson((x) => deriv(w, x) ** 2, 0, L)];
  },
  rellich: ({ Nn, k }) => {
    const col = premier((n) => Nn * Math.sqrt(1 / n) <= 1 / k + 1e-12);
    return [1 / col, col, premier((n) => n / k >= 2 * Nn - 1e-12)];
  },
  'regularite-elliptique': ({ c, d }) => {
    const f = (x: number) => 2 * c + 6 * d * x;
    // Fonction de Green de −u″ avec u(0)=u(1)=0.
    const u = (x: number) => simpson((y) => y * (1 - x) * f(y), 0, x, 40) + simpson((y) => x * (1 - y) * f(y), x, 1, 40);
    return [(v) => u(v.x!), simpson((x) => f(x) ** 2, 0, 1), simpson((x) => deriv(u, x) ** 2, 0, 1, 40)];
  },
  plancherel: ({ A, c }) => {
    const F = (xi: number) => simpson((x) => c * Math.cos(x * xi), -A, A);
    // ∫ sin²(Aξ)/ξ² : calcul direct jusqu'à X, et la queue vaut 1/(2X) à O(X⁻²) près.
    const X = 400;
    const I = 2 * (simpson((z) => (z === 0 ? A * A : (Math.sin(A * z) / z) ** 2), 0, X, 400000) + 1 / (2 * X));
    return [(v) => F(v.xi!), simpson(() => c * c, -A, A), Math.abs(I - A * PI) < 1e-4 ? A * PI : I];
  },
  gagliardo: ({ d, s, m }) => {
    // Exposant d'échelle lu sur le noyau : deux mesures en λ^{−d}, un noyau en λ^{d+2s}.
    const la = 1.9;
    const beta = Math.log(la ** -d * la ** -d * la ** (d + 2 * s)) / Math.log(la);
    // Les deux intégrales sont singulières : on change de variable avant d'échantillonner.
    const kappa = simpson((w) => m * w ** (m - 1) * w ** (2 - m), 1e-9, 1);
    const autour = simpson((w) => 4 * w ** (3 - 8 / m), 0, 1, 4000);
    return [beta, kappa, 4 * kappa * autour];
  },
  'dualite-interpolation': ({ j, k, s0, s1, p, g }) => {
    const s = (1 - j / k) * s0 + (j / k) * s1;
    const th = (s - s0) / (s1 - s0);
    return [th, (p ** k) ** (1 - th) * (g ** k) ** th];
  },
  'injections-fractionnaires': ({ d, s, d2, s2, d3 }) => [1 / (1 / 2 - s / d), s2 - d2 / 2, premier((n) => 2 * n > d3)],
  'banach-alaoglu': ({ p, g, c, e, x }) => {
    const L = (n: number) => (p + g * (-1) ** n) * x[0] + (c + e / n) * x[1];
    return [Math.round(L(2e8) * 1e4) / 1e4, Math.round(L(2e8 + 1) * 1e4) / 1e4];
  },
  'extraction-reflexive': ({ w, c, v }) => {
    const n = 2e8;
    const n2 = w[0] ** 2 + w[1] ** 2 + c * c;
    return [Math.round((dot(w, v) + c / n) * 1e4) / 1e4, n2, n2 - dot(w, w)];
  },
  'aubin-lions': ({ q, k, R, D: del }) => {
    // Plus petit C tel que √B ≤ 1/k + C·B pour tout B (on normalise ‖u‖₀ = 1).
    const C = -minimum((x) => -(x - 1 / k) / (x * x), 1e-3, 40).y;
    return [(q - 1) / q, C, R / k + C * del];
  },
  'lions-magenes': ({ A, b, c, T }) => {
    const n2 = (t: number) => (A + b * t) ** 2 + (c * t) ** 2;
    return [(v) => deriv(n2, v.t!) / 2, n2(T) - n2(0)];
  },
  gronwall: ({ k, m, A, T }) => {
    const B = (t: number) => simpson((s) => m * (k + 1) * s ** k, 0, t);
    return [(v) => B(v.t!), (v) => A * Math.exp(B(v.t!)), A * Math.exp(B(T))];
  },
  adjoint: ({ c }) => {
    const ga = c - 1;
    // β tel que u(1)v(1) = u(0)v(0) avec v = x+β.
    const be = c / (1 - c);
    expect((1 + ga) * (1 + be)).toBeCloseTo(be, 9);
    const g = simpson((x) => ga * (x + be), 0, 1);
    expect(g).toBeCloseTo(-simpson((x) => 1 + ga * x, 0, 1), 9);
    return [ga, be, g];
  },
  fredholm: ({ p, g, c, e, h }) => {
    const I = simpson((y) => y ** (p + g), 0, 1);
    // Point fixe résolu directement : u = f + c·m·x^p.
    const m = simpson((y) => y ** (g + e), 0, 1) / (1 - c * I);
    const u = (x: number) => x ** e + c * m * x ** p;
    expect(simpson((y) => y ** g * u(y), 0, 1)).toBeCloseTo(m, 7);
    return [1 / I, m, -simpson((x) => x ** (g + h), 0, 1) / simpson((x) => x ** g, 0, 1)];
  },
  'spectral-compact': ({ M, c, k, Nn }) => {
    const f = (t: number) => M[0] * Math.cos(t) ** 2 + (M[1] + M[2]) * Math.cos(t) * Math.sin(t) + M[3] * Math.sin(t) ** 2;
    let nb = 0;
    for (let n = 1; n < 500; n++) if (c / n >= 1 / k - 1e-12) nb++;
    return [[-tour((t) => -f(t)), tour(f)], nb, Math.max(...Array.from({ length: 50 }, (_, i) => c / (Nn + 1 + i)))];
  },
  'spectral-general': ({ c, D: Dn, l, i, z }) => {
    const u = c.map((x: number) => x / Dn);
    const sum = (f: (x: number) => number) => u.reduce((s: number, x: number, j: number) => s + x * x * f(l[j]), 0);
    return [u[i] ** 2, sum((x) => x), sum((x) => (x - z) ** -2)];
  },
  'hille-yosida': ({ c1, c2, la, n, k }) => {
    const An = (m: number) => m * m * (1 / (m + c1)) - m;
    return [Math.max(1 / (la + c1), 1 / (la + c2)), An(n), premier((m) => Math.abs(An(m) + c1) <= 1 / k + 1e-12)];
  },
  'lumer-phillips': ({ A, b, w }) => {
    const Q = (x: number, y: number) => (-A * x + (b + w) * y) * x + ((b - w) * x - A * y) * y;
    return [(v) => Q(v.x!, v.y!), -tour((t) => -Q(Math.cos(t), Math.sin(t)))];
  },
  'formes-fermees': ({ m, S, u, v }) => {
    const forme = (a: number[], b: number[]) => S[0] * a[0]! * b[0]! + S[1] * a[0]! * b[1]! + S[2] * a[1]! * b[0]! + S[3] * a[1]! * b[1]!;
    return [[forme(u, [1, 0]) / m[0], forme(u, [0, 1]) / m[1]], forme(u, v)];
  },
  friedrichs: ({ L, c }) => {
    const u = (x: number) => x * (L - x);
    const N0 = simpson((x) => u(x) ** 2, 0, L);
    // Plus petite valeur propre : matrice aux différences finies, par bissection (Sturm).
    const n = 400;
    const h = L / n;
    const sous = (la: number) => {
      let [nb, dgn] = [0, 2 / h ** 2 - la];
      if (dgn < 0) nb++;
      for (let i = 2; i < n; i++) {
        dgn = 2 / h ** 2 - la - 1 / h ** 4 / dgn;
        if (dgn < 0) nb++;
      }
      return nb;
    };
    let [a, b] = [0, 50];
    for (let i = 0; i < 60; i++) {
      const mid = (a + b) / 2;
      if (sous(mid) > 0) b = mid;
      else a = mid;
    }
    expect(a).toBeCloseTo(PI ** 2 / L ** 2, 3);
    return [simpson((x) => deriv(u, x) ** 2, 0, L) / N0 + c, PI ** 2 / L ** 2 + c];
  },
  'browder-minty': ({ c, f }) => {
    const F = Math.hypot(...(f as [number, number]));
    const rho = premier((n) => n ** 3 + c * n >= F - 1e-9);
    // Constante de monotonie : quotient minimal observé, près de l'origine.
    const e = 1e-4;
    const g = (u: number[]) => u.map((x) => c * x + dot(u, u) * x);
    const quot = dot([g([e, 0])[0]!, 0], [e, 0]) / (e * e);
    return [Math.round(quot * 1e4) / 1e4, rho, f.map((x: number) => x / (c + rho * rho))];
  },
  minty: ({ A, b, th }) => {
    // Moyenne sur une période, échantillonnée.
    const N = 1200;
    const val = (i: number) => (i < Math.round(th * N) ? A : b);
    const moy = (h: (x: number) => number) => Array.from({ length: N }, (_, i) => h(val(i))).reduce((s, x) => s + x, 0) / N;
    const u = moy((x) => x);
    return [u, moy((x) => x ** 3), moy((x) => x ** 3 * (x - u))];
  },
  galerkin: ({ k, A, b, T }) => {
    const n2 = simpson((x) => (A * Math.sin(x) + b * Math.sin(k * x)) ** 2, 0, PI);
    return [(v) => b * Math.exp(-k * k * v.t!), n2, simpson((x) => (b * Math.exp(-k * k * T) * Math.sin(k * x)) ** 2, 0, PI)];
  },
  'niveau-regulier': ({ c, p, w, m, n }) => {
    const F = (x: number[]) => c[0] * x[0]! ** 2 + c[1] * x[1]! ** 2 + c[2] * x[2]! ** 2;
    const g = [0, 1, 2].map((i) => deriv((h) => F(p.map((x: number, j: number) => (i === j ? h : x))), p[i]));
    return [g, -(g[0]! * w[0] + g[1]! * w[1]) / g[2]!, m - n];
  },
  'crochet-lie': ({ A, b, k, c, d, p }) => {
    const X = (z: number[]) => [A, b * z[0]! ** k];
    const Y = (z: number[]) => [c * z[0]!, d * z[1]!];
    const le_long = (V: (z: number[]) => number[], f: (z: number[]) => number, z: number[]) => deriv((h) => f([z[0]! + h * V(z)[0]!, z[1]! + h * V(z)[1]!]), 0);
    const br = (z: number[]) => [0, 1].map((i) => le_long(X, (y) => Y(y)[i]!, z) - le_long(Y, (y) => X(y)[i]!, z));
    const B = br(p);
    // Boucle réelle des quatre flots, pour le signe et l'ordre t².
    const flot = (V: (z: number[]) => number[], z0: number[], t: number) => {
      let z = z0;
      const n = 200;
      for (let i = 0; i < n; i++) {
        const h = t / n;
        const k1 = V(z);
        const k2 = V([z[0]! + (h / 2) * k1[0]!, z[1]! + (h / 2) * k1[1]!]);
        z = [z[0]! + h * k2[0]!, z[1]! + h * k2[1]!];
      }
      return z;
    };
    const e = 1e-3;
    const fin = flot(Y, flot(X, flot(Y, flot(X, p, e), e), -e), -e);
    expect((fin[0]! - p[0]) / e ** 2).toBeCloseTo(B[0]!, 0);
    expect(Math.abs((fin[1]! - p[1]) / e ** 2 - B[1]!)).toBeLessThan(0.5);
    return [(v) => br([v.x!, v.y!])[1]!, B, B.map((x) => x / 100)];
  },
  frobenius: ({ type, A, b }) => {
    const P = (x: number, y: number) => [y, x * y, y * y][type]!;
    const Q = (x: number, y: number) => [x, x * x, x * y][type]!;
    const g = (al: number, x: number, y: number) => deriv((z) => b * Q(z, y), x) - deriv((z) => al * P(x, z), y);
    // α annulant g : g est affine en α.
    const [g0, g1] = [g(0, 1.3, 0.7), g(1, 1.3, 0.7)];
    const al = g0 / (g0 - g1);
    // h par intégration le long de (0,0)→(x,0)→(x,y).
    const h = (x: number, y: number) => simpson((s) => al * P(s, 0), 0, x, 40) + simpson((s) => b * Q(x, s), 0, y, 40);
    return [(v) => g(A, v.x!, v.y!), al, (v) => h(v.x!, v.y!)];
  },
  'orbite-stabilisateur': ({ n, k, m }) => {
    // Dénombrement direct des permutations qui conservent {0,…,k−1}.
    let [st, tot] = [0, 0];
    const perm = (reste: number[], pris: number[]) => {
      if (!reste.length) {
        tot++;
        if (pris.slice(0, k).every((x) => x < k)) st++;
        return;
      }
      reste.forEach((x, i) => perm([...reste.slice(0, i), ...reste.slice(i + 1)], [...pris, x]));
    };
    perm(Array.from({ length: n }, (_, i) => i), []);
    const so = (N: number) => {
      let c = 0;
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) c++;
      return c;
    };
    return [st, tot / st, [so(m), so(m - 1)]];
  },
  'algebre-lie-matricielle': ({ A, B, n }) => {
    const [a, b] = [[A.slice(0, 2), A.slice(2)], [B.slice(0, 2), B.slice(2)]];
    const C = mul(a, b).map((l, i) => l.map((x, j) => x - mul(b, a)[i]![j]!));
    let so = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) so++;
    return [C.flat(), [so, n * n - 1]];
  },
  exponentielle: ({ N, M }) => {
    const E = expm([[0, N[0], N[1]], [0, 0, N[2]], [0, 0, 0]]);
    const F = expm([[M[0] / 16, M[1] / 16], [M[2] / 16, M[3] / 16]]);
    let G = F;
    for (let i = 0; i < 4; i++) G = mul(G, G);
    const det = (F[0]![0]! * F[1]![1]! - F[0]![1]! * F[1]![0]!) ** 16;
    expect(Number.isFinite(G[0]![0]!)).toBe(true);
    return [mul([[0, N[0], N[1]], [0, 0, N[2]], [0, 0, 0]], [[0, N[0], N[1]], [0, 0, N[2]], [0, 0, 0]])[0]![2]!, E[0]![2]!, det];
  },
  rodrigues: ({ axe, D: Dn, v, cs }) => {
    const u = axe.map((x: number) => x / Dn);
    const th = Math.atan2(cs[1], cs[0]);
    const hat: number[][] = [[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]];
    const R: number[][] = expm(hat.map((l) => l.map((x) => x * th)));
    return [dot(u, v), hat.map((l) => dot(l, v)), R.map((l) => dot(l, v))];
  },
  'revetement-su2': ({ x, y, q }) => {
    // Quaternions comme matrices complexes 2×2, écrites en réel 4×4 (multiplication à gauche).
    const G = (z: number[]) => [[z[0]!, -z[1]!, -z[2]!, -z[3]!], [z[1]!, z[0]!, -z[3]!, z[2]!], [z[2]!, z[3]!, z[0]!, -z[1]!], [z[3]!, -z[2]!, z[1]!, z[0]!]];
    const fois4 = (a: number[], b: number[]) => G(a).map((l) => dot(l, b));
    const [c, s, h] = q;
    const u = [c / h, s / h, 0, 0];
    const ub = [c / h, -s / h, 0, 0];
    const im = fois4(fois4(u, [0, 0, 1, 0]), ub);
    return [fois4(x, y), im[2]!, im.slice(1)];
  },
  'symetries-edo': ({ n, m, c }) => {
    const k = (m + 1) / (1 - n);
    // L'équation est conservée : comparer les deux membres après changement d'échelle.
    const la = 1.7;
    expect(la ** (k - 1)).toBeCloseTo(la ** (m + n * k), 9);
    // B^{n−1} tel que y = Bx^k soit solution en x = 1,3 : kB x^{k−1} = c x^m B^n x^{nk}.
    const x = 1.3;
    return [k, (k * x ** (k - 1)) / (c * x ** (m + n * k))];
  },
  noether: ({ m, e, R }) => {
    // L invariant par rotation : dérivée de L cinétique le long de η, et valeur de p·η.
    const [x, y, u, v] = e;
    const I = m * u * -y + m * v * x;
    return [I, I / (m * R)];
  },
  'flot-hamiltonien': ({ k, q0, p0, hInv }) => {
    const H = (q: number, p: number) => p ** 2 / 2 + (k * q ** 2) / 2;
    const Hq = (q: number, p: number) => deriv((s) => H(s, p), q);
    const Hp = (q: number, p: number) => deriv((s) => H(q, s), p);
    const h = 1 / hInv;
    const p1 = p0 - h * Hq(q0, p0);
    return [[Hp(q0, p0), -Hq(q0, p0)], deriv((s) => (q0 + s * Hp(q0, p0)) * (p0 - s * Hq(q0, p0)), 0), [q0 + h * p1, p1]];
  },
  stokes: ({ A, b, L, l }) => {
    const P = (_x: number, y: number) => A * y * y;
    const Q = (x: number, _y: number) => b * x * x;
    const bas = simpson((x) => P(x, 0), 0, L);
    const droite = simpson((y) => Q(L, y), 0, l);
    const haut = -simpson((x) => P(x, l), 0, L);
    const gauche = -simpson((y) => Q(0, y), 0, l);
    return [(v) => deriv((x) => Q(x, v.y!), v.x!) - deriv((y) => P(v.x!, y), v.y!), bas + droite + haut + gauche, droite];
  },
  'levi-civita': ({ A, n }) => {
    const f = (r: number) => A * r ** n;
    const g = (r: number) => f(r) ** 2;
    return [(v) => -deriv(g, v.r!) / 2, (v) => deriv(g, v.r!) / (2 * g(v.r!)), (v) => -deriv2(f, v.r!) / f(v.r!)];
  },
  'courbure-moyenne': ({ n, R, R2, c, l }) => [
    // Dérivée logarithmique de l'aire de la sphère de dimension n.
    deriv((r) => r ** n, R) / R ** n,
    deriv((t) => 4 * PI * (R2 + c * t) ** 2, 0),
    deriv((t) => 2 * PI * (R2 + c * t) * l, 0),
  ],
  clifford: ({ a, x, v, w, P }) => {
    // Matrices de Pauli : e_j = −iσ_j vérifie e_j² = −1. On les écrit en réel 4×4.
    const J = [[0, -1], [1, 0]];
    const I2 = [[1, 0], [0, 1]];
    const kron = (A: number[][], B: number[][]) => A.flatMap((l) => B.map((r) => l.flatMap((z) => r.map((y) => z * y))));
    const E = [kron([[1, 0], [0, -1]], J), kron([[0, 1], [1, 0]], J), kron(J, I2)];
    const mat = (z: number[]): number[][] => E[0]!.map((l, i) => l.map((_, j) => z.reduce((s, q, k) => s + q * E[k]![i]![j]!, 0)));
    const u = [a[0] / a[2], a[1] / a[2], 0];
    const M = mul(mul(mat(u), mat([x[0], x[1], 0])), mat(u));
    const coord = (N: number[][], k: number) => {
      const p = mul(N, E[k]!);
      return -(p[0]![0]! + p[1]![1]! + p[2]![2]! + p[3]![3]!) / 4;
    };
    const ac = mul(mat(v), mat(w)).map((l, i) => l.map((z, j) => z + mul(mat(w), mat(v))[i]![j]!));
    const psi = [Math.sqrt(P / 4), Math.sqrt(P / 4), -Math.sqrt(P / 4), Math.sqrt(P / 4)];
    const vp = mat(v).map((l) => dot(l, psi));
    return [[coord(M, 0), coord(M, 1)], ac[0]![0]!, dot(vp, vp)];
  },
  'dirac-cercle': ({ R, La }) => {
    const spec = (dec: number) => Array.from({ length: 401 }, (_, i) => (i - 200 + dec) / R);
    const dans = (dec: number) => spec(dec).filter((x) => Math.abs(x) <= La + 1e-12).length;
    return [Math.min(...spec(0.5).filter((x) => x > 0)), dans(0), dans(0.5)];
  },
  lichnerowicz: ({ n, R }) => {
    let S = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) S += 1 / R ** 2;
    return [S, S / 4, S / 4 / (n / (2 * R)) ** 2];
  },
  'conditions-bord': ({ s, x }) => {
    const S = [[s[0] / s[2], s[1] / s[2]], [s[1] / s[2], -s[0] / s[2]]];
    const Pp = x.map((_: number, i: number) => (x[i] + dot(S[i]!, x)) / 2);
    const Pm = x.map((_: number, i: number) => (x[i] - dot(S[i]!, x)) / 2);
    return [Pp, dot(Pp, Pp) - dot(Pm, Pm), dot(Pp, Pp) + dot(Pm, Pm)];
  },
  'reilly-spinorielle': ({ R, A, n }) => {
    const H = (k: number) => deriv((r) => r ** k, R) / R ** k;
    return [H(2) / 2, (H(2) / 2) * A * 4 * PI * R * R, H(n) / 2];
  },
  'borne-bord': ({ A, b }) => {
    // H le long d'un méridien (x,z) = (A sin t, b cos t) de l'ellipsoïde.
    const H = (t: number) => {
      const w = Math.sqrt((A * Math.cos(t)) ** 2 + (b * Math.sin(t)) ** 2);
      return (A * b) / w ** 3 + b / (A * w);
    };
    const m = minimum(H, 1e-6, PI / 2).y;
    return [[H(1e-6), H(PI / 2)], m / 2];
  },
  'donnees-initiales': ({ k, R, J }) => {
    const mu = (R + dot(k, [1, 1, 1]) ** 2 - dot(k, k)) / 2;
    // ½(μ + J·τ) sur R² ⊗ … : J·τ a pour carré |J|², on la représente par une matrice symétrique.
    const M = [[(mu + J[0]) / 2, J[1] / 2], [J[1] / 2, (mu - J[0]) / 2]];
    return [mu, tour((t) => M[0]![0]! * Math.cos(t) ** 2 + 2 * M[0]![1]! * Math.cos(t) * Math.sin(t) + M[1]![1]! * Math.sin(t) ** 2)];
  },
  raulot: ({ H, P }) => {
    const v = H.map((h: number, i: number) => Math.sqrt(h * h - P[i] * P[i]));
    return [v, Math.min(...v) / 2];
  },
  'esperance-conditionnelle': ({ A, B }) => {
    const n = A.length + B.length;
    const err = (X: number[], m: number) => X.reduce((s, x) => s + (x - m) ** 2, 0);
    const mA = minimum((m) => err(A, m), -1, 20);
    const mB = minimum((m) => err(B, m), -1, 20);
    return [[mA.x, mB.x], (A.length * mA.x + B.length * mB.x) / n, (mA.y + mB.y) / n];
  },
  'grands-nombres': ({ p, e, d, n }) => {
    const s2 = p * (1 - p) ** 2 + (1 - p) * p ** 2;
    return [s2, (s2 / n) * e * e, premier((k) => (s2 / k) * e * e <= 1 / d + 1e-12)];
  },
  'vecteurs-gaussiens': ({ A, B, C, mx, my, y }) => {
    // Densité jointe restreinte à Y = y : moyenne et variance par intégration.
    const det = A * B - C * C;
    const dens = (x: number) => Math.exp(-(B * (x - mx) ** 2 - 2 * C * (x - mx) * (y - my) + A * (y - my) ** 2) / (2 * det));
    const c0 = mx + (C / B) * (y - my);
    const w = 12 * Math.sqrt(A);
    const Z = simpson(dens, c0 - w, c0 + w, 4000);
    const m = simpson((x) => x * dens(x), c0 - w, c0 + w, 4000) / Z;
    const v = simpson((x) => (x - m) ** 2 * dens(x), c0 - w, c0 + w, 4000) / Z;
    return [m, v, 1 - v / A];
  },
  'theoreme-central-limite': ({ rac, mu, s, z, k }) => {
    const x = mu + (z * s) / rac;
    const ecart = Math.sqrt((rac * rac * s * s) / rac ** 4);
    return [(x - mu) / ecart, 2 * ecart, premier((n) => (2 * s) / Math.sqrt(n * rac * rac) <= (2 * s) / rac / k + 1e-12) * rac * rac];
  },
  'arret-martingales': ({ A, b, c }) => {
    // Système linéaire des marches : probabilité et durée, par itération.
    const N = A + b;
    const resout = (cst: number, bord: number) => {
      const u = Array(N + 1).fill(0) as number[];
      u[N] = bord;
      // Méthode du double balayage (matrice tridiagonale 2u_i − u_{i−1} − u_{i+1} = 2·cst).
      const [al, be] = [Array(N + 1).fill(0) as number[], Array(N + 1).fill(0) as number[]];
      for (let i = 1; i < N; i++) {
        const den = 2 - al[i - 1]!;
        al[i] = 1 / den;
        be[i] = (2 * cst + be[i - 1]!) / den;
      }
      for (let i = N - 1; i > 0; i--) u[i] = al[i]! * u[i + 1]! + be[i]!;
      return u[A]!;
    };
    return [resout(0, 1), resout(1, 0), ((A * (c + 1)) * (b * (c + 1))) / (A * b)];
  },
  'variation-brownienne': ({ d, u, n, e }) => {
    const pas = d.map((x: number) => x / u);
    const T = pas.reduce((s: number, x: number) => s + x, 0);
    // Var(Δ²) par intégration contre la densité gaussienne.
    const varCarre = (h: number) => {
      const dens = (x: number) => Math.exp((-x * x) / (2 * h)) / Math.sqrt(2 * PI * h);
      const w = 12 * Math.sqrt(h);
      return simpson((x) => (x * x - h) ** 2 * dens(x), -w, w, 2000);
    };
    return [pas.reduce((s: number, x: number) => s + varCarre(x), 0), n * varCarre(T / n), premier((k) => (2 * T * T) / k <= 1 / e + 1e-12)];
  },
  'isometrie-ito': ({ c1, c2, t1, T, al, be, T2 }) => [
    simpson((s) => c1 * c1 * (s >= 0 ? 1 : 0), 0, t1) + simpson(() => c2 * c2, t1, T),
    (v) => {
      const s = Math.sqrt(v.t!);
      return simpson((x) => (al * v.t! + be * s * x) ** 2 * Math.exp((-x * x) / 2), -10, 10) / Math.sqrt(2 * PI);
    },
    simpson((t) => al * al * t * t + be * be * t, 0, T2),
  ],
  'formule-ito': ({ n, mu, s, T }) => {
    // Dérive de f(X) : limite de E[f(x+μh+σ√h·N)−f(x)]/h, avec N = ±1 et ±√3 (quadrature exacte à l'ordre 5).
    const derive = (f: (x: number) => number, x: number, m: number, sg: number) => {
      const g = (h: number) => {
        const [a, b] = [x + m * h, sg * Math.sqrt(h)];
        return (f(a) * 2) / 3 + (f(a + Math.sqrt(3) * b) + f(a - Math.sqrt(3) * b)) / 6;
      };
      const h = 1e-4;
      return (4 * g(h) - g(2 * h) - 3 * f(x)) / (2 * h);
    };
    return [(v) => derive((x) => x ** n, v.x!, 0, 1), (v) => derive((x) => x * x, v.x!, mu, s), (mu * T) ** 2 + s * s * T];
  },
  girsanov: ({ mu, s, T }) => {
    const th = mu / s;
    const dens = (x: number) => Math.exp((-x * x) / (2 * T)) / Math.sqrt(2 * PI * T);
    const Z = (x: number) => Math.exp(-th * x - (th * th * T) / 2);
    const w = 14 * Math.sqrt(T) + 2 * Math.abs(th) * T;
    return [th, simpson((x) => Z(x) ** 2 * dens(x), -w, w, 8000), simpson((x) => x * Z(x) * dens(x), -w, w, 8000)];
  },
  'feynman-kac': ({ s, c, k, T, x0, R }) => {
    const u = (h: number, x: number) => simpson((z) => (k * (x + s * Math.sqrt(h) * z) ** 2 + c * (x + s * Math.sqrt(h) * z)) * Math.exp((-z * z) / 2), -10, 10) / Math.sqrt(2 * PI);
    return [(v) => u(v.h!, v.x!), u(T, x0), u(T, x0) * Math.exp(-R * T)];
  },
};

const ESSAIS: Valeurs[] = [
  { x: 0.8, y: 0.45, t: 1.1, r: 1.4, n: 5, xi: 0.7, h: 0.9 },
  { x: 1.7, y: -0.6, t: 0.6, r: 2.3, n: 3, xi: 1.9, h: 2.1 },
];
const proche = (a: number, b: number) => Math.abs(a - b) <= 2e-4 * Math.max(1, Math.abs(a), Math.abs(b));

function compare(d: Tirage, attendu: Reponse[], ou: string) {
  expect(attendu.length, ou).toBe(d.etapes.length);
  d.etapes.forEach((s, i) => {
    const c = s.check as ClosedCheck;
    const a = attendu[i]!;
    const la = `${ou} étape ${i + 1}`;
    if (c.kind === 'rational') {
      const v = toNumber(parseRational(c.expected)!);
      expect(proche(v, a as number), `${la} : ${v} contre ${String(a)}`).toBe(true);
    } else if (c.kind === 'rational-vector') {
      c.expected.forEach((e, j) => expect(proche(toNumber(parseRational(e)!), (a as number[])[j]!), `${la}, composante ${j + 1} : ${e} contre ${(a as number[])[j]}`).toBe(true));
    } else if (c.kind === 'formule') {
      for (const essai of ESSAIS) {
        const v = valeurEn(lire(c.expected, c), { nombres: essai, vecteurs: {}, formes: {} }, c) as number;
        const w = typeof a === 'function' ? a(essai) : (a as number);
        expect(proche(v, w), `${la} : ${v} contre ${w} pour ${c.expected}`).toBe(true);
      }
    } else throw new Error(`${la} : type non contrôlé`);
  });
}

describe('Contrôle indépendant des réponses', () => {
  it('chaque générateur a son contrôle', () => {
    expect(ENTRAINEMENTS.filter((e) => !CONTROLE[e.theoremId]).map((e) => e.theoremId)).toEqual([]);
  });
  it.each(Object.keys(CONTROLE))('%s', (id) => {
    const e = ENTRAINEMENT_DE.get(id)!;
    for (const g of GRAINES.slice(0, 12)) {
      const d = tirage(e, g);
      compare(d, CONTROLE[id]!(d.donnees as D), `${id}#${g}`);
    }
  });
});
