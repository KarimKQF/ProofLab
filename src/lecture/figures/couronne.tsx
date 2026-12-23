/**
 * Une couronne plate de dimension 3 (dessinée en coupe). Elle porte un champ constant, donc aussi
 * un spineur parallèle, mais la courbure moyenne de son petit bord est négative : β > 0 est faux.
 */
import { useState } from 'react';
import { Arrow, Circle, f2, Label, Plot, usePlot, type P2 } from '@/atlas-interactif/kit2d';
import { BORD, FAUX, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';

function Anneau({ r }: { r: number }) {
  const { sx, sy } = usePlot();
  const R = Math.abs(sx(1) - sx(0));
  const cercle = (q: number) => `M ${sx(0) - q} ${sy(0)} a ${q} ${q} 0 1 0 ${2 * q} 0 a ${q} ${q} 0 1 0 ${-2 * q} 0 Z`;
  return <path d={`${cercle(R)} ${r > 0 ? cercle(r * R) : ''}`} fill={OBJET} fillOpacity={0.16} fillRule="evenodd" />;
}

const normale = (rayon: number, t: number, sens: 1 | -1, l: number): [P2, P2] => [
  [rayon * Math.cos(t), rayon * Math.sin(t)],
  [(rayon + sens * l) * Math.cos(t), (rayon + sens * l) * Math.sin(t)],
];

export default function Couronne() {
  const [rho, setRho] = useState(0.45);
  const trou = rho > 0.01;
  // Un réseau de flèches égales, là où il y a de la matière.
  const champ: P2[] = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const p: P2 = [0.23 * i - 0.06, 0.23 * j - 0.035];
    const q: P2 = [p[0] + 0.13, p[1] + 0.075];
    const m = [Math.hypot(...p), Math.hypot(...q)];
    if (Math.max(...m) < 0.95 && (!trou || Math.min(...m) > rho + 0.05)) champ.push(p);
  }
  return (
    <div className="space-y-3">
      <Plot xDomain={[-1.6, 1.6]} yDomain={[-1.36, 1.36]} width={520} height={442} padding={4} grid={false} ariaLabel={trou ? `Couronne plate de rayons ${f2(rho)} et 1.` : 'Boule plate de rayon 1.'}>
        <Anneau r={trou ? rho : 0} />
        {champ.map((p) => <Arrow key={p.join()} a={p} b={[p[0] + 0.13, p[1] + 0.075]} color={OBJET} width={1.5} />)}
        <Circle c={[0, 0]} r={1} color={BORD} width={3.6} />
        {Array.from({ length: 8 }, (_, j) => {
          const [a, b] = normale(1, (Math.PI * (2 * j + 1)) / 8, 1, 0.26);
          return <Arrow key={j} a={a} b={b} color={RESULTAT} width={2.4} />;
        })}
        {trou && (
          <>
            <Circle c={[0, 0]} r={rho} color={FAUX} width={3.6} />
            {Array.from({ length: 6 }, (_, j) => {
              const [a, b] = normale(rho, (Math.PI * (2 * j + 1)) / 6, -1, Math.min(0.24, 0.62 * rho));
              return <Arrow key={j} a={a} b={b} color={RESULTAT} width={2.4} />;
            })}
          </>
        )}
        <Label x={1.2} y={0.5} text="N" size={17} color={RESULTAT} />
        <Label x={-1.06} y={-1.02} text="H = 2" anchor="end" size={16} color={BORD} />
      </Plot>
      <Reglage label="Rayon $\rho$ du trou" value={rho} min={0} max={0.8} step={0.05} onChange={setRho} format={(v) => f2(v)} />
      <Nombres
        items={[
          { nom: '$H$ sur le grand bord', valeur: '$2$', color: BORD },
          { nom: '$H$ sur le petit bord', valeur: trou ? `$${n2(-2 / rho)}$` : 'pas de petit bord', color: FAUX, faux: trou },
          { nom: '$2\\lambda$ du grand bord', valeur: '$2$' },
        ]}
      />
      {trou ? (
        <Verdict genre="neutre">{'Sur le petit bord, sortir du domaine, c’est aller vers le centre : $H=-\\frac2\\rho<0$. L’hypothèse $\\beta>0$ est fausse, donc le théorème ne s’applique pas. Il n’est pas contredit.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'Le trou est bouché : c’est la boule plate. Un seul bord, $H=2=2\\lambda$, un spineur parallèle : l’égalité a lieu.'}</Verdict>
      )}
    </div>
  );
}
