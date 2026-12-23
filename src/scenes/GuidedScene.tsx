/**
 * Cadre commun des scènes guidées. Une scène se lit toujours dans le même ordre :
 *   1. prédire (la réponse est gardée, pas corrigée tout de suite) ;
 *   2. faire un seul geste à la fois, validé par l'état de la figure ;
 *   3. lire la formule, colorée comme la figure, et confronter sa prédiction ;
 *   4. savoir ce qui est démontré, et ce que la figure ne prouve pas.
 * Le mode libre donne tous les réglages. Une scène n'écrit qu'un repère de lecture dans la
 * sauvegarde : elle ne valide aucun exercice.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CATALOG_BY_ID } from '@/content/catalog';
import { SCENE_BY_ID } from '@/content/scenes';
import { Button, cx } from '@/components/ui';
import { MathText } from '@/components/Math';
import { Claim } from '@/labs/kit';
import { SuiteSeance, useSuiteSeance } from '@/components/seance/Suite';
import { useGame } from '@/storage/store';
import type { Reading } from '@/atlas-interactif/PlateScene';

export interface Predire {
  kind: 'predire';
  choices: string[];
  /** Indice de la bonne réponse. */
  ok: number;
  /** Explication donnée avec la formule, une fois la figure manipulée. */
  why: string;
}
export interface Geste {
  kind: 'geste';
  /** La consigne : un seul geste. */
  ask: string;
  controls: ReactNode;
  /** Vrai quand l'état de la figure réalise la consigne. */
  done: boolean;
  /** Ce qu'il fallait voir. */
  seen: string;
  /** Prépare la figure en arrivant sur l'étape. */
  enter?: () => void;
}
export interface Formule {
  kind: 'formule';
  intro: string;
  /** Formule affichée en grand (LaTeX, couleurs par \textcolor). */
  formula: string;
  legend: { color: string; text: string }[];
  enter?: () => void;
}
export interface Preuve {
  kind: 'preuve';
  body: string;
  /** Ce que la figure ne prouve pas. */
  limits: string;
  enter?: () => void;
}
export type Etape = Predire | Geste | Formule | Preuve;

const LABEL: Record<Etape['kind'], string> = { predire: 'Prédire', geste: 'Manipuler', formule: 'Comprendre', preuve: 'Démontrer' };

/** Où en est la lecture : une figure peut n'afficher un détail qu'au bon moment. */
export interface Moment {
  index: number;
  kind: Etape['kind'] | 'libre';
}

export function GuidedScene({ id, figure, steps, libre, readings = [], note }: { id: string; figure: ReactNode | ((m: Moment) => ReactNode); steps: Etape[]; libre: ReactNode; readings?: Reading[]; note?: string }) {
  const info = SCENE_BY_ID.get(id)!;
  const markSeen = useGame((s) => s.markSceneSeen);
  const enSeance = useSuiteSeance() !== null;
  const [index, setIndex] = useState(0);
  const [free, setFree] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [achieved, setAchieved] = useState<ReadonlySet<number>>(() => new Set());
  // Étape où la figure a bougé : changer d'étape remet aussitôt le geste à zéro.
  const [touchedAt, setTouchedAt] = useState(-1);
  const touched = touchedAt === index;
  const [furthest, setFurthest] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const step = steps[index]!;
  const predire = steps.find((s): s is Predire => s.kind === 'predire');

  // Arrivée sur une étape : la figure se met en place.
  const entered = useRef(-1);
  useEffect(() => {
    if (entered.current === index) return;
    const first = entered.current === -1;
    entered.current = index;
    if (step.kind !== 'predire') step.enter?.();
    if (!first) panel.current?.focus({ preventScroll: true });
    if (step.kind === 'preuve') markSeen(id);
  }, [index, step, id, markSeen]);

  const ok = step.kind === 'geste' && (achieved.has(index) || (touched && step.done));
  useEffect(() => {
    if (ok && !achieved.has(index)) setAchieved((prev) => new Set(prev).add(index));
  }, [ok, achieved, index]);

  // Sur téléphone, un geste se fait figure en haut, réglages en bas : on ramène la figure à l'écran.
  const cadrer = () => {
    if (window.matchMedia?.('(max-width: 767px)').matches) requestAnimationFrame(() => figureRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' }));
  };
  const go = (i: number) => {
    setIndex(i);
    setFurthest((f) => Math.max(f, i));
    if (steps[i]!.kind === 'geste') cadrer();
  };
  const liberer = (oui: boolean) => {
    setFree(oui);
    if (oui) cadrer();
  };
  const touch = () => setTouchedAt(index);
  const ready = step.kind === 'predire' ? guess !== null : step.kind === 'geste' ? ok : true;
  const last = index === steps.length - 1;
  const tiroir = free || step.kind === 'geste';

  return (
    <div className="scene-grille grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_370px]" data-scene={id} data-etape={free ? 'libre' : step.kind} data-index={index}>
      <div ref={figureRef} className="scene-figure min-w-0" onInputCapture={touch} onKeyDownCapture={touch} onPointerDownCapture={touch}>
        {typeof figure === 'function' ? figure({ index, kind: free ? 'libre' : step.kind }) : figure}
        {readings.length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[14px]" data-readings>
            {readings.map((r) => (
              <div key={r.label} className="flex items-baseline gap-2" data-reading={r.label} data-status={r.status}>
                <dt className="text-text-2"><MathText text={r.label} /></dt>
                <dd className="tabular font-medium"><MathText text={r.value} /></dd>
                {r.status !== 'exact' && <Claim status={r.status} />}
              </div>
            ))}
          </dl>
        )}
        {note && <p className="mt-2 text-[12.5px] text-text-3"><MathText text={note} /></p>}
      </div>

      <div className="scene-panneau lg:sticky lg:top-6" data-tiroir={tiroir ? (free ? 'libre' : 'geste') : undefined}>
        <div className="rounded-2xl border border-line bg-surface">
          {!free && (
            <ol className="scene-etapes flex gap-1 px-5 pt-4" aria-label="Étapes de la scène">
              {steps.map((s, i) => (
                <li key={i} className="flex-1">
                  <button
                    type="button"
                    disabled={i > furthest}
                    onClick={() => go(i)}
                    aria-current={i === index ? 'step' : undefined}
                    aria-label={`Étape ${i + 1} sur ${steps.length} : ${LABEL[s.kind]}`}
                    className="block w-full cursor-pointer py-1.5 disabled:cursor-default"
                  >
                    <span className="block h-1.5 rounded-full transition-colors" style={{ background: i === index ? 'var(--accent)' : i < index || i <= furthest ? 'color-mix(in srgb, var(--accent) 45%, var(--surface-3))' : 'var(--surface-3)' }} />
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div ref={panel} tabIndex={-1} className="scene-corps px-5 pb-5 pt-3 outline-none" onInputCapture={touch} onKeyDownCapture={touch} onPointerDownCapture={touch}>
            {free ? (
              <div className="space-y-3" data-testid="mode-libre">
                <h2 className="font-serif text-[20px]">Mode libre</h2>
                <p className="text-[13.5px] text-text-2">Tous les réglages sont ouverts. Rien n’est noté.</p>
                {libre}
              </div>
            ) : (
              <div key={index} className="anim-rise">
                <p className="scene-numero text-[12.5px] text-text-3">
                  {index + 1} / {steps.length} · {LABEL[step.kind]}
                </p>

                {step.kind === 'predire' && (
                  <>
                    <h2 className="mt-1 font-serif text-[21px] leading-snug"><MathText text={info.question} /></h2>
                    <p className="mb-3 mt-1 text-[13.5px] text-text-2">Choisis avant de toucher à la figure. On vérifiera ensemble.</p>
                    <div className="space-y-2" role="radiogroup" aria-label="Ta prédiction">
                      {step.choices.map((c, i) => (
                        <button
                          key={c}
                          type="button"
                          role="radio"
                          aria-checked={guess === i}
                          data-prediction={i}
                          onClick={() => setGuess(i)}
                          className={cx('flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[14.5px] transition-colors', guess === i ? 'border-accent bg-surface-3' : 'border-line hover:border-line-strong hover:bg-surface-2')}
                        >
                          <span aria-hidden className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border" style={{ borderColor: guess === i ? 'var(--accent)' : 'var(--line-strong)' }}>
                            {guess === i && <span className="h-2 w-2 rounded-full bg-accent" />}
                          </span>
                          <span><MathText text={c} /></span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step.kind === 'geste' && (
                  <>
                    <h2 className="scene-consigne mt-1 font-serif text-[20px] leading-snug" data-testid="consigne"><MathText text={step.ask} /></h2>
                    <div className={cx('scene-reglages mt-3.5 space-y-3 rounded-xl border border-line bg-surface-2 p-3.5', !touched && !ok && 'appel')}>{step.controls}</div>
                    <div aria-live="polite">
                      {ok && (
                        <div className="scene-vu anim-rise mt-3.5 flex gap-2.5 rounded-xl p-3.5 text-[14.5px]" style={{ background: 'var(--st-proved-bg)' }} data-testid="vu">
                          <span aria-hidden className="text-proved">✓</span>
                          <p><MathText text={step.seen} /></p>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {step.kind === 'formule' && (
                  <>
                    <p className="mt-1.5 text-[15px]"><MathText text={step.intro} /></p>
                    <div className="my-3.5 overflow-x-auto rounded-xl border border-line bg-surface-2 px-3 py-4 text-center text-[17px]" data-testid="formule">
                      <MathText text={`$\\displaystyle ${step.formula}$`} />
                    </div>
                    <ul className="space-y-1.5 text-[14px]">
                      {step.legend.map((l) => (
                        <li key={l.text} className="flex gap-2.5">
                          <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: l.color }} />
                          <span><MathText text={l.text} /></span>
                        </li>
                      ))}
                    </ul>
                    {predire && (
                      <div className="mt-4 rounded-xl border border-line p-3.5 text-[14px]" data-testid="bilan-prediction">
                        {guess !== null && (
                          <p className="mb-1.5 flex gap-2">
                            <span aria-hidden style={{ color: guess === predire.ok ? 'var(--st-hyp)' : 'var(--st-miss)' }}>{guess === predire.ok ? '✓' : '≠'}</span>
                            <span>
                              {guess === predire.ok ? 'Ta prédiction était juste : ' : 'Tu avais prédit autre chose : '}
                              «\u00a0<MathText text={predire.choices[guess]!} />\u00a0»
                            </span>
                          </p>
                        )}
                        <p className="text-text-2"><MathText text={predire.why} /></p>
                      </div>
                    )}
                  </>
                )}

                {step.kind === 'preuve' && (
                  <>
                    <p className="mt-1.5 text-[15px]"><MathText text={step.body} /></p>
                    <div className="mt-3.5 rounded-xl p-3.5 text-[14px]" style={{ background: 'var(--st-miss-bg)' }} data-testid="limites">
                      <p className="mb-1 font-medium text-miss">Ce que la figure ne prouve pas</p>
                      <p><MathText text={step.limits} /></p>
                    </div>
                    <div className="mt-4 space-y-2">
                      {info.theorems.map((t) => {
                        const e = CATALOG_BY_ID.get(t);
                        return e ? (
                          <Link key={t} to={`/theoreme/${t}`} className="tuile flex items-center justify-between gap-3 px-3.5 py-2.5 text-[14px]">
                            <span><span className="text-text-3">Résultat {e.n} · </span><MathText text={e.name} /></span>
                            <span aria-hidden>→</span>
                          </Link>
                        ) : null;
                      })}
                    </div>
                  </>
                )}

                {last && <SuiteSeance className="mt-5 w-full" />}
                <div className={cx('scene-pied flex items-center gap-2', last && enSeance ? 'mt-2' : 'mt-5')}>
                  {index > 0 && <Button variant="ghost" onClick={() => go(index - 1)}>Retour</Button>}
                  {!last && (
                    <Button variant={ready ? 'primary' : 'ghost'} className="ml-auto px-5" onClick={() => go(index + 1)} disabled={step.kind === 'predire' && !ready} data-testid="suivant">
                      {ready || step.kind === 'predire' ? 'Suivant' : 'Passer'}
                    </Button>
                  )}
                  {last && <Button variant={enSeance ? 'ghost' : 'primary'} className="ml-auto px-5" onClick={() => liberer(true)}>Explorer librement</Button>}
                </div>
              </div>
            )}
          </div>
        </div>
        <button type="button" className="mt-2 cursor-pointer px-2 py-1 text-[13px] text-text-3 underline hover:text-text" onClick={() => liberer(!free)} data-testid="bascule-libre">
          {free ? 'Revenir au guide' : 'Passer en mode libre'}
        </button>
      </div>
    </div>
  );
}
