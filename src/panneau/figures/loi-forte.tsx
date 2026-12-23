/**
 * La loi forte par une série : pour chaque trajectoire, on additionne (S_n/n)⁴. L'espérance de la
 * somme est finie, donc presque toutes les sommes le sont, et leurs termes tendent vers 0. Avec des
 * tirages tous recopiés, chaque terme vaut 1 et la somme explose.
 */
import { ClippedCurve, Curve, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { alea, memo } from '../alea';
import { Nom, Pile } from '../communs';
import { nb } from '../geometrie';
import { FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';
import { definir, faux, si, vrai } from '../types';

/** X vaut ±1 avec probabilité q, et 0 sinon : σ² = m₄ = q. */
interface Etat { copies: boolean; q: number; n: number; graine: number }
const N = 2000;
const RANGS = Array.from({ length: 190 }, (_, i) => Math.round(N ** (i / 189))).filter((k, i, a) => i === 0 || k !== a[i - 1]);
const tirages = memo((copies: boolean, q: number, graine: number) =>
  Array.from({ length: 9 }, (_, j) => {
    const r = alea(1000 * graine + 53 * j + 11);
    const tire = () => (r() < q ? (r() < 0.5 ? -1 : 1) : 0);
    let s = 0; let c = 0; let i = 0;
    const premier = copies ? (j % 2 ? 1 : -1) : 0;
    const moyennes: P2[] = []; const sommes: P2[] = [];
    for (let k = 1; k <= N; k++) { s += copies ? premier : tire(); c += (s / k) ** 4; if (RANGS[i] === k) { moyennes.push([Math.log(k), s / k]); sommes.push([Math.log(k), c]); i++; } }
    return { moyennes, sommes };
  }));
/** E[S_n⁴]. */
const quatre = (e: Etat, n: number) => (e.copies ? n ** 4 : n * e.q + 3 * n * (n - 1) * e.q ** 2);
const cumul = memo((copies: boolean, q: number, n: number): number => { let s = 0; for (let k = 1; k <= n; k++) s += quatre({ copies, q, n: 0, graine: 0 }, k) / k ** 4; return s; });
const ZETA2 = Math.PI ** 2 / 6;
const ZETA3 = 1.2020569031595942;
/** Somme de toute la série des espérances. */
const total = (e: Etat) => 3 * e.q ** 2 * ZETA2 + (e.q - 3 * e.q ** 2) * ZETA3;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { copies, q, n, graine } = etat;
  const t = tirages(copies, q, graine);
  const X1 = Math.log(N);
  const vif = copies ? FAUX : OBJET;
  const top = 7.4;
  const GN = [[0, 'n = 1'], [Math.log(10), '10'], [Math.log(100), '100'], [X1, '2000']] as const;
  return (
    <Pile>
      <Graphe x={[0, X1]} y={[-1.35, 1.95]} hauteur={210} base={-1.15} titre="S(n)/n pour neuf trajectoires (rang en échelle logarithmique)" gradue={GN} label="Neuf trajectoires de la moyenne.">
        <Segment a={[0, 0]} b={[X1, 0]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="trajectoires">{t.map((c, i) => <Curve key={i} points={c.moyennes} color={vif} width={1.4} />)}</Partie>
        <Segment a={[Math.log(n), -1.1]} b={[Math.log(n), 1.3]} color="var(--text-2)" width={1.4} dash="3 4" />
      </Graphe>
      <Graphe x={[0, X1]} y={[-0.16 * top, 1.24 * top]} hauteur={236} titre="somme des (S(k)/k)⁴ pour k ≤ n, trajectoire par trajectoire" gradue={GN} label="Sommes partielles des puissances quatrièmes.">
        <Partie montre={montre} cles="sommes">{t.map((c, i) => <ClippedCurve key={i} points={c.sommes} domain={[0, X1, 0, top]} color={vif} width={1.4} />)}</Partie>
        <Partie montre={montre} cles="esperance"><ClippedCurve points={RANGS.map((k) => [Math.log(k), cumul(copies, q, k)])} domain={[0, X1, 0, top]} color={RESULTAT} width={3} />{!copies && <Nom montre={montre} cle="esperance" x={X1} y={total(etat)} dx={-6} dy={-9} anchor="end" text="leur moyenne" color={RESULTAT} size={15.5} />}</Partie>
        <Segment a={[Math.log(n), 0]} b={[Math.log(n), top]} color="var(--text-2)" width={1.4} dash="3 4" />
      </Graphe>
    </Pile>
  );
}

const ok = (e: Etat) => !e.copies;
export default definir<Etat>({
  titre: 'une somme finie oblige ses termes à s’éteindre',
  portee: 'Des tirages à trois valeurs, $-1$, $0$ et $1$. Les espérances sont exactes ; les trajectoires, coupées à $n=2000$, ne servent qu’à voir : « presque sûrement » ne se lit pas sur neuf d’entre elles.',
  situations: [
    { id: 'independants', nom: 'Tirages indépendants', etat: { copies: false, q: 1, n: 60, graine: 3 }, voir: 'En bas, chaque somme se stabilise : ses termes $(S_n/n)^4$ finissent donc par s’éteindre. En orange, la moyenne de toutes ces sommes.' },
    { id: 'copies', nom: '$X_i=X_1$', etat: { copies: true, q: 1, n: 60, graine: 3 }, voir: 'Chaque tirage recopie le premier. Les termes valent tous $1$ : la somme file à l’infini, et $\\frac{S_n}n$ reste en $\\pm1$.' },
  ],
  lectures: {
    'grands-nombres.difficile': {
      'h-X': { montre: 'trajectoires', constat: (e) => si(ok(e), `$\\sigma^2=${nb(e.q)}$`, 'les tirages ne sont pas indépendants : ils sont tous égaux') },
      'h-m4': { constat: (e) => vrai(`$m_4=${nb(e.q)}$`) },
      dev: { montre: 'esperance', constat: (e) => si(ok(e), `pour $n=3$ : $${nb(3 * e.q)}+18\\times${nb(e.q ** 2)}=${nb(quatre(e, 3))}$`, `pour $n=3$ : $\\mathbb E[S_3^4]=81$, et la formule donne $21$`) },
      cs: { constat: (e) => vrai(`$${nb(e.q ** 2)}\\le${nb(e.q)}$`) },
      borne: { montre: 'esperance', constat: (e) => si(ok(e), `au rang $${e.n}$ : $${nb(quatre(e, e.n) / e.n ** 4, 5)}\\le${nb((3 * e.q) / e.n ** 2, 5)}$`, `au rang $${e.n}$ : $1$ contre $${nb(3 / e.n ** 2, 5)}$`) },
      serie: { montre: 'esperance sommes', constat: (e) => si(ok(e), `la série des espérances vaut $${nb(total(e))}$`, 'chaque terme vaut $1$ : la série diverge') },
      finie: { montre: 'sommes', constat: (e) => si(ok(e), undefined, 'chaque trajectoire a une somme infinie'), voir: 'Une variable positive d’espérance finie est finie presque sûrement : aucune trajectoire bleue ne devrait filer vers le haut.' },
      fin: { montre: 'trajectoires', constat: (e) => si(ok(e), undefined, '$\\frac{S_n}n$ vaut toujours $1$ ou $-1$') },
      'x-prob': { horsFigure: 'Il faut une suite sans rapport avec des moyennes : des créneaux de plus en plus étroits qui balaient $[0,1]$ sans fin tendent vers $0$ en probabilité, mais en aucun point.' },
      'x-m4': { montre: 'esperance', constat: (e) => (ok(e) ? faux(`pour $n=2$ : $\\mathbb E[S_2^4]=${nb(quatre(e, 2))}$, et $2m_4=${nb(2 * e.q)}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, q: ok(e) ? 0.3 + 0.7 * r() : 1, n: 3 + Math.floor(600 * r()), graine: 1 + Math.floor(900 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={2} max={2000} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n })} />
      {!etat.copies && <Regle label="$\mathbb P(X\neq0)$" value={etat.q} min={0.1} max={1} step={0.05} onChange={(q) => change({ ...etat, q })} />}
    </>
  ),
});
