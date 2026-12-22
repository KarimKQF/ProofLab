/**
 * Matières du jeu, à deux niveaux :
 * - cinq familles (Analyse, Algèbre, Géométrie et topologie, Probabilités et statistique,
 *   Logique et méthodes) ;
 * - des cours (Théorie de la mesure, Groupes de Lie, Géométrie riemannienne…), chacun
 *   rattaché à une ou plusieurs familles.
 * Une notion, un résultat ou une figure peut appartenir à plusieurs cours : l'espérance
 * conditionnelle relève à la fois des espaces de Hilbert et des probabilités.
 */

export type FamilleId = 'analyse' | 'algebre' | 'geometrie' | 'probabilites' | 'methodes';

export const COURS_IDS = [
  'topologie',
  'calcul-differentiel',
  'mesure',
  'analyse-fonctionnelle',
  'hilbert',
  'spectral',
  'distributions',
  'fourier',
  'edo',
  'edp',
  'variations',
  'numerique',
  'algebre-lineaire',
  'groupes',
  'lie',
  'representations',
  'varietes',
  'formes',
  'riemann',
  'fibres',
  'symplectique',
  'spin',
  'probabilites',
  'processus',
  'statistique',
  'logique',
] as const;

export type CoursId = (typeof COURS_IDS)[number];

export interface Famille {
  id: FamilleId;
  title: string;
  /** Nom court, pour les pastilles. */
  short: string;
  body: string;
  /** Variable CSS de la couleur de la famille. */
  color: string;
}

export interface Cours {
  id: CoursId;
  title: string;
  /** De quoi parle ce cours, en une phrase (texte mixte). */
  subtitle: string;
  /** Familles, la principale d'abord. */
  familles: [FamilleId, ...FamilleId[]];
  /** Cours utiles à avoir vus avant. */
  avant: CoursId[];
  /** La question à laquelle le cours répond (texte mixte). */
  question: string;
}
