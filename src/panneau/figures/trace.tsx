/**
 * Trace sur ]0,1[ et noyau H¹₀ : on construit devant soi la suite φ_n de la preuve. On coupe w'
 * près des bouts, on corrige l'intégrale avec θ, puis on prend la primitive. Les fonctions
 * lissées sont remplacées par des fonctions en escalier : les distances, elles, sont exactes.
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { w0: number; w1: number; n: number }
const N = 600;
const xs = Array.from({ length: N }, (_, i) => (i + 0.5) / N);
const w = (e: Pick<Etat, 'w0' | 'w1'>, x: number) => e.w0 + (e.w1 - e.w0) * x + Math.sin(Math.PI * x) + 0.3 * Math.sin(2 * Math.PI * x) + 0.25 * Math.sin(3 * Math.PI * x);
const dw = (e: Pick<Etat, 'w0' | 'w1'>, x: number) => e.w1 - e.w0 + Math.PI * (Math.cos(Math.PI * x) + 0.6 * Math.cos(2 * Math.PI * x) + 0.75 * Math.cos(3 * Math.PI * x));
/** Fonction d'intégrale 1, à support dans [0,35 ; 0,65]. */
const theta = (x: number) => (x > 0.35 && x < 0.65 ? (1 + Math.cos((2 * Math.PI * (x - 0.5)) / 0.3)) / 0.3 : 0);
const eps = (n: number) => 0.5 / (n + 1.5);
interface Table { psi: number[]; tilde: number[]; phi: number[]; brute: number[]; masse: number; dL2: number; dsup: number; wH1: number }
const calcul = memo((w0: number, w1: number, n: number): Table => {
  const e = { w0, w1 };
  const psi = xs.map((x) => (x < eps(n) || x > 1 - eps(n) ? 0 : dw(e, x)));
  const masse = psi.reduce((s, v) => s + v, 0) / N;
  const tilde = psi.map((v, i) => v - masse * theta(xs[i]!));
  const prim = (f: number[]) => { let s = 0; return f.map((v) => (s += v / N)); };
  const phi = prim(tilde);
  const l2 = (f: (i: number) => number) => Math.sqrt(xs.reduce((s, _, i) => s + f(i) ** 2, 0) / N);
  return {
    psi, tilde, phi, brute: prim(psi), masse,
    dL2: l2((i) => tilde[i]! - dw(e, xs[i]!)),
    dsup: Math.max(...phi.map((v, i) => Math.abs(v - w(e, (i + 1) / N)))),
    wH1: Math.hypot(l2((i) => w(e, xs[i]!)), l2((i) => dw(e, xs[i]!))),
  };
});
const lit = (e: Etat, n = e.n) => calcul(e.w0, e.w1, n);
const nulle = (e: Etat) => Math.abs(e.w0) < 1e-9 && Math.abs(e.w1) < 1e-9;
const bouts = (e: Etat) => `$w(0)=${nb(e.w0)}$ et $w(1)=${nb(e.w1)}$`;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const T = lit(etat);
  const pts = (f: readonly number[]): P2[] => f.map((v, i): P2 => [xs[i]!, v]);
  const ok = nulle(etat);
  const h = 1.4 * Math.max(1.2, ...courbe((x) => w(etat, x), 0, 1, 60).map((p) => p[1]));
  const m = Math.max(5, ...T.tilde, ...xs.filter((_, i) => i % 10 === 0).map((x) => Math.max(dw(etat, x), -T.masse * theta(x))));
  const e = eps(etat.n);
  return (
    <Pile>
      <Graphe x={[-0.03, 1.03]} y={[-0.42, h]} hauteur={224} titre={`w et φₙ, n = ${etat.n}`} gradue={[[0, '0'], [1, '1']]} label={`Fonction w et approximation phi_n pour n = ${etat.n}.`}>
        <Partie montre={montre} cles="w bord"><Curve points={courbe((x) => w(etat, x), 0, 1)} color={OBJET} width={2.6} /><Nom montre={montre} cle="w" x={0.72} y={w(etat, 0.72)} dx={8} dy={-8} text="w" color={OBJET} size={18} /></Partie>
        <Partie montre={montre} cles="phi"><Curve points={[[0, 0], ...pts(T.phi)]} color={ok ? RESULTAT : FAUX} width={2.2} /><Nom montre={montre} cle="phi" x={0.2} y={T.phi[Math.round(0.2 * N)]!} dx={10} dy={20} text="φₙ" color={ok ? RESULTAT : FAUX} size={17} /></Partie>
        <Partie montre={montre} cles="bord">{([[0, etat.w0], [1, etat.w1]] as const).map(([x, v]) => <g key={x}>{Math.abs(v) > 1e-9 && <Segment a={[x, 0]} b={[x, v]} color={FAUX} width={3} />}<Dot x={x} y={v} r={6.5} color={Math.abs(v) < 1e-9 ? AIDE : FAUX} /></g>)}</Partie>
      </Graphe>
      <Graphe x={[-0.03, 1.03]} y={[-1.05 * Math.max(4.6, -Math.min(...T.tilde)), 1.42 * m]} hauteur={190} titre="pentes : w′ et la version coupée puis corrigée" gradue={[[e, 'ε'], [1 - e, '1 − ε']]} label="Dérivée de w et dérivée corrigée.">
        <Partie montre={montre} cles="pente"><Curve points={courbe((x) => dw(etat, x), 0, 1)} color={OBJET} width={1.8} dash="6 4" /></Partie>
        <Partie montre={montre} cles="correction"><Aire points={xs.map((x): P2 => [x, -T.masse * theta(x)])} color={REPERE} opacity={0.35} /></Partie>
        <Partie montre={montre} cles="tilde"><Curve points={pts(T.tilde)} color={ok ? RESULTAT : FAUX} width={2.2} /></Partie>
      </Graphe>
    </Pile>
  );
}

const DIR = 'la ligne parle de fonctions de $H^1_0$ : elle vaut quelle que soit la fonction affichée';
export default definir<Etat>({
  titre: 'couper près des bouts, corriger, intégrer',
  portee: 'La fonction $w$ est une formule simple. Les $\\psi_n$ sont coupées net au lieu d’être lissées : l’idée et les distances sont les mêmes.',
  situations: [
    { id: 'nulles', nom: 'Traces nulles', etat: { w0: 0, w1: 0, n: 4 }, voir: 'On met la pente à $0$ près des bouts, on retire l’intégrale en trop avec la bosse violette : la primitive $\\varphi_n$ repart de $0$ et revient à $0$.' },
    { id: 'non-nulle', nom: '$w(0)\\ne0$', etat: { w0: 1, w1: 0, n: 4 }, voir: '$\\varphi_n$ part de $0$ et $w$ part de $1$ : la distance uniforme entre elles ne descend pas sous $1$. Aucune suite de $C^\\infty_c$ ne rejoint $w$ dans $H^1$.' },
  ],
  lectures: {
    'trace.intermediaire': {
      'd-H1': { montre: 'w', constat: () => vrai() },
      'd-H10': { montre: 'phi', constat: () => vrai() },
      'd-gamma': { montre: 'bord', constat: (e) => vrai(`$\\gamma w=(${nb(e.w0)}\\,;\\,${nb(e.w1)})$`), voir: 'La trace ne garde que les deux valeurs au bout.' },
      borne: { montre: 'w', constat: (e) => vrai(`$\\max|w|=${nb(Math.max(...courbe((x) => Math.abs(w(e, x)), 0, 1).map((p) => p[1])))}\\le\\sqrt2\\,\\|w\\|_{H^1}=${nb(Math.SQRT2 * lit(e).wH1)}$`), horsFigure: 'Cette majoration est toujours vraie dans $H^1$. Avec la seule norme $L^2$, elle tombe : $u_n(x)=(1-nx)^+$ garde $u_n(0)=1$ alors que $\\|u_n\\|_{L^2}\\to0$.' },
      cont: { montre: 'bord', constat: () => vrai() },
      's-dir': { montre: 'phi', constat: () => vrai(DIR) },
      gphi: { montre: 'phi bord', constat: () => vrai('$\\varphi_n$ est plate et nulle près des deux bouts') },
      gw: { montre: 'bord phi', constat: () => vrai(DIR) },
      dir: { constat: () => vrai() },
      's-rec': { montre: 'bord', constat: (e) => si(nulle(e), undefined, bouts(e)), horsFigure: 'Sans traces nulles, le théorème reste vrai : c’est la construction de $\\varphi_n$ qui ne peut plus rejoindre $w$.' },
      int: { montre: 'w pente', constat: (e) => si(nulle(e), undefined, Math.abs(e.w0) > 1e-9 ? `il manque $w(0)=${nb(e.w0)}$` : `$\\int_0^1w'=${nb(e.w1 - e.w0)}$`) },
      approx: { montre: 'pente', constat: () => vrai('on coupe $w\'$ sur $[0,\\varepsilon]$ et $[1-\\varepsilon,1]$, avec $\\varepsilon\\to0$') },
      correc: { montre: 'tilde correction', constat: (e) => si(nulle(e), `$\\|\\tilde\\psi_n-w'\\|_{L^2}=${nb(lit(e).dL2)}$ pour $n=${e.n}$, $${nb(lit(e, 40).dL2)}$ pour $n=40$`, `la correction ne disparaît pas : l’intégrale à retirer tend vers $\\int_0^1w'=${nb(e.w1 - e.w0)}$`), voir: 'La bosse violette retire exactement l’intégrale en trop. Quand $\\int w\'=0$, elle devient minuscule.' },
      prim: { montre: 'phi tilde', constat: () => vrai(`$\\varphi_n(1)=0$ : l’intégrale de $\\tilde\\psi_n$ est nulle`) },
      conv: { montre: 'phi w', constat: (e) => si(nulle(e), `écart uniforme : $${nb(lit(e).dsup, 3)}\\le${nb(lit(e).dL2, 3)}$`, `écart uniforme : $${nb(lit(e, 40).dsup)}$, même pour $n=40$`) },
      H1: { montre: 'phi w', constat: (e) => si(nulle(e), undefined, 'une limite dans $H^1$ garderait les valeurs $0$ aux bouts') },
      rec: { montre: 'phi w', constat: () => vrai('$w$ est dans le noyau quand ses deux bouts sont à $0$') },
      fin: { montre: 'bord w', constat: (e) => vrai(nulle(e) ? '$\\gamma w=0$ et $w\\in H^1_0$' : '$\\gamma w\\ne0$ et $w\\notin H^1_0$ : les deux vont ensemble') },
      'x-L2-approx': { montre: 'phi w bord', constat: (e) => si(nulle(e), 'vrai pour cette fonction, dont les bouts sont à $0$', `${bouts(e)} : $w$ est limite dans $L^2$ de fonctions de $C^\\infty_c$, sans être dans $H^1_0$`) },
      'x-prim': { montre: 'correction', constat: (e) => { const m = lit(e).masse; return si(Math.abs(m) < 5e-3, 'vrai ici : l’intégrale est déjà nulle', `la primitive de $\\psi_n$ vaut $${nb(m)}$ près de $1$, pas $0$`); } },
    },
  },
  Figure,
  hasard: (r, e) => ({ w0: nulle(e) ? 0 : 0.4 + 0.9 * r(), w1: nulle(e) ? 0 : r(), n: 1 + Math.floor(12 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={1} max={30} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="$w(0)$" value={etat.w0} min={-0.3} max={1.3} step={0.1} onChange={(v) => change({ ...etat, w0: Math.abs(v) < 0.05 ? 0 : v })} />
      <Regle label="$w(1)$" value={etat.w1} min={-0.3} max={1.3} step={0.1} onChange={(v) => change({ ...etat, w1: Math.abs(v) < 0.05 ? 0 : v })} />
    </>
  ),
});
