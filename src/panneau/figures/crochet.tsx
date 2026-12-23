/**
 * Le crochet comme défaut de fermeture : on suit X, puis Y, puis −X, puis −Y pendant un temps t.
 * Quatre couples de champs dans l'espace ; le dernier a un pli et perd le développement limité.
 */
import { Arrow3, Globe, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, cross, dist3, mul3, nb, norm3, sub3, vec, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';

type Cas = 'contact' | 'sphere' | 'plan' | 'pli';
interface Etat {
  cas: Cas;
  t: number;
}
type Champ = (p: V3) => V3;
const E1: V3 = [1, 0, 0];
const E2: V3 = [0, 1, 0];

const CHAMPS: Record<Cas, { X: Champ; Y: Champ; p: V3; crochet: Champ | null }> = {
  contact: { X: (p) => [1, 0, -p[1] / 2], Y: (p) => [0, 1, p[0] / 2], p: [0, 0, 0], crochet: () => [0, 0, 1] },
  sphere: { X: (p) => cross(E1, p), Y: (p) => cross(E2, p), p: [0.48, 0.36, 0.8], crochet: (p) => mul3(cross([0, 0, 1], p), -1) },
  plan: { X: () => [1, 0, 0], Y: () => [0, 1, 0], p: [0, 0, 0], crochet: () => [0, 0, 0] },
  pli: { X: () => [1, 0, 0], Y: (p) => [0, 1, Math.abs(p[0])], p: [0, 0, 0], crochet: null },
};

/** Trajectoire de q sous le champ V pendant le temps t (Runge–Kutta d'ordre 4). */
export function flot(V: Champ, q: V3, t: number, n = 24): V3[] {
  const h = t / n;
  const out: V3[] = [q];
  let x = q;
  for (let k = 0; k < n; k++) {
    const a = V(x);
    const b = V(add3(x, a, h / 2));
    const c = V(add3(x, b, h / 2));
    const d = V(add3(x, c, h));
    x = add3(x, add3(add3(a, d), add3(b, c), 2), h / 6);
    out.push(x);
  }
  return out;
}
export function circuit(cas: Cas, t: number) {
  const { X, Y, p, crochet } = CHAMPS[cas];
  const un = flot(X, p, t);
  const deux = flot(Y, un[un.length - 1]!, t);
  const trois = flot((q) => mul3(X(q), -1), deux[deux.length - 1]!, t);
  const quatre = flot((q) => mul3(Y(q), -1), trois[trois.length - 1]!, t);
  const fin = quatre[quatre.length - 1]!;
  return { p, un, deux, trois, quatre, fin, ecart: sub3(fin, p), crochet: crochet?.(p) ?? null };
}
const lisse = (e: Etat) => e.cas !== 'pli';

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, t } = etat;
  const c = circuit(cas, t);
  const chemin: [string, V3[], string][] = [
    ['un', c.un, OBJET],
    ['deux', c.deux, AIDE],
    ['trois', c.trois, OBJET],
    ['quatre', c.quatre, AIDE],
  ];
  const prevu = c.crochet ? add3(c.p, c.crochet, t * t) : null;
  const milieu = (l: V3[], k = 0.5): V3 => l[Math.floor(l.length * k)]!;
  const haut: V3 = cas === 'sphere' ? mul3(c.p, 0.12) : [0, 0, 0.12];
  const { X, Y } = CHAMPS[cas];
  const somme = flot((q) => add3(X(q), Y(q)), c.p, t);
  return (
    <Toile
      label={`Circuit X, Y, −X, −Y de durée t = ${t.toFixed(2)} ; écart final ${norm3(c.ecart).toFixed(3)}.`}
      large={1.4} camera={cas === 'sphere' ? [1.75, 1.35, 1.9] : [2.9, -2.1, 1.7]}
      labels={[
        nom('p', add3(c.p, haut, -1.4), 'p', 'var(--text)'),
        nom('x', add3(milieu(c.un), haut), 'X', OBJET),
        nom('y', add3(milieu(c.deux), haut), 'Y', AIDE),
        nom('mx', add3(milieu(c.trois), haut), '−X', OBJET),
        nom('my', add3(milieu(c.quatre), haut), '−Y', AIDE),
        ...(norm3(c.ecart) > 0.05 && net(montre, 'ecart') ? [nom('c', add3(c.fin, haut), 'C(t)', RESULTAT)] : []),
      ]}
    >
      {cas === 'sphere' ? (
        <Globe color={OBJET} opacity={0.16} />
      ) : (
        <ParamSurface f={(x, y) => [x, y, 0]} u={[-0.3, 1.5, 1]} v={[-0.3, 1.5, 1]} color={OBJET} opacity={0.12} />
      )}
      {chemin.map(([id, l, col]) => (
        <group key={id}>
          <Polyline3 points={l} color={montre.size === 0 || montre.has(id) || montre.has('tout') ? col : '#5b6675'} width={montre.has(id) ? 3 : 1.9} />
          <Arrow3 a={milieu(l, 0.45)} b={milieu(l, 0.6)} color={montre.size === 0 || montre.has(id) || montre.has('tout') ? col : '#5b6675'} width={1.7} />
        </group>
      ))}
      <Point3 p={c.p} color="#e8eaef" size={0.045} />
      <Point3 p={c.fin} color={RESULTAT} size={0.045} />
      {net(montre, 'ecart') && norm3(c.ecart) > 0.01 && <Arrow3 a={c.p} b={c.fin} color={RESULTAT} width={2} />}
      {montre.has('prevu') && prevu && norm3(sub3(prevu, c.p)) > 0.01 && (
        <group>
          <Polyline3 points={[c.p, prevu]} color={REPERE} width={1.2} />
          <Point3 p={prevu} color={REPERE} size={0.055} />
        </group>
      )}
      {montre.has('ordre1') && c.crochet && norm3(c.crochet) > 0.01 && <Arrow3 a={c.p} b={add3(c.p, c.crochet, t)} color={FAUX} width={1.4} />}
      {montre.has('somme') && (
        <group>
          <Polyline3 points={somme} color={FAUX} width={2} />
          <Point3 p={somme[somme.length - 1]!} color={FAUX} size={0.05} />
        </group>
      )}
    </Toile>
  );
}

const PLI = 'le champ $Y$ a un pli en $x=0$ : $Y\'(p)$ n’existe pas';
const reste = (e: Etat): number => {
  const c = circuit(e.cas, e.t);
  return c.crochet ? norm3(sub3(c.ecart, mul3(c.crochet, e.t * e.t))) : NaN;
};
const dl = (montre: string, voir?: string) => ({ montre, voir, constat: (e: Etat) => si(lisse(e), undefined, PLI) });
const nonNul = (e: Etat) => e.cas !== 'plan';

export default definir<Etat>({
  titre: 'un circuit qui ne se referme pas',
  portee: 'La figure montre quatre couples de champs. Les flots y sont calculés numériquement, avec une erreur invisible à cette échelle.',
  situations: [
    { id: 'contact', nom: 'L’hélice', etat: { cas: 'contact', t: 0.95 }, voir: 'Vu de dessus, le circuit est un carré. En relief il monte : l’écart est vertical, de hauteur $t^2$.' },
    { id: 'sphere', nom: 'Rotations', etat: { cas: 'sphere', t: 0.75 }, voir: 'Deux rotations de la sphère, d’axes différents, ne commutent pas : l’écart est dirigé par la rotation d’axe vertical.' },
    { id: 'plan', nom: 'Translations', etat: { cas: 'plan', t: 0.95 }, voir: 'Deux translations commutent : le circuit se referme et le crochet est nul.' },
    { id: 'pli', nom: 'Champ avec un pli', etat: { cas: 'pli', t: 0.95 }, voir: 'Avec $|x|$ dans $Y$, le champ n’est pas dérivable en $p$ : le développement n’a plus de terme d’ordre $2$ bien défini.' },
  ],
  lectures: {
    'crochet-lie.difficile': {
      'h-champs': { montre: 'tout', constat: (e) => si(lisse(e), undefined, PLI) },
      'd-flot': { montre: 'un deux', constat: () => vrai() },
      taylor: dl('un deux', 'Chaque côté du circuit est une courbe : sa dérivée donne l’ordre $1$, sa courbure l’ordre $2$.'),
      a: { montre: 'un', constat: () => vrai(), voir: 'Premier côté : on suit $X$ pendant le temps $t$.' },
      b: dl('un deux', 'On repart du point $a$, où $Y$ n’a plus la même valeur qu’en $p$ : c’est le terme $Y\'X$.'),
      c: dl('un deux trois', 'On revient le long de $X$ : les termes d’ordre $1$ en $X$ se compensent.'),
      d: dl('tout ecart', 'Au dernier côté, tout l’ordre $1$ a disparu. Il reste l’écart orange.'),
      'd-crochet': { montre: 'ecart prevu', constat: () => vrai() },
      coord: { montre: 'prevu', constat: (e) => si(lisse(e), `$[X,Y]_p=${vec(circuit(e.cas, 0.5).crochet ?? [0, 0, 0])}$`, PLI) },
      fin: {
        montre: 'ecart prevu',
        constat: (e) => si(lisse(e), `écart $${nb(norm3(circuit(e.cas, e.t).ecart), 3)}$, prévu $t^2\\|[X,Y]_p\\|=${nb(e.t * e.t * norm3(circuit(e.cas, e.t).crochet ?? [0, 0, 0]), 3)}$, différence $${nb(reste(e), 3)}$`, PLI),
        voir: 'Diminue $t$ : l’écart orange et sa prévision violette se confondent.',
      },
      'x-ordre1': {
        montre: 'ecart ordre1',
        constat: (e) => (lisse(e) ? si(!nonNul(e), 'le crochet est nul ici', `la flèche rouge $t[X,Y]_p$ mesure $${nb(e.t * norm3(circuit(e.cas, e.t).crochet!))}$, l’écart $${nb(norm3(circuit(e.cas, e.t).ecart))}$`) : faux(PLI)),
        voir: 'Quand $t$ diminue, l’écart décroît comme $t^2$, bien plus vite que $t$.',
      },
      'x-somme': {
        montre: 'un deux somme',
        constat: (e) => {
          const { X, Y, p } = CHAMPS[e.cas];
          const s = flot((q) => add3(X(q), Y(q)), p, e.t);
          const d = dist3(s[s.length - 1]!, circuit(e.cas, e.t).deux[24]!);
          return si(d < 1e-6, 'ces deux flots commutent', `les deux arrivées sont à distance $${nb(d, 3)}$`);
        },
        voir: 'En rouge, le flot de $X+Y$. Il n’arrive au même point que si les flots commutent.',
      },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: 0.3 + 0.8 * r() }),
  Reglages: ({ etat, change }) => <Regle label="Durée $t$ de chaque côté" value={etat.t} min={0.1} max={1.2} step={0.05} onChange={(t) => change({ ...etat, t })} />,
});
