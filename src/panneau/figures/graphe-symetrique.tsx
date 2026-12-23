/**
 * Hellinger–Toeplitz : un opérateur symétrique défini partout a son graphe fermé, donc il est
 * continu. La symétrie ferme le graphe dans tous les cas affichés ; ce sont l'espace complet et
 * le domaine entier qui empêchent les droites de se redresser.
 */
import { Dot, f2, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { Barres, Eventail, Nom, Pile } from '../communs';
import { FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'borne' | 'incomplet' | 'domaine';
interface Etat { cas: Cas; k: number }
const PENTES: Record<Cas, (k: number) => number> = { borne: (k) => 1 / k, incomplet: (k) => k, domaine: (k) => (k * Math.PI) ** 2 };
const KS = Array.from({ length: 12 }, (_, i) => i + 1);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, k } = etat;
  const v = KS.map(PENTES[cas]);
  const m = Math.max(...v);
  const ok = cas === 'borne';
  return (
    <Pile>
      <Eventail pentes={v} k={k} montre={montre} borne={ok ? 2 : undefined} />
      <Graphe x={[0.3, 12.9]} y={[-0.2 * m, 1.5 * m]} hauteur={172} titre={cas === 'domaine' ? 'Sx = −x″ : étirement de sin(kπt)' : `Seₖ = ${ok ? 'eₖ / k' : 'k·eₖ'} : étirement de eₖ`} gradue={[[1, 'k = 1'], [6, '6'], [12, '12']]} label={`Étirement de la direction k, égal à ${v[k - 1]!.toFixed(2)} pour k = ${k}.`}>
        <Partie montre={montre} cles="etirement">
          <Barres v={v} color={ok ? RESULTAT : FAUX} opacity={(i) => (i + 1 === k ? 1 : 0.4)} largeur={0.5} />
          {ok && <Segment a={[0.3, 1]} b={[12.9, 1]} color="var(--line-strong)" width={1.2} dash="5 4" />}
          <Dot x={k} y={v[k - 1]!} r={6} color={OBJET} />
        </Partie>
        <Nom montre={montre} cle="etirement" x={k} y={v[k - 1]!} dy={-12} anchor="middle" text={f2(v[k - 1]!, v[k - 1]! > 20 ? 0 : 2)} color="var(--text)" size={16} />
      </Graphe>
    </Pile>
  );
}

const FIN = (e: Etat) => si(e.cas === 'borne', '$\\|Sx\\|\\le\\|x\\|$', e.cas === 'incomplet' ? '$Se_k=k\\,e_k$ : aucune constante ne convient' : '$\\|Sx\\|=k^2\\pi^2\\|x\\|$ pour $x=\\sin(k\\pi t)$');
export default definir<Etat>({
  titre: 'symétrique : le graphe se ferme tout seul',
  portee: 'Les opérateurs affichés étirent chaque direction $k$ par un nombre. Un opérateur symétrique général n’a pas toujours de telles directions.',
  situations: [
    { id: 'borne', nom: 'Toutes les hypothèses', etat: { cas: 'borne', k: 2 }, voir: 'Sur $\\ell^2$ entier, $S$ étire la direction $k$ par $\\frac1k$ : les droites restent couchées.' },
    { id: 'incomplet', nom: '$H$ incomplet', etat: { cas: 'incomplet', k: 4 }, voir: 'Sur $c_{00}$, les suites nulles à partir d’un rang, $S(x)=(kx_k)$ est défini partout et symétrique. L’espace n’est pas complet : rien ne borne $S$.' },
    { id: 'domaine', nom: 'Domaine trop petit', etat: { cas: 'domaine', k: 2 }, voir: '$Sx=-x\'\'$ n’est défini que sur $H^2\\cap H^1_0$. Il est symétrique, son graphe est fermé, et il étire $\\sin(k\\pi t)$ par $k^2\\pi^2$.' },
  ],
  lectures: {
    'graphe-ferme.intermediaire:variante': {
      'h-H': { montre: 'graphe', constat: (e) => si(e.cas !== 'incomplet', undefined, '$c_{00}$ n’est pas complet') },
      'h-S': { montre: 'projection', constat: (e) => si(e.cas !== 'domaine', undefined, '$S$ n’est défini que sur $H^2(]0,1[)\\cap H^1_0(]0,1[)$') },
      'h-sym': { montre: 'etirement', constat: () => vrai('chaque direction est étirée par un nombre réel, et elles sont orthogonales') },
      'd-suite': { montre: 'graphe', constat: () => vrai() },
      'd-z': { constat: () => vrai() },
      'e-sym': { montre: 'etirement', constat: () => vrai() },
      'e-lim': { montre: 'graphe', constat: () => vrai() },
      'e-y': { montre: 'graphe', constat: () => vrai('dans chaque direction, $y_k=\\lambda_kx_k$ passe à la limite') },
      ferme: { montre: 'graphe', constat: () => vrai('vrai dans les trois situations : c’est la symétrie qui ferme le graphe'), voir: 'Aucune droite n’est verticale : la limite d’une suite de couples reste sur le graphe.' },
      thm: { montre: 'borne projection', constat: FIN },
      fin: { montre: 'etirement projection', constat: FIN },
      'x-sym-seule': { montre: 'etirement', constat: (e) => (e.cas === 'domaine' ? faux('$-x\'\'$ est symétrique sur son domaine, et n’est pas borné') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, k: 1 + Math.floor(12 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Direction $k$" value={etat.k} min={1} max={12} step={1} format={(x) => String(x)} onChange={(k) => change({ ...etat, k })} />,
});
