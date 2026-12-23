/**
 * Le rôle du champ X, sur un modèle exact : une boule de dimension 3 et de courbure constante,
 * dont le bord est la sphère ronde de rayon 1 (λ = 1), et un champ radial X. Dès que 𝓔 ≥ 0
 * partout, β ≤ 2λ. Sinon la borne peut tomber.
 */
import { useId, useState } from 'react';
import { Arrow, Circle, f2, Label, Plot, usePlot } from '@/atlas-interactif/kit2d';
import { betaDuModele, budget, budgetMinimal } from '../calculs';
import { AIDE, BORD, FAUX, Jauge, n2, Nombres, Reglage, RESULTAT, Verdict } from '../kit';

/** Le disque, teinté rayon par rayon : sarcelle où 𝓔 ≥ 0, rouge où 𝓔 < 0, plus fort loin de 0. */
function Disque({ k, a }: { k: number; a: number }) {
  const { sx, sy } = usePlot();
  const id = useId();
  return (
    <>
      <radialGradient id={id}>
        {Array.from({ length: 41 }, (_, i) => {
          const e = budget(k, a, i / 40);
          return <stop key={i} offset={i / 40} stopColor={e < -1e-9 ? FAUX : AIDE} stopOpacity={Math.min(0.72, 0.1 + Math.abs(e) / 14)} />;
        })}
      </radialGradient>
      <circle cx={sx(0)} cy={sy(0)} r={Math.abs(sx(1) - sx(0))} fill={`url(#${id})`} />
    </>
  );
}

export default function Budget() {
  const [R, setR] = useState(0);
  const [a, setA] = useState(0);
  const k = R / 6;
  const beta = betaDuModele(k, a);
  const mini = budgetMinimal(k, a);
  const ok = mini >= -1e-9;
  return (
    <div className="space-y-3">
      <div className="grid items-center gap-x-5 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Plot xDomain={[-1.45, 1.45]} yDomain={[-1.45, 1.45]} width={420} height={420} padding={4} grid={false} ariaLabel={`Coupe de la boule. ${ok ? 'E est positif partout.' : 'E est négatif quelque part.'}`}>
          <Disque k={k} a={a} />
          <Circle c={[0, 0]} r={1} color={BORD} width={3.4} />
          {a > 0.02 &&
            [0.4, 0.72, 1].flatMap((s) => {
              const n = s < 0.5 ? 8 : 12;
              return Array.from({ length: n }, (_, j) => {
                const t = (2 * Math.PI * (j + 0.5)) / n;
                const l = 0.02 + 0.15 * a * s;
                return <Arrow key={`${s}-${j}`} a={[s * Math.cos(t), s * Math.sin(t)]} b={[(s + l) * Math.cos(t), (s + l) * Math.sin(t)]} color="var(--text)" width={1.7} />;
              });
            })}
          <Label x={0} y={0} text={ok ? 'ℰ ≥ 0' : 'ℰ < 0'} anchor="middle" dy={6} size={18} halo />
          <Label x={-0.74} y={0.86} text="Σ" anchor="end" size={19} color={BORD} />
          {a > 0.3 && <Label x={0.98} y={-1.02} text="X" size={17} />}
        </Plot>
        <div className="space-y-3">
          <Reglage label="Courbure scalaire $R$" value={R} min={-12} max={3} step={0.25} onChange={setR} format={(v) => f2(v)} jouer={false} />
          <Reglage label="Taille $a$ du champ $X$" value={a} min={0} max={2.5} step={0.05} onChange={setA} format={(v) => f2(v)} jouer={false} />
          <Nombres
            items={[
              { nom: 'Minimum de $\\mathcal E$', valeur: `$${n2(mini)}$`, faux: !ok, color: ok ? AIDE : FAUX },
              { nom: '$\\beta=H-h(X,N)$', valeur: `$${n2(beta)}$`, color: RESULTAT },
            ]}
          />
        </div>
      </div>
      <Jauge max={3.6} valeur={Math.max(0, beta)} borne={2} nom="β" nomBorne="2λ" />
      {!ok && beta > 2 + 1e-9 ? (
        <Verdict genre="faux">{'$\\mathcal E<0$ quelque part, et $\\beta$ dépasse $2\\lambda$ : sans l’hypothèse, la borne est fausse. Fais grandir $X$.'}</Verdict>
      ) : !ok ? (
        <Verdict genre="neutre">{'$\\mathcal E<0$ quelque part : le théorème ne dit rien, même si $\\beta$ est ici sous $2\\lambda$.'}</Verdict>
      ) : beta > 2 - 0.02 ? (
        <Verdict genre="ok">{'La boule plate, sans champ : $\\mathcal E=0$ et $\\beta=2\\lambda$. C’est le cas d’égalité.'}</Verdict>
      ) : R < 0 ? (
        <Verdict genre="ok">{'$X$ a payé pour la courbure négative : $\\mathcal E\\ge0$ partout. En sortant par le bord, il a ramené $\\beta$ sous $2\\lambda$.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'$\\mathcal E\\ge0$ partout, et $\\beta\\le2\\lambda$, comme le dit le théorème.'}</Verdict>
      )}
    </div>
  );
}
