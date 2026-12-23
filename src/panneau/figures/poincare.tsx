/**
 * Inégalité de Poincaré : une ligne brisée dont on déplace les sommets. Toutes les normes sont
 * exactes (morceaux affines). Les bouts peuvent quitter 0, et l'intervalle peut s'allonger.
 */
import { Curve, DraggablePoint, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai, type Constat } from '../types';
import { nb } from '../geometrie';
import { Aire, Barres, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { L: number; h: number[]; x: number }
const P = 6;
const pas = (e: Etat) => e.L / P;
const val = (e: Etat, x: number): number => { const s = Math.min(P - 1e-9, Math.max(0, x / pas(e))); const i = Math.floor(s); return e.h[i]! + (s - i) * (e.h[i + 1]! - e.h[i]!); };
/** ∫₀ˣ u'². */
const cumul = (e: Etat, x: number): number => { let s = 0; for (let i = 0; i < P; i++) { const l = Math.min(pas(e), Math.max(0, x - i * pas(e))); s += (((e.h[i + 1]! - e.h[i]!) / pas(e)) ** 2) * l; } return s; };
const D2 = (e: Etat) => cumul(e, e.L);
const U2 = (e: Etat) => { let s = 0; for (let i = 0; i < P; i++) { const [a, b] = [e.h[i]!, e.h[i + 1]!]; s += (pas(e) / 3) * (a * a + a * b + b * b); } return s; };
const nul = (e: Etat) => Math.abs(e.h[0]!) < 1e-9 && Math.abs(e.h[P]!) < 1e-9;
const XS = (e: Etat) => Array.from({ length: 61 }, (_, i) => (e.L * i) / 60);
const rapport = (e: Etat) => (D2(e) < 1e-12 ? Infinity : Math.sqrt(U2(e) / D2(e)));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { L, h, x } = etat;
  const pts = h.map((v, i): P2 => [i * pas(etat), v]);
  const haut = 1.75;
  const g = Array.from({ length: P }, (_, i) => ((h[i + 1]! - h[i]!) / pas(etat)) ** 2);
  const gmax = Math.max(1, ...g) * 1.5;
  const bords = nul(etat);
  const tenu = U2(etat) <= D2(etat) + 1e-9;
  const bar = Math.max(U2(etat), D2(etat), L * L * D2(etat), 0.1) * 1.5;
  const m = 0.04 * L;
  return (
    <Pile>
      <Graphe x={[-m, L + m]} y={[-1.05, haut]} hauteur={222} titre="u, à déformer" gradue={[[0, '0'], [L, L === 1 ? '1' : `L = ${String(L).replace('.', ',')}`]]} label="Fonction u, ligne brisée à sept sommets.">
        <Partie montre={montre} cles="u aire"><Aire points={pts} color={OBJET} opacity={0.2} /><Curve points={pts} color={OBJET} width={2.6} /></Partie>
        <Partie montre={montre} cles="x"><Segment a={[x, 0]} b={[x, val(etat, x)]} color={REPERE} width={3} /><Nom montre={montre} cle="x" x={x} y={0} dy={19} anchor="middle" text="x" color={REPERE} /></Partie>
        {h.map((v, i) => {
          const bout = i === 0 || i === P;
          return <DraggablePoint key={i} x={i * pas(etat)} y={v} onChange={(_, y) => change({ ...etat, h: h.map((w, j) => (j === i ? (bout && Math.abs(y) < 0.09 ? 0 : y) : w)) })} bounds={[i * pas(etat), i * pas(etat), -0.9, 1.5]} name={bout ? `Valeur au bord ${i ? 'droit' : 'gauche'}` : `Sommet ${i}`} color={bout ? (Math.abs(v) < 1e-9 ? AIDE : FAUX) : OBJET} r={bout ? 7.5 : 6} />;
        })}
      </Graphe>
      <Graphe x={[-m, L + m]} y={[-0.16 * gmax, gmax]} hauteur={124} titre="carré de la pente u′²" gradue={[[0, '0'], [x, 'x']]} label={`Intégrale de u' au carré jusqu'à x : ${cumul(etat, x).toFixed(2)}.`}>
        <Partie montre={montre} cles="pente x">
          {g.map((v, i) => { const [a, b] = [i * pas(etat), (i + 1) * pas(etat)]; const c = Math.min(b, Math.max(a, x)); return <g key={i}><Aire points={[[a, v], [b, v]]} color={RESULTAT} opacity={0.14} />{c > a && <Aire points={[[a, v], [c, v]]} color={RESULTAT} opacity={0.42} />}<Segment a={[a, v]} b={[b, v]} color={RESULTAT} width={2.2} /></g>; })}
        </Partie>
      </Graphe>
      <Graphe x={[0.3, 3.7]} y={[-0.16 * bar, bar]} hauteur={122} titre="les deux intégrales" gradue={L === 1 ? [[1, '∫ u²'], [2, '∫ u′²'], [3, '½ ∫ u′²']] : [[1, '∫ u²'], [2, '∫ u′²'], [3, 'L² ∫ u′²']]} label={`Intégrale de u carré ${U2(etat).toFixed(2)}, intégrale de u' carré ${D2(etat).toFixed(2)}.`}>
        <Partie montre={montre} cles="barres"><Barres v={[U2(etat), D2(etat), L === 1 ? D2(etat) / 2 : L * L * D2(etat)]} color={(i) => (i === 0 ? (tenu || L !== 1 ? OBJET : FAUX) : RESULTAT)} opacity={(i) => (i === 2 ? 0.45 : 0.9)} largeur={0.5} /></Partie>
        {!bords && <Nom montre={montre} cle="barres" x={3.7} y={bar} dx={-4} dy={17} anchor="end" text="un bout n’est pas à 0" color={FAUX} size={14.5} />}
      </Graphe>
    </Pile>
  );
}

const un = (f: (e: Etat) => Constat) => (e: Etat): Constat | null => (e.L === 1 ? f(e) : null);
const LONG = (e: Etat) => `l’intervalle est $]0,${nb(e.L)}[$, pas $]0,1[$`;
const comparer = (e: Etat, k = 1) => `$\\|u\\|=${nb(Math.sqrt(U2(e)))}$ et $${k === 1 ? '' : `${nb(k)}\\times`}\\|u'\\|=${nb(k * Math.sqrt(D2(e)))}$`;
const ponctuel = (e: Etat, facteur: (x: number) => number) => XS(e).map((x) => ({ x, d: val(e, x) ** 2 - facteur(x) * cumul(e, x) })).reduce((a, b) => (b.d > a.d ? b : a));
const ecartBord = (e: Etat) => `$u(0)=${nb(e.h[0]!)}$ et $u(${nb(e.L)})=${nb(e.h[P]!)}$`;

export default definir<Etat>({
  titre: 'une corde attachée aux deux bouts',
  portee: 'La fonction est une ligne brisée : elle est dans $H^1$, et dans $H^1_0$ quand ses deux bouts sont à $0$. Une fonction ne dit rien de la meilleure constante.',
  situations: [
    { id: 'attachee', nom: 'Nulle aux deux bouts', etat: { L: 1, h: [0, 0.55, 1.05, 1.2, 0.9, 0.35, 0], x: 0.4 }, voir: 'Pour monter à partir de $0$, il faut de la pente : $\\int u\'^2$ dépasse largement $\\int u^2$.' },
    { id: 'constante', nom: '$u=1$', etat: { L: 1, h: [1, 1, 1, 1, 1, 1, 1], x: 0.4 }, voir: 'Sans condition aux bouts, $u$ peut être grande sans aucune pente : $\\|u\\|=1$ et $\\|u\'\\|=0$. Aucune constante ne convient.' },
    { id: 'long', nom: 'Intervalle plus long', etat: { L: 4, h: [0, 0.5, 0.87, 1, 0.87, 0.5, 0], x: 3 }, voir: 'Sur une grande longueur, on monte en pente douce : $\\|u\\|$ dépasse $\\|u\'\\|$. Il faut le facteur $L$.' },
  ],
  lectures: {
    'poincare.facile': {
      'd-H10': { montre: 'u', constat: un(() => vrai()) },
      'd-phi': { montre: 'u', constat: (e) => (e.L !== 1 ? faux(LONG(e)) : si(nul(e), undefined, ecartBord(e))) },
      'd-u': { montre: 'u', constat: (e) => (e.L !== 1 ? faux(LONG(e)) : si(nul(e), undefined, `${ecartBord(e)} : $u$ n’est pas dans $H^1_0$`)) },
      zero: { montre: 'u', constat: un((e) => si(Math.abs(e.h[0]!) < 1e-9, undefined, `$u(0)=${nb(e.h[0]!)}$`)) },
      ftc: { montre: 'x pente', constat: un((e) => si(Math.abs(e.h[0]!) < 1e-9, `$u(x)=${nb(val(e, e.x))}$, tout vient de la pente`, `il manque $u(0)=${nb(e.h[0]!)}$`)) },
      cs: {
        montre: 'x pente',
        constat: un((e) => { const p = ponctuel(e, (x) => x); return si(p.d < 1e-9, `en $x$ : $${nb(val(e, e.x) ** 2)}\\le${nb(e.x)}\\times${nb(cumul(e, e.x))}=${nb(e.x * cumul(e, e.x))}$`, `en $x=${nb(p.x)}$ : $${nb(val(e, p.x) ** 2)}>${nb(p.x * cumul(e, p.x))}$`); }),
        voir: 'La hauteur en $x$ se paie avec l’aire orange vif, celle qui est à gauche de $x$.',
      },
      int1: { montre: 'barres', constat: un((e) => si(U2(e) <= D2(e) + 1e-9, `$${nb(U2(e))}\\le${nb(D2(e))}$`, `$${nb(U2(e))}>${nb(D2(e))}$`)) },
      int2: { montre: 'barres', constat: un((e) => si(U2(e) <= D2(e) / 2 + 1e-9, `$${nb(U2(e))}\\le${nb(D2(e) / 2)}$`, `$${nb(U2(e))}>${nb(D2(e) / 2)}$`)) },
      'ineg-phi': { montre: 'barres u', constat: un(() => vrai('déplace les sommets en gardant les bouts à $0$ : elle tient toujours')) },
      suite: { montre: 'u', constat: un((e) => si(nul(e), 'on arrondit les coins et on rentre un peu les bouts', 'les $\\varphi_n$ valent $0$ aux bouts, et la convergence $H^1$ garde cette valeur')) },
      'ineg-u': { montre: 'barres', constat: un((e) => si(U2(e) <= D2(e) + 1e-9, comparer(e), comparer(e))) },
      fin: { montre: 'barres u', constat: un((e) => si(U2(e) <= D2(e) + 1e-9, comparer(e), `${comparer(e)} : $C=1$ ne convient pas`)) },
      'x-H1': { montre: 'barres u', constat: un((e) => si(U2(e) <= D2(e) + 1e-9, 'vrai pour cette fonction', `${comparer(e)}`)) },
      'x-optimale': { montre: 'barres', constat: un((e) => (nul(e) ? faux(`ici $\\|u\\|/\\|u'\\|=${nb(rapport(e))}$, loin de $${nb(Math.SQRT1_2)}$ ; on ne dépasse jamais $\\frac1\\pi=${nb(1 / Math.PI)}$`) : vrai('la question ne se pose que pour $H^1_0$'))) },
      'x-quant': { horsFigure: 'Une seule fonction ne montre pas la différence : c’est l’ordre des quantificateurs. Une constante choisie après $u$ ne dit rien de commun à toutes les fonctions.' },
    },
    'poincare.facile:variante': {
      'd-H10': { montre: 'u', constat: () => vrai() },
      'd-phi': { montre: 'u', constat: (e) => si(nul(e), undefined, ecartBord(e)) },
      'd-u': { montre: 'u', constat: (e) => si(nul(e), undefined, `${ecartBord(e)} : $u$ n’est pas dans $H^1_0$`) },
      ftc: { montre: 'x pente', constat: (e) => si(Math.abs(e.h[0]!) < 1e-9, `$u(x)=${nb(val(e, e.x))}$`, `il manque $u(0)=${nb(e.h[0]!)}$`) },
      cs: { montre: 'x pente', constat: (e) => { const p = ponctuel(e, (x) => x); return si(p.d < 1e-9, `en $x=${nb(e.x)}$ : $${nb(val(e, e.x) ** 2)}\\le${nb(e.x * cumul(e, e.x))}$`, `en $x=${nb(p.x)}$ : $${nb(val(e, p.x) ** 2)}>${nb(p.x * cumul(e, p.x))}$`); } },
      int: { montre: 'barres', constat: (e) => si(U2(e) <= e.L ** 2 * D2(e) + 1e-9, comparer(e, e.L), comparer(e, e.L)) },
      suite: { montre: 'u', constat: (e) => si(nul(e), undefined, 'les $\\varphi_n$ valent $0$ aux bouts, et la convergence $H^1$ garde cette valeur') },
      fin: { montre: 'barres u', constat: (e) => si(U2(e) <= e.L ** 2 * D2(e) + 1e-9, comparer(e, e.L), comparer(e, e.L)) },
      'x-sans-facteur': { montre: 'x pente', constat: (e) => { const p = ponctuel(e, () => 1); return si(p.d < 1e-9, 'vrai pour cette fonction', `en $x=${nb(p.x)}$ : $${nb(val(e, p.x) ** 2)}>${nb(cumul(e, p.x))}$`); } },
      'x-sans-constante': { montre: 'barres', constat: (e) => si(U2(e) <= D2(e) + 1e-9, 'vrai pour cette fonction', comparer(e)) },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (!nul(e)) return { ...e, x: 0.1 + 0.8 * r() };
    if (e.L === 1) return { ...e, x: 0.1 + 0.85 * r(), h: [0, ...Array.from({ length: P - 1 }, () => -0.6 + 2 * r()), 0] };
    return { ...e, x: e.L * (0.5 + 0.4 * r()), h: [0, 0.5, 0.87, 1, 0.87, 0.5, 0].map((v) => v * (0.7 + 0.7 * r())) };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Point $x$" value={etat.x} min={0} max={etat.L} step={etat.L / 50} onChange={(x) => change({ ...etat, x })} />
      <Regle label="Longueur de l’intervalle" value={etat.L} min={0.5} max={5} step={0.5} onChange={(L) => change({ ...etat, L, x: Math.min(L, (etat.x * L) / etat.L) })} />
    </>
  ),
});
