/**
 * La formule de Reilly sur le disque unité, pour les spineurs harmoniques ψ = z^k :
 *   intérieur ∫|∇ψ|² = 2πk,   bord (λ − H/2)∫|ψ|² = (k + ½ − ½)·2π = 2πk.
 * Les deux plateaux sont égaux pour chaque k. Pour un λ hypothétique, le plateau du bord vaut
 * (λ − H/2)·2π : il est négatif dès que λ < H/2, alors que l'intérieur est une somme de carrés.
 */
import { useState } from 'react';
import { Arrow, Circle, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { BORD, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';
import { TAU } from '../math';

const MAXV = 6 * TAU;

/** Une balance : l'inclinaison suit la différence, les barres donnent les deux valeurs. */
function Balance({ interieur, bord, impossible }: { interieur: number; bord: number; impossible: boolean }) {
  const pente = Math.max(-0.34, Math.min(0.34, (interieur - bord) * 0.5));
  const L: P2 = [-2.1, 2.55 - 2.1 * pente];
  const R: P2 = [2.1, 2.55 + 2.1 * pente];
  const h = (v: number) => (Math.abs(v) / MAXV) * 2.1;
  const plateau = ([x, y]: P2, v: number, color: string, nom: string, val: string) => {
    const fond = y - 1.65;
    const neg = v < -1e-9;
    const top = neg ? fond - Math.max(h(v), 0.12) : fond + h(v);
    return (
      <g>
        <Segment a={[x, y]} b={[x - 0.75, fond]} color="var(--line-strong)" width={1.2} />
        <Segment a={[x, y]} b={[x + 0.75, fond]} color="var(--line-strong)" width={1.2} />
        {Math.abs(v) > 1e-9 && <Poly points={[[x - 0.5, fond], [x + 0.5, fond], [x + 0.5, top], [x - 0.5, top]]} fill={neg ? RESULTAT : color} opacity={0.8} />}
        <Segment a={[x - 0.95, fond]} b={[x + 0.95, fond]} color="var(--text-2)" width={3} />
        <Label x={x} y={fond} text={val} anchor="middle" dy={neg ? 32 : 19} size={15} />
        <Label x={x} y={-0.55} text={nom} anchor="middle" size={13} color="var(--text-2)" />
      </g>
    );
  };
  return (
    <Plot xDomain={[-3.4, 3.4]} yDomain={[-0.8, 3.4]} width={400} height={400} padding={6} grid={false} ariaLabel={`Balance : intérieur ${f2(interieur)}, bord ${f2(bord)}.${impossible ? ' Équilibre impossible.' : ''}`}>
      <Segment a={[0, -0.1]} b={[0, 2.55]} color="var(--text-3)" width={4} />
      <Segment a={[-0.7, -0.1]} b={[0.7, -0.1]} color="var(--text-3)" width={4} />
      <Segment a={L} b={R} color="var(--text-2)" width={4} />
      {plateau(L, interieur, OBJET, 'intérieur', impossible ? '≥ 0' : f2(interieur))}
      {plateau(R, bord, BORD, 'bord', f2(bord))}
      {impossible && <Label x={0} y={3.12} text="équilibre impossible" anchor="middle" size={15} color="var(--st-invalid)" />}
    </Plot>
  );
}

export default function BalanceReilly() {
  const [k, setK] = useState(1);
  const [essai, setEssai] = useState<number | null>(null);
  const put = (a: number, e: number | null = null) => () => {
    setK(a);
    setEssai(e);
  };
  const lam = essai ?? k + 0.5;
  const bord = (lam - 0.5) * TAU;
  const interieur = essai === null ? k * TAU : Math.max(0, bord);
  const impossible = bord < -1e-6;
  const pts: P2[] = [];
  for (const [r, n] of [[0.3, 6], [0.62, 12], [0.95, 20]] as const) for (let i = 0; i < n; i++) pts.push([r * Math.cos((TAU * i) / n), r * Math.sin((TAU * i) / n)]);

  const monter = <Reglage label="Entier k du spineur $z^k$" value={k} min={0} max={5} step={1} onChange={(v) => setK(Math.round(v))} format={(v) => String(Math.round(v))} jouer={false} />;
  const essayer = <Reglage label="Premier niveau du bord, supposé" value={essai ?? 1} min={0} max={2} step={0.05} onChange={setEssai} format={(v) => f2(v)} jouer={false} />;

  return (
    <GuidedScene
      id="balance-reilly"
      figure={
        <div className="grid gap-3 md:grid-cols-2">
          <Cadre titre={essai === null ? 'Le spineur dans le disque' : 'Un disque dont on suppose le premier niveau'}>
            <Plot xDomain={[-1.45, 1.45]} yDomain={[-1.6, 1.3]} width={400} height={400} padding={6} grid={false} ariaLabel={essai === null ? `Spineur z puissance ${k} dans le disque unité.` : 'Disque unité.'}>
              <Circle c={[0, 0]} r={1} color="none" fill={OBJET} />
              {essai === null &&
                pts.map(([x, y]) => {
                  const r = Math.hypot(x, y);
                  const a = Math.atan2(y, x);
                  const m = 0.06 + 0.24 * r ** k;
                  return <Arrow key={`${x},${y}`} a={[x, y]} b={[x + m * Math.cos(k * a), y + m * Math.sin(k * a)]} color={r > 0.9 ? BORD : OBJET} width={r > 0.9 ? 2.4 : 1.8} />;
                })}
              <Circle c={[0, 0]} r={1} color={BORD} width={3} />
              <Label x={0} y={-1.49} text={essai === null ? 'bord de courbure moyenne H = 1' : `λ supposé : ${f2(lam)}`} anchor="middle" color="var(--text-2)" />
            </Plot>
          </Cadre>
          <Cadre titre="Les deux côtés de la formule">
            <Balance interieur={interieur} bord={bord} impossible={impossible} />
          </Cadre>
        </div>
      }
      readings={[
        { label: 'Niveau $\\lambda$ du bord', value: `$${f2(lam)}$`, status: 'exact' },
        { label: 'Moitié de la courbure moyenne', value: '$H/2=0{,}5$', status: 'exact' },
      ]}
      note="Les flèches les plus courtes sont allongées pour rester visibles ; les deux valeurs de la balance sont exactes."
      steps={[
        {
          kind: 'predire',
          choices: ['Non, le bord est indépendant', 'Oui : son premier niveau ne peut pas descendre sous $H/2$', 'Oui : son premier niveau est toujours nul'],
          ok: 1,
          why: 'La formule de Reilly relie les deux. L’intérieur est une somme de carrés, donc positif : cela interdit au bord les niveaux plus petits que $H/2$.',
        },
        {
          kind: 'geste',
          ask: 'Augmente k : le spineur tourne de plus en plus vite.',
          enter: put(1),
          controls: monter,
          done: k >= 4,
          seen: 'Les deux plateaux se remplissent ensemble. Ce que le spineur varie à l’intérieur se lit entièrement au bord.',
        },
        {
          kind: 'geste',
          ask: 'Prends k = 0 : un spineur constant.',
          enter: put(3),
          controls: monter,
          done: k === 0,
          seen: 'Les deux plateaux sont vides. Le niveau du bord vaut alors $\\tfrac12$, exactement $H/2$ : c’est le cas d’égalité.',
        },
        {
          kind: 'geste',
          ask: 'Suppose que le premier niveau du bord soit plus petit que $H/2$.',
          enter: put(0, 1.2),
          controls: essayer,
          done: essai !== null && essai < 0.46,
          seen: 'Le côté du bord devient négatif. L’intérieur ne peut pas suivre : il est une somme de carrés. Un tel niveau n’existe pas.',
        },
        {
          kind: 'formule',
          enter: put(2),
          intro: 'Pour un spineur harmonique ($D\\psi=0$) :',
          formula: `${col(OBJET, '\\int_{\\Omega}|\\nabla\\psi|^2+\\tfrac{R}{4}|\\psi|^2')}=${col(BORD, '\\int_{\\Sigma}\\langle\\mathcal D\\psi,\\psi\\rangle-\\tfrac{H}{2}|\\psi|^2')}`,
          legend: [
            { color: OBJET, text: 'L’intérieur : positif dès que la courbure scalaire $R$ est positive ou nulle.' },
            { color: BORD, text: 'Le bord : l’opérateur de Dirac du bord $\\mathcal D$, et la courbure moyenne $H$ (somme des courbures principales).' },
            { color: RESULTAT, text: 'Si $\\mathcal D\\psi=\\lambda\\psi$ au bord, avec $H$ constante, on lit tout de suite $\\lambda\\ge H/2$.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Le premier résultat lié démontre l’égalité, à partir de la formule de Lichnerowicz et d’une intégration par parties. Le second en tire la borne sur le premier niveau.',
          limits: 'Sur le disque, on connaît les spineurs $z^k$ : tout se calcule. Pour un domaine quelconque il faut d’abord trouver un spineur harmonique qui prolonge le bord, et c’est là que servent l’hypothèse $H>0$ et la condition sur la moitié du spineur.',
        },
      ]}
      libre={
        <>
          {monter}
          <div className="border-t border-line pt-3">{essayer}</div>
          {essai !== null && (
            <button type="button" className="cursor-pointer text-[13px] text-text-2 underline hover:text-text" onClick={() => setEssai(null)}>
              Revenir aux vrais spineurs
            </button>
          )}
        </>
      }
    />
  );
}
