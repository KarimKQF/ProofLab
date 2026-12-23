/**
 * Niveau « Écrire les formules » du laboratoire de démonstration : dans la preuve modèle,
 * une à trois formules clés sont effacées et se tapent au clavier. Chaque réponse est
 * décidée exactement (`core/math/formule.ts`) ; les réponses fausses classiques ont leur
 * explication.
 */
import type { ClosedCheckData } from '../schema';

export interface LigneAEcrire {
  /** Affirmation de la preuve modèle dont la formule est effacée. */
  node: string;
  /** L'affirmation, sa formule remplacée par une case. */
  masque: string;
  check: ClosedCheckData;
}

/** Clé d'une démonstration jouable (`DEMOS`) → formules à écrire. */
export type Ecriture = Record<string, LigneAEcrire[]>;

type Formule = Extract<ClosedCheckData, { kind: 'formule' }>;

/** Case vide, à la place de la formule effacée. */
export const TROU = '\\boxed{\\,?\\,}';

export const formule = (prompt: string, gauche: string, expected: string, o: Partial<Omit<Formule, 'kind' | 'prompt' | 'expected' | 'gauche'>> = {}): Formule => ({
  kind: 'formule',
  prompt,
  gauche,
  expected,
  ...o,
  vars: o.vars ?? [],
});

export const nombre = (prompt: string, expected: string): ClosedCheckData => ({ kind: 'rational', prompt, expected });

export const nombres = (prompt: string, labels: string[], expected: string[]): ClosedCheckData => ({ kind: 'rational-vector', prompt, labels, expected });
