/**
 * Le crochet de so(3) : deux rotations infinitésimales d'axes ω et η. Leur défaut de commutation
 * est une rotation d'axe ω × η.
 */
import { Arrow3, Globe, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, si, vrai } from '../types';
import { add3, cross, dist3, mul3, nb, norm3, rotation, sub3, unit3, vec, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';

interface Etat {
  /** Angle entre ω et η. */
  ouv: number;
  /** Position de v sur la sphère. */
  v: number;
  t: number;
}
const lire = (e: Etat) => {
  const w: V3 = [1, 0, 0];
  const h: V3 = [Math.cos(e.ouv), Math.sin(e.ouv), 0];
  const v = unit3([0.55 * Math.cos(e.v), 0.55 * Math.sin(e.v), 0.8]);
  const g = sub3(cross(w, cross(h, v)), cross(h, cross(w, v)));
  return { w, h, v, wh: cross(w, h), g, d: cross(cross(w, h), v) };
};
const arc = (axe: V3, v: V3, t: number) => Array.from({ length: 17 }, (_, k) => rotation(axe, (t * k) / 16, v));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { w, h, v, wh, g } = lire(etat);
  const a = arc(h, v, etat.t);
  const b = arc(w, a[16]!, etat.t);
  const a2 = arc(w, v, etat.t);
  const b2 = arc(h, a2[16]!, etat.t);
  return (
    <Toile
      label="Deux rotations d'axes différents, faites dans un ordre puis dans l'autre."
      camera={[2.1, 1.5, 1.7]}
      labels={[
        nom('w', mul3(w, 1.14), 'ω', OBJET),
        nom('h', mul3(h, 1.14), 'η', AIDE),
        ...(norm3(wh) > 0.05 ? [nom('wh', mul3(wh, 1.16), 'ω × η', RESULTAT)] : []),
        nom('v', mul3(v, 1.1), 'v', 'var(--text)'),
        ...(net(montre, 'ordre') && dist3(b[16]!, b2[16]!) > 0.05 ? [nom('1', mul3(add3(b[16]!, b2[16]!), 0.57), 'écart', REPERE)] : []),
      ]}
    >
      <Globe color={OBJET} opacity={0.14} />
      <Arrow3 a={[0, 0, 0]} b={w} color={OBJET} width={1.3} />
      <Arrow3 a={[0, 0, 0]} b={h} color={AIDE} width={1.3} />
      {norm3(wh) > 0.02 && <Arrow3 a={[0, 0, 0]} b={wh} color={RESULTAT} width={1.5} />}
      {montre.has('signe') && norm3(wh) > 0.02 && <Arrow3 a={[0, 0, 0]} b={mul3(wh, -1)} color={FAUX} width={1.4} />}
      <Point3 p={v} color="#e8eaef" size={0.045} />
      {net(montre, 'ordre') && (
        <group>
          <Polyline3 points={a} color={AIDE} width={1.8} />
          <Polyline3 points={b} color={OBJET} width={1.8} />
          <Polyline3 points={a2} color={OBJET} width={1.8} />
          <Polyline3 points={b2} color={AIDE} width={1.8} />
          <Point3 p={b[16]!} color={OBJET} size={0.04} />
          <Point3 p={b2[16]!} color={AIDE} size={0.04} />
          <Arrow3 a={b2[16]!} b={b[16]!} color={REPERE} width={1.7} />
        </group>
      )}
      {net(montre, 'crochet') && norm3(g) > 0.02 && <Arrow3 a={v} b={add3(v, g, 0.8)} color={RESULTAT} width={1.4} />}
    </Toile>
  );
}

const exact = (e: Etat) => { const l = lire(e); return si(dist3(l.g, l.d) < 1e-9, `$${vec(l.g)}$`); };

export default definir<Etat>({
  titre: 'deux rotations dans un ordre, puis dans l’autre',
  portee: 'La figure montre des rotations de $\\mathbb R^3$. Le crochet est la partie principale, d’ordre $t^2$, de l’écart entre les deux ordres.',
  situations: [
    { id: 'generique', nom: 'Axes différents', etat: { ouv: 1.35, v: 0.9, t: 0.55 }, voir: 'Les deux ordres ne mènent pas au même point. L’écart violet suit une rotation d’axe $\\omega\\times\\eta$.' },
    { id: 'paralleles', nom: 'Même axe', etat: { ouv: 0, v: 0.9, t: 0.55 }, voir: 'Deux rotations de même axe commutent, et $\\omega\\times\\eta=0$.' },
  ],
  lectures: {
    'rodrigues.intermediaire': {
      'h-chapeau': { montre: 'crochet', constat: () => vrai() },
      'h-v': { montre: 'crochet', constat: () => vrai() },
      deplie: { montre: 'ordre crochet', constat: exact, voir: 'Appliquer $\\widehat\\eta$ puis $\\widehat\\omega$, et retrancher l’autre ordre.' },
      double: { montre: 'crochet', constat: exact },
      refolde: { montre: 'crochet', constat: exact, voir: 'La flèche orange en $v$ est aussi celle que donne la rotation d’axe $\\omega\\times\\eta$.' },
      identite: { montre: 'crochet ordre', constat: exact },
      base: { montre: 'crochet', constat: () => vrai() },
      fin: { montre: 'crochet ordre', constat: exact },
      'x-commute': { montre: 'ordre crochet', constat: (e) => si(norm3(lire(e).wh) < 1e-9, 'ici les deux axes sont les mêmes', `$\\|\\omega\\times\\eta\\|=${nb(norm3(lire(e).wh))}$ : les deux ordres diffèrent`) },
      'x-signe': { montre: 'signe crochet', constat: (e) => si(norm3(lire(e).wh) < 1e-9, 'ici les deux membres sont nuls', 'la flèche rouge $\\eta\\times\\omega$ pointe dans l’autre sens') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ouv: e.ouv === 0 ? 0 : 0.5 + 2 * r(), v: 6.28 * r(), t: 0.3 + 0.5 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Angle entre $\omega$ et $\eta$" value={etat.ouv} min={0} max={3} step={0.05} onChange={(ouv) => change({ ...etat, ouv })} />
      <Regle label="Angle de chaque rotation" value={etat.t} min={0.05} max={1} step={0.05} onChange={(t) => change({ ...etat, t })} />
      <Regle label="Déplacer $v$" value={etat.v} min={0} max={6.28} step={0.04} onChange={(v) => change({ ...etat, v })} />
    </>
  ),
});
