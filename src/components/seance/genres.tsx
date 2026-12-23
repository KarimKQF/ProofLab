/** Les quatre genres d'étape d'une séance : nom, verbe et dessin. */
import type { GenreEtape } from '@/storage/save';

export const GENRE: Record<GenreEtape, { nom: string; couleur: string }> = {
  revoir: { nom: 'Se souvenir', couleur: 'var(--st-miss)' },
  voir: { nom: 'Voir', couleur: 'var(--st-access)' },
  calculer: { nom: 'Calculer', couleur: 'var(--st-hyp)' },
  demontrer: { nom: 'Démontrer', couleur: 'var(--st-proved)' },
};

export function GenreIcone({ genre, className = 'h-5 w-5' }: { genre: GenreEtape; className?: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden>
      {genre === 'revoir' && <path d="M4.2 12a7.8 7.8 0 1 0 2.4-5.6M4 4.2v4.4h4.4M12 8v4.3l3 1.8" {...p} />}
      {genre === 'voir' && (
        <>
          <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z" {...p} />
          <circle cx="12" cy="12" r="2.9" {...p} />
        </>
      )}
      {genre === 'calculer' && <path d="M5 6.2h6M8 3.2v6M13.6 6.2h5.6M5.9 15.1l4.4 4.4M10.3 15.1l-4.4 4.4M13.6 15.6h5.6M13.6 19h5.6" {...p} />}
      {genre === 'demontrer' && <path d="M4 6.5h7M4 12h7M4 17.5h7M15 12.4l2.3 2.4 4-5.3" {...p} />}
    </svg>
  );
}
