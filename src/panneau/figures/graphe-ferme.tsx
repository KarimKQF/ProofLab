/**
 * Théorème du graphe fermé : le graphe de T, direction par direction. Projeter sur X est toujours
 * continu ; revenir de X au graphe ne l'est que si les droites ne se redressent pas. Un domaine
 * trop petit ou un espace incomplet laissent les droites monter jusqu'à la verticale.
 */
import { Curve, f2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { courbe, Eventail, Pile } from '../communs';
import { FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'borne' | 'sup' | 'domaine';
interface Etat { cas: Cas; k: number }
/** Fonctions x_k, images T x_k, et rapport des normes. */
const EXEMPLES: Record<Cas, { x: (k: number, t: number) => number; T: (k: number, t: number) => number; pente: (k: number) => number; nom: string }> = {
  borne: { x: (k, t) => Math.cos((k - 1) * Math.PI * t), T: (k, t) => (k === 1 ? t : Math.sin((k - 1) * Math.PI * t) / ((k - 1) * Math.PI)), pente: (k) => (k === 1 ? 1 : 1 / ((k - 1) * Math.PI)), nom: 'cos((k−1)πt)' },
  sup: { x: (k, t) => t ** k, T: (k, t) => k * t ** (k - 1), pente: (k) => k, nom: 't à la puissance k' },
  domaine: { x: (k, t) => Math.sin(k * Math.PI * t), T: (k, t) => k * Math.PI * Math.cos(k * Math.PI * t), pente: (k) => k * Math.PI, nom: 'sin(kπt)' },
};
const KS = Array.from({ length: 12 }, (_, i) => i + 1);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, k } = etat;
  const E = EXEMPLES[cas];
  const ok = cas === 'borne';
  const h = Math.max(...courbe((t) => Math.abs(E.T(k, t)), 0, 1, 200).map((p) => p[1]));
  return (
    <Pile>
      <Eventail pentes={KS.map(E.pente)} k={k} montre={montre} borne={ok ? 2 : undefined} />
      <Graphe x={[0, 1]} y={[-1.15, 1.85]} hauteur={104} titre={`x : ${E.nom}, k = ${k}`} label={`Fonction x pour k = ${k}.`}>
        <Partie montre={montre} cles="fonctions"><Curve points={courbe((t) => E.x(k, t), 0, 1, 400)} color={OBJET} width={2.2} /></Partie>
      </Graphe>
      <Graphe x={[0, 1]} y={[-1.15 * h, 1.85 * h]} hauteur={104} titre={`Tx${ok ? ', sa primitive' : ', sa dérivée'} : hauteur ${f2(h)}`} label={`Image Tx pour k = ${k}, de hauteur ${h.toFixed(2)}.`}>
        <Partie montre={montre} cles="fonctions"><Curve points={courbe((t) => E.T(k, t), 0, 1, 400)} color={ok ? RESULTAT : FAUX} width={2.2} /></Partie>
      </Graphe>
    </Pile>
  );
}

const pente = (e: Etat) => EXEMPLES[e.cas].pente(e.k);
const RAPPORT = (e: Etat) => `$\\frac{\\|Tx\\|}{\\|x\\|}=${nb(pente(e))}$ pour $k=${e.k}$, et ce rapport n’est pas borné`;
const PREMIER = 'il n’y a pas de base algébrique qu’on puisse dessiner : le contre-exemple en demande une';
export default definir<Etat>({
  titre: 'le graphe, une droite par direction',
  portee: 'Chaque droite porte un seul couple $(x,Tx)$ et ses multiples. Le graphe entier est de dimension infinie ; on n’en voit que douze directions.',
  situations: [
    { id: 'borne', nom: 'Toutes les hypothèses', etat: { cas: 'borne', k: 2 }, voir: '$Tx$ est la primitive de $x$, sur $C([0,1])$. Toutes les droites restent couchées : revenir de $x$ au couple $(x,Tx)$ coûte au plus un facteur $C=2$.' },
    { id: 'sup', nom: '$X$ incomplet', etat: { cas: 'sup', k: 4 }, voir: '$X=C^1([0,1])$ avec la norme $\\|\\cdot\\|_\\infty$, qui n’est pas complet, et $Tx=x\'$. Le graphe est fermé, mais les droites se redressent sans limite.' },
    { id: 'domaine', nom: 'Domaine trop petit', etat: { cas: 'domaine', k: 3 }, voir: '$Tx=x\'$ dans $L^2(]0,1[)$, définie seulement sur $H^1_0$. Le graphe est fermé, l’espace est complet, et les droites montent quand même.' },
  ],
  lectures: {
    'graphe-ferme.intermediaire': {
      'h-X': { montre: 'projection', constat: (e) => si(e.cas !== 'sup', undefined, '$C^1([0,1])$ n’est pas complet pour $\\|\\cdot\\|_\\infty$') },
      'h-Y': { constat: () => vrai(), horsFigure: `Un espace d’arrivée incomplet qui met le théorème en défaut se construit à l’aide d’une base algébrique : ${PREMIER}.` },
      'h-lin': { montre: 'projection', constat: (e) => si(e.cas !== 'domaine', undefined, '$T$ n’est défini que sur $H^1_0(]0,1[)$, pas sur tout $L^2$') },
      'h-ferme': { montre: 'graphe', constat: () => vrai('si $x_n\\to x$ et $Tx_n\\to y$, alors $y=Tx$'), horsFigure: `Un opérateur défini partout, entre espaces de Banach, dont le graphe n’est pas fermé ne s’écrit pas avec une formule : ${PREMIER}.` },
      'd-pi': { montre: 'graphe projection', constat: () => vrai(), voir: 'La projection $\\pi_X$ descend à la verticale sur l’axe horizontal.' },
      'p-complet': { montre: 'graphe', constat: (e) => si(e.cas !== 'sup', undefined, '$X$ n’est pas complet') },
      'g-sev': { montre: 'graphe', constat: () => vrai('chaque direction donne une droite, et les sommes restent dans le graphe') },
      'g-banach': { montre: 'graphe', constat: (e) => vrai(e.cas === 'sup' ? 'encore vrai ici : c’est $C^1([0,1])$ avec la norme $\\|u\\|_\\infty+\\|u\'\\|_\\infty$' : undefined) },
      'pi-cont': { montre: 'projection sphere', constat: () => vrai('un couple de norme $1$ se projette à distance au plus $1$ de l’origine') },
      'pi-bij': { montre: 'projection', constat: (e) => si(e.cas !== 'domaine', undefined, 'l’image de $\\pi_X$ est $H^1_0$, pas tout $L^2$') },
      ao: { montre: 'borne projection', constat: (e) => si(e.cas === 'borne', `$C=2$ ; pour $k=${e.k}$, le rapport vaut $${nb(1 + pente(e))}$`, `pour $k=${e.k}$, il faudrait $C\\ge${nb(1 + pente(e))}$, et les suivants demandent toujours plus`), voir: 'Avance $k$ : les projections restent-elles loin de $0$ ?' },
      comp: { montre: 'graphe projection', constat: (e) => si(e.cas !== 'domaine', 'remonter au graphe, puis lire la seconde coordonnée', 'seulement sur $H^1_0$') },
      fin: { montre: 'graphe fonctions', constat: (e) => si(e.cas === 'borne', '$\\|Tx\\|\\le\\|x\\|$', RAPPORT(e)) },
      'x-def': { montre: 'fonctions', constat: (e) => (e.cas === 'borne' ? null : faux(e.cas === 'sup' ? '$x_n(t)=\\frac{t^n}{\\sqrt n}$ tend vers $0$, et $\\|Tx_n\\|_\\infty=\\sqrt n$' : '$x_n(t)=\\frac{\\sin(n\\pi t)}{\\sqrt n}$ tend vers $0$, et $\\|Tx_n\\|=\\pi\\sqrt{n/2}$')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, k: 1 + Math.floor(12 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Direction $k$" value={etat.k} min={1} max={12} step={1} format={(x) => String(x)} onChange={(k) => change({ ...etat, k })} />,
});
