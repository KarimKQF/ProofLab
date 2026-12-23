/**
 * Deux réflexions font une rotation. À gauche, x est réfléchi par a⊥ puis par b⊥ ; à droite,
 * l'élément g = b·a décrit un demi-cercle pendant que la rotation fait un tour complet.
 */
import { Arc, Arrow, Circle, Dot, Label, Plot, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dot, nb, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat {
  /** Angle de a à b. */
  alpha: number;
  /** Direction de x. */
  x: number;
}
const A: P2 = [1, 0];
const dir = (t: number): P2 => [Math.cos(t), Math.sin(t)];
/** Réflexion par rapport à n⊥, pour n unitaire. */
const reflechir = (v: P2, n: P2): P2 => add(v, n, -2 * dot(v, n));
const lire = (e: Etat) => {
  const b = dir(e.alpha);
  const x = dir(e.x);
  const x1 = reflechir(x, A);
  return { b, x, x1, x2: reflechir(x1, b), g: [-Math.cos(e.alpha), Math.sin(e.alpha)] as P2 };
};
const D: P2 = [3.05, 0];
const deg = (t: number) => `${nb((180 * t) / Math.PI, 0)}^\\circ`;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { b, x, x1, x2, g } = lire(etat);
  /** Un tour complet : le vecteur tourné retombe sur x, un seul nom suffit. */
  const revenu = net(montre, 'rot') && Math.hypot(x2[0] - x[0], x2[1] - x[1]) < 0.16;
  const miroir = (n: P2, c: string, t: string) => (
    <g>
      <Segment a={[-1.22 * n[1], 1.22 * n[0]]} b={[1.22 * n[1], -1.22 * n[0]]} color={c} width={1.6} dash="6 5" />
      <Label x={-1.33 * n[1]} y={1.33 * n[0]} text={t} color={c} size={14} anchor="middle" dy={4} />
    </g>
  );
  return (
    <Plot xDomain={[-1.55, 4.45]} yDomain={[-1.5, 1.6]} width={620} height={330} padding={4} grid={false} ariaLabel={`Angle entre a et b : ${((180 * etat.alpha) / Math.PI).toFixed(0)} degrés ; rotation de ${((360 * etat.alpha) / Math.PI).toFixed(0)} degrés.`}>
      <Circle c={[0, 0]} r={1} />
      <Partie montre={montre} cles="refl rot">
        {miroir(A, REPERE, 'a⊥')}
        {miroir(b, AIDE, 'b⊥')}
      </Partie>
      <Arrow a={[0, 0]} b={A} color={REPERE} width={1.8} />
      <Label x={1.05} y={-0.14} text="a" color={REPERE} size={16} />
      <Arrow a={[0, 0]} b={b} color={AIDE} width={1.8} />
      <Label x={1.14 * b[0]} y={1.14 * b[1]} text="b" color={AIDE} size={16} anchor="middle" dy={5} halo />
      <Arrow a={[0, 0]} b={x} color={OBJET} width={2.6} />
      {!revenu && <Label x={1.16 * x[0]} y={1.16 * x[1]} text="x" color={OBJET} size={17} anchor="middle" dy={5} halo />}
      {net(montre, 'refl') && (
        <g>
          <Arrow a={[0, 0]} b={x1} color="#8d99ab" width={1.8} />
          <Segment a={x} b={x1} color="#8d99ab" width={1.2} dash="3 4" />
        </g>
      )}
      {net(montre, 'rot') && (
        <g>
          <Segment a={x1} b={x2} color="#8d99ab" width={1.2} dash="3 4" />
          <Arrow a={[0, 0]} b={x2} color={RESULTAT} width={2.6} />
          <Label x={1.07 * x2[0]} y={1.07 * x2[1]} text={revenu ? 'g·x·g⁻¹ = x' : 'g·x·g⁻¹'} color={RESULTAT} size={14} anchor={x2[0] > 0 ? 'start' : 'end'} dy={4 - 7 * x2[1]} halo />
          <Arc c={[0, 0]} r={0.42} a0={etat.x} a1={etat.x + 2 * etat.alpha} color={RESULTAT} width={2} arrow />
        </g>
      )}
      <Partie montre={montre} cles="g">
        <Circle c={D} r={1} />
        <Segment a={[D[0] - 1.2, 0]} b={[D[0] + 1.2, 0]} color="var(--line-strong)" width={1} />
        <Segment a={[D[0], -1.2]} b={[D[0], 1.2]} color="var(--line-strong)" width={1} />
        <Arc c={D} r={1} a0={Math.PI} a1={Math.PI - etat.alpha} color={RESULTAT} width={3.4} />
        <Arrow a={D} b={add(D, g)} color={RESULTAT} width={2.4} />
        <Label x={D[0] + 1.18 * g[0]} y={1.18 * g[1]} text="g" color={RESULTAT} size={18} anchor="middle" dy={6} />
        <Dot x={D[0] - g[0]} y={-g[1]} r={4} color={FAUX} />
        <Label x={D[0] - 1.18 * g[0]} y={-1.18 * g[1]} text="−g" color={FAUX} size={15} anchor="middle" dy={5} />
        <Label x={D[0] - 1.32} y={0.1} text="−1" size={14} anchor="middle" />
        <Label x={D[0] + 1.3} y={0.1} text="1" size={14} anchor="middle" />
        <Label x={D[0]} y={1.35} text="c·a" size={14} anchor="middle" />
      </Partie>
    </Plot>
  );
}

const TOURNE = (e: Etat) => `$x$ tourne de $${deg(2 * e.alpha)}$, pour un angle $\\alpha=${deg(e.alpha)}$ entre $a$ et $b$`;

export default definir<Etat>({
  titre: 'deux miroirs, une rotation',
  portee: 'La figure est dans le plan de $a$ et $b$. Un vecteur orthogonal à ce plan n’est pas modifié par les deux réflexions.',
  situations: [
    { id: 'quelconque', nom: '$\\alpha=50^\\circ$', etat: { alpha: 0.87, x: 0.35 }, voir: 'Le vecteur orange a tourné de deux fois l’angle entre $a$ et $b$.' },
    { id: 'droit', nom: '$b\\perp a$', etat: { alpha: Math.PI / 2, x: 0.35 }, voir: 'La rotation est un demi-tour, et $g=c\\cdot a$.' },
    { id: 'tour', nom: 'Un tour complet', etat: { alpha: Math.PI, x: 0.35 }, voir: 'La rotation est revenue à l’identité, mais $g$ est passé de $-1$ à $+1$.' },
  ],
  lectures: {
    'clifford.difficile': {
      'h-ab': { montre: 'refl', constat: () => vrai() },
      refl: { montre: 'refl', constat: (e) => { const { x, x1 } = lire(e); return vrai(`la composante de $x$ suivant $a$ passe de $${nb(x[0])}$ à $${nb(x1[0])}$`); }, voir: 'En gris, l’image de $x$ dans le miroir $a^\\perp$.' },
      inv: { montre: 'g', constat: () => vrai() },
      rot: { montre: 'refl rot', constat: (e) => vrai(TOURNE(e)), voir: 'Deux miroirs de suite : premier trait gris, puis second. Le résultat ne dépend pas de $x$, seulement de l’angle entre les miroirs.' },
      signe: { montre: 'g rot', constat: () => vrai(), voir: 'Le signe $-$ apparaît deux fois et se compense.' },
      g: { montre: 'g', constat: (e) => vrai(`$g=${nb(-Math.cos(e.alpha))}+${nb(Math.sin(e.alpha))}\\,c\\cdot a$`) },
      tour: { montre: 'g rot', constat: (e) => vrai(`ici, $g$ a parcouru $${deg(e.alpha)}$ et la rotation $${deg(2 * e.alpha)}$`), voir: 'Pousse $\\alpha$ jusqu’à $180^\\circ$ : à gauche tout est revenu, à droite $g$ est à l’opposé de son départ.' },
      exemple: { montre: 'rot', constat: () => vrai('$b=e_2$ : un demi-tour envoie $e_1$ sur $-e_1$') },
      fin: { montre: 'g rot', constat: () => vrai() },
      'x-angle': { montre: 'rot', constat: (e) => si(Math.sin(e.alpha / 2) ** 2 < 1e-6, 'l’angle est nul', TOURNE(e)) },
      'x-retour': { montre: 'g rot', constat: () => faux('après un tour complet, $g$ a changé de signe') },
    },
  },
  Figure,
  hasard: (r) => ({ alpha: 0.4 + 2.4 * r(), x: 6.28 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Angle $\alpha$ de $a$ à $b$" value={etat.alpha} min={0} max={3.14} step={0.02} onChange={(alpha) => change({ ...etat, alpha: alpha > 3.13 ? Math.PI : alpha })} format={(v) => `${Math.round((180 * v) / Math.PI)}°`} />
      <Regle label="Direction de $x$" value={etat.x} min={0} max={6.28} step={0.04} onChange={(x) => change({ ...etat, x })} format={(v) => `${Math.round((180 * v) / Math.PI)}°`} />
    </>
  ),
});
