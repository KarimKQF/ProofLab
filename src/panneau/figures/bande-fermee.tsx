/**
 * L'opérateur i d/ds sur un intervalle de longueur L = 2πr, replié en cercle. En chaque point s,
 * le nombre complexe ψ(s) est dessiné dans le plan normal : e_λ s'enroule autour du cercle.
 * Avec ε = 1 le ruban se referme ; avec ε = −1 il arrive du côté opposé, et il faut deux tours.
 */
import { Curve, Dot, f2, Segment } from '@/atlas-interactif/kit2d';
import { Arrow3, ParamSurface, Patch3, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { courbe, Nom, Pile } from '../communs';
import { nb, type V3 } from '../geometrie';
import { AIDE, Constat, FAUX, Graphe, GRIS, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, vrai } from '../types';

type Dom = 'cercle' | 'libre' | 'nul';
interface Etat { dom: Dom; eps: 1 | -1; r: number; l: number }

const DEUX_PI = 2 * Math.PI;
const M = 3.2;
/** Valeurs propres visibles : k/r ou (k + ½)/r. */
const spectre = (e: Etat): number[] => {
  const d = e.eps === 1 ? 0 : 0.5;
  const out: number[] = [];
  for (let k = -8; k <= 8; k++) if (Math.abs((k + d) / e.r) <= M - 0.05) out.push((k + d) / e.r);
  return out;
};
/** |ψ(L) − εψ(0)| pour ψ = e_λ, à la norme près. */
const ecart = (e: Etat, l: number) => (e.dom === 'libre' ? 0 : e.dom === 'nul' ? 2 : Math.hypot(Math.cos(DEUX_PI * e.r * l) - e.eps, Math.sin(DEUX_PI * e.r * l)));
const longueur = (e: Etat) => DEUX_PI * e.r;
const aimanter = (e: Etat, l: number) => (e.dom === 'cercle' ? (spectre(e).find((x) => Math.abs(x - l) < 0.055) ?? l) : l);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { dom, eps, r, l } = etat;
  const R = 1.18 * r;
  const A = 0.46;
  const taille = (u: number) => (dom === 'nul' ? Math.sin(Math.PI * u) : 1);
  /** u : fraction de l'intervalle ; v : de 0 (le cercle) à 1 (la valeur ψ). */
  const pt = (u: number, v: number): V3 => {
    const t = DEUX_PI * u;
    const p = -l * r * t;
    const d = R + v * A * taille(u) * Math.cos(p);
    return [d * Math.cos(t), d * Math.sin(t), v * A * taille(u) * Math.sin(p)];
  };
  const N = 260;
  const bords = (v: number) => Array.from({ length: N + 1 }, (_, i) => pt(i / N, v));
  const ferme = dom === 'cercle' && ecart(etat, l) < 1e-6;
  const cible: V3 = [R + eps * A, 0, 0];
  const c0: V3 = [R, 0, 0];
  const fin = pt(1, 1);
  const vif = dom === 'cercle' ? (ferme ? RESULTAT : FAUX) : dom === 'nul' ? GRIS : FAUX;
  const deps = [dom, r, l];
  const phrase =
    dom === 'libre'
      ? `Aucune condition au bout : ψ(0) et ψ(L) n’ont pas de rapport. Avec φ = 1, le crochet de bord vaut i(ψ(L) − ψ(0)).`
      : dom === 'nul'
        ? 'ψ est nulle aux deux bouts. Une fonction propre a partout la même taille : elle ne peut pas l’être.'
        : ferme
          ? `λ = ${f2(l)} : ψ(L) = ${eps === 1 ? '' : '−'}ψ(0). C’est une valeur propre.`
          : `λ = ${f2(l)} : le ruban n’arrive pas au bon endroit. Ce n’est pas une valeur propre.`;
  return (
    <Pile>
      <Toile
        label={`Ruban de la fonction ψ autour du cercle. ${phrase}`}
        large={1.5} camera={[2.1, -2.75, 1.85]}
        labels={[
          ...(dom === 'nul' ? [nom('c', [R, 0, 0.1], 'ψ(0) = ψ(L) = 0', encre)] : [nom('o', pt(0, 1.05), ferme && eps === 1 ? 'ψ(0) = ψ(L)' : 'ψ(0)', OBJET)]),
          ...(dom !== 'nul' && !(ferme && eps === 1) ? [nom('l', fin, 'ψ(L)', vif)] : []),
        ]}
      >
        <ParamSurface f={pt} u={[0, 1, N]} v={[0, 1, 6]} color={OBJET} opacity={net(montre, 'ruban') ? 0.6 : 0.22} deps={deps} />
        <Polyline3 points={bords(1)} color={OBJET} width={2.6} />
        <Polyline3 points={bords(0)} color={encre} width={1.3} />
        <Patch3 c={c0} a={[1, 0, 0]} b={[0, 0, 1]} s={0.58} color={REPERE} opacity={net(montre, 'coupe') ? 0.2 : 0.07} />
        {dom !== 'nul' && <Arrow3 a={c0} b={pt(0, 1)} color={OBJET} width={2} />}
        {dom !== 'nul' && <Arrow3 a={c0} b={fin} color={vif} width={2} />}
        {dom === 'cercle' && !ferme && <><Point3 p={cible} color={AIDE} size={0.06} /><Segment3 a={fin} b={cible} color={FAUX} width={2} dashed /></>}
        {dom === 'libre' && <Segment3 a={pt(0, 1)} b={fin} color={FAUX} width={4} />}
        {dom === 'nul' && <Point3 p={c0} color={encre} size={0.05} />}
      </Toile>
      <Graphe x={[-M, M]} y={[-0.05, 3.05]} hauteur={176} titre={dom === 'cercle' ? `écart entre ψ(L) et ${eps === 1 ? '' : '−'}ψ(0), pour chaque λ` : dom === 'libre' ? 'sans condition : tous les λ conviennent' : 'taille au bout, pour chaque λ : jamais 0'} gradue={dom === 'cercle' ? spectre(etat).map((x) => [x, f2(x)] as const) : [[-2, '−2'], [0, '0'], [2, '2']]} label="Écart de fermeture selon la valeur λ.">
        <Partie montre={montre} cles="spectre">
          {dom === 'libre' ? <Segment a={[-M, 0]} b={[M, 0]} color={FAUX} width={6} /> : <Curve points={courbe((x) => ecart(etat, x), -M, M, 400)} color={dom === 'cercle' ? REPERE : FAUX} width={2.4} />}
          {dom === 'cercle' && spectre(etat).map((x) => <Dot key={x} x={x} y={0} r={5} color={RESULTAT} />)}
        </Partie>
        <Segment a={[l, 0]} b={[l, Math.max(0.35, ecart(etat, l))]} color={vif} width={2.4} />
        <Dot x={l} y={ecart(etat, l)} r={6} color={vif} />
        <Nom montre={montre} cle="spectre" x={l} y={Math.max(0.35, ecart(etat, l))} dx={l > 2.4 ? -9 : 9} dy={-5} anchor={l > 2.4 ? 'end' : 'start'} text={`λ = ${f2(l)}`} color={vif} size={15.5} />
      </Graphe>
      <Constat>{phrase}</Constat>
    </Pile>
  );
}

const trou = (e: Etat) => `$\\psi(s)=s$ et $\\varphi=1$ : la différence vaut $iL=${nb(longueur(e))}\\,i$`;
const premieres = (e: Etat) => `les plus petites : $${(e.eps === 1 ? [0, 1, -1] : [0.5, -0.5, 1.5]).map((x) => nb(x / e.r)).join(',\\ ')}$`;

export default definir<Etat>({
  titre: 'un ruban qui doit se refermer',
  portee: 'Le cercle a pour longueur $L=2\\pi r$ et porte les valeurs complexes de $\\psi$. Le graphe teste la condition de bord sur $e_\\lambda$, pour chaque $\\lambda$.',
  situations: [
    { id: 'anti', nom: '$\\varepsilon=-1$', etat: { dom: 'cercle', eps: -1, r: 1, l: 0.5 }, voir: 'Au bout d’un tour, $\\psi$ arrive du côté opposé : $\\psi(L)=-\\psi(0)$. Déplace $\\lambda$ : le ruban ne tombe juste que pour les demi-entiers.' },
    { id: 'periodique', nom: '$\\varepsilon=1$', etat: { dom: 'cercle', eps: 1, r: 1, l: 2 }, voir: 'Le ruban se referme pour $\\lambda$ entier. Ici il fait deux tours sur lui-même.' },
    { id: 'libre', nom: 'Aucune condition', etat: { dom: 'libre', eps: 1, r: 1, l: 0.3 }, voir: 'Les deux bouts sont libres. Le segment rouge joint $\\psi(0)$ à $\\psi(L)$ : c’est ce qui reste après l’intégration par parties.' },
    { id: 'nul', nom: '$\\psi(0)=\\psi(L)=0$', etat: { dom: 'nul', eps: 1, r: 1, l: 1 }, voir: 'Trop de conditions : le crochet s’annule, donc $D$ est symétrique. Mais il n’y a plus aucun vecteur propre, et $D^*$ accepte des fonctions que $D$ refuse.' },
  ],
  lectures: {
    'dirac-cercle.difficile': {
      'h-D': { montre: 'ruban', constat: (e) => vrai(`$L=2\\pi r=${nb(longueur(e))}$`) },
      'h-dom': { montre: 'coupe', constat: (e) => (e.dom === 'cercle' ? vrai(`$\\varepsilon=${e.eps}$`) : faux(e.dom === 'libre' ? '$\\psi(0)$ et $\\psi(L)$ sont quelconques' : 'on impose ici $\\psi(0)=\\psi(L)=0$ : le domaine est trop petit')) },
      ipp: { montre: 'coupe', constat: () => vrai(), voir: 'Le crochet ne regarde que les deux bouts : les deux flèches du plan de coupe.' },
      sym: { montre: 'coupe', constat: (e) => (e.dom === 'libre' ? faux(trou(e)) : vrai('le crochet de bord est nul')) },
      adj1: { montre: 'ruban', constat: () => vrai() },
      adj2: { montre: 'coupe', constat: (e) => (e.dom === 'cercle' ? vrai() : faux(e.dom === 'libre' ? 'le domaine de $D^*$ est plus petit : il exige $\\varphi(0)=\\varphi(L)=0$' : 'le domaine de $D^*$ est $H^1(0,L)$ entier : aucune condition sur $\\varphi$')) },
      vp: { montre: 'spectre', constat: (e) => (e.dom === 'cercle' ? vrai(premieres(e)) : e.dom === 'libre' ? vrai('mais tout autre $\\lambda$ convient aussi') : faux('$|e_\\lambda|=L^{-1/2}$ partout : $e_\\lambda$ n’est pas nulle aux bouts')), voir: 'Là où la courbe touche $0$, la condition de bord est satisfaite.' },
      base: { montre: 'spectre', constat: (e) => (e.dom === 'nul' ? faux('il n’y a aucun vecteur propre') : vrai()) },
      fin: { montre: 'spectre', constat: (e) => (e.dom === 'cercle' ? vrai() : faux(e.dom === 'libre' ? '$D$ n’est même pas symétrique' : '$D^*$ a un domaine plus grand que $D$, et $D$ n’a aucune valeur propre')) },
      'x-h1': { montre: 'coupe', constat: (e) => faux(trou(e)) },
      'x-sym': { montre: 'coupe', constat: (e) => (e.dom === 'nul' ? faux('ici $D$ est symétrique, mais $D^*$ a pour domaine $H^1(0,L)$ entier') : null) },
    },
  },
  Figure,
  hasard: (r, e) => {
    const rayon = 0.75 + 0.5 * r();
    const eps = e.dom === 'cercle' && r() < 0.5 ? -1 : 1;
    const k = Math.floor(5 * r()) - 2;
    return { ...e, r: rayon, eps, l: e.dom === 'cercle' ? (k + (eps === 1 ? 0 : 0.5)) / rayon : (k + 0.2 + 0.6 * r()) / rayon };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\lambda$" value={etat.l} min={-3} max={3} step={0.05} onChange={(l) => change({ ...etat, l: aimanter(etat, l) })} />
      <Regle label="Rayon $r$" value={etat.r} min={0.75} max={1.3} step={0.05} onChange={(r) => change({ ...etat, r, l: (etat.l * etat.r) / r })} />
    </>
  ),
});
