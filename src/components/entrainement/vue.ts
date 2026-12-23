/** Traduit ce qui est écrit dans les champs d'un exercice en nombres et en fonctions à dessiner. */
import type { Tirage } from '@/content/entrainement';
import { FormuleErreur, lire, valeurEn } from '@/core/math/formule';
import { parseRational, toNumber } from '@/core/math/rational';
import { ESSAI, FAUX, RESULTAT, type Vue } from './outils';

export type EtatSaisie = 'essai' | 'juste' | 'faux';

const COULEUR: Record<EtatSaisie, string> = { essai: ESSAI, juste: RESULTAT, faux: FAUX };

export function nombreLu(texte: string | undefined): number | null {
  const q = texte?.trim() ? parseRational(texte) : null;
  return q ? toNumber(q) : null;
}

/** Une formule en cours de frappe est souvent illisible : la figure attend alors la suite. */
export function fonctionLue(check: Tirage['etapes'][number]['check'], texte: string | undefined): ((...x: number[]) => number) | null {
  if (check.kind !== 'formule' || !texte?.trim()) return null;
  try {
    const e = lire(texte, check);
    return (...x) => {
      const y = valeurEn(e, { nombres: Object.fromEntries(check.vars.map((n, i) => [n, x[i] ?? 0])), vecteurs: {}, formes: {} }, check);
      return typeof y === 'number' ? y : NaN;
    };
  } catch (err) {
    if (err instanceof FormuleErreur) return null;
    throw err;
  }
}

/** `etape` : première question non validée. */
export function vueDe(tirage: Tirage, saisies: Readonly<Record<number, string[]>>, etats: Readonly<Record<number, EtatSaisie>>, etape: number): Vue {
  // Une seule lecture par question : la fonction est rappelée des centaines de fois par tracé.
  const fonctions = tirage.etapes.map((e, i) => fonctionLue(e.check, saisies[i]?.[0]));
  return {
    d: tirage.donnees,
    etape,
    n: (i, j = 0) => nombreLu(saisies[i]?.[j]),
    f: (i) => fonctions[i] ?? null,
    c: (i) => COULEUR[etats[i] ?? 'essai'],
    fait: (i) => i < etape,
  };
}
