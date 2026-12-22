/** État d'avancement d'un résultat : libellé, signe et couleur, partagés par toutes les pages. */
import { useMemo } from 'react';
import { THEOREM_CATALOG } from '@/content/catalog';
import { isUnlocked, theoremMastery, type TheoremMastery } from '@/core/progression/mastery';
import { useGame } from '@/storage/store';

export type EtatId = TheoremMastery['status'] | 'verrouille';

export const ETATS: Record<EtatId, { glyph: string; label: string; color: string }> = {
  verrouille: { glyph: '⊘', label: 'Verrouillé', color: 'var(--text-3)' },
  nouveau: { glyph: '○', label: 'Accessible', color: 'var(--st-access)' },
  'en-cours': { glyph: '◐', label: 'En cours', color: 'var(--st-proved)' },
  maitrise: { glyph: '●', label: 'Maîtrisé', color: 'var(--st-hyp)' },
  fragile: { glyph: '△', label: 'Fragile', color: 'var(--st-miss)' },
};

export interface Etat {
  id: EtatId;
  unlocked: boolean;
  mastery: TheoremMastery;
}

/** État de chaque résultat du catalogue, recalculé quand la progression change. */
export function useEtats(): Map<string, Etat> {
  const exercises = useGame((s) => s.save.exercises);
  const unlockAll = useGame((s) => s.save.settings.unlockAll);
  const now = useGame((s) => s.now);
  return useMemo(() => {
    const n = now();
    return new Map(
      THEOREM_CATALOG.map((t) => {
        const unlocked = isUnlocked(t.id, exercises, unlockAll);
        const mastery = theoremMastery(t.id, exercises, n);
        return [t.id, { unlocked, mastery, id: unlocked ? mastery.status : ('verrouille' as const) }] as const;
      }),
    );
  }, [exercises, unlockAll, now]);
}
