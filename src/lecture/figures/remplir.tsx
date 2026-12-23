/**
 * Remplir un cercle de longueur 2π par un disque de courbure constante. C'est la version en
 * dimension 2 de la question de l'article, où tout se calcule : H = √(1 − κ), avec R = 2κ.
 */
import { useMemo, useState } from 'react';
import { f2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3, type V3 } from '@/atlas-interactif/kit3d';
import { courbureDuBord, profilDuDisque } from '../calculs';
import { BORD, FAUX, HAUTEUR, Jauge, n2, Nombres, OBJET, Reglage, Toile3D, Verdict } from '../kit';

const PLIS = 5;

export default function Remplir() {
  const [k, setK] = useState(0.6);
  const p = useMemo(() => profilDuDisque(k, PLIS), [k]);
  const H = courbureDuBord(k);
  const N = p.length - 1;
  const point = (i: number, th: number): V3 => {
    const c = p[Math.min(N, Math.max(0, Math.round(i)))]!;
    return [c.f * Math.cos(th), c.f * Math.sin(th), c.z + c.a * Math.cos(PLIS * th)];
  };
  const cercle = (i: number, n = 180) => Array.from({ length: n + 1 }, (_, j) => point(i, (2 * Math.PI * j) / n));
  const color = k < -1e-9 ? FAUX : OBJET;
  return (
    <div className="space-y-3">
      <Toile3D label={`Disque dont le bord a pour longueur 2π ; courbure scalaire ${f2(2 * k)}.`} hauteur={HAUTEUR} camera={[1.9, -2.5, 1.9]} etroit={1.2}>
        <ParamSurface f={point} u={[0, N, N]} v={[0, 2 * Math.PI, 120]} color={color} opacity={0.72} deps={[p, color]} />
        {[15, 30, 45].map((i) => <Polyline3 key={i} points={cercle(i)} color={color} width={1} />)}
        {Array.from({ length: 12 }, (_, j) => <Polyline3 key={`r${j}`} points={p.map((_, i) => point(i, (Math.PI * j) / 6))} color={color} width={0.8} />)}
        <Polyline3 points={cercle(N)} color={BORD} width={3.4} />
      </Toile3D>
      <Reglage label="Courbure scalaire $R$ de l’intérieur" value={2 * k} min={-5} max={1.9} step={0.05} onChange={(v) => setK(v / 2)} format={(v) => f2(v)} />
      <Jauge max={2} valeur={H} borne={1} nom="H" nomBorne="2λ" />
      <Nombres items={[{ nom: 'Longueur du bord', valeur: '$2\\pi$', color: BORD }, { nom: 'Valeur propre $\\lambda$ du bord', valeur: '$\\frac12$' }, { nom: 'Courbure $H$ du bord', valeur: `$${n2(H)}$` }]} />
      {k < -1e-9 ? (
        <Verdict genre="faux">{'$R<0$ : la condition est violée, et $H$ dépasse $2\\lambda$. Il y a trop de surface pour ce bord : elle se plisse.'}</Verdict>
      ) : k < 1e-9 ? (
        <Verdict genre="ok">{'$R=0$ : le disque plat atteint la borne, $H=2\\lambda=1$.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'$R>0$ : l’intérieur se bombe, et $H$ reste sous $2\\lambda=1$.'}</Verdict>
      )}
    </div>
  );
}
