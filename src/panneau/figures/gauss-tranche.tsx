/**
 * Conditionner un vecteur gaussien : on coupe la cloche à Y = y. Toutes les tranches ont la même
 * largeur, et leurs centres sont alignés. Avec X = Y², la droite de régression est plate et le
 * résidu dépend encore de Y : seule la conclusion « affine » tombe.
 */
import { Curve, Dot, f2, Segment } from '@/atlas-interactif/kit2d';
import { ParamSurface, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { densite } from '../alea';
import { Aire, courbe, Nom, Pile } from '../communs';
import { nb, type V3 } from '../geometrie';
import { AIDE, FAUX, Graphe, net, OBJET, Partie, Regle, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si, vrai } from '../types';

type Cas = 'gauss' | 'parabole' | 'droite';
/** Y ~ N(0, 1) ; X gaussien d'écart type sx et de corrélation rho avec Y, ou X = Y², ou X = rho·sx·Y. */
interface Etat { cas: Cas; rho: number; sx: number; y: number }
const C = (e: Etat) => (e.cas === 'parabole' ? 0 : e.rho * e.sx);
const A = (e: Etat) => (e.cas === 'parabole' ? 2 : e.cas === 'droite' ? C(e) ** 2 : e.sx ** 2);
const mX = (e: Etat) => (e.cas === 'parabole' ? 1 : 0);
const reste = (e: Etat) => A(e) - C(e) ** 2;
const regression = (e: Etat, y: number) => mX(e) + C(e) * y;
/** Valeur de X quand elle est certaine. */
const certaine = (e: Etat, y: number) => (e.cas === 'parabole' ? y * y : C(e) * y);
const Y = 2.4;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { cas, y } = etat;
  const plein = cas === 'gauss';
  const mal = cas === 'parabole';
  const [kx, c, h] = [mal ? 0.62 : 0.72, mal ? 1.6 : 0, plein ? 4.6 : 3.4];
  const pt = (b: number, a: number, z: number): V3 => [0.95 * b, kx * (a - c), h * z - 0.6];
  const v = Math.sqrt(reste(etat));
  const joint = (b: number, a: number) => densite(b) * densite(a, regression(etat, b), v * v);
  const X = plein ? 3.1 * etat.sx : 4;
  const surface = net(montre, 'cloche');
  const [m, s] = [regression(etat, y), Math.sqrt(A(etat))];
  const [x0, x1] = mal ? [-0.9, 5.6] : [-3.4 * Math.max(1, etat.sx), 3.4 * Math.max(1, etat.sx)];
  const marg = (x: number) => (mal ? (x > 0.02 ? densite(Math.sqrt(x)) / Math.sqrt(x) : 0) : densite(x, 0, s * s));
  const cond = (x: number) => densite(x, m, v * v);
  const top = plein ? 1.6 * densite(0, 0, v * v) : 1.35;
  return (
    <Pile>
      <Toile label={`Loi du couple, coupée à Y = ${y.toFixed(2)}.`} camera={[3.7, -3.9, 2.9]} labels={[nom('y', pt(Y + 0.2, c, 0), 'Y', encre), nom('x', pt(-Y, X * (mal ? 1 : 0.9), 0), 'X', encre), nom('t', pt(y, plein ? m : certaine(etat, y), plein ? joint(y, m) : densite(y)), `Y = ${f2(y)}`, RESULTAT)]}>
        <Segment3 a={pt(-Y, c, 0)} b={pt(Y + 0.15, c, 0)} color={encre} width={0.8} /><Segment3 a={pt(-Y, mal ? 0 : -X, 0)} b={pt(-Y, X, 0)} color={encre} width={0.8} />
        {plein ? <ParamSurface key="cloche" f={(b, a) => pt(b, a, joint(b, a))} u={[-Y, Y, 60]} v={[-X, X, 70]} color={OBJET} opacity={surface ? 0.42 : 0.18} deps={[etat.rho, etat.sx]} /> : <ParamSurface key="mur" f={(b, q) => pt(b, certaine(etat, b), q * densite(b))} u={[mal ? -2 : -Y, mal ? 2 : Y, 90]} v={[0, 1, 2]} color={mal ? FAUX : OBJET} opacity={surface ? 0.6 : 0.25} deps={[cas, etat.rho, etat.sx]} />}
        <Segment3 a={pt(-Y, regression(etat, -Y), 0.002)} b={pt(Y, regression(etat, Y), 0.002)} color={AIDE} width={net(montre, 'droite') ? 3 : 1.5} />
        {plein ? <><ParamSurface f={(a, q) => pt(y, a, q * joint(y, a))} u={[-X, X, 70]} v={[0, 1, 2]} color={RESULTAT} opacity={net(montre, 'tranche') ? 0.55 : 0.22} deps={[y, etat.rho, etat.sx]} /><Polyline3 points={courbe((a) => joint(y, a), -X, X, 80).map(([a, z]) => pt(y, a, z))} color={RESULTAT} width={2.6} /></> : <Segment3 a={pt(y, certaine(etat, y), 0)} b={pt(y, certaine(etat, y), densite(y))} color={RESULTAT} width={4} />}
        <Point3 p={pt(y, m, 0)} color={AIDE} size={0.06} />
      </Toile>
      <Graphe x={[x0, x1]} y={[-0.16 * top, 1.3 * top]} hauteur={222} titre={`loi de X (gris), et loi de X sachant Y = ${f2(y)} (orange)`} gradue={mal ? [[0, '0'], [1, '1'], [4, '4']] : [[-2, '−2'], [0, '0'], [2, '2']]} label="Loi de X avant et après l'observation.">
        <Partie montre={montre} cles="marginale"><Aire points={courbe((x) => Math.min(1.2 * top, marg(x)), x0, x1, 400)} color="var(--text-2)" opacity={0.12} /><Curve points={courbe((x) => Math.min(1.2 * top, marg(x)), x0, x1, 400)} color="var(--text-2)" width={1.7} dash="6 4" /></Partie>
        <Partie montre={montre} cles="tranche">{plein ? <><Aire points={courbe(cond, x0, x1, 300)} color={RESULTAT} opacity={0.26} /><Curve points={courbe(cond, x0, x1, 300)} color={RESULTAT} width={2.6} /></> : <><Segment a={[certaine(etat, y), 0]} b={[certaine(etat, y), 0.95 * top]} color={RESULTAT} width={4} /><Nom montre={montre} cle="tranche" x={certaine(etat, y)} y={0.95 * top} dx={certaine(etat, y) > 3 ? -9 : 9} dy={6} anchor={certaine(etat, y) > 3 ? 'end' : 'start'} text="une seule valeur" color={RESULTAT} size={15.5} /></>}</Partie>
        <Partie montre={montre} cles="droite"><Dot x={m} y={0} r={6.5} color={AIDE} /><Nom montre={montre} cle="droite" x={m} y={0} dy={-10} dx={8} text="prédiction affine" color={AIDE} size={14.5} /></Partie>
      </Graphe>
    </Pile>
  );
}

const G = (e: Etat) => e.cas !== 'parabole';
export default definir<Etat>({
  titre: 'des tranches toutes pareilles',
  portee: 'Deux coordonnées réelles, avec $B=\\operatorname{Var}(Y)=1$. La formule reste la même pour des vecteurs, mais $B^{-1}$ devient alors l’inverse d’une matrice.',
  situations: [
    { id: 'gauss', nom: 'Couple gaussien', etat: { cas: 'gauss', rho: 0.75, sx: 1, y: 0.9 }, voir: 'Déplace $y$ : la tranche orange glisse le long de la droite sarcelle, sans changer de largeur. La largeur ne dépend pas de ce qu’on observe.' },
    { id: 'droite', nom: '$X=cY$', etat: { cas: 'droite', rho: 0.8, sx: 1, y: 0.9 }, voir: 'Le couple est gaussien, mais porté par une droite : aucune densité. La formule tient encore, avec une variance nulle.' },
    { id: 'parabole', nom: '$X=Y^2$', etat: { cas: 'parabole', rho: 0, sx: 1, y: 1.4 }, voir: 'La covariance est nulle et la droite de prédiction est plate. Pourtant $Y$ donne $X$ exactement : $R=Y^2-1$ dépend de $Y$.' },
  ],
  lectures: {
    'vecteurs-gaussiens.difficile': {
      'h-gauss': { montre: 'cloche', constat: (e) => si(G(e), `$A=${nb(A(e))}$, $B=1$, $C=${nb(C(e))}$`, 'la loi de $X=Y^2$ n’a rien de gaussien') },
      'h-R': { montre: 'droite', constat: (e) => vrai(`$R=X-${mX(e) ? '1' : `(${nb(C(e))}\\,Y)`}$ : l’écart vertical à la droite sarcelle`) },
      couple: { montre: 'cloche droite', constat: (e) => si(G(e), undefined, '$R=Y^2-1$ n’est pas gaussien') },
      cov: { montre: 'droite', constat: (e) => vrai(`$${nb(C(e))}-${nb(C(e))}\\times1=0$`) },
      indep: { montre: 'tranche droite', constat: (e) => si(G(e), undefined, '$R=Y^2-1$ est une fonction de $Y$'), voir: 'Déplace $y$ : la tranche, recentrée sur la droite, change-t-elle ?' },
      covR: { montre: 'tranche', constat: (e) => vrai(`$${nb(A(e))}-${nb(C(e) ** 2)}=${nb(reste(e))}$`) },
      loi: { montre: 'tranche droite', constat: (e) => si(G(e), `centre $${nb(regression(e, e.y))}$, variance $${nb(reste(e))}$`, `sachant $Y=${nb(e.y)}$, $X$ vaut exactement $${nb(e.y ** 2)}$`) },
      esp: { montre: 'droite tranche', constat: (e) => si(G(e), `pour $y=${nb(e.y)}$ : $${nb(regression(e, e.y))}$`, `la droite donne $1$ partout, alors que $\\mathbb E[X\\mid Y=2]=4$`) },
      fin: { montre: 'tranche droite', constat: (e) => si(G(e), undefined, `la formule annonce une loi de centre $1$ et de variance $2$ ; en réalité $X=${nb(e.y ** 2)}$, sans aucun hasard`) },
      'x-plus': { montre: 'tranche marginale', constat: (e) => (G(e) && Math.abs(C(e)) > 0.02 ? faux(`$\\operatorname{Cov}(R)=${nb(reste(e))}$, et $A+C^2=${nb(A(e) + C(e) ** 2)}$ : observer ne peut pas élargir`) : null) },
      'x-densite': { montre: 'cloche', constat: (e) => (e.cas === 'droite' ? faux('ce couple gaussien est porté par une droite : il n’a pas de densité') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, rho: e.cas === 'parabole' ? 0 : (r() < 0.5 ? -1 : 1) * (0.35 + 0.5 * r()), sx: e.cas === 'parabole' ? 1 : 0.7 + 0.5 * r(), y: (r() < 0.5 ? -1 : 1) * (0.3 + 1.5 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Valeur observée $y$" value={etat.y} min={-2} max={2} step={0.05} onChange={(y) => change({ ...etat, y })} />
      {etat.cas !== 'parabole' && <Regle label="Corrélation" value={etat.rho} min={-0.95} max={0.95} step={0.05} onChange={(rho) => change({ ...etat, rho })} />}
    </>
  ),
});
