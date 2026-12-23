/**
 * Les approximations de Yosida sur un opérateur diagonal. A étire la direction k par −k, sans
 * limite ; A_n suit A tant que k est petit devant n, puis plafonne à −n. Coefficient par
 * coefficient tout converge ; il faut que x décroisse assez vite pour que la somme suive.
 */
import { Curve, Dot, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, courbe, Nom, Pile } from '../communs';
import { Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { dedans: boolean; n: number; t: number }
const N = 30;
const KS = Array.from({ length: N }, (_, i) => i + 1);
const x = (e: Etat, k: number) => (e.dedans ? 1 / k ** 2 : 1 / k);
/** Taille du coefficient de A_n dans la direction k. */
const a = (n: number, k: number) => (n * k) / (n + k);
const somme = (f: (k: number) => number, m = 6000) => { let s = 0; for (let k = 1; k <= m; k++) s += f(k) ** 2; return Math.sqrt(s); };
const ecart = (e: Etat, n = e.n) => somme((k) => (k - a(n, k)) * x(e, k));
const G = [[1, 'k = 1'], [10, '10'], [20, '20'], [30, '30']] as const;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { dedans, n } = etat;
  const v = KS.map((k) => a(n, k) * x(etat, k));
  const w = KS.map((k) => k * x(etat, k));
  return (
    <Pile>
      <Graphe x={[0.3, N + 0.7]} y={[-4, 44]} hauteur={206} titre="taille des coefficients : A, et Aₙ qui plafonne" gradue={G} label={`Coefficients de A et de A_n pour n = ${n}.`}>
        <Partie montre={montre} cles="A"><Curve points={courbe((k) => k, 0.3, N + 0.7)} color={RESULTAT} width={2} dash="6 4" /></Partie>
        <Partie montre={montre} cles="plafond"><Segment a={[0.3, Math.min(43, n)]} b={[N + 0.7, Math.min(43, n)]} color={REPERE} width={1.5} dash="3 4" /><Nom montre={montre} cle="plafond" x={0.3} y={Math.min(43, n)} dx={6} dy={n > 32 ? 18 : -7} text={`n = ${n}`} color={REPERE} size={15} /></Partie>
        <Partie montre={montre} cles="An">{KS.map((k) => <Dot key={k} x={k} y={a(n, k)} r={4.2} color={OBJET} />)}</Partie>
      </Graphe>
      <Graphe x={[0.3, N + 0.7]} y={[-0.12, 1.55]} hauteur={186} titre={`tailles de (Ax)ₖ et de (Aₙx)ₖ, pour xₖ = ${dedans ? '1/k²' : '1/k'}`} gradue={G} label="Coordonnées de Ax et de A_n x.">
        <Partie montre={montre} cles="Ax"><Barres v={w} color={dedans ? RESULTAT : FAUX} opacity={0.35} largeur={0.86} /></Partie>
        <Partie montre={montre} cles="Anx"><Barres v={v} color={OBJET} largeur={0.5} /></Partie>
      </Graphe>
      <Constat>{dedans ? `Écart total : $${nb(ecart(etat), 3)}$ pour $n=${n}$.` : `Norme de $A_nx$ : $${nb(somme((k) => a(n, k) * x(etat, k), 60000))}$ ; celle de $Ax$ serait infinie.`}</Constat>
    </Pile>
  );
}

export default definir<Etat>({
  titre: 'suivre A, puis plafonner',
  portee: 'On affiche trente directions de $\\ell^2$ ; les normes, elles, sont sommées bien au-delà.',
  situations: [
    { id: 'domaine', nom: '$x\\in D(A)$', etat: { dedans: true, n: 12, t: 0.5 }, voir: 'Les points bleus suivent la droite $k$, puis se tassent sous $n$. Comme $x_k$ décroît vite, les barres manquantes comptent de moins en moins.' },
    { id: 'dehors', nom: '$x\\notin D(A)$', etat: { dedans: false, n: 12, t: 0.5 }, voir: 'Pour $x_k=\\frac1k$, chaque $(Ax)_k$ vaut $1$ en taille : $Ax$ n’existe pas dans $\\ell^2$, et $\\|A_nx\\|$ croît sans limite.' },
  ],
  lectures: {
    'hille-yosida.difficile:variante': {
      'd-A': { montre: 'A', constat: () => vrai() },
      'h-res': { constat: () => vrai() },
      'd-An': { montre: 'An', constat: () => vrai() },
      's-x': { montre: 'Ax', constat: (e) => si(e.dedans, `$\\|Ax\\|=${nb(somme((k) => k * x(e, k)))}$`, '$\\sum_kk^2|x_k|^2=\\sum_k1=+\\infty$') },
      coef: { montre: 'An A', constat: () => vrai(), voir: 'Pour $k$ petit devant $n$, on lit presque $k$ ; pour $k$ grand, presque $n$.' },
      contr: { montre: 'An', constat: (e) => vrai(`le plus grand facteur est celui de $k=1$ : $${nb(Math.exp(-e.t * a(e.n, 1)))}$ pour $t=${nb(e.t)}$`) },
      norme: { montre: 'plafond An', constat: (e) => vrai(`les tailles s’approchent de $n=${e.n}$ sans l’atteindre : $${nb(a(e.n, 1e4))}$ pour $k=10^4$`) },
      diff: { montre: 'Ax Anx', constat: () => vrai(), voir: 'La différence est la partie estompée des barres, au-dessus du bleu.' },
      cv: { montre: 'Ax Anx', constat: (e) => si(e.dedans, `$\\|A_nx-Ax\\|=${nb(ecart(e), 3)}$ pour $n=${e.n}$, $${nb(ecart(e, 400), 3)}$ pour $n=400$`, `$\\|A_nx\\|=${nb(somme((k) => a(e.n, k) * x(e, k), 60000))}\\ge${nb(Math.sqrt(e.n / 4))}$, et cela croît sans limite`) },
      'pas-cauchy': { montre: 'plafond An', constat: (e) => vrai(`$\\|A_{2n}-A_n\\|$ vaut $n=${e.n}$ à la limite des grands $k$`) },
      fin: { montre: 'An Anx', constat: (e) => si(e.dedans, undefined, '$A_nx$ ne converge pas pour ce $x$') },
      'x-unif': { montre: 'An A', constat: (e) => faux(`pour $n=${e.n}$, l’écart entre $k$ et le point bleu vaut déjà $${nb(30 - a(e.n, 30))}$ en $k=30$, et grandit avec $k$`) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 2 + Math.floor(38 * r()), t: 0.1 + 0.8 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$n$" value={etat.n} min={1} max={40} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="Instant $t$" value={etat.t} min={0} max={1} step={0.05} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
