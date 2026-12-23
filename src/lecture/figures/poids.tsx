/**
 * Se partager le bord. Sur la sphère ronde, deux spineurs de Killing orthonormés φ₁ et φ₂ ont pour
 * carrés |P⁺φ₁|² = cos²(θ/2) et |P⁺φ₂|² = sin²(θ/2) : leur somme vaut 1 à toutes les latitudes.
 */
import { useMemo, useState } from 'react';
import { Choice, Curve, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { pic } from '../calculs';
import { AIDE, BORD, Nombres, OBJET, Reglage, Verdict } from '../kit';

const HAUT = 1.9;
const N = 160;
const THETAS = Array.from({ length: N + 1 }, (_, i) => (Math.PI * i) / N);
const poids1 = (t: number) => Math.cos(t / 2) ** 2;

export default function Poids() {
  const [centre, setCentre] = useState(2.4);
  const [deux, setDeux] = useState(false);
  const beta: P2[] = useMemo(() => THETAS.map((t) => [t, pic(t, centre, HAUT)]), [centre]);
  const vu1: P2[] = beta.map(([t, b]) => [t, b * poids1(t)]);
  // Part de la courbure totale vue par φ₁, avec l'élément d'aire de la sphère.
  const [total, part] = beta.reduce(([a, b], [t, v]) => [a + v * Math.sin(t), b + v * poids1(t) * Math.sin(t)], [0, 0]);
  const p1 = Math.round((100 * part) / total);
  return (
    <div className="space-y-3">
      <Plot xDomain={[0, Math.PI]} yDomain={[-0.32, 2.8]} width={660} height={350} padding={14} grid={false} ariaLabel={`Courbure du bord avec un pic à la latitude ${f2(centre)}. φ₁ en voit ${p1} %.`}>
        <Poly points={[[0, 0], ...vu1, [Math.PI, 0]]} fill={OBJET} opacity={0.5} />
        {deux && <Poly points={[...vu1, ...[...beta].reverse()]} fill={AIDE} opacity={0.5} />}
        <Segment a={[0, 0]} b={[Math.PI, 0]} color="var(--line-strong)" width={2} />
        <Curve points={vu1} color={OBJET} width={2} />
        <Curve points={beta} color={BORD} width={3} />
        <Label x={0} y={0} text="pôle nord" dy={19} size={14} color="var(--text-2)" />
        <Label x={Math.PI} y={0} text="pôle sud" anchor="end" dy={19} size={14} color="var(--text-2)" />
        <Label x={centre} y={pic(centre, centre, HAUT)} text="β" anchor="middle" dy={-9} size={18} color={BORD} />
        <Label x={0.12} y={0.2} text="vu par φ₁" size={14.5} halo />
        {deux && <Label x={Math.PI - 0.12} y={0.24} text="vu par φ₂" anchor="end" size={14.5} halo />}
      </Plot>
      <div className="grid items-end gap-x-6 gap-y-3 sm:grid-cols-2">
        <Reglage label="Place du pic de courbure" value={centre} min={0.25} max={2.9} step={0.05} onChange={setCentre} format={() => ''} />
        <Choice
          name="Spineurs utilisés"
          options={[
            { id: 'un', label: '$\\varphi_1$ seul' },
            { id: 'deux', label: '$\\varphi_1$ et $\\varphi_2$' },
          ]}
          value={deux ? 'deux' : 'un'}
          onChange={(v) => setDeux(v === 'deux')}
        />
      </div>
      <Nombres
        items={[
          { nom: 'Part de $\\int\\beta$ vue par $\\varphi_1$', valeur: `${p1} %`, color: OBJET, faux: !deux && p1 < 40 },
          { nom: 'Part vue par $\\varphi_2$', valeur: deux ? `${100 - p1} %` : '·', color: AIDE },
          { nom: 'Total', valeur: deux ? '100 %' : `${p1} %`, color: BORD },
        ]}
      />
      {deux ? (
        <Verdict genre="ok">{'$\\cos^2\\frac\\theta2+\\sin^2\\frac\\theta2=1$ : à eux deux, ils retrouvent $\\int\\beta$ tout entière, où que soit le pic.'}</Verdict>
      ) : p1 < 40 ? (
        <Verdict genre="faux">{`Le pic est là où $\\varphi_1$ est presque nul : à lui seul, il ne voit que ${p1} % de la courbure. Ajoute $\\varphi_2$.`}</Verdict>
      ) : (
        <Verdict genre="neutre">{`$\\varphi_1$ voit ${p1} % de la courbure. Pousse le pic vers le pôle sud, où $\\varphi_1$ s’annule.`}</Verdict>
      )}
    </div>
  );
}
