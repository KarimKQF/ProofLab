/**
 * Objectifs proposés sur l'accueil : un but concret, et les résultats qui y mènent. Le chemin
 * complet se déduit du graphe de dépendances (`cheminVers`), il n'est jamais recopié ici.
 */
import type { CoursId } from './matieres/types';

export interface Objectif {
  id: string;
  title: string;
  /** Ce qu'on saura faire à la fin (texte mixte). */
  body: string;
  /** Résultats à atteindre. */
  cibles: string[];
  cours: CoursId[];
  /** Vignette et scène conseillée pour commencer. */
  vignette: string;
  scene?: string;
}

export const OBJECTIFS: Objectif[] = [
  {
    id: 'edp',
    title: 'Résoudre une EDP sans formule',
    body: 'Prouver qu’une solution existe, qu’elle est unique, et la construire par approximations.',
    cibles: ['regularite-elliptique', 'galerkin'],
    cours: ['hilbert', 'distributions', 'edp'],
    vignette: 'galerkin',
  },
  {
    id: 'spectre',
    title: 'Diagonaliser un opérateur',
    body: 'Des matrices symétriques aux opérateurs non bornés : adjoint, spectre, semi-groupes.',
    cibles: ['fredholm', 'lumer-phillips', 'friedrichs'],
    cours: ['spectral', 'hilbert'],
    vignette: 'spectral-compact',
  },
  {
    id: 'rotations',
    title: 'Des rotations aux quaternions',
    body: 'Calculer une rotation depuis son axe, puis comprendre pourquoi $SU(2)$ recouvre $SO(3)$ deux fois.',
    cibles: ['revetement-su2'],
    cours: ['lie', 'groupes', 'varietes'],
    vignette: 'revetement-su2',
    scene: 'ceinture',
  },
  {
    id: 'spineurs',
    title: 'Lire un article sur les spineurs au bord',
    body: 'De la formule de Stokes à l’opérateur de Dirac d’un bord : de quoi suivre l’article arXiv 2609.08720 (S. Raulot).',
    cibles: ['raulot'],
    cours: ['spin', 'riemann', 'spectral'],
    vignette: 'raulot',
    scene: 'balance-reilly',
  },
  {
    id: 'hasard',
    title: 'Les probabilités par la mesure',
    body: 'L’espérance conditionnelle comme projection, la loi des grands nombres, les vecteurs gaussiens.',
    cibles: ['esperance-conditionnelle', 'grands-nombres', 'vecteurs-gaussiens'],
    cours: ['probabilites', 'mesure', 'hilbert'],
    vignette: 'esperance-conditionnelle',
    scene: 'moyenne-conditionnelle',
  },
];

export const OBJECTIF_BY_ID = new Map(OBJECTIFS.map((o) => [o.id, o]));
