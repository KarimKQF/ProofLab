/**
 * Transformer une dérivée : la courbe x ↦ e^{−ixξ}u(x) s'enroule autour de l'axe, et l'intégration
 * par parties compare deux intégrales dont l'écart est le déplacement entre les deux bouts. Quand
 * u tend vers 0, le tube se referme et l'écart disparaît ; pour u ≡ 1, il tourne sans fin.
 */
import { Dot, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { memo } from '../alea';
import { AxesComplexes, Pile } from '../communs';
import { complexe, tourneEtSomme, type Cx } from '../fourier';
import { nb, type V3 } from '../geometrie';
import { FAUX, force, Graphe, Legende, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { Cercle3, nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si, vrai } from '../types';

interface Etat { rapide: boolean; xi: number; R: number; b: number }
const u = (e: Etat, x: number) => (e.rapide ? (1 + e.b * x) * Math.exp((-x * x) / 2) : 1);
const du = (e: Etat, x: number) => (e.rapide ? (e.b - x - e.b * x * x) * Math.exp((-x * x) / 2) : 0);
const fois = (xi: number, [a, b]: Cx): Cx => [-xi * b, xi * a];
const cle = (e: Etat) => [e.rapide, e.xi, e.b] as const;
/** Les deux intégrales de l'égalité, sur [−R, R]. */
const paire = memo((rapide: boolean, xi: number, b: number, R: number): readonly [Cx, Cx] => {
  const e = { rapide, xi, R, b };
  return [tourneEtSomme((x) => du(e, x), xi, -R, R), fois(xi, tourneEtSomme((x) => u(e, x), xi, -R, R))];
});
const bouts = (e: Etat): Cx => { const [a, b] = [u(e, e.R), u(e, -e.R)]; return [Math.cos(e.R * e.xi) * (a - b), -Math.sin(e.R * e.xi) * (a + b)]; };
const taille = ([a, b]: Cx) => Math.hypot(a, b);
/** Transformées de u et de u' (fonction à décroissance rapide), écrites exactement. */
const chapeau = (e: Etat, xi: number): Cx => [Math.exp((-xi * xi) / 2), -e.b * xi * Math.exp((-xi * xi) / 2)];
const chapeauPrime = (e: Etat, xi: number): Cx => fois(xi, chapeau(e, xi));
const essai = (e: Etat) => (Math.abs(e.xi) < 0.25 ? 1 : e.xi);

const kx = 0.62;
const kr = 1.12;
function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { rapide, xi, R } = etat;
  const [A, B] = paire(...cle(etat), R);
  const helice = (x: number): V3 => [kx * x, -kr * Math.sin(x * xi) * u(etat, x), kr * Math.cos(x * xi) * u(etat, x)];
  const trace = (a: number, b: number) => { const n = Math.max(24, Math.ceil((b - a) * 26)); return Array.from({ length: n + 1 }, (_, i) => helice(a + ((b - a) * i) / n)); };
  const vif = rapide ? REPERE : FAUX;
  const tube = net(montre, 'tube');
  const bord = net(montre, 'bouts', 'bord');
  const fleche = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.09;
  return (
    <Pile>
      <Toile
        label={`Courbe enroulée autour de l'axe entre -${R.toFixed(1)} et ${R.toFixed(1)}, pour xi = ${xi.toFixed(1)}.`}
        camera={[2.75, -4, 1.55]}
        labels={[nom('d', [kx * R, 0, 0], 'R', encre), nom('g', [-kx * R, 0, 0], '−R', encre)]}
      >
        <Segment3 a={[-3.1, 0, 0]} b={[3.1, 0, 0]} color={encre} width={1} />
        <ParamSurface f={(x, t) => [kx * x, kr * u(etat, x) * Math.sin(t), kr * u(etat, x) * Math.cos(t)]} u={[-R, R, 90]} v={[0, 2 * Math.PI, 44]} color={OBJET} opacity={tube ? 0.22 : 0.1} deps={[rapide, etat.b, R]} />
        {R < 4.4 && <><Polyline3 points={trace(-4.6, -R)} color="#66717f" width={1} /><Polyline3 points={trace(R, 4.6)} color="#66717f" width={1} /></>}
        <Polyline3 points={trace(-R, R)} color={OBJET} width={tube ? 3 : 1.8} />
        {[-R, R].map((x) => (
          <group key={x}>
            <Cercle3 c={[kx * x, 0, 0]} n={[1, 0, 0]} r={Math.max(0.002, kr * Math.abs(u(etat, x)))} color={vif} width={bord ? 2 : 1} />
            <Segment3 a={[kx * x, 0, 0]} b={helice(x)} color={vif} width={bord ? 2.6 : 1.4} />
            <Point3 p={helice(x)} color={vif} size={0.06} />
          </group>
        ))}
      </Toile>
      <Graphe x={[-5, 5]} y={[-2.15, 2.15]} hauteur={267} titre="les deux intégrales sur [−R, R], nombres complexes" label={`Plan complexe : terme de bord de taille ${taille(bouts(etat)).toFixed(2)}.`}>
        <g opacity={0.5}><AxesComplexes x={[-5, 5]} y={[-2.15, 2.15]} /></g>
        <Partie montre={montre} cles="b"><Segment a={[0, 0]} b={[B[0], B[1]]} color={OBJET} width={3.4} arrow={taille(B) > 0.09} /></Partie>
        <Partie montre={montre} cles="a"><Segment a={[0, 0]} b={[A[0], A[1]]} color={RESULTAT} width={2.4} arrow={taille(A) > 0.09} /></Partie>
        <Partie montre={montre} cles="bord bouts"><Segment a={[B[0], B[1]]} b={[A[0], A[1]]} color={vif} width={2.4} dash="6 4" arrow={fleche([A[0], A[1]], [B[0], B[1]])} /></Partie>
        <Dot x={0} y={0} r={3.4} color="var(--text)" />
      </Graphe>
      <div style={{ opacity: Math.max(force(montre, 'a', 'b', 'bord'), 0.6) }}>
        <Legende
          montre={montre}
          items={[
            { cle: 'a', nom: "$\\int_{-R}^{R}e^{-ix\\xi}u'\\,dx$", color: RESULTAT },
            { cle: 'b', nom: '$i\\xi\\int_{-R}^{R}e^{-ix\\xi}u\\,dx$', color: OBJET },
            { cle: 'bord', nom: 'terme de bord, de taille', valeur: f2(taille(bouts(etat))), color: vif },
          ]}
        />
      </div>
    </Pile>
  );
}

const UN = 'le terme de bord $-2i\\sin(R\\xi)$ tourne avec $R$ : aucune limite';
export default definir<Etat>({
  titre: 'une courbe enroulée, et ses deux bouts',
  portee: 'On suit une seule fonction, $u(x)=(1+bx)e^{-x^2/2}$, et un seul $\\xi$ à la fois. Les intégrales sont calculées numériquement.',
  situations: [
    { id: 'rapide', nom: '$u$ décroît vite', etat: { rapide: true, xi: 2, R: 1.4, b: 0.5 }, voir: 'La courbe $e^{-ix\\xi}u(x)$ s’enroule autour de l’axe. Le déplacement entre ses deux bouts est le terme de bord, en violet. Augmente $R$ : le tube se referme, et les deux flèches se rejoignent.' },
    { id: 'un', nom: '$u\\equiv1$', etat: { rapide: false, xi: 2, R: 2.2, b: 0 }, voir: 'Le tube reste ouvert : ses bouts tournent sans se rapprocher de l’axe. Augmente $R$ : le terme de bord ne s’éteint jamais.' },
  ],
  lectures: {
    'plancherel.facile': {
      'h-u': { montre: 'tube', constat: (e) => si(e.rapide, undefined, '$u\\equiv1$ est bornée et $C^\\infty$, mais ne tend pas vers $0$') },
      'd-fourier': { constat: (e) => (e.rapide ? vrai() : null) },
      'd-xi': { montre: 'bouts', constat: (e) => vrai(`$\\xi=${nb(e.xi)}$ et $R=${nb(e.R)}$`) },
      's-schwartz': { montre: 'tube', constat: (e) => si(e.rapide, undefined, `$\\int_{-R}^{R}|u|\\,dx=2R=${nb(2 * e.R)}$ : cela grandit sans limite`) },
      's-bord': { montre: 'tube bouts', constat: (e) => si(e.rapide, `$|u(R)|=${nb(Math.abs(u(e, e.R)), 3)}$ et $|u(-R)|=${nb(Math.abs(u(e, -e.R)), 3)}$`, '$u(\\pm R)=1$ pour tout $R$'), voir: 'Augmente $R$ : les deux cercles des bouts se referment-ils ?' },
      ipp: { montre: 'a b bord', constat: (e) => { const [A, B] = paire(...cle(e), e.R); return vrai(`les deux membres valent $${complexe(A)}$ ; l’intégrale de droite, $${complexe(B)}$, et le bord, $${complexe(bouts(e))}$`); }, voir: 'La flèche violette va d’une intégrale à l’autre : c’est le déplacement entre les deux bouts de la courbe.' },
      lim: { montre: 'a b bord', constat: (e) => si(e.rapide, `il reste un écart de $${nb(taille(bouts(e)), 3)}$ pour $R=${nb(e.R)}$, et $${nb(taille(bouts({ ...e, R: 5 })), 3)}$ pour $R=5$`, UN), voir: 'Augmente $R$ : les deux flèches se rejoignent-elles ?' },
      res: { montre: 'a b', constat: (e) => si(e.rapide, `pour $\\xi=${nb(e.xi)}$ : $\\widehat{u'}(\\xi)=${complexe(chapeauPrime(e, e.xi))}$ et $\\hat u(\\xi)=${complexe(chapeau(e, e.xi))}$`, 'ni $\\hat u$ ni $\\widehat{u\'}$ ne sont donnés par l’intégrale') },
      fin: { montre: 'a b', constat: (e) => si(e.rapide, undefined, 'l’intégrale qui définit $\\hat u(0)$ diverge') },
      'x-signe': { montre: 'a b', constat: (e) => (e.rapide ? faux(`pour $\\xi=${nb(essai(e))}$ : à gauche $${complexe(chapeauPrime(e, essai(e)))}$, à droite $${complexe(fois(-essai(e), chapeau(e, essai(e))))}$`) : null) },
      'x-2pi': { montre: 'a b', constat: (e) => (e.rapide ? faux(`pour $\\xi=${nb(essai(e))}$ : à gauche $${complexe(chapeauPrime(e, essai(e)))}$, à droite $${complexe(fois(2 * Math.PI * essai(e), chapeau(e, essai(e))))}$`) : null) },
      'x-derive': { constat: (e) => { if (!e.rapide) return null; const x = essai(e); const g = Math.exp((-x * x) / 2); return faux(`pour $\\xi=${nb(x)}$ : à gauche $${complexe([-x * g, e.b * (x * x - 1) * g])}$, à droite $${complexe(chapeauPrime(e, x))}$`); } },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, xi: (r() < 0.5 ? -1 : 1) * (0.6 + 2.8 * r()), R: 0.8 + 2.4 * r(), b: e.rapide ? 0.2 + 0.6 * r() : 0 }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$R$" value={etat.R} min={0.4} max={4.6} step={0.1} onChange={(R) => change({ ...etat, R })} />
      <Regle label="Fréquence $\xi$" value={etat.xi} min={-4} max={4} step={0.1} onChange={(xi) => change({ ...etat, xi })} />
    </>
  ),
});
