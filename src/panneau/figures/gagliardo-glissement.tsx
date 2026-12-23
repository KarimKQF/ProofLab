/**
 * La semi-norme de Gagliardo comme une aire. On déplace u de h et on mesure l'écart ; le tout,
 * sommé en échelle logarithmique de h, est une aire. Vue fréquence par fréquence, changer ξ ne
 * fait que glisser une même courbe et changer sa hauteur. Pour s = 1 ou s = 0, une queue ne descend plus.
 */
import { ClippedCurve, Curve, Dot, f2, Poly, type P2 } from '@/atlas-interactif/kit2d';
import { Aire, courbe, integrale, Pile } from '../communs';
import { constante1, gamma } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { definir, faux, si, vrai } from '../types';

interface Etat { creneau: boolean; s: number; h: number; xi: number }
const S = 0.7;
const L = 1.6;
const u = (e: Etat, x: number) => (e.creneau ? (Math.abs(x) <= L / 2 ? 1 : 0) : Math.exp((-x * x) / (2 * S * S)));
/** ‖u(·+h) − u‖² dans L². */
const ecart = (e: Etat, h: number) => (e.creneau ? 2 * Math.min(h, L) : 2 * S * Math.sqrt(Math.PI) * (1 - Math.exp((-h * h) / (4 * S * S))));
const bon = (e: Etat) => e.s > 0 && e.s < 1;
/** [u]² et ∫|ξ|^{2s}|û|² : formules exactes, infinies quand il le faut. */
const semi = (e: Etat) => (!bon(e) ? Infinity : e.creneau ? (e.s < 0.5 ? (2 * L ** (1 - 2 * e.s)) / (e.s * (1 - 2 * e.s)) : Infinity) : (2 * S * Math.sqrt(Math.PI) * (4 * S * S) ** -e.s * gamma(1 - e.s)) / e.s);
const freq = (e: Etat) => (!e.creneau ? S ** (1 - 2 * e.s) * gamma(e.s + 0.5) : e.s <= 0 ? L : e.s < 0.5 ? semi(e) / constante1(e.s) : Infinity);
const phi = (s: number, xi: number) => constante1(s) * Math.abs(xi) ** (2 * s);

const R0 = -4;
const R1 = 3.4;
const GH = [[Math.log(0.03), 'h = 0,03'], [Math.log(0.1), '0,1'], [Math.log(0.3), '0,3'], [0, '1'], [Math.log(3), '3'], [Math.log(10), '10'], [Math.log(30), '30']] as const;
const HX = [[Math.log(0.1), 'h = 0,1'], [0, '1'], [Math.log(10), '10']] as const;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { s, h, xi } = etat;
  const ok = bon(etat);
  const rho = Math.log(h);
  const g = (r: number) => 2 * Math.exp(-2 * s * r) * ecart(etat, Math.exp(r));
  const w = (k: number) => (r: number) => 2 * Math.exp(-2 * s * r) * (2 - 2 * Math.cos(k * Math.exp(r)));
  const fini = semi(etat) < Infinity;
  const courbeU = courbe(g, R0, R1, 300);
  const top = 1.55 * Math.min(12, Math.max(...courbeU.map((p) => p[1])));
  const ondes = [courbe(w(1), R0, R1, 1100), courbe(w(xi), R0, R1, 1400)] as const;
  const haut = 1.45 * Math.max(...ondes.map((c) => Math.max(...c.map((p) => p[1]))));
  const deplacee = courbe((x) => u(etat, x + h), -4, 4, 480);
  const bande: P2[] = [...courbe((x) => u(etat, x), -4, 4, 480), ...[...deplacee].reverse()];
  const vif = fini ? RESULTAT : FAUX;
  return (
    <Pile>
      <Graphe x={[-4, 4]} y={[-0.2, 1.62]} hauteur={128} titre={`u, et u déplacée de h = ${f2(h)}`} gradue={[[-3, '−3'], [0, '0'], [3, '3']]} label={`Fonction et fonction déplacée de ${h.toFixed(2)}.`}>
        <Partie montre={montre} cles="ecart"><Poly points={bande} fill={vif} opacity={0.3} /></Partie>
        <Partie montre={montre} cles="u"><Curve points={courbe((x) => u(etat, x), -4, 4, 480)} color={OBJET} width={2.6} /></Partie>
        <Partie montre={montre} cles="ecart"><Curve points={deplacee} color={AIDE} width={2} /></Partie>
      </Graphe>
      <Graphe x={[R0, R1]} y={[-0.15 * top, top]} hauteur={158} titre="[u]² est l’aire sous cette courbe (h en échelle logarithmique)" gradue={GH} label="Écarts pondérés en fonction du logarithme de h.">
        <Partie montre={montre} cles="aire"><Aire points={courbeU} color={vif} opacity={0.26} /><ClippedCurve points={courbeU} domain={[R0, R1, -1, top]} color={vif} width={2.4} /></Partie>
        <Partie montre={montre} cles="ecart"><Dot x={rho} y={g(rho)} r={6} color={AIDE} /></Partie>
      </Graphe>
      <Graphe x={[R0, R1]} y={[-0.15 * haut, haut]} hauteur={158} titre={`une seule fréquence : ξ = ${f2(xi)} (violet), et ξ = 1`} gradue={HX} label={`Même calcul pour une onde de fréquence ${xi.toFixed(2)}.`}>
        <Partie montre={montre} cles="frequence"><Aire points={ondes[1]} color={ok ? REPERE : FAUX} opacity={0.16} /><Curve points={ondes[0]} color="var(--text-2)" width={1.5} dash="5 4" /><Curve points={ondes[1]} color={ok ? REPERE : FAUX} width={2} /></Partie>
      </Graphe>
    </Pile>
  );
}

const OU = (e: Etat) => (e.s >= 1 ? 'l’aire est infinie du côté des petits $h$' : 'l’aire est infinie du côté des grands $h$');
export default definir<Etat>({
  titre: 'des déplacements, une aire',
  portee: 'Le dessin est en dimension $1$, pour une cloche et pour un créneau. L’abscisse logarithmique est coupée à $h=0{,}02$ et $h=30$ ; les valeurs données, elles, viennent de formules exactes.',
  situations: [
    { id: 'cloche', nom: '$0<s<1$', etat: { creneau: false, s: 0.6, h: 0.9, xi: 2 }, voir: 'On déplace $u$ de $h$, on mesure l’écart, et on somme sur tous les $h$ : c’est l’aire orange. En bas, changer $\\xi$ fait glisser la courbe et change sa hauteur.' },
    { id: 'creneau', nom: 'Un créneau', etat: { creneau: true, s: 0.3, h: 0.6, xi: 2 }, voir: 'Un saut coûte un écart de taille $h$, pas $h^2$. Monte $s$ au-delà de $\\frac12$ : l’aire de gauche devient infinie. L’égalité reste vraie : les deux membres valent $+\\infty$.' },
    { id: 'un', nom: '$s=1$', etat: { creneau: false, s: 1, h: 0.9, xi: 2 }, voir: 'La courbe ne redescend plus vers la gauche : même pour une fonction très lisse, l’aire est infinie.' },
    { id: 'zero', nom: '$s=0$', etat: { creneau: false, s: 0, h: 0.9, xi: 2 }, voir: 'La courbe ne redescend plus vers la droite : deux copies très éloignées gardent toujours le même écart.' },
  ],
  lectures: {
    'gagliardo.intermediaire': {
      'h-u': { montre: 'u', constat: () => vrai() },
      'h-s': { montre: 'aire', constat: (e) => si(bon(e), `$s=${nb(e.s)}$`) },
      'd-gag': { montre: 'ecart aire', constat: () => vrai() },
      'e-cdv': { montre: 'ecart aire', constat: (e) => vrai(`$[u]^2=${nb(semi(e))}$`), voir: 'Déplace $h$ : le point sarcelle parcourt la courbe dont l’aire est $[u]^2$.' },
      'e-planch': { montre: 'ecart', constat: (e) => vrai(`pour $h=${nb(e.h)}$, les deux membres valent $${nb(ecart(e, e.h))}$`) },
      'e-tonelli': { montre: 'aire frequence', constat: () => vrai('la courbe orange est une somme de courbes comme la violette, une par fréquence') },
      'e-echelle': { montre: 'frequence', constat: (e) => vrai(bon(e) ? `pour $|\\xi|=${nb(e.xi)}$, l’aire est multipliée par $${nb(phi(e.s, e.xi) / phi(e.s, 1))}$ par rapport à $|\\xi|=1$` : 'les deux membres valent $+\\infty$'), voir: 'Prends $\\xi=2$ puis change $s$ : comment varie le rapport des deux aires ?' },
      'e-rot': { montre: 'frequence', constat: () => vrai('en dimension $1$, $\\omega=\\pm1$ : les deux courbes sont les mêmes') },
      'e-cst': { montre: 'frequence', constat: (e) => si(bon(e), `$C_{1,s}=${nb(constante1(e.s))}$`, OU(e)), voir: 'La courbe doit redescendre des deux côtés.' },
      fin: { montre: 'aire frequence', constat: (e) => si(bon(e), semi(e) < Infinity ? `$${nb(semi(e))}=${nb(constante1(e.s))}\\times${nb(freq(e), 3)}$` : 'les deux membres valent $+\\infty$', `$[u]^2=+\\infty$, et $\\int|\\xi|^{2s}|\\hat u|^2=${nb(freq(e))}$`) },
      'x-jac': { montre: 'frequence', constat: (e) => (bon(e) ? faux(`pour $|\\xi|=2$, l’aire est multipliée par $${nb(4 ** e.s)}$, et non par $${nb(2 * 4 ** e.s)}$`) : null) },
      'x-sans-carre': { montre: 'ecart', constat: (e) => (e.creneau ? null : faux(`pour $h=${nb(e.h)}$ : à gauche $${nb(Math.sqrt(ecart(e, e.h)))}$, à droite $${nb(integrale((k) => 4 * Math.abs(Math.sin((k * e.h) / 2)) * S * Math.exp((-S * S * k * k) / 2), 0, 12, 1200))}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, s: bon(e) ? (e.creneau ? 0.1 + 0.35 * r() : 0.15 + 0.7 * r()) : e.s, h: 0.15 + 2.2 * r(), xi: 0.5 + 2.3 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$s$" value={etat.s} min={0} max={1} step={0.05} onChange={(s) => change({ ...etat, s })} />
      <Regle label="Déplacement $h$" value={etat.h} min={0.05} max={5} step={0.05} onChange={(h) => change({ ...etat, h })} />
      <Regle label="Fréquence $|\xi|$" value={etat.xi} min={0.3} max={3} step={0.05} onChange={(xi) => change({ ...etat, xi })} />
    </>
  ),
});
