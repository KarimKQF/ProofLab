/**
 * Vignette : petit dessin mathématique d'un cours, d'un résultat, d'une scène ou d'une planche. Décorative
 * par défaut (le titre voisin porte l'information) ; `label` la rend lisible si elle est seule.
 */
import type { CSSProperties } from 'react';
import { cx } from '@/components/ui';
import { DESSINS_COURS } from './dessins-cours';
import { DESSINS_OPERATEURS } from './dessins-operateurs';
import { DESSINS } from './dessins-resultats';
import type { CoursId } from '@/content/matieres/types';

export const hasVignette = (id: string): boolean => id in DESSINS || id in DESSINS_COURS;

export function Vignette({ id, kind = 'resultat', className, style, label }: { id: string; kind?: 'resultat' | 'cours' | 'operateur'; className?: string; style?: CSSProperties; label?: string }) {
  const dessin = kind === 'cours' ? DESSINS_COURS[id as CoursId] : kind === 'operateur' ? DESSINS_OPERATEURS[id] : DESSINS[id];
  if (!dessin) return null;
  return (
    <svg viewBox="0 0 160 100" className={cx('vignette', className)} style={style} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} data-vignette={id}>
      {dessin}
    </svg>
  );
}
