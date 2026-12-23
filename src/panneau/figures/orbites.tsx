/**
 * Orbite et stabilisateur : SO(3) agit sur l'espace. Une rotation g est dessinée comme un repère
 * posé au point g·x : tous les repères posés au même point forment la classe g·Gx.
 */
import { Arrow3, Globe, Point3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, base2, cross, dist3, nb, rotation, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { Cercle3, nom, sphere, Toile } from '../outils3d';

type Cas = 'sphere' | 'centre' | 'decale';
interface Etat {
  cas: Cas;
  /** g = rotation d'axe horizontal, d'angle `g`, dans la direction `dir`. */
  g: number;
  dir: number;
  /** k ∈ Gx : rotation autour de x. */
  k: number;
}
const X0: V3 = [0, 0, 1];
const DECAL: V3 = [0.55, 0, 0];
const rot = (e: Etat, v: V3): V3 => rotation([-Math.sin(e.dir), Math.cos(e.dir), 0], e.g, v);
/** g·x, et le repère transporté, après avoir d'abord appliqué k. */
function lire(e: Etat) {
  const x: V3 = e.cas === 'centre' ? [0, 0, 0] : X0;
  const agir = (v: V3) => (e.cas === 'decale' ? add3(v, DECAL) : v);
  const gx = agir(rot(e, x));
  const f = (v: V3) => rot(e, rotation([0, 0, 1], e.k, v));
  const gkx = agir(f(e.cas === 'decale' ? add3(x, DECAL, -1) : x));
  return { x, gx, gkx, a: f([1, 0, 0]), b: f([0, 1, 0]) };
}

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { x, gx, gkx, a, b } = lire(etat);
  const { cas } = etat;
  const n = cas === 'centre' ? ([0, 0, 1] as V3) : unit3(add3(gx, cas === 'decale' ? DECAL : [0, 0, 0], -1));
  const L = 0.42;
  return (
    <Toile
      label="Sphère décrite par un point x sous toutes les rotations, avec un repère au point g·x."
      camera={[2.7, 1.9, 1.9]}
      labels={[
        nom('x', add3(x, [0, 0, 1], 0.14), cas === 'centre' ? 'x = 0' : 'x', 'var(--text)'),
        ...(cas !== 'centre' ? [nom('gx', add3(gx, n, 0.16), 'g·x', RESULTAT)] : []),
        ...(cas !== 'centre' && net(montre, 'orbite') ? [nom('o', sphere(2.1, 0.2, 1.12), 'G·x', OBJET)] : []),
        ...(net(montre, 'stab') && cas !== 'centre' ? [nom('s', add3(gx, base2(n)[0], 0.62), 'g·Gx', REPERE)] : []),
      ]}
    >
      {cas !== 'centre' && (
        <group position={cas === 'decale' ? DECAL : [0, 0, 0]}>
          <Globe color={OBJET} opacity={net(montre, 'orbite') ? 0.3 : 0.1} />
        </group>
      )}
      <Point3 p={x} color="#e8eaef" size={0.055} />
      <Point3 p={gx} color={RESULTAT} size={0.06} />
      <Arrow3 a={gx} b={add3(gx, a, L)} color={AIDE} width={1.6} />
      <Arrow3 a={gx} b={add3(gx, b, L)} color="#c9d1dc" width={1.6} />
      {cas === 'centre' && <Arrow3 a={gx} b={add3(gx, cross(a, b), L)} color={RESULTAT} width={1.6} />}
      {net(montre, 'stab') && cas !== 'centre' && <Cercle3 c={gx} n={n} r={L} color={REPERE} width={2} />}
      {cas === 'decale' && dist3(gkx, gx) > 0.02 && <Point3 p={gkx} color={FAUX} size={0.055} />}
      {cas === 'decale' && <Arrow3 a={x} b={add3(x, DECAL)} color={FAUX} width={1.2} />}
    </Toile>
  );
}

const action = (e: Etat) => e.cas !== 'decale';
const NON = 'l’élément neutre déplace $x$ : ce n’est pas une action';
const l = (montre: string, voir?: string) => ({ montre, voir, constat: (e: Etat) => si(action(e), undefined, NON) });

export default definir<Etat>({
  titre: 'les rotations agissent sur l’espace',
  portee: 'La figure montre $G=SO(3)$ agissant sur $\\mathbb R^3$, où tout point est fermé.',
  situations: [
    { id: 'sphere', nom: '$x\\neq0$', etat: { cas: 'sphere', g: 1.15, dir: 0.5, k: 0.4 }, voir: 'L’orbite de $x$ est une sphère. Au-dessus de chaque point $g\\cdot x$, il reste un cercle de rotations possibles.' },
    { id: 'centre', nom: '$x=0$', etat: { cas: 'centre', g: 1.15, dir: 0.5, k: 0.4 }, voir: 'Toutes les rotations fixent $0$ : l’orbite est un point et le stabilisateur est le groupe entier.' },
    { id: 'decale', nom: 'Pas une action', etat: { cas: 'decale', g: 1.15, dir: 0.5, k: 1.4 }, voir: 'Ici on pose $g\\cdot y=gy+c$. L’élément neutre bouge déjà $x$ : deux rotations de la même classe n’envoient plus $x$ au même endroit.' },
  ],
  lectures: {
    'orbite-stabilisateur.intermediaire': {
      'h-action': { montre: 'orbite', constat: (e) => si(action(e), undefined, '$e\\cdot x=x+c\\neq x$') },
      'h-sep': { constat: () => vrai('dans $\\mathbb R^3$, un point est fermé'), horsFigure: 'Il faudrait un espace où un point n’est pas fermé, par exemple le quotient d’un tore par une droite qui le remplit : le stabilisateur peut alors ne pas être fermé.' },
      'sous-groupe': { montre: 'stab', constat: (e) => si(action(e), e.cas === 'centre' ? '$G_x=SO(3)$' : '$G_x$ : les rotations d’axe $x$', '$e\\notin G_x$'), voir: 'Tourner autour de $x$ ne bouge pas $x$, et on peut enchaîner ces rotations.' },
      ferme: { montre: 'stab', constat: () => vrai() },
      equiv: l('stab orbite', 'Change $k$ : le repère tourne sur place, le point $g\\cdot x$ ne bouge pas.'),
      defini: { montre: 'stab', constat: (e) => { const { gx, gkx } = lire(e); return si(action(e), 'tous les repères du cercle sont posés au même point', `$gk\\cdot x$ est à distance $${nb(Math.max(dist3(gx, gkx), 0.01))}$ de $g\\cdot x$`); }, voir: 'Choisir un autre représentant $gk$ de la classe, c’est tourner le repère.' },
      inj: l('stab orbite', 'Deux points différents portent deux cercles sans repère commun.'),
      surj: { montre: 'orbite', constat: () => vrai('par définition de l’orbite') },
      fin: l('stab orbite', 'Une classe pour chaque point de l’orbite.'),
      'x-distingue': {
        montre: 'stab orbite',
        constat: (e) => (e.cas === 'centre' ? vrai('ici $G_x$ est le groupe entier') : faux('$gG_xg^{-1}$ est l’ensemble des rotations d’axe $g\\cdot x$ : ce n’est pas $G_x$')),
        voir: 'Une sphère n’a pas de structure de groupe topologique : il n’y a pas de façon continue de multiplier ses points.',
      },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, g: 0.5 + 2 * r(), dir: 6.28 * r(), k: 0.5 + 5 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Angle de $g$" value={etat.g} min={0} max={3.14} step={0.04} onChange={(g) => change({ ...etat, g })} />
      <Regle label="Direction de $g$" value={etat.dir} min={0} max={6.28} step={0.04} onChange={(dir) => change({ ...etat, dir })} />
      <Regle label="$k\in G_x$ : tour sur place" value={etat.k} min={0} max={6.28} step={0.04} onChange={(k) => change({ ...etat, k })} />
    </>
  ),
});
