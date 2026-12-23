/**
 * La constante C_{d,s} comme une aire en échelle logarithmique : la courbe r^{−2s}F(r) doit
 * redescendre des deux côtés. À gauche elle suit r^{2−2s}, à droite r^{−2s} : s = 1 bloque la
 * descente à gauche, s = 0 la bloque à droite. On coupe à 1/K et K, puis on écarte les coupures.
 */
import { Choice, ClippedCurve, Curve, f2, Segment } from '@/atlas-interactif/kit2d';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import { aireSphere, constanteMoyenne, ecartMoyen } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE } from '../outils';
import { definir, faux, si, vrai } from '../types';

interface Etat { s: number; d: 1 | 2 | 3; k: number }
const R0 = -4;
const R1 = 3.6;
/** r^{−2s}·F(r)/|S^{d−1}| en fonction de ρ = ln r. */
const g = (e: Etat) => (rho: number) => Math.exp(-2 * e.s * rho) * ecartMoyen(e.d, Math.exp(rho));
const bon = (e: Etat) => e.s > 0 && e.s < 1;
const A = (e: Etat) => aireSphere(e.d) / e.d;
/** Parts de C_{d,s} venant de r < 1 et de r > 1. */
const gauche = (e: Etat) => (e.s >= 1 ? Infinity : aireSphere(e.d) * (integrale(g(e), -6, 0, 1500) + Math.exp(-6 * (2 - 2 * e.s)) / (e.d * (2 - 2 * e.s))));
const total = (e: Etat) => aireSphere(e.d) * constanteMoyenne(e.d, e.s);
const droite = (e: Etat) => (e.s <= 0 ? Infinity : bon(e) ? total(e) - gauche(e) : aireSphere(e.d) * integrale(g(e), 0, 7, 24000));
const coupee = (e: Etat) => aireSphere(e.d) * integrale(g(e), -Math.log(e.k), Math.log(e.k), 4000);
const GR = [[Math.log(0.03), 'r = 0,03'], [Math.log(0.1), '0,1'], [Math.log(0.3), '0,3'], [0, '1'], [Math.log(3), '3'], [Math.log(10), '10'], [Math.log(30), '30']] as const;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { s, d, k } = etat;
  const top = 4.9;
  const c = courbe(g(etat), R0, R1, 1500);
  const zone = c.filter(([x]) => Math.abs(x) <= Math.log(k));
  const vif = bon(etat) ? OBJET : FAUX;
  const mort = s >= 1 ? -1 : s <= 0 ? 1 : 0;
  return (
    <Pile>
      <Graphe x={[R0, R1]} y={[-0.55, top]} hauteur={300} titre={`C vaut l’aire totale (dimension ${d}, échelle logarithmique de r)`} gradue={GR} label={`Intégrande radiale pour s = ${s.toFixed(2)} en dimension ${d}.`}>
        <Partie montre={montre} cles="aire gauche droite"><Aire points={zone.map(([x, y]) => [x, Math.min(top, y)])} color={vif} opacity={0.28} /></Partie>
        <Partie montre={montre} cles="bornes gauche"><ClippedCurve points={courbe((x) => Math.exp((2 - 2 * s) * x) / d, R0, 0, 80)} domain={[R0, R1, -1, top]} color={mort < 0 ? FAUX : AIDE} width={2.2} dash="6 4" /></Partie>
        <Partie montre={montre} cles="bornes droite"><ClippedCurve points={courbe((x) => 4 * Math.exp(-2 * s * x), 0, R1, 80)} domain={[R0, R1, -1, top]} color={mort > 0 ? FAUX : AIDE} width={2.2} dash="6 4" /></Partie>
        <Partie montre={montre} cles="aire gauche droite bornes"><ClippedCurve points={c} domain={[R0, R1, -1, top]} color={vif} width={2.4} /></Partie>
        {[-Math.log(k), Math.log(k)].map((x) => <Segment key={x} a={[x, 0]} b={[x, 0.9 * top * 0.62]} color={REPERE} width={1.6} dash="3 4" />)}
        <Nom montre={montre} cle="aire" x={-Math.log(k)} y={0.9 * top * 0.62} dy={-6} anchor="middle" text="1/K" color={REPERE} size={15} />
        <Nom montre={montre} cle="aire" x={Math.log(k)} y={0.9 * top * 0.62} dy={-6} anchor="middle" text="K" color={REPERE} size={15} />
        {mort !== 0 && <Nom montre={montre} cle={mort < 0 ? 'gauche' : 'droite'} x={mort < 0 ? R0 : R1} y={mort < 0 ? 1 / d : 4} dx={mort < 0 ? 10 : -10} dy={-11} anchor={mort < 0 ? 'start' : 'end'} text="ne redescend pas" color={FAUX} size={16} />}
      </Graphe>
      <Graphe x={[0, 4]} y={[-0.32 * Math.max(4, coupee({ ...etat, k: 54 }) / aireSphere(d)), 1.6 * Math.max(4, coupee({ ...etat, k: 54 }) / aireSphere(d))]} hauteur={132} titre={`aire entre 1/K et K : ${f2(coupee(etat))} pour K = ${f2(k, 0)}`} gradue={[[0, 'K = 1'], [Math.log(3), '3'], [Math.log(10), '10'], [Math.log(30), '30']]} label="Aire coupée en fonction de la coupure.">
        <Partie montre={montre} cles="aire"><Curve points={Array.from({ length: 41 }, (_, i) => [i / 10, coupee({ ...etat, k: Math.exp(i / 10) }) / aireSphere(d)] as [number, number])} color={vif} width={2.4} /><Segment a={[Math.log(k), 0]} b={[Math.log(k), coupee(etat) / aireSphere(d)]} color={REPERE} width={2} /></Partie>
      </Graphe>
    </Pile>
  );
}

const cas = (e: Etat, i: 1 | 2 | 3) => (i === 1 ? bon(e) : i === 2 ? e.s >= 1 : e.s <= 0);
export default definir<Etat>({
  titre: 'redescendre des deux côtés',
  portee: 'En abscisse, le logarithme de $r$ : une intégrale contre $\\frac{dr}r$ y devient une aire ordinaire. Le dessin montre $r^{-2s}F(r)$ divisé par $|S^{d-1}|$, coupé à $r=0{,}02$ et $r=36$.',
  situations: [
    { id: 'entre', nom: '$0<s<1$', etat: { s: 0.5, d: 1, k: 10 }, voir: 'Les deux pointillés majorent la courbe, et tous deux descendent en s’éloignant. Écarte les coupures : l’aire se stabilise.' },
    { id: 'un', nom: '$s=1$', etat: { s: 1, d: 1, k: 10 }, voir: 'À gauche, la courbe devient horizontale : chaque pas vers $0$ ajoute la même aire. En bas, l’aire coupée monte sans s’arrêter.' },
    { id: 'zero', nom: '$s=0$', etat: { s: 0, d: 1, k: 10 }, voir: 'À droite, la courbe oscille mais reste positive, de moyenne $2$ : rien ne se compense, et l’aire est infinie.' },
  ],
  lectures: {
    'gagliardo.difficile': {
      'd-C': { montre: 'aire', constat: () => vrai() },
      'e-polaire': { montre: 'aire', constat: () => vrai('l’aire sous la courbe, à un facteur $|S^{d-1}|$ près') },
      'e-encadre': { montre: 'bornes', constat: (e) => vrai(`ici $A=${nb(A(e))}$ et $4|S^{d-1}|=${nb(4 * aireSphere(e.d))}$`) },
      'h-cas1': { montre: 'aire', constat: (e) => si(cas(e, 1), `$s=${nb(e.s)}$`), horsFigure: 'La conclusion garde la trace des deux inégalités : hors de $0<s<1$, elle dit justement que l’aire est infinie. Ce qui tombe, c’est la majoration de l’un des deux côtés.' },
      'c-zero': { montre: 'gauche', constat: (e) => si(e.s < 1, `à gauche de $r=1$ : $${nb(gauche(e))}\\le${nb(A(e) / (2 - 2 * e.s))}$`, 'à gauche de $r=1$, l’aire est infinie'), voir: 'Regarde le pointillé de gauche : descend-il quand $r$ tend vers $0$ ?' },
      'c-inf': { montre: 'droite', constat: (e) => si(e.s > 0, `à droite de $r=1$ : $${nb(droite(e))}\\le${nb((2 * aireSphere(e.d)) / e.s)}$`, 'à droite de $r=1$, l’aire est infinie'), voir: 'Regarde le pointillé de droite : descend-il quand $r$ grandit ?' },
      'c-cv': { montre: 'aire bornes', constat: (e) => (cas(e, 1) ? vrai(`$C_{${e.d},s}=${nb(total(e))}\\le${nb(A(e) / (2 - 2 * e.s) + (2 * aireSphere(e.d)) / e.s)}$`) : null) },
      'h-cas2': { montre: 'gauche', constat: (e) => si(cas(e, 2), `$s=${nb(e.s)}$`) },
      'c-div0': { montre: 'gauche', constat: (e) => (cas(e, 2) ? vrai(`entre $\\frac1K$ et $1$, l’aire vaut $${nb(aireSphere(e.d) * integrale(g(e), -Math.log(e.k), 0))}$ pour $K=${nb(e.k, 0)}$, et croît sans limite`) : null) },
      'h-cas3': { montre: 'droite', constat: (e) => si(cas(e, 3), `$s=${nb(e.s)}$`) },
      'c-divinf': { montre: 'droite', constat: (e) => (cas(e, 3) ? vrai(`entre $1$ et $K$, l’aire vaut $${nb(aireSphere(e.d) * integrale(g(e), 0, Math.log(e.k), 4000))}$ pour $K=${nb(e.k, 0)}$, et croît sans limite`) : null) },
      fin: { montre: 'aire', constat: (e) => vrai(cas(e, 1) ? `ici $s=${nb(e.s)}$ et l’aire est finie` : `ici $s=${nb(e.s)}$ et l’aire est infinie`) },
      'x-s1': { montre: 'gauche', constat: (e) => (e.s === 1 ? faux('à gauche, la courbe devient horizontale') : null) },
      'x-jac': { montre: 'gauche', constat: (e) => (cas(e, 1) ? faux('en dimension $2$ avec $s=0{,}7$ : $2-d-2s=-1{,}4<-1$, et pourtant l’aire de gauche est finie') : null), voir: 'Change de dimension : la pente du pointillé de gauche ne bouge pas.' },
      'x-osc': { montre: 'droite', constat: (e) => (e.s === 0 ? faux(`entre $1$ et $K$, l’aire vaut déjà $${nb(aireSphere(e.d) * integrale(g(e), 0, Math.log(e.k), 4000))}$ pour $K=${nb(e.k, 0)}$ : la courbe ne passe jamais sous $0$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ s: bon(e) ? 0.15 + 0.7 * r() : e.s, d: (1 + Math.floor(3 * r())) as 1 | 2 | 3, k: 4 + 30 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$s$" value={etat.s} min={-0.2} max={1.2} step={0.05} onChange={(v) => change({ ...etat, s: Math.round(v * 100) / 100 })} />
      <Regle label="Coupure $K$" value={etat.k} min={1.5} max={36} step={0.5} format={(v) => f2(v, 1)} onChange={(k) => change({ ...etat, k })} />
      <Choice name="Dimension" options={[{ id: 1, label: 'd = 1' }, { id: 2, label: 'd = 2' }, { id: 3, label: 'd = 3' }]} value={etat.d} onChange={(d) => change({ ...etat, d: d as 1 | 2 | 3 })} />
    </>
  ),
});
