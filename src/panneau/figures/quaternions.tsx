/**
 * Quaternions unitaires et rotations : à gauche, l'effet de p(q) sur les axes i, j, k ; à droite,
 * le cercle des quaternions cos β + u sin β. La rotation tourne deux fois plus que q.
 */
import { Arrow3, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, mul3, nb, rotation, unit3, type V3 } from '../geometrie';
import { AIDE, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { Arc3, nom, Toile } from '../outils3d';

interface Etat {
  /** q = cos β + u sin β ; p(q) est la rotation d'axe u et d'angle 2β. */
  beta: number;
  /** Inclinaison de l'axe u : 0 donne u = i. */
  inc: number;
}
const axe = (e: Etat): V3 => unit3([Math.cos(e.inc), Math.sin(e.inc) * 0.55, Math.sin(e.inc) * 0.84]);
const reel = (e: Etat) => Math.abs(Math.sin(e.beta)) < 1e-6;
const selonI = (e: Etat) => Math.abs(e.inc) < 1e-6;
const G: V3 = [0, -1.3, 0];
const D: V3 = [0, 1.35, 0];

function Figure({ etat }: { etat: Etat; montre: ReadonlySet<string> }) {
  const u = axe(etat);
  const R = (v: V3) => rotation(u, 2 * etat.beta, v);
  const axes: [string, V3, string][] = [['i', [1, 0, 0], OBJET], ['j', [0, 1, 0], AIDE], ['k', [0, 0, 1], REPERE]];
  const q: V3 = [0, Math.sin(etat.beta), Math.cos(etat.beta)];
  return (
    <Toile
      label={`Quaternion d'angle ${etat.beta.toFixed(2)} et rotation d'angle ${(2 * etat.beta).toFixed(2)}.`}
      large={1.75} camera={[4.3, 0.5, 1.3]}
      labels={[
        ...axes.map(([n, v, c]) => nom(n, add3(G, R(v), 1.17), `p(q)${n}`, c)),
        nom('un', add3(D, [0, 0, 1.17]), !reel(etat) ? '1' : q[2] > 0 ? 'q = 1' : '−q = 1', 'var(--text)'),
        nom('mun', add3(D, [0, 0, -1.17]), !reel(etat) ? '−1' : q[2] > 0 ? '−q = −1' : 'q = −1', 'var(--text)'),
        nom('u', add3(D, [0, 1.17, 0]), 'u', 'var(--text-2)'),
        ...(reel(etat) ? [] : [nom('q', add3(D, q, 1.2), 'q', RESULTAT), nom('mq', add3(D, q, -1.2), '−q', RESULTAT)]),
      ]}
    >
      {axes.map(([n, v, c]) => (
        <group key={n}>
          <Segment3 a={G} b={add3(G, v)} color="#596474" width={0.7} />
          <Arrow3 a={G} b={add3(G, R(v))} color={c} width={1.4} />
        </group>
      ))}
      <Segment3 a={add3(G, u, -1.15)} b={add3(G, u, 1.15)} color={RESULTAT} width={0.9} dashed />
      <Arc3 c={D} e1={[0, 0, 1]} e2={[0, 1, 0]} r={1} color="#7b8798" width={1} />
      {etat.beta > 0.02 && <Arc3 c={D} e1={[0, 0, 1]} e2={[0, 1, 0]} r={1} a1={etat.beta} color={RESULTAT} width={2.6} />}
      <Polyline3 points={[add3(D, q, -1), add3(D, q)]} color="#7b8798" width={0.7} />
      <Point3 p={add3(D, [0, 0, 1])} color="#e8eaef" size={0.05} />
      <Point3 p={add3(D, [0, 0, -1])} color="#e8eaef" size={0.05} />
      <Point3 p={add3(D, q)} color={RESULTAT} size={0.075} />
      <Point3 p={add3(D, q, -1)} color={RESULTAT} size={0.05} />
      <Point3 p={add3(G, mul3(u, 0))} color="#e8eaef" size={0.035} />
    </Toile>
  );
}

const TOUR = (e: Etat) => `$p(q)$ tourne de $${nb((360 * e.beta) / Math.PI, 0)}^\\circ$`;

export default definir<Etat>({
  titre: 'un quaternion $q$ et sa rotation $p(q)$',
  portee: 'La sphère $S^3$ est de dimension $3$ dans un espace de dimension $4$ : on n’en dessine qu’un cercle, celui des $\\cos\\beta+u\\sin\\beta$.',
  situations: [
    { id: 'un', nom: '$q=1$', etat: { beta: 0, inc: 0.9 }, voir: 'La rotation est l’identité.' },
    { id: 'moins-un', nom: '$q=-1$', etat: { beta: Math.PI, inc: 0.9 }, voir: 'La rotation a fait un tour complet : c’est encore l’identité, alors que $q=-1$.' },
    { id: 'suivant-i', nom: '$q=\\frac{1+i}{\\sqrt2}$', etat: { beta: Math.PI / 4, inc: 0 }, voir: '$q$ commute avec $i$, sans être réel : la rotation laisse l’axe $i$ fixe et déplace $j$ et $k$.' },
    { id: 'quelconque', nom: '$q$ quelconque', etat: { beta: 0.8, inc: 0.9 }, voir: '$q$ ne commute ni avec $i$, ni avec $j$, ni avec $k$ : aucun des trois axes n’est fixe.' },
  ],
  lectures: {
    'revetement-su2.intermediaire': {
      'h-p': { constat: () => vrai() },
      'h-noyau': { constat: (e) => si(reel(e), 'les trois axes sont à leur place', TOUR(e)) },
      commute: { constat: (e) => si(reel(e), undefined, selonI(e) ? '$qi=iq$, mais $qj\\neq jq$' : '$qi\\neq iq$'), voir: '$p(q)=I$ veut dire $qvq^{-1}=v$ pour les trois axes, donc $qv=vq$.' },
      coef: { constat: () => vrai() },
      reel: { constat: (e) => si(reel(e), Math.cos(e.beta) > 0 ? '$q=1$' : '$q=-1$', `partie imaginaire de longueur $${nb(Math.abs(Math.sin(e.beta)))}$`), voir: 'Sur le cercle de droite, être réel, c’est être en haut ou en bas.' },
      noyau: { constat: () => vrai() },
      surj: { constat: () => vrai(TOUR({ beta: 0.25 * Math.PI, inc: 0 }).replace('$p(q)$ tourne', 'par exemple, $\\beta=45^\\circ$ : $p(q)$ tourne')), voir: 'Quand $q$ avance de $\\beta$, la rotation avance de $2\\beta$.' },
      deux: { constat: () => vrai('$q$ et $-q$ donnent les mêmes axes'), voir: 'Les deux points opposés du cercle ont la même image à gauche.' },
      fin: { constat: () => vrai() },
      'x-injectif': { constat: () => faux('$q$ et $-q$ sont différents et donnent la même rotation') },
      'x-commute-i': { constat: (e) => si(!(selonI(e) && !reel(e)), reel(e) ? 'ici $q$ est réel' : 'ici $qi\\neq iq$', 'ici $qi=iq$, et $q$ n’est pas réel') },
    },
  },
  Figure,
  hasard: (r, e) => (reel(e) ? { ...e, inc: 0.3 + r() } : selonI(e) ? { ...e, beta: 0.3 + 2.4 * r() } : { beta: 0.3 + 2.4 * r(), inc: 0.3 + r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Angle $\beta$ de $q$" value={etat.beta} min={0} max={6.28} step={0.02} onChange={(b) => change({ ...etat, beta: Math.abs(b - Math.PI) < 0.03 ? Math.PI : b > 6.26 ? 2 * Math.PI : b })} />
      <Regle label="Inclinaison de l’axe $u$" value={etat.inc} min={0} max={1.57} step={0.03} onChange={(inc) => change({ ...etat, inc })} />
    </>
  ),
});
