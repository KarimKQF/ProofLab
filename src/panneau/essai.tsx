/**
 * Dans l'éditeur de preuve : essayer une étape sur la figure avant de la vérifier, et lire sa
 * réponse à côté du bloc. Un essai n'est ni une vérification, ni un refus : il ne compte pas.
 */
import { useEffect, useRef } from 'react';
import { MathText } from '@/components/Math';
import { Button } from '@/components/ui';
import type { NodeId } from '@/core/proof-engine/engine';
import { useEtatPanneau, usePanneauFixe } from './contexte';

/**
 * Bouton « Chercher un contre-exemple ». Une fois la figure interrogée sur une étape, elle
 * répond de nouveau à chaque prémisse ajoutée ou retirée : on voit le contre-exemple tomber.
 */
export function EssaiFigure({ node, premisses }: { node: NodeId; premisses: readonly NodeId[] }) {
  const vue = useEtatPanneau();
  const { eprouver } = usePanneauFixe();
  const avis = vue?.avis;
  const suivi = avis?.node === node && (avis.genre === 'refute' || avis.genre === 'muet');
  const cle = premisses.join('|');
  const vues = useRef(cle);
  useEffect(() => {
    if (vues.current === cle) return;
    vues.current = cle;
    if (suivi) eprouver(node, premisses);
  }, [cle]); // eslint-disable-line react-hooks/exhaustive-deps -- ne réagit qu'à un changement de prémisses
  if (!vue?.lectures[node]?.constat) return null;
  return (
    <Button
      variant="ghost"
      onClick={() => eprouver(node, premisses)}
      title="La figure cherche un cas où tes prémisses sont vraies et l’affirmation fausse. Cela ne compte pas comme une vérification."
      data-testid="essayer-figure"
    >
      Chercher un contre-exemple
    </Button>
  );
}

/** Réponse de la figure, à côté de l'étape : la figure elle-même peut être hors de l'écran. */
export function ReponseFigure({ node }: { node: NodeId | null }) {
  const vue = useEtatPanneau();
  const { montrer } = usePanneauFixe();
  const avis = vue?.avis;
  if (!avis || avis.node !== node) return null;
  if (avis.genre === 'muet') {
    return avis.essai ? (
      <p className="mt-2 text-[13px] text-text-2" role="status" data-testid="reponse-figure"><MathText text={avis.texte} /></p>
    ) : null;
  }
  if (avis.genre !== 'refute') return null;
  return (
    <p className="mt-2 text-[13px]" role="status" data-testid="reponse-figure">
      {avis.manquantes.length ? 'La figure a un cas où tes prémisses sont vraies et l’affirmation fausse.' : 'La figure a un cas où toutes les hypothèses sont vraies et l’affirmation fausse.'}{' '}
      <button
        type="button"
        className="cursor-pointer font-medium text-accent hover:underline"
        onClick={(e) => {
          e.stopPropagation();
          montrer();
        }}
        data-testid="voir-sur-figure"
      >
        Voir ce cas
      </button>
    </p>
  );
}
