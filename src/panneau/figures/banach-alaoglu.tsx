/**
 * Banach–Alaoglu vu sur trois vecteurs : une forme ℓ devient le point (ℓ(x), ℓ(y), ℓ(x+y)) d'une
 * boîte. La linéarité coupe la boîte par un plan ; les bornes |ℓ(v)| ≤ ‖v‖, une par vecteur,
 * taillent dans ce plan un polygone de plus en plus rond : l'image de la boule duale.
 */
import { definir, si, vrai } from '../types';
import { nb, type P2, type V3 } from '../geometrie';
import { ParamSurface, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';

interface Etat { tout: boolean; vecteurs: number; angle: number; norme: number }
const X: P2 = [1, 0];
const Y: P2 = [0.25, 0.95];
const XY: P2 = [X[0] + Y[0], X[1] + Y[1]];
const n2 = (p: P2) => Math.hypot(p[0], p[1]);
const BORNES: V3 = [n2(X), n2(Y), n2(XY)];
/** Échelle du dessin : la troisième coordonnée est plus longue que les autres. */
const k = 0.8;
const vers = (l: P2): V3 => [k * (l[0] * X[0] + l[1] * X[1]), k * (l[0] * Y[0] + l[1] * Y[1]), k * (l[0] * XY[0] + l[1] * XY[1])];
/** Vecteurs testés : x, y, x+y, puis d'autres directions régulières. */
const testes = (m: number): P2[] => [X, Y, XY, ...Array.from({ length: m }, (_, i): P2 => { const a = ((i + 0.5) * Math.PI) / Math.max(1, m); return [Math.cos(a), Math.sin(a)]; })];
/** Rayon permis aux formes de direction θ par les bornes |ℓ(v)| ≤ ‖v‖ des vecteurs testés. */
const permis = (m: number, th: number) => Math.min(...testes(m).map((v) => n2(v) / Math.max(1e-9, Math.abs(Math.cos(th) * v[0] + Math.sin(th) * v[1]))));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { tout, vecteurs, angle, norme } = etat;
  const [a, b, c] = BORNES.map((v) => k * v) as V3;
  const coins: V3[] = [[-a, -b, -c], [a, -b, -c], [a, b, -c], [-a, b, -c], [-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c]];
  const aretes = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]] as const;
  const l: P2 = [norme * Math.cos(angle), norme * Math.sin(angle)];
  const p = vers(l);
  const dehors = norme > 1.001;
  const bord = (f: (th: number) => number) => Array.from({ length: 181 }, (_, i): V3 => { const th = (i * Math.PI) / 90; const r = f(th); return vers([r * Math.cos(th), r * Math.sin(th)]); });
  const boite = net(montre, 'boite');
  const plan = net(montre, 'plan');
  const image = net(montre, 'image');
  return (
    <Toile
      label="Boîte des valeurs, plan de linéarité et image de la boule duale."
      camera={[-1.7, -3.7, 2.2]}
      labels={[nom('p', p, 'ℓ', dehors ? FAUX : OBJET), nom('x', [a, -b, -c], 'ℓ(x)', encre), nom('y', [-a - 0.25, b, -c], 'ℓ(y)', encre), nom('z', [-a, -b, c], 'ℓ(x+y)', encre)]}
    >
      {aretes.map(([i, j]) => <Segment3 key={`${i}${j}`} a={coins[i]!} b={coins[j]!} color={boite ? AIDE : '#5b6675'} width={boite ? 1.6 : 1} />)}
      <ParamSurface f={(u, th) => vers([u * permis(vecteurs, th) * Math.cos(th), u * permis(vecteurs, th) * Math.sin(th)])} u={[0, 1, 2]} v={[0, 2 * Math.PI, 180]} color={REPERE} opacity={plan ? 0.42 : 0.16} deps={[vecteurs]} />
      <Polyline3 points={bord((th) => permis(vecteurs, th))} color={REPERE} width={plan ? 2 : 1} />
      {tout ? <ParamSurface f={(u, th) => vers([2.2 * u * Math.cos(th), 2.2 * u * Math.sin(th)])} u={[0, 1, 2]} v={[0, 2 * Math.PI, 90]} color={FAUX} opacity={image ? 0.34 : 0.14} /> : <ParamSurface f={(u, th) => vers([u * Math.cos(th), u * Math.sin(th)])} u={[0, 1, 2]} v={[0, 2 * Math.PI, 120]} color={RESULTAT} opacity={image ? 0.62 : 0.2} />}
      <Polyline3 points={bord(() => (tout ? 2.2 : 1))} color={tout ? FAUX : RESULTAT} width={image ? 2.6 : 1.2} />
      <Point3 p={p} color={dehors ? FAUX : OBJET} size={0.065} />
    </Toile>
  );
}

const jeu = (e: Etat) => { let m = 0; for (let i = 0; i < 720; i++) m = Math.max(m, permis(e.vecteurs, (i * Math.PI) / 360) - 1); return m; };
export default definir<Etat>({
  titre: 'des formes rangées dans une boîte',
  portee: 'La vraie boîte a une arête par vecteur de $X$. On en montre trois, pour $X=\\mathbb R^2$ : le plan et l’ellipse sont les ombres de $L$ et de $\\Phi(B_{X\'})$ sur ces trois coordonnées.',
  situations: [
    { id: 'boule', nom: 'La boule duale', etat: { tout: false, vecteurs: 2, angle: 0.7, norme: 0.8 }, voir: 'Chaque forme est un point de la boîte. La linéarité impose le plan violet ; ajoute des vecteurs testés, et le polygone violet se resserre sur l’image orange.' },
    { id: 'tout', nom: 'Sans borne sur $\\ell$', etat: { tout: true, vecteurs: 2, angle: 0.7, norme: 1.9 }, voir: 'Avec toutes les formes de $X\'$, l’image sort de la boîte et file à l’infini dans le plan : plus de compact.' },
  ],
  lectures: {
    'banach-alaoglu.intermediaire:variante': {
      'h-X': { montre: 'image', constat: (e) => si(!e.tout, undefined, 'on garde toutes les formes, pas seulement la boule') },
      'd-P': { montre: 'boite', constat: () => vrai(`les trois arêtes : $[-${nb(BORNES[0])},${nb(BORNES[0])}]$, $[-${nb(BORNES[1])},${nb(BORNES[1])}]$, $[-${nb(BORNES[2])},${nb(BORNES[2])}]$`) },
      'd-Phi': { montre: 'point', constat: () => vrai(), voir: 'Tourne et allonge $\\ell$ : le point se déplace dans la boîte.' },
      'd-L': { montre: 'plan', constat: () => vrai(), voir: 'Le plan : la troisième coordonnée est la somme des deux premières.' },
      'p-compact': { montre: 'boite', constat: () => vrai('un produit de segments') },
      'p-image': { montre: 'boite image point', constat: (e) => si(!e.tout, undefined, `pour la forme affichée, $\\|\\ell\\|=${nb(e.norme)}$ : l’image de $X'$ sort de la boîte`), horsFigure: 'Pour la boule duale, cette borne est toujours vraie ; elle tombe quand on garde $X\'$ tout entier.' },
      'p-inj': { montre: 'point', constat: () => vrai('ici $\\ell(x)$ et $\\ell(y)$ suffisent à retrouver $\\ell$') },
      'p-homeo': { montre: 'image point', constat: () => vrai() },
      'l-ferme': { montre: 'plan', constat: () => vrai() },
      'l-egal': { montre: 'plan image', constat: (e) => si(!e.tout, `avec $${3 + e.vecteurs}$ vecteurs testés, le polygone dépasse encore de $${nb(jeu(e), 3)}$ ; avec tous les vecteurs, il ne reste que l’image`, 'l’image déborde de $P$, donc de $L$'), voir: 'Augmente le nombre de vecteurs testés.' },
      'l-compact': { montre: 'plan boite', constat: () => vrai() },
      fin: { montre: 'image', constat: (e) => si(!e.tout, undefined, 'l’image de $X\'$ n’est pas bornée') },
      'x-norme': { horsFigure: 'Dans le plan, la boule est aussi compacte pour la norme. La différence demande une infinité de directions : dans $\\ell^2$, les $e_n$ restent à distance $\\sqrt2$ les uns des autres.' },
      'x-suites': { horsFigure: 'Le contre-exemple demande un espace non séparable, par exemple $X=\\ell^\\infty$ et les formes $\\ell_n(x)=x_n$ : rien de tel dans une figure à trois coordonnées.' },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, vecteurs: Math.floor(10 * q()), angle: 6.28 * q(), norme: e.tout ? 1.3 + 0.8 * q() : 0.2 + 0.8 * q() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Autres vecteurs testés" value={etat.vecteurs} min={0} max={12} step={1} format={(x) => String(x)} onChange={(vecteurs) => change({ ...etat, vecteurs })} />
      <Regle label="Direction de $\ell$" value={etat.angle} min={0} max={6.28} step={0.02} onChange={(angle) => change({ ...etat, angle })} />
      <Regle label="Norme de $\ell$" value={etat.norme} min={0} max={etat.tout ? 2.2 : 1} step={0.02} onChange={(norme) => change({ ...etat, norme })} />
    </>
  ),
});
