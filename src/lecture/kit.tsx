/** Pièces communes aux figures de la lecture guidée. */
import type { ReactNode } from 'react';
import { C, f2, Label, MathText, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { cx } from '@/components/ui';

export { AIDE, BORD, OBJET, Reglage, RESULTAT, Toile3D } from '@/scenes/kit';
export const FAUX = C.red;
export const GRIS = '#8d99ab';
export const HAUTEUR = 'var(--h-lecture)';

/** Nombre décimal dans une formule : virgule française, sans espace parasite. */
export const n2 = (v: number, d = 2): string => f2(v, d).replace(',', '{,}');

/** Les nombres lus sur la figure, avec la couleur de ce qu'ils mesurent. */
export function Nombres({ items }: { items: readonly { nom: string; valeur: string; color?: string; faux?: boolean }[] }) {
  return (
    <dl className="flex flex-wrap gap-2" data-testid="nombres">
      {items.map((x) => (
        <div key={x.nom} className="min-w-[104px] flex-1 rounded-lg border px-3 py-1.5" style={{ borderColor: x.faux ? FAUX : 'var(--line)', background: x.faux ? 'var(--st-invalid-bg)' : undefined }}>
          <dt className="flex items-baseline gap-1.5 text-[12.5px] leading-snug text-text-2">
            {x.color && <span aria-hidden className="h-2 w-2 shrink-0 translate-y-[-1px] rounded-full" style={{ background: x.color }} />}
            <MathText text={x.nom} />
          </dt>
          <dd className="tabular text-[16px]"><MathText text={x.valeur} /></dd>
        </div>
      ))}
    </dl>
  );
}

/** Ce que la figure dit, en une phrase : bon, neutre ou impossible. */
export function Verdict({ genre, children }: { genre: 'ok' | 'neutre' | 'faux'; children: string }) {
  const fond = { ok: 'var(--st-hyp-bg)', neutre: 'var(--surface-2)', faux: 'var(--st-invalid-bg)' }[genre];
  return (
    <p className="rounded-lg px-3.5 py-2.5 text-[14px] leading-relaxed" style={{ background: fond }} role="status" data-verdict={genre}>
      <MathText text={children} />
    </p>
  );
}

/** Une valeur comparée à une borne, sur une droite. Au-delà de la borne, la zone est rouge. */
export function Jauge({ max, valeur, borne, nom, nomBorne, color = C.orange }: { max: number; valeur: number; borne: number; nom: string; nomBorne: string; color?: string }) {
  const depasse = valeur > borne + 1e-6;
  const x = Math.min(max, Math.max(0, valeur));
  return (
    <Plot xDomain={[0, max]} yDomain={[-1, 1.25]} width={560} height={96} padding={16} grid={false} ariaLabel={`${nom} : ${f2(valeur)}. ${nomBorne} : ${f2(borne)}.`}>
      <Poly points={[[borne, -0.22], [max, -0.22], [max, 0.22], [borne, 0.22]]} fill={C.red} opacity={0.22} />
      <Segment a={[0, 0]} b={[max, 0]} color="var(--line-strong)" width={2} />
      <Segment a={[0, 0]} b={[x, 0]} color={depasse ? C.red : color} width={7} />
      <Segment a={[borne, -0.5]} b={[borne, 0.5]} color={C.violet} width={2.4} />
      <Label x={borne} y={-0.5} text={`${nomBorne} = ${f2(borne)}`} anchor="middle" dy={17} size={14} color="var(--text-2)" />
      <Label x={x} y={0.32} text={`${nom} = ${f2(valeur)}`} anchor={x > 0.8 * max ? 'end' : x < 0.2 * max ? 'start' : 'middle'} dy={-4} size={14.5} />
    </Plot>
  );
}

/** Réglages sous une figure : une ou deux colonnes selon la place. */
export function Reglages({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('grid items-end gap-x-6 gap-y-3 sm:grid-cols-2', className)}>{children}</div>;
}
