/**
 * Séance du jour côté interface : le programme proposé, celui en cours, et les gestes pour
 * commencer, changer d'activité ou passer. Le choix des étapes vit dans `core/parcours/seance`.
 */
import { useCallback, useMemo, useState } from 'react';
import { OBJECTIF_BY_ID, OBJECTIFS } from '@/content/objectifs';
import { cheminVers } from '@/core/parcours/chemin';
import { composer, jourLocal } from '@/core/parcours/seance';
import { useNotionQueue } from '@/components/NotionReview';
import { useReviewQueue } from '@/components/useReviewQueue';
import type { EtapeSeance, GenreEtape, Seance } from '@/storage/save';
import { useGame } from '@/storage/store';

/** Séance d'aujourd'hui, finie ou non ; celle d'un autre jour est oubliée. */
export function useSeanceDuJour(): Seance | null {
  const seance = useGame((s) => s.save.seance);
  const now = useGame((s) => s.now);
  return seance && seance.jour === jourLocal(now()) ? seance : null;
}

export interface Programme {
  /** Séance commencée aujourd'hui, ou rien. */
  seance: Seance | null;
  /** Étapes à afficher : celles de la séance, sinon la proposition. */
  etapes: EtapeSeance[];
  /** Commence la séance et rend l'adresse de la première étape. */
  commencer: () => string;
  /** Propose autre chose pour une étape pas encore commencée. */
  changer: (genre: GenreEtape) => void;
  /** Oublie la séance finie et en propose une autre. */
  encore: () => void;
}

export function useProgramme(): Programme {
  const seance = useSeanceDuJour();
  const save = useGame((s) => s.save);
  const now = useGame((s) => s.now);
  const setSeance = useGame((s) => s.setSeance);
  const revisions = useReviewQueue();
  const notionsDues = useNotionQueue();
  const [tour, setTour] = useState<Partial<Record<GenreEtape, number>>>({});
  const chemin = useMemo(() => cheminVers((OBJECTIF_BY_ID.get(save.goal ?? '') ?? OBJECTIFS[0]!).cibles), [save.goal]);

  const proposition = useMemo(
    () => composer({ now: now(), chemin, save, revisions, notionsDues }, tour),
    [now, chemin, save, revisions, notionsDues, tour],
  );

  const commencer = useCallback(() => {
    const t = now();
    setSeance({ jour: jourLocal(t), debut: t, fin: null, etapes: proposition });
    return proposition[0]?.to ?? '/';
  }, [now, proposition, setSeance]);

  const changer = useCallback(
    (genre: GenreEtape) => {
      const suivant = { ...tour, [genre]: (tour[genre] ?? 0) + 1 };
      setTour(suivant);
      if (!seance) return;
      // En cours de séance, seule l'étape demandée change : les autres restent celles prévues.
      const neuve = composer({ now: now(), chemin, save, revisions, notionsDues }, suivant).find((e) => e.genre === genre);
      if (neuve) setSeance({ ...seance, etapes: seance.etapes.map((e) => (e.genre === genre && e.etat === 'a-faire' ? neuve : e)) });
    },
    [tour, seance, now, chemin, save, revisions, notionsDues, setSeance],
  );

  const encore = useCallback(() => {
    setTour({});
    setSeance(null);
  }, [setSeance]);

  return { seance, etapes: seance?.etapes ?? proposition, commencer, changer, encore };
}
