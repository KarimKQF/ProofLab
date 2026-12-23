/**
 * Feynman–Kac en relief : la solution u au-dessus du plan (temps, espace), et des
 * trajectoires relevées M_s = D_s u(s, X_s). La moyenne de M_s reste à la hauteur de départ.
 *  – cas régulier : X = B, u = e^{−(r + a²/2)(T−t)} cos(ax) ;
 *  – cas non intégrable : dX = −X² dB, X = 1/R ; u(t, x) = x est solution, mais la moyenne
 *    descend : l'EDP a une autre solution, avec la même donnée finale ;
 *  – « figée » : u(t, x) = cos(ax), qui n'est pas solution.
 */
import { ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, si, vrai } from '../types';
import { alea, brownien, memo, normale, repartition } from '../alea';
import { add3, nb, type V3 } from '../geometrie';
import { AIDE, FAUX, force, GRIS, OBJET, Regle, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';

type Cas = 'regulier' | 'explose' | 'figee';
interface Etat { cas: Cas; x: number; r: number }
const T = 1;
const A = 1.4;
const NIV = 7;
const M = 2 ** NIV;
const u = ({ cas, r }: Etat, t: number, x: number): number => (cas === 'explose' ? x : cas === 'figee' ? Math.cos(A * x) : Math.exp(-(r + (A * A) / 2) * (T - t)) * Math.cos(A * x));
/** L'autre solution de ∂_t v + ½x⁴ ∂_xx v = 0 avec v(T, x) = x : la vraie moyenne. */
const autre = (t: number, x: number): number => (t >= T - 1e-9 ? x : x * (2 * repartition(1 / (x * Math.sqrt(T - t))) - 1));
/** Moyenne exacte de M_s, partant de x à l'instant 0. */
const moyenne = (e: Etat, s: number): number => {
  if (e.cas === 'explose') return s <= 0 ? e.x : e.x * (2 * repartition(1 / (e.x * Math.sqrt(s))) - 1);
  if (e.cas === 'figee') return Math.exp((-A * A * s) / 2) * Math.cos(A * e.x);
  return u(e, 0, e.x);
};
const trajets = memo((cas: Cas, x: number): number[][] =>
  Array.from({ length: 9 }, (_, k) => {
    if (cas !== 'explose') return brownien(70 + k, NIV).map((b) => x + b);
    const g = normale(alea(40 + k));
    const p = [1 / x, 0, 0];
    const X = [x];
    for (let i = 0; i < M; i++) {
      for (let j = 0; j < 3; j++) p[j] = p[j]! + g() / Math.sqrt(M);
      X.push(1 / Math.hypot(...p));
    }
    return X;
  }),
);
/** Repère du dessin : temps vers la droite, espace en profondeur, valeur en hauteur. */
const place = (cas: Cas, t: number, x: number, z: number): V3 => (cas === 'explose' ? [2.6 * t - 1.3, 1.15 * (x - 1.25), 0.9 * z - 0.72] : [2.8 * t - 1.4, -0.62 * x, 1.05 * z + 0.3]);
/** Point de vue : de face pour le cas régulier ; du côté du départ quand deux surfaces se séparent. */
const VUE: Record<Cas, V3> = { regulier: [1.7, -4.7, 2.5], figee: [1.7, -4.7, 2.5], explose: [-2.9, -4.5, 2] };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas } = etat;
  const encre = useEncre();
  const explose = cas === 'explose';
  const X: [number, number, number] = explose ? [0.05, 2.45, 26] : [-2, 2, 34];
  const sol = explose ? 0 : -1.2;
  const bon = cas === 'regulier';
  const D = (s: number) => Math.exp(-etat.r * s);
  // Un point sur quatre : la trajectoire reste lisible en relief.
  const instants = Array.from({ length: M / 4 + 1 }, (_, i) => 4 * i);
  const releve = (p: number[]): V3[] => instants.map((i) => place(cas, i / M, p[i]!, D(i / M) * u(etat, i / M, p[i]!)));
  const tr = trajets(cas, etat.x);
  const visibles = tr.filter((p) => p.every((x) => x > X[0] && x < X[1])).slice(0, 3);
  const fan = visibles.length ? visibles : tr.slice(0, 2).map((p) => p.map((x) => Math.min(X[1], Math.max(X[0], x))));
  const m = Array.from({ length: 41 }, (_, i): V3 => place(cas, i / 40, etat.x, moyenne(etat, i / 40)));
  const depart = place(cas, 0, etat.x, u(etat, 0, etat.x));
  const coin = X[1];
  return (
    <Toile
      label={`Surface u, trajectoires relevées et leur moyenne, qui passe de ${moyenne(etat, 0).toFixed(2)} à ${moyenne(etat, T).toFixed(2)}.`}
      camera={VUE[cas]}
      view={VUE[cas]}
      labels={[
        nom('u', place(cas, 0, coin, u(etat, 0, coin)), explose ? 'u(t, x) = x' : 'u(t, x)', OBJET),
        ...(explose ? [nom('v', place(cas, 0, coin, autre(0, coin)), 'autre solution', FAUX)] : []),
        nom('g', place(cas, T, explose ? 1.9 : -0.9, u(etat, T, explose ? 1.9 : -0.9)), 'g', RESULTAT),
        nom('m', add3(m[explose ? 30 : 20]!, [0, 0, explose ? -0.05 : 0.12]), 'moyenne', bon ? RESULTAT : FAUX),
        nom('t', place(cas, 0.42, explose ? X[0] : X[1], sol), 'temps →', 'var(--text-2)'),
      ]}
    >
      <ParamSurface f={(t: number, x: number) => place(cas, t, x, u(etat, t, x))} u={[0, T, 26]} v={X} color={OBJET} opacity={0.42 * force(montre, 'surface')} deps={[cas, etat.r]} />
      {explose && <ParamSurface f={(t: number, x: number) => place(cas, t, x, autre(t, x))} u={[0, T, 26]} v={X} color={FAUX} opacity={0.38} deps={[cas]} />}
      {/* Cadre au sol : le plan (temps, espace). */}
      <Polyline3 points={[place(cas, 0, X[0], sol), place(cas, T, X[0], sol), place(cas, T, X[1], sol), place(cas, 0, X[1], sol), place(cas, 0, X[0], sol)]} color={GRIS} width={0.4} />
      <Polyline3 points={Array.from({ length: 41 }, (_, i): V3 => { const x = X[0] + (i / 40) * (X[1] - X[0]); return place(cas, T, x, u(etat, T, x)); })} color={RESULTAT} width={force(montre, 'bout') === 1 ? 1.5 : 0.8} />
      <Polyline3 points={instants.map((i) => place(cas, i / M, fan[0]![i]!, sol))} color={GRIS} width={0.6} />
      {fan.map((p, k) => (
        <group key={k}>
          <Polyline3 points={releve(p)} color={k ? AIDE : encre} width={(k ? 0.6 : 1) * force(montre, 'chemins')} />
          <Point3 p={releve(p).at(-1)!} color={k ? AIDE : encre} size={0.035} />
        </group>
      ))}
      <Polyline3 points={m} color={bon ? RESULTAT : FAUX} width={2 * force(montre, 'moyenne')} />
      <Point3 p={depart} color={encre} size={0.055} />
    </Toile>
  );
}

const MOY = (e: Etat) => `la moyenne passe de $${nb(moyenne(e, 0), 3)}$ à $${nb(moyenne(e, T), 3)}$`;
const FIGEE = 'le premier membre vaut $-\\frac{a^2}2\\cos(ax)$, pas $0$';
export default definir<Etat>({
  titre: 'la solution comme moyenne de valeurs finales',
  portee: 'Départ à l’instant $t=0$, échéance $T=1$. Quelques trajectoires pour voir ; les moyennes sont exactes.',
  situations: [
    { id: 'regulier', nom: 'Solution et mouvement brownien', etat: { cas: 'regulier', x: 0.35, r: 0.4 }, voir: 'Les trajectoires se promènent sur la surface, corrigées par $D_s$. Leur moyenne, le trait orange, reste à la hauteur de départ.' },
    { id: 'explose', nom: 'Sans l’intégrabilité', etat: { cas: 'explose', x: 1, r: 0 }, voir: 'Deux surfaces, même donnée finale, même équation $\\partial_tu+\\frac12x^4\\partial_{xx}u=0$. La moyenne suit la rouge, pas la bleue $u(t,x)=x$.' },
    { id: 'figee', nom: 'u n’est pas solution', etat: { cas: 'figee', x: 0.35, r: 0 }, voir: '$u(t,x)=\\cos(ax)$ ne dépend pas du temps et ne vérifie pas l’équation : la moyenne descend.' },
  ],
  lectures: {
    'feynman-kac.intermediaire': {
      'h-u': { montre: 'surface', constat: (e) => si(e.cas !== 'figee', undefined, FIGEE) },
      'h-g': { montre: 'bout', constat: () => vrai() },
      'h-X': { montre: 'chemins', constat: (e) => vrai(e.cas === 'explose' ? '$dX=-X^2\\,dB$' : '$X_s=x+B_s$') },
      'def-M': { montre: 'chemins', constat: () => vrai() },
      'h-int': { montre: 'chemins', constat: (e) => si(e.cas !== 'explose', 'la dérivée $\\partial_xu$ est bornée', '$\\mathbb E\\int_0^1X_s^4\\,ds=+\\infty$ : les pics sont trop hauts') },
      ito: { montre: 'chemins', constat: () => vrai() },
      edp: { montre: 'surface', constat: (e) => si(e.cas !== 'figee', undefined, 'il reste un terme en $ds$') },
      mart: { montre: 'moyenne', constat: (e) => si(e.cas === 'regulier', `la moyenne reste à $${nb(moyenne(e, 0), 3)}$`, MOY(e)) },
      bouts: { montre: 'bout chemins', constat: (e) => vrai(`$M_t=${nb(u(e, 0, e.x), 3)}$`) },
      fin: { montre: 'moyenne bout', constat: (e) => si(Math.abs(moyenne(e, T) - u(e, 0, e.x)) < 1e-9, `$${nb(u(e, 0, e.x), 3)}$ des deux côtés`, `$u(0,x)=${nb(u(e, 0, e.x), 3)}$, mais $\\mathbb E[D_Tg(X_T)]=${nb(moyenne(e, T), 3)}$`) },
      'x-sans': { montre: 'moyenne', constat: (e) => (e.cas === 'explose' ? si(false, undefined, MOY(e)) : e.cas === 'regulier' ? vrai('ici la condition d’intégrabilité est vraie') : null) },
      'x-signe': { montre: 'moyenne', constat: (e) => (e.cas === 'regulier' && e.r > 0.02 && Math.abs(Math.cos(A * e.x)) > 0.05 ? si(false, undefined, `avec le signe $+$, la moyenne passerait de $${nb(u(e, 0, e.x), 3)}$ à $${nb(u(e, 0, e.x) * Math.exp(2 * e.r), 3)}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => (e.cas === 'explose' ? { ...e, x: 0.5 + r() } : { ...e, x: -0.8 + 1.6 * r(), r: e.cas === 'regulier' ? 0.1 + 0.8 * r() : 0 }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Départ $x$" value={etat.x} min={etat.cas === 'explose' ? 0.3 : -2} max={2} step={0.05} onChange={(x) => change({ ...etat, x })} />
      {etat.cas === 'regulier' && <Regle label="Taux $r$" value={etat.r} min={0} max={1.2} step={0.05} onChange={(r) => change({ ...etat, r })} />}
    </>
  ),
});
