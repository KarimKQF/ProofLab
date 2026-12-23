/**
 * Théorème de Riesz dans l'espace à trois dimensions : une forme linéaire, ses plans de niveau
 * parallèles, son noyau F et la décomposition d'un vecteur v suivant F et z.
 * Sans linéarité, on prend ℓ(v) = |⟨v, a⟩| : même noyau, mais ℓ(−v) ne vaut plus −ℓ(v).
 */
import { Arrow3, Plane3, Segment3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, base2, dot3, mul3, nb, norm3, sub3, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';

interface Etat {
  lineaire: boolean;
  /** Représentant (cas linéaire) ; vecteur a de la forme |⟨·, a⟩| sinon. */
  w: V3;
  /** v = direction dans F (angle) et hauteur au-dessus de F. */
  tour: number;
  haut: number;
  /** Longueur du vecteur z choisi dans F⊥. */
  z: number;
}

const ell = (e: Etat, v: V3): number => (e.lineaire ? dot3(v, e.w) : Math.abs(dot3(v, e.w)));
const vecteurs = (e: Etat) => {
  const u = unit3(e.w);
  const [e1, e2] = base2(u);
  const v = add3(add3(mul3(e1, 1.35 * Math.cos(e.tour)), e2, 1.35 * Math.sin(e.tour)), u, e.haut);
  const z = mul3(u, e.z);
  const k = ell(e, v) / ell(e, z);
  return { u, v, z, k, reste: add3(v, z, -k) };
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { u, v, z, k, reste } = vecteurs(etat);
  const nw = norm3(etat.w);
  const niveau = montre.has('niveau') || montre.size === 0;
  const couleurReste = Math.abs(ell(etat, reste)) < 1e-9 ? AIDE : FAUX;
  const [e1] = base2(u);
  const bord = mul3(e1, 1.7);
  return (
    <Toile
      label={`Noyau de la forme, vecteur v de hauteur ${etat.haut.toFixed(2)} au-dessus du noyau, et sa décomposition.`}
      camera={[3.7, 2.9, 1.7]}
      labels={[
        nom('F', add3(bord, u, 0.12), 'F = ker ℓ', OBJET),
        nom('v', mul3(v, 1.08), 'v', 'var(--text)'),
        nom('z', add3(mul3(z, 1), e1, -0.16), 'z', REPERE),
        ...(net(montre, 'w') ? [nom('w', add3(etat.w, e1, 0.2), etat.lineaire ? 'w' : 'a', RESULTAT)] : []),
        ...(niveau ? [nom('n1', add3(mul3(u, 1 / nw), bord), 'ℓ = 1', AIDE), nom('n2', add3(mul3(u, -1 / nw), bord), etat.lineaire ? 'ℓ = −1' : 'ℓ = 1', etat.lineaire ? AIDE : FAUX)] : []),
      ]}
    >
      <Plane3 n={u} c={0} size={3.2} color={OBJET} opacity={net(montre, 'F') ? 0.34 : 0.14} />
      {niveau && <Plane3 n={u} c={1 / nw} size={2.6} color={AIDE} opacity={0.12} />}
      {niveau && <Plane3 n={u} c={-1 / nw} size={2.6} color={etat.lineaire ? AIDE : FAUX} opacity={0.12} />}
      {net(montre, 'w') && <Arrow3 a={[0, 0, 0]} b={etat.w} color={RESULTAT} width={1.5} />}
      <Arrow3 a={[0, 0, 0]} b={z} color={REPERE} width={1.1} />
      <Arrow3 a={[0, 0, 0]} b={v} color="#c9d1dc" width={1.2} />
      {net(montre, 'reste') && (
        <group>
          <Arrow3 a={[0, 0, 0]} b={reste} color={couleurReste} width={1.1} />
          <Segment3 a={reste} b={v} color={REPERE} dashed width={1.2} />
          {Math.abs(k) > 0.02 && <Segment3 a={mul3(z, k)} b={v} color={couleurReste} dashed width={0.8} />}
        </group>
      )}
    </Toile>
  );
}

const NON = 'il manque la linéarité : $\\ell(-v)=\\ell(v)$';

export default definir<Etat>({
  titre: 'une forme linéaire et son noyau',
  portee: 'La figure est dans $\\mathbb R^3$, qui est complet : elle ne montre pas ce qui casse dans un espace à trous.',
  situations: [
    { id: 'lineaire', nom: '$\\ell$ linéaire', etat: { lineaire: true, w: [0.35, 0.2, 1.15], tour: 0.7, haut: 0.95, z: 0.7 }, voir: 'Les plans de niveau de $\\ell$ sont parallèles et régulièrement espacés : un seul vecteur, orthogonal à tous, suffit à la décrire.' },
    { id: 'valeur-absolue', nom: '$\\ell=|\\langle\\cdot,a\\rangle|$', etat: { lineaire: false, w: [0.35, 0.2, 1.15], tour: 0.7, haut: -0.95, z: 0.7 }, voir: 'Même noyau, mais $\\ell$ vaut $1$ des deux côtés de $F$ : aucun produit scalaire $\\langle v,w\\rangle$ ne fait cela.' },
  ],
  lectures: {
    'demonstration:riesz': {
      'h-hilbert': { constat: () => vrai('$\\mathbb R^3$ est complet'), horsFigure: 'L’espace $\\mathbb R^3$ est complet. Pour perdre la conclusion il faut un espace à trous, par exemple $C([0,1])$ avec la norme $L^2$ : le vecteur $z$ peut ne pas exister.' },
      'h-ell': { montre: 'niveau', constat: (e) => si(e.lineaire, undefined, '$\\ell(-v)=\\ell(v)$ : $\\ell$ n’est pas linéaire') },
      c0: { constat: () => faux('ici $\\ell\\ne0$ : on est dans le cas 2') },
      'c0-w': { constat: () => vrai() },
      c1: { montre: 'niveau', constat: () => vrai() },
      'F-ferme': { montre: 'F', constat: () => vrai('$F$ est un plan'), voir: 'Le noyau est le plan bleu, bord compris.' },
      'F-strict': { montre: 'F niveau', constat: () => vrai('$F$ est un plan, pas tout l’espace') },
      z: { montre: 'z F', constat: (e) => vrai(`$\\ell(z)=${nb(ell(e, vecteurs(e).z))}\\ne0$`), voir: 'Le vecteur $z$ sort de $F$ à angle droit. Sa longueur est libre.' },
      decomp: {
        montre: 'reste F z',
        constat: (e) => {
          const { reste } = vecteurs(e);
          const r = ell(e, reste);
          return e.lineaire ? vrai('$\\ell$ de la partie sarcelle vaut $0$') : faux(Math.abs(r) > 1e-9 ? `la partie restante a pour image $${nb(r)}$, pas $0$` : 'vrai pour ce $v$, faux pour $-v$');
        },
        voir: 'On retire à $v$ le bon multiple de $z$ : ce qui reste doit tomber dans le plan $F$.',
      },
      orth: {
        montre: 'reste z',
        constat: (e) => {
          const { v, z, k } = vecteurs(e);
          const g = dot3(v, z);
          const d = k * dot3(z, z);
          return e.lineaire ? vrai(`$${nb(g)}=${nb(d)}$`) : faux(Math.abs(g - d) > 1e-9 ? `$${nb(g)}\\ne${nb(d)}$` : 'vrai pour ce $v$, faux pour $-v$');
        },
        voir: 'La hauteur de $v$ au-dessus de $F$ se lit sur $z$.',
      },
      'c1-w': {
        montre: 'w z niveau',
        constat: (e) => {
          const { v } = vecteurs(e);
          return e.lineaire ? vrai(`$\\ell(v)=\\langle v,w\\rangle=${nb(dot3(v, e.w))}$`) : faux(`$\\ell(v)=${nb(ell(e, v))}$, mais $\\langle v,a\\rangle=${nb(dot3(v, e.w))}$`);
        },
        voir: 'Allonge ou raccourcis $z$ : la formule donne toujours le même $w$.',
      },
      existence: { montre: 'w niveau', constat: (e) => si(e.lineaire, undefined, NON) },
      'u-soit': { montre: 'w' },
      'u-test': { montre: 'w', constat: () => vrai('$\\|w_1-w_2\\|^2=0$'), voir: 'On teste l’égalité sur le vecteur $v=w_1-w_2$ lui-même.' },
      unicite: { montre: 'w', constat: () => vrai() },
      'n-maj': { montre: 'w niveau', constat: (e) => vrai(`$\\|w\\|=${nb(norm3(e.w))}$`), voir: 'Cauchy–Schwarz : sur la sphère unité, $\\ell$ ne dépasse pas $\\|w\\|$.' },
      'n-min': { montre: 'w niveau', constat: (e) => vrai(`atteint dans la direction de $w$ : $${nb(norm3(e.w))}$`) },
      norme: { montre: 'w niveau', constat: (e) => vrai(`$\\|w\\|=${nb(norm3(e.w))}$`), voir: 'Le plan $\\ell=1$ est à distance $1/\\|w\\|$ de $0$ : plus $\\ell$ est grande, plus ses plans sont serrés.' },
      fin: { montre: 'w niveau F', constat: (e) => si(e.lineaire, undefined, NON) },
      'x-F-dense': { montre: 'F', constat: () => faux('un plan n’approche pas les points situés au-dessus de lui') },
      'x-w': {
        montre: 'w z',
        constat: (e) => {
          const { z } = vecteurs(e);
          const x = mul3(z, ell(e, z));
          return si(norm3(sub3(x, e.w)) < 0.03, 'exact ici, parce que $\\|z\\|=1$', `$\\|\\ell(z)z\\|=${nb(norm3(x))}$ alors que $\\|w\\|=${nb(norm3(e.w))}$`);
        },
        voir: 'Change la longueur de $z$ : l’égalité n’a lieu que pour $\\|z\\|=1$.',
      },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, w: [1.2 * r() - 0.6, 1.2 * r() - 0.6, 0.8 + 0.5 * r()], tour: 6.28 * r(), haut: (e.lineaire ? (r() < 0.5 ? -1 : 1) : -1) * (0.4 + 0.8 * r()), z: 0.4 + 0.45 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Hauteur de v" value={etat.haut} min={-1.4} max={1.4} step={0.05} onChange={(haut) => change({ ...etat, haut })} />
      <Regle label="Longueur de z" value={etat.z} min={0.3} max={1.6} step={0.05} onChange={(z) => change({ ...etat, z })} />
    </>
  ),
});
