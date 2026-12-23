/**
 * La variance totale est un triangle rectangle : dans L², E[X], m et X sont trois points, et l'angle
 * en m est droit quand m est la projection de X sur l'information. Les longueurs dessinées sont les
 * vraies ; le dé est équilibré et tout est calculé sur ses six faces.
 */
import { Choice, Dot, f2, Segment } from '@/atlas-interactif/kit2d';
import { Patch3, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { Nom, Pile } from '../communs';
import { add3, mul3, nb, sub3, unit3, type V3 } from '../geometrie';
import { AIDE, FAUX, Graphe, Legende, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si, vrai } from '../types';

type Partage = 'moities' | 'six' | 'paires' | 'rien' | 'tout';
interface Etat { partage: Partage; d1: number; d2: number }
const BLOCS: Record<Partage, number[][]> = { moities: [[1, 2, 3], [4, 5, 6]], six: [[1, 2, 3, 4, 5], [6]], paires: [[1, 2], [3, 4], [5, 6]], rien: [[1, 2, 3, 4, 5, 6]], tout: [[1], [2], [3], [4], [5], [6]] };
const FACES = [1, 2, 3, 4, 5, 6];
const EX = 3.5;
const E = (f: (x: number) => number) => FACES.reduce((s, x) => s + f(x), 0) / 6;
const VAR = E((x) => (x - EX) ** 2);
/** Moyenne de X sur le bloc de x : la projection sur l'information. */
const proj = (p: Partage, x: number) => { const b = BLOCS[p].find((c) => c.includes(x))!; return b.reduce((s, y) => s + y, 0) / b.length; };
const lit = (e: Etat) => {
  const a = Math.sqrt(E((x) => (proj(e.partage, x) - EX) ** 2));
  const d2 = a < 1e-9 ? 0 : e.d2;
  const m = (x: number) => proj(e.partage, x) + e.d1 + (a < 1e-9 ? 0 : (d2 * (proj(e.partage, x) - EX)) / a);
  return { a, d2, m, b: Math.sqrt(E((x) => (x - proj(e.partage, x)) ** 2)), reste: E((x) => (x - m(x)) ** 2), explique: E((x) => (m(x) - EX) ** 2), croise: E((x) => (x - m(x)) * (m(x) - EX)) };
};
const bon = (e: Etat) => Math.abs(e.d1) < 1e-9 && Math.abs(lit(e).d2) < 1e-9;
/** X − m et m sont-elles indépendantes ? */
const independantes = (e: Etat) => {
  const { m } = lit(e);
  const cle = (v: number) => v.toFixed(6);
  return FACES.every((x) => FACES.every((y) => { const [r, v] = [cle(x - m(x)), cle(m(y))]; const p = E((z) => (cle(z - m(z)) === r && cle(m(z)) === v ? 1 : 0)); return Math.abs(p - E((z) => (cle(z - m(z)) === r ? 1 : 0)) * E((z) => (cle(m(z)) === v ? 1 : 0))) < 1e-9; }));
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { a, b, d2, m, reste, explique } = lit(etat);
  const ok = bon(etat);
  const k = 1.12;
  const c: V3 = [(-k * a) / 2, 0, -0.5 * k * b];
  const pt = (x: number, y: number, z: number): V3 => add3(c, [k * x, k * y, k * z]);
  const [pE, pm, pX] = [pt(0, 0, 0), pt(a + d2, etat.d1, 0), pt(a, 0, b)];
  const angle = 0.17;
  const u1 = mul3(unit3(sub3(pE, pm)), angle);
  const u2 = mul3(unit3(sub3(pX, pm)), angle);
  const vif = ok ? RESULTAT : FAUX;
  const triangle = net(montre, 'triangle');
  return (
    <Pile>
      <Graphe x={[0.4, 6.6]} y={[-1.1, 8.3]} hauteur={196} titre="le dé, sa moyenne, et m bloc par bloc" gradue={FACES.map((x) => [x, String(x)] as const)} label="Valeurs du dé et valeurs de m sur chaque bloc.">
        <Partie montre={montre} cles="moyenne"><Segment a={[0.4, EX]} b={[6.6, EX]} color="var(--line-strong)" width={1.6} dash="6 5" /><Nom montre={montre} cle="moyenne" x={0.45} y={EX} dy={-7} text="E[X] = 3,5" color="var(--text-2)" size={15} /></Partie>
        <Partie montre={montre} cles="residu">{FACES.map((x) => <Segment key={x} a={[x, m(x)]} b={[x, x]} color={REPERE} width={3} />)}</Partie>
        <Partie montre={montre} cles="m">{BLOCS[etat.partage].map((bl) => <Segment key={bl[0]} a={[bl[0]! - 0.38, m(bl[0]!)]} b={[bl.at(-1)! + 0.38, m(bl[0]!)]} color={vif} width={3.4} />)}</Partie>
        <Partie montre={montre} cles="x residu">{FACES.map((x) => <Dot key={x} x={x} y={x} r={6} color={OBJET} />)}</Partie>
      </Graphe>
      <Toile label="Triangle formé par la moyenne, m et X dans l'espace des variables aléatoires." camera={[1.5, -4.2, 1.7]} labels={[nom('e', pE, 'E[X]', encre), nom('m', pm, 'm', vif), nom('x', pX, 'X', OBJET)]}>
        <Patch3 c={pt(a / 2, 0, 0)} a={[1, 0, 0]} b={[0, 1, 0]} s={1.55} color={AIDE} opacity={net(montre, 'plan') ? 0.2 : 0.09} />
        <Segment3 a={pt(0, -1.35, 0)} b={pt(0, 1.35, 0)} color={encre} width={1} dashed />
        <Segment3 a={pE} b={pX} color={OBJET} width={triangle ? 3.4 : 1.8} />
        <Segment3 a={pE} b={pm} color={vif} width={triangle || montre.has('m') ? 3.4 : 1.8} />
        <Segment3 a={pm} b={pX} color={REPERE} width={triangle || montre.has('residu') ? 3.4 : 1.8} />
        {!ok && <Segment3 a={pt(a, 0, 0)} b={pX} color={encre} width={1} dashed />}
        {ok && a > 0.05 && b > 0.05 && <><Segment3 a={add3(pm, u1)} b={add3(add3(pm, u1), u2)} color={encre} width={1.6} /><Segment3 a={add3(pm, u2)} b={add3(add3(pm, u1), u2)} color={encre} width={1.6} /></>}
        <Point3 p={pE} color={encre} size={0.05} /><Point3 p={pm} color={vif} size={0.06} /><Point3 p={pX} color={OBJET} size={0.06} />
      </Toile>
      <Legende montre={montre} items={[{ cle: 'triangle', nom: 'carré du côté violet', valeur: f2(reste), color: REPERE }, { cle: 'triangle m', nom: 'carré du côté dans le plan', valeur: f2(explique), color: vif }, { cle: 'triangle x', nom: '$\\operatorname{Var}(X)$', valeur: f2(VAR), color: OBJET }]} />
    </Pile>
  );
}

const PAS = 'ce $m$ n’est pas la moyenne de $X$ sur chaque bloc';
const egal = (x: number, y: number) => Math.abs(x - y) < 1e-9;
export default definir<Etat>({
  titre: 'un triangle rectangle de variables aléatoires',
  portee: 'Un dé équilibré et quelques informations possibles. Les longueurs du triangle sont les vraies ; le partage pair / impair manque exprès, puisque c’est le calcul demandé.',
  situations: [
    { id: 'moities', nom: 'Petit ou grand', etat: { partage: 'moities', d1: 0, d2: 0 }, voir: 'On sait seulement si le dé donne $1,2,3$ ou $4,5,6$. $m$ est la moyenne de chaque bloc : le pied de la perpendiculaire abaissée de $X$ sur le plan.' },
    { id: 'six', nom: 'Un six, ou pas', etat: { partage: 'six', d1: 0, d2: 0 }, voir: 'L’information est plus pauvre : le côté violet, ce qui reste inconnu, s’allonge. L’angle en $m$ reste droit.' },
    { id: 'ailleurs', nom: '$m$ mal placé', etat: { partage: 'moities', d1: 0.7, d2: -0.55 }, voir: '$m$ est encore dans le plan, mais ce n’est plus le pied de la perpendiculaire : l’angle n’est plus droit, et les carrés ne s’ajoutent plus.' },
  ],
  lectures: {
    'esperance-conditionnelle.intermediaire': {
      'h-X': { montre: 'x plan', constat: () => vrai() },
      'h-m': { montre: 'm plan', constat: (e) => si(bon(e), undefined, PAS), voir: 'Déplace $m$ dans le plan : à quel endroit l’angle est-il droit ?' },
      moy: { montre: 'm moyenne', constat: (e) => { const v = E(lit(e).m); return si(egal(v, EX), `$\\mathbb E[m]=${nb(v)}$`, `$\\mathbb E[m]=${nb(v)}$ et $\\mathbb E[X]=3{,}5$`); } },
      decomp: { montre: 'triangle', constat: () => vrai('aller de $\\mathbb E[X]$ à $X$ en passant par $m$') },
      orth: { montre: 'triangle', constat: (e) => si(egal(lit(e).croise, 0), 'l’angle en $m$ est droit', `le produit croisé vaut $${nb(lit(e).croise)}$`) },
      pyth: { montre: 'triangle', constat: (e) => { const l = lit(e); return si(egal(l.reste + l.explique, VAR), `$${nb(VAR)}=${nb(l.reste)}+${nb(l.explique)}$`, `$${nb(l.reste)}+${nb(l.explique)}=${nb(l.reste + l.explique)}$, et $\\operatorname{Var}(X)=${nb(VAR)}$`); } },
      termes: { montre: 'residu m', constat: (e) => si(bon(e), undefined, `le carré du côté violet vaut $${nb(lit(e).reste)}$, et la variance moyenne dans les blocs $${nb(lit(e).b ** 2)}$`) },
      de: { horsFigure: 'Le partage pair / impair n’est pas proposé ici : c’est ton calcul. Les autres partages montrent la méthode.' },
      fin: { montre: 'triangle', constat: (e) => { const l = lit(e); return si(bon(e), undefined, `avec ce $m$, la somme vaut $${nb(l.reste + l.explique)}$ et non $${nb(VAR)}$`); } },
      'x-indep': { montre: 'residu m', constat: (e) => (!bon(e) ? null : independantes(e) ? vrai('ici elles le sont, par symétrie des blocs : cela n’a rien de général') : faux('si $m=6$, l’écart $X-m$ est nul ; si $m=3$, il ne l’est pas toujours')) },
      'x-var': { montre: 'triangle', constat: (e) => { const l = lit(e); return bon(e) && !egal(l.a ** 2, VAR) ? faux(`$\\operatorname{Var}(m)=${nb(l.a ** 2)}$ et $\\operatorname{Var}(X)=${nb(VAR)}$`) : null; } },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (bon(e)) return { ...e, partage: (['moities', 'six', 'paires'] as const)[Math.floor(3 * r())]! };
    for (;;) { const f = { partage: (['moities', 'six', 'paires'] as const)[Math.floor(3 * r())]!, d1: (r() < 0.5 ? -1 : 1) * (0.4 + 0.7 * r()), d2: -0.9 + 1.5 * r() }; const l = lit(f); if (Math.abs(l.reste + l.explique - VAR) > 0.2) return f; }
  },
  Reglages: ({ etat, change }) => (
    <>
      <div className="sm:col-span-2"><Choice name="Information" options={[{ id: 'moities', label: '1–3 ou 4–6' }, { id: 'six', label: 'un six ou pas' }, { id: 'paires', label: '1–2, 3–4 ou 5–6' }, { id: 'rien', label: 'aucune information' }, { id: 'tout', label: 'le résultat exact' }]} value={etat.partage} onChange={(partage) => change({ ...etat, partage })} /></div>
      <Regle label="Déplacer $m$ dans le plan" value={etat.d2} min={-1.6} max={1.6} step={0.05} onChange={(d2) => change({ ...etat, d2: Math.abs(d2) < 0.03 ? 0 : d2 })} />
      <Regle label="… et de l’autre côté" value={etat.d1} min={-1.2} max={1.2} step={0.05} onChange={(d1) => change({ ...etat, d1: Math.abs(d1) < 0.03 ? 0 : d1 })} />
    </>
  ),
});
