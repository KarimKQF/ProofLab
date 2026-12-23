/**
 * Ce que le théorème 1 exclut quand le bord est une sphère ronde de rayon r, en dimension 3 :
 * λ = 1/r, donc un remplissage impose √(H² − P²) ≤ 2/r.
 */
import { useState } from 'react';
import { C, DraggablePoint, f2, Fenetre, Label, Plot, Poly, Segment, Curve, type P2 } from '@/atlas-interactif/kit2d';
import { AIDE, BORD, FAUX, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';

const PM = 3;
const HM = 4;

export default function Region() {
  const [r, setR] = useState(1);
  const [[P, H], setPoint] = useState<P2>([0.8, 1.4]);
  const m = 2 / r;
  const hyperbole: P2[] = Array.from({ length: 121 }, (_, i) => {
    const p = -PM + (2 * PM * i) / 120;
    return [p, Math.hypot(p, m)];
  });
  const carre = H * H - P * P;
  const norme = Math.sqrt(Math.max(0, carre));
  const piege = H <= Math.abs(P) + 1e-9;
  const exclu = !piege && norme > m + 1e-6;
  const color = piege ? '#8d99ab' : exclu ? FAUX : AIDE;
  return (
    <div className="space-y-3">
      <Plot xDomain={[-PM, PM]} yDomain={[-0.35, HM + 0.32]} width={620} height={450} padding={14} grid={false} ariaLabel={`Point P = ${f2(P)}, H = ${f2(H)}. ${piege ? 'Bord piégé.' : exclu ? 'Aucun remplissage.' : 'Permis par le théorème.'}`}>
        <Fenetre domain={[-PM, PM, 0, HM]}>
          <Poly points={[[0, 0], [HM, HM], [-HM, HM]]} fill={AIDE} opacity={0.16} />
          <Poly points={[...hyperbole, [PM, HM + 2], [-PM, HM + 2]]} fill={FAUX} opacity={0.2} />
          <Curve points={hyperbole} color={FAUX} width={2.6} />
          <Segment a={[0, 0]} b={[HM, HM]} color={BORD} width={2} />
          <Segment a={[0, 0]} b={[-HM, HM]} color={BORD} width={2} />
        </Fenetre>
        <Segment a={[-PM, 0]} b={[PM, 0]} color="var(--line-strong)" />
        <Segment a={[0, 0]} b={[0, HM]} color="var(--line-strong)" />
        {m < HM - 0.55 && <Label x={0} y={(m + HM) / 2 + 0.1} text="aucun remplissage" anchor="middle" dy={5} size={15} halo />}
        {m > 0.75 && <Label x={0} y={Math.min(m, HM) * 0.55} text="pas exclu" anchor="middle" dy={5} size={15} halo />}
        <Label x={PM} y={0.55} text="piégé" anchor="end" size={15} color="var(--text-2)" />
        <Label x={-PM} y={0.55} text="piégé" size={15} color="var(--text-2)" />
        <Label x={PM} y={0} text="P" anchor="end" dy={18} size={16} color="var(--text-2)" />
        <Label x={0} y={HM} text="H" anchor="middle" dy={-7} size={16} color="var(--text-2)" />
        <DraggablePoint x={P} y={H} onChange={(x, y) => setPoint([Math.round(x * 20) / 20, Math.round(y * 20) / 20])} name="Point (P, H)" color={color} bounds={[-2.9, 2.9, 0.05, 3.9]} step={0.05} r={9} />
      </Plot>
      <Reglage label="Rayon $r$ du bord" value={r} min={0.55} max={3} step={0.05} onChange={setR} format={(v) => f2(v)} />
      <Nombres
        items={[
          { nom: 'Valeur propre $\\lambda=\\frac1r$', valeur: `$${n2(1 / r)}$`, color: OBJET },
          { nom: '$|\\mathcal H|=\\sqrt{H^2-P^2}$', valeur: piege ? 'non défini' : `$${n2(norme)}$`, color: RESULTAT },
          { nom: '$\\frac12|\\mathcal H|$', valeur: piege ? '·' : `$${n2(norme / 2)}$`, color: C.orange, faux: exclu },
        ]}
      />
      {piege ? (
        <Verdict genre="neutre">{'$H\\le|P|$ : le bord est piégé. Le théorème ne parle pas de ces données.'}</Verdict>
      ) : exclu ? (
        <Verdict genre="faux">{`$\\frac12|\\mathcal H|=${n2(norme / 2)}>\\lambda=${n2(1 / r)}$ : aucun remplissage ne vérifie la condition dominante.`}</Verdict>
      ) : Math.abs(norme - m) < 0.02 ? (
        <Verdict genre="ok">{'Presque l’égalité : un remplissage qui l’atteint se place dans l’espace-temps de Minkowski.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'Le théorème n’exclut pas ces données. Il ne dit pas pour autant qu’un remplissage existe.'}</Verdict>
      )}
    </div>
  );
}
