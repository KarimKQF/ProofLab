/**
 * Équation y' = y/x + 1/(1 + (y/x)²), invariante par les dilatations (x, y) ↦ (e^ε x, e^ε y).
 * À gauche le plan (x, y) ; à droite les coordonnées canoniques r = y/x, s = ln x, où les
 * solutions sont des translatées d'une même courbe. Un terme ajouté casse l'invariance.
 */
import { ClippedCurve, Dot, Label, Plot, Segment } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat {
  /** Coefficient du terme qui casse l'invariance. */
  d: number;
  eps: number;
}
/** y' en fonction de (x, y). */
const F = (d: number, x: number, y: number) => y / x + 1 / (1 + (y / x) ** 2) - d * x * 0.9;
/** Solution passant par (x0, y0), des deux côtés. */
function solution(d: number, x0: number, y0: number): P2[] {
  const cote = (x1: number): P2[] => {
    const n = 120;
    const h = (x1 - x0) / n;
    const out: P2[] = [[x0, y0]];
    let y = y0;
    for (let k = 0; k < n; k++) {
      const x = x0 + k * h;
      const a = F(d, x, y);
      const b = F(d, x + h / 2, y + (h / 2) * a);
      const c = F(d, x + h / 2, y + (h / 2) * b);
      const e = F(d, x + h, y + h * c);
      y += (h * (a + 2 * b + 2 * c + e)) / 6;
      out.push([x + h, y]);
    }
    return out;
  };
  return [...cote(0.25).reverse(), ...cote(2.6).slice(1)];
}
const DEPART: P2 = [1, 0.35];
const lire = (e: Etat) => {
  const k = Math.exp(e.eps);
  const base = solution(e.d, ...DEPART);
  const image = base.map(([x, y]): P2 => [k * x, k * y]);
  const p: P2 = [k * DEPART[0], k * DEPART[1]];
  const vraie = solution(e.d, ...p);
  /** Écart vertical, en x = 0,5, entre l'image et la vraie solution passant par le même point. */
  const lireEn = (l: P2[], x: number) => {
    for (let i = 1; i < l.length; i++) if ((l[i - 1]![0] - x) * (l[i]![0] - x) <= 0) { const u = (x - l[i - 1]![0]) / (l[i]![0] - l[i - 1]![0] || 1); return l[i - 1]![1] + u * (l[i]![1] - l[i - 1]![1]); }
    return NaN;
  };
  const x = Math.max(0.6, 0.27 * k);
  return { base, image, p, vraie, ecart: Math.abs(lireEn(image, x) - lireEn(vraie, x)) };
};
const DG: [number, number, number, number] = [0, 2.6, -0.9, 3];
/** Coordonnées canoniques, dessinées dans la moitié droite. */
const canon = ([x, y]: P2): P2 => [4.35 + 0.62 * (y / x), 1.1 + 0.95 * Math.log(x)];
const DD: [number, number, number, number] = [3, 5.9, -0.7, 2.75];

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { d } = etat;
  const { base, image, p, vraie } = lire(etat);
  const autres = [[1, -0.5], [1, 1.2], [1.6, 0.3]].map(([x, y]) => solution(d, x!, y!));
  const casse = d !== 0;
  return (
    <Plot xDomain={[-0.12, 6]} yDomain={[-1, 3.1]} width={640} height={428} padding={4} grid={false} ariaLabel={`Solutions dans le plan et en coordonnées canoniques ; écart entre l'image d'une solution et une vraie solution : ${lire(etat).ecart.toFixed(2)}.`}>
      <Segment a={[0, 0]} b={[2.6, 0]} color="var(--line-strong)" width={1.2} />
      <Segment a={[0, -0.9]} b={[0, 3]} color="var(--line-strong)" width={1.2} />
      <Label x={2.66} y={-0.05} text="x" size={16} />
      <Label x={0.07} y={2.85} text="y" size={16} />
      <Partie montre={montre} cles="orbites flot">
        {[-0.5, 0, 0.5, 1, 1.7, 3].map((m) => <Segment key={m} a={[0, 0]} b={m > 1.15 ? [3 / m, 3] : [2.6, 2.6 * m]} color={REPERE} width={0.9} dash="3 5" />)}
      </Partie>
      {autres.map((l, i) => <ClippedCurve key={i} points={l} domain={DG} color={OBJET} width={1} />)}
      <ClippedCurve points={base} domain={DG} color={OBJET} width={2.4} />
      <ClippedCurve points={vraie} domain={DG} color={AIDE} width={3.4} />
      <ClippedCurve points={image} domain={DG} color={casse ? FAUX : RESULTAT} width={2} dash={casse ? undefined : '7 5'} />
      <Segment a={DEPART} b={p} color={REPERE} width={2} arrow />
      <Dot x={DEPART[0]} y={DEPART[1]} r={5} color={OBJET} />
      <Dot x={p[0]} y={p[1]} r={5} color={casse ? FAUX : RESULTAT} />
      <Partie montre={montre} cles="canon">
        <Segment a={[3, -0.7]} b={[5.9, -0.7]} color="var(--line-strong)" width={1.2} />
        <Segment a={[3, -0.7]} b={[3, 2.8]} color="var(--line-strong)" width={1.2} />
        <Label x={5.35} y={-0.93} text="r = y/x" size={15} />
        <Label x={3.08} y={2.62} text="s = ln x" size={15} />
        {autres.map((l, i) => <ClippedCurve key={i} points={l.map(canon)} domain={DD} color={OBJET} width={1} />)}
        <ClippedCurve points={base.map(canon)} domain={DD} color={OBJET} width={2.4} />
        <ClippedCurve points={vraie.map(canon)} domain={DD} color={AIDE} width={3.4} />
        <ClippedCurve points={image.map(canon)} domain={DD} color={casse ? FAUX : RESULTAT} width={2} dash={casse ? undefined : '7 5'} />
        <Segment a={canon(DEPART)} b={canon(p)} color={REPERE} width={2} arrow />
      </Partie>
      {net(montre, 'canon') && <Label x={4.45} y={2.98} text="coordonnées canoniques" size={13} anchor="middle" color="var(--text-2)" />}
    </Plot>
  );
}

const inv = (e: Etat) => e.d === 0;
const ECART = (e: Etat) => `l’image d’une solution (rouge) s’écarte de la vraie solution (sarcelle) : $${nb(lire(e).ecart)}$`;

export default definir<Etat>({
  titre: 'une équation invariante par dilatation',
  portee: 'La figure traite un exemple, avec le groupe des dilatations. Les solutions sont calculées numériquement.',
  situations: [
    { id: 'invariante', nom: 'Équation invariante', etat: { d: 0, eps: 0.42 }, voir: 'La dilatation envoie la courbe bleue exactement sur une autre solution. À droite, c’est une simple translation vers le haut.' },
    { id: 'cassee', nom: 'Symétrie cassée', etat: { d: 1, eps: 0.42 }, voir: 'On a ajouté un terme en $x$ : l’image d’une solution n’est plus une solution, et $\\frac{ds}{dr}$ dépend de $s$.' },
  ],
  lectures: {
    'demonstration:symetries-edo': {
      'h-sym': { montre: 'flot', constat: (e) => si(inv(e), 'l’image de la solution est une solution', ECART(e)) },
      'h-can': { montre: 'canon orbites', constat: () => vrai('$r=\\frac yx$ et $s=\\ln x$ ; $X=x\\partial_x+y\\partial_y$') },
      flot: { montre: 'canon flot', constat: () => vrai(`$(r,s)\\mapsto(r,s+${nb(1)}\\cdot\\varepsilon)$`.replace('1\\cdot', '')), voir: 'Les demi-droites issues de $0$ deviennent des verticales.' },
      eq: { montre: 'canon', constat: () => vrai() },
      invariance: { montre: 'canon', constat: (e) => si(inv(e), '$G(r)=1+r^2$', '$G$ change quand on monte en $s$') },
      reduite: { montre: 'canon', constat: (e) => si(inv(e), '$\\frac{ds}{dr}=1+r^2$', '$s$ reste dans le second membre') },
      quadrature: { montre: 'canon', constat: (e) => si(inv(e), '$s=r+\\frac{r^3}3+C$', 'on ne peut plus intégrer en $r$ seul') },
      fin: { montre: 'canon', constat: (e) => si(inv(e), undefined, 'l’équation ne se réduit pas') },
      'x-fixe': { montre: 'flot', constat: (e) => si(Math.abs(e.eps) < 1e-9, 'ici $\\varepsilon=0$', 'la courbe bleue et son image sont deux solutions différentes'), voir: 'Le flot échange les solutions entre elles.' },
      'x-r': { montre: 'canon', constat: () => si(false, undefined, '$G(r)=1+r^2$ dépend de $r$ ; c’est $s$ qui disparaît') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, eps: (r() < 0.4 ? -1 : 1) * (0.25 + 0.4 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Paramètre $\varepsilon$ du flot" value={etat.eps} min={-0.7} max={0.7} step={0.02} onChange={(eps) => change({ ...etat, eps: Math.abs(eps) < 0.015 ? 0 : eps })} />,
});
