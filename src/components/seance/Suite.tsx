/** Bouton « étape suivante » de la séance, posé là où l'activité se termine. */
import { useLocation } from 'react-router-dom';
import { etapeCourante } from '@/core/parcours/seance';
import { LinkButton } from '@/components/ui';
import { GENRE } from './genres';
import { useSeanceDuJour } from './useSeance';

/** Suite de la séance quand l'activité affichée vient d'en terminer une étape ; rien sinon. */
export function useSuiteSeance(): { to: string; label: string } | null {
  const seance = useSeanceDuJour();
  const { pathname } = useLocation();
  const ici = seance?.etapes.find((e) => e.to.split('?')[0] === pathname);
  if (!seance || ici?.etat !== 'fait') return null;
  const i = etapeCourante(seance.etapes);
  return i < 0 ? { to: '/seance', label: 'Voir le bilan de la séance' } : { to: seance.etapes[i]!.to, label: `Suite de la séance : ${GENRE[seance.etapes[i]!.genre].nom.toLowerCase()}` };
}

export function SuiteSeance({ className }: { className?: string }) {
  const suite = useSuiteSeance();
  if (!suite) return null;
  return (
    <LinkButton to={suite.to} variant="primary" className={className}>
      {suite.label} <span aria-hidden>→</span>
    </LinkButton>
  );
}
