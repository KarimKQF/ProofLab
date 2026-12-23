/**
 * Régularité hölderienne : le graphe de v tient dans un entonnoir |v(x) − v(y)| ≤ K|x − y|^α. En
 * zoomant, l'entonnoir garde la même forme ; si s est trop petit pour α, la courbe finit par en sortir.
 */
import { ClippedCurve, Curve, Dot, f2, Poly, type P2 } from '@/atlas-interactif/kit2d';
import { memo } from '../alea';
import { courbe, Nom, Pile } from '../communs';
import { gamma } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { definir, faux, si, vrai } from '../types';

interface Etat { alpha: number; s: number; a: number; y: number; z: number; t: number }
const bon = (e: Etat) => e.s > 0.5 + e.alpha;
const K1 = 1 / Math.sqrt(2 * Math.PI);
/** v(x) − v(y) pour û = (1+ξ²)^{−a/2}, sans soustraire deux nombres voisins. */
const ecart = memo((a: number, x: number, y: number): number => {
  let s = 0;
  const h = 0.1;
  for (let i = 0; i < 660; i++) {
    const r = -62 + i * h;
    const t = Math.exp(r);
    const [p, q] = [(x * x) / (4 * t), (y * y) / (4 * t)];
    s += Math.exp((r * (a - 1)) / 2 - t - q) * Math.expm1(q - p);
  }
  return (s * h) / (Math.SQRT2 * gamma(a / 2));
});
const J = (e: Etat) => (bon(e) ? (gamma(e.alpha + 0.5) * gamma(e.s - e.alpha - 0.5)) / gamma(e.s) : Infinity);
const norme = (e: Etat) => Math.sqrt((Math.sqrt(Math.PI) * gamma(e.a - e.s - 0.5)) / gamma(e.a - e.s));
/** ∫|ξ|^α|û|, fini quand a > 1 + α. */
const moment = (e: Etat) => (e.a > 1 + e.alpha ? (gamma((e.alpha + 1) / 2) * gamma((e.a - e.alpha - 1) / 2)) / gamma(e.a / 2) : Infinity);
const constante = (e: Etat) => K1 * 2 ** (1 - e.alpha) * Math.sqrt(J(e)) * norme(e);
const facteur = (e: Etat) => 2 ** (1 - e.alpha);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { alpha, a, y, z, t } = etat;
  const ok = bon(etat);
  const w = 3 * 10 ** -z;
  const k = ok ? constante(etat) : 3;
  const cote = (g: 1 | -1): P2[] => Array.from({ length: 61 }, (_, i): P2 => { const x = (g * (i / 60) ** 2); return [x, k * Math.abs(x) ** alpha]; });
  const [d, g] = [cote(1), cote(-1)];
  const moins = (p: P2[]) => p.map(([x, v]): P2 => [x, -v]);
  const graphe = Array.from({ length: 161 }, (_, i): P2 => { const q = (i - 80) / 80; const x = Math.sign(q) * q * q; return [x, ecart(a, y + w * x, y) / w ** alpha]; });
  const h = 1.28 * k;
  return (
    <Pile>
      <Graphe x={[0, 6.6]} y={[-0.42, 3.9]} hauteur={190} titre="longueur d’une corde du cercle, selon l’angle |a − b|" gradue={[[0, '0'], [2, '2'], [Math.PI, 'π'], [2 * Math.PI, '2π']]} label="Corde du cercle et ses majorations.">
        <Partie montre={montre} cles="puissance"><ClippedCurve points={courbe((x) => facteur(etat) * x ** alpha, 0, 6.6, 200)} domain={[0, 6.6, 0, 3.9]} color={AIDE} width={2.4} /></Partie>
        <Partie montre={montre} cles="corde"><Curve points={[[0, 0], [2, 2], [6.6, 2]]} color={RESULTAT} width={2} dash="6 4" /><Curve points={courbe((x) => 2 * Math.abs(Math.sin(x / 2)), 0, 6.6, 200)} color={OBJET} width={2.6} /></Partie>
        {montre.has('sans') && <Curve points={courbe((x) => Math.sqrt(x), 0, 6.6, 200)} color={FAUX} width={2.4} />}
        <Partie montre={montre} cles="corde puissance"><Dot x={t} y={2 * Math.abs(Math.sin(t / 2))} r={5.5} color={OBJET} /><Dot x={t} y={facteur(etat) * t ** alpha} r={5.5} color={AIDE} /></Partie>
      </Graphe>
      <Graphe x={[-1, 1]} y={[-h, h]} hauteur={290} titre={`v autour de y = ${f2(y)}, sur une largeur de ${w < 0.01 ? w.toExponential(0).replace('e-', '·10⁻').replace(/⁻(\d)/, (_, n: string) => `⁻${'⁰¹²³⁴⁵⁶⁷⁸⁹'[+n]}`) : f2(w)}`} label={`Graphe de v dans son entonnoir, à l'échelle ${w}.`}>
        <Partie montre={montre} cles="entonnoir">{[[...d, ...moins(d).reverse()], [...g, ...moins(g).reverse()]].map((p, i) => <Poly key={i} points={p} fill={AIDE} opacity={0.2} />)}{[d, g, moins(d), moins(g)].map((p, i) => <Curve key={i} points={p} color={AIDE} width={1.8} />)}</Partie>
        <Partie montre={montre} cles="graphe"><ClippedCurve points={graphe} domain={[-1, 1, -h, h]} color={ok ? OBJET : FAUX} width={2.8} /></Partie>
        <Dot x={0} y={0} r={6} color={REPERE} />
        <Nom montre={montre} cle="entonnoir" x={1} y={k} dx={-8} dy={-7} anchor="end" text={`K = ${f2(k)}`} color={AIDE} size={15.5} />
      </Graphe>
    </Pile>
  );
}

const SORT = (e: Etat) => { const x = 1e-6; return `$\\frac{|v(x)-v(0)|}{|x|^\\alpha}$ vaut $${nb(Math.abs(ecart(e.a, 0.01, 0)) / 0.01 ** e.alpha, 1)}$ pour $x=0{,}01$ et $${nb(Math.abs(ecart(e.a, x, 0)) / x ** e.alpha, 1)}$ pour $x=10^{-6}$`; };
export default definir<Etat>({
  titre: 'un graphe pris dans un entonnoir',
  portee: 'Dimension $1$, avec $\\hat u(\\xi)=(1+\\xi^2)^{-a/2}$. L’entonnoir est dessiné autour d’un seul point $y$ ; l’énoncé le demande autour de tous, avec la même constante.',
  situations: [
    { id: 'assez', nom: '$s>\\frac d2+\\alpha$', etat: { alpha: 0.5, s: 1.3, a: 2, y: 0, z: 0, t: 2.4 }, voir: 'Zoome : l’entonnoir garde toujours la même forme, et la courbe s’aplatit à l’intérieur. Une seule constante convient à toutes les échelles.' },
    { id: 'peu', nom: '$s$ trop petit', etat: { alpha: 0.7, s: 0.9, a: 1.45, y: 0, z: 1.6, t: 2.4 }, voir: 'Zoome en $0$ : la pointe de la courbe est plus raide que l’entonnoir, et finit par le percer. Une constante plus grande ne ferait que retarder la sortie.' },
  ],
  lectures: {
    'injections-fractionnaires.intermediaire:variante': {
      'h-s': { montre: 'graphe', constat: (e) => si(bon(e), `$s=${nb(e.s)}$ et $\\frac d2+\\alpha=${nb(0.5 + e.alpha)}$`, `$s=${nb(e.s)}$, alors que $\\frac d2+\\alpha=${nb(0.5 + e.alpha)}$`) },
      'c-phase': { montre: 'corde puissance', constat: (e) => vrai(`pour $|a-b|=${nb(e.t)}$ : $${nb(2 * Math.abs(Math.sin(e.t / 2)))}\\le${nb(Math.min(2, e.t))}\\le${nb(facteur(e) * e.t ** e.alpha)}$`), voir: 'La corde est plus courte que l’arc, et ne dépasse jamais le diamètre.' },
      'c-diff': { montre: 'graphe', constat: (e) => vrai(moment(e) < Infinity ? `$\\int|\\xi|^\\alpha|\\hat u|=${nb(moment(e))}$` : 'le membre de droite est infini : la majoration ne dit rien') },
      'c-J': { montre: 'entonnoir', constat: (e) => si(bon(e), `$J=${nb(J(e))}$`, '$J=+\\infty$') },
      'c-cs': { constat: (e) => (bon(e) ? vrai(`$${nb(moment(e))}\\le${nb(Math.sqrt(J(e)) * norme(e))}$`) : null) },
      fin: { montre: 'graphe entonnoir', constat: (e) => si(bon(e), `constante de la preuve : $${nb(constante(e))}$`, SORT(e)), voir: 'Zoome avec la glissière : la courbe reste-t-elle dans l’entonnoir ?' },
      'x-phase': { montre: 'sans corde', constat: () => faux('pour $\\alpha=\\frac12$ et $|a-b|=\\pi$ : la corde vaut $2$, et $\\sqrt\\pi\\approx1{,}77$') },
      'x-limite': { constat: () => faux('en dimension $1$, avec $\\alpha=\\frac12$ et $s=1$ : $\\int_{-N}^{N}\\frac{|\\xi|}{1+\\xi^2}\\,d\\xi=\\ln(1+N^2)$ grandit sans limite') },
    },
  },
  Figure,
  hasard: (r, e) => { const alpha = bon(e) ? 0.2 + 0.5 * r() : 0.6 + 0.2 * r(); const s = bon(e) ? 0.5 + alpha + 0.15 + 0.3 * r() : 0.85 + 0.1 * r(); return { alpha, s, a: bon(e) ? s + 0.7 : s + 0.53, y: bon(e) ? -1 + 2 * r() : 0, z: r(), t: 0.5 + 5 * r() }; },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Zoom sur $v$" value={etat.z} min={0} max={5} step={0.1} format={(z) => `× ${10 ** z < 100 ? (10 ** z).toFixed(1).replace('.', ',') : Math.round(10 ** z).toLocaleString('fr-FR')}`} onChange={(z) => change({ ...etat, z })} />
      <Regle label="Angle $|a-b|$" value={etat.t} min={0} max={6.28} step={0.05} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
