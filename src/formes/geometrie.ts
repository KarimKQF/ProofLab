/**
 * Géométrie des surfaces de l'espace, calculée depuis un paramétrage : plan tangent, courbures,
 * géodésiques, courbure totale. Les dérivées sont des différences centrées ; les tests les
 * comparent aux valeurs exactes connues (sphère, tore, caténoïde, selle).
 */
import { add3, base2, cross, dot3, mul3, norm3, sub3, unit3, type P2, type V3 } from '@/panneau/geometrie';

export type { P2, V3 };
export type Carte = (u: number, v: number) => V3;

const H1 = 1e-4;
const H2 = 2e-3;

export interface Repere {
  p: V3;
  fu: V3;
  fv: V3;
  /** Normale unitaire, dans le sens fu × fv. */
  n: V3;
}
export function repere(f: Carte, u: number, v: number): Repere {
  const fu = mul3(sub3(f(u + H1, v), f(u - H1, v)), 1 / (2 * H1));
  const fv = mul3(sub3(f(u, v + H1), f(u, v - H1)), 1 / (2 * H1));
  return { p: f(u, v), fu, fv, n: unit3(cross(fu, fv)) };
}

export interface Courbures {
  /** Courbure de Gauss k₁k₂. */
  K: number;
  /** Trace k₁ + k₂ de l'opérateur de forme, pour la normale fu × fv et S(X) = ∇_X n. */
  H: number;
  k1: number;
  k2: number;
  /** Élément d'aire |fu × fv|. */
  aire: number;
}
export function courbures(f: Carte, u: number, v: number): Courbures {
  const { p, fu, fv, n } = repere(f, u, v);
  const dd = (a: V3, b: V3): V3 => mul3(add3(add3(a, b), p, -2), 1 / (H2 * H2));
  const fuu = dd(f(u + H2, v), f(u - H2, v));
  const fvv = dd(f(u, v + H2), f(u, v - H2));
  const fuv = mul3(sub3(sub3(f(u + H2, v + H2), f(u + H2, v - H2)), sub3(f(u - H2, v + H2), f(u - H2, v - H2))), 1 / (4 * H2 * H2));
  const [E, F, G] = [dot3(fu, fu), dot3(fu, fv), dot3(fv, fv)];
  // S(X) = ∇_X n : ⟨S fu, fu⟩ = −⟨n, fuu⟩.
  const [L, M, N] = [-dot3(fuu, n), -dot3(fuv, n), -dot3(fvv, n)];
  const d = E * G - F * F;
  const K = (L * N - M * M) / d;
  const H = (E * N - 2 * F * M + G * L) / d;
  const r = Math.sqrt(Math.max(0, (H * H) / 4 - K));
  return { K, H, k1: H / 2 + r, k2: H / 2 - r, aire: Math.sqrt(Math.max(0, d)) };
}

/** Coordonnées (a, b) d'un vecteur tangent w = a·fu + b·fv. */
function composantes({ fu, fv }: Repere, w: V3): P2 {
  const [E, F, G] = [dot3(fu, fu), dot3(fu, fv), dot3(fv, fv)];
  const [x, y] = [dot3(w, fu), dot3(w, fv)];
  const d = E * G - F * F;
  return [(G * x - F * y) / d, (E * y - F * x) / d];
}
/** Vecteur tangent unitaire d'angle θ, compté depuis fu dans le sens direct autour de n. */
export function direction(r: Repere, theta: number): V3 {
  const e1 = unit3(r.fu);
  return add3(mul3(e1, Math.cos(theta)), cross(r.n, e1), Math.sin(theta));
}

export interface Marche {
  /** Points dans la carte, puis dans l'espace. */
  uv: P2[];
  p: V3[];
  /** Écart relatif d'une géodésique voisine partie parallèlement : J″ + KJ = 0, J(0) = 1, J′(0) = 0. */
  J: number[];
}
/** Géodésique partie de (u, v) dans la direction θ, longueur parcourue `longueur`, vitesse 1. */
export function geodesique(f: Carte, u: number, v: number, theta: number, longueur: number, pas = 0.03): Marche {
  const n = Math.max(1, Math.ceil(longueur / pas));
  const h = longueur / n;
  const r0 = repere(f, u, v);
  let x: P2 = [u, v];
  let w = composantes(r0, direction(r0, theta));
  let J: P2 = [1, 0];
  const out: Marche = { uv: [x], p: [r0.p], J: [1] };
  // Accélération dans la carte : la dérivée seconde de f dans la direction w est normale à la surface.
  const acc = ([a, b]: P2, [s, t]: P2): P2 => {
    const e = H2 / Math.max(1, Math.hypot(s, t));
    const c = f(a, b);
    const d2 = mul3(add3(add3(f(a + e * s, b + e * t), f(a - e * s, b - e * t)), c, -2), 1 / (e * e));
    const [p, q] = composantes(repere(f, a, b), d2);
    return [-p, -q];
  };
  const plus = (a: P2, b: P2, k: number): P2 => [a[0] + k * b[0], a[1] + k * b[1]];
  for (let i = 0; i < n; i++) {
    const k1 = acc(x, w);
    const w2 = plus(w, k1, h / 2);
    const k2 = acc(plus(x, w, h / 2), w2);
    const w3 = plus(w, k2, h / 2);
    const k3 = acc(plus(x, w2, h / 2), w3);
    const w4 = plus(w, k3, h);
    const k4 = acc(plus(x, w3, h), w4);
    const K0 = courbures(f, ...x).K;
    x = [x[0] + (h / 6) * (w[0] + 2 * w2[0] + 2 * w3[0] + w4[0]), x[1] + (h / 6) * (w[1] + 2 * w2[1] + 2 * w3[1] + w4[1])];
    w = [w[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), w[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    const r = repere(f, ...x);
    // Vitesse ramenée à 1 : la longueur parcourue reste le paramètre.
    const vit = norm3(add3(mul3(r.fu, w[0]), r.fv, w[1]));
    w = [w[0] / vit, w[1] / vit];
    // J″ = −KJ, schéma centré : la courbure est prise aux deux bouts.
    const K1 = courbures(f, ...x).K;
    const demi = J[1] - (h / 2) * K0 * J[0];
    const j = J[0] + h * demi;
    J = [j, demi - (h / 2) * K1 * j];
    out.uv.push(x);
    out.p.push(r.p);
    out.J.push(J[0]);
  }
  return out;
}

/** Courbure totale ∫K dA, partagée en part positive et part négative (point milieu). */
export function courbureTotale(f: Carte, [u0, u1]: P2, [v0, v1]: P2, nu = 60, nv = 90): { plus: number; moins: number; total: number } {
  let plus = 0;
  let moins = 0;
  const [du, dv] = [(u1 - u0) / nu, (v1 - v0) / nv];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const { K, aire } = courbures(f, u0 + (i + 0.5) * du, v0 + (j + 0.5) * dv);
      const q = K * aire * du * dv;
      if (q > 0) plus += q;
      else moins += q;
    }
  }
  return { plus, moins, total: plus + moins };
}

/** Longueur d'une courbe tracée dans la carte. */
export function longueur(f: Carte, uv: readonly P2[]): number {
  let s = 0;
  for (let i = 1; i < uv.length; i++) s += norm3(sub3(f(...uv[i]!), f(...uv[i - 1]!)));
  return s;
}

/**
 * Suit la normale unitaire le long d'un chemin fermé de la carte, par continuité, et rend le
 * signe au retour : +1 si elle revient à elle-même, −1 si elle est passée de l'autre côté.
 */
export function normaleSuivie(f: Carte, chemin: (t: number) => P2, n = 240): { n: V3[]; signe: number } {
  const suite: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const m = repere(f, ...chemin(i / n)).n;
    const avant = suite.at(-1);
    suite.push(avant && dot3(avant, m) < 0 ? mul3(m, -1) : m);
  }
  return { n: suite, signe: Math.sign(dot3(suite[0]!, suite.at(-1)!)) };
}

/** Lignes de coordonnées d'une surface, pour lire son relief. */
export function quadrillage(f: Carte, [u0, u1]: P2, [v0, v1]: P2, nu: number, nv: number, fin = 48): V3[][] {
  const ligne = (g: (t: number) => V3) => Array.from({ length: fin + 1 }, (_, k) => g(k / fin));
  return [
    ...Array.from({ length: nu + 1 }, (_, i) => ligne((t) => f(u0 + (i / nu) * (u1 - u0), v0 + t * (v1 - v0)))),
    ...Array.from({ length: nv + 1 }, (_, j) => ligne((t) => f(u0 + t * (u1 - u0), v0 + (j / nv) * (v1 - v0)))),
  ];
}

export interface Maillage {
  positions: Float32Array;
  normales: Float32Array;
  index: Uint32Array;
}
/**
 * Surface de niveau {F = c} dans le cube [−R, R]³, par découpage en tétraèdres. Chaque sommet
 * est ramené sur la surface par un pas de Newton ; la normale est le gradient de F.
 */
export function niveau(F: (x: number, y: number, z: number) => number, c: number, R: number, n = 40): Maillage {
  const m = n + 1;
  const val = new Float64Array(m * m * m);
  const x = (i: number) => -R + (2 * R * i) / n;
  for (let i = 0, q = 0; i < m; i++) for (let j = 0; j < m; j++) for (let k = 0; k < m; k++) val[q++] = F(x(i), x(j), x(k)) - c;
  const id = (i: number, j: number, k: number) => (i * m + j) * m + k;
  const pos: number[] = [];
  const nor: number[] = [];
  const tri: number[] = [];
  const vus = new Map<number, number>();
  const coord = (q: number): V3 => [x(Math.floor(q / (m * m))), x(Math.floor(q / m) % m), x(q % m)];
  const gradient = ([a, b, d]: V3): V3 => {
    const e = 1e-4;
    return [(F(a + e, b, d) - F(a - e, b, d)) / (2 * e), (F(a, b + e, d) - F(a, b - e, d)) / (2 * e), (F(a, b, d + e) - F(a, b, d - e)) / (2 * e)];
  };
  const sommet = (a: number, b: number): number => {
    const cle = Math.min(a, b) * m * m * m + Math.max(a, b);
    const deja = vus.get(cle);
    if (deja !== undefined) return deja;
    const t = val[a]! / (val[a]! - val[b]!);
    const [A, B] = [coord(a), coord(b)];
    let p: V3 = add3(A, sub3(B, A), t);
    const g = gradient(p);
    const g2 = dot3(g, g);
    if (g2 > 1e-6) {
      const pas = (F(...p) - c) / g2;
      if (Math.abs(pas) * Math.sqrt(g2) < (2 * R) / n) p = add3(p, g, -pas);
    }
    const u = unit3(gradient(p));
    pos.push(...p);
    nor.push(...u);
    vus.set(cle, pos.length / 3 - 1);
    return pos.length / 3 - 1;
  };
  // Tous les triangles tournent dans le même sens autour du gradient : l'éclairage en dépend.
  const triangle = (a: number, b: number, c: number) => {
    const P = (i: number): V3 => [pos[3 * i]!, pos[3 * i + 1]!, pos[3 * i + 2]!];
    const m = cross(sub3(P(b), P(a)), sub3(P(c), P(a)));
    if (dot3(m, [nor[3 * a]! + nor[3 * b]! + nor[3 * c]!, nor[3 * a + 1]! + nor[3 * b + 1]! + nor[3 * c + 1]!, nor[3 * a + 2]! + nor[3 * b + 2]! + nor[3 * c + 2]!]) < 0) tri.push(a, c, b);
    else tri.push(a, b, c);
  };
  const TETS = [[0, 1, 3, 7], [0, 1, 5, 7], [0, 4, 5, 7], [0, 2, 3, 7], [0, 2, 6, 7], [0, 4, 6, 7]] as const;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        const coins = [id(i, j, k), id(i + 1, j, k), id(i, j + 1, k), id(i + 1, j + 1, k), id(i, j, k + 1), id(i + 1, j, k + 1), id(i, j + 1, k + 1), id(i + 1, j + 1, k + 1)];
        let neg = 0;
        for (const q of coins) if (val[q]! < 0) neg++;
        if (neg === 0 || neg === 8) continue;
        for (const T of TETS) {
          const dedans = T.map((t) => coins[t]!).filter((q) => val[q]! < 0);
          const dehors = T.map((t) => coins[t]!).filter((q) => val[q]! >= 0);
          if (dedans.length === 1 || dehors.length === 1) {
            const [seul, autres] = dedans.length === 1 ? [dedans[0]!, dehors] : [dehors[0]!, dedans];
            triangle(sommet(seul, autres[0]!), sommet(seul, autres[1]!), sommet(seul, autres[2]!));
          } else if (dedans.length === 2) {
            const [a, b] = dedans as [number, number];
            const [d, e] = dehors as [number, number];
            const [q1, q2, q3, q4] = [sommet(a, d), sommet(a, e), sommet(b, e), sommet(b, d)];
            triangle(q1, q2, q3);
            triangle(q1, q3, q4);
          }
        }
      }
    }
  }
  return { positions: new Float32Array(pos), normales: new Float32Array(nor), index: new Uint32Array(tri) };
}

/** Caractéristique d'Euler S − A + F d'un maillage triangulé. */
export function euler({ positions, index }: Maillage): number {
  const aretes = new Set<number>();
  const S = positions.length / 3;
  for (let i = 0; i < index.length; i += 3) {
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]] as const) {
      const [p, q] = [index[i + a]!, index[i + b]!];
      aretes.add(Math.min(p, q) * S + Math.max(p, q));
    }
  }
  return S - aretes.size + index.length / 3;
}

/** Couleur d'une courbure : orange si elle est positive, bleu si elle est négative, gris clair à zéro. */
export function teinteCourbure(K: number, echelle = 1): [number, number, number] {
  const t = Math.tanh(K / echelle);
  const [neutre, chaud, froid] = [[0.8, 0.83, 0.87], [0.86, 0.42, 0.13], [0.16, 0.42, 0.82]] as const;
  const but = t >= 0 ? chaud : froid;
  const k = Math.abs(t);
  return [0, 1, 2].map((i) => neutre[i]! + k * (but[i]! - neutre[i]!)) as [number, number, number];
}

/* ---------- Surfaces données par une équation F = 0 ---------- */

export type Fonction = (x: number, y: number, z: number) => number;
const H3 = 1e-3;

export function gradient(F: Fonction, [x, y, z]: V3): V3 {
  const e = H1;
  return [(F(x + e, y, z) - F(x - e, y, z)) / (2 * e), (F(x, y + e, z) - F(x, y - e, z)) / (2 * e), (F(x, y, z + e) - F(x, y, z - e)) / (2 * e)];
}
/** Produit Hess F(p)·w, par différence centrée du gradient. */
function hessien(F: Fonction, p: V3, w: V3): V3 {
  return mul3(sub3(gradient(F, add3(p, w, H3)), gradient(F, add3(p, w, -H3))), 1 / (2 * H3));
}
/** Courbures d'un niveau, normale n = ∇F/|∇F| et S(X) = ∇_X n. */
export function courbureNiveau(F: Fonction, p: V3): { K: number; H: number; n: V3 } {
  const g = gradient(F, p);
  const l = norm3(g);
  const n = mul3(g, 1 / l);
  const [a, b] = base2(n);
  const [ha, hb] = [hessien(F, p, a), hessien(F, p, b)];
  const [s11, s12, s22] = [dot3(ha, a) / l, dot3(ha, b) / l, dot3(hb, b) / l];
  return { K: s11 * s22 - s12 * s12, H: s11 + s22, n };
}
/**
 * Géodésique d'un niveau, intégrée dans l'espace : l'accélération est normale à la surface.
 * Aucune carte, donc aucun pôle : le point est ramené sur le niveau à chaque pas.
 */
export function geodesiqueNiveau(F: Fonction, depart: V3, dir: V3, longueur: number, pas = 0.03): V3[] {
  const n = Math.max(1, Math.ceil(longueur / pas));
  const h = longueur / n;
  const acc = (p: V3, w: V3): V3 => {
    const g = gradient(F, p);
    return mul3(g, -dot3(hessien(F, p, w), w) / dot3(g, g));
  };
  let x = depart;
  let w = unit3(dir);
  const out: V3[] = [x];
  for (let i = 0; i < n; i++) {
    const k1 = acc(x, w);
    const w2 = add3(w, k1, h / 2);
    const k2 = acc(add3(x, w, h / 2), w2);
    const w3 = add3(w, k2, h / 2);
    const k3 = acc(add3(x, w2, h / 2), w3);
    const w4 = add3(w, k3, h);
    const k4 = acc(add3(x, w3, h), w4);
    x = add3(x, add3(add3(w, w2, 2), add3(w4, w3, 2)), h / 6);
    w = add3(w, add3(add3(k1, k2, 2), add3(k4, k3, 2)), h / 6);
    for (let j = 0; j < 2; j++) {
      const g = gradient(F, x);
      x = add3(x, g, -F(...x) / dot3(g, g));
    }
    const m = unit3(gradient(F, x));
    w = unit3(add3(w, m, -dot3(w, m)));
    out.push(x);
  }
  return out;
}

/** Angle θ de la direction de plus grande courbure k₁, compté comme dans `direction`. */
export function directionPrincipale(f: Carte, u: number, v: number): number {
  const r = repere(f, u, v);
  // Matrice de S dans la base orthonormée (e₁, e₂) du plan tangent : S w = ∇_w n.
  const S = (theta: number): V3 => {
    const [a, b] = composantes(r, direction(r, theta));
    return mul3(sub3(repere(f, u + H3 * a, v + H3 * b).n, repere(f, u - H3 * a, v - H3 * b).n), 1 / (2 * H3));
  };
  const [e1, e2] = [direction(r, 0), direction(r, Math.PI / 2)];
  const [s1, s2] = [S(0), S(Math.PI / 2)];
  return Math.atan2(dot3(s1, e2) + dot3(s2, e1), dot3(s1, e1) - dot3(s2, e2)) / 2;
}

/**
 * Trace d'une petite sphère de rayon ε sur la surface, autour de `centre` = f(u, v) : la courbe
 * qui borde le morceau de surface tout proche. Un seul tour fermé : ce morceau est un disque.
 */
export function lien(f: Carte, [u, v]: P2, centre: V3, eps: number, n = 96): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    // Direction dans la carte, mise à l'échelle de la surface.
    const d = (s: number): number => norm3(sub3(f(u + s * Math.cos(t), v + s * Math.sin(t)), centre)) - eps;
    let [a, b] = [0, eps / 4];
    while (d(b) < 0 && b < 60 * eps) b *= 1.5;
    for (let k = 0; k < 42; k++) {
      const m = (a + b) / 2;
      if (d(m) < 0) a = m;
      else b = m;
    }
    return f(u + a * Math.cos(t), v + a * Math.sin(t));
  });
}

/** Coupes d'un maillage par les plans x_axe = valeur : des segments, pour dessiner un quadrillage. */
export function coupes({ positions, index }: Maillage, axe: 0 | 1 | 2, valeurs: readonly number[]): V3[][] {
  const out: V3[][] = [];
  const P = (i: number): V3 => [positions[3 * i]!, positions[3 * i + 1]!, positions[3 * i + 2]!];
  for (let i = 0; i < index.length; i += 3) {
    const t = [P(index[i]!), P(index[i + 1]!), P(index[i + 2]!)] as const;
    for (const c of valeurs) {
      const bouts: V3[] = [];
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as const) {
        const [x, y] = [a[axe] - c, b[axe] - c];
        if (x < 0 !== y < 0) bouts.push(add3(a, sub3(b, a), x / (x - y)));
      }
      if (bouts.length === 2) out.push(bouts);
    }
  }
  return out;
}
