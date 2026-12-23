/**
 * Interpolation homogène : dilater u fait pencher la courbe σ ↦ ln ‖|ξ|^σ û‖² sans changer
 * l'écart à la corde. C'est ce qui rend ‖u'‖² ≤ ‖u‖·‖u''‖ insensible aux unités.
 */
import { nb } from '../geometrie';
import { corde, indice, Interpolation, L, type Vue } from '../interpolation';
import { Regle } from '../outils';
import { definir, faux, si, vrai } from '../types';

type Etat = Vue & { dil: number };
const bon = (e: Etat) => e.theta > 0 && e.theta < 1;
const n = (l: number) => nb(Math.exp(l / 2));
const essais = [0.75, 0.25];

export default definir<Etat>({
  titre: 'dilater penche la courbe, sans toucher à l’écart',
  portee: 'Le dessin est en dimension $1$, pour des $|\\hat u|^2$ faits d’une ou deux bosses. Dilater $u$ déplace ces bosses ; l’inégalité ne le voit pas.',
  situations: [
    { id: 'interieur', nom: '$0<\\theta<1$', etat: { homogene: true, c: 0.12, s0: 0, s1: 2, theta: 0.5, dil: 0 }, voir: 'Change la dilatation : la courbe et la corde penchent ensemble, et l’écart violet ne bouge pas.' },
    { id: 'une', nom: 'Une seule fréquence', etat: { homogene: true, c: -1, s0: 0, s1: 2, theta: 0.5, dil: 0 }, voir: 'La courbe est une droite : l’égalité a lieu. Une fonction de $L^2$ non nulle ne fait que s’en approcher.' },
    { id: 'bord', nom: '$\\theta=1$', etat: { homogene: true, c: 0.12, s0: 0, s1: 2, theta: 1, dil: 0 }, voir: 'Au bout de la corde, les deux membres sont égaux, et l’un des exposants de Hölder n’existe plus.' },
  ],
  lectures: {
    'dualite-interpolation.intermediaire:variante': {
      'h-u': { montre: 'courbe', constat: (e) => si(bon(e), `$a=${nb(e.s0)}$, $b=${nb(e.s1)}$, $c=${nb(indice(e))}$`, `$\\theta=${nb(e.theta)}$ n’est pas dans $]0,1[$`) },
      'e-split': { montre: 'poids', constat: () => vrai('fréquence par fréquence') },
      'e-conj': { constat: (e) => si(bon(e), undefined, `pour $\\theta=${nb(e.theta)}$, l’un des deux n’est pas défini`), horsFigure: 'Aux deux extrémités, l’inégalité est une égalité : seule l’écriture de l’argument tombe.' },
      'e-holder': { montre: 'corde', constat: (e) => vrai(`$${nb(Math.exp(L(e, indice(e))))}\\le${nb(Math.exp(corde(e)))}$`), voir: 'Le point orange est sous la corde.' },
      'e-racine': { montre: 'corde courbe', constat: (e) => vrai(`$${n(L(e, indice(e)))}\\le${n(corde(e))}$`) },
      'e-gn': { montre: 'courbe corde', constat: (e) => vrai(`ici $\\|u'\\|=${n(L(e, 1))}$ et $\\|u\\|^{1/2}\\|u''\\|^{1/2}=${n((L(e, 0) + L(e, 2)) / 2)}$`), voir: 'C’est le cas $a=0$, $b=2$, au milieu de la corde.' },
      fin: { montre: 'corde courbe', constat: () => vrai() },
      'x-swap': { montre: 'echange', constat: (e) => { const t = essais.find((q) => L(e, indice(e, q)) > q * L(e, e.s0) + (1 - q) * L(e, e.s1)); return t ? faux(`pour $\\theta=${nb(t)}$ : à gauche $${n(L(e, indice(e, t)))}$, à droite $${n(t * L(e, e.s0) + (1 - t) * L(e, e.s1))}$`) : null; } },
      'x-somme': { montre: 'moyenne', constat: (e) => (bon(e) ? faux(`à gauche $${nb(Math.exp(L(e, indice(e))))}$, à droite $${nb((1 - e.theta) * Math.exp(L(e, e.s0)) + e.theta * Math.exp(L(e, e.s1)))}$`) : null) },
    },
  },
  Figure: ({ etat, montre }) => <Interpolation v={etat} noms={['a', 'c', 'b']} montre={montre} />,
  hasard: (r, e) => ({ ...e, c: e.c < 0 ? -1 : 0.03 + 0.6 * r(), s0: r(), s1: 1.4 + 0.8 * r(), theta: bon(e) ? 0.15 + 0.7 * r() : e.theta, dil: -0.3 + 0.7 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\theta$" value={etat.theta} min={0} max={1} step={0.05} onChange={(theta) => change({ ...etat, theta: Math.round(theta * 100) / 100 })} />
      <Regle label="Dilatation de $\hat u$" value={Math.exp(etat.dil)} min={0.5} max={1.6} step={0.05} onChange={(l) => change({ ...etat, dil: Math.log(l) })} />
    </>
  ),
});
