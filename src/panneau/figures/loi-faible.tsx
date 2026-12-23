/**
 * La loi faible des grands nombres : douze trajectoires de la moyenne, et la loi exacte de la
 * moyenne au rang n (binomiale), comparée à la borne de Tchebychev. Quand les tirages partagent un
 * signe caché, les covariances empêchent la moyenne de se concentrer.
 */
import { Curve, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { alea, memo } from '../alea';
import { Barres, courbe, Nom, Pile } from '../communs';
import { nb } from '../geometrie';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE } from '../outils';
import { definir, faux, si, vrai } from '../types';

/** Chaque X_i vaut ±1 ; avec probabilité `lien`, il recopie un même signe caché. */
interface Etat { lien: number; n: number; eps: number; graine: number }
const N = 1000;
const LN = Array.from({ length: N + 2 }, () => 0);
for (let i = 2; i <= N + 1; i++) LN[i] = LN[i - 1]! + Math.log(i);
/** Loi exacte du nombre de +1 parmi n tirages. */
const loi = memo((lien: number, n: number): number[] => {
  const bin = (p: number) => (k: number) => (p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(LN[n]! - LN[k]! - LN[n - k]! + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  const [f, g] = [bin((1 + lien) / 2), bin((1 - lien) / 2)];
  return Array.from({ length: n + 1 }, (_, k) => (f(k) + g(k)) / 2);
});
/** P(|moyenne| ≥ ε), exacte. */
const queue = (lien: number, n: number, eps: number) => loi(lien, n).reduce((s, p, k) => s + (Math.abs((2 * k) / n - 1) >= eps - 1e-9 ? p : 0), 0);
const variance = (lien: number, n: number) => 1 / n + (1 - 1 / n) * lien * lien;
const RANGS = Array.from({ length: 170 }, (_, i) => Math.round(N ** (i / 169))).filter((k, i, a) => i === 0 || k !== a[i - 1]);
const chemins = memo((lien: number, graine: number): P2[][] =>
  Array.from({ length: 12 }, (_, j) => {
    const r = alea(1000 * graine + 37 * j + 5);
    const cache = r() < 0.5 ? -1 : 1;
    let s = 0;
    const out: P2[] = [];
    let q = 0;
    for (let k = 1; k <= N; k++) { s += r() < lien ? cache : r() < 0.5 ? -1 : 1; if (RANGS[q] === k) { out.push([Math.log(k), s / k]); q++; } }
    return out;
  }));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { lien, n, eps, graine } = etat;
  const libre = lien === 0;
  const p = loi(lien, n);
  const max = Math.max(...p);
  const X1 = Math.log(N);
  const K = (v: number) => (n * (1 + v)) / 2;
  const marge = 0.06 * n + 0.6;
  return (
    <Pile>
      <Graphe x={[0, X1]} y={[-1.3, 1.85]} hauteur={246} titre="douze trajectoires de la moyenne (rang en échelle logarithmique)" gradue={[[0, 'n = 1'], [Math.log(10), '10'], [Math.log(100), '100'], [X1, '1000']]} base={-1.12} label={`Moyennes de douze suites de tirages, coupées au rang ${n}.`}>
        <Segment a={[0, 0]} b={[X1, 0]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="ecart">{[1, -1].map((g) => <Curve key={g} points={courbe((x) => g * Math.exp(-x / 2), 0, X1, 80)} color={REPERE} width={2} dash="6 4" />)}</Partie>
        <Partie montre={montre} cles="trajectoires">{chemins(lien, graine).map((c, i) => <Curve key={i} points={c} color={libre ? OBJET : FAUX} width={1.3} />)}</Partie>
        <Partie montre={montre} cles="seuil">{[eps, -eps].map((y) => <Segment key={y} a={[0, y]} b={[X1, y]} color={AIDE} width={1.8} />)}<Nom montre={montre} cle="seuil" x={X1} y={eps} dx={-5} dy={-7} anchor="end" text="ε" color={AIDE} size={17} /></Partie>
        <Segment a={[Math.log(n), -1.1]} b={[Math.log(n), 1.25]} color="var(--text-2)" width={1.4} dash="3 4" />
      </Graphe>
      <Graphe x={[-marge, n + marge]} y={[-0.24 * max, 1.6 * max]} hauteur={176} titre={`loi exacte de la moyenne au rang n = ${n}`} gradue={[[K(-1), '−1'], [K(-eps), '−ε'], [K(0), '0'], [K(eps), 'ε'], [K(1), '1']]} label={`Loi de la moyenne de ${n} tirages.`}>
        <Partie montre={montre} cles="loi seuil"><Barres v={p} k0={0} largeur={0.86} color={(k) => (Math.abs((2 * k) / n - 1) >= eps - 1e-9 ? FAUX : OBJET)} opacity={0.9} /></Partie>
      </Graphe>
      <Constat>{`Sortir de la bande : probabilité ${f2(queue(lien, n, eps), 3)}. Borne du cas indépendant : ${f2(1 / (n * eps * eps), 3)}.`}</Constat>
    </Pile>
  );
}

const ind = (e: Etat) => e.lien === 0;
export default definir<Etat>({
  titre: 'la moyenne se concentre, ou pas',
  portee: 'Des tirages à pile ou face, $X_i=\\pm1$ : $\\mu=0$ et $\\sigma^2=1$. Les probabilités sont exactes ; les trajectoires ne servent qu’à voir.',
  situations: [
    { id: 'independants', nom: 'Tirages indépendants', etat: { lien: 0, n: 40, eps: 0.3, graine: 1 }, voir: 'Augmente $n$ : la loi se resserre autour de $0$, et la part rouge disparaît. La borne de Tchebychev est grossière, mais elle tend vers $0$.' },
    { id: 'copies', nom: '$X_i=X_1$', etat: { lien: 1, n: 40, eps: 0.3, graine: 1 }, voir: 'Chaque tirage recopie le premier : même loi, même variance, et pourtant la moyenne vaut toujours $1$ ou $-1$.' },
    { id: 'liens', nom: 'Un signe caché', etat: { lien: 0.6, n: 40, eps: 0.3, graine: 1 }, voir: 'Six fois sur dix, un tirage recopie un même signe caché. La moyenne se concentre, mais autour de $\\pm0{,}6$ : pas autour de $\\mu$.' },
  ],
  lectures: {
    'grands-nombres.intermediaire': {
      'h-loi': { montre: 'loi', constat: () => vrai('ici $\\mu=0$ et $\\sigma^2=1$, dans les trois situations') },
      'h-ind': { montre: 'trajectoires', constat: (e) => si(ind(e), undefined, 'les tirages partagent un même signe') },
      esp: { montre: 'loi', constat: () => vrai('la loi est symétrique autour de $0$') },
      cov: { constat: (e) => si(ind(e), undefined, `$\\operatorname{Cov}(X_i,X_j)=${nb(e.lien ** 2)}$`) },
      var: { montre: 'ecart loi', constat: (e) => { const n = Math.max(2, e.n); return si(ind(e), `$\\operatorname{Var}(\\bar X_{${e.n}})=${nb(variance(0, e.n), 4)}$`, `$\\operatorname{Var}(\\bar X_{${n}})=${nb(variance(e.lien, n))}$, et $\\frac{\\sigma^2}{${n}}=${nb(1 / n, 3)}$`); }, voir: 'Les courbes violettes sont $\\pm\\frac{\\sigma}{\\sqrt n}$, l’écart type de la moyenne pour des tirages indépendants.' },
      tcheb: { montre: 'seuil loi', constat: (e) => (ind(e) ? vrai(`$${nb(queue(0, e.n, e.eps), 3)}\\le${nb(1 / (e.n * e.eps ** 2), 3)}$`) : faux(`pour $n=400$ et $\\varepsilon=${nb(e.lien / 2)}$ : $${nb(queue(e.lien, 400, e.lien / 2), 3)}>${nb(1 / (100 * e.lien ** 2), 3)}$`)) },
      fin: { montre: 'trajectoires loi', constat: (e) => si(ind(e), `pour $\\varepsilon=${nb(e.eps)}$ : $${nb(queue(0, e.n, e.eps), 3)}$ au rang $${e.n}$, $${nb(queue(0, N, e.eps), 3)}$ au rang $1000$`, `la moyenne s’approche de $\\pm${nb(e.lien)}$, pas de $0$`), voir: 'Fais grandir $n$ : la part rouge disparaît-elle ?' },
      'x-toujours': { montre: 'ecart', constat: (e) => (ind(e) ? null : faux(`pour $n=10$ : $\\operatorname{Var}(X_1+\\dots+X_{10})=${nb(100 * variance(e.lien, 10))}$, et non $10$`)) },
      'x-ps': { montre: 'trajectoires', horsFigure: 'La figure s’arrête à $n=1000$ et ne montre que douze trajectoires : elle ne dit rien de « presque sûrement ». La borne $\\frac1n$ n’est pas sommable, et il faut un autre argument.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ lien: ind(e) ? 0 : e.lien === 1 ? 1 : 0.4 + 0.45 * r(), n: 5 + Math.floor(200 * r()), eps: 0.12 + 0.4 * r(), graine: 1 + Math.floor(900 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={1} max={400} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="Écart toléré $\varepsilon$" value={etat.eps} min={0.05} max={0.9} step={0.05} onChange={(eps) => change({ ...etat, eps })} />
    </>
  ),
});
