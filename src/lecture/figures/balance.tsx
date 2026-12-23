/**
 * La ligne finale de la preuve du théorème 4 : le total (λ − b/2)(a + p) + εa/2 doit être positif.
 * On normalise a = 1 et b = 2. La zone rouge monte jusqu'à λ = b/2 quand ε tend vers 0.
 */
import { useState } from 'react';
import { DragOnCurve, Curve, f2, Fenetre, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { BORD, FAUX, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';

const DEMI_B = 1;
const LM = 2;

export default function Balance() {
  const [lambda, setLambda] = useState(1.35);
  const [p, setP] = useState(0.7);
  const [eps, setEps] = useState(0.8);
  const total = (l: number) => (l - DEMI_B) * (1 + p) + eps / 2;
  const racine = Math.max(0, DEMI_B - eps / (2 * (1 + p)));
  const T = total(lambda);
  const ligne = (l: number): P2 => [l, total(l)];
  const genre = T < -1e-9 ? 'faux' : lambda < DEMI_B - 1e-9 ? 'neutre' : 'ok';
  return (
    <div className="space-y-3">
      <Plot xDomain={[0, LM]} yDomain={[-2.2, 2.7]} width={640} height={370} padding={14} grid={false} ariaLabel={`Pour λ = ${f2(lambda)}, le total vaut ${f2(T)}.`}>
        <Fenetre domain={[0, LM, -2.2, 2.7]}>
          <Poly points={[[0, -2.2], [racine, -2.2], [racine, 2.7], [0, 2.7]]} fill={FAUX} opacity={0.15} />
        </Fenetre>
        <Segment a={[0, 0]} b={[LM, 0]} color="var(--line-strong)" width={2} />
        <Segment a={[DEMI_B, -2.1]} b={[DEMI_B, 2.6]} color={BORD} width={1.8} dash="5 5" />
        <Curve points={[ligne(0), ligne(LM)]} color={OBJET} width={2.8} />
        <Segment a={[lambda, 0]} b={[lambda, T]} color={T < 0 ? FAUX : RESULTAT} width={5} />
        <Label x={DEMI_B} y={-2.1} text="b/2" dx={7} dy={-4} size={16} color={BORD} />
        <Label x={LM} y={0} text="λ" anchor="end" dy={20} size={17} color="var(--text-2)" />
        <Label x={0.02} y={2.55} text="impossible" dx={4} dy={8} size={15} color="var(--text-2)" />
        <DragOnCurve curve={ligne} s={lambda} range={[0, LM]} onChange={(v) => setLambda(Math.round(v * 100) / 100)} name="Valeur propre λ" color={T < 0 ? FAUX : RESULTAT} r={8} step={0.02} />
      </Plot>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-3">
        <Reglage label="Valeur propre $\lambda$" value={lambda} min={0} max={LM} step={0.01} onChange={setLambda} format={(v) => f2(v)} jouer={false} />
        <Reglage label="Décalage $\varepsilon$" value={eps} min={0} max={1} step={0.02} onChange={setEps} format={(v) => f2(v)} jouer={false} />
        <Reglage label="Moitié rendue $p$" value={p} min={0} max={1} step={0.05} onChange={setP} format={(v) => f2(v)} jouer={false} />
      </div>
      <Nombres
        items={[
          { nom: 'Total', valeur: `$${n2(T)}$`, color: T < 0 ? FAUX : RESULTAT, faux: T < -1e-9 },
          { nom: 'Plus petit $\\lambda$ permis', valeur: `$${n2(racine)}$`, color: FAUX },
          { nom: '$\\frac12b_j$', valeur: '$1$', color: BORD },
        ]}
      />
      {genre === 'faux' ? (
        <Verdict genre="faux">{'Le total est négatif, alors qu’il majore 0. Une telle valeur propre ne peut pas exister.'}</Verdict>
      ) : genre === 'neutre' ? (
        <Verdict genre="neutre">{'$\\lambda<\\frac12b_j$, et rien ne l’interdit encore : c’est le reste $\\frac\\varepsilon2a$ qui le permet. Réduis $\\varepsilon$.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'$\\lambda\\ge\\frac12b_j$ : le total est positif, quels que soient $\\varepsilon$ et $p$.'}</Verdict>
      )}
    </div>
  );
}
