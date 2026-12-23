/**
 * Interpolation entre deux normes de type ‖u‖²_σ = ∫ w^σ |û|². En haut, l'endroit où chaque norme
 * se concentre ; en bas, σ ↦ ln ‖u‖²_σ, toujours sous sa corde : c'est l'inégalité de Hölder.
 */
import { Curve, Dot, Segment } from '@/atlas-interactif/kit2d';
import { memo } from './alea';
import { Aire, courbe, integrale, Nom, Pile } from './communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, REPERE, RESULTAT } from './outils';

/** |û|² : une bosse basse fréquence, une bosse haute de poids c (c < 0 : une seule fréquence, |ξ| = 2). */
export const spectre = (c: number, x: number): number => (c < 0 ? Math.exp(-900 * (x - 2) ** 2) : Math.exp(-3 * (x - 0.7) ** 2) + c * Math.exp(-3 * (x - 4) ** 2));
/** Poids w : 1 + |ξ|² ou |ξ|². */
export const poids = (homogene: boolean, x: number): number => (homogene ? x * x : 1 + x * x);
/** ln ∫ w^σ |û|² ; dilater u d'un facteur λ ajoute 2σ ln λ dans le cas homogène. */
export const logNorme = memo((homogene: boolean, c: number, sigma: number): number => Math.log(2 * integrale((x) => poids(homogene, x) ** sigma * spectre(c, x), 0, 7, c < 0 ? 7000 : 1400)));

export interface Vue { homogene: boolean; c: number; s0: number; s1: number; theta: number; /** Logarithme du facteur de dilatation. */ dil?: number }
export const L = (v: Vue, sigma: number): number => logNorme(v.homogene, v.c, sigma) + 2 * sigma * (v.dil ?? 0);
export const indice = (v: Vue, t = v.theta): number => (1 - t) * v.s0 + t * v.s1;
/** Hauteur de la corde au-dessus de s_θ. */
export const corde = (v: Vue, t = v.theta): number => (1 - t) * L(v, v.s0) + t * L(v, v.s1);

export function Interpolation({ v, noms, montre }: { v: Vue; noms: readonly [string, string, string]; montre: ReadonlySet<string> }) {
  const { homogene, c, s0, s1, theta } = v;
  const st = indice(v);
  const f = Math.exp(v.dil ?? 0);
  const X = 5.6;
  const densite = (sigma: number) => { const p = courbe((x) => poids(homogene, x) ** sigma * spectre(c, x), 1e-3, X / f, 420); const m = Math.max(...p.map((q) => q[1])); return p.map(([x, y]) => [x * f, y / m] as [number, number]); };
  const [l0, l1, lt, lc] = [L(v, s0), L(v, s1), L(v, st), corde(v)];
  const bas = Math.min(l0, l1, lt);
  const haut = Math.max(l0, l1, Math.log((1 - theta) * Math.exp(l0) + theta * Math.exp(l1)));
  const h = Math.max(haut - bas, 0.6);
  const pad = 0.13 * (s1 - s0);
  const echange = theta * l0 + (1 - theta) * l1;
  const moyenne = Math.log((1 - theta) * Math.exp(l0) + theta * Math.exp(l1));
  return (
    <Pile>
      <Graphe x={[0, X]} y={[-0.22, 1.62]} hauteur={166} titre="où chaque norme se concentre, selon |ξ|" gradue={[[0, '0'], [2, '2'], [4, '4']]} label="Densités pesées, ramenées à la même hauteur.">
        <Partie montre={montre} cles="poids">
          <Aire points={densite(s0)} color={OBJET} opacity={0.2} /><Curve points={densite(s0)} color={OBJET} width={2} />
          <Aire points={densite(s1)} color={AIDE} opacity={0.2} /><Curve points={densite(s1)} color={AIDE} width={2} />
          <Curve points={densite(st)} color={RESULTAT} width={2.8} />
        </Partie>
      </Graphe>
      <Graphe x={[s0 - pad, s1 + pad]} y={[bas - 0.24 * h, haut + 0.42 * h]} base={bas - 0.08 * h} hauteur={264} titre="ln du carré de la norme, selon l’indice" gradue={[[s0, noms[0]], ...(theta > 0.08 && theta < 0.92 ? [[st, noms[1]] as const] : []), [s1, noms[2]]]} label={`Logarithme de la norme, corde et point d'indice ${st.toFixed(2)}.`}>
        <Partie montre={montre} cles="corde"><Segment a={[s0, l0]} b={[s1, l1]} color={AIDE} width={2.2} dash="7 4" /></Partie>
        <Partie montre={montre} cles="courbe corde"><Curve points={courbe((s) => L(v, s), s0 - pad, s1 + pad, 60)} color={OBJET} width={2.8} /></Partie>
        <Partie montre={montre} cles="corde courbe">
          <Segment a={[st, bas - 0.08 * h]} b={[st, lt]} color="var(--line-strong)" width={1.2} dash="3 4" />
          <Segment a={[st, lt]} b={[st, lc]} color={REPERE} width={4} />
          <Dot x={st} y={lc} r={5.5} color={AIDE} />
          <Dot x={st} y={lt} r={6.5} color={RESULTAT} />
        </Partie>
        <Dot x={s0} y={l0} r={6} color={OBJET} />
        <Dot x={s1} y={l1} r={6} color={OBJET} />
        {montre.has('echange') && <><Dot x={st} y={echange} r={6.5} color={FAUX} /><Nom montre={montre} cle="echange" x={st} y={echange} dx={12} dy={5} text="poids échangés" color={FAUX} /></>}
        {montre.has('moyenne') && <><Dot x={st} y={moyenne} r={6.5} color={FAUX} /><Nom montre={montre} cle="moyenne" x={st} y={moyenne} dx={-12} dy={-6} anchor="end" text="moyenne des carrés" color={FAUX} /></>}
      </Graphe>
    </Pile>
  );
}
