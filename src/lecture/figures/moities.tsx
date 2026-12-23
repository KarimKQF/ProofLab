/**
 * Les deux moitiés d'un spineur, dans le plan engendré par P⁺Φ et P⁻Φ, où Φ est un vecteur propre.
 * L'opérateur du bord, divisé par λ, y échange les deux axes ; s change le signe de la seconde moitié.
 */
import { useState } from 'react';
import { Arrow, Choice, Circle, DragOnCurve, Label, MathText, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { AIDE, BORD, GRIS, n2, Nombres, OBJET, RESULTAT, Verdict } from '../kit';

type Operateur = 'rien' | 'dirac' | 's';
const sur = (t: number): P2 => [Math.cos(t), Math.sin(t)];
const HUITIEME = Math.PI / 4;
/** Les huit directions qui comptent attirent un peu le point. */
const aimanter = (t: number): number => {
  const k = Math.round(t / HUITIEME) * HUITIEME;
  return Math.abs(t - k) < 0.05 ? k : t;
};

export default function Moities() {
  const [t, setT] = useState(0.42);
  const [op, setOp] = useState<Operateur>('rien');
  const [x, y] = sur(t);
  const image: P2 | null = op === 'dirac' ? [y, x] : op === 's' ? [x, -y] : null;
  const propre = Math.abs(x - y) < 0.02 ? 1 : Math.abs(x + y) < 0.02 ? -1 : 0;
  const verdict =
    propre === 1
      ? '$\\psi$ est sur la diagonale : $\\mathcal D^\\Sigma\\psi=\\lambda\\psi$. Ses deux moitiés ont la même norme.'
      : propre === -1
        ? '$\\psi$ est sur l’autre diagonale : $\\mathcal D^\\Sigma\\psi=-\\lambda\\psi$. Une valeur propre vient toujours avec son opposée.'
        : Math.abs(y) < 0.02
          ? '$\\psi$ est tout entier dans la première moitié. $\\mathcal D^\\Sigma\\psi$ est tout entier dans l’autre.'
          : Math.abs(x) < 0.02
            ? '$\\psi$ est tout entier dans la seconde moitié. $\\mathcal D^\\Sigma\\psi$ est tout entier dans l’autre.'
            : op === 'dirac'
              ? 'Les deux moitiés ont échangé leurs tailles. Mets $\\psi$ sur une diagonale : il devient un vecteur propre.'
              : op === 's'
                ? '$s$ garde $P^+\\psi$ et change le signe de $P^-\\psi$. Il envoie une diagonale sur l’autre : c’est pour cela que le spectre est symétrique.'
                : 'Les deux moitiés sont orthogonales : $\\|\\psi\\|^2=\\|P^+\\psi\\|^2+\\|P^-\\psi\\|^2$.';
  return (
    <div className="space-y-3">
      <Plot xDomain={[-1.55, 1.55]} yDomain={[-1.3, 1.3]} width={560} height={470} padding={6} grid={false} ariaLabel={`Un spineur et ses deux moitiés : ${n2(x)} et ${n2(y)}.`}>
        <Segment a={[-1.4, 0]} b={[1.4, 0]} color="var(--line-strong)" />
        <Segment a={[0, -1.22]} b={[0, 1.22]} color="var(--line-strong)" />
        <Segment a={[-0.9, -0.9]} b={[0.9, 0.9]} color={GRIS} dash="5 5" width={1.4} />
        <Segment a={[-0.9, 0.9]} b={[0.9, -0.9]} color={GRIS} dash="5 5" width={1.4} />
        <Circle c={[0, 0]} r={1} color="var(--line-strong)" />
        <Label x={0.93} y={0.93} text="𝒟 = λ" size={14} color="var(--text-2)" />
        <Label x={0.93} y={-0.93} text="𝒟 = −λ" dy={12} size={14} color="var(--text-2)" />
        <Label x={1.52} y={0} text="P⁺" anchor="end" dy={-9} size={16} color={AIDE} />
        <Label x={0} y={1.24} text="P⁻" dx={9} dy={8} size={16} color={BORD} />
        <Segment a={[x, y]} b={[x, 0]} color="var(--text-3)" dash="3 4" width={1.2} />
        <Segment a={[x, y]} b={[0, y]} color="var(--text-3)" dash="3 4" width={1.2} />
        {Math.abs(x) > 0.02 && <Segment a={[0, 0]} b={[x, 0]} color={AIDE} width={6} />}
        {Math.abs(y) > 0.02 && <Segment a={[0, 0]} b={[0, y]} color={BORD} width={6} />}
        {image && <Arrow a={[0, 0]} b={[0.985 * image[0], 0.985 * image[1]]} color={RESULTAT} width={3} />}
        <Arrow a={[0, 0]} b={[0.96 * x, 0.96 * y]} color={OBJET} width={3} />
        <DragOnCurve curve={sur} s={t} range={[-Math.PI, Math.PI]} onChange={(v) => setT(aimanter(v))} name="Direction du spineur" color={OBJET} label="ψ" r={8} step={Math.PI / 36} wrap />
      </Plot>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Choice<Operateur>
          name="Opérateur appliqué"
          options={[
            { id: 'rien', label: '$\\psi$ seul' },
            { id: 'dirac', label: 'Appliquer $\\mathcal D^\\Sigma$' },
            { id: 's', label: 'Appliquer $s$' },
          ]}
          value={op}
          onChange={setOp}
        />
        {op === 'dirac' && <p className="text-[13px] text-text-2"><MathText text={'La flèche orange est $\\frac1\\lambda\\mathcal D^\\Sigma\\psi$.'} /></p>}
      </div>
      <Nombres
        items={[
          { nom: '$\\|P^+\\psi\\|^2$', valeur: `$${n2(x * x)}$`, color: AIDE },
          { nom: '$\\|P^-\\psi\\|^2$', valeur: `$${n2(y * y)}$`, color: BORD },
          { nom: '$\\|\\psi\\|^2$', valeur: '$1$', color: OBJET },
        ]}
      />
      <Verdict genre={propre ? 'ok' : 'neutre'}>{verdict}</Verdict>
    </div>
  );
}
