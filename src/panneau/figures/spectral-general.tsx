/**
 * Le spectre d'un opérateur auto-adjoint est réel : au-dessus du plan complexe, la hauteur est la
 * norme de (A − λ)⁻¹, soit l'inverse de la distance au spectre. Les murs ne se dressent que sur
 * l'axe réel, sous le toit 1/|Im λ|. Une rotation, ou un opérateur seulement symétrique, casse tout.
 */
import { definir, faux, si, vrai } from '../types';
import { nb, type V3 } from '../geometrie';
import { ParamSurface, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';

type Cas = 'auto' | 'rotation' | 'symetrique';
interface Etat { cas: Cas; a: number; b: number }
const VP = [-1.7, -1.05, -0.3, 0.45, 0.8, 1.6];
/** Distance de λ = a + ib au spectre. */
const distance = (cas: Cas, a: number, b: number) => (cas === 'auto' ? Math.min(...VP.map((v) => Math.hypot(a - v, b))) : cas === 'rotation' ? Math.min(Math.hypot(a, b - 1), Math.hypot(a, b + 1)) : Math.max(0, -b));
const HT = 3.2;
const h = 0.42;
const haut = (d: number) => h * Math.min(HT, 1 / Math.max(d, 1e-6));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { cas, a, b } = etat;
  const d = distance(cas, a, b);
  const mal = 1 / Math.max(d, 1e-9) > 1 / Math.abs(b) + 1e-6;
  const pt: V3 = [a, b, haut(d)];
  const paysage = net(montre, 'paysage');
  return (
    <Toile
      label={`Norme de l'inverse au-dessus du plan complexe, en lambda = ${a.toFixed(2)} + ${b.toFixed(2)} i.`}
      large={1.55} camera={[1.9, -4.3, 2.75]}
      labels={[nom('l', [a, b, 0], 'λ', encre), nom('r', [2.35, 0, 0], 'axe réel', encre), ...(cas === 'rotation' ? [nom('i', [0, 1, h * HT + 0.08], 'i', FAUX), nom('j', [0, -1, h * HT + 0.08], '−i', FAUX)] : []), ...(cas === 'symetrique' ? [nom('d', [-1.2, 0.9, h * HT + 0.1], 'dans le spectre', encre)] : [])]}
    >
      <ParamSurface
        f={(x, y) => [x, y, haut(distance(cas, x, y))]}
        u={[-2.3, 2.3, 92]}
        v={[-1.7, 1.7, 68]}
        color={OBJET}
        colorAt={(x, y) => { const t = haut(distance(cas, x, y)) / (h * HT); return [0.29 + 0.56 * t, 0.52 - 0.12 * t, 0.82 - 0.55 * t]; }}
        opacity={paysage ? 0.86 : 0.34}
        deps={[cas]}
      />
      {montre.has('toit') && <ParamSurface f={(x, y) => [x, y, haut(Math.abs(y)) + 0.012]} u={[-2.3, 2.3, 8]} v={[-1.7, 1.7, 68]} color={AIDE} opacity={0.4} />}
      <Segment3 a={[-2.4, 0, 0.004]} b={[2.4, 0, 0.004]} color={encre} width={1.6} />
      <Segment3 a={[0, -1.8, 0.004]} b={[0, 1.8, 0.004]} color={encre} width={0.8} dashed />
      {cas === 'auto' && VP.map((v) => <Point3 key={v} p={[v, 0, 0]} color={RESULTAT} size={0.05} />)}
      {cas === 'rotation' && [1, -1].map((v) => <Point3 key={v} p={[0, v, 0]} color={FAUX} size={0.06} />)}
      <Polyline3 points={Array.from({ length: 49 }, (_, i): V3 => [a + Math.abs(b) * Math.cos((i * Math.PI) / 24), b + Math.abs(b) * Math.sin((i * Math.PI) / 24), 0.012])} color={mal ? FAUX : AIDE} width={2} />
      <Segment3 a={[a, b, 0]} b={pt} color={REPERE} width={2.2} />
      <Point3 p={[a, b, 0]} color={encre} size={0.045} />
      <Point3 p={pt} color={REPERE} size={0.055} />
    </Toile>
  );
}

const AUTO = (e: Etat) => e.cas === 'auto';
const norme = (e: Etat) => 1 / distance(e.cas, e.a, e.b);
const ROT = 'pour la rotation, $\\langle Au,u\\rangle$ n’est pas réel : avec $u=(1,-i)$, $Au=iu$';
const DP = 'pour $\\operatorname{Im}\\lambda>0$, la fonction $e^{-i\\bar\\lambda x}$ est orthogonale à toute l’image de $A-\\lambda$';
const deux = (e: Etat, ok?: string, sym?: string) => (AUTO(e) ? vrai(ok) : faux(e.cas === 'rotation' ? 'pour $\\lambda=i$, valeur propre de la rotation' : sym));
export default definir<Etat>({
  titre: 'des murs sur l’axe réel, et nulle part ailleurs',
  portee: 'La première situation est une matrice diagonale réelle : le spectre y est fait de points. En dimension infinie, il peut remplir des intervalles, toujours sur l’axe réel. Les hauteurs sont coupées.',
  situations: [
    { id: 'auto', nom: '$A$ auto-adjoint', etat: { cas: 'auto', a: 0.15, b: 0.75 }, voir: 'La hauteur est $\\|(A-\\lambda)^{-1}\\|$. Le disque de rayon $|\\operatorname{Im}\\lambda|$ autour de $\\lambda$ ne touche jamais l’intérieur du spectre : loin de l’axe réel, tout est calme.' },
    { id: 'rotation', nom: 'Rotation d’un quart de tour', etat: { cas: 'rotation', a: 0.2, b: 0.8 }, voir: 'La matrice de la rotation a pour valeurs propres $\\pm i$ : deux pics se dressent hors de l’axe réel.' },
    { id: 'symetrique', nom: 'Seulement symétrique', etat: { cas: 'symetrique', a: 0.4, b: 0.7 }, voir: '$Au=iu\'$ sur $H^1_0(]0,+\\infty[)$ est symétrique et fermé. L’estimation tient encore, mais l’image de $A-\\lambda$ n’est plus dense : tout un demi-plan est dans le spectre.' },
  ],
  lectures: {
    'demonstration:spectral-general': {
      'h-hilbert': { constat: () => vrai() },
      'h-auto': { montre: 'paysage', constat: (e) => si(AUTO(e), undefined, e.cas === 'rotation' ? '$A^*=-A$' : '$A^*$ a un domaine plus grand : la condition $u(0)=0$ disparaît') },
      'h-lambda': { montre: 'point', constat: (e) => vrai(`$\\lambda=${nb(e.a)}${e.b < 0 ? '-' : '+'}${nb(Math.abs(e.b))}\\,i$`) },
      est: { montre: 'point toit', constat: (e) => si(e.cas !== 'rotation', undefined, ROT) },
      minor: { montre: 'paysage toit', constat: (e) => si(e.cas !== 'rotation', `hauteur $${AUTO(e) ? nb(norme(e)) : '\\ge0'}$, toit $${nb(1 / Math.abs(e.b))}$`, `ici le plus petit étirement de $A-\\lambda$ vaut $${nb(distance(e.cas, e.a, e.b))}$, et $|b|=${nb(Math.abs(e.b))}$`), voir: 'Le toit translucide est $\\frac1{|\\operatorname{Im}\\lambda|}$ : le paysage reste dessous.' },
      'minor-bar': { montre: 'paysage toit', constat: (e) => si(e.cas !== 'rotation', undefined, 'même calcul, de l’autre côté de l’axe réel') },
      inj: { montre: 'point', constat: (e) => si(e.cas !== 'rotation', undefined, '$i$ est valeur propre : $A-i$ n’est pas injectif') },
      'image-fermee': { constat: () => vrai() },
      'image-dense': { montre: 'paysage', constat: (e) => deux(e, undefined, DP) },
      surj: { montre: 'paysage', constat: (e) => deux(e, undefined, DP) },
      inv: { montre: 'paysage toit point', constat: (e) => deux(e, `$${nb(norme(e))}\\le${nb(1 / Math.abs(e.b))}$`, DP) },
      fin: { montre: 'paysage', constat: (e) => deux(e, 'les murs sont tous sur l’axe réel', 'tout le demi-plan $\\operatorname{Im}\\lambda>0$ est dans le spectre') },
      'x-vp': { montre: 'paysage', constat: (e) => (e.cas === 'symetrique' ? faux('ici $A-\\lambda$ est injectif, et $\\lambda$ est dans le spectre') : null) },
      'x-sym': { montre: 'paysage', constat: (e) => (e.cas === 'symetrique' ? faux('$Au=iu\'$ sur $H^1_0(]0,+\\infty[)$ est fermé et symétrique, et son spectre contient un demi-plan') : null) },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, a: -1.8 + 3.6 * q(), b: e.cas === 'symetrique' ? 0.2 + 1.2 * q() : (q() < 0.5 ? -1 : 1) * (0.2 + 1.2 * q()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\operatorname{Re}\lambda$" value={etat.a} min={-2.2} max={2.2} step={0.05} onChange={(a) => change({ ...etat, a })} />
      <Regle label="$\operatorname{Im}\lambda$" value={etat.b} min={-1.6} max={1.6} step={0.05} onChange={(b) => change({ ...etat, b: Math.abs(b) < 0.06 ? (b < 0 ? -0.1 : 0.1) : b })} />
    </>
  ),
});
