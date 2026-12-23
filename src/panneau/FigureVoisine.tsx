/**
 * À côté d'une preuve qui n'a pas de figure à elle : celle d'une autre preuve du même résultat.
 * On la déforme et on lui retire des hypothèses pour voir l'énoncé ; elle ne lit pas les lignes
 * en cours, et le dit. Repliée, elle ne charge rien.
 */
import { memo, useMemo, useState } from 'react';
import { cx } from '@/components/ui';
import { etroit, PanneauProvider } from './contexte';
import { BOUTON_FIGURE, PanneauGeometrique } from './PanneauGeometrique';
import { preuveIllustree } from './preuves';

const CHOIX = 'prooflab:panneau:voisine';

/** Ouverte d'office quand elle tient à côté de la preuve ; le choix de la personne est gardé. */
export function useVoisine(): [boolean, (ouverte: boolean) => void] {
  const [ouverte, setOuverte] = useState(() => {
    try {
      return (localStorage.getItem(CHOIX) ?? (etroit() ? '0' : '1')) === '1';
    } catch {
      return !etroit();
    }
  });
  return [
    ouverte,
    (oui) => {
      setOuverte(oui);
      try {
        localStorage.setItem(CHOIX, oui ? '1' : '0');
      } catch {
        /* préférence non conservée */
      }
    },
  ];
}

interface Props {
  /** Preuve que la figure accompagne vraiment. */
  cle: string;
  ouverte?: boolean;
  basculer?: (ouverte: boolean) => void;
  className?: string;
}

export const FigureVoisine = memo(
  function FigureVoisine({ cle, ouverte = true, basculer, className }: Props) {
    const preuve = useMemo(() => preuveIllustree(cle), [cle]);
    if (!preuve) return null;
    if (!ouverte) {
      return (
        <section className={cx('flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3 py-2', className)} aria-label="Figure du résultat" data-testid="voisine-repliee">
          <p className="text-[13.5px] font-medium">Figure du résultat</p>
          <button type="button" className={BOUTON_FIGURE} aria-expanded={false} onClick={() => basculer?.(true)} data-testid="replier-figure">Montrer</button>
        </section>
      );
    }
    return (
      <PanneauProvider key={cle} cle={cle} spec={preuve.spec} session={null}>
        <PanneauGeometrique className={className} voisine={{ titre: preuve.titre, lien: preuve.lien, replier: basculer && (() => basculer(false)) }} />
      </PanneauProvider>
    );
  },
  (a, b) => a.cle === b.cle && a.ouverte === b.ouverte && a.className === b.className,
);
