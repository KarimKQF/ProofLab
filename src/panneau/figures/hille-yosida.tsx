/**
 * Hille–Yosida par les approximations de Yosida : A = −d/dx avec u(0) = 0 fait glisser les
 * fonctions vers la droite, et e^{tA_n} imite ce glissement avec un opérateur borné. Deux écarts :
 * un domaine non dense (la valeur en 0 ne se rattrape jamais) et une résolvante trop grande.
 */
import { Circle, Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'glisse' | 'non-dense' | 'norme';
interface Etat { cas: Cas; n: number; t: number }
const M = 240;
const h = 1 / M;
const grille = Array.from({ length: M + 1 }, (_, i) => i * h);
const f0 = (cas: Cas, x: number) => (cas === 'non-dense' ? 1 : x > 0.06 && x < 0.44 ? Math.sin((Math.PI * (x - 0.06)) / 0.38) ** 2 : 0);
const df0 = (x: number) => (x > 0.06 && x < 0.44 ? (Math.PI / 0.38) * Math.sin((2 * Math.PI * (x - 0.06)) / 0.38) : 0);
/** nR(n, A)f : moyenne de f sur le passé, à l'échelle 1/n. */
function lisse(f: readonly number[], n: number): number[] {
  const q = Math.exp(-n * h);
  const g = [0];
  for (let i = 1; i <= M; i++) g.push(q * g[i - 1]! + ((1 - q) * (f[i - 1]! + f[i]!)) / 2);
  return g;
}
/** e^{tA_n}f = e^{−nt} Σ (nt)^k/k! (nR(n))^k f. */
const approche = memo((cas: Cas, n: number, t: number): number[] => {
  const s = n * t;
  let p = Math.exp(-s);
  let g = grille.map((x) => f0(cas, x));
  const out = g.map((v) => p * v);
  const K = Math.ceil(s + 8 * Math.sqrt(s) + 14);
  for (let k = 1; k <= K; k++) { g = lisse(g, n); p *= s / k; for (let i = 0; i <= M; i++) out[i]! += p * g[i]!; }
  return out;
});
const l2 = (f: readonly number[]) => Math.sqrt(f.reduce((s, v) => s + v * v, 0) * h);
const moins = (a: readonly number[], b: readonly number[]) => a.map((v, i) => v - b[i]!);
const glisse = (cas: Cas, t: number) => grille.map((x) => (x >= t ? f0(cas, x - t) : 0));
const base = grille.map((x) => f0('glisse', x));
const Abase = grille.map((x) => -df0(x));
const An = (n: number) => lisse(Abase, n);

/** Matrice de la troisième situation : A² = −I, donc e^{tA} = cos t + sin t·A. */
const S3 = [[0, 3], [-1 / 3, 0]] as const;
const expA = (t: number, p: P2): P2 => [Math.cos(t) * p[0] + Math.sin(t) * S3[0][1] * p[1], Math.sin(t) * S3[1][0] * p[0] + Math.cos(t) * p[1]];
const grand = (g: (p: P2) => P2) => { let m = 0; for (let i = 0; i < 360; i++) { const q = g([Math.cos((i * Math.PI) / 360), Math.sin((i * Math.PI) / 360)]); m = Math.max(m, Math.hypot(q[0], q[1])); } return m; };
const normeExp = (t: number) => grand((p) => expA(t, p));
/** R(λ, A) = (λ + A)/(λ² + 1). */
const normeR = (l: number) => grand((p) => [(l * p[0] + 3 * p[1]) / (l * l + 1), (l * p[1] - p[0] / 3) / (l * l + 1)]);
/** e^{tA_n}, avec A_n = (n²A − n)/(n² + 1). */
const normeExpN = (n: number, t: number) => Math.exp((-n * t) / (n * n + 1)) * normeExp((n * n * t) / (n * n + 1));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, n, t } = etat;
  if (cas === 'norme') {
    const tour = (f: (p: P2) => P2) => Array.from({ length: 121 }, (_, i) => f([Math.cos((i * Math.PI) / 60), Math.sin((i * Math.PI) / 60)]));
    const p0: P2 = [0.32, 0.947];
    return (
      <Pile>
        <Graphe x={[-3.5, 3.5]} y={[-1.5, 1.95]} hauteur={306} titre="la boule unité, et son image par eᵗᴬ" label={`Boule unité et son image à l'instant ${t.toFixed(2)}.`}>
          <Circle c={[0, 0]} r={1} color="var(--line-strong)" width={1.8} dash="5 4" />
          <Partie montre={montre} cles="limite"><Curve points={tour((p) => expA(t, p))} color={FAUX} width={2.6} /></Partie>
          <Partie montre={montre} cles="limite approx"><Curve points={courbe((x) => x, 0, t, 160).map(([x]) => expA(x, p0))} color={OBJET} width={2} /><Dot x={p0[0]} y={p0[1]} r={5} color={OBJET} /><Dot x={expA(t, p0)[0]} y={expA(t, p0)[1]} r={6.5} color={OBJET} /></Partie>
        </Graphe>
        <Graphe x={[0, 6.4]} y={[-0.4, 4.6]} hauteur={176} titre="norme de eᵗᴬ" gradue={[[1.5708, 'π/2'], [3.1416, 'π'], [6.2832, '2π']]} label="Norme de l'exponentielle en fonction du temps.">
          <Partie montre={montre} cles="borne"><Segment a={[0, 1]} b={[6.4, 1]} color={AIDE} width={1.8} dash="6 4" /><Nom montre={montre} cle="borne" x={6.4} y={1} dx={-6} dy={19} anchor="end" text="1" color={AIDE} size={16} /></Partie>
          <Partie montre={montre} cles="limite"><Curve points={courbe(normeExp, 0, 6.4, 260)} color={FAUX} width={2.4} /><Dot x={t} y={normeExp(t)} r={6} color={FAUX} /></Partie>
        </Graphe>
      </Pile>
    );
  }
  const mal = cas === 'non-dense';
  const pts = (v: readonly number[]): P2[] => v.map((y, i): P2 => [grille[i]!, y]);
  const f = grille.map((x) => f0(cas, x));
  return (
    <Pile>
      <Graphe x={[-0.03, 1.03]} y={[-0.16, 1.6]} hauteur={206} titre={`f, puis eᵗᴬⁿf à l’instant t, n = ${n}`} gradue={[[0, '0'], [Math.max(0.04, t), 't'], [1, '1']]} label={`Approximation pour n = ${n} au temps ${t.toFixed(2)}.`}>
        <Partie montre={montre} cles="depart"><Curve points={pts(f)} color="var(--line-strong)" width={1.8} dash="5 4" /></Partie>
        <Partie montre={montre} cles="limite">{mal ? <><Curve points={[[0, 0], [t, 0]]} color={FAUX} width={2.2} dash="6 4" /><Curve points={[[t, 1], [1, 1]]} color={FAUX} width={2.2} dash="6 4" /></> : <Curve points={pts(glisse(cas, t))} color={RESULTAT} width={2.4} />}</Partie>
        <Partie montre={montre} cles="approx">{[4, 12].filter((m) => m !== n).map((m) => <g key={m} opacity={0.3}><Curve points={pts(approche(cas, m, t))} color={OBJET} width={1.3} /></g>)}<Curve points={pts(approche(cas, n, t))} color={OBJET} width={2.5} /></Partie>
      </Graphe>
      <Graphe x={[-0.03, 1.03]} y={[-0.16, 1.6]} hauteur={190} titre="nR(n, A)f : f, lissée à l’échelle 1/n" gradue={[[0, '0'], [1 / n, '1/n'], [1, '1']]} label={`Lissage de f à l'échelle 1/${n}.`}>
        <Partie montre={montre} cles="depart lisse"><Curve points={pts(f)} color="var(--line-strong)" width={1.8} dash="5 4" /></Partie>
        <Partie montre={montre} cles="lisse"><Aire points={pts(lisse(f, n))} color={mal ? FAUX : AIDE} opacity={0.16} /><Curve points={pts(lisse(f, n))} color={mal ? FAUX : AIDE} width={2.4} />{mal && <><Segment a={[0, 0]} b={[0, 1]} color={FAUX} width={3} /><Dot x={0} y={0} r={6} color={FAUX} /></>}</Partie>
        {mal && <Nom montre={montre} cle="lisse" x={0} y={0.5} dx={14} dy={-2} text="toujours 1 d’écart en 0" color={FAUX} size={15} />}
      </Graphe>
    </Pile>
  );
}

const G = (e: Etat) => e.cas === 'glisse';
const TROP = `$\\|e^{(\\pi/2)A}\\|=3$ : la boule unité sort d’elle-même`;
const RES = `$\\|R(1,A)\\|=${nb(normeR(1))}>1$`;
const RATE = '$nR(n,A)1=1-e^{-nx}$ vaut $0$ en $x=0$, pour tout $n$';
const SAUT = 'les $e^{tA_n}1$ tendent vers une fonction qui saute en $t$ : pas de limite dans $C([0,1])$';
/** Vrai pour le glissement ; sinon, une raison par situation (absente : la ligne reste vraie). */
const cas = (e: Etat, ok: string | undefined, dense: string | null, norme: string | null) => (G(e) ? vrai(ok) : e.cas === 'non-dense' ? (dense === null ? vrai() : faux(dense)) : norme === null ? vrai() : faux(norme));
export default definir<Etat>({
  titre: 'glisser, d’abord approximativement',
  portee: 'L’opérateur est $A=-\\frac{d}{dx}$ avec $u(0)=0$, dans $L^2(]0,1[)$. On suit une seule fonction $f$ ; le théorème parle de toutes, et de tous les opérateurs de ce type.',
  situations: [
    { id: 'glisse', nom: 'Toutes les hypothèses', etat: { cas: 'glisse', n: 25, t: 0.35 }, voir: 'La courbe bleue imite le glissement orange avec un opérateur borné. Augmente $n$ : elle s’en rapproche, à $t$ fixé.' },
    { id: 'non-dense', nom: 'Domaine non dense', etat: { cas: 'non-dense', n: 12, t: 0.35 }, voir: 'Dans $C([0,1])$, les fonctions nulles en $0$ ne sont pas denses. Le lissage de $f=1$ vaut toujours $0$ en $0$ : l’écart reste $1$, quel que soit $n$.' },
    { id: 'norme', nom: 'Résolvante trop grande', etat: { cas: 'norme', n: 12, t: 1.25 }, voir: 'Cette matrice tourne et étire : l’image de la boule unité en sort. La borne $\\frac1\\lambda$ sur la résolvante était déjà fausse.' },
  ],
  lectures: {
    'hille-yosida.difficile': {
      'h-X': { constat: () => vrai() },
      'h-dense': { montre: 'lisse', constat: (e) => si(e.cas !== 'non-dense', undefined, 'une limite uniforme de fonctions nulles en $0$ est nulle en $0$') },
      'h-res': { montre: 'borne', constat: (e) => si(e.cas !== 'norme', undefined, RES) },
      'd-An': { constat: () => vrai() },
      'a-expr': { constat: () => vrai() },
      'a-comm': { constat: () => vrai() },
      'a-contr': { montre: 'approx borne', constat: (e) => cas(e, `$\\|e^{tA_n}f\\|=${nb(l2(approche(e.cas === 'norme' ? 'glisse' : e.cas, e.n, Math.min(e.t, 0.6))), 3)}\\le\\|f\\|=${nb(l2(base), 3)}$`, null, `pour $n=20$ et $t=1{,}6$ : $\\|e^{tA_n}\\|=${nb(normeExpN(20, 1.6))}$`) },
      'r-dom': { montre: 'lisse depart', constat: (e) => cas(e, `$${nb(l2(moins(lisse(base, e.n), base)), 3)}\\le\\frac{\\|Af\\|}{${e.n}}=${nb(l2(Abase) / e.n, 3)}$`, null, RES) },
      'r-fort': { montre: 'lisse depart', constat: (e) => cas(e, `écart $${nb(l2(moins(lisse(base, e.n), base)), 3)}$ pour $n=${e.n}$, $${nb(l2(moins(lisse(base, 200), base)), 3)}$ pour $n=200$`, RATE, null), voir: 'Augmente $n$ : la courbe lissée rejoint-elle $f$ partout ?' },
      'y-cv': { montre: 'lisse', constat: (e) => cas(e, `$\\|A_nf-Af\\|=${nb(l2(moins(An(e.n), Abase)))}$ pour $n=${e.n}$, $${nb(l2(moins(An(200), Abase)))}$ pour $n=200$`, 'pour $u(x)=x$, $Au=-1$, et $nR(n,A)(-1)$ vaut $0$ en $0$', null) },
      'c-diff': { constat: () => vrai() },
      'c-maj': { montre: 'approx', constat: (e) => cas(e, `avec $m=2n$ : $${nb(l2(moins(approche('glisse', e.n, Math.min(e.t, 0.6)), approche('glisse', 2 * e.n, Math.min(e.t, 0.6)))), 3)}\\le${nb(e.t * l2(moins(An(e.n), An(2 * e.n))), 3)}$`, null, 'les $e^{tA_m}$ peuvent étirer jusqu’à trois fois') },
      'c-cauchy': { montre: 'approx', constat: (e) => cas(e, undefined, SAUT, null) },
      's-lim': { montre: 'approx limite', constat: (e) => cas(e, `$\\|e^{tA_n}f-S(t)f\\|=${nb(l2(moins(approche('glisse', e.n, Math.min(e.t, 0.6)), glisse('glisse', Math.min(e.t, 0.6)))), 3)}$ pour $n=${e.n}$`, SAUT, null), voir: 'La courbe orange est $f$ déplacée de $t$ : ce que $S(t)$ doit faire.' },
      's-prop': { montre: 'limite borne', constat: (e) => cas(e, 'glisser ne change pas la taille, et ce qui sort à droite est perdu', SAUT, TROP) },
      'g-int': { montre: 'limite', constat: (e) => cas(e, undefined, SAUT, null) },
      'g-ext': { montre: 'limite', constat: (e) => cas(e, undefined, SAUT, null) },
      'g-inj': { constat: (e) => cas(e, undefined, SAUT, null) },
      'g-eg': { montre: 'limite', constat: (e) => cas(e, undefined, SAUT, null) },
      fin: { montre: 'approx limite borne', constat: (e) => cas(e, undefined, SAUT, TROP) },
      'x-norme': { montre: 'approx', constat: (e) => (G(e) && e.t > 0.02 ? faux(`une onde de fréquence $n=${e.n}$ est multipliée par $e^{-nt/2}=${nb(Math.exp((-e.n * e.t) / 2), 3)}$ par $e^{tA_n}$, alors que $S(t)$ la déplace sans l’amortir`) : null) },
      'x-partout': { montre: 'lisse', constat: (e) => (G(e) ? faux(`pour $f=1$, qui n’est pas dans $D(A)$ : $\\|A_nf\\|=${nb(Math.sqrt((e.n * (1 - Math.exp(-2 * e.n))) / 2))}$, et cela croît comme $\\sqrt n$`) : null) },
      'x-Mgen': { horsFigure: 'Le contre-exemple assemble une infinité de blocs de plus en plus mauvais : une seule figure ne le montre pas. Il faut borner toutes les puissances de la résolvante.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 5 + Math.floor(40 * r()), t: e.cas === 'norme' ? 0.8 + 1.5 * r() : 0.12 + 0.4 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      {etat.cas !== 'norme' && <Regle label="$n$" value={etat.n} min={1} max={80} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />}
      <Regle label="Instant $t$" value={etat.t} min={0} max={etat.cas === 'norme' ? 6.28 : 0.6} step={0.01} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
