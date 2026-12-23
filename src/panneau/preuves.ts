/**
 * Preuves d'un résultat que la figure peut mettre à l'épreuve : celles où au moins une donnée
 * tombe dans une des situations. Les autres figures n'ont rien à retirer.
 */
import { DEMONSTRATION_BY_THEOREM, EXERCISE_BY_ID } from '@/content';
import type { ProofNodeSpec, ProofSpec } from '@/content/schema';
import { isGiven, type NodeId } from '@/core/proof-engine/engine';
import { clesDuResultat } from './registre';

export interface PreuveIllustree {
  cle: string;
  titre: string;
  spec: ProofSpec;
  /** Page où la construire. */
  lien: string;
}

/** Figures sans hypothèse à retirer : l'énoncé n'en a pas d'autre que son cadre (liste vérifiée par les tests). */
export const SANS_RETRAIT: ReadonlySet<string> = new Set([
  'levi-civita.difficile',
  'revetement-su2.intermediaire',
  'courbure-moyenne.difficile',
  'clifford.difficile',
  'demonstration:exponentielle',
  'rodrigues.intermediaire',
  'lichnerowicz.difficile',
  'reilly-spinorielle.difficile',
  'donnees-initiales.difficile',
]);

/** Données locales qui portent l'hypothèse à elles seules (« soit φ nulle au bord ») : proposées au retrait. */
const LOCALES: Record<string, readonly NodeId[]> = {
  'poincare.facile': ['d-phi'],
  'trace.intermediaire': ['s-rec'],
  'demonstration:distributions': ['r-u'],
  'gagliardo.difficile': ['h-cas1'],
  'dualite-interpolation.intermediaire': ['h-theta'],
};

/** Données d'une preuve qu'on peut proposer de retirer : ses hypothèses, hors cas de figure et notations locales. */
export const donneesDe = (cle: string, spec: ProofSpec): ProofNodeSpec[] => spec.nodes.filter((n) => isGiven(n) && (!n.local || LOCALES[cle]?.includes(n.id)));

/** Retrouve une preuve à partir de sa clé dans le registre des figures. */
export function preuveIllustree(cle: string): PreuveIllustree | null {
  if (cle.startsWith('demonstration:')) {
    const id = cle.slice('demonstration:'.length);
    const d = DEMONSTRATION_BY_THEOREM.get(id);
    return d ? { cle, titre: d.title, spec: d.proof, lien: `/labo/demonstration?resultat=${id}` } : null;
  }
  const [id, variante] = cle.split(':');
  const e = EXERCISE_BY_ID.get(id!);
  const spec = variante ? e?.variant.proof : e?.proof;
  return e && spec ? { cle, titre: e.title, spec, lien: `/preuve/${id}${variante ? '?variante=1' : ''}` } : null;
}

export const preuvesARetrait = (theoremId: string): PreuveIllustree[] =>
  clesDuResultat(theoremId).flatMap((cle) => (SANS_RETRAIT.has(cle) || cle.endsWith(':variante') ? [] : (preuveIllustree(cle) ?? [])));
