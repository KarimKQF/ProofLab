/**
 * Noether : L = |q'|²/2 − V(q) dans le plan, et la rotation η(q) = (−q₂, q₁). La quantité
 * I = q₁q₂' − q₂q₁' est l'aire balayée par unité de temps (à un facteur 2 près) : des secteurs
 * parcourus en temps égaux ont la même aire quand I est constante.
 */
import { Curve, Dot, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'centrale' | 'etiree' | 'imposee' | 'dilatation';
interface Etat {
  cas: Cas;
  t: number;
}
type Q4 = [number, number, number, number];
const T = 6;
const N = 240;
/** Forces : V = −1/|q| (centrale), ou V = (q₁² + 2,4 q₂²)/2 (étirée), ou ressort V = |q|²/2. */
const force = (cas: Cas, [x, y]: Q4): P2 => {
  if (cas === 'etiree') return [-x, -2.4 * y];
  if (cas === 'dilatation') return [-x, -y];
  const r = Math.hypot(x, y) ** 3;
  return [-x / r, -y / r];
};
/** Trajectoires calculées une fois ; la courbe imposée est un cercle parcouru irrégulièrement. */
function courbe(cas: Cas): Q4[] {
  if (cas === 'imposee')
    return Array.from({ length: N + 1 }, (_, k) => {
      const t = (T * k) / N;
      const a = t + 0.55 * Math.sin(2 * t);
      const da = 1 + 1.1 * Math.cos(2 * t);
      return [1.1 * Math.cos(a), 1.1 * Math.sin(a), -1.1 * da * Math.sin(a), 1.1 * da * Math.cos(a)];
    });
  let q: Q4 = cas === 'centrale' ? [1.35, 0, 0, 0.62] : cas === 'etiree' ? [1.3, 0.2, 0, 0.9] : [1.3, 0, 0, 0.8];
  const F = (s: Q4): Q4 => [s[2], s[3], ...force(cas, s)];
  const plus = (a: Q4, b: Q4, k: number): Q4 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2], a[3] + k * b[3]];
  const out = [q];
  const sub = 20;
  const h = T / N / sub;
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < sub; j++) {
      const a = F(q);
      const b = F(plus(q, a, h / 2));
      const c = F(plus(q, b, h / 2));
      const d = F(plus(q, c, h));
      q = plus(plus(plus(plus(q, a, h / 6), b, h / 3), c, h / 3), d, h / 6);
    }
    out.push(q);
  }
  return out;
}
const COURBES: Record<Cas, Q4[]> = { centrale: courbe('centrale'), etiree: courbe('etiree'), imposee: courbe('imposee'), dilatation: courbe('dilatation') };
/** I = p·η : moment de rotation, ou p·q pour la dilatation. */
const I = (cas: Cas, [x, y, u, v]: Q4) => (cas === 'dilatation' ? u * x + v * y : x * v - y * u);
const valeurs = (cas: Cas) => COURBES[cas].map((q) => I(cas, q));
const etendue = (cas: Cas) => { const v = valeurs(cas); return [Math.min(...v), Math.max(...v)] as const; };
const constante = (cas: Cas) => { const [a, b] = etendue(cas); return b - a < 1e-3; };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, t } = etat;
  const l = COURBES[cas];
  const i = Math.min(N, Math.round((t / T) * N));
  const q = l[i]!;
  const pas = N / 12;
  const p: P2 = [q[0], q[1]];
  const eta: P2 = cas === 'dilatation' ? p : [-q[1], q[0]];
  const val = valeurs(cas);
  const [a, b] = etendue(cas);
  const milieu = (a + b) / 2;
  const ech = 0.5 / Math.max(0.6, (b - a) / 1.6);
  const X = (k: number) => 2.15 + (1.75 * k) / N;
  const Y = (v: number) => 0.2 + ech * (v - milieu);
  const ok = constante(cas);
  // Noms au bout des deux flèches ; quand elles se superposent, un de chaque côté.
  const vitesse = Math.hypot(q[2], q[3]) || 1;
  const nq: P2 = [-q[3] / vitesse, q[2] / vitesse];
  const bp: P2 = [p[0] + 0.55 * q[2] + (0.1 * q[2]) / vitesse, p[1] + 0.55 * q[3] + (0.1 * q[3]) / vitesse];
  const le = Math.hypot(eta[0], eta[1]) || 1;
  const be: P2 = [p[0] + (0.5 + 0.1 / le) * eta[0], p[1] + (0.5 + 0.1 / le) * eta[1]];
  const cote = net(montre, 'eta') && Math.hypot(bp[0] - be[0], bp[1] - be[1]) < 0.24 ? 0.12 : 0;
  return (
    <Plot xDomain={[-1.75, 4.05]} yDomain={[-1.5, 1.55]} width={620} height={330} padding={4} grid={false} ariaLabel={`Trajectoire et quantité I, qui varie entre ${a.toFixed(2)} et ${b.toFixed(2)}.`}>
      <Partie montre={montre} cles="secteurs I">
        {cas !== 'dilatation' && Array.from({ length: Math.floor(i / pas) }, (_, k) => (
          <Poly key={k} points={[[0, 0], ...l.slice(k * pas, (k + 1) * pas + 1).map((s): P2 => [s[0], s[1]])]} fill={k % 2 ? OBJET : AIDE} opacity={0.32} />
        ))}
      </Partie>
      <Curve points={l.map((s): P2 => [s[0], s[1]])} color={cas === 'imposee' ? FAUX : OBJET} width={2} />
      <Dot x={0} y={0} r={3.5} color="#8d99ab" />
      <Segment a={p} b={[p[0] + 0.55 * q[2], p[1] + 0.55 * q[3]]} color={RESULTAT} width={2.2} arrow />
      <Label x={bp[0] + cote * nq[0]} y={bp[1] + cote * nq[1]} text="p" color={RESULTAT} size={16} anchor="middle" dy={5} halo />
      {net(montre, 'eta') && (
        <g>
          <Segment a={p} b={[p[0] + 0.5 * eta[0], p[1] + 0.5 * eta[1]]} color={REPERE} width={2.2} arrow />
          <Label x={be[0] - cote * nq[0]} y={be[1] - cote * nq[1]} text="η" color={REPERE} size={16} anchor="middle" dy={5} halo />
        </g>
      )}
      <Dot x={p[0]} y={p[1]} r={6} color="var(--text)" />
      <Partie montre={montre} cles="I">
        <Segment a={[X(0), -0.75]} b={[X(N), -0.75]} color="var(--line-strong)" width={1} />
        <Segment a={[X(0), -0.75]} b={[X(0), 1.2]} color="var(--line-strong)" width={1} />
        <Curve points={val.map((v, k): P2 => [X(k), Y(v)])} color={ok ? RESULTAT : FAUX} width={2.4} />
        <Dot x={X(i)} y={Y(val[i]!)} r={5} color={ok ? RESULTAT : FAUX} />
        <Label x={X(0) + 0.06} y={1.12} text="I(t)" color={ok ? RESULTAT : FAUX} size={16} />
        <Label x={X(N)} y={-0.95} text="temps" size={13} anchor="end" color="var(--text-2)" />
      </Partie>
    </Plot>
  );
}

const sym = (e: Etat) => e.cas === 'centrale' || e.cas === 'imposee';
const sol = (e: Etat) => e.cas !== 'imposee';
const VARIE = (e: Etat) => { const [a, b] = etendue(e.cas); return `$I$ varie entre $${nb(a)}$ et $${nb(b)}$`; };
const NONSYM = (e: Etat) => (e.cas === 'dilatation' ? 'agrandir la trajectoire multiplie $L$ par un nombre : $L$ change' : 'le potentiel n’est pas le même dans toutes les directions');
const I_OK = (e: Etat) => si(constante(e.cas), `$I=${nb(valeurs(e.cas)[0]!)}$ tout le long`, VARIE(e));

export default definir<Etat>({
  titre: 'une symétrie, une quantité conservée',
  portee: 'La figure montre la rotation du plan et une dilatation. Les solutions sont calculées numériquement avec un pas très fin.',
  situations: [
    { id: 'centrale', nom: 'Rotation et solution', etat: { cas: 'centrale', t: 4 }, voir: 'Les secteurs colorés sont parcourus en temps égaux : ils ont tous la même aire, parce que $I$ est constante.' },
    { id: 'etiree', nom: 'Sans la symétrie', etat: { cas: 'etiree', t: 4 }, voir: 'Le potentiel est plus raide dans une direction : tourner la trajectoire ne donne plus la même action, et $I$ varie.' },
    { id: 'imposee', nom: 'Pas une solution', etat: { cas: 'imposee', t: 4 }, voir: 'Un cercle parcouru en accélérant et en ralentissant. La symétrie est là, mais Euler–Lagrange n’est pas vérifiée.' },
    { id: 'dilatation', nom: 'Symétrie des équations', etat: { cas: 'dilatation', t: 4 }, voir: 'Agrandir une solution du ressort donne une solution. Mais $L$ est multiplié par un nombre : la formule ne donne rien de constant.' },
  ],
  lectures: {
    'demonstration:noether': {
      'h-reg': { montre: 'courbe', constat: () => vrai() },
      'h-sym': { montre: 'eta', constat: (e) => si(sym(e), 'tourner ne change ni $|q\'|$, ni $V$ ; ici $B=0$', NONSYM(e)) },
      'h-EL': { montre: 'courbe', constat: (e) => si(sol(e), undefined, 'cette courbe n’est pas une solution') },
      chaine: { montre: 'eta', constat: () => vrai() },
      leibniz: { montre: 'eta', constat: () => vrai() },
      regroup: { montre: 'eta', constat: (e) => si(sym(e), undefined, NONSYM(e)) },
      annul: { montre: 'I', constat: I_OK },
      fin: { montre: 'I secteurs', constat: I_OK, voir: 'À droite, $I$ au cours du temps. À gauche, l’aire balayée en temps égaux.' },
      'x-toute': { montre: 'I secteurs', constat: (e) => si(constante(e.cas), 'vrai pour cette courbe, qui est une solution', VARIE(e)) },
      'x-equations': { montre: 'I eta', constat: (e) => (e.cas === 'dilatation' ? si(false, undefined, VARIE(e)) : vrai('ici la transformation change bien $L$ en $L$ : ce n’est pas le cas visé')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: 1 + 5 * r() }),
  Reglages: ({ etat, change }) => <Regle label="Temps" value={etat.t} min={0} max={T} step={0.05} onChange={(t) => change({ ...etat, t })} />,
});
