/** Tracés partagés par les figures d'analyse et de probabilités : aires, barres, matrices de distances. */
import type { ReactNode } from 'react';
import { avecIndices } from '@/components/etiquettes';
import { Dot, Label, Poly, Segment, usePlot, type P2 } from '@/atlas-interactif/kit2d';
import { AIDE, FAUX, force, Graphe, OBJET, Partie, RESULTAT } from './outils';

/** Graphes empilés. */
export const Pile = ({ children }: { children: ReactNode }) => <div className="space-y-1">{children}</div>;

/** Points (x, f(x)) réguliers sur [a, b]. */
export const courbe = (f: (x: number) => number, a: number, b: number, n = 240): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });

/** Intégrale par la règle du point milieu. */
export function integrale(f: (x: number) => number, a: number, b: number, n = 2000): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
}

/** Surface entre une courbe et une ligne de base. */
export function Aire({ points, base = 0, color, opacity = 0.2 }: { points: readonly P2[]; base?: number; color: string; opacity?: number }) {
  if (points.length < 2) return null;
  return <Poly points={[...points, [points.at(-1)![0], base], [points[0]![0], base]]} fill={color} opacity={opacity} />;
}

/** Barres verticales : la coordonnée d'indice i est dessinée à l'abscisse k0 + i. */
export function Barres({ v, color, largeur = 0.64, opacity = 0.85, k0 = 1, decal = 0, base = 0 }: { v: readonly number[]; color: string | ((i: number) => string); largeur?: number; opacity?: number | ((i: number) => number); k0?: number; decal?: number; base?: number }) {
  const { sx, sy } = usePlot();
  return (
    <g>
      {v.map((h, i) => {
        if (!Number.isFinite(h)) return null;
        const x = k0 + i + decal;
        const y0 = sy(base);
        const y1 = sy(base + h);
        return <rect key={i} x={sx(x - largeur / 2)} y={Math.min(y0, y1)} width={Math.max(1, sx(x + largeur / 2) - sx(x - largeur / 2))} height={Math.max(0.8, Math.abs(y1 - y0))} fill={typeof color === 'string' ? color : color(i)} opacity={typeof opacity === 'number' ? opacity : opacity(i)} rx={1.5} />;
      })}
    </g>
  );
}

/** Cases d'une matrice symétrique (distances entre les termes d'une suite) : plus c'est loin, plus c'est soutenu. */
export function Matrice({ m, max, color, titre, label, marque }: { m: readonly (readonly number[])[]; max: number; color: string; titre: string; label: string; /** Lignes et colonnes de la sous-suite retenue. */ marque?: ReadonlySet<number> }) {
  const n = m.length;
  return (
    <svg viewBox={`0 0 ${n * 20 + 26} ${n * 20 + 46}`} className="mx-auto block w-full max-w-[330px]" role="img" aria-label={label}>
      <text x={24} y={16} fontSize={15} fill="var(--text-2)" fontFamily="var(--font-serif)">{avecIndices(titre)}</text>
      {m.map((l, i) =>
        l.map((d, j) => (
          <rect key={`${i}-${j}`} x={24 + j * 20} y={26 + i * 20} width={18.6} height={18.6} rx={2} fill={color} fillOpacity={0.06 + 0.94 * Math.min(1, d / max)} stroke={marque?.has(i) && marque.has(j) ? 'var(--text)' : 'none'} strokeWidth={1.3} />
        )),
      )}
      {m.map((_, i) => (i % 3 === 0 || n < 9) && <text key={i} x={18} y={40 + i * 20} fontSize={12.5} textAnchor="end" fill="var(--text-3)" fontFamily="var(--font-serif)">{i + 1}</text>)}
    </svg>
  );
}

/** Repère du plan complexe : axes et noms. */
export function AxesComplexes({ x, y }: { x: [number, number]; y: [number, number] }) {
  const { sx, sy } = usePlot();
  return (
    <g stroke="var(--line-strong)" strokeWidth={1}>
      <line x1={sx(x[0])} x2={sx(x[1])} y1={sy(0)} y2={sy(0)} />
      <line x1={sx(0)} x2={sx(0)} y1={sy(y[0])} y2={sy(y[1])} />
    </g>
  );
}

/** Texte posé sur un graphe, estompé avec la partie qu'il nomme. */
export function Nom({ montre, cle, ...reste }: { montre: ReadonlySet<string>; cle: string } & Parameters<typeof Label>[0]) {
  return <g opacity={force(montre, ...cle.split(' '))}><Label halo size={16} {...reste} /></g>;
}

/**
 * Graphe d'un opérateur vu direction par direction : la k-ième direction est une droite de pente
 * λ_k = ‖Tx‖/‖x‖. Sur le segment ‖x‖ + ‖Tx‖ = 1, chaque droite marque un point ; sa projection
 * sur X tombe à 1/(1 + λ_k). T est borné quand ces projections restent loin de 0.
 */
export function Eventail({ pentes, k, montre, borne }: { pentes: readonly number[]; k: number; montre: ReadonlySet<string>; /** Constante C de ‖x‖ + ‖Tx‖ ≤ C‖x‖, quand elle existe. */ borne?: number }) {
  const point = (l: number): P2 => [1 / (1 + l), l / (1 + l)];
  const p = point(pentes[k - 1]!);
  const vif = borne ? RESULTAT : FAUX;
  return (
    <Graphe x={[-0.42, 1.62]} y={[-0.17, 1.13]} hauteur={395} label={`Graphe de l'opérateur, direction ${k}.`}>
      {borne && <Partie montre={montre} cles="borne"><Poly points={[[1 / borne, 0], [1 / borne, 1.05], [1.05, 1.05], [1.05, 0]]} fill={AIDE} opacity={0.12} /><Nom montre={montre} cle="borne" x={1 / borne} y={1.05} dx={8} dy={20} text="‖x‖ ≥ 1/C" color={AIDE} size={15} /></Partie>}
      <Segment a={[0, 0]} b={[0, 1.08]} color="var(--line-strong)" width={1} />
      <Nom montre={montre} cle="projection" x={1.6} y={0} dy={-9} anchor="end" text="norme de x" color="var(--text-2)" size={14.5} />
      <Nom montre={montre} cle="projection" x={0} y={1.05} dx={-9} dy={12} anchor="end" text="norme de Tx" color="var(--text-2)" size={14.5} />
      <Partie montre={montre} cles="graphe sphere">
        <Segment a={[1, 0]} b={[0, 1]} color="var(--line-strong)" width={1.6} dash="5 4" />
        {pentes.map((l, i) => <g key={i} opacity={i + 1 === k ? 1 : 0.42}><Segment a={[0, 0]} b={point(l)} color={OBJET} width={i + 1 === k ? 2.8 : 1.3} /><Dot x={point(l)[0]} y={point(l)[1]} r={3.4} color={OBJET} /></g>)}
      </Partie>
      <Partie montre={montre} cles="projection">
        {pentes.map((l, i) => <Dot key={i} x={point(l)[0]} y={0} r={3} color={vif} />)}
        <Segment a={p} b={[p[0], 0]} color={vif} width={1.8} dash="4 4" />
        <Segment a={[0, 0]} b={[p[0], 0]} color={vif} width={4} />
      </Partie>
      <Dot x={p[0]} y={p[1]} r={7} color={OBJET} />
      <Nom montre={montre} cle="graphe" x={p[0]} y={p[1]} dx={13} dy={-4} text={`(x, Tx) de norme 1, k = ${k}`} color={OBJET} size={15} />
      <Dot x={p[0]} y={0} r={6} color={vif} />
      <Nom montre={montre} cle="projection" x={p[0]} y={0} dy={24} anchor="middle" text={p[0].toFixed(2).replace('.', ',')} color={vif} size={16} />
    </Graphe>
  );
}
