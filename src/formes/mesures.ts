/**
 * Mesures de l'atelier : maillage d'une forme avec sa courbure, courbure totale, éventail de
 * géodésiques et cercle géodésique, petit morceau de surface autour d'un point. Fonctions pures,
 * testées dans `src/tests/formes/mesures.test.ts`.
 */
import { add3, cross, dist3, dot3, unit3 } from '@/panneau/geometrie';
import { carteOutil, rayonDe, type Forme, type Piece, type Voisinage } from './galerie';
import { coupes, courbureNiveau, courbures, direction, directionPrincipale, geodesique, geodesiqueNiveau, niveau, quadrillage, repere, teinteCourbure, type Carte, type Courbures, type Maillage, type P2, type Repere, type V3 } from './geometrie';

/** Maillage d'une pièce : à chaque sommet, le point de la carte et la courbure de Gauss. */
export interface Maille extends Maillage {
  uv: Float32Array;
  K: Float32Array;
}

/** Les dérivées sont prises à l'intérieur : au bord d'une carte (pôle, arête), elles n'ont pas de sens. */
const rentre = (x: number, [a, b]: P2, e: number): number => Math.min(b - e * (b - a), Math.max(a + e * (b - a), x));

export function mailler({ f, u, v, mailles: [nu, nv] }: Piece): Maille {
  const n = (nu + 1) * (nv + 1);
  const m: Maille = { positions: new Float32Array(3 * n), normales: new Float32Array(3 * n), uv: new Float32Array(2 * n), K: new Float32Array(n), index: new Uint32Array(6 * nu * nv) };
  let k = 0;
  for (let i = 0; i <= nu; i++) {
    const x = u[0] + ((u[1] - u[0]) * i) / nu;
    for (let j = 0; j <= nv; j++, k++) {
      const y = v[0] + ((v[1] - v[0]) * j) / nv;
      m.positions.set(f(x, y), 3 * k);
      m.normales.set(repere(f, rentre(x, u, 2e-4), rentre(y, v, 2e-4)).n, 3 * k);
      m.uv.set([x, y], 2 * k);
      const K = courbures(f, rentre(x, u, 0.008), rentre(y, v, 0.008)).K;
      m.K[k] = Number.isFinite(K) ? K : 0;
    }
  }
  let q = 0;
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      m.index.set([a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2], q);
      q += 6;
    }
  }
  return m;
}

const NIVEAUX = new Map<string, Maille>();
/** Maillage d'une surface donnée par son équation : calculé une fois. */
function maillerNiveau(forme: Forme): Maille {
  const deja = NIVEAUX.get(forme.id);
  if (deja) return deja;
  const { F, R, n } = forme.niveau!;
  const m = niveau(F, 0, R, n);
  const K = new Float32Array(m.positions.length / 3);
  for (let i = 0; i < K.length; i++) {
    const k = courbureNiveau(F, sommet(m, i)).K;
    K[i] = Number.isFinite(k) ? k : 0;
  }
  const out: Maille = { ...m, uv: new Float32Array(2 * K.length), K };
  NIVEAUX.set(forme.id, out);
  return out;
}
const sommet = ({ positions: p }: Maillage, i: number): V3 => [p[3 * i]!, p[3 * i + 1]!, p[3 * i + 2]!];
const normale = ({ normales: p }: Maillage, i: number): V3 => [p[3 * i]!, p[3 * i + 1]!, p[3 * i + 2]!];

export const maillesDe = (forme: Forme, r: number): Maille[] => (forme.niveau ? [maillerNiveau(forme)] : forme.pieces(r).map(mailler));

/** Quadrillage fin posé sur la forme, pour lire son relief. */
export function lignesDe(forme: Forme, r: number, mailles: readonly Maille[]): V3[][] {
  if (forme.niveau) {
    const pas = Array.from({ length: 13 }, (_, i) => -1.2 + 0.2 * i);
    return [...coupes(mailles[0]!, 0, pas), ...coupes(mailles[0]!, 1, pas)];
  }
  return forme.pieces(r).flatMap((p) => quadrillage(p.f, p.u, p.v, ...p.grille));
}

/** Couleurs des sommets selon la courbure (rouge, vert, bleu dans [0, 1]). */
export function couleursK(m: Maille, echelle: number): Float32Array {
  const c = new Float32Array(3 * m.K.length);
  m.K.forEach((k, i) => c.set(teinteCourbure(k, echelle), 3 * i));
  return c;
}

/**
 * Courbure totale à la façon de Gauss : l'aire signée que la normale balaie sur la sphère unité,
 * triangle par triangle. Elle reste juste quand la courbure se concentre près d'une arête.
 */
export function courbureParNormale(mailles: readonly Maille[]): { plus: number; moins: number; total: number } {
  let plus = 0;
  let moins = 0;
  for (const m of mailles) {
    for (let i = 0; i < m.index.length; i += 3) {
      const [a, b, c] = [m.index[i]!, m.index[i + 1]!, m.index[i + 2]!];
      const [n1, n2, n3] = [normale(m, a), normale(m, b), normale(m, c)];
      const angle = 2 * Math.atan2(dot3(n1, cross(n2, n3)), 1 + dot3(n1, n2) + dot3(n2, n3) + dot3(n3, n1));
      // Sens du triangle, vu depuis la normale.
      const [p1, p2, p3] = [sommet(m, a), sommet(m, b), sommet(m, c)];
      const sens = dot3(cross(add3(p2, p1, -1), add3(p3, p1, -1)), add3(add3(n1, n2), n3));
      const q = sens < 0 ? -angle : angle;
      if (q > 0) plus += q;
      else moins += q;
    }
  }
  return { plus, moins, total: plus + moins };
}
/** Plus petite et plus grande courbure du morceau dessiné. */
export function bornesK(mailles: readonly Maille[]): P2 {
  let [a, b] = [Infinity, -Infinity];
  for (const m of mailles) {
    for (const k of m.K) {
      if (k < a) a = k;
      if (k > b) b = k;
    }
  }
  return [a, b];
}

/* ---------- Au point choisi ---------- */

type Dedans = (p: V3, uv: P2 | null) => boolean;
const dedansDe = (forme: Forme, r: number): Dedans => (forme.dedans ? (p, uv) => forme.dedans!(p, uv, r) : () => true);

/** Chemin coupé à la sortie du morceau dessiné, le dernier point posé sur le bord. */
function couper(p: V3[], uv: P2[] | null, dans: Dedans): V3[] {
  const k = p.findIndex((x, i) => !dans(x, uv ? uv[i]! : null));
  if (k < 0) return p;
  if (k === 0) return p.slice(0, 1);
  const entre = (t: number): { x: V3; m: P2 | null } => ({
    x: add3(p[k - 1]!, add3(p[k]!, p[k - 1]!, -1), t),
    m: uv ? [uv[k - 1]![0] + t * (uv[k]![0] - uv[k - 1]![0]), uv[k - 1]![1] + t * (uv[k]![1] - uv[k - 1]![1])] : null,
  });
  let [a, b] = [0, 1];
  for (let i = 0; i < 16; i++) {
    const t = (a + b) / 2;
    const { x, m } = entre(t);
    if (dans(x, m)) a = t;
    else b = t;
  }
  return [...p.slice(0, k), entre(a).x];
}

/** Chemin droit parti du point, dans la direction d'angle θ : par l'équation si elle est connue, sinon dans la carte. */
function droit(forme: Forme, r: number, f: Carte, uv: P2, rep: Repere, theta: number, longueur: number, pas: number): V3[] {
  const dans = dedansDe(forme, r);
  const F = forme.equation?.(r);
  if (F) return couper(geodesiqueNiveau(F, rep.p, direction(rep, theta), longueur, pas), null, dans);
  const g = geodesique(f, ...uv, theta, longueur, pas);
  return couper(g.p, g.uv, dans);
}

export interface AuPoint {
  r: Repere;
  c: Courbures;
  /** Toutes les courbures normales sont égales : aucune direction n'est privilégiée. */
  ombilic: boolean;
  /** Les deux chemins droits dans les directions principales : celle de k₁, puis celle de k₂. */
  axes: [V3[], V3[]];
}
export function auPoint(forme: Forme, r: number, uv: P2, long = 0.5): AuPoint {
  const o = carteOutil(forme, r, uv);
  const rep = repere(o.f, ...o.uv);
  const c = courbures(o.f, ...o.uv);
  const ombilic = c.k1 - c.k2 < 0.01;
  const theta = ombilic ? 0 : directionPrincipale(o.f, ...o.uv);
  const axe = (t: number): V3[] => [...droit(forme, r, o.f, o.uv, rep, t + Math.PI, long, 0.05).reverse(), ...droit(forme, r, o.f, o.uv, rep, t, long, 0.05).slice(1)];
  return { r: rep, c, ombilic, axes: [axe(theta), axe(theta + Math.PI / 2)] };
}

export const PAS_EVENTAIL = 0.05;
/** Chemins droits partis du point dans n directions, calculés une fois à la longueur maximale. */
export function eventail(forme: Forme, r: number, uv: P2, n = 48): V3[][] {
  const o = carteOutil(forme, r, uv);
  const rep = repere(o.f, ...o.uv);
  const L = rayonDe(forme, r);
  return Array.from({ length: n }, (_, i) => droit(forme, r, o.f, o.uv, rep, (2 * Math.PI * i) / n, L, PAS_EVENTAIL));
}
/** Début d'un chemin, sur la longueur ρ ; `atteint` est faux s'il a rencontré le bord avant. */
export function debut(chemin: readonly V3[], rho: number, longueurMax: number): { p: V3[]; atteint: boolean } {
  const n = Math.max(1, Math.ceil(longueurMax / PAS_EVENTAIL));
  const x = (rho / longueurMax) * n;
  const k = Math.floor(x + 1e-9);
  const complet = chemin.length === n + 1;
  if (k >= chemin.length - 1) return { p: [...chemin], atteint: complet && k <= n };
  const t = x - k;
  // Dernier tronçon d'un chemin coupé : plus court que le pas, on le compare en longueur.
  if (!complet && k === chemin.length - 2 && dist3(chemin[k]!, chemin[k + 1]!) < t * (longueurMax / n)) return { p: [...chemin], atteint: false };
  return { p: t < 1e-6 ? chemin.slice(0, k + 1) : [...chemin.slice(0, k + 1), add3(chemin[k]!, add3(chemin[k + 1]!, chemin[k]!, -1), Math.min(1, t))], atteint: true };
}
/** Cercle géodésique : bouts des chemins, et sa longueur s'il est entier (cordes, corrigées comme pour un cercle). */
export function cercleGeodesique(bouts: readonly { p: V3[]; atteint: boolean }[]): { points: (V3 | null)[]; longueur: number | null } {
  const points = bouts.map((b) => (b.atteint ? b.p.at(-1)! : null));
  if (points.some((p) => p === null)) return { points, longueur: null };
  const n = points.length;
  let s = 0;
  for (let i = 0; i < n; i++) s += dist3(points[i]!, points[(i + 1) % n]!);
  return { points, longueur: (s * (Math.PI / n)) / Math.sin(Math.PI / n) };
}

/* ---------- Tout près d'un point ---------- */

export interface Nappe {
  /** Rayons partis du centre : `rayons[i]` va du centre jusqu'à la petite sphère, ou jusqu'au bord. */
  rayons: V3[][];
  /** Vrai si le rayon a atteint la petite sphère. */
  atteint: boolean[];
}
export function nappe(f: Carte, [u, v]: P2, centre: V3, eps: number, dans: Dedans, n = 96, m = 10): Nappe {
  const out: Nappe = { rayons: [], atteint: [] };
  for (let i = 0; i <= n; i++) {
    const [cu, su] = [Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)];
    const at = (s: number): P2 => [u + s * cu, v + s * su];
    const loin = (s: number): number => dist3(f(...at(s)), centre) - eps;
    let [a, b] = [0, eps / 4];
    while (loin(b) < 0 && b < 60 * eps) b *= 1.5;
    for (let k = 0; k < 40; k++) {
      const c = (a + b) / 2;
      if (loin(c) < 0) a = c;
      else b = c;
    }
    let fin = a;
    let ok = true;
    if (!dans(f(...at(a)), at(a))) {
      ok = false;
      [a, b] = [0, fin];
      for (let k = 0; k < 40; k++) {
        const c = (a + b) / 2;
        if (dans(f(...at(c)), at(c))) a = c;
        else b = c;
      }
      fin = a;
    }
    out.rayons.push(Array.from({ length: m + 1 }, (_, k) => f(...at((fin * k) / m))));
    out.atteint.push(ok);
  }
  return out;
}
/** Morceaux de la trace sur la petite sphère (`cercle`), et morceaux de bord (`bord`). */
export function traces({ rayons, atteint }: Nappe): { cercle: V3[][]; bord: V3[][] } {
  const cercle: V3[][] = [];
  const bord: V3[][] = [];
  for (let i = 1; i < rayons.length; i++) {
    const cible = atteint[i] && atteint[i - 1] ? cercle : bord;
    const [p, q] = [rayons[i - 1]!.at(-1)!, rayons[i]!.at(-1)!];
    const dernier = cible.at(-1);
    if (dernier && dernier.at(-1) === p) dernier.push(q);
    else cible.push([p, q]);
  }
  return { cercle, bord };
}

export interface Loupe {
  centre: V3;
  eps: number;
  nappes: Nappe[];
  isoles: V3[];
  /** Que voit-on ? Au point courant, on distingue l'intérieur du bord. */
  situation: 'declare' | 'interieur' | 'entame' | 'bord';
}
/** Voisinage déclaré par la forme (croisement, pointe…). */
export function loupeDeclaree(v: Voisinage, forme: Forme, r: number, eps: number): Loupe {
  const dans = dedansDe(forme, r);
  return { centre: v.centre, eps, nappes: v.nappes.map((n) => nappe(n.f, n.uv, v.centre, eps, dans)), isoles: v.isoles?.(eps) ?? [], situation: 'declare' };
}
/** Voisinage du point courant. Le rayon est réduit si la petite sphère dépasse la forme elle-même. */
export function loupeAuPoint(forme: Forme, r: number, uv: P2, voulu: number): Loupe {
  const o = carteOutil(forme, r, uv);
  const centre = o.f(...o.uv);
  const dans = dedansDe(forme, r);
  let eps = voulu;
  const bon = (n: Nappe): boolean => n.rayons.every((x, i) => !n.atteint[i] || Math.abs(dist3(x.at(-1)!, centre) - eps) < 1e-4);
  let n = nappe(o.f, o.uv, centre, eps, dans);
  while (!bon(n) && eps > 0.06) {
    eps *= 0.8;
    n = nappe(o.f, o.uv, centre, eps, dans);
  }
  const plusProche = Math.min(...n.rayons.map((x, i) => (n.atteint[i] ? Infinity : dist3(x.at(-1)!, centre))));
  return { centre, eps, nappes: [n], isoles: [], situation: plusProche === Infinity ? 'interieur' : plusProche < 0.02 ? 'bord' : 'entame' };
}

/** Direction du regard et axes de l'image, pour une caméra qui vise l'origine. */
export function regard(camera: V3): { d: V3; droite: V3; haut: V3 } {
  const d = unit3(camera);
  const droite = unit3(cross([0, 0, 1], d));
  return { d, droite, haut: cross(d, droite) };
}
