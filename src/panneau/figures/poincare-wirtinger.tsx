/**
 * Poincaré–Wirtinger en relief : la hauteur est la valeur de la fonction v au-dessus du domaine.
 * Deux pièces reliées par un couloir : plus il est étroit, moins le passage de −1 à 1 coûte, et
 * la constante explose. Sans couloir, il ne reste rien à payer.
 */
import { ParamSurface, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { nb, type V3 } from '../geometrie';
import { AIDE, FAUX, force, net, OBJET, Regle, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';

type Dom = 'haltere' | 'separe' | 'peigne' | 'infini';
interface Etat { dom: Dom; largeur: number; k: number }
interface Piece { x: [number, number]; y: [number, number]; h: (x: number, y: number) => number; vif?: boolean }

/** Rapport ‖u − moyenne‖ / ‖∇u‖ pour u = −1, linéaire, 1 sur l'haltère de couloir δ (moyenne nulle). */
const rapport = (d: number) => Math.sqrt((2 + d / 3) / (4 * d));
const peigne = (k: number) => ({ a: 2 ** -k, l: 2 ** (-k - 2), d: 2 ** (-4 * k) });

function pieces(e: Etat): Piece[] {
  if (e.dom === 'haltere' || e.dom === 'separe') {
    const s = 0.62;
    const P: Piece[] = [{ x: [-1.6, -0.6], y: [-0.5, 0.5], h: () => -s }, { x: [0.6, 1.6], y: [-0.5, 0.5], h: () => s }];
    if (e.dom === 'haltere') P.push({ x: [-0.6, 0.6], y: [-e.largeur / 2, e.largeur / 2], h: (x) => (s * x) / 0.6 });
    return P;
  }
  if (e.dom === 'infini') return [{ x: [-1.9, 1.9], y: [-0.4, 0.4], h: (x) => 1.1 / (1 + 1.6 * (x + 1.9)) - 0.2 }];
  // Peigne : les largeurs réelles (2^{-4k}) sont invisibles ; le dessin les agrandit.
  const X = (k: number) => 1.5 - 0.95 * (k - 1);
  const P: Piece[] = [{ x: [-1.9, 1.9], y: [-1.1, -0.35], h: () => 0 }];
  for (let k = 1; k <= 4; k++) {
    const t = 0.62 - 0.11 * k;
    const c = 0.16 / k;
    const haut = k === e.k ? 0.42 + 0.22 * k : 0;
    P.push({ x: [X(k), X(k) + c], y: [-0.35, 0.35], h: (_, y) => (haut * (y + 0.35)) / 0.7, vif: k === e.k });
    P.push({ x: [X(k), X(k) + t], y: [0.35, 0.35 + t], h: () => haut, vif: k === e.k });
  }
  return P;
}

/** Bord d'une pièce, relevé sur la surface ; les grands côtés sont échantillonnés quand elle est courbe. */
function Contour({ p, z, color, width, courbe = false }: { p: Piece; z: (x: number, y: number) => number; color: string; width: number; courbe?: boolean }) {
  const c = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([i, j]): V3 => [p.x[i], p.y[j], z(p.x[i], p.y[j])]);
  return (
    <>
      {c.map((a, i) => (courbe && i % 2 === 0 ? <Polyline3 key={i} points={Array.from({ length: 33 }, (_, k): V3 => { const x = p.x[0] + ((p.x[1] - p.x[0]) * k) / 32; return [x, a[1], z(x, a[1])]; })} color={color} width={width} /> : <Segment3 key={i} a={a} b={c[(i + 1) % 4]!} color={color} width={width} />))}
    </>
  );
}

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const P = pieces(etat);
  const mal = etat.dom !== 'haltere';
  const sol = -0.95;
  return (
    <Toile
      label="Graphe de la fonction au-dessus du domaine."
      large={1.55} camera={[0.5, -3.9, 2.35]}
      labels={[
        nom('om', [P[0]!.x[0] - 0.22, P[0]!.y[0] - 0.1, sol], 'Ω', AIDE),
        ...(etat.dom === 'haltere' ? [nom('d', [-0.5, -1.05, sol], `couloir ${etat.largeur.toFixed(2).replace('.', ',')}`, AIDE)] : []),
        ...(etat.dom === 'haltere' || etat.dom === 'separe' ? [nom('m', [-1.75, 0.5, -0.6], 'v < 0', OBJET), nom('p', [1.15, 0.5, 0.64], 'v > 0', RESULTAT)] : []),
        ...(etat.dom === 'infini' ? [nom('q', [1.9, 0, -0.05], 'sans fin…', FAUX)] : []),
      ]}
    >
      {P.map((p, i) => (
        <group key={`${etat.dom}-${i}`}>
          <ParamSurface f={(u, v) => [u, v, sol]} u={[p.x[0], p.x[1], 1]} v={[p.y[0], p.y[1], 1]} color={AIDE} opacity={net(montre, 'domaine') ? 0.42 : 0.2} />
          <Contour p={p} z={() => sol} color={AIDE} width={1.2} />
          <ParamSurface
            f={(u, v) => [u, v, p.h(u, v)]}
            u={[p.x[0], p.x[1], 24]}
            v={[p.y[0], p.y[1], 6]}
            color={OBJET}
            colorAt={(u, v) => { const t = Math.max(-1, Math.min(1, p.h(u, v) / 0.62)); return t < 0 ? [0.29, 0.52, 0.82] : [0.29 + 0.56 * t, 0.52 - 0.07 * t, 0.82 - 0.59 * t]; }}
            opacity={0.94 * Math.max(0.55, force(montre, 'fonction', 'pente'))}
            deps={[etat.dom, etat.largeur, etat.k]}
          />
          <Contour p={p} z={p.h} courbe={etat.dom === 'infini'} color={p.vif || (mal && etat.dom !== 'peigne') ? FAUX : encre} width={p.vif ? 2 : 1} />
        </group>
      ))}
    </Toile>
  );
}

const ABS = 'une constante convient ici : la supposition ne tient pas, et c’est ce que la preuve démontre';
const contre = (e: Etat) => e.dom === 'separe' || e.dom === 'peigne';
const FORTE = (e: Etat) => `les pièces sont disjointes : $\\|v_k-v_m\\|_{L^2}$ reste près de $\\sqrt2$ (ici $k=${e.k}$)`;

export default definir<Etat>({
  titre: 'deux pièces et un couloir',
  portee: 'La fonction montrée est particulière : elle minore la constante, elle ne la calcule pas. Dans le peigne, les largeurs sont agrandies pour être visibles.',
  situations: [
    { id: 'haltere', nom: 'Deux pièces reliées', etat: { dom: 'haltere', largeur: 0.4, k: 1 }, voir: 'Pour passer de $-1$ à $1$, il faut monter dans le couloir : le gradient ne peut pas être nul. Rétrécis le couloir : la constante grandit, mais reste finie.' },
    { id: 'separe', nom: 'Sans connexité', etat: { dom: 'separe', largeur: 0.4, k: 1 }, voir: 'Deux pièces séparées : $v=-1$ d’un côté, $1$ de l’autre. Le gradient est nul, la moyenne aussi, et $v$ n’est pas nulle.' },
    { id: 'peigne', nom: 'Bord irrégulier', etat: { dom: 'peigne', largeur: 0.4, k: 2 }, voir: 'Des pièces de plus en plus petites, reliées par des couloirs beaucoup plus fins. La fonction se concentre dans la $k$-ième pièce pour presque rien, et aucune sous-suite ne converge.' },
    { id: 'infini', nom: 'Ouvert non borné', etat: { dom: 'infini', largeur: 0.4, k: 1 }, voir: '$u(x)=\\frac1{1+x}$ est de carré intégrable, pas intégrable : la moyenne $u_\\Omega$ n’a pas de sens.' },
  ],
  lectures: {
    'poincare-wirtinger.intermediaire': {
      'h-borne': { montre: 'domaine', constat: (e) => si(e.dom !== 'infini', undefined, '$\\Omega=]0,+\\infty[$') },
      'h-connexe': { montre: 'domaine', constat: (e) => si(e.dom !== 'separe', undefined, '$\\Omega$ est en deux morceaux') },
      'h-lip': { montre: 'domaine', constat: (e) => si(e.dom !== 'peigne', undefined, 'les couloirs s’amincissent sans fin près d’un point du bord') },
      abs: { montre: 'fonction', constat: (e) => (e.dom === 'infini' ? null : si(contre(e), 'ici, c’est bien le cas', ABS)) },
      neg: { montre: 'fonction pente', constat: (e) => (contre(e) ? vrai(e.dom === 'separe' ? '$u_n=\\pm1$ convient pour tout $n$ : le gradient est nul' : `$\\|\\nabla u_k\\|_{L^2}^2=2^{4-2k}=${nb(2 ** (4 - 2 * e.k), 3)}$ pour $k=${e.k}$`) : null), voir: 'Sans contradiction possible, la suite $u_n$ n’existe pas : la figure ne peut que la deviner.' },
      vn: { montre: 'fonction', constat: (e) => (e.dom === 'infini' ? faux('la moyenne de $u$ n’est pas définie') : contre(e) ? vrai() : null) },
      rellich: { montre: 'fonction', constat: (e) => (e.dom === 'separe' ? vrai('la suite est constante') : e.dom === 'peigne' ? faux(FORTE(e)) : null) },
      norme: { montre: 'fonction', constat: (e) => (e.dom === 'separe' ? vrai() : e.dom === 'peigne' ? faux('la limite faible est $0$, de norme $0$') : null) },
      moy: { montre: 'fonction', constat: (e) => (e.dom === 'separe' ? vrai('autant au-dessus qu’en dessous') : null) },
      grad: { montre: 'pente', constat: (e) => (e.dom === 'separe' ? vrai('$v$ est plate sur chaque morceau') : null) },
      nul: { montre: 'fonction domaine', constat: (e) => (e.dom === 'separe' ? faux('$v$ est constante sur chaque morceau, avec deux constantes différentes') : null) },
      contra: { montre: 'fonction', constat: (e) => (contre(e) ? faux('rien ne se contredit') : null) },
      fin: { montre: 'domaine fonction pente', constat: (e) => (e.dom === 'haltere' ? vrai(`il faut au moins $C_\\Omega=${nb(rapport(e.largeur))}$ pour un couloir de largeur $${nb(e.largeur)}$`) : faux(e.dom === 'infini' ? '$u_\\Omega$ n’a pas de sens' : e.dom === 'separe' ? '$\\|u-u_\\Omega\\|_{L^2}=\\sqrt2$ et $\\|\\nabla u\\|_{L^2}=0$' : `le rapport dépasse $${nb(1 / Math.sqrt(peigne(e.k).d / peigne(e.k).l ** 2))}$ pour $k=${e.k}$, et n’a pas de borne`)) },
      'x-faible': { montre: 'fonction', constat: (e) => (e.dom === 'peigne' ? faux('$v_k\\rightharpoonup0$ faiblement, alors que $\\|v_k\\|_{L^2}=1$ pour tout $k$') : null) },
      'x-h10': { montre: 'fonction domaine', constat: (e) => (e.dom === 'infini' ? null : faux('au bord des pièces, la fonction ne vaut pas $0$')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, largeur: 0.05 + 0.9 * r(), k: 1 + Math.floor(4 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      {etat.dom === 'haltere' && <Regle label="Largeur du couloir" value={etat.largeur} min={0.02} max={1} step={0.02} onChange={(largeur) => change({ ...etat, largeur })} />}
      {etat.dom === 'peigne' && <Regle label="Pièce $k$" value={etat.k} min={1} max={4} step={1} format={(x) => String(x)} onChange={(k) => change({ ...etat, k })} />}
    </>
  ),
});
