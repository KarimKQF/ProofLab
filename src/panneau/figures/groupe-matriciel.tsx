/**
 * Algèbre de Lie d'un groupe de rotations : A et B sont vus comme des axes a et b. Quand t varie,
 * Q(t) B Q(t)⁻¹ a pour axe b tourné autour de a : sa dérivée en 0 est le crochet, d'axe a × b.
 * Les rotations d'axe horizontal ne forment pas un groupe : le crochet sort de leur plan tangent.
 */
import { Arrow3, Globe, ParamSurface, Point3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, cross, dot3, mul3, nb, norm3, rotation, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { Cercle3, nom, Toile } from '../outils3d';

interface Etat {
  groupe: boolean;
  /** Angle entre a et b. */
  ouv: number;
  t: number;
}
const lire = (e: Etat) => {
  const a: V3 = e.groupe ? unit3([0.35, 0.1, 1]) : [1, 0, 0];
  const ortho: V3 = e.groupe ? unit3([1, 0.4, -0.39]) : [0, 1, 0];
  const b = add3(mul3(a, Math.cos(e.ouv)), ortho, Math.sin(e.ouv));
  return { a, b, qb: rotation(a, e.t, b), ab: cross(a, b) };
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { a, b, qb, ab } = lire(etat);
  const centre = mul3(a, dot3(a, b));
  const dehors = !etat.groupe && Math.abs(qb[2]) > 0.02;
  return (
    <Toile
      label={`Axes a et b, axe tourné et axe du crochet ; ${etat.groupe ? 'toutes les rotations' : 'rotations d’axe horizontal'}.`}
      camera={[2.6, 2, 1.5]}
      labels={[
        nom('a', mul3(a, 1.14), 'A', REPERE),
        nom('b', mul3(b, 1.14), 'B', OBJET),
        ...(net(montre, 'conj') ? [nom('q', add3(mul3(qb, 1.1), [0, 0, -0.26]), 'QBQ⁻¹', dehors ? FAUX : AIDE)] : []),
        ...(net(montre, 'crochet') && norm3(ab) > 0.1 ? [nom('c', mul3(ab, 1.16), '[A,B]', etat.groupe ? RESULTAT : FAUX)] : []),
        ...(!etat.groupe ? [nom('g', [-0.95, 0.75, 0.06], '𝔤', OBJET)] : []),
      ]}
    >
      {etat.groupe ? <Globe color={OBJET} opacity={0.12} /> : <ParamSurface f={(r, t) => [r * Math.cos(t), r * Math.sin(t), 0]} u={[0, 1.25, 1]} v={[0, 2 * Math.PI, 48]} color={OBJET} opacity={net(montre, 'g') ? 0.32 : 0.16} />}
      <Arrow3 a={[0, 0, 0]} b={a} color={REPERE} width={1.4} />
      <Arrow3 a={[0, 0, 0]} b={b} color={OBJET} width={1.4} />
      {net(montre, 'conj') && (
        <group>
          <Cercle3 c={centre} n={a} r={Math.max(0.001, norm3(add3(b, centre, -1)))} color={etat.groupe ? AIDE : FAUX} width={1.3} />
          <Arrow3 a={[0, 0, 0]} b={qb} color={dehors ? FAUX : AIDE} width={1.3} />
          <Point3 p={qb} color={dehors ? FAUX : AIDE} size={0.04} />
        </group>
      )}
      {net(montre, 'crochet') && norm3(ab) > 0.03 && (
        <group>
          <Arrow3 a={b} b={add3(b, ab, 0.7)} color={RESULTAT} width={1.1} />
          <Arrow3 a={[0, 0, 0]} b={ab} color={etat.groupe ? RESULTAT : FAUX} width={1.5} />
        </group>
      )}
    </Toile>
  );
}

const HORS = 'deux rotations d’axe horizontal se composent en une rotation d’axe incliné';
const alignes = (e: Etat) => Math.abs(Math.sin(e.ouv)) < 1e-6;

export default definir<Etat>({
  titre: 'des rotations infinitésimales',
  portee: 'La figure montre des rotations de $\\mathbb R^3$ : une matrice antisymétrique y est dessinée par son axe.',
  situations: [
    { id: 'so3', nom: 'Toutes les rotations', etat: { groupe: true, ouv: 1.1, t: 0.9 }, voir: 'L’espace tangent est l’ensemble de tous les axes. $Q(t)BQ(t)^{-1}$ y décrit un cercle, et sa dérivée est le crochet.' },
    { id: 'horizontal', nom: 'Axes horizontaux seulement', etat: { groupe: false, ouv: 1.1, t: 0.9 }, voir: 'Ces rotations forment une surface, pas un groupe. Le crochet de deux axes horizontaux est vertical : il sort du plan tangent.' },
  ],
  lectures: {
    'demonstration:algebre-lie-matricielle': {
      'h-groupe': { montre: 'g', constat: (e) => si(e.groupe, undefined, HORS) },
      'd-g': { montre: 'g', constat: (e) => vrai(e.groupe ? '$\\mathfrak g$ : tous les axes' : 'l’espace tangent est le plan horizontal') },
      sev: { montre: 'g', constat: () => vrai() },
      soit: { montre: 'a', constat: () => vrai() },
      conj: { montre: 'conj g', constat: (e) => { const z = lire(e).qb[2]; return e.groupe ? vrai('l’axe tourné est encore un axe') : faux(Math.abs(z) > 0.02 ? `l’axe tourné sort du plan, à la hauteur $${nb(z)}$` : 'il sort du plan dès que $t$ varie'); }, voir: 'Fais varier $t$ : l’axe de $B$ tourne autour de celui de $A$.' },
      inverse: { montre: 'a', constat: () => vrai('tourner à l’envers : l’axe change de sens') },
      deriv: { montre: 'conj crochet', constat: (e) => vrai(`$\\|a\\times b\\|=${nb(norm3(lire(e).ab))}$`), voir: 'La flèche tangente au cercle, au bout de $B$, est $a\\times b$ : c’est l’axe de $AB-BA$.' },
      ferme: { montre: 'g', constat: () => vrai('un sous-espace de dimension finie est fermé') },
      crochet: { montre: 'crochet g', constat: (e) => si(e.groupe || alignes(e), undefined, 'l’axe de $[A,B]$ est vertical, hors du plan $\\mathfrak g$') },
      algebre: { montre: 'crochet', constat: () => vrai('identités du commutateur') },
      fin: { montre: 'crochet g', constat: (e) => si(e.groupe, undefined, '$\\mathfrak g$ n’est pas stable par le crochet') },
      'x-produit': {
        montre: 'a',
        constat: (e) => {
          const { a, b } = lire(e);
          // Partie symétrique de ÂB̂ = b aᵀ − (a·b) I : elle ne s'annule que si a ou b est nul.
          let s = 0;
          for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += ((b[i]! * a[j]! + a[i]! * b[j]!) / 2 - (i === j ? dot3(a, b) : 0)) ** 2;
          return faux(`la partie symétrique de $AB$ a pour norme $${nb(Math.sqrt(s))}$, donc $AB$ n’est pas antisymétrique`);
        },
      },
      'x-tangent-produit': { montre: 'a', constat: () => faux('la dérivée en $0$ est $A+B$ : on dérive un produit') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, ouv: 0.5 + 1.9 * r(), t: 0.3 + 2.6 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Temps $t$ de $Q(t)$" value={etat.t} min={0} max={6.28} step={0.04} onChange={(t) => change({ ...etat, t })} />
      <Regle label="Angle entre $A$ et $B$" value={etat.ouv} min={0.2} max={2.9} step={0.05} onChange={(ouv) => change({ ...etat, ouv })} />
    </>
  ),
});
