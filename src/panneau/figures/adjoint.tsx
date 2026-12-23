/**
 * L'adjoint, une condition par vecteur u : ⟨Au, v⟩ = ⟨u, w⟩ place w sur une droite orthogonale à u.
 * Quand u parcourt un domaine dense, toutes ces droites se croisent en un seul point, A*v. Avec un
 * domaine trop petit, elles sont parallèles : w n'est plus déterminé.
 */
import { DraggablePoint, Label, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { add, dot, mul, nb, norm, tourne, vec } from '../geometrie';
import { Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'symetrique' | 'droite' | 'quelconque';
interface Etat { cas: Cas; v: P2; angle: number; s: number }
const M: Record<Cas, readonly [P2, P2]> = { symetrique: [[0.7, 0.6], [0.6, -0.5]], droite: [[1, 0], [0, 1]], quelconque: [[0.55, 0.95], [-0.3, 0.75]] };
const A = (e: Etat, u: P2): P2 => [dot(M[e.cas][0], u), dot(M[e.cas][1], u)];
const At = (e: Etat, v: P2): P2 => [M[e.cas][0][0] * v[0] + M[e.cas][1][0] * v[1], M[e.cas][0][1] * v[0] + M[e.cas][1][1] * v[1]];
/** Direction de u : quelconque, ou celle du domaine quand il est réduit à une droite. */
const u = (e: Etat): P2 => (e.cas === 'droite' ? [1, 0] : tourne([1, 0], e.angle));
/** Un w qui convient ; dans le mauvais cas, il y en a toute une droite. */
const w = (e: Etat): P2 => (e.cas === 'droite' ? [e.v[0], e.s] : At(e, e.v));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { cas, v } = etat;
  const droite = cas === 'droite';
  const U = u(etat);
  const au = A(etat, U);
  const W = w(etat);
  const ligne = (x: P2) => { const o = mul(x, dot(A(etat, x), v) / dot(x, x)); const t: P2 = [-x[1], x[0]]; return [add(o, t, 6), add(o, t, -6)] as const; };
  // Les droites tombent à 10°, 30°… : le nom de w tient entre deux d'entre elles, à l'horizontale.
  const autres = droite ? [] : Array.from({ length: 9 }, (_, i) => tourne([1, 0], (i * Math.PI) / 9));
  return (
    <Pile>
      <Graphe x={[-2.75, 2.75]} y={[-1.6, 1.75]} hauteur={378} label="Droites de conditions sur w, dans le plan.">
        {droite && <Partie montre={montre} cles="domaine"><Segment a={[-2.75, 0]} b={[2.75, 0]} color={FAUX} width={4} /><Label x={2.7} y={0} dy={-10} anchor="end" text="D(A)" color={FAUX} size={16} halo /></Partie>}
        <Partie montre={montre} cles="droites">
          {autres.map((x, i) => { const [a, b] = ligne(x); return <Segment key={i} a={a} b={b} color={REPERE} width={1} dash="4 5" />; })}
          {(() => { const [a, b] = ligne(U); return <Segment a={a} b={b} color={REPERE} width={2.6} />; })()}
        </Partie>
        <Partie montre={montre} cles="u"><Segment a={[0, 0]} b={U} color={AIDE} width={2.6} arrow /><Nom montre={montre} cle="u" x={U[0]} y={U[1]} dx={8} dy={Math.hypot(U[0] - v[0], U[1] - v[1]) < 0.3 ? 23 : -4} text="u" color={AIDE} size={18} /></Partie>
        <Partie montre={montre} cles="u image"><Segment a={[0, 0]} b={au} color={OBJET} width={2} dash="6 4" arrow /><Nom montre={montre} cle="u image" x={au[0]} y={au[1]} dx={8} dy={14} text="Au" color={OBJET} size={17} /></Partie>
        {montre.has('av') && (() => { const q = A(etat, v); return <><Segment a={[0, 0]} b={q} color={cas === 'quelconque' ? FAUX : OBJET} width={2.6} arrow /><Label x={q[0]} y={q[1]} dx={9} dy={-6} text="Av" color={cas === 'quelconque' ? FAUX : OBJET} size={17} halo /></>; })()}
        {droite
          ? <DraggablePoint x={W[0]} y={W[1]} onChange={(_, y) => change({ ...etat, s: y })} bounds={[W[0], W[0], -1.5, 1.6]} name="Un vecteur w qui convient" color={FAUX} label="w" />
          : <Partie montre={montre} cles="w droites"><Segment a={[0, 0]} b={W} color={RESULTAT} width={2.8} arrow /><Nom montre={montre} cle="w droites" x={W[0]} y={W[1]} dx={W[0] < 0 ? -44 : 44} dy={5} anchor={W[0] < 0 ? 'end' : 'start'} text="w = A*v" color={RESULTAT} size={17} /></Partie>}
        <DraggablePoint x={v[0]} y={v[1]} onChange={(a, b) => change({ ...etat, v: [a, b] })} bounds={[-1.6, 1.6, -1.3, 1.3]} name="Vecteur v" color="var(--text)" label="v" />
      </Graphe>
      <Constat>{droite ? 'Une seule direction de u : une seule droite, et tous ses points conviennent.' : 'Chaque direction de u donne une droite ; elles passent toutes par le même point.'}</Constat>
    </Pile>
  );
}

const D = (e: Etat) => e.cas === 'droite';
const FLOU = 'tous les points de la droite violette conviennent : $A^*v$ n’est pas défini';
export default definir<Etat>({
  titre: 'une droite par vecteur du domaine',
  portee: 'Dans le plan, un domaine dense est le plan entier. En dimension infinie, un domaine peut être dense sans être tout $H$ : c’est là que $D(A^*)$ devient une vraie question.',
  situations: [
    { id: 'symetrique', nom: '$A$ symétrique', etat: { cas: 'symetrique', v: [0.9, 0.8], angle: 1.3, s: 0 }, voir: 'Fais tourner $u$ : la droite violette tourne aussi, et passe toujours par le même point. C’est $A^*v$, et ici $A^*v=Av$.' },
    { id: 'droite', nom: 'Domaine non dense', etat: { cas: 'droite', v: [0.9, 0.8], angle: 0, s: 0.6 }, voir: '$A(x,0)=(x,0)$ n’est défini que sur l’axe horizontal. Une seule droite de conditions : $w$ peut y glisser librement.' },
    { id: 'quelconque', nom: '$A$ non symétrique', etat: { cas: 'quelconque', v: [0.9, 0.5], angle: 0.5, s: 0 }, voir: '$A^*v$ est bien défini, mais ce n’est plus $Av$.' },
  ],
  lectures: {
    'demonstration:adjoint': {
      'h-hilbert': { constat: () => vrai() },
      'h-lin': { montre: 'u image', constat: () => vrai() },
      'h-dense': { montre: 'domaine u', constat: (e) => si(!D(e), undefined, '$D(A)$ est une droite du plan') },
      'h-sym': { montre: 'image', constat: (e) => si(e.cas !== 'quelconque', undefined, 'la matrice de $A$ n’est pas symétrique') },
      'd-adj': { montre: 'droites u', constat: () => vrai(), voir: 'Pour $u$ fixé, la condition place $w$ sur une droite orthogonale à $u$.' },
      'u-soit': { montre: 'w', constat: () => vrai() },
      'u-orth': { montre: 'droites u', constat: () => vrai('la différence $w-w\'$ est orthogonale à chaque $u$ du domaine') },
      unique: { montre: 'droites w', constat: (e) => si(!D(e), `les droites se croisent en $${vec(w(e))}$`, FLOU), voir: 'Avec deux directions de $u$, il ne reste qu’un point.' },
      lin: { montre: 'w', constat: (e) => si(!D(e), undefined, FLOU) },
      'f-soit': { constat: () => vrai() },
      'f-lim': { montre: 'droites', constat: () => vrai('chaque condition passe à la limite') },
      ferme: { montre: 'w droites', constat: (e) => si(!D(e), undefined, FLOU) },
      's-soit': { constat: () => vrai() },
      's-in': { montre: 'w av', constat: (e) => (D(e) ? si(false, undefined, '$Av$ convient, mais d’autres vecteurs aussi') : si(e.cas === 'symetrique', `$A^*v=Av=${vec(w(e))}$`, `$A^*v=${vec(w(e))}$ et $Av=${vec(A(e, e.v))}$`)) },
      fin: { montre: 'w av', constat: (e) => si(e.cas === 'symetrique', undefined, D(e) ? FLOU : `$A^*v\\ne Av$, à distance $${nb(norm([w(e)[0] - A(e, e.v)[0], w(e)[1] - A(e, e.v)[1]]))}$`) },
      'x-egal': { horsFigure: 'Dans le plan, un opérateur symétrique défini partout est égal à son adjoint. Il faut un domaine strict : $Au=-u\'\'$ sur $C^\\infty_c(]0,1[)$ est symétrique, et le domaine de $A^*$ contient aussi les constantes.' },
      'x-borne': { horsFigure: 'Dans le plan, tout opérateur est borné. L’adjoint de $-\\frac{d^2}{dx^2}$, lui, est fermé et n’est pas borné.' },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, v: [0.4 + 0.9 * q(), 0.3 + 0.8 * q()], angle: 3.1 * q(), s: -1 + 2 * q() }),
  Reglages: ({ etat, change }) => (etat.cas === 'droite' ? null : <Regle label="Direction de $u$" value={etat.angle} min={0} max={3.14} step={0.02} onChange={(angle) => change({ ...etat, angle })} />),
});
