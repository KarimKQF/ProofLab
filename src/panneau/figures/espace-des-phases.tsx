/**
 * Flot hamiltonien du pendule H = p²/2 + 1 − cos q : un petit disque de conditions initiales est
 * transporté. Son aire est conservée par le flot exact ; elle ne l'est ni avec un freinage, ni par
 * le schéma d'Euler explicite.
 */
import { ClippedCurve, Dot, DraggablePoint, Field, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Mode = 'exact' | 'freine' | 'euler';
interface Etat {
  mode: Mode;
  t: number;
  c: P2;
}
const FREIN = 0.28;
const H = ([q, p]: P2) => (p * p) / 2 + 1 - Math.cos(q);
const champ = (mode: Mode) => ([q, p]: P2): P2 => [p, -Math.sin(q) - (mode === 'freine' ? FREIN * p : 0)];
const rk4 = (F: (x: P2) => P2, x: P2, h: number): P2 => {
  const m = (a: P2, k: number): P2 => [x[0] + k * a[0], x[1] + k * a[1]];
  const k1 = F(x);
  const k2 = F(m(k1, h / 2));
  const k3 = F(m(k2, h / 2));
  const k4 = F(m(k3, h));
  return [x[0] + (h * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])) / 6, x[1] + (h * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])) / 6];
};
const PAS_EULER = 0.2;
/** Position au temps t ; Euler avance par pas de 0,2. */
const avancer = (mode: Mode, x: P2, t: number): P2 => {
  const F = champ(mode);
  if (mode === 'euler') {
    let y = x;
    for (let k = 0; k < Math.round(t / PAS_EULER); k++) {
      const v = F(y);
      y = [y[0] + PAS_EULER * v[0], y[1] + PAS_EULER * v[1]];
    }
    return y;
  }
  const n = Math.max(1, Math.ceil(t / 0.05));
  let y = x;
  for (let k = 0; k < n; k++) y = rk4(F, y, t / n);
  return y;
};
const R = 0.38;
const disque = (c: P2, n = 72): P2[] => Array.from({ length: n }, (_, k) => [c[0] + R * Math.cos((2 * Math.PI * k) / n), c[1] + R * Math.sin((2 * Math.PI * k) / n)]);
const aire = (l: P2[]) => Math.abs(l.reduce((s, a, i) => { const b = l[(i + 1) % l.length]!; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
const mesures = (e: Etat) => {
  const d = disque(e.c, 240);
  return { rapport: aire(d.map((x) => avancer(e.mode, x, e.t))) / aire(d), h0: H(e.c), h1: H(avancer(e.mode, e.c, e.t)) };
};
const DOM: [number, number, number, number] = [-3.4, 3.4, -2.4, 2.4];

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { mode, t, c } = etat;
  const niveaux = [0.12, 0.5, 1, 1.5, 2, 2.6].map((h) => {
    const haut: P2[] = [];
    for (let k = 0; k <= 160; k++) {
      const q = -3.4 + (6.8 * k) / 160;
      const v = 2 * (h - 1 + Math.cos(q));
      haut.push([q, v >= 0 ? Math.sqrt(v) : NaN]);
    }
    return haut;
  });
  const couper = (l: P2[]) => {
    const out: P2[][] = [];
    let cur: P2[] = [];
    for (const p of l) {
      if (Number.isFinite(p[1])) cur.push(p);
      else if (cur.length) { out.push(cur); cur = []; }
    }
    if (cur.length) out.push(cur);
    return out;
  };
  const d = disque(c);
  const etapes = [0.33, 0.66].map((k) => (mode === 'euler' ? Math.round((k * t) / PAS_EULER) * PAS_EULER : k * t));
  const chemin = Array.from({ length: 81 }, (_, k) => avancer(mode, c, (t * k) / 80));
  const fin = avancer(mode, c, t);
  const couleur = mode === 'exact' ? RESULTAT : FAUX;
  const F = champ(mode);
  return (
    <Plot xDomain={[DOM[0], DOM[1]]} yDomain={[DOM[2], DOM[3]]} width={560} height={396} padding={6} grid={false} ariaLabel={`Espace des phases du pendule au temps ${t.toFixed(1)} ; rapport des aires ${mesures(etat).rapport.toFixed(2)}.`}>
      <Partie montre={montre} cles="niveaux">
        {niveaux.flatMap((l, i) => couper(l).flatMap((r, j) => [r, r.map(([q, p]): P2 => [q, -p])].map((s, k) => <ClippedCurve key={`${i}-${j}-${k}`} points={s} domain={DOM} color={OBJET} width={1} />)))}
      </Partie>
      {montre.has('champ') && <Field F={F} domain={DOM} color={AIDE} n={11} opacity={0.7} />}
      <Partie montre={montre} cles="disque">
        <Poly points={d} fill={OBJET} stroke={OBJET} opacity={0.35} />
        {etapes.map((s) => <Poly key={s} points={d.map((x) => avancer(mode, x, s))} stroke={couleur} fill={couleur} opacity={0.12} width={1} />)}
        <Poly points={d.map((x) => avancer(mode, x, t))} fill={couleur} stroke={couleur} opacity={0.4} width={2} />
      </Partie>
      <ClippedCurve points={chemin} domain={DOM} color={couleur} width={montre.has('courbe') ? 2.6 : 1.4} dash="5 4" />
      <Dot x={fin[0]} y={fin[1]} r={4} color={couleur} />
      {net(montre, 'signe') && montre.size > 0 && (
        <g>
          <Segment a={c} b={[c[0] + 0.8 * F(c)[0], c[1] + 0.8 * F(c)[1]]} color={AIDE} width={2.6} arrow />
          <Segment a={c} b={[c[0] - 0.8 * F(c)[0], c[1] - 0.8 * F(c)[1]]} color={FAUX} width={2.2} arrow />
        </g>
      )}
      <Label x={3.1} y={0.08} text="q" size={16} halo color={REPERE} />
      <Label x={0.08} y={2.15} text="p" size={16} halo color={REPERE} />
      <DraggablePoint x={c[0]} y={c[1]} onChange={(q, p) => change({ ...etat, c: [q, p] })} bounds={[-2.4, 2.4, -1.6, 1.6]} name="Centre du disque" />
    </Plot>
  );
}

const FREINE = 'avec un freinage, le champ n’est plus celui de $H$';
const ham = (e: Etat) => e.mode !== 'freine';
const l = (montre: string, voir?: string) => ({ montre, voir, constat: (e: Etat) => si(ham(e), undefined, FREINE) });

export default definir<Etat>({
  titre: 'l’espace des phases du pendule',
  portee: 'La figure montre un seul degré de liberté, où $\\omega=dq\\wedge dp$ mesure des aires. Les trajectoires sont calculées numériquement.',
  situations: [
    { id: 'exact', nom: 'Flot de $X_H$', etat: { mode: 'exact', t: 3, c: [1.1, 0.9] }, voir: 'Le disque se déforme, s’étire, mais garde exactement son aire. Son centre reste sur une courbe de niveau de $H$.' },
    { id: 'freine', nom: 'Avec un freinage', etat: { mode: 'freine', t: 3, c: [1.1, 0.9] }, voir: 'Le champ n’est plus défini par $\\iota_{X}\\omega=dH$ : les trajectoires descendent vers le repos et le disque rétrécit.' },
    { id: 'euler', nom: 'Schéma d’Euler', etat: { mode: 'euler', t: 3, c: [1.1, 0.9] }, voir: 'On remplace le flot par des pas droits de durée $0{,}2$. À chaque pas, l’aire est multipliée par un nombre qui n’est pas $1$.' },
  ],
  lectures: {
    'demonstration:flot-hamiltonien': {
      'h-conv': { montre: 'champ niveaux', constat: (e) => si(ham(e), undefined, FREINE) },
      'h-H': { montre: 'niveaux', constat: () => vrai('$H=\\frac{p^2}2+1-\\cos q$') },
      calc: { montre: 'champ', constat: () => vrai() },
      ham: l('champ courbe', 'Chaque flèche est tangente aux courbes de niveau de $H$ : c’est le gradient tourné d’un quart de tour.'),
      pb: l('courbe'),
      conserv: { montre: 'courbe niveaux', constat: (e) => { if (e.mode === 'euler') return null; const m = mesures(e); return si(Math.abs(m.h1 - m.h0) < 1e-4, `$H=${nb(m.h0)}$ au départ et à l’arrivée`, `$H$ passe de $${nb(m.h0)}$ à $${nb(m.h1)}$`); }, voir: 'Le centre du disque suit une courbe bleue.' },
      dw: { montre: 'disque', constat: () => vrai('en dimension $2$, $\\omega$ est une forme de degré maximal') },
      cartan: { montre: 'disque', constat: (e) => { if (e.mode === 'euler') return null; const r = mesures(e).rapport; return si(Math.abs(r - 1) < 2e-3, `aire à l’arrivée divisée par l’aire au départ : $${nb(r)}$`, `l’aire est multipliée par $${nb(r)}$`); }, voir: 'Déplace le disque ou avance le temps : sa forme change, pas son aire.' },
      fin: l('disque courbe'),
      'x-signe': { montre: 'signe', constat: () => faux('les flèches rouges parcourent les mêmes courbes à l’envers'), voir: 'En haut ($p>0$), $q$ doit augmenter.' },
      'x-euler': { montre: 'disque', constat: (e) => (e.mode === 'euler' ? faux(`aire multipliée par $${nb(mesures(e).rapport)}$`) : vrai('ce n’est pas le schéma d’Euler : ouvre la troisième situation')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: 2 + 3 * r(), c: [1.4 * (2 * r() - 1), (r() < 0.5 ? -1 : 1) * (0.6 + 0.6 * r())] }),
  Reglages: ({ etat, change }) => <Regle label="Temps $t$" value={etat.t} min={0} max={8} step={0.2} onChange={(t) => change({ ...etat, t })} />,
});
