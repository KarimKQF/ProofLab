/** Toile en relief des figures de preuve, et quelques tracés communs. */
import type { ReactNode } from 'react';
import Canvas3D, { type Label3 } from '@/components/math-visualizations/three/Canvas3D';
import { Scene3DGate } from '@/components/math-visualizations/Scene3DGate';
import { Polyline3 } from '@/atlas-interactif/kit3d';
import { useGame } from '@/storage/store';
import { add3, base2, mul3, type V3 } from './geometrie';
import { HAUTEUR } from './outils';

export type { Label3 };

/** Couleur d'un tracé neutre en relief : clair sur fond sombre, sombre sur fond clair. */
export const useEncre = (): string => (useGame((s) => s.save.settings.theme) === 'light' ? '#26323f' : '#e8eef6');

/** `large` : rapport largeur / hauteur que la figure demande ; sur un écran plus étroit, le champ s'élargit d'autant. */
export function Toile({ label, labels, camera, view, large = 1.3, children }: { label: string; labels?: Label3[]; camera: V3; view?: readonly [number, number, number]; large?: number; children: ReactNode }) {
  return (
    <Scene3DGate fallback={<p className="rounded-lg border border-line p-4 text-[13px] text-text-2">Cette figure est en relief et ce navigateur ne propose pas WebGL. Les constats « vrai ici / faux ici » restent calculés.</p>}>
      <Canvas3D label={label} labels={labels} height={HAUTEUR} camera={camera} view={view} etroit={large} showAxes={false}>
        {children}
      </Canvas3D>
    </Scene3DGate>
  );
}

/** Étiquette courte. */
export const nom = (id: string, p: V3, text: string, color: string): Label3 => ({ id, p, text, color });

/** Arc de cercle de centre c, dans le plan orthogonal à n, de e1 vers n × e1. */
export function Arc3({ c, e1, e2, r, a0 = 0, a1 = 2 * Math.PI, color, width = 1.4 }: { c: V3; e1: V3; e2: V3; r: number; a0?: number; a1?: number; color: string; width?: number }) {
  const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 0.1));
  const pts = Array.from({ length: n + 1 }, (_, k) => {
    const a = a0 + ((a1 - a0) * k) / n;
    return add3(add3(c, e1, r * Math.cos(a)), e2, r * Math.sin(a));
  });
  return <Polyline3 points={pts} color={color} width={width} />;
}
/** Cercle entier orthogonal à n. */
export function Cercle3({ c, n, r, color, width = 1.4 }: { c: V3; n: V3; r: number; color: string; width?: number }) {
  const [e1, e2] = base2(n);
  return <Arc3 c={c} e1={e1} e2={e2} r={r} color={color} width={width} />;
}
/** Point de la sphère unité : colatitude th, longitude ph. */
export const sphere = (th: number, ph: number, r = 1): V3 => mul3([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], r);
