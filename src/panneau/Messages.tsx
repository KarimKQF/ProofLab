/**
 * Ce que la figure répond : une hypothèse qui manque, une étape qu'elle contredit, une étape
 * qu'elle ne peut pas juger, une ligne établie, une propriété retirée.
 */
import { MathText } from '@/components/Math';
import type { NodeId } from '@/core/proof-engine/engine';
import type { Constat } from './types';
import type { Avis } from './contexte';

interface Textes {
  refDe: (id: NodeId) => string;
  texteDe: (id: NodeId) => string;
}

function Liste({ ids, refDe, texteDe }: Textes & { ids: readonly NodeId[] }) {
  return (
    <ul className="mt-1 space-y-0.5">
      {ids.map((id) => (
        <li key={id} className="flex gap-2">{refDe(id) && <span className="tabular text-text-3">{refDe(id)}</span>}<MathText text={texteDe(id)} /></li>
      ))}
    </ul>
  );
}

/** Des hypothèses sont fausses dans l'état affiché, sans qu'aucune étape n'ait été interrogée. */
export function HypothesesQuiManquent({ ids, voir, duResultat, ...t }: Textes & { ids: readonly NodeId[]; voir: string | null; /** La figure est celle d'une autre preuve : on parle du résultat, pas de la preuve en cours. */ duResultat?: boolean }) {
  return (
    <div className="rounded-lg px-3 py-2 text-[13px]" style={{ background: 'var(--st-invalid-bg)' }} data-testid="hypothese-fausse">
      <p><span className="font-medium text-invalid">Ici, {ids.length > 1 ? 'des hypothèses manquent' : 'une hypothèse manque'} :</span> {duResultat ? 'le résultat' : 'la preuve'} ne s’applique plus.</p>
      <Liste ids={ids} {...t} />
      {voir && <p className="mt-1 text-text-2"><MathText text={voir} /></p>}
    </div>
  );
}

/** Réponse à une étape vérifiée ou essayée, ou à une hypothèse retirée. */
export function MessageAvis({ avis, constat, voir, ...t }: Textes & { avis: Avis; constat: Constat | undefined; voir: string | null }) {
  const cadre = (fond: string, children: React.ReactNode, className = 'p-3 text-[13.5px]') => (
    <div className={`anim-rise rounded-lg ${className}`} style={{ background: fond }} role="status" data-testid="avis-figure" data-genre={avis.genre}>{children}</div>
  );
  if (avis.genre === 'refute') {
    return cadre(
      'var(--st-invalid-bg)',
      <>
        <p className="font-medium text-invalid">{avis.manquantes.length ? 'Avec ces prémisses, ça peut être faux' : 'Cette affirmation est fausse'}</p>
        {avis.manquantes.length > 0 ? (
          <>
            <p className="mt-0.5">{avis.surPlace ? 'Regarde ta figure' : 'Regarde cette situation'} : les prémisses y sont vraies, l’affirmation non. Ce qu’elle ne vérifie pas :</p>
            <Liste ids={avis.manquantes} {...t} />
          </>
        ) : (
          <p className="mt-0.5">Ici, toutes les hypothèses sont vraies et l’affirmation ne l’est pas. Aucune justification ne pourra la sauver.</p>
        )}
        {voir && <p className="mt-1 text-text-2"><MathText text={voir} /></p>}
      </>,
    );
  }
  if (avis.genre === 'muet') return cadre('var(--surface-2)', <p className="text-text-2"><MathText text={avis.texte} /></p>, 'px-3 py-2 text-[13px]');
  if (avis.genre === 'etabli') {
    return constat?.ok
      ? cadre('var(--st-proved-bg)', <p><span className="font-medium text-proved">Établi.</span> Bouge la figure : la ligne reste vraie tant que les hypothèses qu’elle utilise le sont.</p>, 'px-3 py-2 text-[13px]')
      : null;
  }
  return cadre(
    'var(--st-miss-bg)',
    <>
      <p className="font-medium text-miss">{avis.titre ?? `Hypothèse retirée : ${t.refDe(avis.node)}`}</p>
      {avis.titre && <p className="mt-0.5"><MathText text={t.texteDe(avis.node)} /></p>}
      <p className={avis.titre ? 'mt-1 text-text-2' : 'mt-0.5'}><MathText text={avis.texte} /></p>
    </>,
  );
}
