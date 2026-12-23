/**
 * H^s dans C_0 : v est une superposition d'ondes, et sa hauteur est bornée par l'aire de |û|. On
 * ajoute les fréquences jusqu'à N. Pour s > 1/2, l'aire est finie et v_N se stabilise ; en
 * dessous, l'aire est infinie et une pointe monte en 0 sans jamais s'arrêter.
 */
import { ClippedCurve, Curve, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { memo } from '../alea';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import { gamma } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { definir, faux, si, vrai } from '../types';

type Cas = 'grand' | 'petit' | 'limite';
interface Etat { cas: Cas; s: number; k: number }
/** Exposant de û(ξ) = (1+ξ²)^{−a/2} : u est dans H^s, de peu. */
const exposant = (e: Etat) => (e.cas === 'petit' ? 0.95 : e.s + 0.7);
const hat = (cas: Cas, a: number, x: number) => (cas === 'limite' ? 1 / ((1 + x) * Math.log(Math.E + x)) : (1 + x * x) ** (-a / 2));
const K = 1 / Math.sqrt(2 * Math.PI);
/** ∫_{|ξ|<N} |û|, en variable logarithmique. */
const masse = memo((cas: Cas, a: number, N: number): number => 2 * integrale((r) => Math.exp(r) * hat(cas, a, Math.exp(r)), -14, Math.log(N), 2400));
const total = (e: Etat) => (Math.sqrt(Math.PI) * gamma((exposant(e) - 1) / 2)) / gamma(exposant(e) / 2);
/** I_s et ‖u‖_{H^s}. */
const Is = (s: number) => (s > 0.5 ? (Math.sqrt(Math.PI) * gamma(s - 0.5)) / gamma(s) : Infinity);
const norme = memo((cas: Cas, s: number, a: number): number => Math.sqrt(cas === 'limite' ? 2 * integrale((r) => { const x = Math.exp(r); return x * (1 + x * x) ** s * hat(cas, a, x) ** 2; }, -14, 340, 40000) + 2 / 340 : (Math.sqrt(Math.PI) * gamma(a - s - 0.5)) / gamma(a - s)));
const N = (e: Etat) => 2 ** e.k;
const X = 4;
/** v_N : les fréquences jusqu'à N seulement. */
const onde = memo((cas: Cas, a: number, n: number): P2[] => {
  const m = Math.ceil(n / 0.03);
  const d = n / m;
  const w = Array.from({ length: m }, (_, i) => hat(cas, a, (i + 0.5) * d));
  const moitie = Array.from({ length: 101 }, (_, j): P2 => { const x = X * (j / 100) ** 2; let s = 0; for (let i = 0; i < m; i++) s += w[i]! * Math.cos((i + 0.5) * d * x); return [x, 2 * K * s * d]; });
  return [...moitie.slice(1).reverse().map(([x, y]): P2 => [-x, y]), ...moitie];
});

const R0 = -3;
const R1 = Math.log(1000);
const GX = [[Math.log(0.1), 'ξ = 0,1'], [0, '1'], [Math.log(10), '10'], [Math.log(100), '100'], [Math.log(1000), '1000']] as const;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, s } = etat;
  const ok = cas === 'grand';
  const a = exposant(etat);
  const n = N(etat);
  const vif = ok ? OBJET : FAUX;
  const f = (r: number) => Math.exp(r) * hat(cas, a, Math.exp(r));
  const p = (r: number) => Math.exp(r) * (1 + Math.exp(2 * r)) ** -s;
  const borne = K * masse(cas, a, n);
  return (
    <Pile>
      <Graphe x={[R0, R1]} y={[-0.24, 1.75]} hauteur={196} titre="aire de |û| et aire de w⁻ˢ, en échelle logarithmique" gradue={GX} label="Densités en fonction du logarithme de la fréquence.">
        <Partie montre={montre} cles="aire"><Aire points={courbe(f, R0, Math.log(n), 200)} color={vif} opacity={0.3} /><Curve points={courbe(f, R0, R1, 240)} color={vif} width={2.6} /></Partie>
        <Partie montre={montre} cles="poids"><ClippedCurve points={courbe(p, R0, R1, 240)} domain={[R0, R1, 0, 1.36]} color={ok ? AIDE : RESULTAT} width={2.2} dash="7 4" /></Partie>
        <Segment a={[Math.log(n), 0]} b={[Math.log(n), 1.2]} color={REPERE} width={1.6} dash="3 4" />
        <Nom montre={montre} cle="aire onde" x={Math.log(n)} y={1.2} dy={-7} anchor="middle" text={`N = ${n < 10 ? n.toFixed(1).replace('.', ',') : n.toFixed(0)}`} color={REPERE} size={15} />
      </Graphe>
      <Graphe x={[-X, X]} y={[-1.1, 6.6]} hauteur={258} titre="v, avec les fréquences jusqu’à N" gradue={[[-3, '−3'], [0, '0'], [3, '3']]} label={`Fonction reconstruite avec les fréquences jusqu'à ${n.toFixed(0)}.`}>
        <Partie montre={montre} cles="borne"><Segment a={[-X, borne]} b={[X, borne]} color={RESULTAT} width={2} dash="6 4" /><Nom montre={montre} cle="borne" x={X} y={borne} dx={-6} dy={-8} anchor="end" text="aire de |û|, divisée par √(2π)" color={RESULTAT} size={15} /></Partie>
        <Partie montre={montre} cles="onde"><Curve points={onde(cas, a, n)} color={vif} width={2.6} /></Partie>
      </Graphe>
    </Pile>
  );
}

const ok = (e: Etat) => e.cas === 'grand';
const POINTE = (e: Etat) => `$v_N(0)=${nb(K * masse(e.cas, exposant(e), N(e)))}$ pour $N=${nb(N(e), 0)}$, $${nb(K * masse(e.cas, exposant(e), 1e9))}$ pour $N=10^9$, et cela continue`;
export default definir<Etat>({
  titre: 'une hauteur bornée par l’aire de û',
  portee: 'Le dessin est en dimension $1$, où le seuil est $\\frac d2=\\frac12$, avec des transformées positives et connues. Les fréquences plus grandes que $N$ sont laissées de côté.',
  situations: [
    { id: 'grand', nom: '$s>\\frac d2$', etat: { cas: 'grand', s: 0.8, k: 4 }, voir: 'Augmente $N$ : l’aire bleue se stabilise, et $v$ aussi. Sa hauteur ne dépasse jamais le pointillé orange.' },
    { id: 'petit', nom: '$s<\\frac d2$', etat: { cas: 'petit', s: 0.4, k: 4 }, voir: 'Ici $\\hat u(\\xi)=(1+\\xi^2)^{-0{,}475}$ est dans $H^{0{,}4}$, mais son aire est infinie. Augmente $N$ : la pointe en $0$ monte sans fin.' },
    { id: 'limite', nom: '$s=\\frac d2$', etat: { cas: 'limite', s: 0.5, k: 4 }, voir: 'Au seuil, $\\hat u(\\xi)=\\frac1{(1+|\\xi|)\\ln(e+|\\xi|)}$ : la pointe monte encore sans limite, mais très lentement, comme $\\ln\\ln N$.' },
  ],
  lectures: {
    'injections-fractionnaires.intermediaire': {
      'h-s': { montre: 'poids', constat: (e) => si(ok(e), `$s=${nb(e.s)}$ et $\\frac d2=0{,}5$`, `$s=${nb(e.s)}$ et $\\frac d2=0{,}5$`) },
      'h-u': { montre: 'onde', constat: (e) => vrai(`$\\|u\\|_{H^s}=${nb(norme(e.cas, e.s, exposant(e)))}$`) },
      'd-norm': { montre: 'poids', constat: () => vrai() },
      'c-rad': { montre: 'poids', constat: (e) => si(ok(e), `$I_s=${nb(Is(e.s))}$`, 'l’aire sous le pointillé est infinie : il ne descend pas vers la droite'), voir: 'Regarde le pointillé vers les grandes fréquences.' },
      'c-cs': { montre: 'aire poids', constat: (e) => (ok(e) ? vrai(`$${nb(total(e))}\\le${nb(Math.sqrt(Is(e.s)) * norme(e.cas, e.s, exposant(e)))}$`) : vrai('les deux membres sont infinis : l’inégalité ne dit plus rien')) },
      'c-L1': { montre: 'aire', constat: (e) => si(ok(e), `$\\int|\\hat u|=${nb(total(e))}$`, `$\\int_{|\\xi|<N}|\\hat u|=${nb(masse(e.cas, exposant(e), N(e)))}$ pour $N=${nb(N(e), 0)}$, et cela croît sans limite`) },
      'd-v': { montre: 'onde', constat: (e) => (ok(e) ? vrai() : null) },
      'c-C0': { montre: 'onde', constat: (e) => si(ok(e), undefined, POINTE(e)), voir: 'Augmente $N$ : la courbe se stabilise-t-elle ?' },
      'c-rep': { montre: 'onde', constat: (e) => (ok(e) ? vrai() : null) },
      'c-sup': { montre: 'borne onde', constat: (e) => si(ok(e), `$${nb(K * total(e))}\\le${nb(K * Math.sqrt(Is(e.s)) * norme(e.cas, e.s, exposant(e)))}$`, POINTE(e)) },
      fin: { montre: 'onde borne', constat: (e) => si(ok(e), undefined, `aucun représentant borné : ${POINTE(e)}`) },
      'x-limite': { montre: 'poids', constat: (e) => faux(`en dimension $1$ : $\\int_{-N}^{N}(1+\\xi^2)^{-1/2}\\,d\\xi=${nb(2 * Math.asinh(N(e)))}$ pour $N=${nb(N(e), 0)}$, et cela croît comme $2\\ln N$`) },
      'x-RL2': { horsFigure: 'Toute fonction de $L^2$ est une transformée de Fourier. Or des créneaux de hauteur $1$ placés en $1,2,3,\\dots$, de largeurs $\\frac12,\\frac14,\\frac18,\\dots$, sont dans $L^2$ sans tendre vers $0$.' },
      'x-cst': { montre: 'borne', constat: () => faux(`pour $d=1$, $s=0{,}6$ et $\\hat u=w^{-s}$ : $\\sup|v|=${nb(K * Is(0.6))}$ et $\\|u\\|_{H^s}=${nb(Math.sqrt(Is(0.6)))}$`) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, s: ok(e) ? 0.65 + 1.1 * r() : e.s, k: 1.5 + 5.5 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Fréquences jusqu’à $N$" value={etat.k} min={1} max={8} step={0.25} format={(k) => (2 ** k < 10 ? (2 ** k).toFixed(1).replace('.', ',') : (2 ** k).toFixed(0))} onChange={(k) => change({ ...etat, k })} />
      {etat.cas === 'grand' && <Regle label="$s$" value={etat.s} min={0.6} max={2} step={0.05} onChange={(s) => change({ ...etat, s })} />}
    </>
  ),
});
