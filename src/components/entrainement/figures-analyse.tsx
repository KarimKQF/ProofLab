/** Figures des exercices d'analyse (résultats 1 à 34). */
import { useState } from 'react';
import {
  AIDE, AireContre, autour, Axe, Curve, derivee, Droite, demiPlan, Fl, Glissiere, graphe, Haut, Label, Legende, Ligne, long, Mesures, Nom, Note, OBJET, Poly, prod, Pt, REPERE, RESULTAT, Rond, Segment, simpson, sous, suite, Toile, Trace, Vert,
  type FigureCalcul, type P2, type Vue,
} from './outils';
import { MathText } from '@/components/Math';

const TOUR = 2 * Math.PI;
const cercle = (f: (t: number) => P2, n = 120): P2[] => suite(0, TOUR, n).map(f);
/** Couple tapé, ou null tant qu'il manque une coordonnée. */
const couple = (v: Vue, i: number): P2 | null => {
  const [a, b] = [v.n(i, 0), v.n(i, 1)];
  return a === null || b === null ? null : [a, b];
};
const RIEN = '#8d99ab';

export const FIGURES_ANALYSE: Record<string, FigureCalcul> = {
  projection: {
    voir: [
      'Sur le trait pointillé, $\\langle n,\\cdot\\rangle$ dépasse $c$ de la valeur que tu tapes : il doit passer par $x$.',
      'Le segment de $x$ à ton point doit être perpendiculaire au bord. Le cercle pointillé contient tous les points plus proches de $x$ que le tien : il ne doit pas entrer dans $K$.',
      'Le trait pointillé réunit les points qui donneraient ta réponse à la place de $z$ : il doit passer par $z$.',
    ],
    Fig: ({ v }) => {
      const { n, c: k, x, z } = v.d;
      const e = (prod(n, x) - k) / prod(n, n);
      const pied: P2 = [x[0] - e * n[0], x[1] - e * n[1]];
      const c = autour([x, pied, z, [0, 0]]);
      const q = couple(v, 1);
      const [ecart, r] = [v.n(0), v.n(2)];
      const u = long(n);
      const base: P2 = [pied[0] - (1.9 * n[1]) / u, pied[1] + (1.9 * n[0]) / u];
      return (
        <Toile c={c} label="Demi-plan K, point x et point proposé.">
          <Poly points={demiPlan(c, n[0], n[1], k)} fill={OBJET} opacity={0.16} />
          <Droite c={c} a={n[0]} b={n[1]} k={k} color={OBJET} width={2.2} />
          <Fl c={c} a={base} b={[base[0] + (0.9 * n[0]) / u, base[1] + (0.9 * n[1]) / u]} nom="n" color={OBJET} width={1.8} />
          <Label x={pied[0] - (1.6 * n[0]) / u + (1.2 * n[1]) / u} y={pied[1] - (1.6 * n[1]) / u - (1.2 * n[0]) / u} text="K" color={OBJET} size={18} />
          {v.etape === 0 && ecart !== null && <Droite c={c} a={n[0]} b={n[1]} k={k + ecart} color={v.c(0)} width={2.4} dash="7 5" />}
          {q && (
            <g>
              {v.etape < 2 && <Rond c={c} o={x} r={Math.min(60, Math.hypot(x[0] - q[0], x[1] - q[1]))} color={v.c(1)} dash="4 4" />}
              <Segment a={x} b={q} color={v.c(1)} width={2.4} />
              {v.etape >= 2 && <Segment a={q} b={z} color={REPERE} width={2} />}
              {r !== null && <Droite c={c} a={x[0] - q[0]} b={x[1] - q[1]} k={r + (x[0] - q[0]) * q[0] + (x[1] - q[1]) * q[1]} color={v.c(2)} width={2.4} dash="7 5" />}
              <Pt c={c} p={q} nom="p" color={v.c(1)} />
            </g>
          )}
          {v.etape >= 2 && <Pt c={c} p={z} nom="z" color={REPERE} />}
          <Pt c={c} p={x} nom="x" color="var(--text)" />
        </Toile>
      );
    },
  },
  riesz: {
    voir: [
      'En trait plein, les droites où $\\ell$ vaut $-K$, $0$ et $K$. En pointillé, celles de $\\langle\\cdot,w\\rangle_A$ pour ton $w$ : elles doivent se superposer.',
      'Sur l’ellipse pointillée, $\\|v\\|_A^2$ est égal à ta réponse : la pointe de $w$ doit être dessus.',
    ],
    Fig: ({ v }) => {
      const { A, l } = v.d;
      const det = A[0] * A[3] - A[1] * A[2];
      const vrai = [(A[3] * l[0] - A[1] * l[1]) / det, (A[0] * l[1] - A[2] * l[0]) / det];
      const c = autour([[0, 0], vrai, [1.6, 1.6], [-1.6, -1.6]]);
      const w = couple(v, 0);
      const K = 1.2 * long(l);
      const g = w && [A[0] * w[0] + A[1] * w[1], A[2] * w[0] + A[3] * w[1]];
      const N = v.n(1);
      const boule = (R: number) => cercle((t) => { const e = [Math.cos(t), Math.sin(t)]; const r = R / Math.sqrt(A[0] * e[0]! ** 2 + 2 * A[1] * e[0]! * e[1]! + A[3] * e[1]! ** 2); return [r * e[0]!, r * e[1]!]; });
      const bas = boule(1).reduce((m, p) => (p[1] < m[1] ? p : m));
      return (
        <Toile c={c} label="Droites de niveau de la forme, et du vecteur proposé.">
          <Poly points={boule(1)} fill={AIDE} stroke={AIDE} opacity={0.14} />
          {[-K, 0, K].map((k) => <Droite key={k} c={c} a={l[0]} b={l[1]} k={k} color={OBJET} width={k ? 2 : 2.8} />)}
          {g && v.etape === 0 && [-K, 0, K].map((k) => <Droite key={k} c={c} a={g[0]!} b={g[1]!} k={k} color={v.c(0)} width={k ? 2 : 2.8} dash="7 5" />)}
          {N !== null && N > 0 && <Ligne c={c} pts={boule(Math.sqrt(N))} color={v.c(1)} dash="7 5" />}
          {w && <Fl c={c} a={[0, 0]} b={w} nom="w" color={v.c(0)} />}
          <Nom c={c} x={bas[0]} y={bas[1]} text="‖v‖ₐ ≤ 1" color={AIDE} size={12.5} sens={0} dy={15} />
        </Toile>
      );
    },
  },
  'hahn-banach': {
    voir: [
      'Le losange plein est la boule unité. Au point marqué, $\\ell$ vaut $1$. Le losange pointillé a pour rayon $1/N$, où $N$ est ta réponse : il doit atteindre ce point, sans le dépasser.',
      'Ta droite $\\{L=\\ell(m)/\\|m\\|\\}$ doit passer par $m/\\|m\\|$, et toucher le losange sans le couper.',
    ],
    Fig: ({ v }) => {
      const { m, c: val } = v.d;
      const S = Math.abs(m[0]) + Math.abs(m[1]);
      const p: P2 = [m[0] / S, m[1] / S];
      const un: P2 = [m[0] / val, m[1] / val];
      const c = v.etape === 0 ? autour([[1.2, 1.2], [-1.2, -1.2], un]) : autour([[1.35, 1.35], [-1.35, -1.35]]);
      const L = couple(v, 1);
      const N = v.n(0);
      const losange = (r: number): P2[] => [[r, 0], [0, r], [-r, 0], [0, -r], [r, 0]];
      return (
        <Toile c={c} label="Boule unité de la norme, droite M et droite de niveau du prolongement proposé.">
          <Poly points={losange(1)} fill={OBJET} stroke={OBJET} opacity={0.2} width={2} />
          <Droite c={c} a={m[1]} b={-m[0]} k={0} color={REPERE} width={2} />
          <Label x={2.4 * p[0]} y={2.4 * p[1]} text="M" color={REPERE} size={16} dx={8} />
          {v.etape === 0 && N !== null && N > 0 && <Ligne c={c} pts={losange(1 / N)} color={v.c(0)} dash="7 5" />}
          {v.etape === 0 && <Pt c={c} p={un} nom="ℓ = 1" color={REPERE} />}
          {L && <Droite c={c} a={L[0]} b={L[1]} k={val / S} color={v.c(1)} width={2.6} />}
          {v.etape >= 1 && <Pt c={c} p={p} nom="m/‖m‖" color={REPERE} />}
        </Toile>
      );
    },
  },
  stampacchia: {
    voir: [
      'Les points sont mesurés : on applique $u\\mapsto u-\\rho(Bu-f)$ à deux vecteurs, et on regarde de combien le carré de leur distance est multiplié. La parabole $1-2\\rho\\alpha+\\rho^2M^2$, avec tes valeurs, doit passer par eux.',
      'Ton trait vertical doit passer par le creux de la parabole : c’est là que l’application rapproche le plus les points.',
      'Ton trait horizontal doit toucher le creux. Il est sous la droite $1$ : l’application contracte.',
    ],
    Fig: ({ v }) => {
      const { al, be } = v.d;
      const M2 = al * al + be * be;
      const q = (r: number) => 1 - 2 * r * al + r * r * M2;
      const R = (2.35 * al) / M2;
      const c = graphe([0, R], [1.45]);
      const [a1, m1] = [v.n(0, 0), v.n(0, 1)];
      const [rho, fac] = [v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Facteur de contraction en fonction de rho.">
          <Haut c={c} y={1} nom="1" color={RIEN} dash="3 4" />
          <Mesures c={c} pts={suite(0, R, 16).map((r) => [r, q(r)])} />
          {a1 !== null && m1 !== null && <Trace c={c} f={(r) => 1 - 2 * r * a1 + r * r * m1} color={v.c(0)} />}
          {rho !== null && <Vert c={c} x={rho} nom="ton ρ" color={v.c(1)} />}
          {fac !== null && <Haut c={c} y={fac} nom="ton facteur" color={v.c(2)} aGauche />}
        </Toile>
      );
    },
  },
  'banach-steinhaus': {
    voir: [
      'En sarcelle, $\\|T_n\\|$ pour chaque $n$, sauf celui de la question : ton point doit prendre sa place dans la suite.',
      'Ta droite doit être un plafond pour toute la suite sarcelle, et le plus bas possible : les points s’en approchent sans fin.',
      'En bleu, $\\|S_n\\|$ : elle monte tout droit, et finit par dépasser n’importe quelle borne. Ton trait doit marquer le premier point au-dessus de la ligne grise.',
    ],
    Fig: ({ v }) => {
      const { p, d, Nn, cInv, B } = v.d;
      const q = p / d;
      const sup = q / (1 - q);
      const N = Math.max(8, B * cInv + 3);
      const T = (n: number) => q * (1 - q ** n) / (1 - q);
      const c = graphe([0, N], [Math.max(1.35 * sup, 1.25 * B)]);
      const [a, b, m] = [v.n(0), v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Normes des deux suites d'opérateurs.">
          <Mesures c={c} pts={suite(1, N, N - 1).filter((n) => n !== Nn || v.fait(0)).map((n) => [n, T(n)])} r={4} />
          <Mesures c={c} pts={suite(1, N, N - 1).map((n) => [n, n / cInv])} color={OBJET} r={4} />
          {v.etape >= 2 && <Haut c={c} y={B} nom={`${B}`} color={RIEN} dash="3 4" aGauche />}
          {a !== null && <Pt c={c} p={[Nn, a]} nom={`‖T${[...String(Nn)].map((d) => '₀₁₂₃₄₅₆₇₈₉'[+d]).join('')}‖`} color={v.c(0)} />}
          {b !== null && <Haut c={c} y={b} nom="ton plafond" color={v.c(1)} />}
          {m !== null && <Vert c={c} x={m} nom="ton n" color={v.c(2)} />}
        </Toile>
      );
    },
  },
  'application-ouverte': {
    voir: [
      'L’ellipse est l’image du disque unité. Tes flèches $\\lambda$ et $\\mu$ doivent s’arrêter sur l’ellipse.',
      'Ton disque de rayon $\\rho$ doit tenir dans l’ellipse, et la toucher.',
      'Le cercle pointillé a pour rayon l’inverse de ta constante : il doit se superposer au bord du disque.',
    ],
    Fig: ({ v }) => {
      const { A, b } = v.d;
      const g = Math.max(Math.abs(A + b), Math.abs(A - b));
      const c = autour([[g, g], [-g, -g]], { marge: 0.02 });
      const im = (t: number): P2 => [A * Math.cos(t) + b * Math.sin(t), b * Math.cos(t) + A * Math.sin(t)];
      const s = Math.SQRT1_2;
      const [la, mu] = [v.n(0, 0), v.n(0, 1)];
      const [rho, C] = [v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Image du disque unité par T.">
          <Poly points={cercle(im)} fill={OBJET} stroke={OBJET} opacity={0.18} width={2.2} />
          <Rond c={c} r={1} color={RIEN} dash="3 4" />
          {rho !== null && rho > 0 && <Rond c={c} r={Math.min(rho, 3 * g)} color={v.c(1)} width={2.4} fond />}
          {la !== null && <Fl c={c} a={[0, 0]} b={[la * s, la * s]} nom="λ" color={v.c(0)} />}
          {mu !== null && <Fl c={c} a={[0, 0]} b={[mu * s, -mu * s]} nom="μ" color={v.c(0)} />}
          {C !== null && C > 0 && <Rond c={c} r={Math.min(1 / C, 3 * g)} color={v.c(2)} width={2.8} dash="7 5" />}
        </Toile>
      );
    },
  },
  'graphe-ferme': {
    voir: [
      'En bleu, $u_n$ ; en sarcelle, sa dérivée. Les deux sont divisées par $\\|u_n\\|_\\infty$ : ton rapport doit être le maximum de la courbe sarcelle, pour tous les $n$.',
      'Augmente $n$ jusqu’à ce que le maximum de la courbe sarcelle passe au-dessus du trait violet. Aucun plafond ne tient : la dérivée n’est pas un opérateur borné.',
    ],
    Fig: ({ v }) => {
      const { L, C } = v.d;
      const max = C * L + 8;
      const [n, setN] = useState(3);
      const c = graphe([0, L], [1.1, 1.25 * Math.max(n / L, v.etape >= 1 ? C : 0)]);
      const f = v.f(0);
      const seuil = v.n(1);
      return (
        <div>
          <Toile c={c} label={`Fonction x puissance ${n} et sa dérivée.`}>
            <Trace c={c} f={(x) => (x / L) ** n} color={OBJET} n={600} />
            <Trace c={c} f={(x) => (n / L) * (x / L) ** (n - 1)} color={AIDE} n={600} />
            {f && <Haut c={c} y={f(n)} nom="ton rapport" color={v.c(0)} aGauche />}
            {v.etape >= 1 && <Haut c={c} y={C} nom={`${C}`} color={REPERE} dash="3 4" aGauche />}
          </Toile>
          <Glissiere nom="n" value={n} min={1} max={max} step={1} onChange={setN} />
          {seuil !== null && seuil >= 1 && seuil <= max && <button type="button" className="mt-1 cursor-pointer text-[13px] text-accent underline underline-offset-4" onClick={() => setN(Math.round(seuil))}><MathText text="Voir pour ton n =" /> {Math.round(seuil)}</button>}
        </div>
      );
    },
  },
  distributions: {
    voir: [
      'La flèche est ton saut : partie de la valeur à gauche, elle doit arriver à la valeur de droite.',
      'Le trait pointillé a la pente de gauche plus ton $\\kappa$ : il doit suivre la partie droite.',
      'En bas, la fonction test $\\varphi$. Ta réponse lui impose une pente en $c$, celle du trait pointillé : il doit être tangent à la courbe.',
    ],
    Fig: ({ v }) => {
      const { c: a, p, q0, s, v: b, A, B } = v.d;
      const g = (x: number) => p * x + q0;
      const dr = (x: number) => s * x + b;
      const c = graphe([a - 3, a + 3], [g(a - 3), g(a), dr(a), dr(a + 3)], { h: v.etape >= 2 ? 220 : 340 });
      const [J, k, r] = [v.n(0), v.n(1), v.n(2)];
      const phi = (x: number) => (Math.abs(x - a) < 2 ? (A + B * (x - a)) * Math.cos((Math.PI * (x - a)) / 4) ** 2 : 0);
      const c2 = graphe([a - 3, a + 3], suite(a - 2, a + 2, 60).map(phi), { h: 230, marge: 0.25 });
      const saut = dr(a) - g(a);
      return (
        <div>
          <Toile c={c} label="Fonction avec un saut.">
            <Trace c={c} f={g} color={OBJET} a={a} />
            <Trace c={c} f={dr} color={OBJET} de={a} />
            <Pt c={c} p={[a, g(a)]} color={OBJET} />
            <Pt c={c} p={[a, dr(a)]} color={OBJET} />
            <Vert c={c} x={a} color={RIEN} dash="3 4" />
            {J !== null && <Fl c={c} a={[a, g(a)]} b={[a, g(a) + J]} nom="saut" color={v.c(0)} />}
            {k !== null && <Trace c={c} f={(x) => dr(a) + (p + k) * (x - a)} de={a} color={v.c(1)} dash="7 5" />}
          </Toile>
          {v.etape >= 2 && (
            <Toile c={c2} label="Fonction test et pente imposée par la réponse.">
              <Trace c={c2} f={phi} color={AIDE} width={3} />
              <Vert c={c2} x={a} nom="c" color={RIEN} dash="3 4" bas />
              {r !== null && saut !== 0 && <Trace c={c2} f={(x) => A + (((s - p) * A - r) / saut) * (x - a)} color={v.c(2)} dash="7 5" />}
              <Pt c={c2} p={[a, A]} nom="φ(c)" color={AIDE} />
            </Toile>
          )}
        </div>
      );
    },
  },
  poincare: {
    voir: [
      'La courbe est $u\'^2$. Le rectangle a exactement l’aire que tu as tapée : si elle est juste, ce qui dépasse du rectangle remplit ce qui lui manque.',
      'La courbe est maintenant $u^2$. Ton rectangle doit encore avoir la même aire qu’elle.',
      'Ton quotient doit tomber à gauche de $L^2/\\pi^2$, la meilleure constante : aucune fonction nulle aux deux bords ne la dépasse.',
    ],
    Fig: ({ v }) => {
      const { L, k, cube } = v.d;
      const u = (x: number) => k * x ** (1 + cube) * (L - x);
      const du = (x: number) => k * ((1 + cube) * x ** cube * L - (2 + cube) * x ** (1 + cube));
      const [i, f] = v.etape === 0 ? [0, (x: number) => du(x) ** 2] : [1, (x: number) => u(x) ** 2];
      if (v.etape >= 2) {
        const max = L * L;
        const q = v.n(2);
        return <Axe x0={-0.05 * max} x1={1.1 * max} label="Quotient de Poincaré et constantes" marques={[{ x: 0, nom: '0', color: RIEN }, { x: max / Math.PI ** 2, nom: 'L²/π² : la meilleure constante', color: AIDE }, { x: max, nom: 'L²', color: REPERE }]} essai={{ x: q, nom: 'ton quotient', color: v.c(2) }} />;
      }
      const c = graphe([0, L], suite(0, L, 60).map(f));
      return (
        <div>
          <Toile c={c} label="Aire à calculer et rectangle de même aire.">
            <AireContre c={c} f={f} a={0} b={L} valeur={v.n(i)} color={v.c(i)} />
          </Toile>
          <Legende items={[[OBJET, i === 0 ? 'u′²' : 'u²']]} />
        </div>
      );
    },
  },
  'poincare-wirtinger': {
    voir: [
      'Les surfaces au-dessus et en dessous de ta droite doivent se compenser : c’est ce que veut dire « moyenne ».',
      'La courbe est $(u-u_\\Omega)^2$. Ton rectangle doit avoir la même aire qu’elle.',
      'La courbe est $u\'^2$. Son aire est au moins $\\pi^2$ fois la précédente : c’est l’inégalité.',
    ],
    Fig: ({ v }) => {
      const { A, b, c: d } = v.d;
      const u = (x: number) => A * x * x + b * x + d;
      const m = simpson(u, 0, 1);
      if (v.etape === 0) {
        const e = v.n(0);
        const c = graphe([0, 1], suite(0, 1, 40).map(u), { zero: false, marge: 0.25 });
        return (
          <Toile c={c} label="Fonction et moyenne proposée.">
            {e !== null && <Poly points={[[0, e], ...suite(0, 1, 100).map((x): P2 => [x, u(x)]), [1, e]]} fill={OBJET} opacity={0.28} />}
            <Trace c={c} f={u} color={OBJET} />
            {e !== null && <Haut c={c} y={e} nom="ta moyenne" color={v.c(0)} dash="0" />}
          </Toile>
        );
      }
      const i = v.etape === 1 ? 1 : 2;
      const f = i === 1 ? (x: number) => (u(x) - m) ** 2 : (x: number) => (2 * A * x + b) ** 2;
      const c = graphe([0, 1], suite(0, 1, 60).map(f));
      return (
        <div>
          <Toile c={c} label="Aire à calculer et rectangle de même aire.">
            <AireContre c={c} f={f} a={0} b={1} valeur={v.n(i)} color={v.c(i)} />
          </Toile>
          <Legende items={[[OBJET, i === 1 ? '(u − moyenne)²' : 'u′²']]} />
        </div>
      );
    },
  },
  'lax-milgram': {
    voir: [
      'La courbe bleue donne $a(e,e)$ dans chaque direction $e$. Ton cercle de rayon $\\alpha$ doit tenir à l’intérieur, et la toucher.',
      'La flèche pointillée est $Bu$, calculée avec ton $u$ : elle doit arriver sur $f$.',
      'Ton cercle a pour rayon la borne sur $\\|u\\|$ : la solution doit être à l’intérieur.',
    ],
    Fig: ({ v }) => {
      const { A, b, w, f } = v.d;
      const B = [[A, b + w], [b - w, A]];
      const Bu = (u: readonly number[]): P2 => [prod(B[0]!, u), prod(B[1]!, u)];
      if (v.etape === 0) {
        const r = (t: number) => { const e = [Math.cos(t), Math.sin(t)]; return prod(Bu(e), e); };
        const g = A + Math.abs(b);
        const c = autour([[g, g], [-g, -g]], { marge: 0.03 });
        const al = v.n(0);
        return (
          <Toile c={c} label="Valeur de la forme dans chaque direction.">
            <Poly points={cercle((t) => [r(t) * Math.cos(t), r(t) * Math.sin(t)])} fill={OBJET} stroke={OBJET} opacity={0.16} width={2.2} />
            {al !== null && al > 0 && <Rond c={c} r={Math.min(al, 3 * g)} color={v.c(0)} width={2.4} />}
          </Toile>
        );
      }
      const u = couple(v, 1);
      const R = long(f) / (A - Math.abs(b));
      const c = v.etape >= 2 ? autour([[R, R], [-R, -R]], { marge: 0.1 }) : autour([[0, 0], f, [1.5, 1.5], [-1.5, -1.5]]);
      return (
        <Toile c={c} label="Second membre f, solution proposée u et image Bu.">
          {v.etape === 1 && <Fl c={c} a={[0, 0]} b={f} nom="f" color={OBJET} width={3} />}
          {u && <Fl c={c} a={[0, 0]} b={u} nom="u" color={v.c(1)} />}
          {u && v.etape === 1 && <Fl c={c} a={[0, 0]} b={Bu(u)} nom="Bu" color={v.c(1)} dash="6 4" />}
          {v.n(2) !== null && v.n(2)! >= 0 && <Rond c={c} r={Math.min(200, Math.sqrt(v.n(2)!))} color={v.c(2)} dash="4 4" />}
        </Toile>
      );
    },
  },
  trace: {
    voir: [
      'Ta fonction doit passer par les deux points du bord.',
      'En haut, ton relèvement. En bas, le carré de sa dérivée : ton rectangle doit avoir la même aire.',
      'En haut, la fonction avec la bosse : mêmes valeurs au bord, mais elle s’écarte de la droite. En bas, le carré de sa dérivée, dont ton rectangle doit avoir l’aire.',
    ],
    Fig: ({ v }) => {
      const { L, g0, g1, c: k } = v.d;
      const u = (x: number) => g0 + ((g1 - g0) * x) / L;
      const pente = (g1 - g0) / L;
      if (v.etape === 0) {
        const c = graphe([0, L], [g0, g1], { marge: 0.35 });
        const f = v.f(0);
        return (
          <Toile c={c} label="Valeurs imposées au bord et fonction proposée.">
            {f && <Trace c={c} f={f} color={v.c(0)} />}
            <Pt c={c} p={[0, g0]} nom={`u(0) = ${g0}`} color={REPERE} />
            <Pt c={c} p={[L, g1]} nom={`u(${L}) = ${g1}`} color={REPERE} dx={-10} />
          </Toile>
        );
      }
      const i = v.etape === 1 ? 1 : 2;
      const d2 = i === 1 ? () => pente ** 2 : (x: number) => (pente + k * (L - 2 * x)) ** 2;
      const c = graphe([0, L], [...suite(0, L, 60).map(d2), 0.5]);
      const h = graphe([0, L], suite(0, L, 60).flatMap((x) => [u(x), u(x) + k * x * (L - x)]), { h: 190 });
      return (
        <div>
          <Toile c={h} label="Relèvement affine, et fonction avec la bosse.">
            <Trace c={h} f={u} color={RESULTAT} />
            {i === 2 && <Trace c={h} f={(x) => u(x) + k * x * (L - x)} color={AIDE} />}
            <Pt c={h} p={[0, g0]} color={REPERE} />
            <Pt c={h} p={[L, g1]} color={REPERE} />
          </Toile>
          <Toile c={c} label="Carré de la dérivée et rectangle de même aire que la réponse.">
            <AireContre c={c} f={d2} a={0} b={L} valeur={v.n(i)} color={v.c(i)} />
          </Toile>
          <Legende items={[[OBJET, i === 1 ? 'u′²' : '(u + w)′²']]} />
        </div>
      );
    },
  },
  rellich: {
    voir: [
      'La courbe $N\\sqrt s$ majore l’écart entre deux points distants de $s$. Elle doit rester sous $\\varepsilon$ jusqu’à ton $\\delta$, et pas plus loin.',
      'Quelques fonctions de la famille. Tes traits verticaux découpent $[0,1]$ : entre deux traits voisins, aucune fonction ne doit bouger de plus de $\\varepsilon$.',
      'Tes traits horizontaux découpent les hauteurs possibles, de $-N$ à $N$. Une fonction est alors suivie par une suite de cases : il n’y en a qu’un nombre fini.',
    ],
    Fig: ({ v }) => {
      const { Nn, k } = v.d;
      const de = 1 / (Nn * k) ** 2;
      if (v.etape === 0) {
        const c = graphe([0, 2.6 * de], [1.75 / k]);
        return (
          <Toile c={c} label="Écart maximal en fonction de la distance.">
            <Trace c={c} f={(s) => Nn * Math.sqrt(Math.max(0, s))} color={OBJET} />
            <Haut c={c} y={1 / k} nom="ε" color={REPERE} aGauche />
            {v.n(0) !== null && <Vert c={c} x={v.n(0)!} nom="ton δ" color={v.c(0)} />}
          </Toile>
        );
      }
      const c = graphe([0, 1], [Nn, -Nn], { marge: 0.05 });
      const [col, niv] = [v.n(1), v.n(2)];
      const nb = (m: number | null) => (m === null || m < 1 ? 0 : Math.min(120, Math.round(m)));
      const [n1, n2] = [nb(col), nb(niv)];
      return (
        <div>
          <Toile c={c} label="Quelques fonctions de la famille, et le quadrillage proposé.">
            {n1 > 0 && suite(0, 1, n1).map((x) => <Segment key={x} a={[x, -Nn]} b={[x, Nn]} color={v.c(1)} width={0.6} />)}
            {n2 > 0 && suite(-Nn, Nn, n2).map((y) => <Segment key={y} a={[0, y]} b={[1, y]} color={v.c(2)} width={0.6} />)}
            {[[1, 1], [2, -1], [5, 1]].map(([m, s]) => <Trace key={m} c={c} f={(x) => (s! * Nn * Math.SQRT2 * Math.sin(m! * Math.PI * x)) / (m! * Math.PI)} color={OBJET} />)}
            <Trace c={c} f={(x) => 0.9 * Nn * Math.sqrt(x) * x} color={OBJET} />
          </Toile>
          {Math.max(col ?? 0, niv ?? 0) > 120 && <Note texte="Quadrillage dessiné à $120$ traits au plus." />}
        </div>
      );
    },
  },
  'regularite-elliptique': {
    voir: [
      'En haut, ta solution : elle doit partir de $0$ et revenir à $0$. En bas, $f$ en bleu et $-u\'\'$ calculée sur ta formule : les deux courbes doivent se confondre.',
      'La courbe est $u\'\'^2$, c’est-à-dire $f^2$. Ton rectangle doit avoir la même aire.',
      'La courbe est $u\'^2$. Ton rectangle doit avoir la même aire.',
    ],
    Fig: ({ v }) => {
      const { c: a, d: b } = v.d;
      const f = (x: number) => 2 * a + 6 * b * x;
      const u = (x: number) => -a * x * x - b * x ** 3 + (a + b) * x;
      const g = v.f(0);
      if (v.etape === 0) {
        const c1 = graphe([0, 1], suite(0, 1, 40).map(u), { marge: 0.6, h: 230 });
        const c2 = graphe([0, 1], [f(0), f(1)], { marge: 0.4, h: 190 });
        return (
          <div>
            <Toile c={c1} label="Solution proposée.">
              {g && <Trace c={c1} f={g} color={v.c(0)} />}
              <Pt c={c1} p={[0, 0]} color={REPERE} />
              <Pt c={c1} p={[1, 0]} color={REPERE} />
              <Label x={0.03} y={c1.y[1]} text="u" color={v.c(0)} size={16} dy={16} />
            </Toile>
            <Toile c={c2} label="Donnée f et opposé de la dérivée seconde de la réponse.">
              <Trace c={c2} f={f} color={OBJET} width={3} />
              {g && <Trace c={c2} f={(x) => -(g(x + 1e-3) - 2 * g(x) + g(x - 1e-3)) / 1e-6} color={v.c(0)} dash="7 5" />}
              <Label x={0.03} y={f(0.03)} text="f" color={OBJET} size={16} dy={-8} />
            </Toile>
          </div>
        );
      }
      const i = v.etape === 1 ? 1 : 2;
      const h = i === 1 ? (x: number) => f(x) ** 2 : (x: number) => derivee(u, x) ** 2;
      const c = graphe([0, 1], suite(0, 1, 60).map(h));
      return (
        <div>
          <Toile c={c} label="Aire à calculer et rectangle de même aire."><AireContre c={c} f={h} a={0} b={1} valeur={v.n(i)} color={v.c(i)} /></Toile>
          <Legende items={[[OBJET, i === 1 ? 'u″²' : 'u′²']]} />
        </div>
      );
    },
  },
  plancherel: {
    voir: [
      'À gauche, $u$. À droite, les points sont l’intégrale calculée numériquement pour quelques $\\xi$ : ta formule doit passer par eux.',
      'Ton rectangle doit avoir la même aire que $|u|^2$.',
      'Ton rectangle doit avoir la même aire que la courbe entière, qui continue des deux côtés.',
    ],
    Fig: ({ v }) => {
      const { A, c: k } = v.d;
      const F = (xi: number) => (Math.abs(xi) < 1e-9 ? 2 * A * k : (2 * k * Math.sin(A * xi)) / xi);
      if (v.etape === 1) {
        const c = graphe([-1.3 * A, 1.3 * A], [1.4 * k * k]);
        return (
          <div>
            <Toile c={c} label="Carré de u et rectangle de même aire que la réponse.">
              <AireContre c={c} f={() => k * k} a={-A} b={A} valeur={v.n(1)} color={v.c(1)} />
            </Toile>
            <Legende items={[[OBJET, '|u|²']]} />
          </div>
        );
      }
      const c1 = graphe([-1.5 * A, 1.5 * A], [1.3 * k], { w: 260, h: 260 });
      const c2 = graphe([-9 / A, 9 / A], v.etape >= 2 ? [A * A * 1.1] : [2 * A * k, -0.5 * A * k], v.etape >= 2 ? {} : { w: 320, h: 260 });
      const g = v.f(0);
      const I = v.f(2)?.() ?? null;
      if (v.etape >= 2) {
        const larg = I === null ? null : I / (A * A);
        return (
          <div>
            <Toile c={c2} label="Carré du sinus sur xi, et rectangle de même aire.">
              <Poly points={sous((x) => (F(x) / (2 * k)) ** 2, c2.x[0], c2.x[1], 300)} fill={OBJET} stroke={OBJET} opacity={0.28} />
              {larg !== null && larg > 0 && <Poly points={([[-1, 0], [1, 0], [1, A * A], [-1, A * A]] as P2[]).map(([s, y]) => [Math.max(c2.x[0], Math.min(c2.x[1], (s * larg) / 2)), y])} fill={v.c(2)} stroke={v.c(2)} opacity={0.15} width={2.2} />}
            </Toile>
            <Legende items={[[OBJET, 'sin²(Aξ) / ξ²'], [v.c(2), 'rectangle qui a ton aire']]} />
          </div>
        );
      }
      return (
        <div className="grid grid-cols-[4fr_5fr] gap-1">
          <Toile c={c1} label="Fonction constante sur un intervalle.">
            <Poly points={[[-A, 0], [A, 0], [A, k], [-A, k]]} fill={OBJET} stroke={OBJET} opacity={0.25} />
            <Label x={0} y={k / 2} text="u" color={OBJET} size={18} anchor="middle" />
          </Toile>
          <Toile c={c2} label="Transformée calculée et formule proposée.">
            {g && <Trace c={c2} f={(x) => g(Math.abs(x) < 1e-6 ? 1e-6 : x)} color={v.c(0)} />}
            <Mesures c={c2} pts={suite(c2.x[0], c2.x[1], 26).map((x) => [x, F(x)])} />
          </Toile>
        </div>
      );
    },
  },
  gagliardo: {
    voir: [
      'Les points sont le rapport des deux semi-normes, calculé pour plusieurs $\\lambda$. Ta puissance doit passer par eux.',
      'Les points sont l’intégrale, calculée pour plusieurs $x$. Ta constante doit poser la courbe dessus.',
      'Seuls comptent les couples $(x,y)$ dont un seul élément est dans $[0,1]$ : quatre bandes égales. En bas, leur contribution selon $x$ : la courbe monte sans fin au bord, mais son aire est finie, et c’est elle que tu cherches.',
    ],
    Fig: ({ v }) => {
      const { d, s, m } = v.d;
      if (v.etape === 0) {
        const be = 2 * s - d;
        const b = v.n(0);
        const c = graphe([0.4, 2.6], [Math.min(6, 0.6 ** be), 1.2]);
        return (
          <Toile c={c} label="Rapport des semi-normes selon l'échelle.">
            <Mesures c={c} pts={suite(0.5, 2.5, 16).map((l) => [l, l ** be])} />
            {b !== null && <Trace c={c} f={(l) => l ** b} color={v.c(0)} />}
            <Label x={2.55} y={c.y[1]} text="rapport des carrés, selon λ" color="var(--text-2)" size={13} anchor="end" dy={16} />
          </Toile>
        );
      }
      if (v.etape === 1) {
        const g = (x: number) => (m / 2) * (1 - x) ** (-2 / m);
        const k = v.n(1);
        const c = graphe([-1, 1], [3.2 * g(0)]);
        return (
          <Toile c={c} label="Intégrale du noyau selon la position de x.">
            <Mesures c={c} pts={suite(-1, 0.9, 16).map((x) => [x, g(x)])} />
            {k !== null && <Trace c={c} f={(x) => k * (1 - x) ** (-2 / m)} color={v.c(1)} a={0.995} />}
            <Vert c={c} x={1} nom="bord" color={REPERE} dash="3 4" />
          </Toile>
        );
      }
      const c = autour([[-1, -1], [2, 2]], { marge: 0.02, h: 260 });
      const bande = (x0: number, x1: number, y0: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const total = (2 * m * m) / (m - 2);
      const h = graphe([0, 1], [2.1 * total], { h: 240 });
      return (
        <div>
          <Toile c={c} label="Couples dont un seul élément est dans l'intervalle.">
            <Poly points={bande(0, 1, 1, c.y[1])} fill={OBJET} stroke={OBJET} opacity={0.35} />
            <Poly points={bande(0, 1, c.y[0], 0)} fill={OBJET} stroke={OBJET} opacity={0.35} />
            <Poly points={bande(1, c.x[1], 0, 1)} fill={AIDE} stroke={AIDE} opacity={0.35} />
            <Poly points={bande(c.x[0], 0, 0, 1)} fill={AIDE} stroke={AIDE} opacity={0.35} />
            <Droite c={c} a={1} b={-1} k={0} color={REPERE} />
            <Label x={1.4} y={1.4} text="x = y : le noyau explose" color={REPERE} size={13} dy={14} dx={8} />
            <Label x={0.5} y={0.42} text="rien ici" color="var(--text-3)" size={13} anchor="middle" />
          </Toile>
          <Toile c={h} label="Contribution des quatre bandes selon x, et rectangle de même aire que la réponse.">
            <AireContre c={h} f={(x) => Math.min(h.y[1], 2 * m * Math.max(1e-9, 1 - x) ** (-2 / m))} a={0} b={1} valeur={v.n(2)} color={v.c(2)} />
          </Toile>
        </div>
      );
    },
  },
  'dualite-interpolation': {
    voir: [
      'Ton $\\theta$ place un point entre $s_0$ et $s_1$ : il doit tomber sur $s$.',
      'En échelle logarithmique, l’inégalité d’interpolation est une corde : ta borne doit être sur le segment qui joint les deux normes connues.',
    ],
    Fig: ({ v }) => {
      const { j, k, s0, s1, p, g } = v.d;
      const s = (1 - j / k) * s0 + (j / k) * s1;
      const [y0, y1] = [k * Math.log2(p), k * Math.log2(g)];
      const marge = 0.25 * (s1 - s0);
      const c = graphe([s0 - marge, s1 + marge], [y0, y1, Math.max(y0, y1) + 1]);
      const [th, B] = [v.n(0), v.n(1)];
      return (
        <Toile c={c} label="Normes en échelle logarithmique.">
          <Segment a={[s0, y0]} b={[s1, y1]} color={AIDE} width={2} dash="5 4" />
          <Vert c={c} x={s} nom="s" color={REPERE} dash="3 4" bas />
          <Pt c={c} p={[s0, y0]} nom={`${p ** k}`} color={OBJET} />
          <Pt c={c} p={[s1, y1]} nom={`${g ** k}`} color={OBJET} />
          {th !== null && <Pt c={c} p={[s0 + th * (s1 - s0), 0]} nom="(1−θ)s₀ + θs₁" color={v.c(0)} />}
          {B !== null && B > 0 && <Pt c={c} p={[s, Math.log2(B)]} nom="ta borne" color={v.c(1)} />}
        </Toile>
      );
    },
  },
  'injections-fractionnaires': {
    voir: [
      'À gauche de $\\frac d2$, l’exposant $\\frac1p$ descend jusqu’à zéro. Ton point a pour hauteur $\\frac1p$ : il doit être sur la droite.',
      'À droite de $\\frac d2$, c’est la régularité qui monte. Ton point a pour hauteur $\\alpha_0$ : il doit être sur la droite.',
      'Il faut un entier strictement à droite de $\\frac d2$ : en $\\frac d2$ exactement, une fonction peut encore tendre vers l’infini en un point.',
    ],
    Fig: ({ v }) => {
      const { d, s, d2, s2, d3 } = v.d;
      const e = v.etape;
      if (e === 0) {
        const c = graphe([0, 0.75 * d], [0.6]);
        const p = v.n(0);
        return (
          <Toile c={c} label="Exposant 1/p en fonction de s.">
            <Segment a={[0, 0.5]} b={[d / 2, 0]} color={OBJET} width={2.6} />
            <Vert c={c} x={d / 2} nom="d/2" color={REPERE} />
            <Vert c={c} x={s} nom="s" color={RIEN} dash="3 4" />
            <Label x={0.02 * d} y={0.5} text="1/p" color={OBJET} size={15} dy={-8} />
            {p !== null && p !== 0 && <Pt c={c} p={[s, 1 / p]} nom="1 / ton p" color={v.c(0)} />}
          </Toile>
        );
      }
      if (e === 1) {
        const c = graphe([0, d2 / 2 + 1.4], [1.3]);
        const a = v.n(1);
        return (
          <Toile c={c} label="Exposant de Hölder en fonction de s.">
            <Segment a={[d2 / 2, 0]} b={[d2 / 2 + 1, 1]} color={OBJET} width={2.6} />
            <Vert c={c} x={d2 / 2} nom="d/2" color={REPERE} />
            <Vert c={c} x={s2} nom="s" color={RIEN} dash="3 4" />
            {a !== null && <Pt c={c} p={[s2, a]} nom="ton α₀" color={v.c(1)} />}
          </Toile>
        );
      }
      return <Axe x0={-0.4} x1={d3 / 2 + 2.6} label="Entiers et seuil d/2" marques={[...Array.from({ length: Math.floor(d3 / 2 + 2.6) + 1 }, (_, i) => ({ x: i, nom: `${i}`, color: OBJET })).filter((m) => m.x !== d3 / 2), { x: d3 / 2, nom: 'd/2', color: REPERE }]} essai={{ x: v.n(2), nom: 'ton s', color: v.c(2) }} />;
    },
  },
  'banach-alaoglu': {
    voir: [
      'Chaque point est une valeur $L_n(x)$. Ta droite doit être la hauteur dont les points sarcelle, ceux des $n$ pairs, s’approchent.',
      'Même chose avec les points bleus, ceux des $n$ impairs. La suite entière ne converge pas, mais chacune des deux moitiés converge.',
    ],
    Fig: ({ v }) => {
      const { p, g, c: a, e, x } = v.d;
      const L = (n: number) => (p + g * (-1) ** n) * x[0] + (a + e / n) * x[1];
      const pts = suite(1, 40, 39).map((n) => [n, L(n)]);
      const c = graphe([0, 41], pts.map((q) => q[1]!), { zero: false, marge: 0.2 });
      return (
        <div>
          <Toile c={c} label="Valeurs de la suite de formes au point x.">
            <Mesures c={c} pts={pts.filter((q) => q[0]! % 2 === 0)} color={AIDE} r={3.6} />
            <Mesures c={c} pts={pts.filter((q) => q[0]! % 2 === 1)} color={OBJET} r={3.6} />
            {v.n(0) !== null && <Haut c={c} y={v.n(0)!} nom="ta limite, n pairs" color={v.c(0)} />}
            {v.n(1) !== null && <Haut c={c} y={v.n(1)!} nom="ta limite, n impairs" color={v.c(1)} />}
          </Toile>
          <Legende items={[[AIDE, 'n pairs'], [OBJET, 'n impairs']]} />
        </div>
      );
    },
  },
  'extraction-reflexive': {
    voir: [
      'Les points sont les produits $\\langle u_n,v\\rangle$. Ta droite doit être la hauteur dont ils s’approchent.',
      '$e_n$ est orthogonal à $w$ : c’est un triangle rectangle. Ton cercle a pour rayon la racine de ta réponse, et doit passer par la pointe de $u_n$.',
      'Ton cercle est centré à la pointe de $w$, et doit passer par celle de $u_n$ : son rayon est le morceau perdu par la limite faible.',
    ],
    Fig: ({ v }) => {
      const { w, c: k, v: z } = v.d;
      const W = Math.hypot(w[0], w[1]);
      if (v.etape === 0) {
        const val = (n: number) => prod(w, z) + k / n;
        const c = graphe([2, 41], suite(3, 40, 37).map(val), { zero: false, marge: 0.5 });
        return (
          <Toile c={c} label="Produits scalaires avec v.">
            <Mesures c={c} pts={suite(3, 40, 37).map((n) => [n, val(n)])} r={3.6} />
            {v.n(0) !== null && <Haut c={c} y={v.n(0)!} nom="ta limite" color={v.c(0)} />}
          </Toile>
        );
      }
      const c = autour([[0, 0], [W, k], [0, k]]);
      const q = v.n(1);
      const perte = v.n(2);
      return (
        <Toile c={c} label="Triangle formé par la limite faible et le morceau perdu.">
          <Fl c={c} a={[0, 0]} b={[W, 0]} nom="w" color={OBJET} />
          <Fl c={c} a={[W, 0]} b={[W, k]} color={AIDE} />
          <Nom c={c} x={W} y={k / 2} text={`${k}·eₙ`} color={AIDE} size={15} />
          <Fl c={c} a={[0, 0]} b={[W, k]} nom="uₙ" color="var(--text)" />
          {q !== null && q >= 0 && <Rond c={c} r={Math.min(100, Math.sqrt(q))} color={v.c(1)} dash="5 4" />}
          {perte !== null && perte >= 0 && <Rond c={c} o={[W, 0]} r={Math.min(100, Math.sqrt(perte))} color={v.c(2)} dash="5 4" />}
        </Toile>
      );
    },
  },
  'aubin-lions': {
    voir: [
      'Les points sont le plus grand déplacement possible en un temps $h$. Ta puissance doit passer par eux.',
      'La racine doit rester sous ta droite, et la toucher : la constante est alors la plus petite possible.',
      'On divise tout par $\\|u\\|_{X_0}$. Ta borne devient un point : il doit être sur la droite, au-dessus de la racine.',
    ],
    Fig: ({ v }) => {
      const { q, k, R, D } = v.d;
      if (v.etape === 0) {
        const c = graphe([0, 1.5], [1.4]);
        const b = v.n(0);
        return (
          <div>
            <Toile c={c} label="Déplacement en fonction du temps écoulé.">
              <Mesures c={c} pts={suite(0.06, 1.44, 20).map((h) => [h, h ** (1 - 1 / q)])} />
              {b !== null && <Trace c={c} f={(h) => h ** b} color={v.c(0)} de={1e-4} />}
            </Toile>
            <Legende items={[[AIDE, 'plus grand déplacement possible, avec N = 1']]} />
          </div>
        );
      }
      const [C, tot] = [v.n(1), v.n(2)];
      const x1 = v.etape >= 2 ? Math.max(4 / k ** 2, (2.2 * D) / R) : 10 / k ** 2;
      const c = graphe([0, x1], [1.35 * Math.sqrt(x1), v.etape >= 2 ? 1.3 * (1 / k + ((k / 4) * D) / R) : 0]);
      return (
        <div>
          <Toile c={c} label="Racine et droite proposée.">
            <Trace c={c} f={(b) => Math.sqrt(Math.max(0, b))} color={OBJET} n={700} />
            {C !== null && <Trace c={c} f={(b) => 1 / k + C * b} color={v.c(1)} />}
            <Pt c={c} p={[0, 1 / k]} nom="η" color={REPERE} />
            {v.etape >= 2 && <Vert c={c} x={D / R} color={REPERE} dash="3 4" />}
            {tot !== null && <Pt c={c} p={[D / R, tot / R]} nom="ta borne" color={v.c(2)} />}
          </Toile>
          <Legende items={[[OBJET, '√B, quand ‖u‖ vaut 1 dans X₀ et B dans X₁'], [v.c(1), 'η + C·B']]} />
        </div>
      );
    },
  },
  'lions-magenes': {
    voir: [
      'À gauche, le chemin $u(t)$. À droite, le carré de sa norme en bleu, et en pointillé $\\|u(0)\\|^2$ plus deux fois l’intégrale de ta formule : les deux doivent se confondre.',
      'Ta flèche part de $\\|u(0)\\|^2$ : elle doit s’arrêter à la hauteur où finit la courbe.',
    ],
    Fig: ({ v }) => {
      const { A, b, c: k, T } = v.d;
      const u = (t: number): P2 => [A + b * t, k * t];
      const N = (t: number) => prod(u(t), u(t));
      const c1 = autour([[0, 0], u(0), u(T)], { w: 260, h: 260 });
      const c2 = graphe([0, T], suite(0, T, 30).map(N), { w: 320, h: 260 });
      const g = v.f(0);
      const D = v.n(1);
      return (
        <div className="grid grid-cols-[4fr_5fr] gap-1">
          <Toile c={c1} label="Chemin u(t)." grid={false}>
            <Segment a={u(0)} b={u(T)} color={OBJET} width={2.6} arrow />
            <Fl c={c1} a={[0, 0]} b={u(0)} nom="u(0)" color={RIEN} width={1.4} />
            <Fl c={c1} a={[0, 0]} b={u(T)} nom={`u(${T})`} color={RIEN} width={1.4} />
          </Toile>
          <Toile c={c2} label="Carré de la norme au cours du temps.">
            <Trace c={c2} f={N} color={OBJET} width={3} />
            {g && <Trace c={c2} f={(t) => N(0) + 2 * simpson(g, 0, t, 20)} color={v.c(0)} dash="7 5" n={80} />}
            {D !== null && <Fl c={c2} a={[0.93 * T, N(0)]} b={[0.93 * T, N(0) + D]} nom="ton écart" color={v.c(1)} />}
            {D !== null && <Haut c={c2} y={N(0)} color={RIEN} dash="3 4" />}
          </Toile>
        </div>
      );
    },
  },
  gronwall: {
    voir: [
      'Les points sont l’aire sous le coefficient, entre $0$ et $t$. Ta formule doit passer par eux.',
      'La courbe bleue résout l’égalité, calculée pas à pas : c’est la pire fonction permise. Ta borne doit la recouvrir.',
      'La borne grandit trop vite pour ce dessin : l’axe vertical montre son logarithme. Ta valeur doit prolonger les points.',
    ],
    Fig: ({ v }) => {
      const { k, m, A, T } = v.d;
      const B = (t: number) => m * t ** (k + 1);
      const X = (2.2 / m) ** (1 / (k + 1));
      const [b, y] = [v.f(0), v.f(1)];
      if (v.etape === 0) {
        const c = graphe([0, X], [2.6]);
        return (
          <div>
            <Toile c={c} label="Intégrale calculée et formule proposée.">
              <Mesures c={c} pts={suite(0, X, 18).map((t) => [t, B(t)])} />
              {b && <Trace c={c} f={b} color={v.c(0)} />}
            </Toile>
            <Legende items={[[AIDE, 'aire calculée entre 0 et t']]} />
          </div>
        );
      }
      if (v.etape >= 2) {
        const r = v.f(2)?.() ?? null;
        const c = graphe([0, 1.1 * T], [Math.log(A) + B(1.1 * T)], { marge: 0.3 });
        return (
          <div>
            <Toile c={c} label="Logarithme de la borne au cours du temps.">
              <Mesures c={c} pts={suite(0, 0.93 * T, 16).map((t) => [t, Math.log(A) + B(t)])} r={4} />
              <Vert c={c} x={T} nom={`t = ${T}`} color={REPERE} dash="3 4" bas />
              {r !== null && r > 0 && <Pt c={c} p={[T, Math.log(r)]} nom="ln de ta réponse" color={v.c(2)} dx={-10} />}
            </Toile>
            <Legende items={[[AIDE, 'ln de la borne, avant cet instant']]} />
          </div>
        );
      }
      const c = graphe([0, X], [A * Math.exp(2.2)]);
      return (
        <Toile c={c} label="Pire fonction permise et borne proposée.">
          <Poly points={sous((t) => A * Math.exp(B(t)), 0, X)} fill={OBJET} opacity={0.14} />
          <Trace c={c} f={(t) => A * Math.exp(B(t))} color={OBJET} width={3.4} />
          {y && <Trace c={c} f={y} color={v.c(1)} dash="7 5" />}
          <Pt c={c} p={[0, A]} nom={`${A}`} color={REPERE} />
        </Toile>
      );
    },
  },
  adjoint: {
    voir: [
      'La croix violette dit où $u$ doit finir : à la hauteur $c\\,u(0)$. Change ta valeur et regarde la droite pivoter.',
      'La croix violette dit d’où $v$ doit partir : de $c\\,v(1)$. Quand tu changes $\\beta$, la droite et la croix bougent toutes les deux.',
      'La surface sous l’axe compte négativement. Ton rectangle doit avoir la même aire signée que $u\'v$.',
    ],
    Fig: ({ v }) => {
      const { c: k } = v.d;
      const [ga, be] = [v.n(0), v.n(1)];
      const vb = k / (1 - k);
      if (v.etape >= 2) {
        const f = (x: number) => (k - 1) * (x + vb);
        const c = graphe([0, 1], [f(0), f(1)], { marge: 0.3 });
        return (
          <div>
            <Toile c={c} label="Produit de Au par v, et rectangle de même aire que la réponse.">
              <Haut c={c} y={0} color={RIEN} dash="0" width={1} />
              <AireContre c={c} f={f} a={0} b={1} valeur={v.n(2)} color={v.c(2)} />
            </Toile>
            <Legende items={[[OBJET, 'u′·v']]} />
          </div>
        );
      }
      const c1 = graphe([-0.12, 1.12], [1, k], { marge: 0.3 });
      const c2 = graphe([-0.12, 1.12], [vb, vb + 1], { marge: 0.5 });
      const croix = (c: typeof c1, x: number, y: number) => <Pt c={c} p={[x, y]} nom="✕" color={REPERE} r={3} />;
      return v.etape === 0 ? (
        <Toile c={c1} label="Fonction du domaine de A.">
          <Pt c={c1} p={[0, 1]} nom="u(0) = 1" color={OBJET} />
          {croix(c1, 1, k)}
          {ga !== null && <Trace c={c1} f={(x) => 1 + ga * x} de={0} a={1} color={v.c(0)} />}
        </Toile>
      ) : (
        <Toile c={c2} label="Fonction du domaine de l'adjoint.">
          {be !== null && <Trace c={c2} f={(x) => x + be} de={0} a={1} color={v.c(1)} />}
          {be !== null && <Pt c={c2} p={[0, be]} nom="v(0)" color={v.c(1)} dy={20} />}
          {be !== null && <Pt c={c2} p={[1, 1 + be]} nom="v(1)" color={v.c(1)} dx={-10} />}
          {be !== null && croix(c2, 0, k * (1 + be))}
        </Toile>
      );
    },
  },
  fredholm: {
    voir: [
      'En pointillé, $Ku$ avec ton $c$. S’il se confond avec $u$, l’équation $u-Ku=0$ a une solution non nulle : $I-K$ n’est pas injectif.',
      'Une solution se retrouve elle-même : $u$, construite avec ton $m$, doit se confondre avec $f+Ku$.',
      'Les deux surfaces doivent se compenser : $f$ est alors orthogonale au noyau de l’adjoint.',
    ],
    Fig: ({ v }) => {
      const { p, g, c: k, e, h } = v.d;
      const I = 1 / (p + g + 1);
      if (v.etape === 0) {
        const a = v.n(0);
        const c = graphe([0, 1], [1.5]);
        return (
          <div>
            <Toile c={c} label="Fonction et son image par K.">
              <Trace c={c} f={(x) => x ** p} color={OBJET} width={3} />
              {a !== null && <Trace c={c} f={(x) => a * I * x ** p} color={v.c(0)} dash="7 5" />}
            </Toile>
            <Legende items={[[OBJET, 'u'], [v.c(0), 'Ku, avec ton c']]} />
          </div>
        );
      }
      if (v.etape === 1) {
        const m = v.n(1);
        const vrai = simpson((y) => y ** (g + e), 0, 1) / (1 - k * I);
        const F = (M: number) => (x: number) => x ** e + k * M * x ** p;
        const c = graphe([0, 1], [...suite(0, 1, 20).map(F(vrai)), 1], { marge: 0.4 });
        return (
          <div>
            <Toile c={c} label="Fonction candidate et second membre plus son image.">
              {m !== null && <Trace c={c} f={F(m)} color={v.c(1)} width={3} />}
              {m !== null && <Trace c={c} f={F(simpson((y) => y ** g * F(m)(y), 0, 1))} color={OBJET} dash="7 5" />}
              <Trace c={c} f={(x) => x ** e} color={RIEN} width={1.4} />
            </Toile>
            <Legende items={[[v.c(1), 'u, avec ton m'], [OBJET, 'f + Ku'], [RIEN, 'f']]} />
          </div>
        );
      }
      const b = v.n(2);
      const f = (x: number) => (x ** h + (b ?? 0)) * x ** g;
      const c = graphe([0, 1], [1, -1]);
      return (
        <div>
          <Toile c={c} label="Second membre multiplié par le noyau de l'adjoint.">
            <Poly points={sous((x) => Math.max(0, f(x)), 0, 1)} fill={AIDE} opacity={0.4} />
            <Poly points={sous((x) => Math.min(0, f(x)), 0, 1)} fill={REPERE} opacity={0.4} />
            <Trace c={c} f={f} color={b === null ? OBJET : v.c(2)} />
          </Toile>
        </div>
      );
    },
  },
  'spectral-compact': {
    voir: [
      'La courbe est $\\langle Se,e\\rangle$ quand $e$ fait le tour du cercle. Tes valeurs propres doivent toucher son sommet et son creux.',
      'Les valeurs propres de $K$ s’écrasent sur zéro : seul un nombre fini reste au-dessus du trait violet. Ton trait vertical doit passer par la dernière.',
      'On garde les termes de la zone sarcelle. Le reste a pour norme sa plus grande valeur propre : ton trait doit passer par le premier point hors de la zone.',
    ],
    Fig: ({ v }) => {
      const { M: S, c: a, k, Nn } = v.d;
      if (v.etape === 0) {
        const q = (t: number) => S[0] * Math.cos(t) ** 2 + 2 * S[1] * Math.cos(t) * Math.sin(t) + S[3] * Math.sin(t) ** 2;
        const c = graphe([0, 180], suite(0, 180, 60).map((d) => q((d * Math.PI) / 180)));
        return (
          <Toile c={c} label="Forme quadratique selon l'angle, en degrés.">
            <Trace c={c} f={(d) => q((d * Math.PI) / 180)} color={OBJET} width={3} />
            {v.n(0, 0) !== null && <Haut c={c} y={v.n(0, 0)!} nom="λ₁" color={v.c(0)} />}
            {v.n(0, 1) !== null && <Haut c={c} y={v.n(0, 1)!} nom="λ₂" color={v.c(0)} />}
          </Toile>
        );
      }
      const N = Math.max(a * k, Nn) + 6;
      const c = graphe([0, N], [Math.min(1.1 * a, 4 / k + a / Nn)]);
      const [nb, no] = [v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Valeurs propres décroissantes.">
          <Mesures c={c} pts={suite(1, N, N - 1).map((n) => [n, a / n])} color={OBJET} r={4} />
          {v.etape === 1 && <Haut c={c} y={1 / k} nom={`1/${k}`} color={REPERE} />}
          {v.etape === 1 && nb !== null && <Vert c={c} x={nb} nom="ton compte" color={v.c(1)} />}
          {v.etape >= 2 && <Poly points={[[0, 0], [Nn + 0.5, 0], [Nn + 0.5, c.y[1]], [0, c.y[1]]]} fill={AIDE} opacity={0.14} />}
          {v.etape >= 2 && <Label x={Nn / 2} y={c.y[1]} text="gardés" color={AIDE} size={14} anchor="middle" dy={18} />}
          {v.etape >= 2 && no !== null && <Haut c={c} y={no} nom="ta norme" color={v.c(2)} />}
        </Toile>
      );
    },
  },
  'spectral-general': {
    voir: [
      'Chaque barre est le poids que $u$ donne à une valeur propre. Leur total doit valoir $1$.',
      '$\\langle Au,u\\rangle$ est le point d’équilibre des poids.',
      'Les points sont le même calcul, fait pour d’autres $z$ : plus $z$ s’approche du spectre, plus la résolvante est grande. Ta valeur doit se placer entre eux.',
    ],
    Fig: ({ v }) => {
      const { c: a, D: Dn, l, i, z } = v.d;
      const poids = (a as number[]).map((x) => (x / Dn) ** 2);
      if (v.etape >= 2) {
        const R = (x: number) => poids.reduce((s, w, j) => s + w / (l[j] - x) ** 2, 0);
        const dom: [number, number] = z > l[2] ? [l[2] - 0.4, z + 2.6] : [z - 2.6, l[0] + 0.4];
        const c = graphe(dom, [2.4 * R(z)]);
        const r = v.n(2);
        const bord = z > l[2] ? l[2] : l[0];
        return (
          <div>
            <Toile c={c} label="Norme de la résolvante au carré, selon z.">
              <Mesures c={c} pts={suite(dom[0], dom[1], 30).filter((x) => Math.abs(x - z) > 0.09 && Math.abs(x - bord) > 0.05).map((x) => [x, R(x)])} r={4} />
              <Vert c={c} x={bord} nom={`valeur propre ${bord}`} color={OBJET} dash="3 4" />
              <Vert c={c} x={z} nom={`${z}`} color={REPERE} dash="3 4" bas />
              {r !== null && <Pt c={c} p={[z, r]} nom="ta valeur" color={v.c(2)} />}
            </Toile>
          </div>
        );
      }
      const c: ReturnType<typeof graphe> = { x: [l[0] - 1.2, l[2] + 1.2], y: [-0.28, 1.08], w: 520, h: 330 };
      const [m, bar] = [v.n(0), v.n(1)];
      return (
        <Toile c={c} label="Poids des valeurs propres et point d'équilibre.">
          {(l as number[]).map((x, j) => (
            <g key={x}>
              {(j !== i || v.fait(0)) && <Segment a={[x, 0]} b={[x, poids[j]!]} color={OBJET} width={9} />}
              <Label x={x} y={0} text={`${x}`} color={j === i ? REPERE : 'var(--text-2)'} size={14} anchor="middle" dy={16} />
            </g>
          ))}
          <Segment a={[c.x[0], 0]} b={[c.x[1], 0]} color="var(--line-strong)" />
          {!v.fait(0) && m !== null && <Fl c={c} a={[l[i], 0]} b={[l[i], m]} nom="ton poids" color={v.c(0)} width={6} />}
          {bar !== null && <Pt c={c} p={[bar, 0]} nom="▲ équilibre" color={v.c(1)} dy={34} dx={-6} />}
        </Toile>
      );
    },
  },
  'hille-yosida': {
    voir: [
      'Ton cercle, centré en $\\lambda$, a pour rayon $1/\\|R(\\lambda,A)\\|$ : il doit toucher le spectre sans rien contenir.',
      'Chaque point est le coefficient $\\kappa$ pour un autre $n$. Le tien doit prendre sa place dans la suite, qui s’approche de $Ae_1$.',
      'Ton trait doit passer par le premier point qui entre dans la bande violette, autour de $Ae_1$.',
    ],
    Fig: ({ v }) => {
      const { c1, c2, la, n, k } = v.d;
      if (v.etape === 0) {
        const c = autour([[-Math.max(c1, c2), 0], [la + 1, 0]], { marge: 0.12, h: 330 });
        const R = v.n(0);
        return (
          <Toile c={c} label="Spectre de A et cercle autour de lambda.">
            <Vert c={c} x={0} color={RIEN} dash="3 4" />
            {R !== null && R > 0 && <Rond c={c} o={[la, 0]} r={Math.min(60, 1 / R)} color={v.c(0)} width={2.4} />}
            <Pt c={c} p={[-c1, 0]} nom={`−${c1}`} color={OBJET} />
            <Pt c={c} p={[-c2, 0]} nom={`−${c2}`} color={OBJET} />
            <Pt c={c} p={[la, 0]} nom="λ" color={REPERE} />
          </Toile>
        );
      }
      const An = (m: number) => (-c1 * m) / (m + c1);
      const seuil = k * c1 * c1 - c1;
      const N = v.etape === 1 ? Math.max(12, 2 * n) : Math.max(12, 1.4 * seuil);
      const c = graphe([0, N], [0.1 * c1, -1.25 * c1]);
      const [ka, m] = [v.n(1), v.n(2)];
      return (
        <Toile c={c} label="Approximations de Yosida.">
          <Haut c={c} y={-c1} nom="Ae₁" color={REPERE} dash="3 4" aGauche />
          {v.etape >= 2 && <Poly points={[[0, -c1 - 1 / k], [N, -c1 - 1 / k], [N, -c1 + 1 / k], [0, -c1 + 1 / k]]} fill={REPERE} opacity={0.2} />}
          {(v.fait(1) || v.etape >= 2 ? suite(1, Math.floor(N), Math.min(80, Math.floor(N) - 1)) : suite(1, N, N - 1).filter((q) => q !== n)).map((q) => <Pt key={q} c={c} p={[q, An(q)]} color={OBJET} r={3.4} />)}
          {ka !== null && <Pt c={c} p={[n, ka]} nom="ton κ" color={v.c(1)} />}
          {m !== null && <Vert c={c} x={m} nom="ton m" color={v.c(2)} />}
        </Toile>
      );
    },
  },
  'lumer-phillips': {
    voir: [
      'Les points donnent $\\langle Ae,e\\rangle$ quand $e$ fait le tour du cercle unité, calculé avec la matrice. Ta formule doit passer par eux.',
      'Ta droite doit rester au-dessus de tous les points, et toucher leur sommet.',
    ],
    Fig: ({ v }) => {
      const { A, b, w } = v.d;
      const q = (d: number) => { const [x, y] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]; return (-A * x + (b + w) * y) * x + ((b - w) * x - A * y) * y; };
      const c = graphe([0, 180], suite(0, 180, 40).map(q));
      const f = v.f(0);
      return (
        <Toile c={c} label="Forme associée à A selon la direction, en degrés.">
          <Haut c={c} y={0} color={RIEN} dash="0" width={1} />
          <Mesures c={c} pts={suite(0, 180, 24).map((d) => [d, q(d)])} />
          {f && <Trace c={c} f={(d) => f(Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180))} color={v.c(0)} />}
          {v.n(1) !== null && <Haut c={c} y={v.n(1)!} nom="ton ω" color={v.c(1)} />}
        </Toile>
      );
    },
  },
  'formes-fermees': {
    voir: [
      'Quand $v$ fait le tour du cercle, $a(u,v)$ dessine la courbe bleue. En pointillé, $\\langle Au,v\\rangle_H$ avec ton $Au$ : les deux doivent coïncider pour tous les $v$ à la fois.',
      'Le trait violet est la direction du $v$ de l’énoncé. Ta valeur, divisée par la longueur de $v$, doit tomber sur la courbe.',
    ],
    Fig: ({ v }) => {
      const { m, S, u, v: w } = v.d;
      const forme = (t: number) => { const e = [Math.cos(t), Math.sin(t)]; return S[0] * u[0] * e[0]! + S[1] * u[0] * e[1]! + S[2] * u[1] * e[0]! + S[3] * u[1] * e[1]!; };
      const rad = (d: number) => (d * Math.PI) / 180;
      const c = graphe([0, 360], suite(0, 360, 60).map((d) => forme(rad(d))), { marge: 0.2 });
      const Au = couple(v, 0);
      const angle = ((Math.atan2(w[1], w[0]) * 180) / Math.PI + 360) % 360;
      const r = v.n(1);
      return (
        <Toile c={c} label="Forme a(u, v) selon la direction de v, en degrés.">
          <Trace c={c} f={(d) => forme(rad(d))} color={OBJET} width={3.2} />
          {Au && <Trace c={c} f={(d) => m[0] * Au[0] * Math.cos(rad(d)) + m[1] * Au[1] * Math.sin(rad(d))} color={v.c(0)} dash="7 5" />}
          {v.etape >= 1 && <Vert c={c} x={angle} nom="direction de v" color={REPERE} dash="3 4" bas />}
          {r !== null && <Pt c={c} p={[angle, r / long(w)]} nom="ta valeur / |v|" color={v.c(1)} dx={angle > 230 ? -10 : 9} />}
        </Toile>
      );
    },
  },
  friedrichs: {
    voir: [
      'Chaque point est le quotient $\\langle Su,u\\rangle/\\|u\\|^2$ d’une fonction de la famille $(x(L-x))^a$. Le tien, en $a=1$, doit prendre sa place.',
      'Aucune fonction ne descend sous $m$ : ta droite doit passer sous tous les points, tout près du plus bas.',
    ],
    Fig: ({ v }) => {
      const { L, c: k } = v.d;
      const quot = (a: number) => {
        const u = (x: number) => (x * (L - x)) ** a;
        const du = (x: number) => a * (x * (L - x)) ** (a - 1) * (L - 2 * x);
        return simpson((x) => du(x) ** 2, 1e-4 * L, L * (1 - 1e-4), 400) / simpson((x) => u(x) ** 2, 0, L, 400) + k;
      };
      const pts = suite(0.8, 3, 22).map((a) => [a, quot(a)]);
      const m0 = Math.PI ** 2 / L ** 2;
      const c = graphe([0.7, 3.1], [m0 + k - 0.6 * m0, Math.max(...pts.map((p) => p[1]!))], { zero: false });
      const m = v.f(1)?.() ?? null;
      return (
        <div>
          <Toile c={c} label="Quotients de fonctions d'essai et minorant proposé.">
            <Mesures c={c} pts={pts.filter((p) => v.fait(0) || Math.abs(p[0]! - 1) > 0.04)} color={OBJET} r={4} />
            {v.n(0) !== null && <Pt c={c} p={[1, v.n(0)!]} nom="ton quotient" color={v.c(0)} />}
            {m !== null && <Haut c={c} y={m} nom="ton m" color={v.c(1)} />}
          </Toile>
          <Note texte="En abscisse, l’exposant $a$ ; ton essai est $a=1$." />
        </div>
      );
    },
  },
  'browder-minty': {
    voir: [
      'La courbe est la pente de la corde qui part de $0$. Ta constante doit passer dessous, et la toucher : c’est la monotonie forte.',
      'La norme de $A(u)$ ne dépend que de $\\rho=\\|u\\|$, et ne fait que croître : elle ne prend la valeur $\\|f\\|$ qu’une fois. Ton trait doit passer par le croisement.',
      '$A(u)$ a la direction de $u$ : ta flèche doit partir vers $f$, et s’arrêter sur le cercle de rayon $\\rho$.',
    ],
    Fig: ({ v }) => {
      const { c: k, f } = v.d;
      const F = Math.hypot(f[0], f[1]);
      const g = (r: number) => r ** 3 + k * r;
      let rho = 1;
      while (g(rho) < F - 1e-9) rho++;
      if (v.etape === 0) {
        const c = graphe([-1.6, 1.6], [k + 2.6]);
        const a = v.n(0);
        return (
          <div>
            <Toile c={c} label="Pente de la corde entre 0 et t.">
              <Trace c={c} f={(t) => k + t * t} color={OBJET} width={3} />
              {a !== null && <Haut c={c} y={a} nom="ta constante c" color={v.c(0)} />}
            </Toile>
            <Legende items={[[OBJET, '⟨A(u) − A(0), u⟩ / ‖u‖², selon la taille de u']]} />
          </div>
        );
      }
      if (v.etape === 1) {
        const r = v.n(1);
        const c = graphe([0, 1.35 * rho], [1.3 * F]);
        return (
          <Toile c={c} label="Norme de A(u) selon la norme de u.">
            <Trace c={c} f={g} color={OBJET} width={3} />
            <Haut c={c} y={F} nom="‖f‖" color={REPERE} aGauche />
            {r !== null && <Vert c={c} x={r} nom="ton ρ" color={v.c(1)} />}
          </Toile>
        );
      }
      const u = couple(v, 2);
      const c = autour([[1.25 * rho, 1.25 * rho], [-1.25 * rho, -1.25 * rho]], { marge: 0 });
      return (
        <Toile c={c} label="Direction de f, cercle de rayon rho et solution proposée.">
          <Rond c={c} r={rho} color={OBJET} />
          <Segment a={[0, 0]} b={[(1.2 * rho * f[0]) / F, (1.2 * rho * f[1]) / F]} color={REPERE} dash="5 4" width={2} />
          <Label x={(1.2 * rho * f[0]) / F} y={(1.2 * rho * f[1]) / F} text="vers f" color={REPERE} size={14} anchor={f[0] > 0 ? 'end' : 'start'} dy={f[1] > 0 ? -8 : 18} />
          {u && <Fl c={c} a={[0, 0]} b={u} nom="u" color={v.c(2)} />}
        </Toile>
      );
    },
  },
  minty: {
    voir: [
      'La limite faible d’une oscillation est sa moyenne : les surfaces au-dessus et en dessous de ta droite doivent se compenser. Accélère l’oscillation, la moyenne ne change pas.',
      'Même chose pour $u_n^3$. Compare ta moyenne à $u^3$ : l’oscillation laisse un écart, donc $\\chi$ n’est pas $A(u)$.',
      'Encore une moyenne. Si elle était négative ou nulle, l’argument de Minty donnerait $\\chi=A(u)$.',
    ],
    Fig: ({ v }) => {
      const { A, b, th } = v.d;
      const [n, setN] = useState(3);
      const u = th * A + (1 - th) * b;
      const e = Math.min(2, v.etape);
      const h = [(x: number) => x, (x: number) => x ** 3, (x: number) => x ** 3 * (x - u)][e]!;
      const [ha, hb] = [h(A), h(b)];
      const c = graphe([0, 1], [ha, hb]);
      const m = v.n(e);
      const pts: P2[] = Array.from({ length: n }, (_, i): P2[] => [[i / n, ha], [(i + th) / n, ha], [(i + th) / n, hb], [(i + 1) / n, hb]]).flat();
      return (
        <div>
          <Toile c={c} label="Fonction oscillante et moyenne proposée.">
            {m !== null && Array.from({ length: n }, (_, i) => (
              <g key={i}>
                <Poly points={[[i / n, m], [(i + th) / n, m], [(i + th) / n, ha], [i / n, ha]]} fill={AIDE} opacity={0.3} />
                <Poly points={[[(i + th) / n, m], [(i + 1) / n, m], [(i + 1) / n, hb], [(i + th) / n, hb]]} fill={REPERE} opacity={0.3} />
              </g>
            ))}
            <Curve points={pts} color={OBJET} width={2.2} />
            {m !== null && <Haut c={c} y={m} nom="ta moyenne" color={v.c(e)} dash="0" />}
            {e === 1 && <Haut c={c} y={u ** 3} nom="A(u) = u³" color={RESULTAT} aGauche />}
          </Toile>
          <Glissiere nom={['Oscillations de uₙ', 'Oscillations de uₙ³', 'Oscillations de uₙ³(uₙ − u)'][e]!} value={n} min={1} max={24} step={1} onChange={setN} />
        </div>
      );
    },
  },
  galerkin: {
    voir: [
      'En bleu, la solution à l’instant choisi. En pointillé, la somme des deux modes avec ton $\\beta(t)$. En gris, le premier mode seul.',
      'Ton rectangle doit avoir la même aire que le carré de la donnée initiale.',
      'L’erreur diminue si vite que l’axe vertical montre son logarithme : une droite. Ta valeur doit la prolonger.',
    ],
    Fig: ({ v }) => {
      const { k, A, b, T } = v.d;
      const [t, setT] = useState(0.04);
      const u = (x: number, s: number) => A * Math.exp(-s) * Math.sin(x) + b * Math.exp(-k * k * s) * Math.sin(k * x);
      if (v.etape === 1) {
        const c = graphe([0, Math.PI], suite(0, Math.PI, 90).map((x) => u(x, 0) ** 2));
        return (
          <div>
            <Toile c={c} label="Carré de la donnée initiale, et rectangle de même aire que la réponse.">
              <AireContre c={c} f={(x) => u(x, 0) ** 2} a={0} b={Math.PI} valeur={v.f(1)?.() ?? null} color={v.c(1)} />
            </Toile>
            <Legende items={[[OBJET, 'u₀²']]} />
          </div>
        );
      }
      if (v.etape >= 2) {
        const ln = (s: number) => Math.log((b * b * Math.PI) / 2) - 2 * k * k * s;
        const c = graphe([0, 1.1 * T], [ln(0), ln(1.1 * T)], { marge: 0.3 });
        const r = v.f(2)?.() ?? null;
        return (
          <div>
            <Toile c={c} label="Logarithme de l'erreur au cours du temps.">
              <Mesures c={c} pts={suite(0, 0.92 * T, 14).map((s) => [s, ln(s)])} r={4} />
              <Vert c={c} x={T} nom={`t = ${T}`} color={REPERE} dash="3 4" bas />
              {r !== null && r > 0 && <Pt c={c} p={[T, Math.log(r)]} nom="ln de ta réponse" color={v.c(2)} dx={-10} />}
            </Toile>
            <Legende items={[[AIDE, 'ln de l’erreur au carré, avant cet instant']]} />
          </div>
        );
      }
      const g = v.f(0);
      const c = graphe([0, Math.PI], [Math.abs(A) + Math.abs(b), -Math.abs(A) - Math.abs(b)], { marge: 0.02 });
      return (
        <div>
          <Toile c={c} label="Solution et approximation par les deux modes.">
            <Trace c={c} f={(x) => A * Math.exp(-t) * Math.sin(x)} color={RIEN} width={1.6} />
            <Trace c={c} f={(x) => u(x, t)} color={OBJET} width={3.2} />
            {g && <Trace c={c} f={(x) => A * Math.exp(-t) * Math.sin(x) + g(t) * Math.sin(k * x)} color={v.c(0)} dash="7 5" />}
          </Toile>
          <Glissiere nom="Temps t" value={t} min={0} max={0.6} step={0.01} onChange={setT} />
        </div>
      );
    },
  },
};
