/**
 * De un λ₀ à tous les λ > 0 : autour de chaque λ où λ − A est surjectif, tout un disque de rayon λ
 * convient aussi. Les disques touchent l'axe imaginaire en 0 et grandissent ; de proche en proche
 * ils recouvrent la demi-droite. Sans premier λ₀, rien ne démarre.
 */
import { Circle, Dot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb } from '../geometrie';
import { AxesComplexes, Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

interface Etat { vide: boolean; l0: number; pas: number }
/** Centres successifs : on repart de 1,7 fois le précédent, encore dans son disque. */
const centres = (e: Etat) => Array.from({ length: e.pas + 1 }, (_, i) => e.l0 * 1.7 ** i);
const portee = (e: Etat) => 2 * centres(e).at(-1)!;
const SPECTRE = [[-0.5, 0.9], [-0.5, -0.9], [-1.1, 0.35], [-1.1, -0.35], [-1.6, 1.3], [-1.6, -1.3], [-0.15, 0]] as const;
const W = 6.4;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { vide } = etat;
  const c = centres(etat);
  const fin = Math.min(W, portee(etat));
  return (
    <Pile>
      <Graphe x={[-2, W]} y={[-2.15, 2.35]} hauteur={332} titre="plan complexe" label={vide ? 'Demi-droite positive sans aucun point de départ.' : `Disques successifs à partir de lambda zéro = ${etat.l0.toFixed(2)}.`}>
        <Partie montre={montre} cles="demi-plan"><Poly points={[[-2, -2.15], [0, -2.15], [0, 2.35], [-2, 2.35]]} fill={FAUX} opacity={0.07} /></Partie>
        <AxesComplexes x={[-2, W]} y={[-2.15, 2.35]} />
        {!vide && <Partie montre={montre} cles="disques">{c.map((l, i) => <Circle key={i} c={[l, 0]} r={l} color={i === c.length - 1 ? OBJET : AIDE} width={i === c.length - 1 ? 2.4 : 1.4} fill={(i === c.length - 1 ? OBJET : AIDE) + '1c'} />)}</Partie>}
        {!vide && SPECTRE.map(([x, y]) => <Dot key={`${x}${y}`} x={x} y={y} r={4} color={FAUX} />)}
        <Nom montre={montre} cle="demi-plan" x={-1.95} y={-2.15} dx={4} dy={-8} text={vide ? 'tout le plan est dans le spectre' : 'spectre'} color={FAUX} size={14.5} />
        <Partie montre={montre} cles="lambda">
          <Segment a={[0, 0]} b={[W, 0]} color={vide ? FAUX : 'var(--line-strong)'} width={vide ? 4 : 2} dash={vide ? '4 6' : undefined} />
          {!vide && <Segment a={[0, 0]} b={[fin, 0]} color={RESULTAT} width={5} />}
        </Partie>
        {!vide && c.map((l, i) => l < W && <g key={i}><Dot x={l} y={0} r={i === 0 ? 7 : 4.5} color={i === 0 ? RESULTAT : OBJET} /></g>)}
        {!vide && <Nom montre={montre} cle="depart lambda" x={c[0]!} y={0} dy={25} anchor="middle" text="λ₀" color={RESULTAT} size={18} />}
      </Graphe>
      <Constat>{vide ? '$\\Lambda$ est vide : il n’y a aucun disque pour commencer.' : `En ${etat.pas} pas, on a atteint tous les $\\lambda$ entre $0$ et $${nb(portee(etat), 1)}$.`}</Constat>
    </Pile>
  );
}

export default definir<Etat>({
  titre: 'de proche en proche, disque après disque',
  portee: 'Les points rouges sont un spectre d’exemple. Ce que montre la figure, ce sont les rayons : ils ne rétrécissent pas, parce que la borne $\\frac1\\lambda$ est la même partout.',
  situations: [
    { id: 'surjectif', nom: 'Un $\\lambda_0$ convient', etat: { vide: false, l0: 0.6, pas: 2 }, voir: 'Le disque de centre $\\lambda$ et de rayon $\\lambda$ est entièrement dans l’ensemble résolvant. On repart d’un point plus à droite, et on recommence.' },
    { id: 'vide', nom: 'Aucun $\\lambda_0$', etat: { vide: true, l0: 0.6, pas: 0 }, voir: '$Bu=u\'$ sur $H^1_0(]0,1[)$ est dissipatif, mais l’image de $\\lambda I-B$ est toujours un hyperplan : $\\Lambda$ est vide.' },
  ],
  lectures: {
    'lumer-phillips.intermediaire:variante': {
      'h-A': { montre: 'demi-plan', constat: () => vrai() },
      'h-min': { montre: 'disques', constat: () => vrai() },
      'h-surj': { montre: 'depart', constat: (e) => si(!e.vide, `ici $\\lambda_0=${nb(e.l0)}$`, 'pour $f=1$, l’équation $\\lambda u-u\'=f$ n’a pas de solution nulle aux deux bouts') },
      'd-L': { montre: 'lambda', constat: () => vrai() },
      nonvide: { montre: 'depart', constat: (e) => si(!e.vide, undefined, '$\\Lambda=\\emptyset$') },
      inv: { montre: 'depart', constat: (e) => vrai(e.vide ? '$\\Lambda$ est vide : rien à vérifier' : undefined) },
      ferme: { constat: () => vrai() },
      ouvert: { montre: 'disques', constat: (e) => vrai(e.vide ? '$\\Lambda$ est vide : rien à vérifier' : 'le disque de centre $\\lambda$ a pour rayon $\\lambda$'), voir: 'Le rayon est l’inverse de la borne : $\\frac1{1/\\lambda}=\\lambda$.' },
      'ferme-L': { montre: 'disques lambda', constat: (e) => vrai(e.vide ? 'l’ensemble vide est fermé' : 'près d’un point limite, les rayons ne tendent pas vers $0$') },
      tout: { montre: 'lambda disques', constat: (e) => si(!e.vide, `en $${e.pas}$ pas on atteint $${nb(portee(e), 1)}$ ; chaque pas multiplie par $1{,}7$`, '$\\Lambda=\\emptyset$'), voir: 'Ajoute des pas : la portion orange avance sans limite.' },
      fin: { montre: 'lambda', constat: (e) => si(!e.vide, undefined, 'aucun $\\lambda>0$ n’est dans l’ensemble résolvant') },
      'x-ouvert-seul': { horsFigure: 'Pour un opérateur dissipatif, $\\Lambda$ est vide ou égal à $]0,+\\infty[$ : la conclusion serait vraie ici, mais pas pour cette raison. L’intervalle $]0,1[$ est ouvert, non vide, et n’est pas $]0,+\\infty[$.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, l0: 0.3 + 0.8 * r(), pas: e.vide ? 0 : Math.floor(5 * r()) }),
  Reglages: ({ etat, change }) => (etat.vide ? null : (
    <>
      <Regle label="$\lambda_0$" value={etat.l0} min={0.15} max={1.5} step={0.05} onChange={(l0) => change({ ...etat, l0 })} />
      <Regle label="Nombre de pas" value={etat.pas} min={0} max={6} step={1} format={(x) => String(x)} onChange={(pas) => change({ ...etat, pas })} />
    </>
  )),
});
