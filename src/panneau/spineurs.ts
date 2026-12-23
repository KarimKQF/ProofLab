/**
 * Spineurs concrets des figures de la chaîne spin. En dimension 2, un spineur est un couple de
 * nombres complexes (ψ⁺, ψ⁻) ; e₁ et e₂ agissent par deux matrices antiadjointes de carré −1.
 * Fonctions pures : les identités qu'elles servent à montrer sont vérifiées par les tests.
 */
import { memo } from './alea';
import type { Cx } from './fourier';

export type Spineur = readonly [Cx, Cx];
export type Champ = (x: number, y: number) => Spineur;

export const plus = (a: Cx, b: Cx, k = 1): Cx => [a[0] + k * b[0], a[1] + k * b[1]];
export const fois = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const conj = (a: Cx): Cx => [a[0], -a[1]];
export const cis = (t: number): Cx => [Math.cos(t), Math.sin(t)];
export const I: Cx = [0, 1];

export const plusS = (p: Spineur, q: Spineur, k = 1): Spineur => [plus(p[0], q[0], k), plus(p[1], q[1], k)];
export const foisS = (c: Cx, p: Spineur): Spineur => [fois(c, p[0]), fois(c, p[1])];
/** Produit hermitien, linéaire en la première variable. */
export const hermite = (p: Spineur, q: Spineur): Cx => plus(fois(p[0], conj(q[0])), fois(p[1], conj(q[1])));
export const carre = (p: Spineur): number => p[0][0] ** 2 + p[0][1] ** 2 + p[1][0] ** 2 + p[1][1] ** 2;
/** (a e₁ + b e₂)·ψ. */
export const clifford = (a: number, b: number, p: Spineur): Spineur => [fois([-a, b], p[1]), fois([a, b], p[0])];
/** Action de la normale au point d'angle t du cercle. */
export const normale2 = (t: number, p: Spineur): Spineur => clifford(Math.cos(t), Math.sin(t), p);
/** χ = ν·ω, avec ω = i e₁·e₂· : l'involution chirale du bord. */
export const chi = (t: number, p: Spineur): Spineur => normale2(t, [p[0], fois([-1, 0], p[1])]);
/** s = iν· : l'involution de la condition MIT. */
export const mit = (t: number, p: Spineur): Spineur => foisS(I, normale2(t, p));

/** Dérivées partielles, par différences centrées. */
export function derivees(f: Champ, x: number, y: number, h = 1e-4): [Spineur, Spineur] {
  const d = (p: Spineur, q: Spineur): Spineur => foisS([1 / (2 * h), 0], plusS(p, q, -1));
  return [d(f(x + h, y), f(x - h, y)), d(f(x, y + h), f(x, y - h))];
}
/** Opérateur de Dirac du plan. */
export function dirac(f: Champ, x: number, y: number): Spineur {
  const [a, b] = derivees(f, x, y);
  return plusS(clifford(1, 0, a), clifford(0, 1, b));
}

// ───────────── Le disque de courbure constante, de bord de longueur 2π ─────────────

/** Facteur conforme e^w du disque unité, et w'(t)/t : la métrique est e^{2w}|dx|². */
export function conforme(k: number, t: number): { ew: number; pente: number } {
  const A = 1 / (1 + Math.sqrt(Math.max(0, 1 - k)));
  const d = 1 + k * A * A * t * t;
  return { ew: (2 * A) / d, pente: (-2 * k * A * A) / d };
}
/** ∇₁ψ, ∇₂ψ et Dψ dans un repère orthonormé du disque de courbure k. */
export function derivesDuDisque(k: number, f: Champ, x: number, y: number): { n1: Spineur; n2: Spineur; D: Spineur; ew: number } {
  const { ew, pente } = conforme(k, Math.hypot(x, y));
  const [w1, w2] = [pente * x, pente * y];
  const p = f(x, y);
  const [d1, d2] = derivees(f, x, y);
  const dw = clifford(w1, w2, p);
  const u: Cx = [1 / ew, 0];
  const n = (d: Spineur, a: number, b: number, wj: number) => foisS(u, plusS(plusS(d, clifford(a, b, dw), -0.5), p, -wj / 2));
  const D = foisS(u, plusS(plusS(clifford(1, 0, d1), clifford(0, 1, d2)), dw, 0.5));
  return { n1: n(d1, 1, 0, w1), n2: n(d2, 0, 1, w2), D, ew };
}
/** Opérateur de Dirac du bord, en (cos t, sin t). */
export function diracDuBord(f: Champ, t: number): Spineur {
  const h = 1e-4;
  const g = (u: number) => f(Math.cos(u), Math.sin(u));
  const d = foisS([1 / (2 * h), 0], plusS(g(t + h), g(t - h), -1));
  const p = g(t);
  return [plus(fois([0, -1], d[0]), p[0], 0.5), plus(fois(I, d[1]), p[1], 0.5)];
}

export interface Bilan {
  /** Intégrales sur le disque de |∇ψ|², R|ψ|²/4 et |Dψ|². */
  gradient: number;
  courbure: number;
  dirac: number;
  /** Intégrales sur le disque de ⟨D²ψ, ψ⟩ et ⟨∇*∇ψ, ψ⟩, calculées sur les dérivées secondes. */
  carreD: number;
  laplacien: number;
  /** Intégrales sur le bord de ⟨𝒟ψ, ψ⟩, H|ψ|²/2, ⟨ν·Dψ, ψ⟩ et ⟨∇_νψ, ψ⟩ (parties réelles). */
  bordD: number;
  bordH: number;
  bordG: number;
  bordN: number;
}
/** Nœuds et poids de Gauss–Legendre sur [0, 1]. */
export const gauss = memo((n: number): [number, number][] =>
  Array.from({ length: n }, (_, i): [number, number] => {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5));
    let d = 1;
    for (let it = 0; it < 60; it++) {
      let [p, q] = [1, 0];
      for (let j = 0; j < n; j++) [p, q] = [((2 * j + 1) * x * p - j * q) / (j + 1), p];
      d = (n * (x * p - q)) / (x * x - 1);
      const e = p / d;
      x -= e;
      if (Math.abs(e) < 1e-15) break;
    }
    return [(1 - x) / 2, 1 / ((1 - x * x) * d * d)];
  }),
);
/** Les termes de la formule de Reilly et de sa preuve, chacun calculé à partir de sa définition. */
export function bilanDuDisque(k: number, f: Champ, nr = 14, na = 24): Bilan {
  const b: Bilan = { gradient: 0, courbure: 0, dirac: 0, carreD: 0, laplacien: 0, bordD: 0, bordH: 0, bordG: 0, bordN: 0 };
  const da = (2 * Math.PI) / na;
  const champD: Champ = (x, y) => derivesDuDisque(k, f, x, y).D;
  /** ∇ le long de ∂₁ et ∂₂ : en dimension 2, ∇*∇ = −e^{−2w} (∇₁∇₁ + ∇₂∇₂). */
  const long = (j: 'n1' | 'n2'): Champ => (x, y) => { const d = derivesDuDisque(k, f, x, y); return foisS([d.ew, 0], d[j]); };
  const [c1, c2] = [long('n1'), long('n2')];
  for (const [t, poids] of gauss(nr)) {
    for (let j = 0; j < na; j++) {
      const a = j * da;
      const [x, y] = [t * Math.cos(a), t * Math.sin(a)];
      const p = f(x, y);
      const { n1, n2, D, ew } = derivesDuDisque(k, f, x, y);
      const dv = ew * ew * t * da * poids;
      b.gradient += (carre(n1) + carre(n2)) * dv;
      b.dirac += carre(D) * dv;
      b.courbure += (k / 2) * carre(p) * dv;
      b.carreD += hermite(derivesDuDisque(k, champD, x, y).D, p)[0] * dv;
      b.laplacien -= (hermite(derivesDuDisque(k, c1, x, y).n1, p)[0] + hermite(derivesDuDisque(k, c2, x, y).n2, p)[0]) * (dv / ew);
    }
  }
  const H = Math.sqrt(Math.max(0, 1 - k));
  for (let j = 0; j < na; j++) {
    const a = j * da;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    const p = f(x, y);
    const d = derivesDuDisque(k, f, x, y);
    b.bordD += hermite(diracDuBord(f, a), p)[0] * da;
    b.bordH += (H / 2) * carre(p) * da;
    b.bordG += hermite(normale2(a, d.D), p)[0] * da;
    b.bordN += (x * hermite(d.n1, p)[0] + y * hermite(d.n2, p)[0]) * da;
  }
  return b;
}

// ───────────── Un domaine ovale du plan ─────────────

export interface PointDuBord {
  /** Longueur parcourue, position, angle de la normale, courbure du bord. */
  s: number;
  x: number;
  y: number;
  a: number;
  H: number;
  /** Spineur propre φ du bord, et solution ψ de Dψ = 0 qui a la même première moitié. */
  phi: Spineur;
  psi: Spineur;
}
export interface Ovale {
  bord: PointDuBord[];
  /** Écart quadratique moyen entre P₊ψ et P₊φ : l'erreur de la résolution. */
  residu: number;
  demiAxes: [number, number];
  /** ∫⟨𝒟ψ, ψ⟩, ∫H|ψ|²/2, ∫|ψ|² sur le bord. */
  bordD: number;
  bordH: number;
  masse: number;
  /** ∫|∇ψ|² à l'intérieur. */
  gradient: number;
  psi: Champ;
}
/** Système linéaire complexe, par élimination avec pivot. */
function resoudre(M: Cx[][], b: Cx[]): Cx[] {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.hypot(...M[r]![c]!) > Math.hypot(...M[p]![c]!)) p = r;
    [M[c], M[p]] = [M[p]!, M[c]!];
    [b[c], b[p]] = [b[p]!, b[c]!];
    const q = M[c]![c]!;
    const inv: Cx = [q[0] / (q[0] ** 2 + q[1] ** 2), -q[1] / (q[0] ** 2 + q[1] ** 2)];
    for (let r = c + 1; r < n; r++) {
      const f = fois(M[r]![c]!, inv);
      if (f[0] === 0 && f[1] === 0) continue;
      for (let j = c; j < n; j++) M[r]![j] = plus(M[r]![j]!, fois(f, M[c]![j]!), -1);
      b[r] = plus(b[r]!, fois(f, b[c]!), -1);
    }
  }
  const x: Cx[] = Array.from({ length: n }, () => [0, 0]);
  for (let r = n - 1; r >= 0; r--) {
    let v = b[r]!;
    for (let j = r + 1; j < n; j++) v = plus(v, fois(M[r]![j]!, x[j]!), -1);
    const q = M[r]![r]!;
    x[r] = fois(v, [q[0] / (q[0] ** 2 + q[1] ** 2), -q[1] / (q[0] ** 2 + q[1] ** 2)]);
  }
  return x;
}
const puissances = (z: Cx, n: number): Cx[] => {
  const out: Cx[] = [[1, 0]];
  for (let i = 1; i <= n; i++) out.push(fois(out[i - 1]!, z));
  return out;
};

/**
 * Ellipse de rapport q ≥ 1, de périmètre 2π. Le spineur φ = (e^{i(s−α)/2}, 0) est propre pour
 * l'opérateur du bord, de valeur propre ½. On cherche ψ = (u, w), u holomorphe et w
 * antiholomorphe (c'est Dψ = 0), tel que P₊ψ = P₊φ sur le bord, par moindres carrés.
 */
export const ovale = memo((q: number): Ovale => {
  const N = 14;
  const m = 160;
  const pas = (2 * Math.PI) / m;
  const vit = (A: number, B: number, t: number) => Math.hypot(A * Math.sin(t), B * Math.cos(t));
  let P = 0;
  for (let i = 0; i < 2000; i++) P += (vit(q, 1, (2 * Math.PI * (i + 0.5)) / 2000) * 2 * Math.PI) / 2000;
  const [A, B] = [(2 * Math.PI * q) / P, (2 * Math.PI) / P];
  const pts: (Omit<PointDuBord, 'psi'> & { v: number })[] = [];
  let s = 0;
  for (let i = 0; i < m; i++) {
    const t = i * pas;
    const v = vit(A, B, t);
    const a = Math.atan2(A * Math.sin(t), B * Math.cos(t));
    const alpha = a < -1e-12 ? a + 2 * Math.PI : a;
    pts.push({ s, x: A * Math.cos(t), y: B * Math.sin(t), a: alpha, H: (A * B) / v ** 3, phi: [cis((s - alpha) / 2), [0, 0]], v });
    // Simpson composé sur chaque pas.
    s += (pas / 12) * (v + 4 * vit(A, B, t + pas / 4) + 2 * vit(A, B, t + pas / 2) + 4 * vit(A, B, t + (3 * pas) / 4) + vit(A, B, t + pas));
  }
  // P₊ψ = P₊φ s'écrit u − i e^{−iα} w = φ⁺ − i e^{−iα} φ⁻.
  const n = 2 * (N + 1);
  const M: Cx[][] = Array.from({ length: n }, () => Array.from({ length: n }, (): Cx => [0, 0]));
  const b: Cx[] = Array.from({ length: n }, (): Cx => [0, 0]);
  const base = (x: number, y: number) => puissances([x / A, y / A], N);
  const lignes = pts.map((p) => {
    const z = base(p.x, p.y);
    const c = fois([0, -1], cis(-p.a));
    return [...z, ...z.map((e) => fois(c, conj(e)))];
  });
  lignes.forEach((l, i) => {
    const p = pts[i]!;
    const g = plus(p.phi[0], fois(fois([0, -1], cis(-p.a)), p.phi[1]));
    for (let r = 0; r < n; r++) {
      const cr = conj(l[r]!);
      for (let c = 0; c < n; c++) M[r]![c] = plus(M[r]![c]!, fois(cr, l[c]!), p.v);
      b[r] = plus(b[r]!, fois(cr, g), p.v);
    }
  });
  const sol = resoudre(M, b);
  const psi: Champ = (x, y) => {
    const z = base(x, y);
    let u: Cx = [0, 0];
    let w: Cx = [0, 0];
    for (let i = 0; i <= N; i++) {
      u = plus(u, fois(sol[i]!, z[i]!));
      w = plus(w, fois(sol[N + 1 + i]!, conj(z[i]!)));
    }
    return [u, w];
  };
  const bord = pts.map(({ v: _v, ...p }): PointDuBord => ({ ...p, psi: psi(p.x, p.y) }));
  let [residu, bordD, bordH, masse] = [0, 0, 0, 0];
  bord.forEach((p, i) => {
    const ds = pts[i]!.v * pas;
    const e = plusS(p.psi, p.phi, -1);
    residu += (carre(plusS(e, mit(p.a, e))) / 4) * ds;
    // 𝒟ψ = ν·T·∂_sψ + (H/2)ψ, où ν·T agit par (−i, i).
    const [d1, d2] = derivees(psi, p.x, p.y);
    const [tx, ty] = [-Math.sin(p.a), Math.cos(p.a)];
    const ds1 = plusS(foisS([tx, 0], d1), foisS([ty, 0], d2));
    bordD += (hermite([fois([0, -1], ds1[0]), fois(I, ds1[1])], p.psi)[0] + (p.H / 2) * carre(p.psi)) * ds;
    bordH += (p.H / 2) * carre(p.psi) * ds;
    masse += carre(p.psi) * ds;
  });
  let gradient = 0;
  for (const [r, poids] of gauss(14))
    for (let j = 0; j < 40; j++) {
      const a = (2 * Math.PI * j) / 40;
      const [d1, d2] = derivees(psi, A * r * Math.cos(a), B * r * Math.sin(a));
      gradient += (carre(d1) + carre(d2)) * A * B * r * poids * ((2 * Math.PI) / 40);
    }
  return { bord, residu: Math.sqrt(residu / (2 * Math.PI)), demiAxes: [A, B], bordD, bordH, masse, gradient, psi };
});
/** Les deux moitiés d'un spineur du bord pour s = iν· : leurs carrés. */
export function moities(a: number, p: Spineur): [number, number] {
  const sp = mit(a, p);
  return [carre(plusS(p, sp)) / 4, carre(plusS(p, sp, -1)) / 4];
}

// ───────────── Un tenseur de courbure en dimension 3, et ses spineurs ─────────────

export interface Courbure3 {
  /** R_ijkl = ⟨R(e_i, e_j)e_k, e_l⟩, Ric_il et R ; indices de 1 à 3. */
  R: (i: number, j: number, k: number, l: number) => number;
  ric: (i: number, l: number) => number;
  scal: number;
  /** Courbure sectionnelle du plan (e₁, e₂). */
  plan12: number;
}
/**
 * Courbures sectionnelles a, b, c des plans (f₁, f₂), (f₁, f₃), (f₂, f₃) d'un repère principal,
 * lues dans un repère (e_i) tourné de l'angle t autour de f₁ + f₂ + f₃.
 */
export function courbure3(a: number, b: number, c: number, t: number): Courbure3 {
  const K = [[0, a, b], [a, 0, c], [b, c, 0]];
  const co = Math.cos(t);
  const u = (1 - co) / 3;
  const w = Math.sin(t) / Math.sqrt(3);
  const O = [[co + u, u + w, u - w], [u - w, co + u, u + w], [u + w, u - w, co + u]];
  const R = (i: number, j: number, k: number, l: number): number => {
    let s = 0;
    for (let p = 0; p < 3; p++)
      for (let q = 0; q < 3; q++) s += O[i - 1]![p]! * O[j - 1]![q]! * K[p]![q]! * (O[k - 1]![q]! * O[l - 1]![p]! - O[k - 1]![p]! * O[l - 1]![q]!);
    return s;
  };
  const ric = (i: number, l: number) => R(1, i, l, 1) + R(2, i, l, 2) + R(3, i, l, 3);
  return { R, ric, scal: ric(1, 1) + ric(2, 2) + ric(3, 3), plan12: R(1, 2, 2, 1) };
}

/** Matrice 2 × 2 complexe, ligne par ligne. */
export type Mat = readonly [Cx, Cx, Cx, Cx];
const O2: Mat = [[0, 0], [0, 0], [0, 0], [0, 0]];
/** e_j = −iσ_j : l'action des trois vecteurs de base sur C². */
export const E3: readonly Mat[] = [
  [[0, 0], [0, -1], [0, -1], [0, 0]],
  [[0, 0], [-1, 0], [1, 0], [0, 0]],
  [[0, -1], [0, 0], [0, 0], [0, 1]],
];
export const produit = (m: Mat, n: Mat): Mat => [
  plus(fois(m[0], n[0]), fois(m[1], n[2])),
  plus(fois(m[0], n[1]), fois(m[1], n[3])),
  plus(fois(m[2], n[0]), fois(m[3], n[2])),
  plus(fois(m[2], n[1]), fois(m[3], n[3])),
];
export const somme = (m: Mat, n: Mat, k = 1): Mat => [plus(m[0], n[0], k), plus(m[1], n[1], k), plus(m[2], n[2], k), plus(m[3], n[3], k)];
export const norme = (m: Mat): number => Math.hypot(...m.flat());

export interface Sommes {
  /** Parts scalaires de (1/8) Σ R_ijkl e_i·e_j·e_k·e_l, selon la place de k, et leur total. */
  ki: number;
  kj: number;
  distincts: number;
  total: number;
  /** Taille de la matrice des termes où i, j, k sont distincts, et de ce qui n'est pas scalaire dans le total. */
  norme: number;
  reste: number;
}
export function sommes(K: Courbure3): Sommes {
  let [ki, kj, d] = [O2, O2, O2];
  for (let i = 1; i <= 3; i++)
    for (let j = 1; j <= 3; j++) {
      if (i === j) continue;
      const ij = produit(E3[i - 1]!, E3[j - 1]!);
      for (let k = 1; k <= 3; k++)
        for (let l = 1; l <= 3; l++) {
          const r = K.R(i, j, k, l) / 8;
          const m = produit(ij, produit(E3[k - 1]!, E3[l - 1]!));
          if (k === i) ki = somme(ki, m, r);
          else if (k === j) kj = somme(kj, m, r);
          else d = somme(d, m, r);
        }
    }
  const tout = somme(somme(ki, kj), d);
  const sc = (m: Mat) => (m[0][0] + m[3][0]) / 2;
  const t = sc(tout);
  return { ki: sc(ki), kj: sc(kj), distincts: sc(d), total: t, norme: norme(d), reste: norme(somme(tout, [[1, 0], [0, 0], [0, 0], [1, 0]], -t)) };
}
