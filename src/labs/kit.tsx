/**
 * Boîte à outils commune aux laboratoires : graphiques SVG, curseurs, points
 * déplaçables au pointeur ET au clavier, statut épistémique des affirmations.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, SectionTitle, cx } from '@/components/ui';
import { TexteCerne } from '@/components/etiquettes';
import { MathText } from '@/components/Math';
import { auDoigt, useRetenirLaPage } from '@/components/doigt';
import { ProofWorkspace } from '@/components/proof/ProofWorkspace';
import type { ProofSpec } from '@/content/schema';
import { useGame } from '@/storage/store';
import { GuideLabo } from './GuideLabo';

export function LabShell({
  title,
  eyebrow,
  intro,
  guide,
  children,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  intro?: ReactNode;
  /** Clé du guide « trois gestes » (voir `content/guides-labos.ts`). */
  guide?: string;
  children: ReactNode;
}) {
  return (
    <div className="max-w-[1500px] mx-auto px-5 md:px-8 py-7">
      <PageHeader
        eyebrow={
          <>
            <Link to="/labos" className="hover:text-text-2">Laboratoires</Link>
            {eyebrow ? <> · Laboratoire {eyebrow}</> : null}
          </>
        }
        title={title}
      >
        {intro}
      </PageHeader>
      {guide && <GuideLabo id={guide} />}
      {children}
    </div>
  );
}

export function Panel({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-lg border border-line bg-surface p-4', className)}>
      {title && <SectionTitle className="mb-2.5">{typeof title === 'string' ? <MathText text={title} /> : title}</SectionTitle>}
      {children}
    </section>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  label: ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block text-[13px]">
      <span className="flex justify-between gap-2 mb-0.5">
        <span>{typeof label === 'string' ? <MathText text={label} /> : label}</span>
        <span className="tabular whitespace-nowrap text-text-2"><MathText text={String(format ? format(value) : value)} /></span>
      </span>
      <input type="range" className="w-full" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** Nombre au format français, avec un vrai signe moins (et non un trait d'union). */
export const fr = (v: number, digits = 3): string => {
  if (!Number.isFinite(v)) return '—';
  return v.toLocaleString('fr-FR', { maximumFractionDigits: digits, minimumFractionDigits: 0 }).replace('-', '−');
};

export type ClaimStatus = 'exact' | 'numerique' | 'illustratif' | 'demontre' | 'manquant';

const CLAIM_META: Record<ClaimStatus, { label: string; color: string }> = {
  exact: { label: 'Formule exacte', color: 'var(--st-hyp)' },
  numerique: { label: 'Valeur numérique', color: 'var(--st-miss)' },
  illustratif: { label: 'Illustratif', color: 'var(--text-3)' },
  demontre: { label: 'Démontré', color: 'var(--st-proved)' },
  manquant: { label: 'Hypothèse manquante', color: 'var(--st-miss)' },
};

/** Étiquette obligatoire : ce qui est affiché est-il exact, numérique, illustratif, démontré ? */
export function Claim({ status, children, className }: { status: ClaimStatus; children?: ReactNode; className?: string }) {
  const m = CLAIM_META[status];
  return (
    <span className={cx('inline-flex items-baseline gap-1.5 text-[12px]', className)}>
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-line px-1.5 text-[11px] text-text-2">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
        {m.label}
      </span>
      {children && <span className="text-text-2">{children}</span>}
    </span>
  );
}

// ───────────────────── Graphique SVG ─────────────────────

interface PlotScale {
  sx: (x: number) => number;
  sy: (y: number) => number;
  ix: (px: number) => number;
  iy: (py: number) => number;
  w: number;
  h: number;
  svg: React.RefObject<SVGSVGElement | null>;
  /** Agrandissement des textes quand la figure est réduite (téléphone) ; 1 sur un écran large. */
  texte: number;
  /** Rayon de prise d'un point déplaçable, dans l'unité du dessin : assez grand pour un doigt. */
  prise: number;
}

/** Un texte de 12 unités doit rester lisible : au moins cette taille à l'écran, en pixels. */
const TEXTE_MIN = 9.6;
/** Rayon de prise au doigt, en pixels. */
const DOIGT = 22;

/** Agrandissement des textes d'un dessin affiché à la fraction `reduction` de sa taille propre. */
const agrandir = (reduction: number): number => Math.min(2.2, Math.max(1, TEXTE_MIN / (12 * reduction)));

/** Largeur affichée du dessin rapportée à sa largeur propre, suivie en continu. */
function useReduction(svg: React.RefObject<Element | null>, width: number): number {
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry!.contentRect.width;
      // Arrondi : la figure n'est pas redessinée à chaque pixel.
      if (w > 0) setK(Math.round((w / width) * 20) / 20 || 0.05);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [svg, width]);
  return k;
}

/** Même agrandissement pour un dessin SVG qui n'utilise pas <Plot>, ou pour la boîte qui le contient. */
export const useTexte = (svg: React.RefObject<Element | null>, width: number): number => agrandir(useReduction(svg, width));

const PlotContext = createContext<PlotScale | null>(null);

export function usePlot(): PlotScale {
  const ctx = useContext(PlotContext);
  if (!ctx) throw new Error('usePlot doit être utilisé dans <Plot>.');
  return ctx;
}

/**
 * Graduations « rondes » ; le nombre de décimales suit le pas, et le pas grandit tant que les
 * étiquettes ne tiennent pas dans la longueur disponible.
 */
export function graduations([a, b]: [number, number], longueur: number, place: (label: string) => number): { v: number; label: string }[] {
  for (let n = 8; ; n -= 1) {
    const raw = (b - a) / n;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const norm = raw / mag;
    const step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
    const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    const out: { v: number; label: string }[] = [];
    for (let k = Math.ceil(a / step - 1e-9); k * step <= b + 1e-9 * Math.abs(step); k++) {
      const v = Math.abs(k * step) < step * 1e-9 ? 0 : k * step;
      out.push({ v, label: fr(v, digits) });
    }
    if (n <= 2 || Math.max(0, ...out.map((t) => place(t.label))) <= (step / (b - a)) * longueur) return out;
  }
}

export function Plot({
  xDomain,
  yDomain,
  width = 640,
  height = 420,
  padding: marge = 34,
  grid = true,
  ariaLabel,
  children,
}: {
  xDomain: [number, number];
  yDomain: [number, number];
  width?: number;
  height?: number;
  padding?: number;
  grid?: boolean;
  ariaLabel: string;
  children: ReactNode;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const reduction = useReduction(svg, width);
  const texte = agrandir(reduction);
  const corps = 11 * texte;
  const large = (label: string) => label.length * 0.6 * corps;
  const xt = graduations(xDomain, width - 2 * marge, (label) => large(label) + 6);
  const yt = graduations(yDomain, height - 2 * marge, () => 1.25 * corps);
  // Marges : place pour les textes agrandis et pour les étiquettes de l'axe vertical, à proportions constantes (un cercle reste un cercle).
  const padding = Math.max(marge * Math.min(1.5, texte), grid ? 7 + Math.max(0, ...yt.map((t) => large(t.label))) : 0);
  const dessous = (height - ((height - 2 * marge) * (width - 2 * padding)) / (width - 2 * marge)) / 2;
  const scale = useMemo<PlotScale>(() => {
    const [x0, x1] = xDomain;
    const [y0, y1] = yDomain;
    const iw = width - 2 * padding;
    const ih = height - 2 * dessous;
    return {
      sx: (x) => padding + ((x - x0) / (x1 - x0)) * iw,
      sy: (y) => height - dessous - ((y - y0) / (y1 - y0)) * ih,
      ix: (px) => x0 + ((px - padding) / iw) * (x1 - x0),
      iy: (py) => y0 + ((height - dessous - py) / ih) * (y1 - y0),
      w: width,
      h: height,
      svg,
      texte,
      prise: auDoigt() ? DOIGT / reduction : 0,
    };
  }, [xDomain, yDomain, width, height, padding, dessous, texte, reduction]);

  const { sx, sy } = scale;
  return (
    <PlotContext.Provider value={scale}>
      <svg ref={svg} viewBox={`0 0 ${width} ${height}`} className="w-full select-none" style={{ touchAction: 'pan-y' }} role="img" aria-label={ariaLabel}>
        {grid &&
          xt.map(({ v, label }) => (
            <g key={`x${v}`}>
              <line x1={sx(v)} x2={sx(v)} y1={sy(yDomain[0])} y2={sy(yDomain[1])} stroke="var(--line)" strokeWidth={v === 0 ? 1.2 : 0.6} />
              <text x={sx(v)} y={height - dessous + 15 * texte} textAnchor="middle" fontSize={corps} fill="var(--text-3)" className="chiffres">{label}</text>
            </g>
          ))}
        {grid &&
          yt.map(({ v, label }) => (
            <g key={`y${v}`}>
              <line x1={sx(xDomain[0])} x2={sx(xDomain[1])} y1={sy(v)} y2={sy(v)} stroke="var(--line)" strokeWidth={v === 0 ? 1.2 : 0.6} />
              <text x={padding - 6} y={sy(v) + 3.5 * texte} textAnchor="end" fontSize={corps} fill="var(--text-3)" className="chiffres">{label}</text>
            </g>
          ))}
        {children}
      </svg>
    </PlotContext.Provider>
  );
}

export function Curve({ points, color = 'var(--accent)', width = 1.8, dash }: { points: [number, number][]; color?: string; width?: number; dash?: string }) {
  const { sx, sy } = usePlot();
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`).join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

export function sample(f: (x: number) => number, a: number, b: number, n = 600): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)] as [number, number];
  });
}

export function Dot({ x, y, r = 4.5, color = 'var(--text)', label, dx = 8, dy = -8 }: { x: number; y: number; r?: number; color?: string; label?: string; dx?: number; dy?: number }) {
  const { sx, sy, texte } = usePlot();
  return (
    <g>
      <circle cx={sx(x)} cy={sy(y)} r={r} fill={color} />
      {label && <TexteCerne text={label} cerne={4 * texte} x={sx(x) + dx * texte} y={sy(y) + dy * texte} fontSize={14.5 * texte} fill={color} fontFamily="var(--font-serif)" />}
    </g>
  );
}

export function Segment({ a, b, color = 'var(--accent)', width = 1.5, dash, arrow }: { a: [number, number]; b: [number, number]; color?: string; width?: number; dash?: string; arrow?: boolean }) {
  const { sx, sy } = usePlot();
  const x1 = sx(a[0]);
  const y1 = sy(a[1]);
  const x2 = sx(b[0]);
  const y2 = sy(b[1]);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 7;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      {arrow && (
        <path d={`M ${x2} ${y2} L ${x2 - head * Math.cos(angle - 0.45)} ${y2 - head * Math.sin(angle - 0.45)} L ${x2 - head * Math.cos(angle + 0.45)} ${y2 - head * Math.sin(angle + 0.45)} Z`} fill={color} />
      )}
    </g>
  );
}

/** Nom d'un point déplaçable : du côté où il tient dans le cadre, lisible même posé sur un tracé. */
export function NomDuPoint({ x, y, label, color, dx = 11, dy = -9 }: { x: number; y: number; label: string; color: string; dx?: number; dy?: number }) {
  const { sx, sy, w, h, texte } = usePlot();
  const corps = 15 * texte;
  const aGauche = dx > 0 && sx(x) + dx * texte + 0.55 * corps * label.length > w - 2;
  const px = sx(x) + (aGauche ? -dx : dx) * texte;
  const haut = sy(y) + dy * texte;
  const py = haut < 0.8 * corps ? sy(y) + 20 * texte : haut > h - 0.28 * corps ? sy(y) - 9 * texte : haut;
  return <TexteCerne text={label} cerne={4 * texte} x={px} y={py} textAnchor={aGauche || dx < 0 ? 'end' : undefined} fontSize={corps} fill={color} fontFamily="var(--font-serif)" />;
}

/** Point déplaçable au pointeur et aux flèches du clavier. */
export function DraggablePoint({
  x,
  y,
  onChange,
  label,
  color = 'var(--text)',
  name,
  step = 0.1,
  bounds,
  r = 7,
  dx,
  dy,
}: {
  x: number;
  y: number;
  onChange: (x: number, y: number) => void;
  label?: string;
  /** Place du nom par rapport au point. */
  dx?: number;
  dy?: number;
  color?: string;
  /** Nom annoncé par les lecteurs d'écran. */
  name: string;
  step?: number;
  bounds?: [number, number, number, number];
  r?: number;
}) {
  const { sx, sy, ix, iy, svg, prise } = usePlot();
  const poignee = useRetenirLaPage();

  const clamp = useCallback(
    (px: number, py: number): [number, number] => {
      if (!bounds) return [px, py];
      return [Math.min(bounds[1], Math.max(bounds[0], px)), Math.min(bounds[3], Math.max(bounds[2], py))];
    },
    [bounds],
  );

  const toUser = (e: React.PointerEvent): [number, number] => {
    const el = svg.current!;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const m = el.getScreenCTM();
    if (!m) return [x, y];
    const p = pt.matrixTransform(m.inverse());
    return clamp(ix(p.x), iy(p.y));
  };

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? step * 5 : step;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-d, 0],
      ArrowRight: [d, 0],
      ArrowUp: [0, d],
      ArrowDown: [0, -d],
    };
    const delta = map[e.key];
    if (!delta) return;
    e.preventDefault();
    const [nx, ny] = clamp(x + delta[0], y + delta[1]);
    onChange(nx, ny);
  };

  return (
    <g
      ref={poignee}
      tabIndex={0}
      role="slider"
      aria-label={name}
      aria-valuetext={`x = ${fr(x, 2)}, y = ${fr(y, 2)}`}
      aria-valuenow={0}
      onKeyDown={onKey}
      style={{ cursor: 'grab', outline: 'none', touchAction: 'none' }}
      className="focus-visible:[&>circle:first-child]:stroke-[var(--accent)]"
      onPointerDown={(e) => {
        (e.currentTarget as SVGGElement).setPointerCapture(e.pointerId);
        const [nx, ny] = toUser(e);
        onChange(nx, ny);
      }}
      onPointerMove={(e) => {
        if (!(e.currentTarget as SVGGElement).hasPointerCapture(e.pointerId)) return;
        const [nx, ny] = toUser(e);
        onChange(nx, ny);
      }}
      onPointerUp={(e) => (e.currentTarget as SVGGElement).releasePointerCapture(e.pointerId)}
    >
      <circle cx={sx(x)} cy={sy(y)} r={Math.max(r + 6, prise)} fill="transparent" stroke="transparent" strokeWidth={2} />
      <circle cx={sx(x)} cy={sy(y)} r={r} fill={color} stroke="var(--bg)" strokeWidth={2} />
      {label && <NomDuPoint x={x} y={y} label={label} color={color} dx={dx} dy={dy} />}
    </g>
  );
}

/** Grille de valeurs, rendue sur un canvas pour rester fluide. */
export function Heatmap({
  rows,
  cols,
  value,
  domain,
  ariaLabel,
  className,
}: {
  rows: number;
  cols: number;
  value: (i: number, j: number) => number;
  domain: [number, number];
  ariaLabel: string;
  className?: string;
}) {
  // Les couleurs suivent le thème : le zéro prend la couleur de surface, les extrêmes celles de --div-neg et --div-pos.
  const theme = useGame((s) => s.save.settings.theme);
  const ref = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return;
      canvas.width = cols;
      canvas.height = rows;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const img = ctx.createImageData(cols, rows);
      const [lo, hi] = domain;
      const css = getComputedStyle(document.documentElement);
      const rgb = (name: string, fallback: number[]): number[] => {
        const hex = css.getPropertyValue(name).trim().replace('#', '');
        return /^[0-9a-f]{6}$/i.test(hex) ? [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16)) : fallback;
      };
      // Échelle divergente : zéro au centre lorsque lo = −hi.
      const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * t));
      const neutral = rgb('--surface', theme === 'light' ? [255, 255, 255] : [17, 21, 29]);
      const negative = rgb('--div-neg', [57, 135, 229]);
      const positive = rgb('--div-pos', [217, 89, 38]);
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const v = value(i, j);
          const t = hi === lo ? 0 : Math.max(-1, Math.min(1, (2 * (v - lo)) / (hi - lo) - 1));
          const c = t >= 0 ? mix(neutral, positive, t) : mix(neutral, negative, -t);
          const o = (rows - 1 - i) * cols * 4 + j * 4;
          img.data[o] = c[0]!;
          img.data[o + 1] = c[1]!;
          img.data[o + 2] = c[2]!;
          img.data[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    },
    [rows, cols, value, domain, theme],
  );
  return <canvas ref={ref} role="img" aria-label={ariaLabel} className={cx('w-full rounded [image-rendering:pixelated]', className)} style={{ aspectRatio: '16 / 9' }} />;
}

/** Preuve intégrée à un laboratoire : chaque nœud établi déverrouille une visualisation. */
export function LabProof({ labId, specKey, spec }: { labId: string; specKey: string; spec: ProofSpec }) {
  const unlock = useGame((s) => s.unlockLabKeys);
  const onUnlocks = useCallback((keys: string[]) => unlock(labId, keys), [unlock, labId]);
  return <ProofWorkspace spec={spec} allowed={null} draftKey={`labo:${labId}:${specKey}`} errorKey={null} mode="labo" guided onUnlocks={onUnlocks} />;
}

export function useLabKeys(labId: string): ReadonlySet<string> {
  const keys = useGame((s) => s.save.labs[labId]);
  return useMemo(() => new Set(keys ?? []), [keys]);
}

/** Texte mixte en ligne, ré-exporté pour les laboratoires. */
export { MathText };
