/**
 * −u'' = f sur ]0,1[ avec u(0) = u(1) = 0. f est en escalier, avec quatre hauteurs à déplacer :
 * u' et u s'obtiennent par intégration exacte. Deux écarts : une masse au point 1/2, qui casse la
 * pente, et une solution sans condition au bord.
 */
import { Curve, DraggablePoint, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, Partie, REPERE, RESULTAT } from '../outils';

interface Etat { cas: 'normal' | 'pointe' | 'libre'; f: [number, number, number, number] }
const N = 400;
const x = Array.from({ length: N + 1 }, (_, i) => i / N);
interface Sol { u: number[]; du: number[]; nu: number; ndu: number; nf: number }
const resoudre = memo((cas: Etat['cas'], a: number, b: number, c: number, d: number): Sol => {
  if (cas === 'libre') return { u: x.map(() => 1), du: x.map(() => 0), nu: 1, ndu: 0, nf: 0 };
  if (cas === 'pointe') return { u: x.map((t) => Math.min(t, 1 - t) / 2), du: x.map((t) => (t < 0.5 ? 0.5 : -0.5)), nu: Math.sqrt(1 / 48), ndu: 0.5, nf: Infinity };
  const f = [a, b, c, d];
  const val = (t: number) => f[Math.min(3, Math.floor(4 * t))]!;
  const F = [0];
  const G = [0];
  for (let i = 1; i <= N; i++) { const v = val((i - 0.5) / N); F.push(F[i - 1]! + v / N); G.push(G[i - 1]! + (F[i - 1]! + F[i]!) / (2 * N)); }
  // u'(x) = p − F(x), avec p = ∫F pour que u(1) = 0.
  const p = G[N]!;
  const u = x.map((t, i) => p * t - G[i]!);
  const du = F.map((v) => p - v);
  const l2 = (g: readonly number[]) => Math.sqrt(g.slice(1).reduce((s, v, i) => s + (v * v + v * g[i]! + g[i]! ** 2) / 3, 0) / N);
  return { u, du, nu: l2(u), ndu: l2(du), nf: Math.sqrt(f.reduce((s, v) => s + v * v, 0) / 4) };
});
const lit = (e: Etat) => resoudre(e.cas, ...e.f);

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { cas, f } = etat;
  const s = lit(etat);
  const pts = (v: readonly number[]): P2[] => v.map((y, i): P2 => [x[i]!, y]);
  const mu = Math.max(0.12, ...s.u.map(Math.abs)) * 1.5;
  const md = Math.max(0.35, ...s.du.map(Math.abs)) * 1.35;
  const col = cas === 'normal' ? RESULTAT : FAUX;
  return (
    <Pile>
      <Graphe x={[-0.03, 1.03]} y={[-3.4, 4.9]} hauteur={164} titre={cas === 'normal' ? 'f, à déplacer' : cas === 'pointe' ? 'f concentrée au point ½' : 'f = 0'} gradue={[[0, '0'], [0.5, '½'], [1, '1']]} label="Second membre f.">
        <Partie montre={montre} cles="f">
          {cas === 'normal' && f.map((v, i) => <g key={i}><Aire points={[[i / 4, v], [(i + 1) / 4, v]]} color={AIDE} opacity={0.25} /><Segment a={[i / 4, v]} b={[(i + 1) / 4, v]} color={AIDE} width={2.6} />{i < 3 && <Segment a={[(i + 1) / 4, v]} b={[(i + 1) / 4, f[i + 1]!]} color={AIDE} width={1} dash="3 4" />}</g>)}
          {cas === 'pointe' && <Segment a={[0.5, 0]} b={[0.5, 3.6]} color={FAUX} width={3} arrow />}
          {cas === 'libre' && <Segment a={[0, 0]} b={[1, 0]} color={AIDE} width={2.6} />}
        </Partie>
        {cas === 'normal' && f.map((v, i) => <DraggablePoint key={i} x={(i + 0.5) / 4} y={v} onChange={(_, y) => change({ ...etat, f: f.map((w, j) => (j === i ? y : w)) as Etat['f'] })} bounds={[(i + 0.5) / 4, (i + 0.5) / 4, -3, 3.6]} name={`Hauteur de f, morceau ${i + 1}`} color={AIDE} />)}
      </Graphe>
      <Graphe x={[-0.03, 1.03]} y={[-md, md * 1.25]} hauteur={138} titre="pente u′" label="Dérivée de u.">
        <Partie montre={montre} cles="pente">{cas === 'pointe' ? <><Curve points={[[0, 0.5], [0.5, 0.5]]} color={REPERE} width={2.4} /><Curve points={[[0.5, -0.5], [1, -0.5]]} color={REPERE} width={2.4} /><Segment a={[0.5, 0.5]} b={[0.5, -0.5]} color={FAUX} width={2} dash="4 4" /></> : <Curve points={pts(s.du)} color={REPERE} width={2.4} />}</Partie>
      </Graphe>
      <Graphe x={[-0.03, 1.03]} y={[cas === 'libre' ? -0.25 : -mu * (Math.min(...s.u) < -0.005 ? 1 : 0.25), mu]} hauteur={168} titre="solution u" gradue={[[0, '0'], [1, '1']]} label="Solution u.">
        <Partie montre={montre} cles="u"><Curve points={pts(s.u)} color={col} width={2.8} /></Partie>
        {cas === 'libre' && <Nom montre={montre} cle="u" x={0.5} y={1} dy={22} anchor="middle" text="u = 1 ne s’annule pas au bord" color={FAUX} />}
      </Graphe>
    </Pile>
  );
}

const h2 = (e: Etat) => { const s = lit(e); return Math.sqrt(s.nu ** 2 + s.ndu ** 2 + s.nf ** 2); };
const PAS_L2 = '$u\'$ saute de $\\frac12$ à $-\\frac12$ : $u\'\'$ n’est pas une fonction de $L^2$';
export default definir<Etat>({
  titre: 'du second membre à la solution',
  portee: 'Le second membre est en escalier : assez simple pour intégrer à la main, assez irrégulier pour que $u$ ne soit pas de classe $C^2$.',
  situations: [
    { id: 'escalier', nom: '$f\\in L^2$', etat: { cas: 'normal', f: [2.4, -1.2, 3, 0.8] }, voir: 'Une première intégration donne une pente continue, une seconde donne $u$. Les sauts de $f$ sont ceux de $u\'\'$.' },
    { id: 'pointe', nom: '$f=\\delta_{1/2}$', etat: { cas: 'pointe', f: [0, 0, 0, 0] }, voir: 'Tout le second membre est concentré en un point : $u$ existe encore, mais sa pente saute et $u$ n’est plus dans $H^2$.' },
    { id: 'libre', nom: 'Sans condition au bord', etat: { cas: 'libre', f: [0, 0, 0, 0] }, voir: '$u=1$ résout $-u\'\'=0$. Rien ne la rattache à $0$ : elle est grande alors que $f$ est nulle.' },
  ],
  lectures: {
    'regularite-elliptique.intermediaire': {
      'h-f': { montre: 'f', constat: (e) => si(e.cas !== 'pointe', `$\\|f\\|_{L^2}=${nb(lit(e).nf)}$`, '$\\delta_{1/2}$ n’est pas une fonction de $L^2$') },
      'h-sol': { montre: 'u f', constat: (e) => si(e.cas !== 'libre', undefined, '$u(0)=u(1)=1$ : $u$ n’est pas dans $H^1_0$') },
      dist: { montre: 'pente', constat: () => vrai() },
      test: { montre: 'pente f', constat: () => vrai() },
      eq: { montre: 'pente f', constat: () => vrai(), voir: 'Là où $f$ est grande, la pente diminue vite.' },
      H2: { montre: 'pente', constat: (e) => si(e.cas !== 'pointe', undefined, PAS_L2) },
      sob: { montre: 'u pente', constat: (e) => si(lit(e).nu <= lit(e).ndu + 1e-9, `$${nb(lit(e).nu, 3)}\\le${nb(lit(e).ndu, 3)}$`, `$${nb(lit(e).nu)}>${nb(lit(e).ndu)}$`) },
      grad: { montre: 'pente f', constat: (e) => (e.cas === 'pointe' ? null : si(lit(e).ndu <= lit(e).nf + 1e-9, `$${nb(lit(e).ndu, 3)}\\le${nb(lit(e).nf, 3)}$`)) },
      estim: { montre: 'u pente f', constat: (e) => (e.cas === 'pointe' ? faux(PAS_L2) : si(h2(e) <= Math.sqrt(3) * lit(e).nf + 1e-9, `$${nb(h2(e) ** 2, 3)}\\le3\\times${nb(lit(e).nf ** 2, 3)}$`, `$${nb(h2(e) ** 2)}>3\\times0$`)) },
      fin: { montre: 'u f', constat: (e) => (e.cas === 'pointe' ? faux(PAS_L2) : si(e.cas === 'normal', `$\\|u\\|_{H^2}=${nb(h2(e))}\\le${nb(Math.sqrt(3) * lit(e).nf)}$`, '$\\|u\\|_{H^2}=1$ et $f=0$')) },
      'x-C2': { montre: 'f', constat: (e) => { const s = e.f.slice(1).map((v, i) => Math.abs(v - e.f[i]!)); return e.cas === 'normal' ? si(Math.max(...s) < 0.02, 'vrai ici, parce que $f$ n’a pas de saut', `$u''=-f$ saute de $${nb(Math.max(...s))}$ : $u$ n’est pas $C^2$`) : e.cas === 'pointe' ? faux(PAS_L2) : vrai('vrai pour cette constante'); } },
      'x-sans-bord': { montre: 'u f', constat: (e) => (e.cas === 'libre' ? faux('$u=1$ : le membre de gauche vaut $1$, celui de droite $0$') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, f: e.cas === 'normal' ? [0, 0, 0, 0].map(() => Math.round(10 * (-2.6 + 5.8 * r())) / 10) as Etat['f'] : e.f }),
});
