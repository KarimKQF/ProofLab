/** Formules à écrire soi-même, démonstration par démonstration. */
import { ECRITURE_ANALYSE } from './analyse';
import { ECRITURE_GEOMETRIE } from './geometrie';
import { ECRITURE_PROBABILITES } from './probabilites';
import type { Ecriture } from './types';

export type { LigneAEcrire } from './types';

export const ECRITURE: Ecriture = { ...ECRITURE_ANALYSE, ...ECRITURE_GEOMETRIE, ...ECRITURE_PROBABILITES };
