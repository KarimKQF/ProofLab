/** Figure vivante d'un exercice à nombres nouveaux ; celles en relief sont chargées à part. */
import { lazy, Suspense } from 'react';
import { MathText } from '@/components/Math';
import { FIGURES_ANALYSE } from './figures-analyse';
import { FIGURES_GEOMETRIE } from './figures-geometrie';
import { FIGURES_PROBABILITES } from './figures-probabilites';
import { AIDE, aRegarder, ESSAI, FAUX, Legende, RESULTAT, type FigureCalcul as Definition, type Vue } from './outils';

const PLANES: Record<string, Definition> = { ...FIGURES_ANALYSE, ...FIGURES_GEOMETRIE, ...FIGURES_PROBABILITES };

function Dessin({ def, v }: { def: Definition; v: Vue }) {
  return (
    <>
      <def.Fig v={v} />
      <p className="mt-2 text-[13.5px] leading-relaxed text-text-2">
        <MathText text={aRegarder(def, v.etape)} />
      </p>
    </>
  );
}

const Relief = lazy(async () => {
  const { FIGURES_RELIEF } = await import('./figures-relief');
  return { default: ({ id, v }: { id: string; v: Vue }) => (FIGURES_RELIEF[id] ? <Dessin def={FIGURES_RELIEF[id]} v={v} /> : null) };
});

export function FigureCalcul({ id, v }: { id: string; v: Vue }) {
  const def = PLANES[id];
  return (
    <figure data-testid="figure-calcul">
      {def ? <Dessin def={def} v={v} /> : <Suspense fallback={<p className="p-6 text-[13.5px] text-text-3" role="status">Chargement de la figure…</p>}><Relief id={id} v={v} /></Suspense>}
      <figcaption>
        <Legende items={[[ESSAI, 'ce que tu tapes'], [RESULTAT, 'validé'], [FAUX, 'faux'], [AIDE, 'calculé ou donné']]} />
      </figcaption>
    </figure>
  );
}
