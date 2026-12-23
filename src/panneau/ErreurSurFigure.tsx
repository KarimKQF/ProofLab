/**
 * « Trouver l'erreur » : une fois la réponse donnée, la figure s'ouvre sur un cas où l'étape
 * fautive se casse, et toute la démonstration s'y lit ligne à ligne. Quand l'étape est vraie et
 * que c'est sa raison qui ne va pas, la figure le dit : elle ne juge que les affirmations.
 */
import { useEffect } from 'react';
import type { HuntItem } from '@/core/error-hunt/hunt';
import { useEtatPanneau, usePanneauFixe } from './contexte';
import type { Suite } from './moteur';
import { PanneauGeometrique } from './PanneauGeometrique';
import { fichierDuPanneau } from './registre';

/** Preuve illustrée d'une démonstration fautive ; rien si la figure n'aurait rien à montrer. */
export function cleDeLErreur(item: HuntItem): string | undefined {
  // Un cercle vicieux ne se voit pas sur une figure.
  if (item.kind === 'resultat-indisponible') return undefined;
  const cle = item.exerciseId + (item.variant ? ':variante' : '');
  return fichierDuPanneau(cle) ? cle : undefined;
}

/** Ce que la figure montre de l'erreur, selon sa nature. */
export function suiteDeLErreur(item: HuntItem): Suite & { sinon?: string } {
  if (item.kind === 'affirmation-fausse') return { seule: true };
  if (item.kind === 'justification-invalide') return { sinon: 'Sur la figure, cette ligne est vraie. C’est la raison donnée qui ne tient pas : une affirmation vraie peut être mal démontrée.' };
  return { manque: item.correction?.missing, sinon: 'Sur la figure, cette ligne est vraie. Mais la démonstration s’est servie d’une propriété qu’elle n’a jamais établie.' };
}

/** À placer dans un `PanneauProvider` dont la clé est `cleDeLErreur(item)`. */
export function ErreurSurFigure({ item, className }: { item: HuntItem; className?: string }) {
  const vue = useEtatPanneau();
  const { setLignes, eprouver } = usePanneauFixe();
  const pret = Boolean(vue?.panneau);
  useEffect(() => {
    setLignes(item.lines.map((l, i) => ({ id: l.node, ref: `(${i + 1})` })));
  }, [item, setLignes]);
  useEffect(() => {
    if (!pret) return;
    const fautive = item.lines[item.faulty[0]!]!;
    eprouver(fautive.node, fautive.premises, suiteDeLErreur(item));
  }, [pret, item, eprouver]);
  if (!vue || vue.echec) return null;
  return (
    <section className={className} aria-labelledby="titre-erreur-figure" data-testid="erreur-sur-figure">
      <h2 id="titre-erreur-figure" className="mb-2 font-serif text-[19px] leading-tight">L’étape ({item.faulty[0]! + 1}) sur la figure</h2>
      <PanneauGeometrique />
    </section>
  );
}
