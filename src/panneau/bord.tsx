/**
 * Pièces communes aux figures de la chaîne spin : disque de courbure constante, rideau dressé sur
 * le bord, bilan en cascade, cône μ ≥ |J|.
 */
import { f2, Label, Plot, Segment, usePlot } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3, rgb, type V3 } from '@/atlas-interactif/kit3d';
import { profilDuDisque, sinusK } from '@/lecture/calculs';
import { memo } from './alea';
import { AIDE, FAUX, force, REPERE } from './outils';

const PLIS = 5;
const PAS = 48;
const profil = memo((k: number) => profilDuDisque(k, PLIS, PAS));

/** Disque de courbure k et de bord 2π : point dessiné à la fraction u du rayon (0 au centre, 1 au bord). */
export function pointDuDisque(k: number): (u: number, th: number) => V3 {
  const p = profil(k);
  return (u, th) => {
    const x = Math.min(1, Math.max(0, u)) * PAS;
    const i = Math.min(PAS - 1, Math.floor(x));
    const [a, b, t] = [p[i]!, p[i + 1]!, x - i];
    const f = a.f + t * (b.f - a.f);
    return [f * Math.cos(th), f * Math.sin(th), a.z + t * (b.z - a.z) + (a.a + t * (b.a - a.a)) * Math.cos(PLIS * th)];
  };
}
/** Rayon, dans le disque conforme de rayon 1, du point placé à la fraction u du rayon. */
export function rayonConforme(k: number, u: number): number {
  const p = profil(k);
  const s = u * p.at(-1)!.s;
  const w = Math.sqrt(Math.abs(k));
  const cs = Math.abs(k) < 1e-9 ? 1 : k > 0 ? Math.cos(w * s) : Math.cosh(w * s);
  return (sinusK(k, s) / (1 + cs)) * (1 + Math.sqrt(Math.max(0, 1 - k)));
}

/** Du neutre vers le sarcelle (positif) ou le rouge (négatif) : v est ramené entre −1 et 1. */
export function signe(v: number): [number, number, number] {
  const c = rgb(v < 0 ? FAUX : AIDE);
  const n = rgb('#9fabb9');
  const k = Math.min(1, Math.abs(v)) ** 0.7;
  return [0, 1, 2].map((i) => n[i]! + k * (c[i]! - n[i]!)) as [number, number, number];
}

/** Surface du disque, avec ses cercles, et son bord en violet. */
export function Disque3({ k, color, opacity = 0.75, colorAt, deps = [] }: { k: number; color: string; opacity?: number; colorAt?: (u: number, th: number) => [number, number, number]; deps?: unknown[] }) {
  const pt = pointDuDisque(k);
  const cercle = (u: number) => Array.from({ length: 121 }, (_, j) => pt(u, (2 * Math.PI * j) / 120));
  return (
    <>
      <ParamSurface key={colorAt ? 'teinte' : 'uni'} f={pt} u={[0, 1, PAS]} v={[0, 2 * Math.PI, 100]} color={color} opacity={opacity} colorAt={colorAt} deps={[k, color, Boolean(colorAt), ...deps]} />
      {[1 / 3, 2 / 3].map((u) => <Polyline3 key={u} points={cercle(u)} color={color} width={0.8} />)}
      <Polyline3 points={cercle(1)} color={REPERE} width={2.8} />
    </>
  );
}

/** Rideau vertical dressé sur une courbe fermée : hauteur h(th), vers le haut ou vers le bas. */
export function Rideau3({ pied, h, color, opacity = 0.6, n = 120, deps }: { pied: (th: number) => V3; h: (th: number) => number; color: string; opacity?: number; n?: number; deps: unknown[] }) {
  const haut = Array.from({ length: n + 1 }, (_, j): V3 => {
    const th = (2 * Math.PI * j) / n;
    const p = pied(th);
    return [p[0], p[1], p[2] + h(th)];
  });
  return (
    <>
      <ParamSurface f={(th, v) => { const p = pied(th); return [p[0], p[1], p[2] + v * h(th)]; }} u={[0, 2 * Math.PI, n]} v={[0, 1, 1]} color={color} opacity={opacity} deps={[...deps, color, opacity]} />
      <Polyline3 points={haut} color={color} width={1.8} />
    </>
  );
}

export interface Poste {
  cle: string;
  nom: string;
  v: number;
  color: string;
}
function Barre({ y, a, b, color }: { y: number; a: number; b: number; color: string }) {
  const { sx, sy } = usePlot();
  const [x0, x1] = [sx(Math.min(a, b)), sx(Math.max(a, b))];
  return <rect x={x0} y={sy(y) - 8} width={Math.max(1.5, x1 - x0)} height={16} rx={2} fill={color} opacity={0.88} />;
}
/**
 * Bilan en cascade : dans chaque groupe, une barre part d'où la précédente s'arrête. Les groupes
 * finissent au même endroit quand les deux côtés de la formule sont égaux.
 */
export function Cascade({ groupes, montre, label }: { groupes: readonly { titre: string; postes: readonly Poste[] }[]; montre: ReadonlySet<string>; label: string }) {
  const lignes: ({ genre: 'titre'; titre: string } | { genre: 'poste'; p: Poste; a: number; b: number; dernier: boolean })[] = [];
  let [lo, hi] = [0, 0];
  const totaux: { y: number; t: number }[] = [];
  for (const g of groupes) {
    lignes.push({ genre: 'titre', titre: g.titre });
    let c = 0;
    g.postes.forEach((p, i) => {
      const b = c + p.v;
      lignes.push({ genre: 'poste', p, a: c, b, dernier: i === g.postes.length - 1 });
      c = b;
      lo = Math.min(lo, c);
      hi = Math.max(hi, c);
    });
    totaux.push({ y: lignes.length - 0.5, t: c });
  }
  const n = lignes.length;
  const large = Math.max(hi - lo, 1e-6);
  const x: [number, number] = [lo - 0.58 * large, hi + 0.16 * large];
  const y = (i: number) => n - i - 0.5;
  return (
    <Plot xDomain={x} yDomain={[0, n]} width={620} height={27 * n + 8} padding={4} grid={false} ariaLabel={label}>
      <Segment a={[0, 0]} b={[0, n]} color="var(--line-strong)" width={1} />
      {totaux.map(({ y: i, t }, j) => <Segment key={j} a={[t, y(i - 0.5) - 0.5]} b={[t, y(i - 0.5) + 0.75]} color="var(--text)" width={2} />)}
      {totaux.length > 1 && <Segment a={[totaux[0]!.t, y(totaux[0]!.y - 0.5)]} b={[totaux.at(-1)!.t, y(totaux.at(-1)!.y - 0.5)]} color="var(--text-2)" width={1.2} dash="4 4" />}
      {lignes.map((l, i) =>
        l.genre === 'titre' ? (
          <Label key={i} x={x[0]} y={y(i)} dx={4} dy={5} text={l.titre} size={15} color="var(--text-2)" halo />
        ) : (
          <g key={i} opacity={force(montre, l.p.cle)} style={{ transition: 'opacity 0.2s' }}>
            <Barre y={y(i)} a={l.a} b={l.b} color={l.p.color} />
            <Label x={x[0]} y={y(i)} dx={18} dy={5} text={l.p.nom} size={15} />
            <Label x={Math.max(l.a, l.b)} y={y(i)} dx={7} dy={5} text={Math.abs(l.p.v) < 0.005 ? '0' : f2(l.p.v).replace('-', '−')} size={14.5} color="var(--text-2)" halo />
          </g>
        ),
      )}
    </Plot>
  );
}

/** Cône μ = |J| dans l'espace (J₁, J₂, μ), jusqu'à la hauteur h. */
export function Cone3({ h, color, opacity = 0.26, z0 = 0, e = 1 }: { h: number; color: string; opacity?: number; z0?: number; e?: number }) {
  const pt = (m: number, th: number): V3 => [e * m * Math.cos(th), e * m * Math.sin(th), e * m + z0];
  return (
    <>
      <ParamSurface f={pt} u={[0, h, 24]} v={[0, 2 * Math.PI, 72]} color={color} opacity={opacity} deps={[h, z0, e, color, opacity]} />
      <Polyline3 points={Array.from({ length: 97 }, (_, j) => pt(h, (2 * Math.PI * j) / 96))} color={color} width={1.4} />
      {Array.from({ length: 12 }, (_, j) => <Polyline3 key={j} points={[pt(0, (Math.PI * j) / 6), pt(h, (Math.PI * j) / 6)]} color={color} width={0.5} />)}
    </>
  );
}
