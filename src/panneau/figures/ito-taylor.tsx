/**
 * Formule d'Itô : f(B_t) − f(0) découpé en trois contributions, au fil du temps. À gauche en
 * haut, un pas vu sur le graphe de f : la tangente ne suffit pas, la parabole si.
 */
import { Curve, Dot, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { brownien, memo } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, GRIS, Legende, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'cos' | 'carre' | 'abs';
interface Etat { cas: Cas; niveau: number; pas: number; graine: number }
const FIN = 12;
interface F { f: (x: number) => number; d1: (x: number) => number; d2: (x: number) => number; d3: (x: number) => number }
const FONCTIONS: Record<Cas, F> = {
  cos: { f: (x) => -Math.cos(x), d1: Math.sin, d2: Math.cos, d3: (x) => -Math.sin(x) },
  carre: { f: (x) => (x * x) / 2, d1: (x) => x, d2: () => 1, d3: () => 0 },
  abs: { f: Math.abs, d1: Math.sign, d2: () => 0, d3: () => 0 },
};
const NOM: Record<Cas, string> = { cos: 'f(x) = −cos x', carre: 'f(x) = x²/2', abs: 'f(x) = |x|' };
const trajet = memo((graine: number) => brownien(graine, FIN));
interface Bilan { total: P2[]; un: P2[]; deux: P2[]; reste: P2[]; trois: number; cubes: number }
/** Contributions cumulées au niveau donné, le long de la trajectoire. */
const bilan = memo((cas: Cas, niveau: number, graine: number): Bilan => {
  const { f, d1, d2, d3 } = FONCTIONS[cas];
  const b = trajet(graine);
  const h = 2 ** (FIN - niveau);
  const o: Bilan = { total: [[0, 0]], un: [[0, 0]], deux: [[0, 0]], reste: [[0, 0]], trois: 0, cubes: 0 };
  let u = 0;
  let v = 0;
  for (let i = 0; i < 2 ** niveau; i++) {
    const x = b[i * h]!;
    const d = b[(i + 1) * h]! - x;
    u += d1(x) * d;
    v += (d2(x) * d * d) / 2;
    o.trois += (d3(x) * d ** 3) / 6;
    o.cubes += Math.abs(d) ** 3;
    const t = (i + 1) / 2 ** niveau;
    const T = f(x + d) - f(0);
    o.total.push([t, T]);
    o.un.push([t, u]);
    o.deux.push([t, v]);
    o.reste.push([t, T - u - v]);
  }
  return o;
});
/** ½∫f''(B_s)ds et ⅙∫f'''(B_s)ds sur le découpage le plus fin. */
const integrales = memo((cas: Cas, graine: number): { demi: number; sixieme: number } => {
  const b = trajet(graine);
  const n = b.length - 1;
  const m = (g: (x: number) => number) => b.slice(0, n).reduce((s, x) => s + g(x), 0) / n;
  return { demi: m(FONCTIONS[cas].d2) / 2, sixieme: m(FONCTIONS[cas].d3) / 6 };
});
const fin = (l: P2[]) => l.at(-1)![1];
/** Deux décimales, à la française, sans « −0,00 ». */
const court = (v: number) => (Math.abs(v) < 0.005 ? '0,00' : v.toFixed(2).replace('.', ',').replace('-', '−'));
const lit = (e: Etat, niveau = e.niveau) => bilan(e.cas, niveau, e.graine);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, niveau, graine } = etat;
  const { f, d1, d2 } = FONCTIONS[cas];
  const b = trajet(graine);
  const n = 2 ** niveau;
  const h = 2 ** (FIN - niveau);
  const i = Math.min(n - 1, etat.pas);
  const x = b[i * h]!;
  const y = b[(i + 1) * h]!;
  const large = Math.max(0.55, 1.7 * Math.abs(y - x));
  const c = (x + y) / 2;
  const U: [number, number] = [c - large, c + large];
  const xs = Array.from({ length: 61 }, (_, k) => U[0] + (k / 60) * (U[1] - U[0]));
  const vals = xs.map(f);
  const tang = (z: number) => f(x) + d1(x) * (z - x);
  const para = (z: number) => tang(z) + (d2(x) * (z - x) ** 2) / 2;
  const bas = Math.min(...vals, f(x), tang(y));
  const ht = Math.max(...vals) - bas || 1;
  const Y: [number, number] = [bas - 0.22 * ht, bas + 1.35 * ht];
  const o = lit(etat);
  const toutes = [...o.total, ...o.un, ...o.deux, ...o.reste].map((p) => p[1]);
  const [m0, m1] = [Math.min(-0.15, ...toutes), Math.max(0.15, ...toutes)];
  const e = m1 - m0;
  const faible = Math.abs(fin(o.reste)) < 0.12;
  const series: [string, P2[], string, string][] = [
    ['$f(B_1)-f(0)$', o.total, 'var(--text)', 'total'],
    ['ordre $1$', o.un, OBJET, 'un'],
    ['ordre $2$', o.deux, RESULTAT, 'deux'],
    ['reste', o.reste, faible ? GRIS : FAUX, 'reste'],
  ];
  return (
    <div className="space-y-1">
      <Plot xDomain={U} yDomain={Y} width={620} height={170} padding={4} grid={false} ariaLabel={`Pas numéro ${i + 1} : de ${x.toFixed(2)} à ${y.toFixed(2)}.`}>
        <Curve points={xs.map((z): P2 => [z, f(z)])} color="var(--text)" width={2.4} />
        <Partie montre={montre} cles="un taylor"><Curve points={xs.map((z): P2 => [z, tang(z)]).filter((p) => p[1] > Y[0] && p[1] < Y[1])} color={OBJET} width={2} /></Partie>
        <Partie montre={montre} cles="deux taylor">
          {cas !== 'abs' && <Curve points={xs.map((z): P2 => [z, para(z)]).filter((p) => p[1] > Y[0] && p[1] < Y[1])} color={RESULTAT} width={2} dash="6 4" />}
          <Segment a={[y, tang(y)]} b={[y, cas === 'abs' ? tang(y) : para(y)]} color={RESULTAT} width={4} />
        </Partie>
        <Partie montre={montre} cles="reste taylor"><Segment a={[y, cas === 'abs' ? tang(y) : para(y)]} b={[y, f(y)]} color={FAUX} width={4} /></Partie>
        <Dot x={x} y={f(x)} r={5.5} color={REPERE} />
        <Dot x={y} y={f(y)} r={5.5} color="var(--text)" />
        <Label x={x} y={f(x)} dy={24} anchor="middle" text="Bₜᵢ" size={15} color={REPERE} />
        <Label x={U[0]} y={Y[1]} dx={6} dy={18} text={`${NOM[cas]}, pas ${i + 1} sur ${n}`} size={15} color="var(--text-2)" halo />
      </Plot>
      <Graphe x={[-0.02, 1.02]} y={[m0 - 0.2 * e, m1 + 0.3 * e]} base={0} hauteur={196} titre="contributions cumulées" gradue={[[0.5, 't = 1/2'], [1, '1']]} label={`Total ${fin(o.total).toFixed(2)}, ordre un ${fin(o.un).toFixed(2)}, ordre deux ${fin(o.deux).toFixed(2)}, reste ${fin(o.reste).toFixed(2)}.`}>
        {series.map(([nom, pts, color, cle]) => (
          <Partie key={nom} montre={montre} cles={cle}>
            <Curve points={pts} color={color} width={cle === 'total' ? 1.6 : 2.4} />
          </Partie>
        ))}
        <Segment a={[i / n, m0 - 0.1 * e]} b={[i / n, m1 + 0.1 * e]} color={AIDE} width={1.4} dash="4 4" />
      </Graphe>
      <Legende montre={montre} items={series.map(([nom, pts, color, cle]) => ({ cle, nom, valeur: court(fin(pts)), color }))} />
    </div>
  );
}

const lisse = (e: Etat) => e.cas !== 'abs';
export default definir<Etat>({
  titre: 'trois contributions, dont une résiste',
  portee: 'Une trajectoire sur $[0,1]$. Les intégrales sont remplacées par leurs sommes sur le découpage le plus fin, en $4096$ pas : valeurs numériques, pas des limites.',
  situations: [
    { id: 'cos', nom: 'f lisse, dérivées bornées', etat: { cas: 'cos', niveau: 6, pas: 20, graine: 21 }, voir: 'Affine : le reste s’efface, et la courbe d’ordre $2$ se fixe. Elle ne disparaît pas, contrairement au calcul usuel.' },
    { id: 'abs', nom: 'Un coin en 0', etat: { cas: 'abs', niveau: 6, pas: 42, graine: 4 }, voir: '$f(x)=|x|$ n’est pas dérivable en $0$. Chaque passage par $0$ laisse un reste, et affiner n’y change rien.' },
    { id: 'carre', nom: 'f(x) = x²/2', etat: { cas: 'carre', niveau: 6, pas: 20, graine: 4 }, voir: '$f\'$ n’est pas bornée : l’hypothèse manque, mais la formule tient quand même. Une hypothèse suffisante n’est pas toujours nécessaire.' },
  ],
  lectures: {
    'formule-ito.intermediaire': {
      'h-B': { montre: 'total', constat: () => vrai() },
      'h-f': { montre: 'taylor', constat: (e) => si(e.cas === 'cos', '$K=1$', e.cas === 'abs' ? 'pas de dérivée en $0$' : '$f\'(x)=x$ n’est pas bornée') },
      def: { montre: 'total', constat: (e) => vrai(`$n=${2 ** e.niveau}$`) },
      taylor: { montre: 'taylor reste', constat: (e) => { const o = lit(e); const K = e.cas === 'cos' ? 1 : 0; return si(lisse(e) && Math.abs(fin(o.reste)) <= (K * o.cubes) / 6 + 1e-9, `$|R_n|=${nb(Math.abs(fin(o.reste)), 4)}\\le${nb((K * o.cubes) / 6, 4)}$`, 'la formule de Taylor demande des dérivées que $|x|$ n’a pas en $0$'); } },
      reste: { montre: 'reste', constat: (e) => si(lisse(e), `ici $|R_n|=${nb(Math.abs(fin(lit(e).reste)), 4)}$, puis $${nb(Math.abs(fin(lit(e, FIN).reste)), 4)}$ pour $n=4096$`, `le reste vaut $${nb(fin(lit(e).reste))}$, et encore $${nb(fin(lit(e, FIN).reste))}$ pour $n=4096$`) },
      ordre1: { montre: 'un', constat: (e) => vrai(`$${nb(fin(lit(e).un))}$ ici, $${nb(fin(lit(e, FIN).un))}$ pour $n=4096$`) },
      carres: { montre: 'deux', constat: () => vrai() },
      riemann: { montre: 'deux', constat: (e) => vrai(`$\\int_0^1f''(B_s)\\,ds\\approx${nb(2 * integrales(e.cas, e.graine).demi)}$`) },
      fin: { montre: 'total un deux', constat: (e) => si(lisse(e), `à droite de l’égalité : $${nb(fin(lit(e, FIN).un))}+${nb(integrales(e.cas, e.graine).demi)}$ ; à gauche : $${nb(fin(lit(e).total))}$`, `il manque $${nb(fin(lit(e, FIN).reste))}$ : le temps passé tout près de $0$ compte`) },
      'x-lisse': { montre: 'deux', constat: (e) => (e.cas === 'abs' ? vrai('ici $f\'\'=0$ partout où elle existe') : faux(`$\\sum_if''\\Delta_i^2=${nb(2 * fin(lit(e).deux))}$, et ne bouge presque plus quand on affine`)) },
      'x-ordre3': { montre: 'reste', constat: (e) => (e.cas === 'cos' ? faux(`les termes d’ordre $3$ valent $${nb(lit(e, FIN).trois, 5)}$ pour $n=4096$, alors que $\\frac16\\int_0^1f'''(B_s)\\,ds\\approx${nb(integrales(e.cas, e.graine).sixieme, 3)}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, niveau: 4 + Math.floor(6 * r()), pas: Math.floor(16 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Finesse du découpage" value={etat.niveau} min={2} max={10} step={1} format={(v) => `${2 ** v} pas`} onChange={(niveau) => change({ ...etat, niveau, pas: Math.min(2 ** niveau - 1, Math.round((etat.pas / 2 ** etat.niveau) * 2 ** niveau)) })} />
      <Regle label="Pas regardé" value={Math.min(etat.pas, 2 ** etat.niveau - 1)} min={0} max={2 ** etat.niveau - 1} step={1} format={(v) => String(v + 1)} onChange={(pas) => change({ ...etat, pas })} />
    </>
  ),
});
