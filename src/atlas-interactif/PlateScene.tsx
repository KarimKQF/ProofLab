/**
 * Mise en page commune d'une planche interactive, en deux lectures :
 *   guidée (par défaut) : la figure en grand, et à côté un seul geste à la fois ; le constat
 *   n'apparaît qu'une fois le geste fait, la formule vient à la fin ;
 *   libre : tous les réglages, toutes les observations et l'identité d'un coup.
 * Les observations restent toutes dans la page (liste lue par les lecteurs d'écran), cochées
 * quand un geste de la personne les a réalisées. Rien n'est écrit dans la progression : les
 * coches ne vivent que le temps de la visite.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, cx } from '@/components/ui';
import { MathText } from '@/components/Math';
import { Claim } from '@/labs/kit';
import { separer } from './gestes';

export interface PlatePanel {
  title: string;
  render: () => ReactNode;
  /** Occuper toute la largeur de la grille (par exemple une vue 3D sous deux figures 2D). */
  wide?: boolean;
}

export interface Observation {
  id: string;
  /** Texte mixte (français + LaTeX). */
  text: string;
  /** Vrai quand l'état courant de la figure réalise l'observation. */
  done: boolean;
}

export interface Reading {
  /** Libellé mixte. */
  label: string;
  /** Valeur (texte mixte). */
  value: string;
  status: 'exact' | 'numerique' | 'illustratif';
}

const GUIDE_KEY = 'prooflab:atlas:guide';
const readFree = (): boolean => {
  try {
    return localStorage.getItem(GUIDE_KEY) === 'libre';
  } catch {
    return false;
  }
};

function Valeurs({ readings, className }: { readings: Reading[]; className?: string }) {
  if (!readings.length) return null;
  return (
    <dl className={cx('space-y-1 text-[13.5px]', className)} data-readings>
      {readings.map((r) => (
        <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-3" data-reading={r.label} data-status={r.status}>
          <dt className="flex items-baseline gap-1.5 text-text-2">
            <MathText text={r.label} />
            {r.status !== 'exact' && <Claim status={r.status} />}
          </dt>
          <dd className="tabular">
            <MathText text={r.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function PlateScene({
  n,
  panels,
  identity,
  controls,
  observations,
  readings = [],
  note,
}: {
  n: number;
  panels: PlatePanel[];
  /** Identité de la planche, en LaTeX (texte mixte). */
  identity?: string;
  controls: ReactNode;
  observations: Observation[];
  readings?: Reading[];
  /** Précision sur ce qui est exact ou seulement illustratif. */
  note?: string;
}) {
  const [free, setFree] = useState(readFree);
  const [index, setIndex] = useState(0);
  /** Observations réalisées par un geste, quelle que soit l'étape. */
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  /** Étapes du guide réussies pendant qu'elles étaient affichées. */
  const [passed, setPassed] = useState<ReadonlySet<string>>(() => new Set());
  const [touched, setTouched] = useState(false);
  const [touchedStep, setTouchedStep] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const touch = () => {
    setTouched(true);
    setTouchedStep(true);
  };
  const touchKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' && e.key !== 'Shift') touch();
  };
  const capture = { onInputCapture: touch, onPointerDownCapture: touch, onClickCapture: touch, onKeyDownCapture: touchKey };

  const doneKey = observations
    .filter((o) => o.done)
    .map((o) => o.id)
    .join('|');
  useEffect(() => {
    if (!doneKey || !touched) return;
    setSeen((prev) => {
      const ids = doneKey.split('|').filter((id) => !prev.has(id));
      return ids.length ? new Set([...prev, ...ids]) : prev;
    });
  }, [doneKey, touched]);

  const gestes = useMemo(() => observations.map((o) => separer(n, o.id, o.text)), [n, observations]);
  const total = observations.length + 1;
  const current = observations[index];
  const ok = !!current && (passed.has(current.id) || (touchedStep && current.done));
  const okId = ok ? current.id : '';
  useEffect(() => {
    if (okId) setPassed((prev) => (prev.has(okId) ? prev : new Set(prev).add(okId)));
  }, [okId]);

  const go = (i: number) => {
    setIndex(i);
    setTouchedStep(false);
    panel.current?.focus({ preventScroll: true });
  };
  const choose = (libre: boolean) => {
    setFree(libre);
    try {
      localStorage.setItem(GUIDE_KEY, libre ? 'libre' : 'guide');
    } catch {
      /* préférence non conservée */
    }
  };

  const narrow = panels.filter((p) => !p.wide).length;
  const below = narrow >= 3;
  const cols = narrow >= 3 ? 'md:grid-cols-3' : narrow === 2 ? 'md:grid-cols-2' : '';

  const figures = (
    <div className={cx('panneaux', cols)} {...capture}>
      {panels.map((p) => (
        <figure key={p.title} className={cx('min-w-0 rounded-2xl border border-line bg-surface p-3', p.wide && 'md:col-span-full')} data-panel={p.title}>
          <figcaption className="mb-2 text-center text-[13px] font-medium text-text-2">
            <MathText text={p.title} />
          </figcaption>
          {p.render()}
        </figure>
      ))}
    </div>
  );

  const identite = (large: boolean) =>
    identity ? (
      <div className={cx('overflow-x-auto rounded-xl border border-line bg-surface-2 px-4 text-center', large ? 'py-4 text-[16.5px]' : 'py-3 text-[15px]')} data-identity>
        <MathText text={identity} />
      </div>
    ) : null;

  const guide = (
    <div className="rounded-2xl border border-line bg-surface">
      <ol className="flex gap-1 px-5 pt-4" aria-label="Étapes de la planche">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} className="flex-1">
            <button type="button" onClick={() => go(i)} aria-current={i === index ? 'step' : undefined} aria-label={i < observations.length ? `Geste ${i + 1} sur ${observations.length}` : 'La formule'} className="block w-full cursor-pointer py-1.5">
              <span className="block h-1.5 rounded-full transition-colors" style={{ background: i === index ? 'var(--accent)' : i < observations.length && passed.has(observations[i]!.id) ? 'color-mix(in srgb, var(--accent) 45%, var(--surface-3))' : 'var(--surface-3)' }} />
            </button>
          </li>
        ))}
      </ol>
      <div ref={panel} tabIndex={-1} className="px-5 pb-5 pt-3 outline-none">
        {current ? (
          <div className={below ? 'grid gap-x-8 gap-y-3 md:grid-cols-2' : ''}>
            <div key={index} className="anim-rise">
              <p className="text-[12.5px] text-text-3">
                Geste {index + 1} sur {observations.length}
              </p>
              <h2 className="mt-1 font-serif text-[20px] leading-snug" data-testid="consigne">
                <MathText text={gestes[index]!.geste} />
              </h2>
              <div aria-live="polite">{ok && below && <Constat text={gestes[index]!.constat} />}</div>
              {below && <Valeurs readings={readings} className="mt-4" />}
            </div>
            <div>
              <div
                className={cx('rounded-xl border border-line bg-surface-2 p-3.5', below ? 'grid items-start gap-x-6 gap-y-2.5 sm:grid-cols-2' : 'mt-3.5 space-y-2.5', !touchedStep && !ok && 'appel')}
                role="group"
                aria-label="Manipuler"
                {...capture}
              >
                {controls}
              </div>
              <div aria-live="polite">{ok && !below && <Constat text={gestes[index]!.constat} />}</div>
              {!below && <Valeurs readings={readings} className="mt-3.5" />}
            </div>
          </div>
        ) : (
          <div className={cx('anim-rise', below && 'grid gap-x-8 gap-y-4 md:grid-cols-2')}>
            <div>
              <p className="text-[12.5px] text-text-3">À retenir</p>
              <h2 className="mb-3 mt-1 font-serif text-[20px] leading-snug">{identity ? 'La formule derrière les gestes' : 'Ce que les gestes ont montré'}</h2>
              {identite(true)}
              {note && <p className="mt-3 text-[13px] text-text-2"><MathText text={note} /></p>}
            </div>
            <ul className={cx('space-y-2 text-[14px]', !below && 'mt-4')}>
              {observations.map((o, i) => {
                const vu = seen.has(o.id);
                return (
                  <li key={o.id} className="flex gap-2.5">
                    <span aria-hidden className="shrink-0" style={{ color: vu ? 'var(--st-proved)' : 'var(--text-3)' }}>{vu ? '✓' : '○'}</span>
                    {vu ? (
                      <span><MathText text={gestes[i]!.constat} /></span>
                    ) : (
                      <button type="button" className="cursor-pointer text-left text-text-2 underline decoration-line-strong underline-offset-4 hover:text-text" onClick={() => go(i)}>
                        <MathText text={gestes[i]!.geste} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <div className="mt-5 flex items-center gap-2">
          {index > 0 && <Button variant="ghost" onClick={() => go(index - 1)}>Retour</Button>}
          {current ? (
            <Button variant={ok ? 'primary' : 'ghost'} className="ml-auto px-5" onClick={() => go(index + 1)} data-testid="suivant">
              {ok ? 'Suivant' : 'Passer'}
            </Button>
          ) : (
            <Button variant="primary" className="ml-auto px-5" onClick={() => document.getElementById('a-verifier')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
              Répondre à la question
            </Button>
          )}
        </div>
      </div>
      {/* Toutes les observations, pour les lecteurs d'écran. */}
      <ul className="sr-only" aria-label="Observations de la planche">
        {observations.map((o, i) => (
          <li key={o.id} data-observation={o.id} data-done={seen.has(o.id)} data-consigne={gestes[i]!.source}>
            <MathText text={o.text} />
            {seen.has(o.id) ? ' (observé)' : ' (à observer)'}
          </li>
        ))}
      </ul>
    </div>
  );

  const libre = (
    <div className={cx('rounded-2xl border border-line bg-surface p-5', below && 'grid gap-x-8 gap-y-4 md:grid-cols-2')}>
      <section aria-label="Manipuler">
        <h2 className="mb-3 font-serif text-[19px]">Manipuler</h2>
        <div className="space-y-2.5" {...capture}>{controls}</div>
        <Valeurs readings={readings} className="mt-4 border-t border-line pt-3" />
      </section>
      <section aria-label="Observer" className={below ? '' : 'mt-5 border-t border-line pt-4'}>
        <h2 className="mb-2.5 flex items-baseline justify-between font-serif text-[19px]">
          <span>Observer</span>
          <span className="tabular font-sans text-[13px] text-text-3">
            {observations.filter((o) => seen.has(o.id)).length} / {observations.length}
          </span>
        </h2>
        <ul className="space-y-2">
          {observations.map((o) => {
            const vu = seen.has(o.id);
            return (
              <li key={o.id} className="flex gap-2.5 text-[14px]" data-observation={o.id} data-done={vu}>
                <span aria-hidden className="shrink-0" style={{ color: vu ? 'var(--st-proved)' : 'var(--text-3)' }}>{vu ? '✓' : '○'}</span>
                <span className={vu ? '' : 'text-text-2'}>
                  <MathText text={o.text} />
                  <span className="sr-only">{vu ? ' (observé)' : ' (à observer)'}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );

  return (
    <section data-plate-scene={n} data-lecture={free ? 'libre' : 'guide'}>
      <div className={below ? 'space-y-4' : 'grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]'}>
        <div className="min-w-0 space-y-3">
          {figures}
          {free && identite(false)}
          {free && note && <p className="px-1 text-[12.5px] text-text-3"><MathText text={note} /></p>}
        </div>
        <div className={below ? '' : 'lg:sticky lg:top-5'}>
          {free ? libre : guide}
          <button type="button" className="mt-2 cursor-pointer px-2 py-1 text-[13px] text-text-3 underline hover:text-text" onClick={() => choose(!free)} data-testid="bascule-libre">
            {free ? 'Revenir au guide' : 'Tout voir d’un coup'}
          </button>
        </div>
      </div>
    </section>
  );
}

function Constat({ text }: { text: string }) {
  return (
    <div className="anim-rise mt-3.5 flex gap-2.5 rounded-xl p-3.5 text-[14.5px]" style={{ background: 'var(--st-proved-bg)' }} data-testid="vu">
      <span aria-hidden className="text-proved">✓</span>
      <p><MathText text={text} /></p>
    </div>
  );
}
