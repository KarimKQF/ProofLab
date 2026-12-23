/** Figures des exercices de probabilités et de calcul d'Itô (résultats 57 à 66). */
import { useMemo, useState } from 'react';
import {
  AIDE, AireContre, autour, f2, FAUX, gaussiennes, Glissiere, graphe, Haut, Label, Legende, Ligne, Mesures, Nom, Note, OBJET, Poly, Pt, REPERE, Segment, simpson, sous, suite, Toile, Trace, Vert,
  type Cadre, type FigureCalcul, type P2,
} from './outils';
import { MathText } from '@/components/Math';

const RIEN = '#8d99ab';
const EXPOSANT = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const pourcent = (x: number) => `${(100 * x).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} %`;
const cloche = (x: number, m: number, va: number) => Math.exp(-((x - m) ** 2) / (2 * va)) / Math.sqrt(2 * Math.PI * va);
/** Espérance d'une fonction d'une gaussienne centrée réduite, par intégration numérique. */
const esp = (f: (z: number) => number) => simpson((z) => f(z) * cloche(z, 0, 1), -8, 8, 400);

/** Bâtons d'un histogramme : hauteur, et couleur selon la position. */
function Barres({ c, pts, large, color }: { c: Cadre; pts: readonly P2[]; large: number; color: string | ((x: number) => string) }) {
  return (
    <g>
      {pts.filter(([x, y]) => y > 0 && x > c.x[0] && x < c.x[1]).map(([x, y]) => {
        const [a, b] = [Math.max(c.x[0], x - large / 2), Math.min(c.x[1], x + large / 2)];
        return <Poly key={x} points={[[a, 0], [b, 0], [b, Math.min(y, c.y[1])], [a, Math.min(y, c.y[1])]]} fill={typeof color === 'string' ? color : color(x)} opacity={0.5} />;
      })}
    </g>
  );
}

/** Regroupe des valeurs en classes ; hauteurs de densité. */
function classes(xs: readonly number[], a: number, b: number, n: number): P2[] {
  const h = (b - a) / n;
  const nb = new Array<number>(n).fill(0);
  for (const x of xs) {
    const i = Math.floor((x - a) / h);
    if (i >= 0 && i < n) nb[i] = nb[i]! + 1;
  }
  return nb.map((k, i) => [a + (i + 0.5) * h, k / (xs.length * h)]);
}

/** Loi de la proportion de réussites : probabilités exactes de la binomiale. */
function binomiale(n: number, p: number): number[] {
  const m = Math.floor((n + 1) * p);
  const q = new Array<number>(n + 1).fill(0);
  q[m] = 1;
  for (let k = m + 1; k <= n; k++) q[k] = (q[k - 1]! * (n - k + 1) * p) / (k * (1 - p));
  for (let k = m - 1; k >= 0; k--) q[k] = (q[k + 1]! * (k + 1) * (1 - p)) / ((n - k) * p);
  const s = q.reduce((a, b) => a + b, 0);
  return q.map((x) => x / s);
}

export const FIGURES_PROBABILITES: Record<string, FigureCalcul> = {
  'esperance-conditionnelle': {
    voir: [
      'Un point par valeur possible. Dans chaque groupe, ta droite doit équilibrer les écarts vers le haut et vers le bas.',
      'Ta droite est la moyenne des deux prédictions, chacune comptée selon la taille de son groupe : on doit retrouver la moyenne de $X$.',
      'Autour de chaque prédiction, la bande a pour demi-largeur la racine de ta réponse : c’est l’écart typique entre $X$ et sa prédiction.',
    ],
    Fig: ({ v }) => {
      const { A, B } = v.d as { A: number[]; B: number[] };
      const X = [...A, ...B];
      const n = X.length;
      const c = graphe([0.3, n + 0.7], X, { marge: 0.16 });
      const bord = A.length + 0.5;
      const m = [v.n(0, 0), v.n(0, 1)];
      const e = v.n(2);
      const zone = (i: number): [number, number] => (i === 0 ? [0.4, bord - 0.08] : [bord + 0.08, n + 0.6]);
      return (
        <Toile c={c} label="Valeurs de X dans les deux groupes, et prédictions proposées.">
          <Vert c={c} x={bord} color={RIEN} dash="3 4" />
          <Label x={(0.4 + bord) / 2} y={c.y[1]} text="A" color="var(--text-2)" size={17} anchor="middle" dy={18} />
          <Label x={(bord + n + 0.6) / 2} y={c.y[1]} text="B" color="var(--text-2)" size={17} anchor="middle" dy={18} />
          {[0, 1].map((i) => {
            const y = m[i]!;
            if (m[i] === null) return null;
            const [a, b] = zone(i);
            return (
              <g key={i}>
                {e !== null && e >= 0 && <Poly points={[[a, y - Math.sqrt(e)], [b, y - Math.sqrt(e)], [b, y + Math.sqrt(e)], [a, y + Math.sqrt(e)]].map(([x, z]) => [x!, Math.max(c.y[0], Math.min(c.y[1], z!))] as P2)} fill={v.c(2)} opacity={0.16} />}
                {y >= c.y[0] && y <= c.y[1] ? <Segment a={[a, y]} b={[b, y]} color={v.c(0)} width={3} /> : <Pt c={c} p={[(a + b) / 2, y]} nom="ta moyenne" color={v.c(0)} />}
              </g>
            );
          })}
          {X.map((x, i) => {
            const y = m[i < A.length ? 0 : 1];
            return (
              <g key={i}>
                {y !== null && y !== undefined && y >= c.y[0] && y <= c.y[1] && <Segment a={[i + 1, y]} b={[i + 1, x]} color={x >= y ? AIDE : REPERE} width={2} />}
                <Pt c={c} p={[i + 1, x]} nom={`${x}`} color={OBJET} r={6} />
              </g>
            );
          })}
          {v.n(1) !== null && <Haut c={c} y={v.n(1)!} nom="ton E[m]" color={v.c(1)} />}
        </Toile>
      );
    },
  },
  'grands-nombres': {
    voir: [
      'La variance d’un essai dépend de $p$ : nulle si le résultat est certain, la plus grande pour $p=\\frac12$. Ton point doit être sur la courbe.',
      'La proportion de réussites se resserre autour de $p$. Les bâtons rouges sont les cas où elle s’en écarte d’au moins $\\varepsilon$ : ta borne doit dépasser leur total.',
      'La borne diminue comme $\\frac1n$. Ton trait doit passer là où elle traverse le seuil.',
    ],
    Fig: ({ v }) => {
      const { p, e, d, n } = v.d;
      const loi = useMemo(() => binomiale(n, p), [n, p]);
      if (v.etape === 0) {
        const c = graphe([0, 1], [0.3]);
        const s = v.n(0);
        return (
          <div>
            <Toile c={c} label="Variance d'un essai selon p.">
              <Trace c={c} f={(x) => x * (1 - x)} color={OBJET} width={3} />
              <Vert c={c} x={p} nom="p" color={REPERE} dash="3 4" bas />
              {s !== null && <Pt c={c} p={[p, s]} nom="ton σ²" color={v.c(0)} />}
            </Toile>
            <Legende items={[[OBJET, 'variance d’un essai, selon p']]} />
          </div>
        );
      }
      if (v.etape === 1) {
        const ec = Math.sqrt((p * (1 - p)) / n);
        const [x0, x1] = [Math.max(0, Math.min(p - 1 / e, p - 4 * ec) - 0.02), Math.min(1, Math.max(p + 1 / e, p + 4 * ec) + 0.02)];
        const c = graphe([x0, x1], [Math.max(...loi)]);
        const dehors = (x: number) => Math.abs(x - p) >= 1 / e - 1e-12;
        const reel = loi.reduce((s, q, k) => s + (dehors(k / n) ? q : 0), 0);
        const b = v.n(1);
        return (
          <div>
            <Toile c={c} label="Loi de la proportion de réussites.">
              <Barres c={c} pts={loi.map((q, k): P2 => [k / n, q])} large={0.85 / n} color={(x) => (dehors(x) ? FAUX : OBJET)} />
              <Vert c={c} x={p - 1 / e} nom="p − ε" color={REPERE} />
              <Vert c={c} x={p + 1 / e} nom="p + ε" color={REPERE} />
            </Toile>
            <p className="text-center text-[13.5px]">
              Probabilité réelle de sortir : <strong className="tabular">{reel < 1e-4 ? 'moins de 0,01 %' : pourcent(reel)}</strong>
              {b !== null && <> · ta borne : <strong className="tabular" style={{ color: v.c(1) }}>{pourcent(b)}</strong></>}
            </p>
          </div>
        );
      }
      const f = (x: number) => (p * (1 - p) * e * e) / x;
      const seuil = f(1) * d;
      const c = graphe([0.25 * seuil, 2.2 * seuil], [2.6 / d]);
      const N = v.n(2);
      return (
        <Toile c={c} label="Borne de Tchebychev selon le nombre d'essais.">
          <Trace c={c} f={f} color={OBJET} width={3} />
          <Haut c={c} y={1 / d} nom={`1/${d}`} color={REPERE} />
          {N !== null && <Vert c={c} x={N} nom="ton n" color={v.c(2)} bas />}
        </Toile>
      );
    },
  },
  'vecteurs-gaussiens': {
    voir: [
      'Les ellipses décrivent le couple $(X,Y)$. Observer $Y$, c’est couper par l’horizontale : ta moyenne doit être au milieu de chaque coupe.',
      'Le trait épais va d’un écart type à l’autre, de chaque côté de la moyenne. Il ne dépend pas de la valeur observée, seulement de la forme des ellipses.',
      'La barre du bas est la part de variance que l’observation a retirée, de rien à tout.',
    ],
    Fig: ({ v }) => {
      const { A, B, C, mx, my, y } = v.d;
      const a = Math.sqrt(A);
      const ro = C / Math.sqrt(A * B);
      // La plus grande ellipse dépasse toujours la valeur observée : il y a une coupe à regarder.
      const loin = Math.max(2, (1.25 * Math.abs(y - my)) / Math.sqrt(B));
      const mc = mx + (C / B) * (y - my);
      const ec = Math.sqrt(A - (C * C) / B);
      const ell = (k: number): P2[] => suite(0, 2 * Math.PI, 90).map((t) => [mx + k * a * Math.cos(t), my + k * Math.sqrt(B) * (ro * Math.cos(t) + Math.sqrt(1 - ro * ro) * Math.sin(t))]);
      const c = autour([...ell(loin), [mc - 1.4 * ec, y], [mc + 1.4 * ec, y]], { marge: 0.05 });
      const [m, va] = [v.n(0), v.n(1)];
      const part = v.n(2);
      return (
        <div>
          <Toile c={c} label="Loi du couple et coupe à la valeur observée.">
            {[loin, loin / 2].map((k) => <Poly key={k} points={ell(k)} fill={OBJET} stroke={OBJET} opacity={0.14} />)}
            <Haut c={c} y={y} nom={`Y = ${y}`} color={REPERE} dash="0" aGauche />
            <Pt c={c} p={[mx, my]} nom="moyennes" color={OBJET} r={4} />
            {m !== null && va !== null && va > 0 && <Segment a={[Math.max(c.x[0], m - Math.sqrt(va)), y]} b={[Math.min(c.x[1], m + Math.sqrt(va)), y]} color={v.c(1)} width={7} />}
            {m !== null && <Pt c={c} p={[m, y]} nom="ta moyenne" color={v.c(0)} />}
          </Toile>
          {part !== null && part >= 0 && (
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label="Part de variance retirée proposée">
              <div className="h-full" style={{ width: `${Math.min(100, 100 * part)}%`, background: v.c(2) }} />
            </div>
          )}
        </div>
      );
    },
  },
  'theoreme-central-limite': {
    voir: [
      'La cloche est la loi approchée de $\\bar X_n$. Ton $z$ compte des écarts types depuis $\\mu$ : le trait qu’il donne doit tomber sur $x$.',
      'Ta bande va de $\\mu-h$ à $\\mu+h$ : elle doit contenir $95{,}4\\,\\%$ de l’aire.',
      'En pointillé, la cloche avec ta taille d’échantillon : elle doit mettre $95{,}4\\,\\%$ de son aire dans la bande étroite.',
    ],
    Fig: ({ v }) => {
      const { rac, mu, s, z, k } = v.d;
      const e = s / rac;
      const n2 = v.n(2);
      const c = graphe([mu - 4 * e, mu + 4 * e], [cloche(0, 0, e * e) * (v.etape >= 2 ? k * 1.05 : 1)]);
      const [zt, h] = [v.n(0), v.n(1)];
      const dens = (x: number) => cloche(x, mu, e * e);
      return (
        <div>
          <Toile c={c} label="Loi approchée de la moyenne.">
            {v.etape === 0 && <Poly points={sous(dens, c.x[0], mu + z * e)} fill={OBJET} opacity={0.24} />}
            {v.etape >= 1 && h !== null && h > 0 && <Poly points={sous(dens, Math.max(c.x[0], mu - h), Math.min(c.x[1], mu + h))} fill={v.c(1)} opacity={0.22} />}
            <Trace c={c} f={dens} color={OBJET} width={3} />
            <Vert c={c} x={mu} nom="μ" color={REPERE} dash="3 4" bas />
            {v.etape === 0 && <Vert c={c} x={mu + z * e} nom="x" color={OBJET} dash="0" />}
            {v.etape === 0 && zt !== null && <Vert c={c} x={mu + zt * e} color={v.c(0)} nom={zt < -4 || zt > 4 ? 'ton trait' : undefined} />}
            {v.etape === 0 && zt !== null && Math.abs(zt) <= 4 && <Nom c={c} x={mu + zt * e} y={0.55 * c.y[1]} text="μ + z·σ/√n" color={v.c(0)} sens={zt < 0 ? -1 : 1} />}
            {v.etape >= 2 && <Vert c={c} x={mu - (2 * e) / k} color={REPERE} />}
            {v.etape >= 2 && <Vert c={c} x={mu + (2 * e) / k} nom={`h/${k}`} color={REPERE} />}
            {n2 !== null && n2 > 0 && <Trace c={c} f={(x) => cloche(x, mu, (s * s) / n2)} color={v.c(2)} dash="7 5" n={900} />}
          </Toile>
          {v.etape === 1 && h !== null && h > 0 && <p className="text-center text-[13.5px]">Dans ta bande : <strong className="tabular">{pourcent(simpson((x) => cloche(x, 0, 1), -Math.min(8, h / e), Math.min(8, h / e)))}</strong></p>}
          {v.etape >= 2 && n2 !== null && n2 > 0 && <p className="text-center text-[13.5px]">Avec ta taille, dans la bande étroite : <strong className="tabular">{pourcent(simpson((x) => cloche(x, 0, 1), -Math.min(8, (2 * e * Math.sqrt(n2)) / k / s), Math.min(8, (2 * e * Math.sqrt(n2)) / k / s)))}</strong></p>}
        </div>
      );
    },
  },
  'arret-martingales': {
    voir: [
      'Une balance : ton $p$ pèse à droite, $1-p$ à gauche. Le jeu est équitable, donc l’équilibre doit se faire en $0$.',
      'Les bâtons sont la probabilité de chaque durée. Ta moyenne doit les équilibrer : les parties très longues, rares, la tirent vers la droite.',
      '$\\mathbb E[\\tau]$ est l’aire du petit rectangle, qui a pour côtés les deux seuils. Ton nombre en colorie autant : il doit remplir le grand, sans déborder.',
    ],
    Fig: ({ v }) => {
      const { A, b, c: mult } = v.d;
      // Loi exacte de la durée, pas à pas.
      const duree = useMemo(() => {
        const L = A + b;
        let p = new Array<number>(L + 1).fill(0);
        p[A] = 1;
        const out: P2[] = [];
        for (let n = 1; n <= 12 * A * b + 40; n++) {
          const q = new Array<number>(L + 1).fill(0);
          for (let i = 1; i < L; i++) {
            q[i - 1] = q[i - 1]! + p[i]! / 2;
            q[i + 1] = q[i + 1]! + p[i]! / 2;
          }
          out.push([n, q[0]! + q[L]!]);
          q[0] = 0;
          q[L] = 0;
          p = q;
        }
        return out;
      }, [A, b]);
      if (v.etape === 0) {
        const p = v.n(0);
        const c: Cadre = { x: [-A - 1.6, b + 1.6], y: [-1.5, 1.8], w: 520, h: 280 };
        const g = p === null ? 0 : b * p - A * (1 - p);
        const pente = Math.max(-0.5, Math.min(0.5, -g / (A + b))) * 1.6;
        const y = (x: number) => (pente * x) / Math.max(A, b);
        const poids = (x: number, q: number, color: string, nom: string) => {
          const r = 0.75 * Math.sqrt(Math.max(0, Math.min(1.4, q)));
          const l = (0.42 * (c.x[1] - c.x[0])) / 7;
          return (
            <g>
              <Poly points={[[x - l, y(x)], [x + l, y(x)], [x + l, y(x) + 1.7 * r], [x - l, y(x) + 1.7 * r]]} fill={color} stroke={color} opacity={0.35} />
              <Label x={x} y={c.y[0]} text={nom} color={color} size={14} anchor="middle" dy={-8} />
            </g>
          );
        };
        return (
          <div>
            <Toile c={c} label="Balance entre les deux seuils." grid={false}>
              <Segment a={[-A, y(-A)]} b={[b, y(b)]} color="var(--text)" width={3} />
              <Poly points={[[0, 0], [0.028 * (c.x[1] - c.x[0]), -0.7], [-0.028 * (c.x[1] - c.x[0]), -0.7]]} fill={REPERE} opacity={0.8} />
              {p !== null && poids(b, p, v.c(0), `${b}`)}
              {p !== null && poids(-A, 1 - p, OBJET, `−${A}`)}
              {p === null && <Label x={b} y={c.y[0]} text={`${b}`} color="var(--text-2)" size={14} anchor="middle" dy={-8} />}
              {p === null && <Label x={-A} y={c.y[0]} text={`−${A}`} color="var(--text-2)" size={14} anchor="middle" dy={-8} />}
            </Toile>
            {p !== null && <p className="text-center text-[13.5px]"><MathText text="Point d’équilibre avec ton p :" /> <strong className="tabular" style={{ color: v.c(0) }}>{f2(g)}</strong></p>}
          </div>
        );
      }
      if (v.etape === 1) {
        const m = v.n(1);
        // Seuils de même parité : toutes les durées ont la même parité.
        const pas = (A + b) % 2 ? 1 : 2;
        const bout = Math.max(12, 3.2 * A * b);
        const pts = duree.filter((q) => q[1] > 0 && q[0] <= bout);
        const c = graphe([0, bout], pts.map((q) => q[1]));
        return (
          <div>
            <Toile c={c} label="Loi de la durée du jeu.">
              <Barres c={c} pts={pts} large={0.7 * pas} color={OBJET} />
              {m !== null && <Vert c={c} x={m} nom="ta durée moyenne" color={v.c(1)} />}
            </Toile>
            <Legende items={[[OBJET, 'probabilité de chaque durée']]} />
          </div>
        );
      }
      const N = v.n(2);
      const trop = N === null ? 0 : Math.max(0, Math.min(2 * mult, Math.ceil(N - mult * mult - 1e-9)));
      const c = autour([[0, 0], [(mult + 2) * b, mult * A]], { marge: 0.06 });
      return (
        <div>
          <Toile c={c} label="Rectangles dont l'aire est la durée moyenne." grid={false}>
            {Array.from({ length: mult * mult + trop }, (_, i) => {
              const j = i - mult * mult;
              const [x, y] = j < 0 ? [(i % mult) * b, Math.floor(i / mult) * A] : [(mult + 0.12 + Math.floor(j / mult)) * b, (j % mult) * A];
              return (
                <g key={i}>
                  <Poly points={[[x, y], [x + b, y], [x + b, y + A], [x, y + A]]} fill={N !== null && i < N ? v.c(2) : 'none'} stroke="var(--line-strong)" opacity={0.32} />
                  {i === 0 && <Poly points={[[x, y], [x + b, y], [x + b, y + A], [x, y + A]]} stroke={OBJET} width={3} />}
                </g>
              );
            })}
            <Poly points={[[0, 0], [mult * b, 0], [mult * b, mult * A], [0, mult * A]]} stroke={REPERE} width={2.4} />
          </Toile>
          <Legende items={[[OBJET, 'les seuils de départ'], [REPERE, `les seuils multipliés par ${mult}`]]} />
        </div>
      );
    },
  },
  'variation-brownienne': {
    voir: [
      'Chaque valeur de $Q$ vient d’une trajectoire simulée. Ta bande va de $T-\\sqrt V$ à $T+\\sqrt V$ : elle doit contenir la plupart des bâtons, sans déborder beaucoup.',
      'Même chose avec un découpage plus fin : les valeurs de $Q$ se resserrent autour de $T$, et ta bande aussi.',
      'L’écart quadratique diminue comme $\\frac1n$. Ton trait doit passer là où la courbe traverse le seuil.',
    ],
    Fig: ({ v }) => {
      const { d, u, n, e } = v.d;
      const T = (d[0] + d[1] + d[2]) / u;
      const pas = useMemo(() => (v.etape === 0 ? (d as number[]).map((x) => x / u) : new Array<number>(n).fill(T / n)), [v.etape, d, u, n, T]);
      const Q = useMemo(() => {
        const g = gaussiennes(5);
        return Array.from({ length: 3000 }, () => pas.reduce((s, h) => s + h * g() ** 2, 0));
      }, [pas]);
      if (v.etape >= 2) {
        const seuil = 2 * T * T * e;
        const c = graphe([0.2 * seuil, 2.2 * seuil], [2.6 / e]);
        const N = v.n(2);
        return (
          <Toile c={c} label="Écart quadratique selon le nombre d'intervalles.">
            <Trace c={c} f={(x) => (2 * T * T) / x} color={OBJET} width={3} />
            <Haut c={c} y={1 / e} nom={`1/${e}`} color={REPERE} />
            {N !== null && <Vert c={c} x={N} nom="ton n" color={v.c(2)} bas />}
          </Toile>
        );
      }
      const ec = Math.sqrt(2 * pas.reduce((s, h) => s + h * h, 0));
      const [x0, x1] = [Math.max(0, T - 3.2 * ec), T + 4 * ec];
      const pts = classes(Q, x0, x1, 44);
      const c = graphe([x0, x1], pts.map((q) => q[1]));
      const V = v.n(v.etape);
      const r = V !== null && V >= 0 ? Math.sqrt(V) : null;
      return (
        <div>
          <Toile c={c} label="Répartition de la somme des carrés sur des trajectoires simulées.">
            {r !== null && <Poly points={[[Math.max(x0, T - r), 0], [Math.min(x1, T + r), 0], [Math.min(x1, T + r), c.y[1]], [Math.max(x0, T - r), c.y[1]]]} fill={v.c(v.etape)} stroke={v.c(v.etape)} opacity={0.18} />}
            <Barres c={c} pts={pts} large={(0.86 * (x1 - x0)) / 44} color={OBJET} />
            <Vert c={c} x={T} nom="T" color={REPERE} />
          </Toile>
          <Legende items={[[OBJET, 'Q, sur 3 000 trajectoires simulées']]} />
        </div>
      );
    },
  },
  'isometrie-ito': {
    voir: [
      'L’isométrie change une variance en aire : celle de $H^2$. Ton rectangle doit avoir la même.',
      'Les points sont la moyenne de $G_t^2$, calculée numériquement. Ta formule doit passer par eux.',
      'Même idée qu’au début, avec l’aire sous $\\mathbb E[G_t^2]$ : ton rectangle doit avoir la même.',
    ],
    Fig: ({ v }) => {
      const { c1, c2, t1, T, al, be, T2 } = v.d;
      if (v.etape === 0) {
        const H2 = (x: number) => (x < t1 ? c1 * c1 : c2 * c2);
        const c = graphe([0, T], [c1 * c1, c2 * c2]);
        return (
          <div>
            <Toile c={c} label="Carré de H, et rectangle de même aire que la réponse."><AireContre c={c} f={H2} a={0} b={T} valeur={v.n(0)} color={v.c(0)} /></Toile>
            <Legende items={[[OBJET, 'H²']]} />
          </div>
        );
      }
      const G = (x: number) => esp((z) => (al * x + be * Math.sqrt(x) * z) ** 2);
      const X = Math.max(1.5, T2);
      if (v.etape === 1) {
        const c = graphe([0, X], [G(X)]);
        const f = v.f(1);
        return (
          <div>
            <Toile c={c} label="Moyenne du carré de G et formule proposée.">
              <Mesures c={c} pts={suite(0, X, 16).map((x) => [x, G(x)])} r={4} />
              {f && <Trace c={c} f={f} color={v.c(1)} />}
            </Toile>
            <Legende items={[[AIDE, 'E[Gₜ²], calculée numériquement'], [v.c(1), 'ta formule']]} />
          </div>
        );
      }
      const g2 = (x: number) => al * al * x * x + be * be * x;
      const c = graphe([0, T2], [g2(T2)]);
      return (
        <div>
          <Toile c={c} label="Moyenne de G², et rectangle de même aire que la réponse."><AireContre c={c} f={g2} a={0} b={T2} valeur={v.n(2)} color={v.c(2)} /></Toile>
          <Legende items={[[OBJET, 'E[Gₜ²]']]} />
        </div>
      );
    },
  },
  'formule-ito': {
    voir: [
      'Sur une trajectoire simulée, on retire à la puissance de $B_t$ sa partie en $dB$ : il reste la courbe bleue. Ce reste doit être l’intégrale de ta formule. Avec la règle usuelle, il serait nul.',
      'Même chose pour $X_t^2$. Le reste contient la dérive, et un terme de plus, qui vient de $(dB_t)^2=dt$.',
      'Les points sont $\\mathbb E[X_t^2]$ pour des temps plus courts : ta valeur doit les prolonger.',
    ],
    Fig: ({ v }) => {
      const { n, mu, s, T } = v.d;
      const [graine, setGraine] = useState(1);
      const N = 4000;
      const B = useMemo(() => {
        const g = gaussiennes(graine);
        const out = [0];
        for (let i = 0; i < N; i++) out.push(out[i]! + g() / Math.sqrt(N));
        return out;
      }, [graine]);
      if (v.etape >= 2) {
        const E = (x: number) => esp((z) => (mu * x + s * Math.sqrt(x) * z) ** 2);
        const c = graphe([0, 1.12 * T], [E(1.12 * T)], { marge: 0.3 });
        const r = v.n(2);
        return (
          <div>
            <Toile c={c} label="Moyenne du carré de X au cours du temps.">
              <Mesures c={c} pts={suite(0, 0.9 * T, 14).map((x) => [x, E(x)])} r={4} />
              <Vert c={c} x={T} nom={`t = ${T}`} color={REPERE} dash="3 4" bas />
              {r !== null && <Pt c={c} p={[T, r]} nom="ta valeur" color={v.c(2)} dx={-10} />}
            </Toile>
            <Legende items={[[AIDE, 'E[Xₜ²], pour des temps plus courts']]} />
          </div>
        );
      }
      const e = v.etape;
      const X = B.map((b, i) => (e === 0 ? b : (mu * i) / N + s * b));
      const [f, df] = e === 0 ? [(x: number) => x ** n, (x: number) => n * x ** (n - 1)] : [(x: number) => x * x, (x: number) => 2 * s * x];
      const g = v.f(e);
      let [ito, som] = [0, 0];
      const reste: P2[] = [[0, 0]];
      const somme: P2[] = [[0, 0]];
      for (let i = 0; i < N; i++) {
        ito += df(X[i]!) * (B[i + 1]! - B[i]!);
        if (g) som += g(X[i]!) / N;
        if (i % 16 === 15) {
          reste.push([(i + 1) / N, f(X[i + 1]!) - ito]);
          somme.push([(i + 1) / N, som]);
        }
      }
      const c = graphe([0, 1], reste.map((q) => q[1]), { marge: 0.3 });
      return (
        <div>
          <Toile c={c} label="Reste de la formule sur une trajectoire, et intégrale de la réponse.">
            <Haut c={c} y={0} color={RIEN} dash="0" width={1} />
            <Ligne c={c} pts={reste} color={OBJET} width={3.4} />
            {g && <Ligne c={c} pts={somme} color={v.c(e)} dash="7 5" />}
          </Toile>
          <Legende items={[[OBJET, e === 0 ? `Bₜ${EXPOSANT[n]} − somme des ${n}B${n > 2 ? EXPOSANT[n - 1] : ''}·ΔB` : `Xₜ² − somme des ${2 * s}X·ΔB`], [v.c(e), 'intégrale de ta formule']]} />
          <p className="mt-1 text-center"><button type="button" className="cursor-pointer text-[13px] text-accent underline underline-offset-4" onClick={() => setGraine(graine + 1)}>Autre trajectoire</button></p>
        </div>
      );
    },
  },
  girsanov: {
    voir: [
      'La droite est la dérive obtenue avec ton $\\theta$ : elle doit passer au milieu du faisceau.',
      'Les points donnent le logarithme de $\\mathbb E[Z_T^2]$ pour d’autres durées : une droite. Ta valeur doit y prendre sa place.',
      'On ne déplace aucune trajectoire : on change leur poids. En sarcelle, la loi de $B$ une fois les poids appliqués ; ton trait doit passer par son sommet.',
    ],
    Fig: ({ v }) => {
      const { mu, s, T } = v.d;
      const th = mu / s;
      const chemins = useMemo(() => {
        const g = gaussiennes(11);
        const N = 90;
        // Bruits tirés deux par deux, opposés : leur moyenne est exactement la dérive.
        return Array.from({ length: 7 }, () => {
          const b = [0];
          for (let i = 0; i < N; i++) b.push(b[i]! + g() * Math.sqrt(T / N));
          return b;
        }).flatMap((b) => [b, b.map((x) => -x)]).map((b) => b.map((x, i): P2 => [(i * T) / N, (mu * i * T) / N + s * x]));
      }, [mu, s, T]);
      if (v.etape === 0) {
        const c = graphe([0, T], chemins.flat().map((q) => q[1]));
        const t = v.n(0);
        return (
          <div>
            <Toile c={c} label="Trajectoires simulées et dérive proposée.">
              {chemins.map((q, i) => <Ligne key={i} c={c} pts={q} color={OBJET} width={1} />)}
              {t !== null && <Trace c={c} f={(x) => s * t * x} color={v.c(0)} width={3.2} />}
            </Toile>
            <Legende items={[[OBJET, 'trajectoires de X simulées'], [v.c(0), 'σθt, avec ton θ']]} />
          </div>
        );
      }
      if (v.etape === 1) {
        const r = v.f(1)?.() ?? null;
        const c = graphe([0, 1.25 * T], [1.25 * th * th * T], { marge: 0.3 });
        return (
          <div>
            <Toile c={c} label="Logarithme de la moyenne de Z² selon la durée.">
              <Mesures c={c} pts={suite(0, 1.2 * T, 12).filter((x) => Math.abs(x - T) > 0.04 * T).map((x) => [x, th * th * x])} r={4} />
              <Vert c={c} x={T} nom={`T = ${T}`} color={REPERE} dash="3 4" bas />
              {r !== null && r > 0 && <Pt c={c} p={[T, Math.log(r)]} nom="ln de ta réponse" color={v.c(1)} dx={-10} />}
            </Toile>
            <Legende items={[[AIDE, 'ln E[Z²] pour d’autres durées']]} />
          </div>
        );
      }
      const e = Math.sqrt(T);
      const c = graphe([Math.min(0, -th * T) - 3.2 * e, Math.max(0, -th * T) + 3.2 * e], [cloche(0, 0, T)]);
      const m = v.n(2);
      return (
        <div>
          <Toile c={c} label="Loi de B avant et après le changement de poids.">
            <Trace c={c} f={(x) => cloche(x, 0, T)} color={OBJET} width={3} />
            <Mesures c={c} pts={suite(c.x[0], c.x[1], 40).map((x) => [x, cloche(x, 0, T) * Math.exp(-th * x - (th * th * T) / 2)])} r={3.4} />
            {m !== null && <Vert c={c} x={m} nom="ta moyenne" color={v.c(2)} />}
          </Toile>
          <Legende items={[[OBJET, 'loi de B sous ℙ'], [AIDE, 'la même, chaque valeur multipliée par son poids Z']]} />
        </div>
      );
    },
  },
  'feynman-kac': {
    voir: [
      'Chaque point est une moyenne de $g$ sur les positions d’arrivée possibles. Ta formule doit passer par tous les points, quel que soit le temps restant.',
      'Ta valeur est la moyenne de $g$ là où arrivent les trajectoires parties de ce point : elle doit combler le trou dans la suite.',
      'L’escompte multiplie la valeur par un facteur qui diminue avec la durée : sur cet axe logarithmique, une droite. Ta réponse doit la prolonger.',
    ],
    Fig: ({ v }) => {
      const { s, c: b, k, T, x0, R } = v.d;
      const [h, setH] = useState(1);
      const g = (x: number) => k * x * x + b * x;
      const u = (x: number, hh: number) => esp((z) => g(x + s * Math.sqrt(hh) * z));
      if (v.etape >= 2) {
        const val = u(x0, T);
        const r = v.f(2)?.() ?? null;
        if (Math.abs(val) < 1e-6) return <Note texte="La valeur sans escompte est $0$. Regarde ce que l’escompte en fait." />;
        const f = (x: number) => Math.log(Math.abs(val)) - R * x;
        const c = graphe([0, 1.1 * T], [f(0), f(1.1 * T)]);
        return (
          <div>
            <Toile c={c} label="Logarithme de la valeur escomptée selon la durée.">
              <Mesures c={c} pts={suite(0, 0.92 * T, 12).map((x) => [x, f(x)])} r={4} />
              <Vert c={c} x={T} nom={`durée ${T}`} color={REPERE} dash="3 4" bas />
              {r !== null && r * val > 0 && <Pt c={c} p={[T, Math.log(Math.abs(r))]} nom="ta réponse" color={v.c(2)} dx={-10} />}
            </Toile>
            <Legende items={[[AIDE, 'logarithme de la valeur, selon la durée d’escompte']]} />
            {r !== null && r * val <= 0 && <p className="text-center text-[13px] text-invalid">L’escompte ne change pas le signe de la valeur.</p>}
          </div>
        );
      }
      const hh = v.etape === 1 ? T : h;
      const [a0, a1] = [Math.min(-3, x0 - 1), Math.max(3, x0 + 1)];
      const mes = suite(a0, a1, 24).filter((x) => v.etape === 0 || Math.abs(x - x0) > 0.12).map((x): P2 => [x, u(x, hh)]);
      const c = graphe([a0, a1], [...mes.map((q) => q[1]), g(a0), g(a1)]);
      const f = v.f(0);
      const w = v.n(1);
      return (
        <div>
          <Toile c={c} label="Donnée finale, moyennes calculées et formule proposée.">
            <Trace c={c} f={g} color={RIEN} width={1.8} />
            <Mesures c={c} pts={mes} r={4} />
            {f && v.etape === 0 && <Trace c={c} f={(x) => f(x, hh)} color={v.c(0)} />}
            {v.etape === 1 && <Vert c={c} x={x0} nom={`x = ${x0}`} color={REPERE} dash="3 4" bas />}
            {w !== null && v.etape === 1 && <Pt c={c} p={[x0, w]} nom="ta valeur" color={v.c(1)} />}
          </Toile>
          <Legende items={[[RIEN, 'g, donnée finale'], [AIDE, 'moyenne de g(x + σBₕ), calculée']]} />
          {v.etape === 0 && <Glissiere nom="Temps restant h" value={h} min={0} max={T} step={0.05} onChange={setH} />}
        </div>
      );
    },
  },
};
