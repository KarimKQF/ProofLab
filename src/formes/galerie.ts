/**
 * Galerie de formes : vingt surfaces à manipuler, dont six pièges qui ne sont pas des variétés
 * lisses. Données pures (paramétrages, équations, faits, raisons) ; noms et liens sont dans
 * `src/content/formes.ts`. Les affirmations chiffrées
 * (signe de la courbure, caractéristique d'Euler, retour de la normale) sont vérifiées par
 * `src/tests/formes/galerie.test.ts`.
 */
import { FORME_FICHES, type FicheForme } from '@/content/formes';
import type { Carte, Fonction, P2, V3 } from './geometrie';
import { boy, cylindre, deuxTrous, ellipsoide, enneper, enroulee, klein, moebius, pseudosphere, selle, sphere, TAU, tore } from './surfaces';

const { PI, cos, sin, sqrt, hypot, abs, max } = Math;

/** Ce qu'est la forme dessinée, comme partie de R³. */
export type Verdict = 'lisse' | 'immergee' | 'topologique' | 'non';
export const VERDICTS: { id: Verdict; label: string; court: string }[] = [
  { id: 'lisse', label: 'Oui, et elle est lisse partout', court: 'Variété lisse' },
  { id: 'immergee', label: 'Oui, mais le dessin se recoupe', court: 'Variété lisse, dessin qui se recoupe' },
  { id: 'topologique', label: 'Oui, mais avec un pli ou une pointe', court: 'Variété topologique seulement' },
  { id: 'non', label: 'Non, un voisinage au moins n’est pas un disque', court: 'Pas une variété' },
];

export type Outil = 'courbure' | 'tangent' | 'normale' | 'geodesiques' | 'voisinage';
export const OUTILS: { id: Outil; label: string }[] = [
  { id: 'courbure', label: 'Courbure' },
  { id: 'tangent', label: 'Plan tangent' },
  { id: 'normale', label: 'Normale' },
  { id: 'geodesiques', label: 'Géodésiques' },
  { id: 'voisinage', label: 'Tout près' },
];

/** Morceau de surface paramétré. */
export interface Piece {
  f: Carte;
  u: P2;
  v: P2;
  /** Nombre de mailles, puis nombre de lignes du quadrillage. */
  mailles: [number, number];
  grille: [number, number];
}
/** Voisinage d'un point : une ou plusieurs nappes y passent. */
export interface Voisinage {
  label: string;
  centre: V3;
  nappes: { f: Carte; uv: P2 }[];
  /** Points seuls à la distance ε (un fil). */
  isoles?: (eps: number) => V3[];
  texte: string;
}
export interface Forme extends FicheForme {
  groupe: 'fermee' | 'ouverte' | 'piege';
  /** Comment la fabriquer ou la reconnaître (texte mixte). */
  idee: string;
  formule: string;
  /** Un curseur qui déforme la forme. */
  reglage?: { label: string; min: number; max: number; init: number; pourcent?: boolean };
  pieces: (r: number) => Piece[];
  /** Surface donnée par une équation, sans paramétrage simple. */
  niveau?: { F: Fonction; R: number; n: number };
  /** Équation F = 0 : les géodésiques s'y calculent sans carte. */
  equation?: (r: number) => Fonction;
  /** Carte régulière des outils, quand celle du maillage a un point singulier (coordonnées polaires). */
  outil?: (r: number) => { f: Carte; de: (u: number, v: number) => P2 };
  /** Point de départ des outils, et zone où il se déplace, dans les coordonnées du maillage. */
  point?: { depart: P2; u: P2 | ((r: number) => P2); v: P2 | ((r: number) => P2) };
  /** Partie dessinée : au-delà, une géodésique est arrêtée. */
  dedans?: (p: V3, uv: P2 | null, r: number) => boolean;
  /** Chemin fermé pour promener la normale, dans la carte des outils. */
  boucle?: (t: number) => P2;
  outils: Outil[];
  /** Longueur maximale des géodésiques. */
  rayon?: number | ((r: number) => number);
  echelleK?: number;
  /** Bilan de courbure quand elle se cache dans une pointe : le calcul par mailles ne la voit pas. */
  bilan?: (r: number) => string | null;
  camera: V3;
  verdict: (r: number) => Verdict;
  pourquoi: (r: number) => string;
  /** Points et lignes où la surface cesse d'être lisse, ou se recoupe. */
  fautes?: (r: number) => { points?: V3[]; lignes?: V3[][] };
  voisinages?: (r: number) => Voisinage[];
  faits: { compacte: string; bord: string; orientable: string; chi: number; courbure: string };
  /** Une manipulation à ne pas manquer. */
  essai: { texte: string; outil?: Outil; reglage?: number; chemin?: (k: number) => P2 };
}

const polaire = (f: Carte): Carte => (r, a) => f(r * cos(a), r * sin(a));
const versXY = (r: number, a: number): P2 => [r * cos(a), r * sin(a)];
const leve = (f: Carte, h: number): Carte => (u, v) => {
  const [x, y, z] = f(u, v);
  return [x, y, z + h];
};
const cercle = (g: (t: number) => V3, n = 72): V3[] => Array.from({ length: n + 1 }, (_, i) => g((TAU * i) / n));
const segment = (a: V3, b: V3): V3[] => [a, b];

/* --- Constantes des formes --- */
const K_ENNEPER = 0.34;
const RACINE3 = sqrt(3);
const K_BOY = 0.85;
/** Les trois points du disque envoyés au point triple de la surface de Boy : z³ = (3 − √5)/2. */
const RHO_BOY = Math.cbrt((3 - sqrt(5)) / 2);
const POINTE = 0.55;
const COTE = 0.95;
const FIL = { r: 0.85, l: 0.8, bas: -0.35 };
const PLIURE = -0.6;

/** Du ballon (s = 0) au cube (s = 1) : sphère de la norme p = 2/(1 − s). Carte centrée sur la direction d. */
const boule = (s: number, d: V3, e1: V3, e2: V3): Carte => (a, b) => {
  const x: V3 = [d[0] + a * e1[0] + b * e2[0], d[1] + a * e1[1] + b * e2[1], d[2] + a * e1[2] + b * e2[2]];
  const [p, q, w] = [abs(x[0]), abs(x[1]), abs(x[2])];
  const g = max(p, q, w);
  const e = s > 0.98 ? Infinity : 2 / (1 - s);
  const n = e === Infinity ? g : g * ((p / g) ** e + (q / g) ** e + (w / g) ** e) ** (1 / e);
  return [(COTE * x[0]) / n, (COTE * x[1]) / n, (COTE * x[2]) / n];
};
const FACES: [V3, V3, V3][] = [
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, 0, -1], [0, 1, 0], [1, 0, 0]],
];
const S2 = Math.SQRT1_2;
const plan = (beta: number): Carte => (x, y) => [x * cos(beta), y, x * sin(beta)];
const whitney: Carte = (u, v) => [u * v, u, v * v + PLIURE];
const coneDe = (a: number, h: number): Carte => (x, y) => [x, y, h - a * hypot(x, y)];

const ATELIER: (Omit<Forme, keyof FicheForme> & { id: string })[] = [
  /* ---------------- Fermées ---------------- */
  {
    id: 'sphere',
    groupe: 'fermee',
    idee: 'Tous les points à la distance $r$ du centre.',
    formule: 'x^2+y^2+z^2=r^2',
    reglage: { label: 'Rayon $r$', min: 0.6, max: 1.35, init: 1 },
    pieces: (r) => [{ f: sphere(r), u: [0, PI], v: [0, TAU], mailles: [56, 88], grille: [9, 14] }],
    equation: (r) => (x, y, z) => x * x + y * y + z * z - r * r,
    point: { depart: [0.85, 0.15], u: [0.06, PI - 0.06], v: [-PI, PI] },
    boucle: (t) => [PI / 2 - 0.5, 0.15 + TAU * t],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: (r) => PI * r,
    echelleK: 1,
    camera: [2.7, -3.0, 1.9],
    verdict: () => 'lisse',
    pourquoi: () => 'C’est un niveau de $x^2+y^2+z^2$, et le gradient $2(x,y,z)$ ne s’annule nulle part dessus.',
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'oui', chi: 2, courbure: '$K=1/r^2$, la même partout' },
    essai: { texte: 'Fais grandir les géodésiques : elles se rejoignent toutes au point opposé.', outil: 'geodesiques' },
  },
  {
    id: 'ellipsoide',
    groupe: 'fermee',
    idee: 'Une sphère étirée dans une direction, tassée dans une autre.',
    formule: '\\frac{x^2}{a^2}+\\frac{y^2}{b^2}+\\frac{z^2}{c^2}=1',
    reglage: { label: 'Allonger ($c$)', min: 0.5, max: 1.65, init: 1.45 },
    pieces: (c) => [{ f: ellipsoide(0.95, 0.75, c), u: [0, PI], v: [0, TAU], mailles: [64, 88], grille: [10, 14] }],
    equation: (c) => (x, y, z) => (x / 0.95) ** 2 + (y / 0.75) ** 2 + (z / c) ** 2 - 1,
    point: { depart: [0.85, 0.1], u: [0.06, PI - 0.06], v: [-PI, PI] },
    boucle: (t) => [PI / 2 - 0.45, 0.1 + TAU * t],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 2.4,
    echelleK: 1.6,
    camera: [3.0, -3.3, 1.7],
    verdict: () => 'lisse',
    pourquoi: () => 'Un étirement linéaire envoie la sphère dessus : même surface du point de vue lisse, autre géométrie.',
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'oui', chi: 2, courbure: '$K>0$, plus forte aux pointes' },
    essai: { texte: 'Allonge-le : la courbure quitte les flancs et s’accumule aux deux pointes. Le total reste $4\\pi$.', outil: 'courbure', reglage: 1.65 },
  },
  {
    id: 'tore',
    groupe: 'fermee',
    idee: 'Un cercle qui tourne autour d’un axe ; ou un carré dont on colle les bords opposés.',
    formule: '\\bigl(\\sqrt{x^2+y^2}-1\\bigr)^2+z^2=r^2',
    reglage: { label: 'Épaisseur $r$ du tube', min: 0.15, max: 0.75, init: 0.42 },
    pieces: (r) => [{ f: tore(1, r), u: [0, TAU], v: [0, TAU], mailles: [104, 48], grille: [20, 10] }],
    equation: (r) => (x, y, z) => (hypot(x, y) - 1) ** 2 + z * z - r * r,
    point: { depart: [0, 0.95], u: [-PI, PI], v: [-PI, PI] },
    boucle: (t) => [0.05 + TAU * t, 0.9],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 2.4,
    echelleK: 1.6,
    camera: [2.5, -3.0, 2.4],
    verdict: () => 'lisse',
    pourquoi: () => 'Produit de deux cercles, ou niveau régulier de l’équation ci-dessus : les deux raisonnements suffisent.',
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'oui', chi: 0, courbure: '$K>0$ dehors, $K<0$ dedans' },
    essai: { texte: 'Regarde la courbure : autant d’orange dehors que de bleu dedans. La somme est nulle.', outil: 'courbure' },
  },
  {
    id: 'deux-trous',
    groupe: 'fermee',
    idee: 'Deux tores soudés. Aucune formule simple ne la paramètre d’un coup : on la donne par une équation.',
    formule: '\\bigl(x^2(1-x^2)-y^2\\bigr)^2+\\tfrac{z^2}2=c',
    pieces: () => [],
    niveau: { F: deuxTrous, R: 1.45, n: 46 },
    outils: ['courbure'],
    echelleK: 3,
    camera: [1.9, -2.7, 2.4],
    verdict: () => 'lisse',
    pourquoi: () => 'C’est un niveau, et le gradient ne s’y annule pas : le théorème du niveau régulier suffit, sans aucun paramétrage.',
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'oui', chi: -2, courbure: '$K$ change de signe, total $-4\\pi$' },
    essai: { texte: 'Regarde la courbure : cette fois le bleu l’emporte, et le total est $-4\\pi$.', outil: 'courbure' },
  },
  {
    id: 'klein',
    groupe: 'fermee',
    idee: 'Un carré dont on colle les bords comme pour un tore, mais une fois après un demi-tour.',
    formule: '(u,v)\\sim(u,v+2\\pi)\\sim(u+2\\pi,-v)',
    pieces: () => [{ f: klein(1.05, 0.5), u: [0, TAU], v: [0, TAU], mailles: [132, 64], grille: [22, 12] }],
    point: { depart: [5.3, 1.2], u: [0, TAU], v: [0, TAU] },
    boucle: (t) => [TAU * t, 1.0 * cos(PI * t)],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 1.5,
    echelleK: 2.5,
    camera: [2.1, -3.0, 3.3],
    verdict: () => 'immergee',
    pourquoi: () => 'La surface abstraite est lisse, sans bord ni défaut. C’est le dessin qui se recoupe : elle n’a pas la place de tenir dans $\\mathbb R^3$.',
    fautes: () => ({ lignes: [cercle((t) => klein(1.05, 0.5)(t, 0), 120)] }),
    voisinages: () => [
      { label: 'Sur la ligne de croisement', centre: klein(1.05, 0.5)(5.3, 0), nappes: [{ f: klein(1.05, 0.5), uv: [5.3, 0] }, { f: klein(1.05, 0.5), uv: [5.3, PI] }], texte: 'Deux cercles qui se croisent : deux morceaux de la surface passent ici. Sur la surface elle-même, ce sont deux points différents, chacun avec son disque.' },
      { label: 'Ailleurs', centre: klein(1.05, 0.5)(5.3, 1.2), nappes: [{ f: klein(1.05, 0.5), uv: [5.3, 1.2] }], texte: 'Un seul cercle : autour de ce point, la surface est un disque.' },
    ],
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'non', chi: 0, courbure: '$K$ change de signe, total $0$' },
    essai: { texte: 'Promène la normale : après un tour, elle pointe de l’autre côté. Il n’y a ni dedans ni dehors.', outil: 'normale' },
  },
  {
    id: 'boy',
    groupe: 'fermee',
    idee: 'Un disque dont on colle chaque point du bord avec le point opposé.',
    formule: '\\mathbb{RP}^2=S^2/\\{\\pm1\\}',
    reglage: { label: 'Refermer le disque', min: 0.35, max: 1, init: 1, pourcent: true },
    pieces: (r) => [{ f: boy(K_BOY), u: [1e-3, r], v: [0, TAU], mailles: [56, 168], grille: [7, 18] }],
    outil: () => ({ f: (x, y) => boy(K_BOY)(hypot(x, y), Math.atan2(y, x)), de: versXY }),
    point: { depart: [0.45, 0.9], u: [0.02, 1], v: [0, TAU] },
    boucle: (t) => [0, 1 - 2 * t],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 1.1,
    echelleK: 2.5,
    camera: [2.4, -2.5, 1.7],
    verdict: () => 'immergee',
    pourquoi: () => 'La surface abstraite est lisse : une sphère où l’on identifie les points opposés. Aucune surface fermée non orientable ne tient dans $\\mathbb R^3$ sans se recouper.',
    fautes: () => ({ points: [[0, 0, 0.75 * K_BOY]] }),
    voisinages: () => [
      {
        label: 'Au point triple',
        centre: [0, 0, 0.75 * K_BOY],
        nappes: [0, 1, 2].map((k) => ({ f: (x: number, y: number) => boy(K_BOY)(hypot(x, y), Math.atan2(y, x)), uv: versXY(RHO_BOY, (TAU * k) / 3) })),
        texte: 'Trois cercles : trois morceaux de la surface se traversent en ce point, comme les trois plans d’un repère.',
      },
    ],
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'non', chi: 1, courbure: '$K$ change de signe, total $2\\pi$' },
    essai: { texte: 'Referme le disque : son bord vient se coller sur lui-même, chaque point sur son opposé.', reglage: 1 },
  },
  /* ---------------- Ouvertes, ou à bord ---------------- */
  {
    id: 'cylindre',
    groupe: 'ouverte',
    idee: 'Une bande dont on colle deux bords, sans rien étirer.',
    formule: 'x^2+y^2=r^2,\\quad |z|\\le1',
    reglage: { label: 'Rayon $r$', min: 0.45, max: 1.25, init: 0.8 },
    pieces: (r) => [{ f: cylindre(r), u: [0, TAU], v: [-1, 1], mailles: [96, 12], grille: [18, 6] }],
    equation: (r) => (x, y) => x * x + y * y - r * r,
    point: { depart: [-0.1, 0.1], u: [-PI, PI], v: [-1, 1] },
    dedans: (p) => abs(p[2]) <= 1.0005,
    boucle: (t) => [-0.1 + TAU * t, 0],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 1.5,
    camera: [2.7, -3.0, 2.2],
    verdict: () => 'lisse',
    pourquoi: () => 'Lisse, avec un bord : deux cercles. Monte le point jusqu’au bord : son voisinage devient un demi-disque.',
    faits: { compacte: 'oui', bord: 'deux cercles', orientable: 'oui', chi: 0, courbure: '$K=0$, mais $H\\neq0$' },
    essai: { texte: 'Trace un cercle de géodésiques : sa longueur est $2\\pi\\rho$, exactement comme sur une feuille plate.', outil: 'geodesiques' },
  },
  {
    id: 'moebius',
    groupe: 'ouverte',
    idee: 'Une bande dont on colle deux bords après un demi-tour.',
    formule: '(u,v)\\sim(u+2\\pi,-v)',
    reglage: { label: 'Largeur', min: 0.15, max: 0.62, init: 0.42 },
    pieces: (l) => [{ f: moebius(1), u: [0, TAU], v: [-l, l], mailles: [140, 14], grille: [26, 4] }],
    point: { depart: [6, 0], u: [0, TAU], v: (l) => [-l, l] },
    dedans: (_, uv, l) => uv === null || abs(uv[1]) <= l + 5e-4,
    boucle: (t) => [TAU * t, 0],
    outils: ['courbure', 'tangent', 'normale', 'geodesiques', 'voisinage'],
    rayon: 0.9,
    echelleK: 0.6,
    camera: [2.0, -2.6, 2.3],
    verdict: () => 'lisse',
    pourquoi: () => 'Lisse, avec un bord d’un seul tenant. N’avoir qu’une face n’est pas un défaut de lissité : c’est l’orientation qui manque.',
    faits: { compacte: 'oui', bord: 'un seul cercle', orientable: 'non', chi: 0, courbure: '$K<0$ pour ce ruban-ci' },
    essai: { texte: 'Promène la normale : un tour, et elle est passée de l’autre côté sans franchir le bord.', outil: 'normale' },
  },
  {
    id: 'paraboloide',
    groupe: 'ouverte',
    idee: 'Le graphe d’une fonction : à chaque point du plan, une hauteur.',
    formule: 'z=a\\,(x^2+y^2)',
    reglage: { label: 'Creux $a$', min: 0, max: 1.1, init: 0.7 },
    pieces: (a) => [{ f: (r, t) => [r * cos(t), r * sin(t), a * r * r - 0.6], u: [0, 1.25], v: [0, TAU], mailles: [36, 80], grille: [6, 16] }],
    outil: (a) => ({ f: (x, y) => [x, y, a * (x * x + y * y) - 0.6], de: versXY }),
    equation: (a) => (x, y, z) => z - a * (x * x + y * y) + 0.6,
    point: { depart: [0.6, 1.9], u: [0, 1.25], v: [-PI, PI] },
    dedans: (p) => hypot(p[0], p[1]) <= 1.2505,
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 1.3,
    echelleK: 1.5,
    camera: [2.7, -3.0, 2.0],
    verdict: () => 'lisse',
    pourquoi: () => 'Un graphe : la projection verticale est une carte, et une seule suffit pour toute la surface.',
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'oui', chi: 1, courbure: '$K>0$, maximale au fond' },
    essai: { texte: 'Trace un cercle de géodésiques au fond : il est plus court que $2\\pi\\rho$, donc $K>0$.', outil: 'geodesiques' },
  },
  {
    id: 'selle',
    groupe: 'ouverte',
    idee: 'Le graphe d’une fonction qui monte dans une direction et descend dans l’autre.',
    formule: 'z=a\\,(x^2-y^2)',
    reglage: { label: 'Relief $a$', min: 0, max: 1, init: 0.6 },
    pieces: (a) => [{ f: selle(a), u: [-1.15, 1.15], v: [-1.15, 1.15], mailles: [44, 44], grille: [10, 10] }],
    equation: (a) => (x, y, z) => z - a * (x * x - y * y),
    point: { depart: [0, 0], u: [-1.15, 1.15], v: [-1.15, 1.15] },
    dedans: (p) => max(abs(p[0]), abs(p[1])) <= 1.1505,
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 1.2,
    echelleK: 1,
    camera: [1.7, -3.4, 2.1],
    verdict: () => 'lisse',
    pourquoi: () => 'Un graphe : la projection verticale est une carte, et une seule suffit pour toute la surface.',
    faits: { compacte: 'non (infinie)', bord: 'aucun', orientable: 'oui', chi: 1, courbure: '$K<0$ partout' },
    essai: { texte: 'Trace un cercle de géodésiques au col : il ondule, et il est plus long que $2\\pi\\rho$.', outil: 'geodesiques' },
  },
  {
    id: 'catenoide',
    groupe: 'ouverte',
    idee: 'Une chaînette qui tourne autour d’un axe.',
    formule: 'x^2+y^2=\\cosh^2z',
    reglage: { label: 'Vers l’hélicoïde', min: 0, max: 1, init: 0, pourcent: true },
    pieces: (s) => [{ f: enroulee((PI / 2) * (1 - s), 0.6), u: [-PI, PI], v: [-1.2, 1.2], mailles: [100, 36], grille: [20, 8] }],
    point: { depart: [-0.15, 0.35], u: [-PI, PI], v: [-1.2, 1.2] },
    dedans: (_, uv, s) => uv === null || (abs(uv[1]) <= 1.2005 && (s < 0.01 || abs(uv[0]) <= PI + 5e-4)),
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 1,
    echelleK: 1.6,
    camera: [3.4, -3.7, 2.1],
    verdict: () => 'lisse',
    pourquoi: () => 'Niveau régulier de son équation. Sa courbure moyenne est nulle : aucune petite déformation à bord fixé ne change son aire au premier ordre.',
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'oui', chi: 0, courbure: '$H=0$ et $K<0$' },
    essai: { texte: 'Glisse vers l’hélicoïde en gardant la courbure affichée : les couleurs ne bougent pas, rien n’est étiré.', outil: 'courbure', reglage: 1 },
  },
  {
    id: 'helicoide',
    groupe: 'ouverte',
    idee: 'Un escalier en colimaçon : une droite horizontale qui monte en tournant.',
    formule: '(\\sinh v\\,\\sin u,\\;-\\sinh v\\,\\cos u,\\;u)',
    pieces: () => [{ f: enroulee(0, 0.44), u: [-PI, PI], v: [-1.5, 1.5], mailles: [110, 36], grille: [22, 10] }],
    point: { depart: [0.4, 0.7], u: [-PI, PI], v: [-1.5, 1.5] },
    dedans: (_, uv) => uv === null || (abs(uv[1]) <= 1.5005 && abs(uv[0]) <= PI + 5e-4),
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 0.9,
    echelleK: 3,
    camera: [2.9, -3.1, 1.5],
    verdict: () => 'lisse',
    pourquoi: () => 'Un paramétrage injectif, dont les deux dérivées restent indépendantes. Vue de l’intérieur, elle a localement la géométrie d’un caténoïde.',
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'oui', chi: 1, courbure: '$H=0$ et $K<0$' },
    essai: { texte: 'Déplace le plan tangent : les deux courbures principales restent opposées, $k_1=-k_2$.', outil: 'tangent', chemin: (k) => [0.4 + 0.8 * sin(PI * k), -1.2 + 2.4 * k] },
  },
  {
    id: 'enneper',
    groupe: 'ouverte',
    idee: 'Une surface minimale qui finit par se traverser quand on l’agrandit.',
    formule: '\\Bigl(u-\\tfrac{u^3}3+uv^2,\\;v-\\tfrac{v^3}3+vu^2,\\;u^2-v^2\\Bigr)',
    reglage: { label: 'Rayon du disque de départ', min: 0.5, max: 2.1, init: 2.05 },
    pieces: (R) => [{ f: polaire(enneper(K_ENNEPER)), u: [0, R], v: [0, TAU], mailles: [48, 120], grille: [7, 20] }],
    outil: () => ({ f: enneper(K_ENNEPER), de: versXY }),
    point: { depart: [0.8, 0.5], u: (R) => [0, R], v: [0, TAU] },
    dedans: (_, uv, R) => uv === null || hypot(...uv) <= R + 5e-4,
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 0.9,
    echelleK: 4,
    camera: [2.6, -3.3, 2.2],
    verdict: (R) => (R > RACINE3 ? 'immergee' : 'lisse'),
    pourquoi: (R) =>
      R > RACINE3
        ? 'Le paramétrage est lisse partout, mais au-delà du rayon $\\sqrt3$ deux morceaux passent au même endroit : le dessin se recoupe.'
        : 'Tant que le rayon reste sous $\\sqrt3\\approx1{,}73$, elle ne se recoupe pas : une vraie sous-variété, avec un bord.',
    fautes: (R) => {
      if (R <= RACINE3 + 0.005) return {};
      // Croisements dans les plans x = 0 et y = 0 : (0, v) et (0, −v) ont même image quand v² = 3 + 3u².
      const c = (g: (s: number) => P2, m: number) => Array.from({ length: 25 }, (_, i) => enneper(K_ENNEPER)(...g(-m + (2 * m * i) / 24)));
      const m = sqrt(max(0, (R * R - 3) / 4));
      return { lignes: [c((s) => [s, sqrt(3 + 3 * s * s)], m), c((s) => [sqrt(3 + 3 * s * s), s], m)] };
    },
    voisinages: (R) =>
      R > RACINE3 + 0.1
        ? [
            { label: 'Au croisement', centre: enneper(K_ENNEPER)(0, RACINE3), nappes: [{ f: enneper(K_ENNEPER), uv: [0, RACINE3] }, { f: enneper(K_ENNEPER), uv: [0, -RACINE3] }], texte: 'Deux courbes : deux morceaux venus de deux points différents du disque se traversent ici.' },
            { label: 'Au centre', centre: [0, 0, 0], nappes: [{ f: enneper(K_ENNEPER), uv: [0, 0] }], texte: 'Un seul cercle : autour de ce point, la surface est un disque.' },
          ]
        : [{ label: 'Au centre', centre: [0, 0, 0], nappes: [{ f: enneper(K_ENNEPER), uv: [0, 0] }], texte: 'Un seul cercle : autour de ce point, la surface est un disque.' }],
    faits: { compacte: 'non (infinie)', bord: 'aucun', orientable: 'oui', chi: 1, courbure: '$H=0$ et $K<0$' },
    essai: { texte: 'Agrandis le disque de départ : la surface commence à se traverser au rayon $\\sqrt3$.', reglage: 2.05 },
  },
  {
    id: 'pseudosphere',
    groupe: 'ouverte',
    idee: 'Le pavillon d’une trompette, qui s’amincit sans fin.',
    formule: '\\Bigl(\\tfrac{\\cos u}{\\cosh v},\\;\\tfrac{\\sin u}{\\cosh v},\\;v-\\tanh v\\Bigr),\\quad v>0',
    pieces: () => [{ f: leve(pseudosphere(1), -0.95), u: [0, TAU], v: [0.06, 3], mailles: [96, 56], grille: [20, 9] }],
    point: { depart: [-0.1, 1.35], u: [-PI, PI], v: [0.06, 3] },
    dedans: (_, uv) => uv === null || (uv[1] >= 0.06 && uv[1] <= 3),
    outils: ['courbure', 'tangent', 'geodesiques', 'voisinage'],
    rayon: 0.8,
    echelleK: 1,
    camera: [2.7, -3.0, 1.5],
    verdict: () => 'lisse',
    pourquoi: () => 'Lisse une fois retiré le cercle du bas, où elle ne se prolonge pas. Hilbert l’a montré : aucune surface complète de $\\mathbb R^3$ n’a partout $K=-1$.',
    faits: { compacte: 'non (infinie)', bord: 'retiré', orientable: 'oui', chi: 0, courbure: '$K=-1$, la même partout' },
    essai: { texte: 'Trace un cercle de géodésiques : plus long que $2\\pi\\rho$, et de la même façon en tout point.', outil: 'geodesiques' },
  },
  /* ---------------- Pièges ---------------- */
  {
    id: 'cube',
    groupe: 'piege',
    idee: 'La surface d’un dé : six faces, douze arêtes, huit sommets.',
    formule: '\\max(|x|,|y|,|z|)=1',
    reglage: { label: 'Du ballon au cube', min: 0, max: 1, init: 1, pourcent: true },
    pieces: (s) => FACES.map(([d, a, b]) => ({ f: boule(s, d, a, b), u: [-1, 1] as P2, v: [-1, 1] as P2, mailles: [28, 28] as [number, number], grille: [4, 4] as [number, number] })),
    outils: ['courbure', 'voisinage'],
    echelleK: 1.4,
    bilan: (s) => (s > 0.98 ? 'Faces plates : $K=0$. Il manque $\\pi/2$ d’angle à chaque sommet, et $8\\times\\pi/2=4\\pi$ : toute la courbure de la sphère est là.' : null),
    camera: [3.1, -3.7, 2.4],
    verdict: (s) => (s > 0.98 ? 'topologique' : 'lisse'),
    pourquoi: (s) =>
      s > 0.98
        ? 'En continu, c’est une sphère : on peut le gonfler sans déchirer. Mais aux arêtes et aux sommets, aucun plan n’est tangent.'
        : 'Arrondi, même très peu, il a un plan tangent partout : c’est une sphère déformée.',
    fautes: (s) => {
      if (s <= 0.98) return {};
      const c = COTE;
      const lignes: V3[][] = [];
      for (const a of [-c, c]) for (const b of [-c, c]) lignes.push(segment([a, b, -c], [a, b, c]), segment([a, -c, b], [a, c, b]), segment([-c, a, b], [c, a, b]));
      return { lignes };
    },
    voisinages: (s) => {
      const lieu = (label: string, d: V3, e1: V3, e2: V3, texte: string): Voisinage => {
        const f = boule(s, d, e1, e2);
        return { label, centre: f(0, 0), nappes: [{ f, uv: [0, 0] }], texte };
      };
      return [
        lieu('Un sommet', [1, -1, 1], [S2, S2, 0], [-0.41, 0.41, 0.82], 'Un seul cercle, cassé en trois arcs : le voisinage est bien un disque, plié. En continu, rien à redire ; c’est la dérivée qui manque.'),
        lieu('Une arête', [1, -1, 0], [S2, S2, 0], [0, 0, 1], 'Un seul cercle, plié en deux : un disque, mais sans plan tangent le long du pli.'),
        lieu('Une face', [1, 0, 0], [0, 1, 0], [0, 0, 1], 'Un seul cercle, et bien plat : ici tout va bien.'),
      ];
    },
    faits: { compacte: 'oui', bord: 'aucun', orientable: 'oui', chi: 2, courbure: 'nulle sur les faces ; $\\pi/2$ à chaque sommet' },
    essai: { texte: 'Pars du ballon et va vers le cube : la courbure se réfugie dans les huit sommets. Le total reste $4\\pi$.', outil: 'courbure', reglage: 0.93 },
  },
  {
    id: 'cone',
    groupe: 'piege',
    idee: 'Un cornet : une seule nappe, avec sa pointe.',
    formule: 'z=-a\\sqrt{x^2+y^2}',
    reglage: { label: 'Pente $a$', min: 0, max: 1.6, init: 1 },
    pieces: (a) => [{ f: (r, t) => [r * cos(t), r * sin(t), POINTE - a * r], u: [0, 1.15], v: [0, TAU], mailles: [20, 88], grille: [6, 18] }],
    point: { depart: [0.5, -0.9], u: [0.02, 1.15], v: [-PI, PI] },
    outils: ['courbure', 'tangent', 'voisinage'],
    bilan: (a) => (a < 0.01 ? null : `Le flanc se déroule à plat : $K=0$. La courbure est cachée dans la pointe, où il manque un angle de $${(2 * (1 - 1 / sqrt(1 + a * a))).toFixed(2).replace('.', '{,}')}\\,\\pi$.`),
    camera: [2.7, -3.1, 1.7],
    verdict: (a) => (a < 0.01 ? 'lisse' : 'topologique'),
    pourquoi: (a) => (a < 0.01 ? 'À pente nulle il n’y a plus de pointe : c’est un disque plat.' : 'Aplati, c’est un disque : une variété, en continu. Mais à la pointe aucun plan n’est tangent, et le plan tangent voisin bascule quand on tourne autour.'),
    fautes: (a) => (a < 0.01 ? {} : { points: [[0, 0, POINTE]] }),
    voisinages: (a) => [
      { label: 'À la pointe', centre: [0, 0, POINTE], nappes: [{ f: coneDe(a, POINTE), uv: [0, 0] }], texte: 'Un seul cercle : même à la pointe, le voisinage est un disque, mais froissé. C’est la dérivée qui manque, pas la continuité.' },
      { label: 'Sur le flanc', centre: coneDe(a, POINTE)(0.45, -0.55), nappes: [{ f: coneDe(a, POINTE), uv: [0.45, -0.55] }], texte: 'Un seul cercle : autour de ce point, la surface est un disque lisse.' },
    ],
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'oui', chi: 1, courbure: '$K=0$ hors de la pointe' },
    essai: { texte: 'Approche le plan tangent de la pointe, puis tourne autour : il bascule, il n’a pas de limite.', outil: 'tangent', chemin: (k) => (k < 0.35 ? [0.5 - 0.43 * (k / 0.35), -0.9] : [0.07, -0.9 + (TAU * (k - 0.35)) / 0.65]) },
  },
  {
    id: 'double-cone',
    groupe: 'piege',
    idee: 'Deux cornets qui se touchent par la pointe.',
    formule: 'x^2+y^2=z^2',
    pieces: () => [1, -1].map((e) => ({ f: ((r: number, t: number): V3 => [r * cos(t), r * sin(t), e * r]) as Carte, u: [0, 1.1] as P2, v: [0, TAU] as P2, mailles: [16, 80] as [number, number], grille: [5, 16] as [number, number] })),
    outils: ['voisinage'],
    camera: [2.9, -3.3, 1.5],
    verdict: () => 'non',
    pourquoi: () => 'Retire la pointe : tout petit voisinage se sépare en deux morceaux. Un disque privé d’un point reste d’un seul tenant.',
    fautes: () => ({ points: [[0, 0, 0]] }),
    voisinages: () => [
      { label: 'À la pointe', centre: [0, 0, 0], nappes: [{ f: coneDe(1, 0), uv: [0, 0] }, { f: coneDe(-1, 0), uv: [0, 0] }], texte: 'Deux cercles séparés : deux disques attachés par un seul point. Ce n’est pas un disque.' },
      { label: 'Sur une nappe', centre: [0.45, -0.5, hypot(0.45, 0.5)], nappes: [{ f: coneDe(-1, 0), uv: [0.45, -0.5] }], texte: 'Un seul cercle : partout ailleurs, la surface est lisse.' },
    ],
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'sans objet', chi: 1, courbure: '$K=0$ hors de la pointe' },
    essai: { texte: 'Regarde tout près de la pointe : deux cercles, là où une surface n’en montre qu’un.', outil: 'voisinage' },
  },
  {
    id: 'deux-plans',
    groupe: 'piege',
    idee: 'Deux feuilles qui se traversent le long d’une droite.',
    formule: '(z-mx)(z+mx)=0',
    reglage: { label: 'Angle entre les plans', min: 0, max: 90, init: 70 },
    pieces: (deg) => [1, -1].map((e) => ({ f: plan((e * deg * PI) / 360), u: [-1.15, 1.15] as P2, v: [-1, 1] as P2, mailles: [2, 2] as [number, number], grille: [8, 6] as [number, number] })),
    outils: ['voisinage'],
    camera: [0.9, -3.4, 2.1],
    verdict: (deg) => (deg < 0.5 ? 'lisse' : 'non'),
    pourquoi: (deg) => (deg < 0.5 ? 'À angle nul, les deux plans n’en font plus qu’un.' : 'Près de la droite commune on voit quatre demi-plans. Un disque coupé par une droite n’a que deux côtés.'),
    fautes: (deg) => (deg < 0.5 ? {} : { lignes: [segment([0, -1, 0], [0, 1, 0])] }),
    voisinages: (deg) => [
      { label: 'Sur la droite commune', centre: [0, 0, 0], nappes: deg < 0.5 ? [{ f: plan(0), uv: [0, 0] }] : [1, -1].map((e) => ({ f: plan((e * deg * PI) / 360), uv: [0, 0] as P2 })), texte: deg < 0.5 ? 'Un seul cercle : il ne reste qu’un plan.' : 'Deux cercles qui se croisent en deux points : aucun disque n’a un tel bord.' },
      { label: 'Ailleurs', centre: plan((deg * PI) / 360)(0.7, -0.3), nappes: [{ f: plan((deg * PI) / 360), uv: [0.7, -0.3] }], texte: 'Un seul cercle : loin de la droite, c’est un plan.' },
    ],
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'sans objet', chi: 1, courbure: '$K=0$ hors de la droite' },
    essai: { texte: 'Regarde tout près de la droite commune, puis referme l’angle : les deux cercles se confondent.', outil: 'voisinage' },
  },
  {
    id: 'antenne',
    groupe: 'piege',
    idee: 'Une boule de Noël avec son fil : une surface d’un côté, une courbe de l’autre.',
    formule: 'S^2\\cup\\{(0,0,z):1\\le z\\le2\\}',
    pieces: () => [{ f: leve(sphere(FIL.r), FIL.bas), u: [0, PI], v: [0, TAU], mailles: [48, 80], grille: [8, 14] }],
    outils: ['voisinage'],
    camera: [2.7, -3.0, 1.7],
    verdict: () => 'non',
    pourquoi: () => 'Elle est de dimension $2$ sur la boule et de dimension $1$ sur le fil. À la jonction, ni l’un ni l’autre.',
    fautes: () => ({ points: [[0, 0, FIL.bas + FIL.r]], lignes: [segment([0, 0, FIL.bas + FIL.r], [0, 0, FIL.bas + FIL.r + FIL.l])] }),
    voisinages: () => [
      { label: 'À la jonction', centre: [0, 0, FIL.bas + FIL.r], nappes: [{ f: (x, y) => [x, y, FIL.bas + sqrt(max(0, FIL.r ** 2 - x * x - y * y))], uv: [0, 0] }], isoles: (e) => [[0, 0, FIL.bas + FIL.r + e]], texte: 'Un cercle et un point seul : un disque avec un poil. Ni un disque, ni un segment.' },
      { label: 'Sur le fil', centre: [0, 0, FIL.bas + FIL.r + 0.42], nappes: [], isoles: (e) => [[0, 0, FIL.bas + FIL.r + 0.42 + Math.min(e, 0.37)], [0, 0, FIL.bas + FIL.r + 0.42 - Math.min(e, 0.37)]], texte: 'Deux points : ici, l’objet est une courbe. Il n’a pas la même dimension partout.' },
    ],
    faits: { compacte: 'oui', bord: 'sans objet', orientable: 'sans objet', chi: 2, courbure: '$K=1$ sur la sphère' },
    essai: { texte: 'Regarde tout près de la jonction, puis sur le fil : la dimension change.', outil: 'voisinage' },
  },
  {
    id: 'parapluie',
    groupe: 'piege',
    idee: 'Une feuille qui se traverse le long d’une demi-droite, et se pince au bout.',
    formule: '(u,v)\\mapsto(uv,\\;u,\\;v^2)',
    pieces: () => [{ f: whitney, u: [-1, 1], v: [-1.2, 1.2], mailles: [36, 48], grille: [8, 12] }],
    outils: ['voisinage'],
    camera: [2.5, -2.6, 2.1],
    verdict: () => 'non',
    pourquoi: () => 'À la pointe, la dérivée du paramétrage perd un rang, et ce défaut résiste : une petite déformation ne le fait pas disparaître.',
    fautes: () => ({ points: [[0, 0, PLIURE]], lignes: [segment([0, 0, PLIURE], [0, 0, 1.44 + PLIURE])] }),
    voisinages: () => [
      { label: 'À la pointe', centre: [0, 0, PLIURE], nappes: [{ f: whitney, uv: [0, 0] }], texte: 'Une courbe en huit, qui se recoupe une fois : ce n’est pas le bord d’un disque plongé.' },
      { label: 'Sur la ligne double', centre: [0, 0, 0.64 + PLIURE], nappes: [{ f: whitney, uv: [0, 0.8] }, { f: whitney, uv: [0, -0.8] }], texte: 'Deux cercles qui se croisent : deux nappes se traversent.' },
    ],
    faits: { compacte: 'non (infini)', bord: 'aucun', orientable: 'sans objet', chi: 1, courbure: '$K\\le0$ hors de la pointe' },
    essai: { texte: 'Compare la pointe et la ligne double : un huit d’un côté, deux cercles de l’autre.', outil: 'voisinage' },
  },
];
/** Fiche (nom, notions liées) et atelier (géométrie), réunis. */
export const FORMES: Forme[] = ATELIER.map((a) => ({ ...FORME_FICHES.find((f) => f.id === a.id)!, ...a }));

export const GROUPES: { id: Forme['groupe']; label: string }[] = [
  { id: 'fermee', label: 'Fermées' },
  { id: 'ouverte', label: 'Ouvertes ou à bord' },
  // Le nom ne donne pas la réponse : certaines sont des variétés topologiques, d'autres non.
  { id: 'piege', label: 'À trancher' },
];
export const FORME_BY_ID = new Map(FORMES.map((f) => [f.id, f]));

const evalue = <T,>(x: T | ((r: number) => T), r: number): T => (typeof x === 'function' ? (x as (r: number) => T)(r) : x);
/** Zone où le point se déplace. */
export const zoneDuPoint = (forme: Forme, r: number): { u: P2; v: P2 } | null => (forme.point ? { u: evalue(forme.point.u, r), v: evalue(forme.point.v, r) } : null);
export const rayonDe = (forme: Forme, r: number): number => evalue(forme.rayon ?? 1, r);

/** Carte des outils et point correspondant, pour un point (u, v) du maillage. */
export function carteOutil(forme: Forme, r: number, [u, v]: P2): { f: Carte; uv: P2 } {
  const o = forme.outil?.(r);
  return o ? { f: o.f, uv: o.de(u, v) } : { f: forme.pieces(r)[0]!.f, uv: [u, v] };
}
