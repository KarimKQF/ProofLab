/**
 * Exercices à nombres nouveaux : un générateur par résultat. Chaque numéro de tirage donne
 * un exercice complet (énoncé, questions décidées exactement, corrections chiffrées).
 */
import { ENTRAINEMENT_ANALYSE } from './analyse';
import { ENTRAINEMENT_GEOMETRIE } from './geometrie';
import { alea, type Entrainement, type Tirage } from './outils';
import { ENTRAINEMENT_PROBABILITES } from './probabilites';

export type { Entrainement, Etape, Tirage } from './outils';

export const ENTRAINEMENTS: Entrainement[] = [...ENTRAINEMENT_ANALYSE, ...ENTRAINEMENT_GEOMETRIE, ...ENTRAINEMENT_PROBABILITES];

export const ENTRAINEMENT_DE = new Map(ENTRAINEMENTS.map((e) => [e.theoremId, e]));

export const tirage = (e: Entrainement, graine: number): Tirage => e.tirer(alea(graine));

/** Un numéro de tirage neuf, court à écrire dans une adresse. */
export const nouvelleGraine = (): number => Math.floor(Math.random() * 1_000_000);
