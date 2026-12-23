/**
 * Les valeurs propres d'un opérateur compact symétrique ne s'accumulent qu'en 0 : au-delà d'un
 * seuil ε, il n'y en a qu'un nombre fini. On fait descendre ε et on compte. Un opérateur non
 * compact peut en avoir une infinité au-dessus du seuil, aussi loin qu'on veut de 0.
 */
import { Dot, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, Matrice, Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'compact' | 'accumule' | 'oblique';
interface Etat { cas: Cas; eps: number }
const N = 24;
const KS = Array.from({ length: N }, (_, i) => i + 1);
const val = (e: Etat, k: number) => (e.cas === 'accumule' ? 1 + 1 / k : ((k % 3 === 0 ? -1 : 1) * 1.35) / k ** 0.9);
const loin = (e: Etat, k: number) => Math.abs(val(e, k)) >= e.eps;
/** Nombre de valeurs propres au-delà du seuil (compté bien plus loin que l'écran). */
const compte = (e: Etat) => { let c = 0; for (let k = 1; k <= 5000; k++) if (loin(e, k)) c++; return c; };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, eps } = etat;
  const v = KS.map((k) => val(etat, k));
  const mal = cas === 'accumule';
  const M = 12;
  const m = Array.from({ length: M }, (_, i) => Array.from({ length: M }, (_, j) => (i === j ? 0 : Math.hypot(v[i]!, v[j]!))));
  return (
    <Pile>
      <Graphe x={[0.3, N + 0.7]} y={[-2, 2.55]} hauteur={262} base={-1.62} titre="valeurs propres λₙ" gradue={[[1, 'n = 1'], [8, '8'], [16, '16'], [24, '24']]} label={`Valeurs propres et seuil epsilon égal à ${eps.toFixed(2)}.`}>
        <Segment a={[0.3, 0]} b={[N + 0.7, 0]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="seuil">{[eps, -eps].map((y) => <Segment key={y} a={[0.3, y]} b={[N + 0.7, y]} color={RESULTAT} width={1.6} dash="6 4" />)}</Partie>
        <Partie montre={montre} cles="valeurs"><Barres v={v} color={(i) => (loin(etat, i + 1) ? (mal ? FAUX : OBJET) : REPERE)} opacity={(i) => (loin(etat, i + 1) ? 0.95 : 0.4)} largeur={0.5} /></Partie>
        <Nom montre={montre} cle="seuil" x={N + 0.7} y={mal ? Math.max(eps, 1.1) : eps} dx={-5} dy={-8} anchor="end" text={`ε = ${f2(eps)}`} color={RESULTAT} size={15} />
      </Graphe>
      {montre.has('vecteurs') && cas === 'oblique' ? (
        <Graphe x={[-1.7, 1.7]} y={[-0.75, 1.15]} hauteur={346} titre="K non symétrique : deux vecteurs propres" label="Deux vecteurs propres non orthogonaux.">
          {([[[1, 0], OBJET, 'valeur propre 1'], [[-0.894, 0.447], FAUX, 'valeur propre ½']] as [P2, string, string][]).map(([p, c, t]) => <g key={t}><Segment a={[0, 0]} b={p} color={c} width={3} arrow /><Nom montre={montre} cle="vecteurs" x={p[0]} y={p[1]} dy={p[0] > 0 ? 22 : -12} anchor="middle" text={t} color={c} size={15} /></g>)}
          <Dot x={0} y={0} r={4} color="var(--text)" />
        </Graphe>
      ) : (
        <div style={{ opacity: montre.size === 0 || montre.has('distances') ? 1 : 0.45, transition: 'opacity 0.2s' }}>
          <Matrice m={m} max={2} color={mal ? FAUX : AIDE} titre="distances entre Keₙ et Keₘ" label="Matrice des distances entre les images des douze premiers vecteurs propres." marque={new Set(KS.filter((k) => k <= M && loin(etat, k)).map((k) => k - 1))} />
        </div>
      )}
      <Constat>{mal ? (eps <= 1 ? 'Toutes les valeurs propres dépassent ε : il y en a une infinité.' : `${compte(etat)} valeurs propres dépassent ε.`) : `${compte(etat)} valeur${compte(etat) > 1 ? 's' : ''} propre${compte(etat) > 1 ? 's' : ''} seulement au-delà de ε.`}</Constat>
    </Pile>
  );
}

const inf = (e: Etat) => e.cas === 'accumule';
const ABS = (e: Etat, ok?: string) => (inf(e) ? vrai(ok) : null);
export default definir<Etat>({
  titre: 'compter les valeurs propres loin de 0',
  portee: 'Les vecteurs propres sont ici les vecteurs $e_n$ de $\\ell^2$. On affiche les vingt-quatre premières valeurs propres ; le compte, lui, va plus loin.',
  situations: [
    { id: 'compact', nom: '$K$ compact symétrique', etat: { cas: 'compact', eps: 0.3 }, voir: 'Descends $\\varepsilon$ : le compte augmente, mais reste fini tant que $\\varepsilon>0$. Les valeurs propres s’accumulent en $0$, et seulement là.' },
    { id: 'accumule', nom: '$De_n=(1+\\frac1n)e_n$', etat: { cas: 'accumule', eps: 0.8 }, voir: 'Cet opérateur est borné et symétrique, mais pas compact : ses valeurs propres s’accumulent en $1$, et une infinité dépassent $\\varepsilon$.' },
    { id: 'oblique', nom: '$K$ non symétrique', etat: { cas: 'oblique', eps: 0.3 }, voir: '$K$ reste compact, mais ses vecteurs propres ne sont plus orthogonaux. La conclusion tient encore ; la preuve, elle, utilisait l’orthogonalité.' },
  ],
  lectures: {
    'spectral-compact.intermediaire:variante': {
      'h-H': { constat: () => vrai() },
      'h-K': { montre: 'valeurs', constat: (e) => si(e.cas === 'compact', undefined, inf(e) ? 'les valeurs propres ne tendent pas vers $0$ : $D$ n’est pas compact' : '$K\\ne K^*$') },
      'h-eps': { montre: 'seuil', constat: (e) => vrai(`$\\varepsilon=${nb(e.eps)}$`) },
      abs: { montre: 'valeurs seuil', constat: (e) => si(inf(e), undefined, `ici on n’en compte que $${compte(e)}$ : la supposition ne tient pas`) },
      vect: { montre: 'valeurs', constat: (e) => ABS(e) },
      ortho: { montre: 'distances', constat: (e) => ABS(e, 'ici les $e_n$ sont ceux de $\\ell^2$') },
      ecart: { montre: 'distances', constat: (e) => ABS(e, `$\\|Ke_1-Ke_2\\|=${nb(Math.hypot(val(e, 1), val(e, 2)))}\\ge${nb(Math.SQRT2 * e.eps)}$`) },
      ext: { montre: 'distances', constat: (e) => (inf(e) ? faux('toutes les distances dépassent $\\sqrt2$') : null) },
      contra: { montre: 'distances', constat: (e) => (inf(e) ? faux('il n’y a pas de sous-suite convergente à contredire') : null) },
      fin: { montre: 'valeurs seuil', constat: (e) => si(!inf(e), `$${compte(e)}$ pour $\\varepsilon=${nb(e.eps)}$`, 'une infinité, et elles s’accumulent en $1$'), voir: 'Descends $\\varepsilon$ et regarde le compte.' },
      'x-sans-sym': { montre: 'vecteurs', constat: (e) => (e.cas === 'oblique' ? faux('pour $\\begin{pmatrix}1&1\\\\0&\\frac12\\end{pmatrix}$, les vecteurs propres $(1,0)$ et $(-2,1)$ ne sont pas orthogonaux') : null) },
      'x-zero': { montre: 'valeurs', constat: (e) => (inf(e) ? null : faux('les valeurs propres affichées tendent vers $0$')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, eps: 0.1 + 0.8 * r() }),
  Reglages: ({ etat, change }) => <Regle label="Seuil $\varepsilon$" value={etat.eps} min={0.05} max={1.5} step={0.01} onChange={(eps) => change({ ...etat, eps })} />,
});
