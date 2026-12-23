/**
 * Lax–Milgram dans l'espace des suites : (Bu)_k = u_k − c·u_{k−1}, qui n'est pas symétrique, est
 * coercif et se résout coordonnée par coordonnée. Deux façons de perdre la solution : une forme
 * qui s'écrase (coefficients 1/k), ou un espace à trous (suites nulles à partir d'un rang).
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

interface Etat { cas: 'bon' | 'ecrase' | 'trous'; c: number; n: number }
const N = 22;
const second = (e: Etat, N1 = N): number[] => Array.from({ length: N1 }, (_, i) => (e.cas === 'ecrase' ? 1 / (i + 1) : e.cas === 'trous' ? (i === 0 ? 1 : 0) : ([0.9, 0.25, -0.7, 0.5, 0.35][i] ?? 0)));
const inverse = (e: Etat, g: readonly number[]): number[] => { const u: number[] = []; g.forEach((x, i) => u.push(e.cas === 'ecrase' ? x * (i + 1) : x + e.c * (u[i - 1] ?? 0))); return u; };
const image = (e: Etat, u: readonly number[]): number[] => u.map((x, i) => (e.cas === 'ecrase' ? x / (i + 1) : x - e.c * (u[i - 1] ?? 0)));
const norme = (v: readonly number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
const tronquee = (e: Etat, n: number, N1 = N): number[] => inverse(e, second(e, N1)).map((x, i) => (i < n ? x : 0));
const alpha = (e: Etat) => (e.cas === 'ecrase' ? 0 : 1 - Math.abs(e.c));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { n } = etat;
  const g = second(etat);
  const u = inverse(etat, g);
  const un = tronquee(etat, n);
  const bu = image(etat, un);
  const h = Math.max(1.15, ...u.map(Math.abs)) * 1.12;
  const bas = Math.min(0, ...u) < -0.02 ? -h * 0.75 : -0.2 * h;
  const col = etat.cas === 'bon' ? RESULTAT : FAUX;
  const long = inverse(etat, second(etat, 40));
  const cumul = Array.from({ length: 40 }, (_, k): P2 => [k + 1, norme(long.slice(0, k + 1))]);
  const top = Math.max(1.3, ...cumul.map((p) => p[1])) * 1.5;
  const grad = [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']] as const;
  return (
    <Pile>
      <Graphe x={[0.3, N + 0.7]} y={[-0.95, 1.75]} hauteur={146} titre={`Buₙ (plein) et g (contour), n = ${n}`} label="Second membre g et image de la solution tronquée." gradue={grad}>
        <Partie montre={montre} cles="image">
          <Barres v={g} color={AIDE} opacity={0.3} largeur={0.86} />
          <Barres v={bu} color={AIDE} largeur={0.46} />
        </Partie>
      </Graphe>
      <Graphe x={[0.3, N + 0.7]} y={[bas, h]} hauteur={158} titre="coordonnées de u, avec Bu = g" label="Coordonnées de la solution." gradue={grad}>
        <Partie montre={montre} cles="solution">
          <Barres v={u} color={col} opacity={(i) => (i < n ? 0.95 : 0.3)} />
          {etat.cas === 'trous' && <Nom montre={montre} cle="solution" x={N} y={h * 0.55} anchor="end" text="jamais nulles : u n’est pas dans V" color={FAUX} />}
          {etat.cas === 'ecrase' && <Nom montre={montre} cle="solution" x={N} y={h} dy={15} anchor="end" text="toutes égales à 1" color={FAUX} />}
        </Partie>
      </Graphe>
      <Graphe x={[0, 41]} y={[-0.12 * top, top]} hauteur={132} titre="norme de uₙ" label={`Norme de la solution tronquée : ${cumul[n - 1]![1].toFixed(2)} au rang ${n}.`} gradue={[[1, '1'], [10, '10'], [20, '20'], [30, '30'], [40, '40']]}>
        <Partie montre={montre} cles="norme">
          {etat.cas !== 'ecrase' && <Segment a={[0, cumul.at(-1)![1]]} b={[41, cumul.at(-1)![1]]} color="var(--line-strong)" dash="5 4" width={1.4} />}
          <Curve points={cumul} color={col} width={2.2} />
          <Dot x={n} y={cumul[n - 1]![1]} r={6} color={OBJET} />
        </Partie>
      </Graphe>
    </Pile>
  );
}

const PAS = 'pas de solution dans $V$';
const bon = (e: Etat) => e.cas === 'bon';

export default definir<Etat>({
  titre: 'une équation dans l’espace des suites',
  portee: 'On montre les premières coordonnées ; la suite en a une infinité. Une forme bilinéaire partout définie et non continue ne se dessine pas : elle demande une base algébrique.',
  situations: [
    { id: 'coercif', nom: 'Forme coercive', etat: { cas: 'bon', c: 0.6, n: 6 }, voir: 'Les normes des solutions tronquées plafonnent : la limite est une vraie suite de $\\ell^2$.' },
    { id: 'ecrase', nom: 'Sans coercivité', etat: { cas: 'ecrase', c: 0, n: 6 }, voir: 'Les coefficients $1/n$ tendent vers $0$. L’équation impose $u_n=1$ pour tout $n$ : la norme de $u_n$ croît comme $\\sqrt n$, et il n’y a pas de solution dans $\\ell^2$.' },
    { id: 'trous', nom: 'Espace incomplet', etat: { cas: 'trous', c: 0.7, n: 6 }, voir: 'Ici $V$ est formé des suites nulles à partir d’un certain rang. Les solutions tronquées sont de Cauchy, mais leur limite a une infinité de coordonnées non nulles : elle est hors de $V$.' },
  ],
  lectures: {
    'lax-milgram.difficile': {
      'h-V': { montre: 'norme', constat: (e) => si(e.cas !== 'trous', '$V=\\ell^2$', '$V$ n’est pas complet') },
      'h-bilin': { constat: (e) => vrai(e.cas === 'ecrase' ? '$a(u,v)=\\sum u_kv_k/k$' : `$a(u,v)=\\sum(u_k-${nb(e.c)}\\,u_{k-1})v_k$`) },
      'h-cont': { constat: (e) => vrai(`$M=${nb(e.cas === 'ecrase' ? 1 : 1 + Math.abs(e.c))}$`), horsFigure: 'Une forme bilinéaire définie partout et non continue ne se dessine pas : elle demande une base algébrique de l’espace.' },
      'h-coer': { montre: 'norme', constat: (e) => si(e.cas !== 'ecrase', `$\\alpha=${nb(alpha(e))}$`, `$a(e_n,e_n)=\\frac1n$, soit $${nb(1 / e.n)}$ pour $n=${e.n}$ : pas de minorant`) },
      'h-f': { montre: 'image', constat: (e) => vrai(`$\\|g\\|=${nb(norme(second(e, 400)))}$`), horsFigure: 'Une forme linéaire définie partout et non continue ne se dessine pas non plus.' },
      'forme-cont': { constat: () => vrai() },
      'riesz-B': { montre: 'image', constat: (e) => vrai(e.cas === 'ecrase' ? '$(Bu)_k=u_k/k$' : `$(Bu)_k=u_k-${nb(e.c)}\\,u_{k-1}$`) },
      'B-L': { constat: () => vrai() },
      'riesz-g': { montre: 'image', constat: () => vrai() },
      reduc: { montre: 'solution image', constat: () => vrai() },
      minor: { montre: 'norme', constat: (e) => si(e.cas !== 'ecrase', undefined, 'faux pour $u=e_n$ dès que $\\frac1n<\\alpha$') },
      'borne-inf': { montre: 'norme image', constat: (e) => si(e.cas !== 'ecrase', undefined, '$\\|Be_n\\|=\\frac1n$ : aucune minoration ne tient') },
      inj: { constat: () => vrai('chaque coordonnée se retrouve à partir de $Bu$') },
      's-suite': { montre: 'image', constat: (e) => vrai(`$\\|Bu_n-g\\|=${nb(norme(image(e, tronquee(e, e.n, 400)).map((x, i) => x - second(e, 400)[i]!)), 3)}$ pour $n=${e.n}$`), voir: 'On prend $u_n$ : la solution coupée après $n$ coordonnées, et $y=g$.' },
      cauchy: { montre: 'norme', constat: (e) => { const d = Math.sqrt(norme(tronquee(e, 2 * e.n, 100)) ** 2 - norme(tronquee(e, e.n, 100)) ** 2); return si(e.cas !== 'ecrase', `$\\|u_{${2 * e.n}}-u_{${e.n}}\\|=${nb(d, 3)}$`, `$\\|u_{${2 * e.n}}-u_{${e.n}}\\|=${nb(d)}$, et cela augmente avec $n$`); } },
      conv: { montre: 'norme solution', constat: (e) => si(bon(e), undefined, e.cas === 'ecrase' ? 'les normes tendent vers l’infini' : 'la limite existe dans $\\ell^2$, mais pas dans $V$') },
      lim: { montre: 'solution image', constat: (e) => si(bon(e), undefined, 'il n’y a pas de limite $u$ dans $V$') },
      ferme: { montre: 'image', constat: (e) => si(bon(e), undefined, '$g$ est limite de points de l’image, sans en faire partie') },
      orth: { constat: () => vrai() },
      'orth-test': { constat: () => vrai() },
      'orth-nul': { constat: () => vrai('seul $v=0$ est orthogonal à toute l’image') },
      dense: { montre: 'image', constat: () => vrai('on approche $g$ autant qu’on veut') },
      surj: { montre: 'image solution', constat: (e) => si(bon(e), undefined, '$g$ n’a pas d’antécédent dans $V$') },
      's-K': { constat: () => vrai() },
      's-ineq': { montre: 'solution', constat: (e) => si(bon(e), undefined, PAS) },
      's-eq': { montre: 'solution', constat: (e) => si(bon(e), undefined, PAS) },
      's-uniq': { montre: 'solution', constat: () => vrai('$Bu=g$ impose chaque coordonnée') },
      'exist-unique': { montre: 'solution', constat: (e) => si(bon(e), undefined, PAS) },
      estim: { montre: 'norme', constat: (e) => (bon(e) ? vrai(`$${nb(norme(inverse(e, second(e, 200))))}\\le${nb(norme(second(e, 200)) / alpha(e))}$`) : faux(PAS)) },
      fin: { montre: 'solution norme', constat: (e) => si(bon(e), undefined, PAS) },
      'x-dense-surj': { montre: 'image solution', constat: (e) => si(bon(e), 'vrai ici : l’image est aussi fermée', 'l’image est dense, et $g$ n’y est pas') },
      'x-sym': { montre: 'image', constat: (e) => (e.cas === 'ecrase' ? null : faux(`$a(e_1,e_2)=${nb(-e.c)}$ et $a(e_2,e_1)=0$ : la forme n’est pas symétrique`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, c: e.cas === 'ecrase' ? 0 : (r() < 0.5 && e.cas === 'bon' ? -1 : 1) * (0.35 + 0.45 * r()), n: 1 + Math.floor(14 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Troncature $n$" value={etat.n} min={1} max={20} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      {etat.cas !== 'ecrase' && <Regle label="Coefficient $c$" value={etat.c} min={0.1} max={0.9} step={0.05} onChange={(c) => change({ ...etat, c })} />}
    </>
  ),
});
