/**
 * Interpolation entre H^{s0} et H^{s1} : le logarithme de la norme est une fonction convexe de
 * l'indice, donc sous sa corde. L'inégalité de Hölder est ce « sous la corde ».
 */
import { nb } from '../geometrie';
import { corde, indice, Interpolation, L, type Vue } from '../interpolation';
import { Regle } from '../outils';
import { definir, faux, si, vrai } from '../types';

type Etat = Vue;
const bon = (e: Etat) => e.theta > 0 && e.theta < 1;
const n = (l: number) => nb(Math.exp(l / 2));
/** θ pour lequel échanger les poids donne une borne trop basse. */
const essai = (e: Etat) => (e.theta > 0.55 && e.theta < 1 ? e.theta : 0.75);

export default definir<Etat>({
  titre: 'une courbe toujours sous sa corde',
  portee: 'Le dessin est en dimension $1$, pour des $|\\hat u|^2$ faits d’une ou deux bosses. Il montre l’inégalité sur ces exemples ; Hölder la donne pour tous.',
  situations: [
    { id: 'interieur', nom: '$0<\\theta<1$', etat: { homogene: false, c: 0.12, s0: 0, s1: 2, theta: 0.6 }, voir: 'En bas, $\\ln\\|u\\|^2_{H^\\sigma}$ en fonction de $\\sigma$. La courbe reste sous la corde ; le trait violet est ce que Hölder laisse de marge.' },
    { id: 'une', nom: 'Une seule fréquence', etat: { homogene: false, c: -1, s0: 0, s1: 2, theta: 0.6 }, voir: 'Si toute la norme est portée par une seule valeur de $|\\xi|$, la courbe est une droite : l’inégalité devient une égalité.' },
    { id: 'bord', nom: '$\\theta=1$', etat: { homogene: false, c: 0.12, s0: 0, s1: 2, theta: 1 }, voir: 'Au bout de la corde, les deux membres sont égaux. L’argument de Hölder, lui, ne s’écrit plus : un des exposants n’existe pas.' },
  ],
  lectures: {
    'dualite-interpolation.intermediaire': {
      'h-u': { montre: 'courbe', constat: (e) => vrai(`$s_0=${nb(e.s0)}$, $s_1=${nb(e.s1)}$, $\\theta=${nb(e.theta)}$, donc $s_\\theta=${nb(indice(e))}$`) },
      'd-w': { montre: 'poids', constat: () => vrai(), voir: 'Plus $\\sigma$ est grand, plus le poids favorise les hautes fréquences : la bosse de droite prend le dessus.' },
      'h-theta': { montre: 'corde', constat: (e) => si(bon(e), undefined, `$\\theta=${nb(e.theta)}$`) },
      'e-split': { montre: 'poids', constat: () => vrai('fréquence par fréquence : la courbe orange est une moyenne géométrique des deux autres') },
      'e-conj': { constat: (e) => si(bon(e), undefined, `pour $\\theta=${nb(e.theta)}$, l’un des deux exposants n’existe pas`), horsFigure: 'Aux deux extrémités, la conclusion reste vraie : les deux membres sont égaux. C’est l’argument qui ne s’écrit plus, et la preuve traite ces cas à part.' },
      'e-holder': { montre: 'corde', constat: (e) => vrai(`$${nb(Math.exp(L(e, indice(e))))}\\le${nb(Math.exp(corde(e)))}$`), voir: 'Passe au logarithme : l’inégalité dit que le point orange est sous la corde.' },
      'e-racine': { montre: 'corde courbe', constat: (e) => (bon(e) ? vrai(`$${n(L(e, indice(e)))}\\le${n(corde(e))}$`) : null) },
      'c-limites': { montre: 'corde', constat: () => vrai('la corde et la courbe ont les mêmes extrémités') },
      fin: { montre: 'corde courbe', constat: (e) => vrai(`$${n(L(e, indice(e)))}\\le${n(corde(e))}$`), voir: 'Déplace $\\theta$ d’un bout à l’autre : le point orange ne traverse jamais la corde.' },
      'x-swap': { montre: 'echange', constat: (e) => { const t = essai(e); const d = t * L(e, e.s0) + (1 - t) * L(e, e.s1); return L(e, indice(e, t)) > d ? faux(`pour $\\theta=${nb(t)}$ : à gauche $${n(L(e, indice(e, t)))}$, à droite $${n(d)}$`) : null; } },
      'x-cvx': { montre: 'moyenne', constat: (e) => (bon(e) ? faux(`à gauche $${nb(Math.exp(L(e, indice(e))))}$, à droite $${nb((1 - e.theta) * Math.exp(L(e, e.s0)) + e.theta * Math.exp(L(e, e.s1)))}$`) : null) },
      'x-fini': { constat: (e) => (bon(e) ? null : faux(`pour $\\theta=${nb(e.theta)}$, l’un des deux demande de diviser par $0$`)) },
    },
  },
  Figure: ({ etat, montre }) => <Interpolation v={etat} noms={['s₀', 's(θ)', 's₁']} montre={montre} />,
  hasard: (r, e) => ({ ...e, c: e.c < 0 ? -1 : 0.03 + 0.6 * r(), s0: -1 + 1.5 * r(), s1: 1 + 1.2 * r(), theta: bon(e) ? 0.15 + 0.7 * r() : e.theta }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\theta$" value={etat.theta} min={0} max={1} step={0.05} onChange={(theta) => change({ ...etat, theta: Math.round(theta * 100) / 100 })} />
      {etat.c >= 0 && <Regle label="Poids de la bosse haute" value={etat.c} min={0} max={1} step={0.02} onChange={(c) => change({ ...etat, c })} />}
    </>
  ),
});
