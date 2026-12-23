/** Figures planes des exercices de géométrie, de Lie et de Dirac (résultats 35 à 56). */
import { useState } from 'react';
import { DraggablePoint } from '@/labs/kit';
import {
  AIDE, autour, Axe, derivee, Droite, Dot, f2, Fl, Glissiere, graphe, Label, Legende, Ligne, long, Mesures, Nom, Note, OBJET, Poly, prod, Pt, REPERE, RESULTAT, Rond, Segment, simpson, suite, Toile, Trace, Vert,
  type Cadre, type FigureCalcul, type P2, type Vue,
} from './outils';
import { MathText } from '@/components/Math';

const RIEN = '#8d99ab';
const TOUR = 2 * Math.PI;
const cercle = (f: (t: number) => P2, n = 120): P2[] => suite(0, TOUR, n).map(f);
const lit = (v: Vue, i: number, k: number): number[] | null => {
  const out = Array.from({ length: k }, (_, j) => v.n(i, j));
  return out.some((x) => x === null) ? null : (out as number[]);
};
type M2 = [number, number, number, number];
const mul = (a: M2, b: M2): M2 => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
const agit = (m: M2, p: readonly number[]): P2 => [m[0] * p[0]! + m[1] * p[1]!, m[2] * p[0]! + m[3] * p[1]!];
/** Exponentielle d'une matrice 2×2 : série, après division par une puissance de 2. */
function expo(a: M2, t = 1): M2 {
  const s = Math.max(0, Math.ceil(Math.log2(Math.max(...a.map(Math.abs)) * Math.abs(t) + 1e-9)) + 2);
  const b = a.map((x) => (x * t) / 2 ** s) as M2;
  let [S, P]: [M2, M2] = [[1, 0, 0, 1], [1, 0, 0, 1]];
  for (let k = 1; k < 14; k++) {
    P = mul(P, b).map((x) => x / k) as M2;
    S = S.map((x, i) => x + P[i]!) as M2;
  }
  for (let i = 0; i < s; i++) S = mul(S, S);
  return S;
}
const EXPOSANT = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const CARRE: P2[] = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];

/** Fonction et tangente de pente tapée, au point x0. */
function Pente({ f, x0, largeur, pente, color, nom, label }: { f: (x: number) => number; x0: number; largeur: number; pente: number | null; color: string; nom: string; label: string }) {
  const c = graphe([x0 - largeur, x0 + largeur], [f(x0 - largeur), f(x0 + largeur)], { zero: false, marge: 0.2 });
  return (
    <Toile c={c} label={label}>
      <Trace c={c} f={f} color={OBJET} width={3} />
      {pente !== null && <Trace c={c} f={(x) => f(x0) + pente * (x - x0)} color={color} dash="7 5" />}
      <Pt c={c} p={[x0, f(x0)]} nom={nom} color={REPERE} />
    </Toile>
  );
}
/** Valeurs calculées sans formule, et formule tapée. */
function Compare({ f, g, x, color, label, nom }: { f: (x: number) => number; g: ((x: number) => number) | null; x: [number, number]; color: string; label: string; nom: string }) {
  const pts = suite(x[0], x[1], 18).map((t) => [t, f(t)]);
  const c = graphe(x, pts.map((p) => p[1]!));
  return (
    <div>
      <Toile c={c} label={label}>
        <Mesures c={c} pts={pts} r={3.8} />
        {g && <Trace c={c} f={g} color={color} />}
      </Toile>
      <Legende items={[[AIDE, nom], [color, 'ta formule']]} />
    </div>
  );
}

export const FIGURES_GEOMETRIE: Record<string, FigureCalcul> = {
  'crochet-lie': {
    voir: [
      'On suit $X$, puis $Y$, puis $-X$, puis $-Y$, le même temps $t$. La boucle ne se referme pas : l’écart est $t^2[X,Y]$, à peu près. En pointillé, cet écart avec ta deuxième composante, prise au point $p$.',
      'Ta flèche en pointillé doit combler le trou de la boucle, d’autant mieux que $t$ est petit.',
      'La boucle est tracée pour $t=\\frac1{10}$. Ta flèche doit aller presque au bout : ce qui manque est d’ordre $t^3$.',
    ],
    Fig: ({ v }) => {
      const { A, b, k, c: g, d, p } = v.d;
      const [reglage, setT] = useState(0.25);
      const t = v.etape >= 2 ? 0.1 : reglage;
      const X = (z: readonly number[]): P2 => [A, b * z[0]! ** k];
      const Y = (z: readonly number[]): P2 => [g * z[0]!, d * z[1]!];
      const flot = (V: (z: readonly number[]) => P2, z0: P2, T: number): P2[] => {
        const N = 40;
        const h = T / N;
        const out = [z0];
        let z = z0;
        for (let i = 0; i < N; i++) {
          const k1 = V(z);
          const k2 = V([z[0] + (h / 2) * k1[0], z[1] + (h / 2) * k1[1]]);
          const k3 = V([z[0] + (h / 2) * k2[0], z[1] + (h / 2) * k2[1]]);
          const k4 = V([z[0] + h * k3[0], z[1] + h * k3[1]]);
          z = [z[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), z[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
          out.push(z);
        }
        return out;
      };
      const c1 = flot(X, p, t);
      const c2 = flot(Y, c1[40]!, t);
      const c3 = flot(X, c2[40]!, -t);
      const c4 = flot(Y, c3[40]!, -t);
      const fin = c4[40]!;
      const comp = v.f(0)?.(p[0], p[1]);
      const e = Math.min(2, v.etape);
      const pas = [comp === undefined ? null : [t * t * A * g, t * t * comp], lit(v, 1, 2)?.map((x) => t * t * x) ?? null, lit(v, 2, 2)][e];
      const c = autour([...c1, ...c2, ...c3, ...c4], { min: 0.1 });
      return (
        <div>
          <Toile c={c} label="Boucle des quatre déplacements.">
            <Ligne c={c} pts={c1} color={OBJET} />
            <Ligne c={c} pts={c2} color={AIDE} />
            <Ligne c={c} pts={c3} color={OBJET} dash="5 3" />
            <Ligne c={c} pts={c4} color={AIDE} dash="5 3" />
            <Fl c={c} a={p} b={fin} color="var(--text)" width={2.6} />
            {pas && <Fl c={c} a={p} b={[p[0] + pas[0]!, p[1] + pas[1]!]} nom={e === 2 ? 'ton déplacement' : 't²[X,Y]'} color={v.c(e)} dash="6 4" />}
            <Pt c={c} p={p} nom="p" color="var(--text)" />
          </Toile>
          <Legende items={[[OBJET, 'X, puis −X'], [AIDE, 'Y, puis −Y'], ['var(--text)', 'écart réel']]} />
          {v.etape < 2 && <Glissiere nom="Temps t de chaque déplacement" value={reglage} min={0.02} max={0.4} step={0.01} onChange={setT} />}
        </div>
      );
    },
  },
  'orbite-stabilisateur': {
    voir: [
      'Toutes les parties de la bonne taille. Le nombre de permutations, divisé par ton stabilisateur, en colorie autant : il doit les colorier toutes, sans déborder.',
      'Ton nombre colorie autant de parties : il doit les colorier toutes, sans déborder.',
      'En haut, la dimension du groupe. En bas, celle du stabilisateur, puis celle de la sphère, bout à bout : les deux lignes doivent finir au même endroit.',
    ],
    Fig: ({ v }) => {
      const { n, k, m } = v.d;
      if (v.etape >= 2) {
        const [g, st] = [v.n(2, 0), v.n(2, 1)];
        const bout = 1.15 * ((m * (m - 1)) / 2);
        const c: Cadre = { x: [0, bout], y: [0, 3], w: 520, h: 210 };
        const barre = (a: number, b: number, y: number, color: string, nom: string) => (
          <g>
            <Poly points={[[a, y], [Math.min(bout, b), y], [Math.min(bout, b), y + 0.7], [a, y + 0.7]]} fill={color} stroke={color} opacity={0.4} />
            <Label x={a} y={y + 0.7} text={nom} color={color} size={13.5} dy={-5} />
          </g>
        );
        return (
          <Toile c={c} label="Dimensions du groupe, du stabilisateur et de la sphère." grid={false}>
            {g !== null && g > 0 && barre(0, g, 1.7, v.c(2), `SO(${m}) : ${f2(g)}`)}
            {st !== null && st >= 0 && st < bout && barre(0, st, 0.3, v.c(2), `SO(${m - 1}) : ${f2(st)}`)}
            {barre(st !== null && st >= 0 && st < bout ? st : 0, (st !== null && st >= 0 && st < bout ? st : 0) + m - 1, 0.3, OBJET, `sphère : ${m - 1}`)}
          </Toile>
        );
      }
      const parties: number[][] = [];
      const cree = (debut: number, pris: number[]) => {
        if (pris.length === k) return void parties.push(pris);
        for (let i = debut; i < n; i++) cree(i + 1, [...pris, i]);
      };
      cree(0, []);
      const tape = v.n(v.etape);
      const total = suite(1, n, n - 1).reduce((s, x) => s * x, 1);
      const N = v.etape === 0 ? (tape !== null && tape > 0 ? total / tape : null) : tape;
      const col = Math.ceil(Math.sqrt(parties.length * 1.6));
      const lig = Math.ceil(parties.length / col);
      const w = 520;
      const cw = w / col;
      const pas = Math.min((cw * 0.8) / n, 24);
      const ch = 2 * pas + 14;
      const h = lig * ch;
      return (
        <div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={`${parties.length} parties à ${k} éléments`}>
            {parties.map((p, i) => {
              const [x, y] = [(i % col) * cw + cw / 2, Math.floor(i / col) * ch + ch / 2];
              const on = N !== null && i < N - 1e-9;
              return (
                <g key={p.join()}>
                  <rect x={x - (pas * n) / 2 - 3} y={y - 0.75 * pas - 2} width={pas * n + 6} height={1.5 * pas + 4} rx={7} fill={on ? v.c(v.etape) : 'none'} fillOpacity={0.22} stroke={on ? v.c(v.etape) : 'var(--line)'} />
                  {Array.from({ length: n }, (_, j) => <circle key={j} cx={x + (j - (n - 1) / 2) * pas} cy={y} r={pas * 0.34} fill={p.includes(j) ? OBJET : 'none'} stroke={p.includes(j) ? OBJET : 'var(--line-strong)'} />)}
                </g>
              );
            })}
          </svg>
          {N !== null && <p className="text-center text-[13px] text-text-2">{v.etape === 0 ? `${n}! / ton nombre = ${N.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}` : `${N.toLocaleString('fr-FR')} parties coloriées`}{N > parties.length + 1e-9 && <span className="text-invalid"> : c’est plus qu’il n’y en a.</span>}</p>}
          <Legende items={[[OBJET, `les ${k} objets choisis`]]} />
        </div>
      );
    },
  },
  'algebre-lie-matricielle': {
    voir: [
      'En bleu, le carré transformé par $e^{tA}e^{tB}e^{-tA}e^{-tB}$. En pointillé, par $I+t^2C$ avec ta matrice $C$ : pour $t$ petit, les deux se confondent.',
      'Une dimension, c’est un nombre de coefficients libres. Ton nombre colorie autant de cases : il doit remplir toutes les cases libres, et aucune de celles que les autres imposent.',
    ],
    Fig: ({ v }) => {
      const { A, B, n } = v.d;
      const [t, setT] = useState(0.18);
      if (v.etape >= 1) {
        const cases = suite(0, n * n - 1, n * n - 1).map((i): [number, number] => [Math.floor(i / n), i % n]);
        // Cases libres d'abord : au-dessus de la diagonale pour so(n), toutes sauf la dernière pour sl(n).
        const libreSo = ([i, j]: [number, number]) => i < j;
        const libreSl = ([i, j]: [number, number]) => i < n - 1 || j < n - 1;
        const grille = (j0: 0 | 1, nom: string, libre: (x: [number, number]) => boolean, impose: (x: [number, number]) => string) => {
          const ordre = [...cases.filter(libre), ...cases.filter((x) => !libre(x))];
          const N = v.n(1, j0);
          const T = 200 / n;
          return (
            <div>
              <svg viewBox="0 0 208 208" className="w-full" role="img" aria-label={`Coefficients d'une matrice de ${nom}`}>
                {ordre.map((x, rang) => {
                  const on = N !== null && rang < N;
                  return (
                    <g key={x.join()}>
                      <rect x={4 + x[1] * T + 1.5} y={4 + x[0] * T + 1.5} width={T - 3} height={T - 3} rx={4} fill={on ? v.c(1) : 'none'} fillOpacity={0.4} stroke={on ? v.c(1) : 'var(--line-strong)'} />
                      {!libre(x) && <text x={4 + (x[1] + 0.5) * T} y={4 + (x[0] + 0.5) * T} fontSize={Math.min(16, T * 0.36)} textAnchor="middle" dominantBaseline="central" fill={REPERE}>{impose(x)}</text>}
                    </g>
                  );
                })}
              </svg>
              <p className="text-center text-[13px]">{nom}{N !== null && N > n * n && <span className="text-invalid"> : plus de cases qu’il n’y en a</span>}</p>
            </div>
          );
        };
        return (
          <div>
            <div className="grid grid-cols-2 gap-4 p-2">
              {grille(0, `so(${n})`, libreSo, ([i, j]) => (i === j ? '0' : '−'))}
              {grille(1, `sl(${n})`, libreSl, () => '−Σ')}
            </div>
            <Note texte="En violet, ce que les autres cases imposent : zéro sur la diagonale et l’opposé en dessous ; ou la dernière, pour que la trace soit nulle." />
          </div>
        );
      }
      const g = mul(mul(expo(A, t), expo(B, t)), mul(expo(A, -t), expo(B, -t)));
      const C = lit(v, 0, 4);
      const im = CARRE.map((p) => agit(g, p));
      const c = autour([...im, ...CARRE], { marge: 0.3 });
      return (
        <div>
          <Toile c={c} label="Carré, son image par le commutateur, et l'approximation proposée.">
            <Poly points={CARRE} stroke={RIEN} dash="3 4" />
            <Poly points={im} fill={OBJET} stroke={OBJET} opacity={0.22} width={2.4} />
            {C && <Ligne c={c} pts={[...CARRE, CARRE[0]!].map((p) => agit([1 + t * t * C[0]!, t * t * C[1]!, t * t * C[2]!, 1 + t * t * C[3]!], p))} color={v.c(0)} width={2.4} dash="7 5" />}
          </Toile>
          <Glissiere nom="Temps t" value={t} min={0.02} max={0.3} step={0.01} onChange={setT} />
        </div>
      );
    },
  },
  exponentielle: {
    voir: [
      'Le coefficient $(1,3)$ de $e^{tN}$ au cours du temps : une parabole, parce que la série s’arrête. En pointillé, la même avec ton coefficient de $N^2$ : elle doit la recouvrir.',
      'À $t=1$, ton coefficient doit prolonger la parabole.',
      'Le logarithme de l’aire d’un carré transporté par $e^{tM}$ : une droite, dont la pente est la trace. Ton déterminant doit la prolonger jusqu’à $t=1$.',
    ],
    Fig: ({ v }) => {
      const { N, M } = v.d;
      if (v.etape < 2) {
        const f = (t: number) => N[1] * t + (N[0] * N[2] * t * t) / 2;
        const c = graphe([0, 1.15], suite(0, 1, 20).map(f), { marge: 0.25 });
        const [a, b] = [v.n(0), v.n(1)];
        return (
          <div>
            <Toile c={c} label="Coefficient (1,3) de l'exponentielle au cours du temps.">
              {v.fait(1) ? <Trace c={c} f={f} color={OBJET} width={3} a={1} /> : <Trace c={c} f={f} color={OBJET} width={3} a={0.8} />}
              <Trace c={c} f={(t) => N[1] * t} color={RIEN} width={1.4} dash="4 4" a={1} />
              {a !== null && <Trace c={c} f={(t) => N[1] * t + (a * t * t) / 2} color={v.c(0)} dash="7 5" a={1} />}
              {b !== null && <Pt c={c} p={[1, b]} nom="ton coefficient" color={v.c(1)} dx={-10} />}
              <Vert c={c} x={1} nom="t = 1" color={REPERE} dash="3 4" bas />
            </Toile>
            <Legende items={[[OBJET, 'coefficient (1,3) de exp(tN)'], [v.c(0), 'avec ton N²']]} />
          </div>
        );
      }
      const tr = M[0] + M[3];
      const c = graphe([0, 1.15], [tr, Math.sign(tr) || 1], { marge: 0.3 });
      const d = v.f(2)?.() ?? null;
      return (
        <div>
          <Toile c={c} label="Logarithme de l'aire au cours du temps.">
            <Mesures c={c} pts={suite(0, 0.9, 12).map((t) => { const e = expo(M, t); return [t, Math.log(Math.abs(e[0] * e[3] - e[1] * e[2]))]; })} r={4} />
            {d !== null && d > 0 && <Pt c={c} p={[1, Math.log(d)]} nom="ln de ta réponse" color={v.c(2)} dx={-10} />}
            <Vert c={c} x={1} nom="t = 1" color={REPERE} dash="3 4" bas />
          </Toile>
          <Legende items={[[AIDE, 'ln de l’aire du carré transporté']]} />
        </div>
      );
    },
  },
  'symetries-edo': {
    voir: [
      'Les petits traits sont les pentes imposées par l’équation. En bleu, une solution. En pointillé, la même après changement d’échelle, avec ton $k$ : elle doit encore suivre les pentes.',
      'Ta courbe $y=Bx^k$ doit suivre les pentes partout : le changement d’échelle la laisse en place.',
    ],
    Fig: ({ v }) => {
      const { n, m, c: a } = v.d;
      const F = (x: number, y: number) => a * x ** m * y ** n;
      const [la, setLa] = useState(1.4);
      const c = { x: [0.35, 2.6] as [number, number], y: [-2.4, 2.4] as [number, number], w: 520, h: 380 };
      const kk = (m + 1) / (1 - n);
      const y0 = 0.75 * Math.min(1.4, Math.abs(kk / a) ** (1 / (n - 1)));
      const solution = (s: number): P2[] => {
        const bout = (dir: number): P2[] => {
          const out: P2[] = [];
          let [x, y] = [1, y0 * s];
          const h = 0.004 * dir;
          for (let i = 0; i < 1200 && x > 0.3 && x < 2.7 && Math.abs(y) < 6; i++) {
            const k1 = F(x, y);
            const k2 = F(x + h / 2, y + (h / 2) * k1);
            y += h * k2;
            x += h;
            out.push([x, y]);
          }
          return out;
        };
        return [...bout(-1).reverse(), [1, y0 * s], ...bout(1)];
      };
      const base = solution(1);
      const k = v.n(0);
      const B = v.n(1);
      const Bk = B === null ? null : n === 3 ? (B > 0 ? Math.sqrt(B) : null) : B;
      return (
        <div>
          <Toile c={c} label="Pentes de l'équation, une solution et son image par le changement d'échelle.">
            {suite(0.5, 2.5, 14).flatMap((x) => suite(-2.2, 2.2, 14).map((y) => { const s = F(x, y); const q = 0.06 / Math.hypot(1, s * 0.47); return <Segment key={`${x}${y}`} a={[x - q, y - q * s]} b={[x + q, y + q * s]} color="var(--line-strong)" width={1.1} />; }))}
            <Ligne c={c} pts={base} color={OBJET} width={3} />
            {k !== null && Math.abs(k) < 30 && <Ligne c={c} pts={base.map(([x, y]) => [la * x, la ** k * y])} color={v.c(0)} width={2.6} dash="7 5" />}
            {v.etape >= 1 && Bk !== null && <Trace c={c} f={(x) => Bk * x ** kk} color={v.c(1)} />}
          </Toile>
          <Glissiere nom="Échelle λ" value={la} min={0.6} max={2} step={0.05} onChange={setLa} />
        </div>
      );
    },
  },
  noether: {
    voir: [
      '$q$ et $q\'$ dessinent un parallélogramme : son aire, multipliée par $m$, est la quantité conservée. Ton trait pointillé réunit les pointes qui donneraient ta réponse : il doit passer par celle de $q\'$.',
      'L’aire du rectangle, multipliée par $m$, doit être la même qu’au départ.',
    ],
    Fig: ({ v }) => {
      const { m, e, R } = v.d;
      const [q, w]: [P2, P2] = v.etape === 0 ? [[e[0], e[1]], [e[2], e[3]]] : [[R, 0], [0, (m * (e[0] * e[3] - e[1] * e[2])) / (m * R)]];
      const I = v.n(0);
      const y = v.n(1);
      const somme: P2 = [q[0] + w[0], q[1] + w[1]];
      const c = autour([[0, 0], q, w, v.etape === 0 ? somme : [R, Math.max(3, Math.min(12, Math.abs(w[1])))], v.etape === 0 ? somme : [R, -2]]);
      return (
        <div>
          <Toile c={c} label="Position, dérivée et aire associée.">
            {v.etape === 0 && <Poly points={[[0, 0], q, somme, w]} fill={OBJET} stroke={OBJET} opacity={0.22} />}
            <Fl c={c} a={[0, 0]} b={q} nom="q" color={OBJET} />
            {v.etape === 0 && <Fl c={c} a={[0, 0]} b={w} nom="q′" color={AIDE} />}
            {v.etape === 0 && I !== null && <Droite c={c} a={-q[1]} b={q[0]} k={I / m} color={v.c(0)} dash="7 5" width={2.4} />}
            {v.etape >= 1 && y !== null && <Poly points={([[0, 0], q, [q[0], y], [0, y]] as P2[]).map(([a, b]) => [a, Math.max(c.y[0], Math.min(c.y[1], b))])} fill={v.c(1)} opacity={0.18} />}
            {v.etape >= 1 && y !== null && <Fl c={c} a={q} b={[q[0], y]} nom="y′" color={v.c(1)} />}
            <Pt c={c} p={[0, 0]} color="var(--text)" />
          </Toile>
          {v.etape >= 1 && y !== null && <p className="text-center text-[13.5px]"><MathText text="m × aire =" /> <strong className="tabular" style={{ color: v.c(1) }}>{f2(m * R * y)}</strong> · au départ : <strong className="tabular">{f2(m * (e[0] * e[3] - e[1] * e[2]))}</strong></p>}
        </div>
      );
    },
  },
  'flot-hamiltonien': {
    voir: [
      'L’ellipse est la courbe $H=$ constante. Ta flèche $X_H$ doit lui être tangente, dans le bon sens.',
      'Le trait pointillé réunit les flèches le long desquelles $qp$ varierait de ta réponse : la pointe de $X_H$ doit être dessus.',
      'Le pas d’Euler part le long de $X_H$, et sort un peu de l’ellipse.',
    ],
    Fig: ({ v }) => {
      const { k, q0, p0, hInv } = v.d;
      const h = 1 / hInv;
      const E = p0 * p0 + k * q0 * q0;
      const c = autour([[Math.sqrt(E / k), Math.sqrt(E)], [-Math.sqrt(E / k), -Math.sqrt(E)]], { marge: 0.12 });
      const X = lit(v, 0, 2);
      const cr = v.n(1);
      const z = lit(v, 2, 2);
      const ech = Math.min(1, (0.6 * Math.sqrt(E)) / Math.max(1e-9, long([p0, k * q0])));
      return (
        <div>
          <Toile c={c} label="Espace des phases.">
            <Poly points={cercle((t) => [Math.sqrt(E / k) * Math.cos(t), Math.sqrt(E) * Math.sin(t)])} fill={OBJET} stroke={OBJET} opacity={0.1} width={2.4} />
            {X && <Fl c={c} a={[q0, p0]} b={[q0 + ech * X[0]!, p0 + ech * X[1]!]} nom="X_H" color={v.c(0)} />}
            {v.etape === 1 && cr !== null && <Droite c={c} a={p0} b={q0} k={ech * cr + 2 * p0 * q0} color={v.c(1)} dash="7 5" width={2.4} />}
            {z && <Segment a={[q0, p0]} b={[z[0]!, z[1]!]} color={v.c(2)} dash="4 3" />}
            {z && <Pt c={c} p={z} nom="après un pas" color={v.c(2)} />}
            <Pt c={c} p={[q0, p0]} nom="(q₀, p₀)" color="var(--text)" dx={q0 >= 0 ? -10 : 10} dy={p0 >= 0 ? 18 : -10} />
          </Toile>
          {(ech < 1 || v.etape >= 2) && <p className="text-center text-[12.5px] text-text-3">{ech < 1 ? `Flèche dessinée à l’échelle ${f2(ech)}. ` : ''}{v.etape >= 2 ? `Pas : h = ${f2(h, 3)}.` : ''}</p>}
        </div>
      );
    },
  },
  stokes: {
    voir: [
      'Déplace le petit carré : sa circulation, divisée par son aire, est mesurée sur la figure. C’est ce que $g$ doit donner en ce point.',
      '$g$ est affine : sa moyenne sur le rectangle est sa valeur au centre. Sur le trait pointillé, $g$ vaut ta réponse divisée par l’aire : il doit passer par le centre.',
      'Sur le côté droit, $\\omega$ pousse partout de la même façon. Ta flèche est ta réponse divisée par la longueur du côté : elle doit être aussi longue que les autres, dans le même sens.',
    ],
    Fig: ({ v }) => {
      const { A, b, L, l } = v.d;
      const [p, setP] = useState<P2>([0.55 * L, 0.55 * l]);
      const P = (y: number) => A * y * y;
      const Q = (x: number) => b * x * x;
      const e = 0.11 * Math.min(L, l);
      const g = v.f(0);
      const mesure = (simpson(() => P(p[1] - e), p[0] - e, p[0] + e) + simpson(() => Q(p[0] + e), p[1] - e, p[1] + e) - simpson(() => P(p[1] + e), p[0] - e, p[0] + e) - simpson(() => Q(p[0] - e), p[1] - e, p[1] + e)) / (4 * e * e);
      const c = autour([[0, 0], [L, l]], { marge: 0.16 });
      const max = Math.max(v.etape >= 2 ? Math.abs(Q(L)) : Math.hypot(P(l), Q(L)), 1e-9);
      const pas = 0.32 * Math.min(L, l);
      const marge = 0.035 * (c.x[1] - c.x[0]);
      const [tot, cote] = [v.n(1), v.n(2)];
      const bord: [P2, P2][] = [[[0, 0], [L, 0]], [[L, 0], [L, l]], [[L, l], [0, l]], [[0, l], [0, 0]]];
      return (
        <div>
          <Toile c={c} label="Rectangle, forme et petit carré mobile.">
            {v.etape < 2 && suite(0.12 * L, 0.88 * L, 6).flatMap((x) => suite(0.12 * l, 0.88 * l, 6).map((y) => <Segment key={`${x}${y}`} a={[x, y]} b={[x + (0.45 * pas * P(y)) / max, y + (0.45 * pas * Q(x)) / max]} color={AIDE} width={1.3} arrow />))}
            {bord.map(([a, z], i) => <Segment key={i} a={a} b={z} color={REPERE} width={v.etape >= 2 && i === 1 ? 4 : 2.4} arrow />)}
            {v.etape === 0 && <Poly points={[[p[0] - e, p[1] - e], [p[0] + e, p[1] - e], [p[0] + e, p[1] + e], [p[0] - e, p[1] + e]]} fill={RESULTAT} stroke={RESULTAT} opacity={0.4} width={2} />}
            {v.etape === 0 && <DraggablePoint x={p[0]} y={p[1]} onChange={(x, y) => setP([x, y])} bounds={[e, L - e, e, l - e]} name="Centre du petit carré" color="var(--text)" r={5} step={0.05} />}
            {v.etape === 1 && <Pt c={c} p={[L / 2, l / 2]} nom="centre" color="var(--text)" />}
            {v.etape === 1 && tot !== null && <Droite c={c} a={2 * b} b={-2 * A} k={tot / (L * l)} color={v.c(1)} dash="7 5" width={2.4} />}
            {v.etape >= 2 && suite(0.08 * l, 0.72 * l, 2).map((y) => <Segment key={y} a={[L + marge, y]} b={[L + marge, y + (0.22 * l * Q(L)) / max]} color={AIDE} width={2.4} arrow />)}
            {cote !== null && <Fl c={c} a={[L + 2 * marge, 0.4 * l]} b={[L + 2 * marge, 0.4 * l + (0.22 * l * cote) / l / max]} color={v.c(2)} width={3} />}
          </Toile>
          {v.etape === 0 && (
            <p className="text-center text-[13.5px]">
              Circulation par unité d’aire en ({f2(p[0])} ; {f2(p[1])}) : <strong className="tabular">{f2(mesure)}</strong>
              {g && <> · ta formule y donne <strong className="tabular" style={{ color: v.c(0) }}>{f2(g(p[0], p[1]))}</strong></>}
            </p>
          )}
        </div>
      );
    },
  },
  'levi-civita': {
    voir: 'Les points sont calculés numériquement à partir de la métrique, sans formule. La tienne doit passer par eux.',
    Fig: ({ v }) => {
      const { A, n } = v.d;
      const f = (r: number) => A * r ** n;
      const gg = (r: number) => f(r) ** 2;
      const e = Math.min(2, v.etape);
      const mes = [(r: number) => -derivee(gg, r) / 2, (r: number) => derivee(gg, r) / (2 * gg(r)), (r: number) => -(f(r + 1e-3) - 2 * f(r) + f(r - 1e-3)) / 1e-6 / f(r)][e]!;
      return <Compare f={mes} g={v.f(e)} x={[0.4, 2]} color={v.c(e)} label="Valeurs calculées à partir de la métrique et formule proposée." nom={['$\\Gamma^r_{\\theta\\theta}$, calculé sur la métrique', '$\\Gamma^\\theta_{r\\theta}$, calculé sur la métrique', 'courbure $K$, calculée sur $f$'][e]!} />;
    },
  },
  'courbure-moyenne': {
    voir: [
      'La courbe est l’aire de la sphère quand son rayon grandit, rapportée à sa valeur de départ. Ta réponse est la pente du trait pointillé : il doit être tangent.',
      'La courbe est l’aire quand on pousse la sphère. Ta réponse est la pente du trait pointillé, qui doit être tangent en $t=0$.',
      'Même chose pour le cylindre : une seule de ses deux directions est courbée, et l’aire grandit en ligne droite.',
    ],
    Fig: ({ v }) => {
      const { n, R, R2, c: k, l } = v.d;
      if (v.etape === 0) return <Pente f={(r) => (r / R) ** n} x0={R} largeur={0.45 * R} pente={v.n(0)} color={v.c(0)} nom={`rayon ${f2(R)}`} label="Aire de la sphère rapportée à sa valeur de départ." />;
      if (v.etape === 1) return <Pente f={(t) => 4 * Math.PI * (R2 + k * t) ** 2} x0={0} largeur={(0.6 * R2) / k} pente={v.f(1)?.() ?? null} color={v.c(1)} nom="t = 0" label="Aire de la sphère poussée." />;
      return <Pente f={(t) => 2 * Math.PI * (R2 + k * t) * l} x0={0} largeur={(0.6 * R2) / k} pente={v.f(2)?.() ?? null} color={v.c(2)} nom="t = 0" label="Aire latérale du cylindre poussé." />;
    },
  },
  clifford: {
    voir: [
      'La droite violette est orthogonale à $a$. $a\\cdot x\\cdot a$ est le symétrique de $x$ par rapport à elle : le milieu des deux doit être sur la droite.',
      'Le plan qui contient $v$ et $w$. Le trait pointillé réunit les vecteurs qui donneraient ta réponse à la place de $w$ : la pointe de $w$ doit être dessus.',
      '$v\\cdot\\psi$ est orthogonal à $\\psi$. Les cercles ont pour rayons $|\\psi|$, $2|\\psi|$, $3|\\psi|$… Multiplier par $v$ allonge de $|v|$ fois : regarde où s’arrête ta flèche.',
    ],
    Fig: ({ v }) => {
      const { a, x, v: vv, w, P } = v.d;
      if (v.etape === 1) {
        const [V, W] = [long(vv), long(w)];
        const h = prod(vv, w) / V;
        const c = autour([[0, 0], [V, 0], [h, Math.sqrt(Math.max(0, W * W - h * h))], [-1, -1]]);
        const r = v.n(1);
        return (
          <Toile c={c} label="Vecteurs v et w dans leur plan.">
            {r !== null && <Vert c={c} x={-r / (2 * V)} nom="ta réponse" color={v.c(1)} bas />}
            <Fl c={c} a={[0, 0]} b={[V, 0]} nom="v" color={OBJET} />
            <Fl c={c} a={[0, 0]} b={[h, Math.sqrt(Math.max(0, W * W - h * h))]} nom="w" color={AIDE} />
          </Toile>
        );
      }
      if (v.etape >= 2) {
        const [s, n] = [Math.sqrt(P), long(vv)];
        const c = autour([[s * (n + 0.6), s * (n + 0.6)], [-s, -s]], { marge: 0.02 });
        const r = v.n(2);
        return (
          <Toile c={c} label="Spineur, et spineur multiplié par v." grid={false}>
            {suite(1, Math.ceil(n) + 1, Math.ceil(n)).map((k) => <Rond key={k} c={c} r={k * s} color="var(--line-strong)" dash="2 5" />)}
            <Fl c={c} a={[0, 0]} b={[s, 0]} nom="ψ" color={OBJET} />
            {r !== null && r >= 0 && <Fl c={c} a={[0, 0]} b={[0, Math.sqrt(r)]} nom="v·ψ" color={v.c(2)} />}
          </Toile>
        );
      }
      const u: P2 = [a[0] / a[2], a[1] / a[2]];
      const N = long(x);
      const c = autour([[N, N], [-N, -N], [1.2, 1.2]], { marge: 0.06 });
      const y = lit(v, 0, 2);
      return (
        <Toile c={c} label="Réflexion par rapport à la droite orthogonale à a.">
          <Rond c={c} r={N} color={RIEN} dash="3 4" />
          <Droite c={c} a={u[0]} b={u[1]} k={0} color={REPERE} width={2.4} />
          <Fl c={c} a={[0, 0]} b={[Math.max(1, 0.4 * N) * u[0], Math.max(1, 0.4 * N) * u[1]]} nom="a" color={AIDE} />
          <Fl c={c} a={[0, 0]} b={x} nom="x" color={OBJET} />
          {y && <Ligne c={c} pts={[x, y]} color={v.c(0)} width={2} dash="4 4" />}
          {y && <Pt c={c} p={[(x[0] + y[0]!) / 2, (x[1] + y[1]!) / 2]} color={v.c(0)} r={4} />}
          {y && <Fl c={c} a={[0, 0]} b={y} nom="a·x·a" color={v.c(0)} />}
        </Toile>
      );
    },
  },
  'dirac-cercle': {
    voir: [
      'En haut, les valeurs propres pour $\\varepsilon=1$ ; en bas, pour $\\varepsilon=-1$, décalées d’un demi-cran. Ta flèche doit toucher la première à droite de zéro, en bas.',
      'Ton nombre colorie autant de valeurs propres, en partant de zéro : il doit remplir la bande, sans en sortir.',
      'Ton nombre colorie autant de valeurs propres, en partant de zéro : il doit remplir la bande, sans en sortir.',
    ],
    Fig: ({ v }) => {
      const { R, La } = v.d;
      const X = 1.35 * La + 0.5 / R;
      const c: Cadre = { x: [-X, X], y: [-1.35, 1.5], w: 520, h: 260 };
      const rang = (dec: number, y: number, color: string, i: number) => {
        const xs = suite(-Math.ceil(X * R) - 1, Math.ceil(X * R) + 1, 2 * Math.ceil(X * R) + 2).map((k) => (k + dec) / R).filter((x) => Math.abs(x) <= X);
        const N = v.n(i);
        const pris = new Set(N === null ? [] : [...xs].sort((a, b) => Math.abs(a) - Math.abs(b) || b - a).slice(0, Math.max(0, Math.floor(N))));
        return xs.map((x) => <Dot key={x} x={x} y={y} r={pris.has(x) ? 6 : 4} color={pris.has(x) ? v.c(i) : color} />);
      };
      const m = v.n(0);
      return (
        <Toile c={c} label="Spectres des deux structures spin." grid={false}>
          {v.etape >= 1 && <Poly points={[[-La, c.y[0]], [La, c.y[0]], [La, c.y[1]], [-La, c.y[1]]]} fill={AIDE} opacity={0.14} stroke={AIDE} dash="4 4" />}
          <Segment a={[-X, 0.6]} b={[X, 0.6]} color="var(--line-strong)" width={1} />
          <Segment a={[-X, -0.6]} b={[X, -0.6]} color="var(--line-strong)" width={1} />
          <Segment a={[0, -1.1]} b={[0, 1.1]} color={RIEN} dash="3 4" width={1} />
          {rang(0, 0.6, OBJET, 1)}
          {rang(0.5, -0.6, REPERE, 2)}
          <Label x={-X} y={0.6} text="ε = 1" color={OBJET} size={14} dy={-12} />
          <Label x={-X} y={-0.6} text="ε = −1" color={REPERE} size={14} dy={-12} />
          <Label x={0} y={-1.1} text="0" color="var(--text-2)" size={13} anchor="middle" dy={14} />
          {m !== null && v.etape === 0 && (Math.abs(m) <= X ? <Fl c={c} a={[m, -1.25]} b={[m, -0.68]} color={v.c(0)} width={3} /> : <Pt c={c} p={[m, -1]} nom="ta valeur" color={v.c(0)} />)}
        </Toile>
      );
    },
  },
  lichnerowicz: {
    voir: [
      'Sur l’axe des $\\lambda^2$ : aucune valeur propre ne peut se trouver à gauche du quart de la courbure.',
      'La borne est le quart de la courbure. La première valeur propre est un peu plus loin.',
      'Ton rapport, appliqué à la première valeur propre, doit ramener exactement sur la borne.',
    ],
    Fig: ({ v }) => {
      const { n, R } = v.d;
      const vrai = n ** 2 / (4 * R * R);
      const S = v.n(0);
      const r = v.n(2);
      return (
        <Axe
          x0={-0.08 * vrai}
          x1={1.5 * vrai}
          label="Axe des carrés de valeurs propres"
          marques={[{ x: 0, nom: '0', color: RIEN }, { x: vrai, nom: 'λ² = n²/4r²', color: OBJET }, ...(S !== null ? [{ x: Math.min(1.45 * vrai, Math.max(-0.05 * vrai, S / 4)), nom: 'ta courbure / 4', color: v.c(0) }] : [])]}
          essai={v.etape >= 2 ? { x: r === null ? null : r * vrai, nom: 'ton rapport × λ²', color: v.c(2) } : { x: v.n(1), nom: 'ta borne', color: v.c(1) }}
        />
      );
    },
  },
  'conditions-bord': {
    voir: [
      'Les deux droites sont les espaces propres de $s$, orthogonaux. $P_+\\psi$ est la projection de $\\psi$ sur la droite $s=+1$.',
      'Cette différence est $\\langle s\\psi,\\psi\\rangle$. Sur le trait pointillé, le produit scalaire avec $\\psi$ est ta réponse : il doit passer par $s\\psi$.',
      'Le cercle pointillé a pour rayon la racine de ta réponse : la pointe de $\\psi$ doit être dessus. C’est Pythagore.',
    ],
    Fig: ({ v }) => {
      const { s, x } = v.d;
      const phi = Math.atan2(s[1], s[0]) / 2;
      const e: P2 = [Math.cos(phi), Math.sin(phi)];
      const N = Math.max(1.5, long(x));
      const c = autour([[N, N], [-N, -N]], { marge: 0.05 });
      const y = lit(v, 0, 2);
      const bout = 0.92 * N;
      const [dif, som] = [v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Décomposition du spineur suivant les deux espaces propres.">
          <Droite c={c} a={-e[1]} b={e[0]} k={0} color={AIDE} width={2.4} />
          <Droite c={c} a={e[0]} b={e[1]} k={0} color={REPERE} width={2.4} />
          <Nom c={c} x={bout * e[0]} y={bout * e[1]} text="s = +1" color={AIDE} dx={12} dy={e[1] > 0.7 ? 4 : 20} />
          <Nom c={c} x={-bout * e[1]} y={bout * e[0]} text="s = −1" color={REPERE} sens={-1} dx={12} dy={e[0] > 0.7 ? 4 : 20} />
          {v.etape === 1 && dif !== null && <Droite c={c} a={x[0]} b={x[1]} k={dif} color={v.c(1)} dash="7 5" width={2.4} />}
          {v.etape === 1 && y && <Fl c={c} a={[0, 0]} b={[2 * y[0]! - x[0], 2 * y[1]! - x[1]]} nom="sψ" color={AIDE} />}
          {som !== null && som > 0 && <Rond c={c} r={Math.min(100, Math.sqrt(som))} color={v.c(2)} dash="7 5" width={2.4} />}
          <Fl c={c} a={[0, 0]} b={x} nom="ψ" color={OBJET} />
          {y && <Fl c={c} a={[0, 0]} b={y} nom="P₊ψ" color={v.c(0)} />}
          {y && <Ligne c={c} pts={[y, x]} color={v.c(0)} width={2} dash="4 4" />}
        </Toile>
      );
    },
  },
  'reilly-spinorielle': {
    voir: [
      'Plus la boule est grande, plus son bord est plat, et plus la valeur propre est petite. Ton point doit prendre sa place dans la suite.',
      'La même intégrale, calculée pour d’autres rayons : ton point doit prendre sa place dans la suite.',
      'En dimension plus grande, la sphère est courbée dans plus de directions : à rayon égal, la valeur propre augmente.',
    ],
    Fig: ({ v }) => {
      const { R, A, n } = v.d;
      const e = v.etape >= 2 ? 2 : v.etape;
      if (e === 1) {
        const I = v.f(1)?.() ?? null;
        const c = graphe([0, 1.5 * R], [6 * Math.PI * R * A]);
        return (
          <div>
            <Toile c={c} label="Intégrale au bord selon le rayon.">
              <Mesures c={c} pts={suite(0, 1.5 * R, 14).filter((r) => Math.abs(r - R) > 0.05 * R).map((r) => [r, 4 * Math.PI * r * A])} r={4} />
              {I !== null && <Pt c={c} p={[R, I]} nom="ton intégrale" color={v.c(1)} />}
            </Toile>
            <Legende items={[[AIDE, 'même calcul pour d’autres rayons']]} />
          </div>
        );
      }
      const k = e === 0 ? 2 : n;
      const c = graphe([0, 2 * R], [(3.2 * k) / (2 * R)]);
      const la = v.n(e);
      return (
        <div>
          <Toile c={c} label="Valeur propre selon le rayon.">
            <Mesures c={c} pts={suite(0.3 * R, 1.9 * R, 16).filter((r) => Math.abs(r - R) > 0.04 * R).map((r) => [r, k / (2 * r)])} r={4} />
            {la !== null && <Pt c={c} p={[R, la]} nom="ton λ" color={v.c(e)} />}
            <Vert c={c} x={R} nom={`rayon ${R}`} color={REPERE} dash="3 4" bas />
          </Toile>
          <Legende items={[[AIDE, `même calcul pour d’autres rayons, dans ℝ${e === 0 ? '³' : EXPOSANT[n + 1]}`]]} />
        </div>
      );
    },
  },
  'donnees-initiales': {
    voir: [
      'La zone colorée est $\\mu\\ge|J|$. Ton $\\mu$ donne la hauteur du point, au-dessus de $|J|$ : est-il dans la zone ?',
      'La plus petite valeur propre est la moitié de la hauteur qui sépare ton point du bord de la zone. Ta flèche, deux fois plus longue, doit donc arriver au point.',
    ],
    Fig: ({ v }) => {
      const { k, R, J } = v.d;
      const j = long(J);
      const mu0 = (R + prod(k, [1, 1, 1]) ** 2 - prod(k, k)) / 2;
      const X = Math.max(2, 1.6 * j);
      const c = graphe([-X, X], [Math.max(X, mu0 + 2), Math.min(0, mu0 - 1)]);
      const mu = v.n(0);
      const vp = v.n(1);
      return (
        <Toile c={c} label="Condition dominante dans le plan de J et mu.">
          <Poly points={[[0, 0], [Math.min(X, c.y[1]), Math.min(X, c.y[1])], ...(c.y[1] > X ? [[X, c.y[1]], [-X, c.y[1]]] as P2[] : []), [-Math.min(X, c.y[1]), Math.min(X, c.y[1])]]} fill={AIDE} opacity={0.2} />
          <Segment a={[0, 0]} b={[X, X]} color={AIDE} width={2.2} />
          <Segment a={[0, 0]} b={[-X, X]} color={AIDE} width={2.2} />
          <Vert c={c} x={j} nom="|J|" color={REPERE} dash="3 4" bas />
          {mu !== null && <Pt c={c} p={[j, mu]} nom="ton μ" color={v.c(0)} />}
          {vp !== null && <Fl c={c} a={[j + 0.04 * X, j]} b={[j + 0.04 * X, j + 2 * vp]} nom="2 × ta valeur propre" color={v.c(1)} />}
        </Toile>
      );
    },
  },
  raulot: {
    voir: [
      'Chaque point est $(P,H)$, dans le cône $H>|P|$. Tes trois valeurs dessinent trois hyperboles $H^2-P^2=|\\mathcal H|^2$, une par point : chacune doit passer par le sien.',
      'La borne est la moitié du plus petit $|\\mathcal H|$ : ton hyperbole doit passer par un point, et laisser les autres au-dessus.',
    ],
    Fig: ({ v }) => {
      const { H, P } = v.d;
      const g = Math.max(...(H as number[]));
      const c = { x: [-1.1 * g, 1.1 * g] as [number, number], y: [0, 1.2 * g] as [number, number], w: 520, h: 340 };
      const la = v.n(1);
      return (
        <Toile c={c} label="Points du bord dans le plan de P et H.">
          <Poly points={[[0, 0], [1.1 * g, 1.1 * g], [1.1 * g, 1.2 * g], [-1.1 * g, 1.2 * g], [-1.1 * g, 1.1 * g]]} fill={AIDE} opacity={0.14} />
          <Segment a={[0, 0]} b={[1.1 * g, 1.1 * g]} color={AIDE} width={2} />
          <Segment a={[0, 0]} b={[-1.1 * g, 1.1 * g]} color={AIDE} width={2} />
          {[0, 1, 2].map((i) => v.n(0, i) !== null && <Trace key={i} c={c} f={(x) => Math.sqrt(x * x + v.n(0, i)! ** 2)} color={v.c(0)} width={1.8} dash={['0', '7 4', '2 4'][i]} />)}
          {la !== null && <Trace c={c} f={(x) => Math.sqrt(x * x + 4 * la * la)} color={v.c(1)} width={3} />}
          {(H as number[]).map((h, i) => <Pt key={i} c={c} p={[P[i], h]} nom={`${i + 1}`} color={OBJET} r={6} />)}
          <Label x={0.02 * g} y={1.2 * g} text="H" color="var(--text-2)" size={15} dy={16} />
          <Label x={1.1 * g} y={0} text="P" color="var(--text-2)" size={15} anchor="end" dy={-8} />
        </Toile>
      );
    },
  },
};
