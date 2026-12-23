/** Petit vocabulaire de dessin des vignettes (SVG 160 × 100, couleurs du thème). */
import { createElement, Fragment, type ReactNode } from 'react';
import { avecIndices } from '@/components/etiquettes';

/** Teinte de la famille (posée par `--teinte`), objet étudié, résultat, support, repères. */
export const A = 'var(--teinte, var(--accent))';
export const O = '#d8743a';
export const V = '#8a6fd6';
export const T = '#1a9e96';
export const L = 'var(--line-strong)';
export const M = 'var(--text-3)';

export const g = (...xs: ReactNode[]): ReactNode => createElement(Fragment, null, ...xs);

export const l = (x1: number, y1: number, x2: number, y2: number, s: string = L, w = 1.6, dash?: string) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={s} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
);
export const p = (d: string, s: string = A, w = 2, fill = 'none', op = 1, dash?: string) => (
  <path d={d} stroke={s} strokeWidth={w} fill={fill} fillOpacity={op} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
);
export const c = (x: number, y: number, r: number, fill = 'none', s: string | undefined = undefined, w = 2, op = 1) => (
  <circle cx={x} cy={y} r={r} fill={fill} fillOpacity={op} stroke={s} strokeWidth={s ? w : 0} />
);
export const e = (x: number, y: number, rx: number, ry: number, fill = 'none', s: string | undefined = undefined, w = 2, op = 1, rot = 0) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} fillOpacity={op} stroke={s} strokeWidth={s ? w : 0} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} />
);
export const t = (x: number, y: number, s: string, col: string = 'var(--text-2)', size = 13, anchor: 'start' | 'middle' | 'end' = 'middle') => (
  <text x={x} y={y} fill={col} fontSize={size} textAnchor={anchor} fontFamily="var(--font-serif)">
    {avecIndices(s)}
  </text>
);

/** Flèche de (x1, y1) vers (x2, y2). */
export const ar = (x1: number, y1: number, x2: number, y2: number, s: string = A, w = 2) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 6;
  const q = (d: number) => `${(x2 - h * Math.cos(a + d)).toFixed(1)} ${(y2 - h * Math.sin(a + d)).toFixed(1)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 4 * Math.cos(a)} y2={y2 - 4 * Math.sin(a)} stroke={s} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${x2} ${y2} L ${q(0.45)} L ${q(-0.45)} Z`} fill={s} />
    </g>
  );
};

/** Tracé d'une courbe paramétrée (coordonnées de la vignette). */
export const cb = (f: (u: number) => [number, number], a: number, b: number, n = 60): string =>
  Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = f(a + ((b - a) * i) / n);
    return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

/** Graphe y = f(x) sur [x0, x1] de la vignette. */
export const gr = (f: (x: number) => number, x0: number, x1: number, n = 70): string => cb((x) => [x, f(x)], x0, x1, n);
