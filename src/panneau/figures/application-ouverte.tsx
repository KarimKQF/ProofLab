/**
 * Application ouverte : à gauche la boule unité U, à droite son image. La preuve met une boule
 * dans l'image, puis atteint chaque point y par corrections successives, chacune deux fois plus
 * petite. En face : une image plate, et une image qui s'amincit sans fin dans un espace incomplet.
 */
import { Circle, Curve, Dot, DraggablePoint, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, mul, nb, norm, sub, tourne } from '../geometrie';
import { Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'surjectif' | 'plat' | 'incomplet';
interface Etat { cas: Cas; y: P2; pas: number; n: number }
/** T de la première situation, et son inverse. */
const M = [[1.25, 0.55], [-0.25, 0.8]] as const;
const T = ([x, y]: P2): P2 => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y];
const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
const inv = ([x, y]: P2): P2 => [(M[1][1] * x - M[0][1] * y) / det, (-M[1][0] * x + M[0][0] * y) / det];
/** Plus petit étirement de T : la plus grande boule centrée en 0 contenue dans T(U). */
const RHO = Math.min(...Array.from({ length: 720 }, (_, i) => norm(T(tourne([1, 0], (i * Math.PI) / 720)))));
/** Restes r_n = y − T(x_1 + … + x_n), et sommes partielles. Chaque reste est 0,45 fois le précédent. */
function corrections(y: P2, n: number) {
  const restes = [y];
  const sommes: P2[] = [[0, 0]];
  for (let k = 1; k <= n; k++) {
    const r = restes[k - 1]!;
    const s = mul(tourne(r, 0.9), 0.45);
    restes.push(s);
    sommes.push(add(sommes[k - 1]!, inv(sub(r, s))));
  }
  return { restes, sommes };
}
const G: P2 = [-2.55, 0];
const D: P2 = [1.35, 0];
const cercle = (f: (p: P2) => P2, o: P2): P2[] => Array.from({ length: 73 }, (_, i) => add(o, f(tourne([1, 0], (i * Math.PI) / 36))));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { cas, y, pas, n } = etat;
  const { sommes } = corrections(y, pas);
  const e = 1 / (n + 1);
  // Coupe exacte de l'image de la boule par les directions 1 et tⁿ, la seconde mesurée dans L¹.
  const coupe: P2[] = [[-1, 2 * e], [0, e], [1, 0], [1, -2 * e], [0, -e], [-1, 0]].map(([a, b]) => add(D, [a!, b!]));
  return (
    <Pile>
      <Graphe x={[-3.9, 3.9]} y={[-1.75, 1.95]} hauteur={294} label="Boule unité et son image.">
        <Nom montre={montre} cle="u" x={-3.9} y={1.95} dx={6} dy={18} text={cas === 'plat' ? 'X = ℝ' : cas === 'incomplet' ? 'X : norme du sup' : 'X'} color="var(--text-2)" size={15} />
        <Nom montre={montre} cle="image" x={-0.45} y={1.95} dx={6} dy={18} text={cas === 'plat' ? 'Y : l’image est un segment' : cas === 'incomplet' ? `Y : norme de L¹, n = ${n}` : 'Y'} color="var(--text-2)" size={15} />
        <Partie montre={montre} cles="u">
          {cas === 'plat' ? <Segment a={add(G, [-1, 0])} b={add(G, [1, 0])} color={OBJET} width={4} /> : cas === 'incomplet' ? <Poly points={([[-1, 2], [0, 1], [1, 0], [1, -2], [0, -1], [-1, 0]] as P2[]).map((p) => add(G, mul(p, 0.62)))} fill={OBJET} stroke={OBJET} opacity={0.2} /> : <Circle c={G} r={1} color={OBJET} width={2.2} fill={OBJET + '2e'} />}
          <Nom montre={montre} cle="u" x={G[0]} y={-1.3} dy={16} anchor="middle" text="U" color={OBJET} size={18} />
        </Partie>
        <Partie montre={montre} cles="image">
          {cas === 'plat' ? <Segment a={add(D, [-1, 0])} b={add(D, [1, 0])} color={FAUX} width={4} /> : cas === 'incomplet' ? <Poly points={coupe} fill={FAUX} stroke={FAUX} opacity={0.3} width={2} /> : <Poly points={cercle(T, D)} fill={OBJET} stroke={OBJET} opacity={0.2} width={2.2} />}
          <Nom montre={montre} cle="image" x={D[0]} y={-1.3} dy={16} anchor="middle" text="T(U)" color={cas === 'surjectif' ? OBJET : FAUX} size={18} />
        </Partie>
        <Partie montre={montre} cles="boule">
          {cas === 'surjectif' ? <Circle c={D} r={RHO} color={AIDE} width={2.2} /> : <Circle c={D} r={0.42} color={FAUX} width={2} dash="5 4" />}
          {cas === 'surjectif' && <Circle c={D} r={RHO / 2} color={AIDE} width={1.3} dash="4 4" />}
        </Partie>
        {montre.has('decalee') && cas === 'surjectif' && <><Circle c={add(D, [0.45, 0.12])} r={0.4} color={REPERE} width={2} /><Circle c={add(D, [-0.45, -0.12])} r={0.4} color={REPERE} width={1.6} dash="5 4" /></>}
        {cas === 'surjectif' && (
          <Partie montre={montre} cles="corrections">
            <Curve points={sommes.map((s) => add(G, s))} color={RESULTAT} width={2} />
            {sommes.map((s, i) => <Dot key={i} x={G[0] + s[0]} y={G[1] + s[1]} r={i === pas ? 5.5 : 3.4} color={RESULTAT} />)}
            <Curve points={sommes.map((s) => add(D, T(s)))} color={RESULTAT} width={2} />
            {sommes.map((s, i) => { const q = T(s); return <Dot key={i} x={D[0] + q[0]} y={D[1] + q[1]} r={i === pas ? 5.5 : 3.4} color={RESULTAT} />; })}
          </Partie>
        )}
        {cas === 'surjectif' && <DraggablePoint x={D[0] + y[0]} y={D[1] + y[1]} onChange={(a, b) => { const p: P2 = [a - D[0], b - D[1]]; const k = Math.min(1, (0.49 * RHO) / Math.max(norm(p), 1e-9)); change({ ...etat, y: mul(p, k) }); }} bounds={[D[0] - RHO, D[0] + RHO, -RHO, RHO]} name="Point y à atteindre" color={REPERE} label="y" />}
      </Graphe>
    </Pile>
  );
}

const S = (e: Etat) => e.cas === 'surjectif';
const SANS = (e: Etat) => (e.cas === 'plat' ? 'l’image est un segment : aucune boule de $Y$ n’y tient' : `une boule de $Y$ devrait avoir un rayon au plus $\\frac1{n+1}=${nb(1 / (e.n + 1))}$, et $n$ est quelconque`);
const ouverte = (e: Etat, ok?: string) => si(S(e), ok, SANS(e));
export default definir<Etat>({
  titre: 'mettre une boule dans l’image, puis viser juste',
  portee: 'La première situation est dans le plan, où l’image d’une boule est déjà fermée. Les corrections successives y sont inutiles ; elles montrent comment on procède quand on ne sait que s’approcher de $y$.',
  situations: [
    { id: 'surjectif', nom: 'Toutes les hypothèses', etat: { cas: 'surjectif', y: [0.28, 0.12], pas: 3, n: 6 }, voir: 'L’image de $U$ contient une boule autour de $0$. On vise $y$ : chaque correction laisse un reste moins de deux fois plus petit, et la somme des $x_n$ reste dans $U$.' },
    { id: 'plat', nom: '$T$ non surjectif', etat: { cas: 'plat', y: [0.28, 0.12], pas: 3, n: 6 }, voir: '$T(a)=(a,0)$ envoie $\\mathbb R$ dans le plan : l’image est plate. Agrandie autant qu’on veut, elle ne recouvre jamais $Y$.' },
    { id: 'incomplet', nom: '$Y$ incomplet', etat: { cas: 'incomplet', y: [0.28, 0.12], pas: 3, n: 6 }, voir: 'L’identité de $C([0,1])$, de la norme du sup vers celle de $L^1$ : dans la direction $t^n$, l’image de $U$ n’a que l’épaisseur $\\frac1{n+1}$. Aucune boule n’y tient.' },
  ],
  lectures: {
    'application-ouverte.difficile:variante': {
      'h-X': { montre: 'u', constat: () => vrai(), horsFigure: 'Un espace de départ incomplet qui met l’énoncé en défaut se construit à l’aide d’une base algébrique : aucune formule ne le donne.' },
      'h-Y': { montre: 'image', constat: (e) => si(e.cas !== 'incomplet', undefined, '$C([0,1])$ n’est pas complet pour la norme de $L^1$') },
      'h-T': { montre: 'u image', constat: () => vrai() },
      'h-surj': { montre: 'image', constat: (e) => si(e.cas !== 'plat', undefined, 'l’image de $T$ est une droite du plan') },
      'd-B': { montre: 'u', constat: () => vrai() },
      'd-y': { montre: 'boule corrections', constat: () => vrai() },
      'd-O': { constat: () => vrai() },
      'h-inj': { montre: 'u image', constat: () => vrai() },
      'b-recouvre': { montre: 'image', constat: (e) => si(e.cas !== 'plat', undefined, 'agrandir un segment donne un segment') },
      'b-baire': { montre: 'image', constat: (e) => ouverte(e) },
      'b-boule': { montre: 'image decalee', constat: (e) => ouverte(e), voir: 'Baire donne une boule quelque part dans l’image, pas forcément autour de $0$.' },
      'c-conv': { montre: 'image', constat: () => vrai() },
      'c-centre': { montre: 'boule decalee', constat: (e) => ouverte(e, `ici $\\rho=${nb(RHO)}$`), voir: 'La boule et son opposée sont dans l’image ; leurs milieux remplissent une boule centrée en $0$.' },
      'c-echelle': { montre: 'boule', constat: (e) => ouverte(e) },
      'i-suite': { montre: 'corrections boule', constat: (e) => { const { restes } = corrections(e.y, e.pas); return ouverte(e, `reste après $${e.pas}$ corrections : $${nb(norm(restes.at(-1)!), 3)}$, et la borne demandée est $${nb(RHO / 2 ** (e.pas + 1), 3)}$`); }, voir: 'Ajoute des corrections : le reste diminue à chaque fois.' },
      'i-serie': { montre: 'corrections u', constat: (e) => si(S(e), `la somme est à distance $${nb(norm(inv(e.y)))}$ de $0$`, 'sans les corrections, il n’y a pas de série') },
      'i-image': { montre: 'corrections', constat: (e) => si(S(e), undefined, 'sans les corrections, il n’y a pas de série') },
      'i-incl': { montre: 'boule image', constat: (e) => ouverte(e) },
      'o-boule': { montre: 'boule image', constat: (e) => ouverte(e) },
      'o-ouverte': { montre: 'image', constat: (e) => ouverte(e) },
      inv: { montre: 'u image', constat: (e) => si(S(e), `$\\|T^{-1}\\|=${nb(1 / RHO)}\\le${nb(4 / RHO)}$`, e.cas === 'plat' ? '$T^{-1}$ n’est pas défini sur tout $Y$' : `pour $y=t^n$ : $\\|T^{-1}y\\|_\\infty=1$ et $\\|y\\|_1=${nb(1 / (e.n + 1))}$`) },
      fin: { montre: 'image boule', constat: (e) => ouverte(e) },
      'x-baire-seul': { horsFigure: 'Dans le plan, une partie convexe et son adhérence ont le même intérieur : ce que comble le procédé des corrections ne se voit pas en dimension finie.' },
      'x-ouverte-toujours': { montre: 'image', constat: (e) => (e.cas === 'plat' ? faux('$T(a)=(a,0)$ est linéaire et continue, entre deux espaces complets, et l’image de $U$ n’est pas ouverte') : null) },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, y: mul(tourne([1, 0], 6.28 * q()), RHO * (0.2 + 0.28 * q())), pas: 1 + Math.floor(5 * q()), n: 2 + Math.floor(20 * q()) }),
  Reglages: ({ etat, change }) => (etat.cas === 'plat' ? null : etat.cas === 'surjectif'
    ? <Regle label="Nombre de corrections" value={etat.pas} min={0} max={8} step={1} format={(x) => String(x)} onChange={(pas) => change({ ...etat, pas })} />
    : <Regle label="Exposant $n$" value={etat.n} min={1} max={40} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />),
});
