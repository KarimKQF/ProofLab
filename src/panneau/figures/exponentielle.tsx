/**
 * L'exponentielle de matrices agit sur le plan : trajectoire t ↦ e^{tA}v, carré unité transporté,
 * sommes partielles de la série. Quatre matrices types.
 */
import { ClippedCurve, Dot, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, vrai } from '../types';
import { add, dist, nb, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type M2 = [number, number, number, number];
type Genre = 'rotation' | 'selle' | 'cisaillement' | 'spirale';
interface Etat {
  genre: Genre;
  t: number;
  s: number;
  /** Nombre de termes gardés dans la série. */
  n: number;
}
const MATRICES: Record<Genre, { A: M2; tex: string }> = {
  rotation: { A: [0, -1, 1, 0], tex: '\\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}' },
  selle: { A: [0.7, 0, 0, -0.7], tex: '\\begin{pmatrix}0{,}7&0\\\\0&-0{,}7\\end{pmatrix}' },
  cisaillement: { A: [0, 1, 0, 0], tex: '\\begin{pmatrix}0&1\\\\0&0\\end{pmatrix}' },
  spirale: { A: [-0.3, -1.2, 1.2, -0.3], tex: '\\begin{pmatrix}-0{,}3&-1{,}2\\\\1{,}2&-0{,}3\\end{pmatrix}' },
};
/** Deuxième matrice, qui ne commute avec aucune des quatre. */
const B: M2 = [0, 0, 0.8, 0.25];
const mul = (a: M2, b: M2): M2 => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
const comb = (a: M2, b: M2, k = 1): M2 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2], a[3] + k * b[3]];
const ech = (a: M2, k: number): M2 => [k * a[0], k * a[1], k * a[2], k * a[3]];
const app = (a: M2, v: P2): P2 => [a[0] * v[0] + a[1] * v[1], a[2] * v[0] + a[3] * v[1]];
const det = (a: M2) => a[0] * a[3] - a[1] * a[2];
const tr = (a: M2) => a[0] + a[3];
const ecart = (a: M2, b: M2) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]);
const serie = (a: M2, n: number): M2 => {
  let terme: M2 = [1, 0, 0, 1];
  let somme: M2 = terme;
  for (let k = 1; k < n; k++) {
    terme = ech(mul(terme, a), 1 / k);
    somme = comb(somme, terme);
  }
  return somme;
};
/** e^A : dix divisions par deux, douze termes, dix carrés. */
const expm = (a: M2): M2 => {
  let r = serie(ech(a, 1 / 1024), 12);
  for (let i = 0; i < 10; i++) r = mul(r, r);
  return r;
};
const lire = (e: Etat) => {
  const { A } = MATRICES[e.genre];
  return { A, E: expm(ech(A, e.t)), Es: expm(ech(A, e.s)), Est: expm(ech(A, e.s + e.t)), S: serie(ech(A, e.t), e.n) };
};
const V: P2 = [1.15, 0.45];
const CARRE: P2[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
const DOM: [number, number, number, number] = [-2.6, 2.9, -1.9, 2.1];

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { A, E, Es, Est, S } = lire(etat);
  const orbite = Array.from({ length: 161 }, (_, k) => app(expm(ech(A, -3 + (6 * k) / 160)), V));
  const p = app(E, V);
  const tangente = app(A, p);
  const T = E;
  return (
    <Plot xDomain={[DOM[0], DOM[1]]} yDomain={[DOM[2], DOM[3]]} width={540} height={392} padding={6} ariaLabel={`Image du carré unité et trajectoire d'un vecteur pour t = ${etat.t.toFixed(2)}.`}>
      <Partie montre={montre} cles="aire">
        <Poly points={CARRE} fill={OBJET} stroke={OBJET} opacity={0.14} dash="4 4" />
        <Poly points={CARRE.map((c) => app(T, c))} fill={RESULTAT} stroke={RESULTAT} opacity={0.24} width={1.8} />
      </Partie>
      <Partie montre={montre} cles="orbite serie groupe tangente">
        <ClippedCurve points={orbite} domain={DOM} color={AIDE} width={1.8} />
        <Dot x={V[0]} y={V[1]} r={5} color={OBJET} />
        <Label x={V[0]} y={V[1]} text="v" color={OBJET} dx={8} dy={-6} size={16} halo />
        <Dot x={p[0]} y={p[1]} r={6} color={RESULTAT} />
      </Partie>
      {net(montre, 'tangente') && montre.size > 0 && <Segment a={p} b={add(p, tangente, 0.6)} color={REPERE} width={2.4} arrow />}
      {montre.has('serie') && (
        <g>
          {Array.from({ length: etat.n }, (_, k) => app(serie(ech(A, etat.t), k + 1), V)).map((q, k, l) => (
            <g key={k}>
              {k > 0 && <Segment a={l[k - 1]!} b={q} color="#8d99ab" width={1.2} />}
              <Dot x={q[0]} y={q[1]} r={3.4} color={k === etat.n - 1 ? FAUX : '#8d99ab'} />
            </g>
          ))}
        </g>
      )}
      {montre.has('groupe') && (
        <g>
          {[[Es, 'e^{sA}v'], [Est, 'e^{(s+t)A}v']].map(([M], i) => {
            const q = app(M as M2, V);
            return <Dot key={i} x={q[0]} y={q[1]} r={6} color={i ? FAUX : REPERE} />;
          })}
        </g>
      )}
      {montre.has('somme') && (
        <g>
          <Poly points={CARRE.map((c) => app(expm(comb(A, B)), c))} stroke={REPERE} fill={REPERE} opacity={0.2} width={2} />
          <Poly points={CARRE.map((c) => app(mul(expm(A), expm(B)), c))} stroke={FAUX} fill={FAUX} opacity={0.16} width={2} />
        </g>
      )}
      {montre.has('serie') && dist(app(S, V), p) > 0.02 && <Segment a={app(S, V)} b={p} color={FAUX} width={1.4} dash="4 4" />}
    </Plot>
  );
}

const plus = () => vrai();

export default definir<Etat>({
  titre: 'le plan entraîné par $e^{tA}$',
  portee: 'La figure montre quatre matrices $2\\times2$. En dimension plus grande, les mêmes formules valent.',
  situations: [
    { id: 'spirale', nom: 'Spirale', etat: { genre: 'spirale', t: 0.9, s: 1.1, n: 4 }, voir: 'La trace est négative : les aires diminuent.' },
    { id: 'rotation', nom: 'Rotation', etat: { genre: 'rotation', t: 0.9, s: 1.1, n: 4 }, voir: 'La trace est nulle : le carré tourne sans changer d’aire.' },
    { id: 'selle', nom: 'Selle', etat: { genre: 'selle', t: 0.9, s: -0.5, n: 4 }, voir: 'Une direction s’allonge, l’autre raccourcit, et l’aire est conservée.' },
    { id: 'cisaillement', nom: 'Cisaillement', etat: { genre: 'cisaillement', t: 0.9, s: 0.7, n: 2 }, voir: '$A^2=0$ : la série s’arrête au deuxième terme.' },
  ],
  lectures: {
    'demonstration:exponentielle': {
      'h-A': { montre: 'orbite', constat: (e) => vrai(`$A=${MATRICES[e.genre].tex}$`) },
      cv: { montre: 'serie', constat: (e) => vrai(`avec $${e.n}$ termes, l’écart à $e^{tA}$ est $${nb(ecart(lire(e).S, lire(e).E), 4)}$`), voir: 'Les points gris sont les sommes partielles appliquées à $v$. Ajoute des termes.' },
      edo: { montre: 'orbite tangente', constat: plus, voir: 'La flèche violette est la dérivée : elle suit la courbe.' },
      'sg-edo': { montre: 'orbite tangente', constat: plus },
      unique: { montre: 'orbite tangente', constat: plus, voir: 'Partir de $v$ et suivre toujours la même règle : il n’y a qu’une courbe possible.' },
      's-soit': { montre: 'groupe', constat: plus },
      's-deux': { montre: 'groupe orbite', constat: plus },
      groupe: { montre: 'groupe orbite', constat: (e) => { const l = lire(e); return ecart(l.Est, mul(l.Es, l.E)) < 1e-6 ? vrai('les deux produits coïncident') : faux(); }, voir: 'Avancer de $t$ puis de $s$ mène au même point qu’avancer de $s+t$ (point rouge).' },
      inverse: { montre: 'orbite', constat: (e) => { const l = lire(e); return ecart(mul(l.E, expm(ech(l.A, -e.t))), [1, 0, 0, 1]) < 1e-6 ? vrai('$e^{tA}e^{-tA}=I$') : faux(); }, voir: 'Reculer de $t$ ramène exactement au départ.' },
      'det-edo': { montre: 'aire', constat: plus },
      det: { montre: 'aire', constat: (e) => { const { A, E } = lire(e); return Math.abs(det(E) - Math.exp(e.t * tr(A))) < 1e-6 ? vrai(`aire orange $${nb(det(E))}=e^{t\\operatorname{tr}A}$`) : faux(); }, voir: 'L’aire du carré transporté est le déterminant.' },
      fin: { montre: 'orbite aire', constat: plus },
      'x-somme': { montre: 'somme', constat: (e) => { const { A } = lire(e); return ecart(expm(comb(A, B)), mul(expm(A), expm(B))) < 1e-9 ? vrai() : faux(`avec $B=\\begin{pmatrix}0&0\\\\0{,}8&0{,}25\\end{pmatrix}$, l’écart vaut $${nb(ecart(expm(comb(A, B)), mul(expm(A), expm(B))))}$`); }, voir: 'En violet l’image du carré par $e^{A+B}$, en rouge par $e^Ae^B$.' },
      'x-surj': { montre: 'aire', constat: () => faux('un déterminant négatif est impossible, puisque $\\det e^A=e^{\\operatorname{tr}A}>0$') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: 0.3 + 1.6 * r(), s: 2 * r() - 1, n: 2 + Math.floor(5 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Temps $t$" value={etat.t} min={-2} max={2} step={0.05} onChange={(t) => change({ ...etat, t })} />
      <Regle label="Temps $s$" value={etat.s} min={-2} max={2} step={0.05} onChange={(s) => change({ ...etat, s })} />
      <Regle label="Termes de la série" value={etat.n} min={1} max={12} step={1} onChange={(n) => change({ ...etat, n })} format={(v) => String(v)} />
    </>
  ),
});
