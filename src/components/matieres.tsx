/** Petits composants des matières : pastille d'une famille, lien vers un cours, carte de résultat. */
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { TRACKS, type CatalogEntry, type TrackId } from '@/content/catalog';
import { COURS_BY_ID, coursDuResultat, FAMILLE_BY_ID, famillePrincipale, type CoursId, type FamilleId } from '@/content/matieres';
import { MathText } from './Math';
import { cx } from './ui';
import { ETATS, type Etat } from './etats';
import { Vignette } from './vignettes/Vignette';

/** Pose la couleur d'une famille pour les classes `.teinte`, `.encre-teinte` et les vignettes. */
export const teinteDe = (f: FamilleId): CSSProperties => ({ '--teinte': FAMILLE_BY_ID.get(f)!.color }) as CSSProperties;

/** Couleur toujours accompagnée du nom de la famille. */
export function Pastille({ id, className }: { id: FamilleId; className?: string }) {
  const f = FAMILLE_BY_ID.get(id)!;
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] text-text-2', className)}>
      <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: f.color }} />
      {f.short}
    </span>
  );
}

export function CoursChip({ id, className }: { id: CoursId; className?: string }) {
  const c = COURS_BY_ID.get(id);
  if (!c) return null;
  return (
    <Link
      to={`/matieres/${id}`}
      data-cours={id}
      className={cx('inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[12.5px] text-text-2 hover:border-line-strong hover:text-text', className)}
    >
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-[3px]" style={{ background: FAMILLE_BY_ID.get(c.familles[0])!.color }} />
      {c.title}
    </Link>
  );
}

/** Carte d'un résultat : vignette, numéro, nom et état. */
export function ResultatCarte({ entry, etat, className }: { entry: CatalogEntry; etat: Etat; className?: string }) {
  const g = ETATS[etat.id];
  return (
    <Link to={`/theoreme/${entry.id}`} className={cx('tuile flex items-center gap-3 p-2.5', className)} style={teinteDe(famillePrincipale(coursDuResultat(entry.id)))}>
      <span className="teinte w-[84px] shrink-0 rounded-lg p-1">
        <Vignette id={entry.id} />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-2 tabular text-[12px]">
          <span className="tabular text-text-3">{entry.n}</span>
          <span style={{ color: g.color }}>
            <span aria-hidden>{g.glyph}</span> {g.label}
          </span>
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug">
          <MathText text={entry.name} />
        </span>
      </span>
    </Link>
  );
}

export type FiltreDeParcours = TrackId | 'tout';

/** Boutons de choix d'un parcours, au-dessus d'une liste rangée par mondes. */
export function FiltreParcours({ value, onChange }: { value: FiltreDeParcours; onChange: (v: FiltreDeParcours) => void }) {
  return (
    <span className="flex flex-wrap gap-1.5" role="group" aria-label="Parcours">
      {[{ id: 'tout' as const, title: 'Tout' }, ...TRACKS].map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={value === t.id}
          onClick={() => onChange(t.id)}
          className={cx('cursor-pointer rounded-full border px-3 py-1 text-[13px] transition-colors', value === t.id ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong')}
        >
          {t.title}
        </button>
      ))}
    </span>
  );
}

/** Bouton de filtre avec son effectif ; `color` rappelle la famille. */
export function Filtre({ id, actif, onClick, n, color, petit, children }: { id: string; actif: boolean; onClick: () => void; n: number; color?: string; petit?: boolean; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      data-filtre={id}
      className={cx(
        'inline-flex cursor-pointer items-center gap-1.5 rounded-full border transition-colors',
        petit ? 'px-2.5 py-0.5 text-[12.5px]' : 'px-3.5 py-1 text-[13.5px]',
        actif ? 'border-text-2 bg-surface-3' : 'border-line hover:border-line-strong',
        n === 0 && !actif && 'opacity-45',
      )}
    >
      {color && <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />}
      {children}
      <span className="tabular text-text-3">{n}</span>
    </button>
  );
}
