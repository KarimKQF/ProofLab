/**
 * La règle de la tour est le théorème des trois perpendiculaires : projeter sur un plan, puis sur
 * une droite de ce plan, revient à projeter directement sur la droite. Si la droite sort du plan,
 * les deux trajets n'arrivent plus au même endroit. Longueurs et moyennes sont exactes.
 */
import { f2, Poly, Segment } from '@/atlas-interactif/kit2d';
import { Patch3, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { Nom, Pile } from '../communs';
import { add3, nb, type V3 } from '../geometrie';
import { AIDE, FAUX, Graphe, Legende, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si, vrai } from '../types';

interface Etat { emboite: boolean; p: number; x: readonly number[] }
/** Une case : sa probabilité, X, puis les moyennes successives. */
interface Case { w: number; x: number; z: number; zh: number; h: number }
const moy = (v: readonly number[]) => v.reduce((s, y) => s + y, 0) / v.length;
const cos = (e: Etat) => 2 * e.p - 1;
function cases(e: Etat): Case[] {
  if (e.emboite) return e.x.map((x, i) => { const g = Math.floor(i / 2); const h = Math.floor(i / 4); return { w: 1 / 8, x, z: moy(e.x.slice(2 * g, 2 * g + 2)), zh: moy(e.x.slice(4 * h, 4 * h + 4)), h: moy(e.x.slice(4 * h, 4 * h + 4)) }; });
  const c = cos(e);
  return ([[-1, -1], [-1, 1], [1, -1], [1, 1]] as const).map(([x1, x2]) => ({ w: (x1 === x2 ? e.p : 1 - e.p) / 2, x: x2, z: c * x1, zh: c * c * x2, h: x2 }));
}
const E = (c: readonly Case[], f: (k: Case) => number) => c.reduce((s, k) => s + k.w * f(k), 0);
const norme = (c: readonly Case[], f: (k: Case) => number) => Math.sqrt(E(c, (k) => f(k) ** 2));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { emboite } = etat;
  const c = cases(etat);
  const m = E(c, (k) => k.x);
  const [bas, haut] = [Math.min(0, ...c.map((k) => k.x)), Math.max(...c.map((k) => k.x))];
  const bornes = c.reduce<number[]>((s, k) => [...s, s.at(-1)! + k.w], [0]);
  const marche = (f: (k: Case) => number, color: string, width: number, dash?: string) => c.map((k, i) => <Segment key={i} a={[bornes[i]!, f(k)]} b={[bornes[i + 1]!, f(k)]} color={color} width={width} dash={dash} />);
  // Coordonnées exactes : trois directions orthogonales, dans l'ordre ℋ, reste de 𝒢, reste de X.
  const k = 2.35 / norme(c, (q) => q.x - m);
  const [a, b, h] = emboite ? [norme(c, (q) => q.h - m), norme(c, (q) => q.z - q.h), norme(c, (q) => q.x - q.z)] : [cos(etat), 0, Math.sqrt(1 - cos(etat) ** 2)];
  const o: V3 = [(-k * a) / 2, (-k * b) / 2, (-k * h) / 2];
  const pt = (x: number, y: number, z: number): V3 => add3(o, [k * x, k * y, k * z]);
  const [pE, pX, pZ] = [pt(0, 0, 0), pt(a, b, h), pt(a, b, 0)];
  const pH = emboite ? pt(a, 0, 0) : pX;
  const pZH = emboite ? pH : pt(a * a * a, 0, a * a * h);
  const versH: V3 = emboite ? pt(1.35 * a + 0.25, 0, 0) : pt(1.22 * a, 0, 1.22 * h);
  const detour = net(montre, 'detour');
  const direct = net(montre, 'direct');
  const vif = emboite ? RESULTAT : FAUX;
  return (
    <Pile>
      <Toile
        label="Projections successives de X, dans l'espace des variables aléatoires."
        camera={[2.3, -4.1, 2.1]}
        labels={[nom('x', pX, 'X', OBJET), nom('z', pZ, 'E[X|𝒢]', encre), nom('w', pZH, emboite ? 'E[X|ℋ]' : 'par 𝒢 d’abord', vif), nom('e', pE, 'E[X]', encre), ...(emboite ? [] : [nom('g', pt(1.25, 0, 0), '𝒢', encre), nom('h', versH, 'ℋ', encre)])]}
      >
        {emboite ? <Patch3 c={pt(a / 2, b / 2, 0)} a={[1, 0, 0]} b={[0, 1, 0]} s={1.5} color={AIDE} opacity={net(montre, 'plan') ? 0.2 : 0.09} /> : <Segment3 a={pt(-0.3, 0, 0)} b={pt(1.25, 0, 0)} color={AIDE} width={net(montre, 'plan') ? 3 : 1.6} />}
        <Segment3 a={emboite ? pt(-0.25, 0, 0) : pt(-0.25 * a, 0, -0.25 * h)} b={versH} color={REPERE} width={2} />
        <Segment3 a={pE} b={pX} color={OBJET} width={2.4} />
        <Segment3 a={pX} b={pZ} color={encre} width={detour ? 2.4 : 1} dashed />
        <Segment3 a={pZ} b={pZH} color={encre} width={detour ? 2.4 : 1} dashed />
        {emboite && <Segment3 a={pX} b={pH} color={RESULTAT} width={direct ? 2.6 : 1.2} />}
        <Point3 p={pE} color={encre} size={0.045} /><Point3 p={pX} color={OBJET} size={0.065} /><Point3 p={pZ} color={AIDE} size={0.06} />
        <Point3 p={pZH} color={vif} size={0.07} />
      </Toile>
      <Graphe x={[0, 1]} y={[bas - 0.24 * (haut - bas), haut + 0.5 * (haut - bas)]} hauteur={206} titre={emboite ? 'X case par case, puis ses moyennes (largeur : probabilité)' : 'X = X₂ sur les quatre cas (largeur : probabilité)'} gradue={emboite ? [] : c.map((_, i) => [(bornes[i]! + bornes[i + 1]!) / 2, ['−−', '−+', '+−', '++'][i]!] as const)} base={emboite ? 0 : bas - 0.02} label="Valeurs de X et de ses moyennes successives.">
        <Partie montre={montre} cles="x">{c.map((q, i) => <Poly key={i} points={[[bornes[i]! + 0.004, 0], [bornes[i]! + 0.004, q.x], [bornes[i + 1]! - 0.004, q.x], [bornes[i + 1]! - 0.004, 0]]} fill={OBJET} opacity={0.32} />)}</Partie>
        <Partie montre={montre} cles="z plan detour">{marche((q) => q.z, AIDE, 3.6)}</Partie>
        {!emboite && <Partie montre={montre} cles="direct">{marche((q) => q.h, RESULTAT, 3)}</Partie>}
        <Partie montre={montre} cles="direct detour">{marche((q) => q.zh, vif, 3, '8 4')}</Partie>
        {emboite && [0.5].map((x) => <Segment key={x} a={[x, 0]} b={[x, haut * 1.05]} color={REPERE} width={1.4} dash="3 4" />)}
        {emboite && <Nom montre={montre} cle="direct" x={0.5} y={haut * 1.05} dy={-5} anchor="middle" text="ℋ : gauche ou droite" color={REPERE} size={14.5} />}
      </Graphe>
      <Legende montre={montre} items={emboite ? [{ cle: 'z', nom: '$\\mathbb E[X\\mid\\mathcal G]$', color: AIDE }, { cle: 'direct', nom: '$\\mathbb E[X\\mid\\mathcal H]$, par les deux chemins', color: RESULTAT }] : [{ cle: 'z', nom: '$\\mathbb E[X\\mid\\mathcal G]$', color: AIDE }, { cle: 'direct', nom: '$\\mathbb E[X\\mid\\mathcal H]$', color: RESULTAT }, { cle: 'detour', nom: 'par $\\mathcal G$ d’abord', color: FAUX }]} />
    </Pile>
  );
}

const inclus = (e: Etat) => e.emboite || e.p === 1;
/** Écart entre les moyennes des quatre blocs et la meilleure droite en fonction de leur numéro. */
const nonAffine = (e: Etat) => { const z = [0, 2, 4, 6].map((i) => cases(e)[i]!.z); const m = moy(z); const pente = z.reduce((s, v, i) => s + (i - 1.5) * v, 0) / 5; return Math.max(...z.map((v, i) => Math.abs(v - m - pente * (i - 1.5)))); };
const pour = (v: readonly number[]) => v.map((x) => `$${nb(x)}$`).join(', ');
export default definir<Etat>({
  titre: 'trois perpendiculaires',
  portee: 'Huit cas équiprobables et deux partages emboîtés, ou deux tirages liés. Le dessin en relief garde les vraies longueurs, une fois retirée la moyenne.',
  situations: [
    { id: 'emboite', nom: '$\\mathcal H\\subset\\mathcal G$', etat: { emboite: true, p: 0.75, x: [2, 3.4, 5.6, 4.2, 3, 4.6, 7.4, 6.2] }, voir: 'On moyenne par paires, puis par moitiés. Le trajet par $\\mathcal G$ et le trajet direct arrivent au même point : c’est le théorème des trois perpendiculaires.' },
    { id: 'croise', nom: '$\\mathcal H\\not\\subset\\mathcal G$', etat: { emboite: false, p: 0.75, x: [] }, voir: 'On observe $X_1$, puis $X_2$, avec $X=X_2$. Les deux droites se coupent : passer par $\\mathcal G$ raccourcit $X$ deux fois, alors que $X$ était déjà dans $\\mathcal H$.' },
  ],
  lectures: {
    'esperance-conditionnelle.difficile': {
      'h-X': { montre: 'x plan', constat: () => vrai() },
      'h-H': { montre: 'plan direct', constat: (e) => si(inclus(e), undefined, 'connaître $X_1$ ne donne pas $X_2$ : $\\mathcal H=\\sigma(X_2)$ n’est pas contenue dans $\\mathcal G=\\sigma(X_1)$') },
      ferme: { montre: 'plan', constat: () => vrai('ici, de dimension finie') },
      proj: { montre: 'plan z', constat: (e) => vrai(e.emboite ? `les moyennes par paire : ${pour([0, 2, 4, 6].map((i) => cases(e)[i]!.z))}` : `$\\mathbb E[X\\mid\\mathcal G]=${nb(cos(e))}\\,X_1$`) },
      carac: { montre: 'z x', constat: () => vrai('sur chaque bloc de $\\mathcal G$, la surface sous la marche égale celle de $X$') },
      recip: { montre: 'z x', constat: () => vrai() },
      tour1: { montre: 'direct z', constat: (e) => { const c = cases(e); const A = (k: Case, i: number) => (e.emboite ? i >= 4 : k.x === 1); const s = (f: (k: Case) => number) => c.reduce((t, k, i) => t + (A(k, i) ? k.w * f(k) : 0), 0); return si(inclus(e), `sur la moitié droite : $${nb(s((k) => k.z))}=${nb(s((k) => k.x))}$`, `pour $A=\\{X_2=1\\}$ : $\\mathbb E[Z\\mathbf 1_A]=${nb(s((k) => k.z))}$, et $\\mathbb E[X\\mathbf 1_A]=${nb(s((k) => k.x))}$`); } },
      fin: { montre: 'direct detour', constat: (e) => si(inclus(e), e.emboite ? `par les deux chemins : ${pour([0, 4].map((i) => cases(e)[i]!.h))}` : undefined, `par $\\mathcal G$ d’abord, on trouve $${nb(cos(e) ** 2)}\\,X_2$ ; directement, $X_2$`) },
      'x-affine': { montre: 'z', constat: (e) => (e.emboite && nonAffine(e) > 0.15 ? faux(`si $Y$ est le numéro du bloc, les moyennes ${pour([0, 2, 4, 6].map((i) => cases(e)[i]!.z))} ne sont pas alignées`) : null) },
      'x-inverse': { montre: 'direct z', constat: (e) => { if (!e.emboite) return null; const c = cases(e); return norme(c, (k) => k.z - k.h) > 0.05 ? faux(`à gauche, sur le premier bloc : $${nb(c[0]!.h)}$ ; à droite : $${nb(c[0]!.z)}$`) : null; } },
    },
  },
  Figure,
  hasard: (r, e) => (e.emboite ? { ...e, x: Array.from({ length: 8 }, () => Math.round(10 * (1.2 + 6.5 * r())) / 10) } : { ...e, p: 0.6 + 0.3 * r() }),
  Reglages: ({ etat, change }) => (etat.emboite ? null : <Regle label="$\mathbb P(X_1=X_2)$" value={etat.p} min={0.5} max={1} step={0.01} format={(v) => f2(v)} onChange={(p) => change({ ...etat, p: Math.round(p * 100) / 100 })} />),
});
