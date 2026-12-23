/**
 * Niveau régulier : S = {x² + y² − z² = c}. Pour c ≠ 0, une surface lisse avec un plan tangent
 * partout ; pour c = 0, un cône dont le sommet n'a pas de plan tangent (dF y est nulle).
 */
import { Arrow3, ParamSurface, Patch3, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, base2, mul3, nb, norm3, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';

interface Etat {
  c: number;
  /** Point p de S : longitude et hauteur. */
  th: number;
  h: number;
}
const HMAX = 1.2;
/** Point de S : pour c < 0, h choisit la nappe et la distance à l'axe. */
const surS = (c: number, th: number, h: number): V3 => {
  if (c >= 0) return [Math.sqrt(c + h * h) * Math.cos(th), Math.sqrt(c + h * h) * Math.sin(th), h];
  const r = Math.abs(h);
  return [r * Math.cos(th), r * Math.sin(th), (h < 0 ? -1 : 1) * Math.sqrt(r * r - c)];
};
const grad = (p: V3): V3 => [2 * p[0], 2 * p[1], -2 * p[2]];
const lire = (e: Etat) => {
  const p = surS(e.c, e.th, e.h);
  const g = grad(p);
  return { p, g, n: norm3(g), sommet: norm3(p) < 1e-6 };
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { c } = etat;
  const { p, g, n, sommet } = lire(etat);
  const [e1, e2] = base2(sommet ? [0, 0, 1] : g);
  const couleurS = montre.size === 0 || montre.has('S') ? 0.8 : 0.42;
  const courbe = Array.from({ length: 41 }, (_, k) => {
    const s = (k - 20) / 20;
    return surS(c, etat.th + 0.75 * s, c >= 0 ? etat.h + 0.32 * s : Math.max(0.02, Math.abs(etat.h) + 0.32 * s) * (etat.h < 0 ? -1 : 1));
  });
  const nappes = c >= 0 ? [[-HMAX, HMAX] as const] : ([[0.0001, HMAX], [-HMAX, -0.0001]] as const);
  return (
    <Toile
      label={`Surface x² + y² − z² = ${c.toFixed(2)}${sommet ? ', point p au sommet du cône' : ''}.`}
      camera={[4.2, 3, 2]}
      labels={[
        nom('S', surS(c, etat.th + 2.4, c >= 0 ? 1.2 : -1.1), 'S', OBJET),
        nom('p', add3(p, sommet ? [0.16, 0.16, 0.1] : unit3(g), sommet ? 1 : 0.16), 'p', 'var(--text)'),
        ...(net(montre, 'grad') && !sommet ? [nom('g', add3(p, unit3(g), 1.05), 'dF ≠ 0', REPERE)] : []),
        ...(montre.has('affine') && !sommet ? [nom('k', add3(mul3(e1, 0.8), e2, 0.8), 'Ker dF', AIDE)] : []),
      ]}
    >
      {nappes.map(([a, b], i) => (
        <ParamSurface key={i} f={(th, h) => surS(c, th, h)} u={[0, 2 * Math.PI, 60]} v={[a, b, 30]} color={OBJET} opacity={couleurS} deps={[c, i, couleurS]} />
      ))}
      <Point3 p={p} color={sommet ? FAUX : RESULTAT} size={0.07} />
      {net(montre, 'grad') && !sommet && <Arrow3 a={p} b={add3(p, unit3(g), Math.min(0.95, 0.42 * n))} color={REPERE} width={1.3} />}
      {net(montre, 'plan') && !sommet && <Patch3 c={p} a={e1} b={e2} s={0.55} color={RESULTAT} opacity={0.45} />}
      {montre.has('affine') && !sommet && <Patch3 c={[0, 0, 0]} a={e1} b={e2} s={0.75} color={AIDE} opacity={0.4} />}
      {net(montre, 'courbe') && !sommet && (
        <group>
          <Polyline3 points={courbe.map((q) => add3(q, unit3(grad(q)), 0.008))} color={AIDE} width={1.6} />
          <Arrow3 a={p} b={add3(p, unit3([courbe[21]![0] - courbe[19]![0], courbe[21]![1] - courbe[19]![1], courbe[21]![2] - courbe[19]![2]]), 0.75)} color={AIDE} width={1.1} />
        </group>
      )}
      {sommet && [0, 1, 2, 3, 4, 5].map((k) => <Polyline3 key={k} points={[surS(0, (k * Math.PI) / 3 + Math.PI, -0.8), surS(0, (k * Math.PI) / 3, 0.8)]} color={FAUX} width={1} />)}
    </Toile>
  );
}

const SOMMET = 'au sommet du cône, $dF=0$';
const regulier = (e: Etat) => Math.abs(e.c) > 1e-9;

export default definir<Etat>({
  titre: 'un niveau de $F(x,y,z)=x^2+y^2-z^2$',
  portee: 'La figure montre une seule application $F$, à valeurs dans $\\mathbb R$.',
  situations: [
    { id: 'nappe', nom: '$c=0{,}5$', etat: { c: 0.5, th: 0.6, h: 0.35 }, voir: 'Une surface lisse : en chaque point, $dF\\neq0$ et un plan tangent.' },
    { id: 'deux-nappes', nom: '$c=-0{,}5$', etat: { c: -0.5, th: 0.6, h: 0.6 }, voir: 'Deux morceaux, chacun lisse : la forme change, pas la conclusion.' },
    { id: 'cone', nom: '$c=0$', etat: { c: 0, th: 0.6, h: 0 }, voir: 'Au sommet, $dF=0$. Des droites de $S$ y passent dans toutes les directions du cône : aucun plan ne les contient.' },
  ],
  lectures: {
    'demonstration:niveau-regulier': {
      'h-lisse': { montre: 'S', constat: () => vrai('$F$ est un polynôme') },
      'h-surj': { montre: 'grad', constat: (e) => si(regulier(e), `en $p$, $\\|\\nabla F\\|=${nb(lire(e).n)}$`, SOMMET), voir: 'La flèche violette est $\\nabla F$ : $dF_p$ est surjective quand elle n’est pas nulle.' },
      'p-soit': { montre: 'grad', constat: () => vrai() },
      'p-rang': { montre: 'grad', constat: (e) => si(regulier(e), undefined, lire(e).sommet ? 'en $p$, $dF=0$ : rang $0$' : 'vrai en ce $p$, faux au sommet') },
      'p-ift': {
        montre: 'S grad',
        constat: (e) => {
          const { g } = lire(e);
          const i = [0, 1, 2].reduce((a, b) => (Math.abs(g[b]!) > Math.abs(g[a]!) ? b : a), 0);
          return si(regulier(e), `près de $p$, on tire $${['x', 'y', 'z'][i]}$ des deux autres`, 'au sommet, aucune coordonnée ne s’exprime en fonction des deux autres');
        },
        voir: 'Près de $p$, $S$ est un graphe : il suffit que $\\nabla F$ ait une composante non nulle.',
      },
      'p-carte': { montre: 'S plan', constat: (e) => si(regulier(e), undefined, 'pas de carte au sommet') },
      'sous-var': { montre: 'S', constat: (e) => si(regulier(e), undefined, 'près du sommet, $S$ est faite de deux cônes qui se touchent en un point'), voir: 'De près, une surface lisse ressemble à un plan. Le sommet du cône, lui, reste pointu quel que soit le grossissement.' },
      't-soit': { montre: 'courbe', constat: () => vrai() },
      't-incl': { montre: 'courbe grad', constat: () => vrai('$F$ est constante sur la courbe'), voir: 'La courbe reste sur $S$ : sa vitesse n’a pas de composante suivant $\\nabla F$.'.replace('vitesse', 'dérivée') },
      't-dim': { montre: 'plan grad', constat: (e) => si(regulier(e), '$3-1=2$', 'au sommet, $\\operatorname{Ker}dF=\\mathbb R^3$, de dimension $3$') },
      tangent: { montre: 'plan courbe', constat: (e) => si(regulier(e), undefined, 'au sommet, pas de plan tangent') },
      fin: { montre: 'S plan', constat: (e) => si(regulier(e), undefined, 'le cône n’est pas une surface lisse au sommet') },
      'x-un-point': { montre: 'grad S', constat: (e) => si(regulier(e), 'rien à redire ici', 'surjective ailleurs, pas au sommet : $S$ n’est pas une sous-variété') },
      'x-affine': { montre: 'affine plan', constat: (e) => (regulier(e) ? faux('le plan orange passe par $p$, l’espace $\\operatorname{Ker}dF_p$ passe par $0$') : vrai('sur le cône, les deux plans se confondent')), voir: '$T_pS$ est un espace vectoriel, donc il contient $0$. Le plan dessiné en $p$ est son translaté.' },
    },
  },
  Figure,
  hasard: (r, e) => (e.c === 0 ? { ...e, th: 6.28 * r(), h: r() < 0.5 ? 0 : 1.6 * r() - 0.8 } : { c: Math.sign(e.c) * (0.15 + 0.7 * r()), th: 6.28 * r(), h: 0.15 + 0.8 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Niveau $c$" value={etat.c} min={-1} max={1} step={0.05} onChange={(c) => change({ ...etat, c: Math.abs(c) < 0.04 ? 0 : c })} />
      <Regle label="Hauteur de $p$" value={etat.h} min={-1.2} max={1.2} step={0.05} onChange={(h) => change({ ...etat, h: Math.abs(h) < 0.03 ? 0 : h })} />
      <Regle label="Tour de $p$" value={etat.th} min={0} max={6.28} step={0.04} onChange={(th) => change({ ...etat, th })} />
    </>
  ),
});
