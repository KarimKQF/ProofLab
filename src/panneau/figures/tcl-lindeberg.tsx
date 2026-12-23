/**
 * Lindeberg : on remplace les variables une par une. f(x) = cos(ax − π/4), donc E f(S_k) est
 * exact : partie réelle de e^{−iπ/4} φ_Y(a/√n)^k e^{−a²(n−k)/(2n)}. Le cône gris est la borne de
 * la preuve, cumulée.
 */
import { Curve, Dot, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb } from '../geometrie';
import { FAUX, Graphe, GRIS, OBJET, Partie, Regle, RESULTAT } from '../outils';

interface Etat { bon: boolean; n: number; k: number; a: number }
const C3 = 2 * Math.sqrt(2 / Math.PI);
/** Y : −1/2 (4 fois sur 5) ou 2, réduite ; ou ±2, de variance 4. */
const loi = (bon: boolean): P2[] => (bon ? [[-0.5, 0.8], [2, 0.2]] : [[-2, 0.5], [2, 0.5]]);
const moment = (bon: boolean, p: number) => loi(bon).reduce((s, [y, q]) => s + q * Math.abs(y) ** p, 0);
const Ef = ({ bon, n, a }: Etat, k: number): number => {
  const s = a / Math.sqrt(n);
  const [x, y] = loi(bon).reduce(([u, v], [z, q]) => [u + q * Math.cos(s * z), v + q * Math.sin(s * z)], [0, 0]);
  const r = Math.hypot(x!, y!) ** k * Math.exp((-a * a * (n - k)) / (2 * n));
  return r * Math.cos(k * Math.atan2(y!, x!) - Math.PI / 4);
};
const pas = (e: Etat) => Math.max(...Array.from({ length: e.n }, (_, k) => Math.abs(Ef(e, k + 1) - Ef(e, k))));
const borne = (e: Etat) => (e.a ** 3 * (moment(e.bon, 3) + C3)) / (6 * e.n ** 1.5);
const total = (e: Etat) => Math.abs(Ef(e, e.n) - Ef(e, 0));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { n, k, bon } = etat;
  const v = Array.from({ length: n + 1 }, (_, i): P2 => [i, Ef(etat, i)]);
  const f0 = v[0]![1];
  const b = borne(etat);
  const demi = Math.max(1.15 * n * b, 1.15 * Math.max(...v.map(([, y]) => Math.abs(y - f0))));
  const cote = Math.min(1, 26 / n);
  const couleur = bon ? OBJET : FAUX;
  return (
    <div className="space-y-1">
      <Plot xDomain={[0, 26]} yDomain={[-1.1, 2.3]} width={620} height={84} padding={4} grid={false} ariaLabel={`Les ${k} premières places portent des Y, les autres des gaussiennes.`}>
        <Partie montre={montre} cles="places">
          {Array.from({ length: n }, (_, i) => {
            const x = 0.1 + i * cote;
            return <Poly key={i} points={[[x, 0], [x + 0.86 * cote, 0], [x + 0.86 * cote, 1], [x, 1]]} fill={i < k ? couleur : GRIS} stroke={i === k - 1 ? RESULTAT : undefined} width={2.4} opacity={i < k ? 0.75 : 0.32} />;
          })}
          <Label x={0.1} y={1.45} text={`${k} variable${k > 1 ? 's' : ''} Y`} color={couleur} size={15} />
          <Label x={25.9} y={1.45} text={`${n - k} gaussienne${n - k > 1 ? 's' : ''}`} color="var(--text-2)" size={15} anchor="end" />
        </Partie>
      </Plot>
      <Graphe x={[-0.03 * n, 1.03 * n]} y={[f0 - 1.25 * demi, f0 + demi]} base={f0 - demi} hauteur={236} gradue={[[0, 'k = 0'], [n, `k = ${n}`]]} label={`E f(S_k) passe de ${f0.toFixed(3)} à ${v[n]![1].toFixed(3)}.`}>
        <Partie montre={montre} cles="borne">
          <Poly points={[[0, f0], [n, f0 + n * b], [n, f0 - n * b]]} fill={GRIS} opacity={0.2} />
          <Segment a={[0, f0]} b={[n, f0 + n * b]} color={GRIS} width={1.2} />
          <Segment a={[0, f0]} b={[n, f0 - n * b]} color={GRIS} width={1.2} />
        </Partie>
        <Segment a={[0, f0]} b={[n, f0]} color={RESULTAT} width={1.6} dash="4 4" />
        <Partie montre={montre} cles="marches">
          <Curve points={v} color={couleur} width={1.6} />
          {v.map(([i, y]) => <Dot key={i} x={i} y={y} r={i === k ? 7 : 3.4} color={i === k ? RESULTAT : couleur} />)}
        </Partie>
        <Segment a={[n, f0]} b={[n, v[n]![1]]} color={total(etat) <= n * b ? RESULTAT : FAUX} width={3} />
        <Label x={0} y={f0 + demi} dx={6} dy={18} text="E f(Sₖ), et le cône de la borne" size={15} color="var(--text-2)" />
      </Graphe>
    </div>
  );
}

const VAR = '$\\mathbb E[Y_k^2]=4$, alors que $\\mathbb E[G_k^2]=1$';
export default definir<Etat>({
  titre: 'un remplacement à la fois',
  portee: 'La fonction test est $f(x)=\\cos(ax-\\frac\\pi4)$ : les espérances sont exactes, et $K=a^3$. Une seule fonction test ne suffit pas à prouver la convergence en loi.',
  situations: [
    { id: 'reduite', nom: 'Même espérance, même variance', etat: { bon: true, n: 16, k: 6, a: 1 }, voir: 'Chaque remplacement ne change presque rien, et le chemin reste loin du bord du cône.' },
    { id: 'variance', nom: 'Variance différente', etat: { bon: false, n: 16, k: 6, a: 1 }, voir: '$Y=\\pm2$ : même espérance que $G$, mais variance $4$. Chaque pas change $\\mathbb Ef$ d’un ordre $\\frac1n$ : le chemin sort du cône.' },
  ],
  lectures: {
    'theoreme-central-limite.difficile': {
      'h-Y': { montre: 'places', constat: (e) => si(e.bon, `$\\mathbb E[Y_1]=0$, $\\mathbb E[Y_1^2]=1$, $M=${nb(moment(true, 3))}$`, '$\\mathbb E[Y_1^2]=4$ : la variable n’est pas réduite') },
      'h-G': { montre: 'places', constat: () => vrai(`$c=${nb(C3)}$`) },
      'h-f': { montre: 'marches', constat: (e) => vrai(`$K=a^3=${nb(e.a ** 3)}$`) },
      def: { montre: 'places', constat: (e) => vrai(`$S_{${e.k}}$ : $${e.k}$ termes en $Y$, $${e.n - e.k}$ en $G$`) },
      bouts: { montre: 'marches', constat: (e) => vrai(`à gauche, $\\mathbb Ef(S_0)=${nb(Ef(e, 0), 3)}$ ; à droite, $\\mathbb Ef(S_n)=${nb(Ef(e, e.n), 3)}$`) },
      tele: { montre: 'marches', constat: (e) => vrai(`la somme des $${e.n}$ marches vaut $${nb(Ef(e, e.n) - Ef(e, 0), 3)}$`) },
      taylor: { montre: 'marches', constat: () => vrai() },
      ordres: { montre: 'places', constat: (e) => si(e.bon, 'mêmes espérances et mêmes variances', VAR) },
      borne: { montre: 'marches borne', constat: (e) => si(pas(e) <= borne(e) + 1e-12, `plus grande marche $${nb(pas(e), 4)}$, borne $${nb(borne(e), 4)}$`, `plus grande marche $${nb(pas(e), 4)}$, au-dessus de la borne $${nb(borne(e), 4)}$`) },
      fin: { montre: 'marches borne', constat: (e) => si(e.bon, `écart total $${nb(total(e), 4)}$, borne $${nb(e.n * borne(e), 3)}$`, `écart total $${nb(total(e), 3)}$ : $S_n$ se rapproche de $\\mathcal N(0,4)$, pas de $\\mathcal N(0,1)$`) },
      'x-moyenne': { montre: 'marches', constat: (e) => si(e.bon, 'ici oui, mais les variances sont égales aussi', `mêmes espérances, et pourtant l’écart total est $${nb(total(e), 3)}$`) },
      'x-petits': { montre: 'marches', constat: (e) => si(e.bon, 'ici oui, parce que chaque marche est d’ordre $n^{-3/2}$', `chaque marche est petite ($${nb(pas(e), 3)}$ au plus), mais il y en a $${e.n}$ : la somme vaut $${nb(total(e), 3)}$`) },
    },
  },
  Figure,
  hasard: (r, e) => {
    const n = 14 + Math.floor(r() * 24);
    return { ...e, n, k: Math.floor(r() * (n + 1)), a: 0.6 + 0.4 * r() };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Remplacements faits $k$" value={etat.k} min={0} max={etat.n} step={1} format={(v) => String(v)} onChange={(k) => change({ ...etat, k })} />
      <Regle label="Nombre de termes $n$" value={etat.n} min={12} max={40} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n, k: Math.min(etat.k, n) })} />
    </>
  ),
});
