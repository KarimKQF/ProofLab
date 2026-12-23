/**
 * Le problème décalé (D − iε)Ψ = 0 sur le demi-cylindre plat [0, ∞) × S¹, mode par mode.
 * La solution décroît comme e^{−μt}, avec μ = √(k² + ε²) ; le bilan de Green se lit au bord.
 */
import { useState } from 'react';
import { Choice, f2, Label, Plot, Poly } from '@/atlas-interactif/kit2d';
import { Arrow3, ParamSurface, Polyline3, rgb, type V3 } from '@/atlas-interactif/kit3d';
import { modeDecale } from '../calculs';
import { AIDE, BORD, FAUX, GRIS, HAUTEUR, n2, Nombres, OBJET, Reglage, RESULTAT, Toile3D, Verdict } from '../kit';

/** Longueur montrée du demi-cylindre, qui continue au-delà. */
const L = 7.4;
const TOUR = Array.from({ length: 73 }, (_, j) => (2 * Math.PI * j) / 72);
const PALE = rgb('#d3d9e2');
const FORT = rgb('#d8743a');

export default function Cylindre() {
  const [k, setK] = useState(0);
  const [eps, setEps] = useState(0.5);
  const m = modeDecale(k, eps);
  // Relief : partie réelle du mode. Couleur : |Ψ|², qui ne dépend que de la distance au bord.
  const f = (t: number, a: number): V3 => {
    const r = 1 + 0.24 * Math.exp(-m.mu * t) * Math.cos(k * a);
    return [t - L / 2, r * Math.cos(a), r * Math.sin(a)];
  };
  const teinte = (t: number): [number, number, number] => {
    const p = Math.exp(-2 * m.mu * t);
    return [0, 1, 2].map((i) => PALE[i]! + p * (FORT[i]! - PALE[i]!)) as [number, number, number];
  };
  const norme = m.integrable ? m.bord / (2 * m.mu) : Infinity;
  return (
    <div className="space-y-3">
      <Toile3D
        label={`Demi-cylindre infini, mode ${k}, décalage ${f2(eps)}.`}
        hauteur={HAUTEUR}
        camera={[-4.6, -10.4, 4.2]}
        etroit={1.3}
        labels={[
          { id: 'S', p: [-L / 2, 0, 1.6], text: 'Σ', color: BORD },
          { id: 'inf', p: [L / 2 - 2.6, 0, 1.62], text: 'vers l’infini', color: GRIS },
        ]}
      >
        <ParamSurface f={f} u={[0, L, 90]} v={[0, 2 * Math.PI, 72]} color={RESULTAT} opacity={1} colorAt={(t) => teinte(t)} deps={[k, m.mu]} />
        {[1.2, 2.4, 3.6, 4.8, 6].map((t) => <Polyline3 key={t} points={TOUR.map((a) => f(t, a).map((x, i) => (i ? 1.004 * x : x)))} color="#5b6675" width={0.8} />)}
        <Polyline3 points={TOUR.map((a) => f(0, a))} color={BORD} width={4} />
        <Arrow3 a={[L / 2 - 1.5, 0, 1.45]} b={[L / 2 + 0.5, 0, 1.45]} color={GRIS} />
      </Toile3D>
      <div className="grid items-end gap-x-6 gap-y-3 sm:grid-cols-2">
        <Reglage label="Décalage $\varepsilon$" value={eps} min={0} max={1} step={0.02} onChange={setEps} format={(v) => f2(v)} />
        <Choice
          name="Mode sur le cercle"
          options={[
            { id: 0, label: 'Mode constant' },
            { id: 1, label: '$k=1$' },
            { id: 2, label: '$k=2$' },
          ]}
          value={k}
          onChange={setK}
        />
      </div>
      <Plot xDomain={[0, 1]} yDomain={[0, 1]} width={620} height={74} padding={4} grid={false} ariaLabel={m.integrable ? `Moitié rendue ${f2(m.rendue)}, perte ${f2(m.perdue)}.` : 'Pas de solution.'}>
        {m.integrable ? (
          <>
            {m.rendue > 0.002 && <Poly points={[[0, 0.42], [m.rendue, 0.42], [m.rendue, 1], [0, 1]]} fill={OBJET} opacity={0.75} />}
            {m.perdue > 0.002 && <Poly points={[[m.rendue, 0.42], [1, 0.42], [1, 1], [m.rendue, 1]]} fill={AIDE} opacity={0.75} />}
            {m.rendue > 0.12 && <Label x={0} y={0} text={`rendue au bord : ${f2(m.rendue)}`} dy={-3} size={14} color="var(--text-2)" />}
            {m.perdue > 0.12 && <Label x={1} y={0} text={`absorbée : ${f2(m.perdue)}`} anchor="end" dy={-3} size={14} color="var(--text-2)" />}
          </>
        ) : (
          <Poly points={[[0, 0.42], [1, 0.42], [1, 1], [0, 1]]} stroke={FAUX} dash="6 5" />
        )}
      </Plot>
      <Nombres
        items={[
          { nom: 'Moitié imposée $\\|\\varphi\\|^2$', valeur: '$1$', color: BORD },
          { nom: 'Décroissance $\\mu$', valeur: `$${n2(m.mu)}$` },
          { nom: '$\\|\\Psi\\|^2$', valeur: Number.isFinite(norme) ? `$${n2(norme)}$` : '$+\\infty$', color: RESULTAT, faux: !m.integrable },
          { nom: 'Absorbée : $2\\varepsilon\\|\\Psi\\|^2$', valeur: m.integrable ? `$${n2(m.perdue)}$` : '·', color: AIDE },
        ]}
      />
      {!m.integrable ? (
        <Verdict genre="faux">{'Sans décalage, le mode constant ne décroît pas : il n’est pas dans $L^2$, et le problème n’a pas de solution.'}</Verdict>
      ) : k === 0 && eps < 0.12 ? (
        <Verdict genre="neutre">{`La solution existe encore, mais elle s’étale très loin : $\\|\\Psi\\|^2=${n2(norme)}$. Va jusqu’à $\\varepsilon=0$.`}</Verdict>
      ) : k > 0 && eps === 0 ? (
        <Verdict genre="ok">{`Ce mode décroît tout seul, comme $e^{-${k === 1 ? '' : k}t}$. Il rend au bord tout ce qu’on lui a donné.`}</Verdict>
      ) : (
        <Verdict genre="ok">{`$1=${n2(m.rendue)}+${n2(m.perdue)}$ : ce que la solution ne rend pas au bord, le décalage l’a absorbé.`}</Verdict>
      )}
    </div>
  );
}
