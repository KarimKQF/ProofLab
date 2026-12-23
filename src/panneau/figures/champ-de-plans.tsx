/**
 * Frobenius : un champ de plans dans l'espace. Ou bien des surfaces lui sont tangentes partout
 * (feuilles), ou bien ses plans vrillent et le circuit X, Y, −X, −Y quitte tout candidat.
 */
import { Arrow3, ParamSurface, Patch3, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, si, vrai } from '../types';
import { add3, mul3, nb, norm3, sub3, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';
import { flot } from './crochet';

interface Etat {
  feuillete: boolean;
  t: number;
}
/** Feuilles z = s(x, y) + constante, ou plans de contact dz = (x dy − y dx)/2. */
const s = (x: number, y: number) => 0.3 * Math.sin(1.5 * x) * Math.cos(1.3 * y);
const sx = (x: number, y: number) => 0.45 * Math.cos(1.5 * x) * Math.cos(1.3 * y);
const sy = (x: number, y: number) => -0.39 * Math.sin(1.5 * x) * Math.sin(1.3 * y);
const X = (f: boolean) => (p: V3): V3 => [1, 0, f ? sx(p[0], p[1]) : -p[1] / 2];
const Y = (f: boolean) => (p: V3): V3 => [0, 1, f ? sy(p[0], p[1]) : p[0] / 2];
const P: V3 = [0, 0, 0];

function circuit({ feuillete, t }: Etat) {
  const a = flot(X(feuillete), P, t);
  const b = flot(Y(feuillete), a[a.length - 1]!, t);
  const c = flot((q) => mul3(X(feuillete)(q), -1), b[b.length - 1]!, t);
  const d = flot((q) => mul3(Y(feuillete)(q), -1), c[c.length - 1]!, t);
  return { cotes: [a, b, c, d], fin: d[d.length - 1]! };
}

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const f = etat.feuillete;
  const { cotes, fin } = circuit(etat);
  const plans: V3[] = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) plans.push([i * 0.62, j * 0.62, f ? s(i * 0.62, j * 0.62) : 0]);
  const ecart = norm3(sub3(fin, P));
  return (
    <Toile
      label={f ? 'Champ de plans tangent à une surface ondulée ; le circuit se referme sur la surface.' : `Champ de plans qui vrille ; le circuit finit ${ecart.toFixed(2)} au-dessus de son départ.`}
      large={1.45} camera={[2.7, -2.5, 1.9]}
      labels={[
        nom('p', [0, 0, -0.14], 'p', 'var(--text)'),
        ...(f && net(montre, 'S') ? [nom('S', [1.35, 1.2, s(1.35, 1.2) + 0.12], 'S', OBJET)] : []),
        ...(net(montre, 'crochet') && !f ? [nom('c', add3(fin, [0, 0, 1], 0.12), '[X,Y]', RESULTAT)] : []),
      ]}
    >
      {plans.map((q, i) => {
        const a = unit3(X(f)(q));
        const b = unit3(Y(f)(q));
        return <Patch3 key={i} c={q} a={a} b={b} s={0.2} color={AIDE} opacity={net(montre, 'D') ? 0.42 : 0.16} />;
      })}
      {f && net(montre, 'S') && <ParamSurface f={(x, y) => [x, y, s(x, y) - 0.006]} u={[-1.5, 1.5, 36]} v={[-1.5, 1.5, 36]} color={OBJET} opacity={0.42} />}
      {net(montre, 'circuit') && cotes.map((l, i) => <Polyline3 key={i} points={l.map((q) => add3(q, [0, 0, 1], 0.012))} color={i % 2 ? RESULTAT : '#e8eaef'} width={2.2} />)}
      <Point3 p={P} color="#e8eaef" size={0.05} />
      <Point3 p={fin} color={RESULTAT} size={0.05} />
      {montre.has('XY') && (
        <group>
          <Arrow3 a={P} b={mul3(X(f)(P), 0.75)} color="#e8eaef" width={1.5} />
          <Arrow3 a={P} b={mul3(Y(f)(P), 0.75)} color={RESULTAT} width={1.5} />
        </group>
      )}
      {net(montre, 'crochet') && !f && <Arrow3 a={P} b={fin} color={FAUX} width={1.8} />}
    </Toile>
  );
}

const SANS = 'aucune surface n’est tangente à tous ces plans';

export default definir<Etat>({
  titre: 'un champ de plans',
  portee: 'La figure montre un champ de plans de l’espace. Les deux exemples sont vrais à toutes les échelles ; seul un morceau est dessiné.',
  situations: [
    { id: 'feuilles', nom: 'Avec des feuilles', etat: { feuillete: true, t: 1 }, voir: 'Les petits plans s’ajustent en une surface. En suivant $X$ et $Y$, on ne la quitte jamais.' },
    { id: 'contact', nom: 'Sans feuille', etat: { feuillete: false, t: 1 }, voir: 'Les plans vrillent. Un circuit qui ne suit que des directions permises finit au-dessus de son départ : aucune surface ne peut convenir.' },
  ],
  lectures: {
    'frobenius.intermediaire': {
      'h-D': { montre: 'D', constat: () => vrai('un plan en chaque point') },
      'h-feuille': { montre: 'S D', constat: (e) => si(e.feuillete, undefined, SANS) },
      'h-XY': { montre: 'XY D', constat: () => vrai() },
      tang: { montre: 'XY S', constat: (e) => si(e.feuillete, undefined, SANS) },
      'flots-S': { montre: 'circuit S', constat: (e) => si(e.feuillete, undefined, SANS), voir: 'Une courbe qui suit un champ tangent à $S$ reste sur $S$.' },
      commut: { montre: 'circuit S', constat: (e) => si(e.feuillete, undefined, `le circuit finit $${nb(norm3(circuit(e).fin))}$ plus haut`) },
      dl: { montre: 'circuit crochet', constat: (e) => vrai(`écart $${nb(norm3(circuit(e).fin))}$, pour $t^2=${nb(e.t * e.t)}$`) },
      courbe: { montre: 'circuit S', constat: (e) => si(e.feuillete, undefined, SANS) },
      tangent: { montre: 'crochet S D', constat: (e) => si(e.feuillete, '$[X,Y]_p=0$', '$[X,Y]_p$ est vertical, le plan $D_p$ est horizontal') },
      fin: { montre: 'D crochet', constat: (e) => si(e.feuillete, undefined, '$[X,Y]_p\\notin D_p$') },
      'x-bilin': { montre: 'crochet D', constat: (e) => si(e.feuillete, 'vrai ici, mais pas pour cette raison', '$X_p$ et $Y_p$ sont dans $D_p$, pas $[X,Y]_p$'), voir: 'Le crochet n’est pas bilinéaire en les valeurs $X_p,Y_p$ : il dépend de la façon dont les champs varient autour de $p$.' },
      'x-reciproque': { montre: 'S', horsFigure: 'La réciproque est vraie, c’est l’autre moitié du théorème. Mais ce raisonnement part d’une feuille déjà donnée : il ne peut pas en fabriquer une.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, t: 0.5 + 0.8 * r() }),
  Reglages: ({ etat, change }) => <Regle label="Durée $t$ de chaque côté" value={etat.t} min={0.2} max={1.4} step={0.05} onChange={(t) => change({ ...etat, t })} />,
});
