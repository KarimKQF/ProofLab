/**
 * β en fonction de la pente s du graphe au bord : β(s) = √(1 + s²) H − sP. Son minimum est
 * exactement |ℋ| = √(H² − P²), atteint pour s = P/√(H² − P²). Ici H = 2.
 */
import { useState } from 'react';
import { ClippedCurve, DragOnCurve, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { betaDeLaPente, penteOptimale } from '../calculs';
import { BORD, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';

const H = 2;
const [S0, S1] = [-2.5, 2.5];
const YM = 6.4;

export default function Pente() {
  const [s, setS] = useState(-1.1);
  const [P, setP] = useState(1.2);
  const courbe = (x: number): P2 => [x, betaDeLaPente(H, P, x)];
  const beta = betaDeLaPente(H, P, s);
  const norme = Math.sqrt(H * H - P * P);
  const mieux = penteOptimale(H, P);
  const atteint = beta - norme < 0.004;
  return (
    <div className="space-y-3">
      <Plot xDomain={[S0, S1]} yDomain={[-0.5, YM]} width={660} height={380} padding={14} grid={false} ariaLabel={`Pour s = ${f2(s)}, β = ${f2(beta)} et |ℋ| = ${f2(norme)}.`}>
        <Segment a={[S0, 0]} b={[S1, 0]} color="var(--line-strong)" width={2} />
        <Segment a={[0, 0]} b={[0, YM]} color="var(--line-strong)" />
        <Segment a={[S0, norme]} b={[S1, norme]} color={BORD} width={2.4} dash="6 5" />
        <ClippedCurve points={Array.from({ length: 201 }, (_, i) => courbe(S0 + ((S1 - S0) * i) / 200))} domain={[S0, S1, 0, YM]} color={OBJET} width={3} />
        <Segment a={[s, norme]} b={[s, beta]} color={RESULTAT} width={4} />
        {mieux > S0 && mieux < S1 && <Dot x={mieux} y={norme} r={5.5} color={BORD} />}
        <Label x={P >= 0 ? S0 : S1} y={norme} text="|ℋ|" anchor={P >= 0 ? 'start' : 'end'} dx={P >= 0 ? 4 : -4} dy={19} size={16} color={BORD} />
        <Label x={S1} y={0} text="pente s" anchor="end" dy={19} size={15} color="var(--text-2)" />
        <Label x={0} y={YM} text="β" dx={9} dy={13} size={18} color={OBJET} />
        <DragOnCurve curve={courbe} s={s} range={[S0, S1]} onChange={(v) => setS(Math.abs(v - mieux) < 0.05 ? mieux : v)} name="Pente s du graphe" color={RESULTAT} r={8} step={0.05} />
      </Plot>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <Reglage label="Pente $s$ au bord" value={s} min={S0} max={S1} step={0.02} onChange={setS} format={(v) => f2(v)} />
        <Reglage label="Trace $P$ (avec $H=2$)" value={P} min={-1.8} max={1.8} step={0.1} onChange={setP} format={(v) => f2(v)} jouer={false} />
      </div>
      <Nombres
        items={[
          { nom: '$\\beta=\\sqrt{1+s^2}\\,H-sP$', valeur: `$${n2(beta)}$`, color: RESULTAT },
          { nom: '$|\\mathcal H|=\\sqrt{H^2-P^2}$', valeur: `$${n2(norme)}$`, color: BORD },
          { nom: 'Pente du minimum', valeur: `$${n2(mieux)}$` },
        ]}
      />
      {atteint ? (
        <Verdict genre="ok">{'C’est le minimum : $\\beta=|\\mathcal H|$. Pour toute autre pente, $\\beta$ est plus grand.'}</Verdict>
      ) : (
        <Verdict genre="neutre">{`$\\beta$ dépasse $|\\mathcal H|$ de $${n2(beta - norme)}$. Le graphe choisit sa pente tout seul : l’inégalité vaut pour toutes.`}</Verdict>
      )}
    </div>
  );
}
