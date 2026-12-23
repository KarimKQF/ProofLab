/**
 * Lemme de Minty, lu sur le graphe d'une fonction : u_n(x) = 1 + c·sin(2πnx), A(u) = a∘u. Le
 * nuage des points (u_n(x), A u_n(x)) a pour moyenne (u, χ). L'inégalité de Minty dit que le
 * rectangle entre (u, χ) et (v, Av) est toujours dans le sens de la montée.
 * Les moyennes sont calculées exactement ; v parcourt les constantes, ce qui suffit puisque
 * l'inégalité se lit point par point.
 */
import { Curve, Dot, DragOnCurve, Label, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb } from '../geometrie';
import { courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Op = 'cube' | 'palier' | 'moins';
interface Etat { a: Op; forte: boolean; n: number; v: number }

const A = (a: Op, r: number): number => (a === 'cube' ? r ** 3 : a === 'moins' ? -(r ** 3) : Math.sign(r - 1) * 1.6 * Math.max(0, Math.abs(r - 1) - 1));
const M = 360;
/** Moyenne de f(1 + c·sin θ) sur une période. */
const moy = (f: (r: number) => number, c: number): number => { let s = 0; for (let k = 0; k < M; k++) s += f(1 + c * Math.sin((2 * Math.PI * (k + 0.5)) / M)); return s / M; };
const ampli = (e: Etat, n = e.n): number => (e.forte ? 1 / n : 1);
/** Amplitude limite : 0 quand la convergence est forte. */
const limite = (e: Etat): number => (e.forte ? 0 : 1);
const chi = (e: Etat): number => moy((r) => A(e.a, r), limite(e));
const limsup = (e: Etat): number => moy((r) => A(e.a, r) * (r - 1), limite(e));
const VS = Array.from({ length: 141 }, (_, i) => -0.5 + (3 * i) / 140);
const minty = (e: Etat, v: number): number => (chi(e) - A(e.a, v)) * (1 - v);
/** Plus petite valeur d'une quantité quand v varie, et le v qui la donne. */
function pire(f: (v: number) => number): { v: number; m: number } {
  let best = { v: 0, m: Infinity };
  for (const v of VS) { const m = f(v); if (m < best.m) best = { v, m }; }
  return best;
}
const DOMAINE: Record<Op, [number, number]> = { cube: [-1.3, 9], palier: [-1.7, 1.7], moins: [-9, 1.3] };

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { a, n, v } = etat;
  const c = ampli(etat);
  const ch = chi(etat);
  const [y0, y1] = DOMAINE[a];
  const x0 = -0.75;
  const x1 = 2.75;
  const sens = minty(etat, v) >= -1e-9;
  const u = (x: number) => 1 + c * Math.sin(2 * Math.PI * n * x);
  const nuage = Array.from({ length: 48 }, (_, k): P2 => { const r = 1 + c * Math.sin((2 * Math.PI * (k + 0.5)) / 48); return [r, A(a, r)]; });
  const branche = courbe((r) => A(a, r), x0, x1).filter(([, y]) => y >= y0 && y <= y1);
  return (
    <Pile>
      <Graphe x={[0, 1]} y={[-0.35, 2.75]} hauteur={128} titre={`uₙ pour n = ${n}`} base={0} label={`Suite u_n pour n = ${n}, de moyenne 1.`}>
        <Partie montre={montre} cles="suite"><Curve points={courbe(u, 0, 1, 480)} color={OBJET} width={2.2} /></Partie>
        <Segment a={[0, 1]} b={[1, 1]} color={RESULTAT} width={1.6} dash="6 5" />
        <Nom montre={montre} cle="centre suite" x={1} y={1} dx={-6} dy={-7} anchor="end" text="u = 1" color={RESULTAT} />
      </Graphe>
      <Graphe x={[x0, x1]} y={[y0, y1]} hauteur={300} label={`Graphe de A, point moyen (1 ; ${ch.toFixed(2)}) et point v = ${v.toFixed(2)}.`} gradue={[[0, '0'], [1, '1'], [2, '2']]}>
        <Partie montre={montre} cles="rectangle v">
          <Poly points={[[1, ch], [v, ch], [v, A(a, v)], [1, A(a, v)]]} fill={sens ? AIDE : FAUX} stroke={sens ? AIDE : FAUX} opacity={0.24} width={1.4} />
        </Partie>
        <Partie montre={montre} cles="graphe v suite">
          <Curve points={branche} color="var(--text-2)" width={2} />
          <Nom montre={montre} cle="graphe" x={a === 'palier' ? 2.45 : 1.72} y={A(a, a === 'palier' ? 2.45 : 1.72)} dx={-10} dy={a === 'moins' ? 14 : -4} anchor="end" text="graphe de A" color="var(--text-2)" />
        </Partie>
        <Partie montre={montre} cles="suite centre">
          {nuage.map(([p, q], k) => <Dot key={k} x={p} y={q} r={4} color={OBJET} />)}
        </Partie>
        <Partie montre={montre} cles="centre rectangle">
          <Segment a={[1, A(a, 1)]} b={[1, ch]} color={RESULTAT} width={1.4} dash="4 4" />
          <Dot x={1} y={ch} r={7} color={RESULTAT} />
          <Label x={1} y={ch} dx={-11} dy={-6} anchor="end" text="(u, χ)" color={RESULTAT} size={16} halo />
        </Partie>
        <DragOnCurve curve={(s) => [s, A(a, s)]} s={v} range={[a === 'palier' ? -0.7 : -0.5, a === 'palier' ? 2.7 : 2]} onChange={(s) => change({ ...etat, v: s })} name="Point v sur le graphe" color={REPERE} label="v" dx={11} dy={a === 'moins' ? -9 : 19} step={0.05} />
      </Graphe>
    </Pile>
  );
}

const poids = (e: Etat) => { const p = pire((v) => minty(e, v)); return { ...p, ok: p.m >= -1e-6 }; };
const crochet = (e: Etat, c: number) => moy((r) => A(e.a, r) * (r - 1), c);

export default definir<Etat>({
  titre: 'une fonction qui monte et une suite qui oscille',
  portee: 'L’espace est $L^4(]0,1[)$ et $A$ agit point par point : $A(u)(x)=a(u(x))$. Les limites faibles sont des moyennes.',
  situations: [
    { id: 'forte', nom: 'Convergence forte', etat: { a: 'cube', forte: true, n: 3, v: 0.2 }, voir: 'Le nuage se resserre sur un point du graphe quand $n$ grandit : sa moyenne $(u,\\chi)$ y tombe aussi.' },
    { id: 'palier', nom: 'Faible seulement, mais $\\limsup=0$', etat: { a: 'palier', forte: false, n: 4, v: 2.4 }, voir: 'La suite oscille sans jamais converger fortement. Comme elle reste sur le palier de $A$, le point moyen est quand même sur le graphe : c’est le lemme de Minty.' },
    { id: 'sans-limsup', nom: 'Sans le $\\limsup$', etat: { a: 'cube', forte: false, n: 4, v: 1.25 }, voir: 'Le nuage suit une partie courbée du graphe : sa moyenne $(1,\\frac52)$ passe au-dessus. Pour $v=\\frac54$, le rectangle est dans le mauvais sens.' },
    { id: 'decroissant', nom: 'Sans monotonie', etat: { a: 'moins', forte: false, n: 4, v: 0 }, voir: 'Le graphe descend : le rectangle avec $v=0$ est dans le mauvais sens, alors que le $\\limsup$ est négatif.' },
  ],
  lectures: {
    'minty.intermediaire': {
      'h-mono': { montre: 'graphe', constat: (e) => si(e.a !== 'moins', 'le graphe ne descend jamais', 'le graphe descend') },
      'h-cv': { montre: 'suite centre', constat: (e) => vrai(`$u=1$ et $\\chi=${nb(chi(e))}$`), voir: 'Une limite faible est une moyenne : le point orange est la moyenne du nuage bleu.' },
      'h-ls': { montre: 'suite centre', constat: (e) => si(limsup(e) <= 1e-6, `$\\limsup=${nb(limsup(e), 3)}$`, `$\\limsup=${nb(limsup(e), 3)}>0$`) },
      's-v': { montre: 'v', constat: (e) => vrai(`$v=${nb(e.v)}$ et $Av=${nb(A(e.a, e.v))}$`), voir: 'Le point violet se déplace sur le graphe.' },
      dec: { montre: 'suite v', constat: (e) => { const c = ampli(e); return vrai(`les deux membres valent $${nb(moy((r) => (A(e.a, r) - A(e.a, e.v)) * (r - e.v), c), 3)}$`); } },
      pos: {
        montre: 'suite v graphe',
        constat: (e) => {
          const f = (v: number) => moy((r) => (A(e.a, r) - A(e.a, v)) * (r - v), ampli(e));
          const p = pire(f);
          return si(p.m >= -1e-6, `pour ce $v$ : $${nb(f(e.v), 3)}\\ge0$`, `pour $v=${nb(p.v)}$ : $${nb(p.m, 2)}<0$`);
        },
      },
      cv1: { montre: 'centre v', constat: (e) => vrai(`limite : $\\langle\\chi,u-v\\rangle=${nb(chi(e) * (1 - e.v), 3)}$`) },
      cv2: { montre: 'suite v', constat: (e) => vrai(`limite : $\\langle Av,u-v\\rangle=${nb(A(e.a, e.v) * (1 - e.v), 3)}$`) },
      lim: {
        montre: 'centre v',
        constat: (e) => {
          const p = pire((v) => limsup(e) + minty(e, v));
          return si(p.m >= -1e-6, `pour ce $v$ : $${nb(limsup(e), 3)}+(${nb(minty(e, e.v), 3)})\\ge0$`, `pour $v=${nb(p.v)}$, le second membre vaut $${nb(p.m, 2)}$`);
        },
      },
      fin: {
        montre: 'rectangle centre v',
        constat: (e) => { const p = poids(e); const ici = minty(e, e.v); return si(p.ok, `pour ce $v$ : $${nb(ici, 3)}\\ge0$`, ici < -1e-6 ? `pour ce $v$ : $${nb(ici, 3)}<0$` : `faux par exemple pour $v=${nb(p.v)}$ : $${nb(p.m, 3)}$`); },
        voir: 'Promène $v$ : le rectangle doit rester sarcelle. Rouge, il va contre le sens de la montée.',
      },
      'x-prod': {
        montre: 'suite centre',
        constat: (e) => { const g = moy((r) => A(e.a, r) * r, limite(e)); return si(Math.abs(g - chi(e)) < 1e-6, `ici oui : les deux valent $${nb(g, 3)}$`, `$\\langle Au_n,u_n\\rangle\\to${nb(g, 3)}$, alors que $\\langle\\chi,u\\rangle=${nb(chi(e), 3)}$`); },
      },
      'x-liminf': { montre: 'rectangle centre', constat: (e) => si(!(limsup(e) >= -1e-9 && !poids(e).ok), undefined, `$\\liminf=${nb(limsup(e), 3)}\\ge0$, et pourtant la conclusion est fausse`) },
    },
    'minty.intermediaire:variante': {
      'h-fort': { montre: 'suite', constat: (e) => si(e.forte, `$\\|u_n-u\\|_{L^4}=${nb(ampli(e) * 0.375 ** 0.25)}$ pour $n=${e.n}$`, `$\\|u_n-u\\|_{L^4}=${nb(0.375 ** 0.25)}$ pour tout $n$`) },
      'h-borne': { montre: 'graphe', constat: () => vrai() },
      'b-un': { montre: 'suite', constat: () => vrai('toutes les valeurs sont entre $0$ et $2$') },
      'b-Aun': { montre: 'graphe suite', constat: (e) => vrai(`$M=${nb(moy((r) => Math.abs(A(e.a, r)) ** (4 / 3), 1) ** 0.75)}$ convient`) },
      est: { montre: 'suite', constat: (e) => { const c = ampli(e); return vrai(`$${nb(Math.abs(crochet(e, c)), 3)}\\le${nb(moy((r) => Math.abs(A(e.a, r)) ** (4 / 3), 1) ** 0.75 * c * 0.375 ** 0.25, 3)}$`); }, voir: 'Augmente $n$ : en convergence forte, le majorant fond.' },
      fin: { montre: 'suite centre', constat: (e) => si(Math.abs(limsup(e)) < 1e-6, `$\\langle Au_n,u_n-u\\rangle=${nb(crochet(e, ampli(e)), 3)}$ pour $n=${e.n}$, limite $0$`, `la limite vaut $${nb(limsup(e), 3)}$, pas $0$`) },
      'x-faible': { montre: 'suite centre', constat: (e) => (e.forte ? vrai('ici la convergence est forte') : si(Math.abs(limsup(e)) < 1e-6, 'vrai ici, grâce au palier', `convergence faible seulement, et la limite vaut $${nb(limsup(e), 3)}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(8 * r()), v: -0.4 + 2.3 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={1} max={10} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="$v$" value={etat.v} min={-0.5} max={etat.a === 'palier' ? 2.7 : 2} step={0.05} onChange={(v) => change({ ...etat, v })} />
    </>
  ),
});
