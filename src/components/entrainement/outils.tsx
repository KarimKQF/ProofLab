/**
 * Pièces des figures qui accompagnent les exercices à nombres nouveaux. Une figure montre les
 * données de l'énoncé, et trace aussitôt ce que la personne tape, juste ou faux : elle fait
 * voir pourquoi une valeur ne convient pas, sans afficher la bonne réponse avant qu'elle soit
 * validée. La décision reste au calcul exact.
 */
import type { ComponentType, ReactNode } from 'react';
import { C, ClippedCurve, Dot, Label, Plot, Poly, Segment, usePlot } from '@/atlas-interactif/kit2d';
import { TexteCerne } from '@/components/etiquettes';
import { MathText } from '@/components/Math';
import { AIDE, FAUX, OBJET, REPERE, RESULTAT } from '@/panneau/outils';

export { AIDE, C, Dot, FAUX, Label, OBJET, Poly, REPERE, RESULTAT, Segment };
export { Arc, Arrow, Curve, f2, Slider } from '@/atlas-interactif/kit2d';

export type P2 = [number, number];

export interface Vue {
  /** Nombres du tirage : leur forme dépend de l'exercice. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  d: Record<string, any>;
  /** Première question non validée. */
  etape: number;
  /** Nombre lu dans le champ j de la question i ; null s'il est vide ou illisible. */
  n: (i: number, j?: number) => number | null;
  /** Formule lue à la question i, comme fonction de ses variables dans l'ordre de l'énoncé. */
  f: (i: number) => ((...x: number[]) => number) | null;
  /** Couleur de ce qui a été tapé à la question i : essai, juste, ou faux. */
  c: (i: number) => string;
  fait: (i: number) => boolean;
}

export interface FigureCalcul {
  /** Ce qu'il faut regarder (texte mixte) : une phrase, ou une par question. */
  voir: string | readonly string[];
  Fig: ComponentType<{ v: Vue }>;
}

/** Légende de la question en cours ; la dernière reste affichée une fois l'exercice fini. */
export const aRegarder = (f: FigureCalcul, etape: number): string => (typeof f.voir === 'string' ? f.voir : f.voir[Math.min(etape, f.voir.length - 1)]!);

/** Couleur d'une valeur tapée, pas encore vérifiée. */
export const ESSAI = C.gold;

/* ───────────────────────── Cadres ───────────────────────── */

export interface Cadre {
  x: [number, number];
  y: [number, number];
  w: number;
  h: number;
}
const M = 30;

/** Cadre à échelle égale (un cercle reste un cercle) autour des points donnés. */
export function autour(pts: readonly (readonly number[])[], { w = 520, h = 400, marge = 0.16, min = 1.5 } = {}): Cadre {
  const xs = pts.map((p) => p[0]!);
  const ys = pts.map((p) => p[1]!);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const rapport = (w - 2 * M) / (h - 2 * M);
  const dy = Math.max(y1 - y0, (x1 - x0) / rapport, min) * (1 + 2 * marge);
  const dx = dy * rapport;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  return { x: [cx - dx / 2, cx + dx / 2], y: [cy - dy / 2, cy + dy / 2], w, h };
}

/** Cadre d'un graphe : l'axe vertical contient les valeurs données, et zéro sauf mention contraire. */
export function graphe(x: [number, number], valeurs: readonly number[], { w = 520, h = 340, marge = 0.12, zero = true } = {}): Cadre {
  const v = valeurs.filter(Number.isFinite);
  if (zero) v.push(0);
  let [y0, y1] = [Math.min(...v), Math.max(...v)];
  if (y1 - y0 < 1e-9) [y0, y1] = [y0 - 1, y1 + 1];
  const e = marge * (y1 - y0);
  return { x, y: [y0 - e, y1 + e], w, h };
}

export function Toile({ c, label, grid = true, children }: { c: Cadre; label: string; grid?: boolean; children: ReactNode }) {
  return (
    <Plot xDomain={c.x} yDomain={c.y} width={c.w} height={c.h} padding={M} grid={grid} ariaLabel={label}>
      {children}
    </Plot>
  );
}

export const dedans = (c: Cadre, [x, y]: readonly number[]): boolean => Number.isFinite(x) && Number.isFinite(y) && x! >= c.x[0] && x! <= c.x[1] && y! >= c.y[0] && y! <= c.y[1];

/* ───────────────────────── Calculs ───────────────────────── */

export const suite = (a: number, b: number, n = 200): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
export const simpson = (f: (x: number) => number, a: number, b: number, n = 200): number => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
export const derivee = (f: (x: number) => number, x: number, h = 1e-4): number => (f(x + h) - f(x - h)) / (2 * h);
export const prod = (a: readonly number[], b: readonly number[]): number => a.reduce((s, x, i) => s + x * b[i]!, 0);
export const long = (a: readonly number[]): number => Math.hypot(...a);
/** Tirages gaussiens reproductibles : même exercice, même dessin. */
export function gaussiennes(graine: number): () => number {
  let s = (Math.imul(graine + 7, 0x9e3779b1) ^ 0x2545f491) >>> 0;
  const u = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

/* ───────────────────────── Tracés ───────────────────────── */

/**
 * Étiquette qui reste dans le cadre : posée à droite (`sens` 1), à gauche (−1) ou centrée (0),
 * elle change de côté s'il manque de la place, puis glisse vers l'intérieur.
 */
export function Nom({ c, x, y, text, color, size = 14, sens = 1, dx = 8, dy = 0 }: { c: Cadre; x: number; y: number; text: string; color: string; size?: number; sens?: -1 | 0 | 1; dx?: number; dy?: number }) {
  const { sx, sy, texte } = usePlot();
  const l = 0.5 * size * texte * text.length;
  const X = sx(x);
  const gauche = (s: number) => (s > 0 ? X + dx * texte : s < 0 ? X - dx * texte - l : X - l / 2);
  const tient = (s: number) => gauche(s) >= 3 && gauche(s) + l <= c.w - 3;
  const s = sens !== 0 && !tient(sens) && tient(-sens) ? -sens : sens;
  const g = Math.max(3, Math.min(c.w - 3 - l, gauche(s)));
  const h = Math.max(0.85 * size * texte + 1, Math.min(c.h - 4, sy(y) + dy * texte));
  return <TexteCerne text={text} cerne={4 * texte} x={g + (s > 0 ? 0 : s < 0 ? l : l / 2)} y={h} fontSize={size * texte} fill={color} textAnchor={s > 0 ? 'start' : s < 0 ? 'end' : 'middle'} fontFamily="var(--font-serif)" />;
}

/** Point nommé ; s'il sort du cadre, une pointe au bord indique de quel côté il est. */
export function Pt({ c, p, nom, color, r = 5.5, dx = 9, dy = -9 }: { c: Cadre; p: readonly number[]; nom?: string; color: string; r?: number; dx?: number; dy?: number }) {
  const [x, y] = p as P2;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  if (dedans(c, p)) return (
    <g>
      <Dot x={x} y={y} r={r} color={color} />
      {nom && <Nom c={c} x={x} y={y} text={nom} color={color} size={15} sens={dx < 0 ? -1 : 1} dx={Math.abs(dx)} dy={dy} />}
    </g>
  );
  const [cx, cy] = [(c.x[0] + c.x[1]) / 2, (c.y[0] + c.y[1]) / 2];
  const k = 0.97 * Math.min((c.x[1] - c.x[0]) / 2 / Math.max(1e-9, Math.abs(x - cx)), (c.y[1] - c.y[0]) / 2 / Math.max(1e-9, Math.abs(y - cy)));
  const [bx, by] = [cx + k * (x - cx), cy + k * (y - cy)];
  return (
    <g>
      <Segment a={[cx + 0.82 * k * (x - cx), cy + 0.82 * k * (y - cy)]} b={[bx, by]} color={color} width={2.2} arrow />
      <Nom c={c} x={bx} y={by} text={`${nom ?? 'ta valeur'} : hors du cadre`} color={color} size={13} sens={bx > cx ? -1 : 1} dy={by > cy ? 18 : -10} />
    </g>
  );
}

/** Flèche nommée, coupée au cadre si elle est trop longue. */
export function Fl({ c, a, b, nom, color, width = 2.4, dash }: { c: Cadre; a: readonly number[]; b: readonly number[]; nom?: string; color: string; width?: number; dash?: string }) {
  if (!b.every(Number.isFinite)) return null;
  let k = 1;
  for (let i = 0; i < 2; i++) {
    const [lo, hi] = i ? c.y : c.x;
    const d = b[i]! - a[i]!;
    if (d > 0) k = Math.min(k, (hi - a[i]!) / d);
    if (d < 0) k = Math.min(k, (lo - a[i]!) / d);
  }
  if (k <= 0) return null;
  const e: P2 = [a[0]! + k * (b[0]! - a[0]!), a[1]! + k * (b[1]! - a[1]!)];
  if (long([e[0] - a[0]!, e[1] - a[1]!]) < 1e-6) return <Pt c={c} p={a} nom={nom} color={color} />;
  const droite = b[0]! >= a[0]!;
  return (
    <g>
      <Segment a={[a[0]!, a[1]!]} b={e} color={color} width={width} dash={dash} arrow={k >= 1} />
      {nom && <Nom c={c} x={e[0]} y={e[1]} text={k < 1 ? `${nom} (plus loin)` : nom} color={color} size={15} sens={droite === k >= 1 ? 1 : -1} dx={7} dy={k < 1 ? 16 : b[1]! >= a[1]! ? -6 : 14} />}
    </g>
  );
}

/** Droite a·x + b·y = k, coupée au cadre. */
export function Droite({ c, a, b, k, color, width = 1.8, dash }: { c: Cadre; a: number; b: number; k: number; color: string; width?: number; dash?: string }) {
  const n = Math.hypot(a, b);
  if (n < 1e-12 || !Number.isFinite(k)) return null;
  const pts: P2[] = [];
  const met = (x: number, y: number) => {
    if (x >= c.x[0] - 1e-9 && x <= c.x[1] + 1e-9 && y >= c.y[0] - 1e-9 && y <= c.y[1] + 1e-9 && !pts.some((p) => Math.hypot(p[0] - x, p[1] - y) < 1e-9)) pts.push([x, y]);
  };
  if (Math.abs(b) > 1e-12) c.x.forEach((x) => met(x, (k - a * x) / b));
  if (Math.abs(a) > 1e-12) c.y.forEach((y) => met((k - b * y) / a, y));
  return pts.length < 2 ? null : <Segment a={pts[0]!} b={pts[1]!} color={color} width={width} dash={dash} />;
}

/** Partie du cadre où a·x + b·y ≤ k. */
export function demiPlan(c: Cadre, a: number, b: number, k: number): P2[] {
  const coins: P2[] = [[c.x[0], c.y[0]], [c.x[1], c.y[0]], [c.x[1], c.y[1]], [c.x[0], c.y[1]]];
  const g = (p: P2) => a * p[0] + b * p[1] - k;
  const out: P2[] = [];
  coins.forEach((p, i) => {
    const q = coins[(i + 1) % 4]!;
    const [gp, gq] = [g(p), g(q)];
    if (gp <= 0) out.push(p);
    if (gp * gq < 0) out.push([p[0] + (gp / (gp - gq)) * (q[0] - p[0]), p[1] + (gp / (gp - gq)) * (q[1] - p[1])]);
  });
  return out;
}

/** Graphe de f sur [de, a], coupé au cadre. */
export function Trace({ c, f, color, width = 2.4, dash, de = c.x[0], a = c.x[1], n = 400 }: { c: Cadre; f: (x: number) => number; color: string; width?: number; dash?: string; de?: number; a?: number; n?: number }) {
  const pts = suite(de, a, n).map((x): P2 => [x, f(x)]);
  // Une courbe tapée qui ne passe nulle part dans le cadre : on dit de quel côté elle est.
  const finis = color === ESSAI || color === FAUX ? pts.filter((p) => Number.isFinite(p[1]) && p[0] >= c.x[0] && p[0] <= c.x[1]) : [];
  if (finis.length && !finis.some((p) => dedans(c, p))) {
    const m = finis[Math.floor(finis.length / 2)]!;
    return <Pt c={c} p={[(c.x[0] + c.x[1]) / 2, m[1]]} nom="ta courbe" color={color} />;
  }
  return <ClippedCurve points={pts} domain={[c.x[0], c.x[1], c.y[0], c.y[1]]} color={color} width={width} dash={dash} />;
}
export function Ligne({ c, pts, color, width = 2.4, dash }: { c: Cadre; pts: readonly (readonly number[])[]; color: string; width?: number; dash?: string }) {
  return <ClippedCurve points={pts} domain={[c.x[0], c.x[1], c.y[0], c.y[1]]} color={color} width={width} dash={dash} />;
}
/** Polygone coupé au cadre (Sutherland–Hodgman). */
export function coupe(c: Cadre, pts: readonly P2[]): P2[] {
  const bords: [0 | 1, number, 1 | -1][] = [[0, c.x[0], 1], [0, c.x[1], -1], [1, c.y[0], 1], [1, c.y[1], -1]];
  return bords.reduce<P2[]>((poly, [i, k, s]) => poly.flatMap((p, j) => {
    const q = poly[(j + 1) % poly.length]!;
    const [gp, gq] = [s * (p[i] - k), s * (q[i] - k)];
    const t = gp / (gp - gq);
    return [...(gp >= 0 ? [p] : []), ...(gp * gq < 0 ? [[p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])] as P2] : [])];
  }), [...pts]);
}

/** Cercle coupé au cadre ; s'il l'entoure entièrement, on le dit. */
export function Rond({ c, o = [0, 0], r, color, width = 2, dash, fond = false, nom = 'ton cercle' }: { c: Cadre; o?: readonly number[]; r: number; color: string; width?: number; dash?: string; fond?: boolean; nom?: string }) {
  if (!Number.isFinite(r) || r < 0) return null;
  const n = Math.round(Math.min(4000, Math.max(180, (400 * r) / (c.y[1] - c.y[0]))));
  const pts = suite(0, 2 * Math.PI, n).map((t): P2 => [o[0]! + r * Math.cos(t), o[1]! + r * Math.sin(t)]);
  return (
    <g>
      {fond && <Poly points={coupe(c, pts)} fill={color} opacity={0.12} />}
      {pts.some((p) => dedans(c, p)) ? <Ligne c={c} pts={pts} color={color} width={width} dash={dash} /> : <Nom c={c} x={c.x[1]} y={c.y[1]} text={`${nom} : hors du cadre`} color={color} size={13} sens={-1} dy={16} />}
    </g>
  );
}
/** Valeurs calculées sans formule, posées en points. */
export function Mesures({ c, pts, color = AIDE, r = 3.2 }: { c: Cadre; pts: readonly (readonly number[])[]; color?: string; r?: number }) {
  return (
    <g>
      {pts.filter((p) => dedans(c, p)).map((p) => (
        <Dot key={`${p[0]}:${p[1]}`} x={p[0]!} y={p[1]!} r={r} color={color} />
      ))}
    </g>
  );
}

/** Surface entre f et zéro. */
export const sous = (f: (x: number) => number, a: number, b: number, n = 160): P2[] => [[a, 0], ...suite(a, b, n).map((x): P2 => [x, f(x)]), [b, 0]];

/** Droite horizontale nommée. */
export function Haut({ c, y, nom, color, dash = '6 4', width = 1.8, aGauche = false }: { c: Cadre; y: number; nom?: string; color: string; dash?: string; width?: number; aGauche?: boolean }) {
  if (!Number.isFinite(y)) return null;
  if (y < c.y[0] || y > c.y[1]) return <Pt c={c} p={[(c.x[0] + c.x[1]) / 2, y]} nom={nom} color={color} />;
  const haut = y > c.y[1] - 0.1 * (c.y[1] - c.y[0]);
  return (
    <g>
      <Segment a={[c.x[0], y]} b={[c.x[1], y]} color={color} width={width} dash={dash} />
      {nom && <Nom c={c} x={aGauche ? c.x[0] : c.x[1]} y={y} text={nom} color={color} size={13.5} sens={aGauche ? 1 : -1} dx={5} dy={haut ? 15 : -6} />}
    </g>
  );
}
/** Droite verticale nommée. */
export function Vert({ c, x, nom, color, dash = '6 4', width = 1.8, bas = false }: { c: Cadre; x: number; nom?: string; color: string; dash?: string; width?: number; bas?: boolean }) {
  if (!Number.isFinite(x)) return null;
  if (x < c.x[0] || x > c.x[1]) return <Pt c={c} p={[x, c.y[0] + 0.8 * (c.y[1] - c.y[0])]} nom={nom} color={color} />;
  return (
    <g>
      <Segment a={[x, c.y[0]]} b={[x, c.y[1]]} color={color} width={width} dash={dash} />
      {nom && <Nom c={c} x={x} y={bas ? c.y[0] : c.y[1]} text={nom} color={color} size={13.5} dx={5} dy={bas ? -7 : 15} />}
    </g>
  );
}

/**
 * Une aire cherchée, et un rectangle qui a exactement l'aire tapée : quand la valeur est juste,
 * ce qui dépasse du rectangle remplit ce qui lui manque.
 */
export function AireContre({ c, f, a, b, valeur, color, fond = OBJET }: { c: Cadre; f: (x: number) => number; a: number; b: number; valeur: number | null; color: string; fond?: string }) {
  const h = valeur === null ? null : valeur / (b - a);
  const haut = h === null ? 0 : Math.max(c.y[0], Math.min(c.y[1], h));
  return (
    <g>
      <Poly points={sous(f, a, b)} fill={fond} opacity={0.28} />
      <Trace c={c} f={f} color={fond} de={a} a={b} />
      {h !== null && Number.isFinite(h) && (
        <g>
          <Poly points={[[a, 0], [b, 0], [b, haut], [a, haut]]} fill={color} opacity={0.16} stroke={color} width={2.2} />
          <Nom c={c} x={(a + b) / 2} y={haut} text={haut === h ? 'ton aire' : 'ton aire dépasse le cadre'} color={color} size={13.5} sens={0} dy={h >= 0 ? -7 : 16} />
        </g>
      )}
    </g>
  );
}

/** Axe gradué horizontal avec des repères nommés. */
export function Axe({ x0, x1, marques, essai, label }: { x0: number; x1: number; marques: { x: number; nom: string; color: string }[]; essai?: { x: number | null; nom: string; color: string }; label: string }) {
  const c: Cadre = { x: [x0, x1], y: [-1.1, 1.3], w: 520, h: 150 };
  return (
    <Plot xDomain={c.x} yDomain={c.y} width={c.w} height={c.h} padding={24} grid={false} ariaLabel={label}>
      <Segment a={[x0, 0]} b={[x1, 0]} color="var(--line-strong)" />
      {marques.map((m, i) => (
        <g key={m.nom}>
          <Dot x={m.x} y={0} r={5.5} color={m.color} />
          <Nom c={c} x={m.x} y={0} text={m.nom} color={m.color} size={13.5} sens={0} dy={i % 2 ? 40 : 24} />
        </g>
      ))}
      {essai && essai.x !== null && (dedans(c, [essai.x, 0]) ? (
        <g>
          <Segment a={[essai.x, 1]} b={[essai.x, 0.12]} color={essai.color} width={2.6} arrow />
          <Nom c={c} x={essai.x} y={1.05} text={essai.nom} color={essai.color} size={14} sens={0} dy={-2} />
        </g>
      ) : <Pt c={c} p={[essai.x, 0.6]} nom={essai.nom} color={essai.color} />)}
    </Plot>
  );
}

/** Légende d'une ligne : des pastilles de couleur suivies de leur nom. */
export function Legende({ items }: { items: [string, string][] }) {
  return (
    <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-0.5 text-[12.5px] text-text-2">
      {items.map(([color, nom]) => (
        <span key={nom} className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-[3px] w-4 rounded" style={{ background: color }} />
          <MathText text={nom} />
        </span>
      ))}
    </p>
  );
}

/** Phrase sous une figure (texte mixte). */
export const Note = ({ texte }: { texte: string }) => <p className="text-center text-[12.5px] text-text-2"><MathText text={texte} /></p>;

/** Réglage propre à une figure. */
export function Glissiere({ nom, value, min, max, step, onChange, format }: { nom: string; value: number; min: number; max: number; step: number; onChange: (x: number) => void; format?: (x: number) => string }) {
  return (
    <label className="mt-2 block text-[13px]">
      <span className="flex justify-between gap-2">
        <MathText text={nom} />
        <span className="tabular text-text-2">{format ? format(value) : value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}</span>
      </span>
      <input type="range" className="w-full" min={min} max={max} step={step} value={value} aria-label={nom} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}
