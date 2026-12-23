/**
 * L'action de Clifford v ↦ v·ψ, pour un spineur ψ de C² fixé et unitaire. À gauche la sphère des
 * vecteurs v unitaires, à droite l'ensemble des v·ψ, dessiné avec ses vraies longueurs et ses
 * vrais angles. Si l'action n'est pas antiadjointe, la sphère devient un ellipsoïde.
 */
import { Arrow3, Globe, ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, dot3, nb, norm3, type V3 } from '../geometrie';
import { AIDE, FAUX, OBJET, Regle, RESULTAT } from '../outils';
import { nom, sphere, Toile } from '../outils3d';

interface Etat {
  anti: boolean;
  /** Longitudes de v et de w, colatitude commune fixée. */
  v: number;
  w: number;
}
type C2 = [number, number, number, number];
/** e_j·ψ = −i σ_j ψ, avec ψ = (x + iy, z + it) écrit (x, y, z, t). */
const moinsI = ([x, y, z, t]: C2): C2 => [y, -x, t, -z];
const SIGMA: ((p: C2) => C2)[] = [
  ([x, y, z, t]) => [z, t, x, y],
  ([x, y, z, t]) => [t, -z, -y, x],
  ([x, y, z, t]) => [x, y, -z, -t],
];
const PSI = ((p: C2) => p.map((x) => x / Math.hypot(...p)) as C2)([0.72, 0.2, 0.55, -0.37]);
const ETIRE = 1.55;
/** Conjugaison par diag(s, 1/s) : v·v = −|v|² est conservé, le caractère antiadjoint non. */
const agir = (anti: boolean, j: number, p: C2): C2 => {
  if (anti) return moinsI(SIGMA[j]!(p));
  const s = ETIRE;
  const q = moinsI(SIGMA[j]!([p[0] / s, p[1] / s, p[2] * s, p[3] * s]));
  return [q[0] * s, q[1] * s, q[2] / s, q[3] / s];
};
const reel = (a: C2, b: C2) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
const clifford = (anti: boolean, v: V3): C2 => {
  const out: C2 = [0, 0, 0, 0];
  for (let j = 0; j < 3; j++) agir(anti, j, PSI).forEach((x, k) => (out[k]! += v[j]! * x));
  return out;
};
/** Trois vecteurs de l'espace ayant les mêmes produits scalaires que e₁·ψ, e₂·ψ, e₃·ψ (Cholesky). */
function colonnes(anti: boolean): [V3, V3, V3] {
  const e = [0, 1, 2].map((j) => agir(anti, j, PSI));
  const G = e.map((a) => e.map((b) => reel(a, b)));
  const l11 = Math.sqrt(G[0]![0]!);
  const l21 = G[1]![0]! / l11;
  const l22 = Math.sqrt(G[1]![1]! - l21 * l21);
  const l31 = G[2]![0]! / l11;
  const l32 = (G[2]![1]! - l31 * l21) / l22;
  const l33 = Math.sqrt(G[2]![2]! - l31 * l31 - l32 * l32);
  return [[l11, 0, 0], [l21, l22, 0], [l31, l32, l33]];
}
const COL = { oui: colonnes(true), non: colonnes(false) };
const image = (anti: boolean, v: V3): V3 => {
  const c = anti ? COL.oui : COL.non;
  return add3(add3([c[0][0] * v[0], c[0][1] * v[0], c[0][2] * v[0]], c[1], v[1]), c[2], v[2]);
};
const V = (e: Etat) => sphere(1.1, e.v);
const W = (e: Etat) => sphere(1.35, e.w);
const G: V3 = [0, -1.4, 0];
const D: V3 = [0, 1.4, 0];

function Figure({ etat }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { anti } = etat;
  const v = V(etat);
  const w = W(etat);
  const iv = image(anti, v);
  const iw = image(anti, w);
  const c = anti ? RESULTAT : FAUX;
  const cercle = (f: (t: number) => V3) => <Polyline3 points={Array.from({ length: 73 }, (_, k) => add3(D, image(anti, f((2 * Math.PI * k) / 72))))} color={c} width={0.6} />;
  return (
    <Toile
      label={`Sphère des vecteurs unitaires et son image v·ψ : ${anti ? 'une sphère' : 'un ellipsoïde'}.`}
      large={1.55} camera={[5.5, 0.5, 2.05]}
      labels={[
        nom('v', add3(G, v, 1.18), 'v', OBJET),
        nom('w', add3(G, w, 1.18), 'w', AIDE),
        nom('vp', add3(add3(D, iv, 1 + 0.1 / norm3(iv)), [0, 0, -0.4]), 'v·ψ', OBJET),
        nom('wp', add3(D, iw, 1 + 0.2 / norm3(iw)), 'w·ψ', AIDE),
      ]}
    >
      <group position={G}>
        <Globe color={OBJET} opacity={0.18} />
      </group>
      <Arrow3 a={G} b={add3(G, v)} color={OBJET} width={1.4} />
      <Arrow3 a={G} b={add3(G, w)} color={AIDE} width={1.4} />
      <ParamSurface f={(th, ph) => add3(D, image(anti, sphere(th, ph)))} u={[0, Math.PI, 30]} v={[0, 2 * Math.PI, 48]} color={c} opacity={0.22} deps={[anti]} />
      {cercle((t) => [Math.cos(t), Math.sin(t), 0])}
      {cercle((t) => [Math.cos(t), 0, Math.sin(t)])}
      {cercle((t) => [0, Math.cos(t), Math.sin(t)])}
      <Arrow3 a={D} b={add3(D, iv)} color={OBJET} width={1.4} />
      <Arrow3 a={D} b={add3(D, iw)} color={AIDE} width={1.4} />
    </Toile>
  );
}

const lire = (e: Etat) => {
  const a = clifford(e.anti, V(e));
  const b = clifford(e.anti, W(e));
  return { n: Math.sqrt(reel(a, a)), angle: reel(a, b), vw: dot3(V(e), W(e)), re: reel(a, PSI) };
};
const deforme = (e: Etat) => `$|v\\cdot\\psi|=${nb(lire(e).n)}$ alors que $|v|\\,|\\psi|=1$`;

export default definir<Etat>({
  titre: 'les vecteurs $v\\cdot\\psi$',
  portee: 'La figure prend $n=3$ et $\\Sigma=\\mathbb C^2$, avec un spineur $\\psi$ unitaire fixé. L’espace des $v\\cdot\\psi$ est de dimension réelle $3$ : on le dessine avec ses vraies longueurs et ses vrais angles.',
  situations: [
    { id: 'antiadjointe', nom: 'Action antiadjointe', etat: { anti: true, v: 0.5, w: 1.6 }, voir: 'La sphère donne une sphère : longueurs et angles sont conservés.' },
    { id: 'deformee', nom: 'Pas antiadjointe', etat: { anti: false, v: 0.5, w: 1.6 }, voir: 'On a encore $v\\cdot v=-|v|^2$, mais le produit scalaire de $\\Sigma$ n’est plus adapté : la sphère devient un ellipsoïde.' },
  ],
  lectures: {
    'clifford.intermediaire': {
      'h-carre': { constat: () => vrai() },
      'h-anti': { constat: (e) => si(e.anti, undefined, `$\\operatorname{Re}\\langle v\\cdot\\psi,\\psi\\rangle=${nb(lire(e).re)}$ au lieu de $0$`) },
      polar: { constat: () => vrai() },
      norme: { constat: (e) => si(Math.abs(lire(e).n - 1) < 1e-6 && e.anti, `$|v\\cdot\\psi|=${nb(lire(e).n)}$`, deforme(e)), voir: 'Tourne $v$ : à droite, la flèche garde sa longueur seulement si l’action est antiadjointe.' },
      inv: { constat: () => vrai('$v\\cdot(v\\cdot\\psi)=-\\psi$') },
      angle: { constat: (e) => si(e.anti, `$${nb(lire(e).angle)}=${nb(lire(e).vw)}$`, `$${nb(lire(e).angle)}$ au lieu de $${nb(lire(e).vw)}$`), voir: 'L’angle entre les deux flèches est le même à gauche et à droite.' },
      fin: { constat: (e) => si(e.anti, undefined, deforme(e)) },
      'x-imag': { constat: (e) => faux(e.anti ? `la partie réelle de $\\langle v\\cdot\\psi,\\psi\\rangle$ vaut $0$, pas $1$` : `$${nb(lire(e).re)}$ au lieu de $1$`) },
      'x-commute': { constat: (e) => si(Math.abs(Math.abs(lire(e).vw) - 1) < 1e-9, 'ici $v$ et $w$ sont alignés', 'pour $v,w$ non colinéaires, les deux produits diffèrent') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, v: 6.28 * r(), w: 6.28 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Tourner $v$" value={etat.v} min={0} max={6.28} step={0.04} onChange={(v) => change({ ...etat, v })} />
      <Regle label="Tourner $w$" value={etat.w} min={0} max={6.28} step={0.04} onChange={(w) => change({ ...etat, w })} />
    </>
  ),
});
