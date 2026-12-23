/** Première variation de l'aire : on pousse une surface de t·η suivant sa normale et on mesure son aire. */
import { Arrow3, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add3, cross, nb, norm3, sub3, unit3, type V3 } from '../geometrie';
import { net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';

type Surf = 'sphere' | 'tore' | 'oeuf';
type Eta = 'un' | 'bosse' | 'vagues';
interface Etat {
  surf: Surf;
  eta: Eta;
  t: number;
}
/** Profil (ρ, z) d'une surface de révolution, et sa normale sortante. */
const PROFIL: Record<Surf, { c: (s: number) => [number, number]; fin: number }> = {
  sphere: { c: (s) => [Math.sin(s), Math.cos(s)], fin: Math.PI },
  tore: { c: (s) => [1 + 0.45 * Math.sin(s), 0.45 * Math.cos(s)], fin: 2 * Math.PI },
  oeuf: { c: (s) => [0.8 * Math.sin(s), 1.25 * Math.cos(s)], fin: Math.PI },
};
const derive = (surf: Surf, s: number): [number, number] => {
  const h = 1e-4;
  const a = PROFIL[surf].c(s - h);
  const b = PROFIL[surf].c(s + h);
  return [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h)];
};
const normale = (surf: Surf, s: number): [number, number] => {
  const [r, z] = derive(surf, s);
  const n = Math.hypot(r, z);
  return [-z / n, r / n];
};
/** Courbures principales : le long du profil, et le long du parallèle. */
export function courbures(surf: Surf, s: number): [number, number] {
  const h = 1e-3;
  const d = derive(surf, s);
  const v = Math.hypot(...d);
  const a = normale(surf, s - h);
  const b = normale(surf, s + h);
  const k1 = (((b[0] - a[0]) * d[0] + (b[1] - a[1]) * d[1]) / (2 * h)) / (v * v);
  return [k1, normale(surf, s)[0] / PROFIL[surf].c(s)[0]];
}
const etaDe = (eta: Eta, surf: Surf, s: number, ph: number): number => {
  if (eta === 'un') return 1;
  const c = surf === 'tore' ? Math.PI / 2 : 1.2;
  if (eta === 'bosse') return 1.4 * Math.exp(-3.5 * (s - c) ** 2 - 3.5 * (2 * Math.sin((ph - 0.5) / 2)) ** 2);
  return 0.8 * Math.sin(s) ** 2 * Math.cos(3 * (ph - 0.5)) + 0.25;
};
const point = (surf: Surf, eta: Eta, t: number, s: number, ph: number): V3 => {
  const [r, z] = PROFIL[surf].c(s);
  const [nr, nz] = normale(surf, s);
  const k = t * etaDe(eta, surf, s, ph);
  return [(r + k * nr) * Math.cos(ph), (r + k * nr) * Math.sin(ph), z + k * nz];
};
function aireDe(surf: Surf, eta: Eta, t: number, n = 44): number {
  const S = PROFIL[surf].fin;
  let a = 0;
  const P = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => point(surf, eta, t, Math.max(1e-6, (S * i) / n), (2 * Math.PI * j) / n)));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) a += norm3(cross(sub3(P[i + 1]![j + 1]!, P[i]![j]!), sub3(P[i]![j + 1]!, P[i + 1]![j]!))) / 2;
  return a;
}
const memo = new Map<string, number>();
/** ∫ Hη sur la surface, au point milieu. */
function integraleH(surf: Surf, eta: Eta): number {
  const k = `${surf}-${eta}`;
  if (!memo.has(k)) {
    const n = 120;
    const S = PROFIL[surf].fin;
    let a = 0;
    for (let i = 0; i < n; i++) {
      const s = (S * (i + 0.5)) / n;
      const [k1, k2] = courbures(surf, s);
      const dA = (Math.hypot(...derive(surf, s)) * PROFIL[surf].c(s)[0] * S * 2 * Math.PI) / (n * n);
      for (let j = 0; j < n; j++) a += (k1 + k2) * etaDe(eta, surf, s, (2 * Math.PI * (j + 0.5)) / n) * dA;
    }
    memo.set(k, a);
  }
  return memo.get(k)!;
}
const pente = (e: Etat) => (aireDe(e.surf, e.eta, 0.01) - aireDe(e.surf, e.eta, -0.01)) / 0.02;
/** Point marqué, là où η est grand. */
const marque = (e: Etat): [number, number] => [e.surf === 'tore' ? Math.PI / 2 : 1.2, 0.5];
const jacobien = (e: Etat) => {
  const [s, ph] = marque(e);
  const h = 1e-3;
  const J = (t: number) => norm3(cross(sub3(point(e.surf, e.eta, t, s + h, ph), point(e.surf, e.eta, t, s - h, ph)), sub3(point(e.surf, e.eta, t, s, ph + h), point(e.surf, e.eta, t, s, ph - h))));
  const [k1, k2] = courbures(e.surf, s);
  return { vrai: J(e.t) / J(0), H: k1 + k2, K: k1 * k2, eta: etaDe(e.eta, e.surf, s, ph) };
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { surf, eta, t } = etat;
  const S = PROFIL[surf].fin;
  const [s0, p0] = marque(etat);
  const p = point(surf, eta, 0, s0, p0);
  const q = point(surf, eta, t, s0, p0);
  const nu = unit3(sub3(point(surf, 'un', 1, s0, p0), p));
  const meridiens = Array.from({ length: 14 }, (_, k) => (2 * Math.PI * k) / 14 + 0.05);
  const paralleles = Array.from({ length: surf === 'tore' ? 10 : 8 }, (_, k) => (surf === 'tore' ? (S * k) / 10 : (S * (k + 1)) / 9));
  const normales = Array.from({ length: 24 }, (_, k): [number, number] => [(S * (1 + (k % 4))) / (surf === 'tore' ? 4 : 5), (2 * Math.PI * Math.floor(k / 4)) / 6 + 0.2]);
  return (
    <Toile
      label={`Surface et surface poussée de t = ${t.toFixed(2)} suivant la normale.`}
      camera={[2.9, 1.9, 1.8]}
      labels={[nom('p', add3(q, nu, 0.2), 'x', 'var(--text)'), nom('S', point(surf, 'un', 0.12, 0.35, -1), 'Σ', OBJET)]}
    >
      <ParamSurface f={(s, ph) => point(surf, eta, 0, s, ph)} u={[0, S, 44]} v={[0, 2 * Math.PI, 56]} color={OBJET} opacity={t < 0 ? 0.4 : 0.92} deps={[surf, t < 0]} />
      {meridiens.map((ph) => <Polyline3 key={`m${ph}`} points={Array.from({ length: 49 }, (_, k) => point(surf, eta, t, 1e-6 + (S * k) / 48, ph))} color={RESULTAT} width={1} />)}
      {paralleles.map((s) => <Polyline3 key={`p${s}`} points={Array.from({ length: 73 }, (_, k) => point(surf, eta, t, s, (2 * Math.PI * k) / 72))} color={RESULTAT} width={1} />)}
      {net(montre, 'nu') && normales.map(([s, ph], i) => {
        const a = point(surf, eta, 0, s, ph);
        const b = point(surf, eta, t, s, ph);
        return norm3(sub3(b, a)) > 0.03 ? <Arrow3 key={i} a={a} b={b} color={REPERE} width={0.9} /> : null;
      })}
      <Point3 p={p} color="#e8eaef" size={0.035} />
      <Point3 p={q} color={RESULTAT} size={0.04} />
    </Toile>
  );
}

export default definir<Etat>({
  titre: 'pousser une surface suivant sa normale',
  portee: 'La figure montre des surfaces de révolution. Les aires sont calculées numériquement sur un maillage fin.',
  situations: [
    { id: 'sphere', nom: 'Sphère', etat: { surf: 'sphere', eta: 'un', t: 0.18 }, voir: 'La sphère gonfle : son rayon passe de $1$ à $1+t$.' },
    { id: 'tore', nom: 'Tore', etat: { surf: 'tore', eta: 'bosse', t: 0.18 }, voir: 'Au bord extérieur du tore, les deux courbures sont positives : la bosse augmente l’aire. Vers l’intérieur, l’une des deux devient négative.' },
    { id: 'oeuf', nom: 'Œuf', etat: { surf: 'oeuf', eta: 'vagues', t: 0.12 }, voir: 'Là où $\\eta<0$, la surface rentre et l’aire y diminue.' },
  ],
  lectures: {
    'courbure-moyenne.difficile': {
      'h-sigma': { montre: 'S', constat: () => vrai() },
      dF: { montre: 'nu', constat: () => vrai(), voir: 'Chaque point avance de $t\\eta$ le long de la flèche violette. La normale tourne d’un point à l’autre : c’est le terme $S(X)$.' },
      gram: { montre: 'nu', constat: () => vrai() },
      jac: { montre: 'nu', constat: (e) => { const j = jacobien(e); return vrai(`en $x$ : $J_t=${nb(j.vrai, 3)}$, et $1+t\\eta H=${nb(1 + e.t * j.eta * j.H, 3)}$`); }, voir: 'Un petit morceau de surface s’étire de $1+t\\eta k_1$ dans un sens et de $1+t\\eta k_2$ dans l’autre.' },
      aire: { montre: 'nu', constat: (e) => vrai(`aire $${nb(aireDe(e.surf, e.eta, e.t))}$, au lieu de $${nb(aireDe(e.surf, e.eta, 0))}$ pour $t=0$`) },
      fin: { montre: 'nu', constat: (e) => { const m = pente(e); const i = integraleH(e.surf, e.eta); return si(Math.abs(m - i) < 0.02 * Math.abs(i) + 0.01, `pente mesurée $${nb(m)}$, et $\\int_\\Sigma H\\eta=${nb(i)}$`); }, voir: 'La somme des deux courbures dit si l’aire augmente quand on pousse.' },
      'x-grad': { montre: 'nu', constat: () => faux('$X\\perp\\nu$ : ce terme n’apparaît qu’à l’ordre $t^2$') },
      'x-det': { montre: 'nu', constat: (e) => { const j = jacobien(e); return faux(`en $x$ : $H=${nb(j.H)}$, alors que $\\det S=${nb(j.K)}$`); } },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: (r() < 0.4 ? -1 : 1) * (0.05 + 0.2 * r()), eta: (['un', 'bosse', 'vagues'] as const)[Math.floor(3 * r())]! }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Déplacement $t$" value={etat.t} min={-0.3} max={0.3} step={0.01} onChange={(t) => change({ ...etat, t })} />
      <Choice name="Fonction η" value={etat.eta} onChange={(eta) => change({ ...etat, eta })} options={[{ id: 'un', label: '$\\eta=1$' }, { id: 'bosse', label: 'une bosse' }, { id: 'vagues', label: 'des vagues' }]} />
    </>
  ),
});
