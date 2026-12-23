/**
 * Pièces communes aux figures des scènes : couleurs porteuses de sens, réglage avec lecture
 * animée, cadre des figures planes, toile 3D à la bonne hauteur.
 *
 * Une couleur, un sens, dans toutes les scènes :
 *   bleu     l'objet étudié ;
 *   orange   ce qu'on cherche, ou le résultat ;
 *   sarcelle une donnée qui aide (support, second ingrédient) ;
 *   violet   le bord, ou un repère à comparer.
 */
import type { ReactNode } from 'react';
import { C, Dot, f2, Label, Plot, Segment, Slider } from '@/atlas-interactif/kit2d';
import { usePlayer } from '@/atlas-interactif/hooks';
import { Scene3DGate } from '@/components/math-visualizations/Scene3DGate';
import Canvas3D, { type Label3 } from '@/components/math-visualizations/three/Canvas3D';
import { MathText } from '@/components/Math';
import { cx } from '@/components/ui';

export const OBJET = C.blue;
export const RESULTAT = C.orange;
export const AIDE = C.teal;
export const BORD = C.violet;

/** `\col{bleu}{…}` lisible dans les formules : couleur d'une partie de formule KaTeX. */
export const col = (color: string, tex: string): string => `\\textcolor{${color}}{${tex}}`;

/** Curseur avec bouton de lecture : le même réglage, à la main ou animé. */
export function Reglage({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format,
  duree = 2600,
  jouer = true,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  duree?: number;
  jouer?: boolean;
}) {
  const player = usePlayer(duree, (k) => {
    const e = k * k * (3 - 2 * k);
    onChange(Number((min + (max - min) * e).toFixed(4)));
  });
  return (
    <div className="flex items-end gap-2.5">
      <div className="min-w-0 flex-1">
        <Slider
          label={typeof label === 'string' ? <MathText text={label} /> : label}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(v) => {
            player.stop();
            onChange(v);
          }}
          format={format}
        />
      </div>
      {jouer && (
        <button
          type="button"
          onClick={player.toggle}
          className="mb-px flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-strong text-text-2 hover:border-accent hover:text-accent"
          aria-label={player.playing ? 'Arrêter' : 'Animer ce réglage'}
          data-testid="jouer"
        >
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
            {player.playing ? <path d="M3 2h2v8H3zM7 2h2v8H7z" fill="currentColor" /> : <path d="M3 1.5v9l7-4.5z" fill="currentColor" />}
          </svg>
        </button>
      )}
    </div>
  );
}

/** Cadre d'une figure plane. */
export function Cadre({ children, titre, className }: { children: ReactNode; titre?: string; className?: string }) {
  return (
    <figure className={cx('min-w-0 rounded-2xl border border-line bg-surface p-3', className)} data-panel={titre ?? 'figure'}>
      {titre && <figcaption className="mb-1 px-1 text-[13px] text-text-2"><MathText text={titre} /></figcaption>}
      {children}
    </figure>
  );
}

/** Formule sur plusieurs lignes, coupée là où elle se lit bien. */
export const lignes = (...tex: string[]): string => `\\begin{gathered}${tex.join('\\\\[4pt]')}\\end{gathered}`;

/** Droite des valeurs propres : valeurs permises en bleu, valeur essayée en orange. */
export function Spectre({ titre, valeurs, essai, rayon, ok, marque }: { titre: string; valeurs: number[]; essai: number; rayon: number; ok: boolean; marque?: { x: number; text: string } }) {
  return (
    <Cadre titre={titre} className="mt-3">
      <Plot xDomain={[-rayon, rayon]} yDomain={[-1, 1]} width={760} height={92} padding={22} grid={false} ariaLabel={`Valeurs permises : ${valeurs.map((v) => f2(v)).join(' ; ')}. Valeur essayée : ${f2(essai)}.`}>
        <Segment a={[-rayon, 0]} b={[rayon, 0]} color="var(--line-strong)" />
        {marque && (
          <>
            <Segment a={[marque.x, -0.7]} b={[marque.x, 0.9]} color={BORD} dash="4 4" />
            <Label x={marque.x} y={0.9} text={marque.text} dx={5} dy={4} color="var(--text-2)" size={12} />
          </>
        )}
        {valeurs.map((v) => (
          <g key={v}>
            <Dot x={v} y={0} r={5} color={OBJET} />
            <Label x={v} y={0} text={f2(v)} anchor="middle" dy={24} color="var(--text-2)" size={12} />
          </g>
        ))}
        <Segment a={[essai, 0.95]} b={[essai, 0.22]} color={RESULTAT} width={2.6} arrow />
        {ok && <Dot x={essai} y={0} r={7} color={RESULTAT} />}
      </Plot>
    </Cadre>
  );
}

/** Toile 3D d'une scène : hauteur commune, sans axes. */
export function Toile3D({ label, labels, camera, view, children, hauteur = 'var(--h-scene)', etroit, outils }: { label: string; labels?: Label3[]; camera: [number, number, number]; view?: readonly [number, number, number]; children: ReactNode; hauteur?: string; etroit?: number; outils?: boolean }) {
  return (
    <Scene3DGate fallback={<p className="rounded-2xl border border-line bg-surface p-6 text-[14px] text-text-2">Cette scène est en 3D et ce navigateur ne propose pas WebGL. Le guide reste lisible à droite, avec les valeurs exactes.</p>}>
      <Canvas3D label={label} labels={labels} height={hauteur} camera={camera} view={view} showAxes={false} etroit={etroit} outils={outils}>
        {children}
      </Canvas3D>
    </Scene3DGate>
  );
}
