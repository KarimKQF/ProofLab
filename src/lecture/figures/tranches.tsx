/**
 * Le même cercle, des tranches différentes. Dans Minkowski (une dimension en moins), le bord est
 * un cercle de rayon 1 : H = cosh θ, P = sinh θ, et H² − P² = 1 quelle que soit l'inclinaison.
 */
import { useMemo, useState } from 'react';
import { Curve, Dot, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { AIDE, n2, Nombres, OBJET, Reglage, RESULTAT } from '../kit';
import { Tranche } from '../Minkowski';

const HYPERBOLE: P2[] = Array.from({ length: 81 }, (_, i) => {
  const t = -1.45 + (2.9 * i) / 80;
  return [Math.sinh(t), Math.cosh(t)];
});

export default function Tranches() {
  const [theta, setTheta] = useState(0.7);
  const pente = Math.tanh(theta);
  const hauteur = useMemo(() => (r: number) => (pente * (r * r - 1)) / 2, [pente]);
  const H = Math.cosh(theta);
  const P = Math.sinh(theta);
  return (
    <div className="space-y-3">
      <Tranche hauteur={hauteur} angle={theta} label={`Une tranche appuyée sur le cercle, inclinée de ${f2(theta)}.`} />
      <Reglage label="Inclinaison $\theta$ de la tranche au bord" value={theta} min={-1.3} max={1.3} step={0.05} onChange={setTheta} format={(v) => f2(v)} />
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Plot xDomain={[-2.1, 2.1]} yDomain={[-0.25, 2.52]} width={420} height={255} padding={14} grid={false} ariaLabel={`Point P = ${f2(P)}, H = ${f2(H)}, sur l’hyperbole H² − P² = 1.`}>
          <Poly points={[[0, 0], [2.1, 2.1], [2.1, 2.3], [-2.1, 2.3], [-2.1, 2.1]]} fill={AIDE} opacity={0.12} />
          <Segment a={[-2.1, 0]} b={[2.1, 0]} color="var(--line-strong)" />
          <Segment a={[0, -0.25]} b={[0, 2.3]} color="var(--line-strong)" />
          <Segment a={[0, 0]} b={[2.1, 2.1]} color="var(--text-3)" width={1.2} dash="4 4" />
          <Segment a={[0, 0]} b={[-2.1, 2.1]} color="var(--text-3)" width={1.2} dash="4 4" />
          <Curve points={HYPERBOLE} color={OBJET} width={2.6} />
          <Segment a={[0, 0]} b={[P, H]} color={RESULTAT} width={2.2} />
          <Dot x={P} y={H} r={7} color={RESULTAT} />
          <Label x={2.1} y={0} text="P" anchor="end" dy={17} size={15} color="var(--text-2)" />
          <Label x={0} y={2.3} text="H" anchor="middle" dy={-5} size={15} color="var(--text-2)" />
        </Plot>
        <Nombres
          items={[
            { nom: '$H=\\cosh\\theta$', valeur: `$${n2(H)}$`, color: RESULTAT },
            { nom: '$P=\\sinh\\theta$', valeur: `$${n2(P)}$`, color: AIDE },
            { nom: '$\\sqrt{H^2-P^2}$', valeur: '$1$', color: OBJET },
          ]}
        />
      </div>
      <p className="text-[13px] text-text-2">
        Les pointillés dorés sont les directions de lumière : la tranche ne peut pas s’y coucher. Une dimension est supprimée, donc le bord est un cercle.
      </p>
    </div>
  );
}
