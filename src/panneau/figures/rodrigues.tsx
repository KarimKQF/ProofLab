/** Rodrigues : v tourne autour de u. Si u n'est pas unitaire, la formule quitte le cercle. */
import { Arrow3, Globe, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, base2, cross, dist3, dot3, mul3, nb, norm3, rotation, unit3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { Arc3, Cercle3, nom, Toile } from '../outils3d';

interface Etat {
  /** Longueur de u. */
  nu: number;
  theta: number;
  /** Angle entre u et v. */
  ouv: number;
}
const AXE = unit3([1, 1, 1]);
const lire = (e: Etat) => {
  const u = mul3(AXE, e.nu);
  const [e1] = base2(AXE);
  const v = add3(mul3(AXE, Math.cos(e.ouv)), e1, Math.sin(e.ouv));
  /** exp(θ û) v : rotation d'angle θ‖u‖. */
  const vrai_ = rotation(AXE, e.theta * e.nu, v);
  const uxv = cross(u, v);
  const formule = add3(add3(mul3(v, Math.cos(e.theta)), u, (1 - Math.cos(e.theta)) * dot3(u, v)), uxv, Math.sin(e.theta));
  // Formule matricielle I + sin θ û + (1 − cos θ) û², appliquée à v.
  const matrice = add3(add3(v, uxv, Math.sin(e.theta)), cross(u, uxv), 1 - Math.cos(e.theta));
  return { u, v, e1, vrai_, formule, matrice, uxv, axe: mul3(AXE, dot3(AXE, v)) };
};
const unitaire = (e: Etat) => Math.abs(e.nu - 1) < 0.02;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { u, v, vrai_, matrice, uxv, axe } = lire(etat);
  const perp = add3(v, axe, -1);
  const r = norm3(perp);
  const e1 = unit3(perp);
  const e2 = cross(AXE, e1);
  const ecart = dist3(vrai_, matrice) > 0.02;
  return (
    <Toile
      label={`Rotation de v autour de u d'angle ${etat.theta.toFixed(2)} ; longueur de u ${etat.nu.toFixed(2)}.`}
      camera={[3, -1.7, 1.2]}
      labels={[
        nom('u', mul3(u, 1.09), 'u', REPERE),
        nom('v', mul3(v, 1.13), 'v', OBJET),
        nom('r', mul3(vrai_, 1.15), 'exp(θû)v', RESULTAT),
        ...(ecart ? [nom('f', mul3(matrice, 1.12), 'formule', FAUX)] : []),
        ...(montre.has('double') ? [nom('uv', add3(axe, uxv, 1.12), 'u × v', AIDE)] : []),
      ]}
    >
      <Globe color={OBJET} opacity={0.1} />
      <Arrow3 a={[0, 0, 0]} b={u} color={REPERE} width={1.4} />
      <Arrow3 a={[0, 0, 0]} b={v} color={OBJET} width={1.3} />
      <Arrow3 a={[0, 0, 0]} b={vrai_} color={RESULTAT} width={1.4} />
      {ecart && <Arrow3 a={[0, 0, 0]} b={matrice} color={FAUX} width={1.4} />}
      <Cercle3 c={axe} n={AXE} r={r} color="#7b8798" width={1} />
      {r > 0.02 && <Arc3 c={axe} e1={e1} e2={e2} r={r} a1={etat.theta * etat.nu} color={RESULTAT} width={2.6} />}
      {net(montre, 'cercle') && (
        <group>
          <Segment3 a={axe} b={v} color={OBJET} width={1} dashed />
          <Segment3 a={axe} b={vrai_} color={RESULTAT} width={1} dashed />
          <Point3 p={axe} color={REPERE} size={0.035} />
        </group>
      )}
      {montre.has('double') && (
        <group>
          <Arrow3 a={axe} b={add3(axe, uxv)} color={AIDE} width={1.2} />
          <Arrow3 a={axe} b={add3(axe, cross(u, uxv))} color="#c9d1dc" width={1.2} />
        </group>
      )}
    </Toile>
  );
}

const LONG = (e: Etat) => `$\\|u\\|=${nb(e.nu)}$ : chaque produit par $u$ change aussi les longueurs`;
const ligne = (montre: string, voir?: string) => ({ montre, voir, constat: (e: Etat) => si(unitaire(e), undefined, LONG(e)) });

export default definir<Etat>({
  titre: 'une rotation autour de $u$',
  portee: 'La figure montre un vecteur $v$ à la fois. Une rotation est linéaire : il suffit de savoir ce qu’elle fait des vecteurs.',
  situations: [
    { id: 'unitaire', nom: '$\\|u\\|=1$', etat: { nu: 1, theta: 1.9, ouv: 1 }, voir: 'La pointe de $v$ décrit un cercle autour de l’axe. La formule tombe exactement dessus.' },
    { id: 'long', nom: '$\\|u\\|\\neq1$', etat: { nu: 1.35, theta: 1.9, ouv: 1 }, voir: 'L’exponentielle tourne de $\\theta\\|u\\|$ et garde les longueurs. La formule, elle, quitte le cercle.' },
  ],
  lectures: {
    'rodrigues.difficile': {
      'h-u': { montre: 'u', constat: (e) => si(unitaire(e), undefined, `$\\|u\\|=${nb(e.nu)}$`) },
      carre: ligne('double cercle', 'Multiplier deux fois par $u$ : un quart de tour, puis un autre. La composante suivant $u$ disparaît, le reste change de signe.'),
      cube: ligne('double cercle', 'Trois quarts de tour : c’est l’opposé d’un seul quart de tour.'),
      puissances: ligne('double'),
      formule: { montre: 'cercle', constat: (e) => si(unitaire(e), undefined, `les deux flèches sont à distance $${nb(dist3(lire(e).vrai_, lire(e).matrice))}$`), voir: 'Tourne $\\theta$ : la flèche orange suit le cercle.' },
      vecteur: { montre: 'cercle', constat: (e) => si(unitaire(e), `$\\|Rv\\|=${nb(norm3(lire(e).vrai_))}$`, `la formule donne un vecteur de longueur $${nb(norm3(lire(e).formule))}$ au lieu de $1$`) },
      application: { montre: 'cercle', constat: () => vrai('un tiers de tour autour de $(1,1,1)$ permute les axes') },
      fin: { montre: 'cercle', constat: (e) => si(unitaire(e), undefined, LONG(e)) },
      'x-cube': { montre: 'double', constat: () => faux('$\\widehat u^{\\,3}$ est l’opposé de $\\widehat u$, à $\\|u\\|^2$ près') },
      'x-unit': { montre: 'cercle', constat: (e) => si(unitaire(e), 'ici $u$ est unitaire', `écart $${nb(dist3(lire(e).vrai_, lire(e).matrice))}$`) },
    },
  },
  Figure,
  hasard: (r, e) => ({ nu: unitaire(e) ? 1 : 0.5 + (r() < 0.5 ? 0 : 0.7) + 0.3 * r(), theta: 0.6 + 2 * r(), ouv: 0.4 + 1.5 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Angle $\theta$" value={etat.theta} min={0} max={6.28} step={0.04} onChange={(theta) => change({ ...etat, theta })} />
      <Regle label="Longueur de $u$" value={etat.nu} min={0.4} max={1.6} step={0.05} onChange={(nu) => change({ ...etat, nu })} />
      <Regle label="Angle entre $u$ et $v$" value={etat.ouv} min={0.1} max={3} step={0.05} onChange={(ouv) => change({ ...etat, ouv })} />
    </>
  ),
});
