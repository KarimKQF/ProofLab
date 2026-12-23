/**
 * Passer à la limite dans g(u_n). Le système de Galerkin est résolu numériquement sur ]0,2π[, avec
 * g(r) = 2·max(r, 0). Deux écarts : une suite qui oscille (la limite faible oublie les oscillations,
 * g ne les oublie pas) et un g décroissant, qui fait croître la solution.
 */
import { Curve, Dot, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'monotone' | 'oscille' | 'decroit';
interface Etat { cas: Cas; n: number; t: number }
const T = 2;
const L = 2 * Math.PI;
const phi = (k: number, x: number) => Math.sin((k * x) / 2) / Math.sqrt(Math.PI);
const C0 = [0.5, 1.5, -0.45, 0.4, 0.15, -0.2, 0.1, 0.1];
const NX = 64;
const X = Array.from({ length: NX }, (_, i) => ((i + 0.5) * L) / NX);
const TAB = Array.from({ length: 8 }, (_, k) => X.map((x) => phi(k + 1, x)));
const PAS = 200;
/** Coefficients de u_n à chaque pas de temps (Runge–Kutta d'ordre 4). */
const resout = memo((n: number): number[][] => {
  const g = (c: readonly number[]) => {
    const v = X.map((_, i) => 2 * Math.max(0, c.reduce((s, a, k) => s + a * TAB[k]![i]!, 0)));
    return c.map((a, k) => (-((k + 1) ** 2) / 4) * a - v.reduce((s, y, i) => s + y * TAB[k]![i]!, 0) * (L / NX));
  };
  const plus = (a: readonly number[], b: readonly number[], h: number) => a.map((x, i) => x + h * b[i]!);
  const h = T / PAS;
  const out = [C0.slice(0, n)];
  for (let i = 0; i < PAS; i++) {
    const c = out[i]!;
    const k1 = g(c); const k2 = g(plus(c, k1, h / 2)); const k3 = g(plus(c, k2, h / 2)); const k4 = g(plus(c, k3, h));
    out.push(c.map((x, j) => x + (h / 6) * (k1[j]! + 2 * k2[j]! + 2 * k3[j]! + k4[j]!)));
  }
  return out;
});
const val = (c: readonly number[], x: number) => c.reduce((s, a, k) => s + a * phi(k + 1, x), 0);
const H = (c: readonly number[]) => c.reduce((s, a) => s + a * a, 0);
const bilan = memo((n: number): number[] => { const s = resout(n); let d = 0; const V = (c: readonly number[]) => c.reduce((a, b, k) => a + ((k + 1) ** 2 / 4) * b * b, 0); return s.map((c, i) => { if (i) d += ((V(c) + V(s[i - 1]!)) * T) / (2 * PAS); return H(c) + d; }); });
const U0 = H(C0);
/** Distance dans L²(0,T;H) entre deux solutions approchées. */
const ecart = (n: number, m: number) => { const a = resout(n); const b = resout(m); return Math.sqrt((a.reduce((s, c, i) => s + b[i]!.reduce((q, y, k) => q + (y - (c[k] ?? 0)) ** 2, 0), 0) * T) / PAS); };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, n, t } = etat;
  const GX = [[0, '0'], [L, '2π']] as const;
  if (cas === 'oscille') {
    const w = (s: number) => Math.sin((2 * Math.PI * n * s) / T);
    return (
      <Pile>
        <Graphe x={[0, T]} y={[-1.2, 1.9]} hauteur={164} titre={`wₙ au cours du temps, n = ${n}`} gradue={[[0, '0'], [T, 'T']]} label={`Oscillation de rang ${n}.`}>
          <Partie montre={montre} cles="u"><Curve points={courbe(w, 0, T, 900)} color={OBJET} width={2} /></Partie>
          <Partie montre={montre} cles="limite"><Segment a={[0, 0]} b={[T, 0]} color={OBJET} width={3} /></Partie>
        </Graphe>
        <Graphe x={[0, T]} y={[-0.25, 1.75]} hauteur={164} titre="g(wₙ) = max(wₙ, 0), et sa moyenne 1/π" gradue={[[0, '0'], [T, 'T']]} label="Partie positive de l'oscillation et sa moyenne.">
          <Partie montre={montre} cles="g"><Aire points={courbe((s) => Math.max(0, w(s)), 0, T, 900)} color={FAUX} opacity={0.35} /><Curve points={courbe((s) => Math.max(0, w(s)), 0, T, 900)} color={FAUX} width={1.7} /></Partie>
          <Partie montre={montre} cles="g limite"><Segment a={[0, 1 / Math.PI]} b={[T, 1 / Math.PI]} color={RESULTAT} width={2.6} /></Partie>
        </Graphe>
        <Graphe x={[0, L]} y={[-0.06, 0.34]} hauteur={132} titre="limites faibles : 0 pour wₙ, φ₁/π pour g(wₙ)" gradue={GX} label="Limites faibles.">
          <Partie montre={montre} cles="limite g"><Curve points={courbe((x) => phi(1, x) / Math.PI, 0, L)} color={RESULTAT} width={2.6} /><Segment a={[0, 0]} b={[L, 0]} color={OBJET} width={3} /></Partie>
        </Graphe>
      </Pile>
    );
  }
  const mal = cas === 'decroit';
  const i = Math.round((t / T) * PAS);
  const s = mal ? null : resout(n);
  const E = mal ? null : bilan(n);
  const u = (x: number) => (mal ? Math.exp(0.75 * t) * phi(1, x) : val(s![i]!, x));
  const haut = mal ? Math.exp(1.5 * T) : U0;
  return (
    <Pile>
      <Graphe x={[0, L]} y={mal ? [-0.5, 3.4] : [-1.35, 2.1]} hauteur={210} titre={mal ? `u(t) = exp(3t/4) φ₁, à t = ${f2(t)}` : `uₙ à l’instant t = ${f2(t)}, n = ${n}`} gradue={GX} label={`Solution à l'instant ${t.toFixed(2)}.`}>
        <Partie montre={montre} cles="depart"><Curve points={courbe((x) => (mal ? phi(1, x) : val(C0, x)), 0, L)} color="var(--line-strong)" width={1.6} dash="5 4" /></Partie>
        {!mal && <Partie montre={montre} cles="limite"><Curve points={courbe((x) => val(resout(8)[i]!, x), 0, L)} color={RESULTAT} width={2} dash="7 4" /></Partie>}
        {!mal && <Partie montre={montre} cles="g"><Aire points={courbe((x) => Math.max(0, u(x)), 0, L)} color={AIDE} opacity={0.28} /></Partie>}
        <Partie montre={montre} cles="u"><Curve points={courbe(u, 0, L)} color={mal ? FAUX : OBJET} width={2.6} /></Partie>
      </Graphe>
      <Graphe x={[0, T]} y={[-0.08 * haut, 1.5 * haut]} hauteur={190} titre={mal ? 'carré de la norme : il croît' : 'carré de la norme, plus l’intégrale accumulée'} gradue={[[0, '0'], [t, 't'], [T, 'T']]} label="Bilan en fonction du temps.">
        <Partie montre={montre} cles="borne"><Segment a={[0, mal ? 1 : U0]} b={[T, mal ? 1 : U0]} color={RESULTAT} width={2.2} /><Nom montre={montre} cle="borne" x={T} y={mal ? 1 : U0} dx={mal ? -30 : -6} dy={-8} anchor="end" text="‖u₀‖²" color={RESULTAT} size={15} /></Partie>
        <Partie montre={montre} cles="bilan">{mal ? <Curve points={courbe((x) => Math.exp(1.5 * x), 0, T)} color={FAUX} width={2.6} /> : <><Aire points={s!.map((c, j): P2 => [(j * T) / PAS, H(c)])} color={OBJET} opacity={0.3} /><Curve points={E!.map((y, j): P2 => [(j * T) / PAS, y])} color={AIDE} width={2.4} /></>}<Dot x={t} y={mal ? Math.exp(1.5 * t) : E![i]!} r={6} color={mal ? FAUX : AIDE} /></Partie>
      </Graphe>
    </Pile>
  );
}

const M = (e: Etat) => e.cas === 'monotone';
const O = (e: Etat) => e.cas === 'oscille';
const osc = (e: Etat, x: string, ok?: string) => (O(e) ? faux(x) : vrai(ok));
export default definir<Etat>({
  titre: 'la limite oublie les oscillations, pas g',
  portee: 'Le système de Galerkin est résolu numériquement, avec au plus huit modes : les courbes sont des calculs approchés, pas une preuve de convergence.',
  situations: [
    { id: 'monotone', nom: 'Toutes les hypothèses', etat: { cas: 'monotone', n: 3, t: 0.3 }, voir: '$g(r)=2\\max(r,0)$ freine les parties positives. En ajoutant des modes, $u_n$ rejoint la courbe orange : $g(u_n)$ suit.' },
    { id: 'oscille', nom: 'Une suite qui oscille', etat: { cas: 'oscille', n: 4, t: 0.3 }, voir: '$w_n$ oscille de plus en plus vite : sa limite faible est $0$. Mais $\\max(w_n,0)$ garde une moyenne $\\frac1\\pi$, alors que $\\max(0,0)=0$.' },
    { id: 'decroit', nom: '$g(r)=-r$', etat: { cas: 'decroit', n: 1, t: 1 }, voir: '$g$ décroît : il alimente la solution au lieu de la freiner. La norme croît, et la borne par $\\|u_0\\|$ tombe.' },
  ],
  lectures: {
    'galerkin.difficile': {
      'h-g': { montre: 'g', constat: (e) => si(e.cas !== 'decroit', M(e) ? '$g(r)=2\\max(r,0)$, avec $L=2$' : '$g(r)=\\max(r,0)$, avec $L=1$', '$g(r)=-r$ est décroissante') },
      'h-data': { montre: 'u', constat: (e) => si(!O(e), undefined, 'pour que $w_n$ soit solution, il faut un second membre $f_n$ dont la norme explose avec $n$') },
      gal: { montre: 'u', constat: () => vrai() },
      sign: { montre: 'g', constat: (e) => si(e.cas !== 'decroit', undefined, `$(g(u),u)_H=-\\|u\\|^2=-${nb(Math.exp(1.5 * e.t))}$`), horsFigure: 'Sans ce signe, la solution existe encore : une estimation avec un facteur exponentiel, donnée par Grönwall, suffit. C’est la borne de la preuve qui tombe.' },
      est: { montre: 'bilan borne', constat: (e) => (M(e) ? vrai(`à l’instant $t$ : $${nb(bilan(e.n)[Math.round((e.t / T) * PAS)]!)}\\le${nb(U0)}$`) : O(e) ? vrai('vrai pour chaque $n$, avec un second membre qui dépend de $n$') : si(e.t < 1e-9, 'à l’instant $0$ seulement', `$${nb(Math.exp(1.5 * e.t))}>1$ à l’instant $t$`)) },
      der: { montre: 'u', constat: (e) => osc(e, `la dérivée de $w_n$ est de taille $\\frac{2\\pi n}T=${nb((2 * Math.PI * e.n) / T, 1)}$ : pas de borne`) },
      ext: { montre: 'u limite', constat: (e) => osc(e, '$w_n\\rightharpoonup0$, mais $(w_n\')$ n’est pas bornée') },
      fort: { montre: 'u limite', constat: (e) => osc(e, '$\\|w_n\\|_{L^2(0,T;H)}=\\sqrt{T/2}=1$ : elle ne tend pas vers $0$', M(e) ? `$\\|u_{${e.n}}-u_8\\|=${nb(ecart(e.n, 8), 3)}$` : undefined), voir: 'Ajoute des modes et regarde l’écart avec la courbe orange.' },
      lip: { montre: 'g u', constat: (e) => osc(e, '$\\|g(w_n)-g(0)\\|$ ne tend pas vers $0$', M(e) ? `au plus $2\\times${nb(ecart(e.n, 8), 3)}$` : undefined) },
      lim: { montre: 'g limite', constat: (e) => osc(e, '$g(w_n)\\rightharpoonup\\frac1\\pi\\varphi_1$, et $g(0)=0$') },
      init: { montre: 'depart u', constat: (e) => (O(e) ? null : vrai()) },
      uniq: { constat: () => vrai() },
      fin: { montre: 'limite g', constat: (e) => osc(e, 'la limite $0$ ne résout pas l’équation limite : il y manque $\\frac1\\pi\\varphi_1$') },
      'x-faible-g': { montre: 'g limite', constat: (e) => (O(e) ? faux('$w_n\\rightharpoonup0$, et $\\max(w_n,0)\\rightharpoonup\\frac1\\pi\\varphi_1\\ne0$') : null), voir: 'La moyenne de la partie positive ne dépend pas de $n$.' },
      'x-grad': { horsFigure: 'Aucun terme en gradient n’apparaît dans l’équation affichée. Aubin–Lions rapproche les fonctions, pas leurs pentes : $\\frac1n\\sin(nx)$ tend vers $0$, et sa pente non.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: e.cas === 'decroit' ? 1 : 1 + Math.floor((O(e) ? 14 : 8) * r()), t: 0.05 + 1.8 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      {etat.cas !== 'decroit' && <Regle label={etat.cas === 'oscille' ? 'Rang $n$' : 'Nombre de modes $n$'} value={etat.n} min={1} max={etat.cas === 'oscille' ? 20 : 8} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />}
      {etat.cas !== 'oscille' && <Regle label="Instant $t$" value={etat.t} min={0} max={T} step={0.01} onChange={(t) => change({ ...etat, t })} />}
    </>
  ),
});
