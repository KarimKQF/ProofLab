/**
 * Les fonctions de coupure sur un bout infini : plus elles s'étalent, plus leur pente est petite.
 * Si la variété s'arrête à distance finie, la pente ne peut plus tendre vers 0.
 */
import { useState } from 'react';
import { Choice, Curve, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { erreurDeCoupure } from '../calculs';
import { BORD, FAUX, GRIS, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';

/** |Ψ|² = e^{−2μt} : une décroissance lente. */
const MU = 0.08;
const XM = 12.6;
/** Longueur du bout raccourci. */
const COURT = 3;

export default function Coupure() {
  const [complete, setComplete] = useState(true);
  const [rayon, setRayon] = useState(1);
  const r = complete ? rayon : Math.min(rayon, COURT / 2);
  const fin = complete ? XM : COURT;
  const pas = Array.from({ length: 161 }, (_, i) => (fin * i) / 160);
  const psi: P2[] = pas.map((t) => [t, Math.exp(-2 * MU * t)]);
  const chi: P2[] = [[0, 1], [r, 1], [2 * r, 0], ...(2 * r < fin ? ([[fin, 0]] as P2[]) : [])];
  const erreur = erreurDeCoupure(r, MU);
  return (
    <div className="space-y-3">
      <Choice
        name="La variété"
        options={[
          { id: 'oui', label: '$M$ est complète' },
          { id: 'non', label: '$M$ s’arrête à distance 3' },
        ]}
        value={complete ? 'oui' : 'non'}
        onChange={(v) => setComplete(v === 'oui')}
      />
      <Plot xDomain={[0, XM]} yDomain={[-0.24, 1.26]} width={700} height={330} padding={12} grid={false} ariaLabel={`Coupure égale à 1 jusqu’à ${f2(r)}, nulle à partir de ${f2(2 * r)}.`}>
        <Poly points={[[0, 0], ...psi, [fin, 0]]} fill={OBJET} opacity={0.14} />
        <Poly points={[[r, 0], [r, 1.08], [2 * r, 1.08], [2 * r, 0]]} fill={complete ? RESULTAT : FAUX} opacity={0.16} />
        {!complete && <Poly points={[[COURT, 0], [XM, 0], [XM, 1.08], [COURT, 1.08]]} fill={GRIS} opacity={0.22} />}
        <Segment a={[0, 0]} b={[fin, 0]} color="var(--line-strong)" width={2} />
        <Segment a={[0, 0]} b={[0, 1.14]} color={BORD} width={4} />
        {!complete && <Segment a={[COURT, 0]} b={[COURT, 1.08]} color={GRIS} width={2} dash="5 4" />}
        <Curve points={psi} color={OBJET} width={2.4} />
        <Curve points={chi} color={RESULTAT} width={3} />
        <Label x={0} y={1.14} text="Σ" dx={8} dy={2} size={16} color={BORD} />
        <Label x={1.5 * r} y={0.5} text="χ" dx={9} dy={-6} size={18} color={RESULTAT} halo />
        {complete ? <Label x={XM} y={Math.exp(-2 * MU * XM)} text="|Ψ|²" anchor="end" dy={-10} size={16} color={OBJET} halo /> : <Label x={(COURT + XM) / 2} y={0.54} text="plus de variété ici" anchor="middle" dy={5} size={16} color="var(--text-2)" />}
        <Label x={r} y={0} text="R" anchor="middle" dy={18} size={15} color="var(--text-2)" />
        <Label x={2 * r} y={0} text="2R" anchor="middle" dy={18} size={15} color="var(--text-2)" />
        <Label x={XM} y={0} text="distance au bord" anchor="end" dy={18} size={13.5} color="var(--text-3)" />
      </Plot>
      <Reglage label="Rayon $R$ de la coupure" value={r} min={0.5} max={complete ? 6 : COURT / 2} step={0.1} onChange={setRayon} format={(v) => f2(v)} />
      <Nombres
        items={[
          { nom: 'Pente $\\frac1R$ de $\\chi_R$', valeur: `$${n2(1 / r, 3)}$`, color: RESULTAT, faux: !complete },
          { nom: 'Erreur $\\int|d\\chi_R|^2|\\Psi|^2$', valeur: `$${n2(erreur, 3)}$`, faux: !complete },
        ]}
      />
      {!complete ? (
        <Verdict genre="faux">{'$\\chi_R$ doit revenir à 0 avant la fin. Quelle que soit la coupure, sa pente vaut au moins $\\frac13$ quelque part : l’erreur ne disparaît pas.'}</Verdict>
      ) : r >= 4 ? (
        <Verdict genre="ok">{`La pente est tombée à $${n2(1 / r, 3)}$ et l’erreur à $${n2(erreur, 3)}$. Rien n’empêche de continuer : la limite est 0.`}</Verdict>
      ) : (
        <Verdict genre="neutre">{'L’erreur vit seulement dans la bande colorée, là où $\\chi_R$ descend. Étale encore la coupure.'}</Verdict>
      )}
    </div>
  );
}
