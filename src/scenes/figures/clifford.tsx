/**
 * Deux miroirs. Le miroir d'angle m a pour normale a = (−sin m, cos m) ; la réflexion est
 * x ↦ a·x·a dans l'algèbre de Clifford (v² = −|v|²). Deux miroirs séparés de α donnent la
 * rotation d'angle 2α, écrite avec ba = −(cos α + sin α e₁e₂).
 */
import { useState } from 'react';
import { Arc, Arrow, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';
import { reflechir } from '../math';

const RAD = Math.PI / 180;
const deg = (v: number) => `${Math.round(v)}°`;
/** Lettre F, posée loin de l'origine : on voit tout de suite si elle est à l'envers. */
const F: P2[] = ([[0, 0], [0, 1.15], [0.72, 1.15], [0.72, 0.93], [0.25, 0.93], [0.25, 0.68], [0.58, 0.68], [0.58, 0.46], [0.25, 0.46], [0.25, 0]] as P2[]).map(([x, y]) => [x + 1.45, y - 1.35]);

export default function Clifford() {
  const [m, setM] = useState(5);
  const [alpha, setAlpha] = useState(30);
  const [s, setS] = useState(0);
  const put = (a: number, b: number, c: number) => () => {
    setM(a);
    setAlpha(b);
    setS(c);
  };
  const m1 = m * RAD;
  const m2 = (m + alpha) * RAD;
  const premiere = F.map((p) => reflechir(p, m1, Math.min(1, s)));
  const seconde = F.map((p) => reflechir(reflechir(p, m1), m2, Math.max(0, s - 1)));
  const fini = s >= 1.985;
  // Le bout nommé s'arrête avant le bord du cadre, pour laisser la place de son nom.
  const miroir = (a: number): [P2, P2] => {
    const bout = Math.min(2.5, 2.05 / Math.max(1e-9, Math.abs(Math.sin(a))));
    return [[-2.9 * Math.cos(a), -2.9 * Math.sin(a)], [bout * Math.cos(a), bout * Math.sin(a)]];
  };
  const nom = (P: P2, text: string) => {
    const cote = Math.abs(P[0]) < 0.8 ? 0 : Math.sign(P[0]);
    return <Label x={P[0]} y={P[1]} text={text} dx={8 * cote} dy={cote ? 4 : P[1] > 0 ? -8 : 17} anchor={cote === 0 ? 'middle' : cote > 0 ? 'start' : 'end'} color="var(--text-2)" />;
  };
  const [A1, A2] = miroir(m1);
  const [B1, B2] = miroir(m2);
  const n1: P2 = [-0.75 * Math.sin(m1), 0.75 * Math.cos(m1)];
  const n2: P2 = [-0.75 * Math.sin(m2), 0.75 * Math.cos(m2)];
  const c0 = Math.atan2(-0.8, 1.75);

  const appliquer = <Reglage label="Appliquer les deux miroirs" value={s} min={0} max={2} step={0.01} onChange={setS} format={(v) => (v < 0.01 ? 'aucun' : v < 1.01 ? 'le premier' : 'les deux')} duree={3600} />;
  const ecarter = (max: number) => <Reglage label="Angle entre les miroirs" value={alpha} min={0} max={max} step={1} onChange={setAlpha} format={deg} jouer={max > 180} duree={4200} />;
  const ensemble = <Reglage label="Tourner les deux miroirs ensemble" value={m} min={0} max={180} step={1} onChange={setM} format={deg} duree={3600} />;
  const p = -Math.cos(alpha * RAD);
  const q = -Math.sin(alpha * RAD);

  return (
    <GuidedScene
      id="clifford"
      figure={
        <Cadre>
          <Plot xDomain={[-3.6, 3.6]} yDomain={[-2.5, 2.5]} width={760} height={540} padding={10} grid={false} ariaLabel={`Une lettre F et ses images par deux miroirs séparés de ${Math.round(alpha)} degrés.`}>
            <Segment a={A1} b={A2} color={AIDE} width={2.4} />
            <Segment a={B1} b={B2} color={BORD} width={2.4} />
            {nom(A2, 'miroir 1')}
            {alpha > 3 && nom(B2, 'miroir 2')}
            <Arrow a={[0, 0]} b={n1} color={AIDE} width={2} />
            <Arrow a={[0, 0]} b={n2} color={BORD} width={2} />
            <Label x={n1[0]} y={n1[1]} text="a" dx={-14} dy={-4} italic size={15} />
            <Label x={n2[0]} y={n2[1]} text="b" dx={-15} dy={2} italic size={15} />
            {alpha > 3 && <Arc c={[0, 0]} r={1.05} a0={m1} a1={m2} color="var(--text-3)" width={1.6} />}
            {alpha > 3 && <Label x={1.25 * Math.cos((m1 + m2) / 2)} y={1.25 * Math.sin((m1 + m2) / 2)} text="α" italic size={16} dy={5} anchor="middle" />}
            <Poly points={F} fill={OBJET} stroke={OBJET} opacity={0.55} width={2} />
            {s > 0.02 && <Poly points={premiere} fill={AIDE} stroke={AIDE} opacity={fini ? 0.12 : 0.4} width={fini ? 1.2 : 2} dash={fini ? '4 4' : undefined} />}
            {s > 1.02 && <Poly points={seconde} fill={RESULTAT} stroke={RESULTAT} opacity={0.55} width={2} />}
            {fini && alpha > 2 && alpha < 178 && <Arc c={[0, 0]} r={2.42} a0={c0} a1={c0 + 2 * alpha * RAD} color={RESULTAT} width={2.4} arrow />}
          </Plot>
        </Cadre>
      }
      readings={[
        { label: 'Angle des miroirs $\\alpha$', value: deg(alpha), status: 'exact' },
        ...(fini ? [{ label: 'Angle de la rotation', value: deg((2 * alpha) % 360), status: 'exact' as const }] : []),
        ...(alpha > 90 || fini ? [{ label: 'Produit $ba$', value: `$${f2(p)}${q < -0.004 ? '-' : '+'}${f2(Math.abs(q))}\\,e_1e_2$`, status: 'exact' as const }] : []),
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Une autre réflexion', 'Une rotation', 'Toujours l’identité'],
          ok: 1,
          why: 'La première réflexion renverse la figure, la seconde la remet à l’endroit : il reste une rotation, d’angle double de celui des miroirs.',
        },
        {
          kind: 'geste',
          ask: 'Applique le premier miroir, puis le second.',
          enter: put(5, 30, 0),
          controls: appliquer,
          done: fini,
          seen: 'Après un miroir, le F est à l’envers. Après deux, il est de nouveau à l’endroit, mais tourné.',
        },
        {
          kind: 'geste',
          ask: 'Règle l’angle entre les miroirs pour obtenir un quart de tour.',
          enter: put(5, 30, 2),
          controls: ecarter(90),
          done: Math.abs(alpha - 45) <= 1,
          seen: 'Il faut 45°. L’angle de la rotation est toujours le double de l’angle des miroirs.',
        },
        {
          kind: 'geste',
          ask: 'Tourne les deux miroirs ensemble. Que devient le F orange ?',
          enter: put(5, 45, 2),
          controls: ensemble,
          done: Math.abs(m - 5) >= 40,
          seen: 'Il ne bouge pas. Seul l’angle entre les miroirs compte, pas leur position.',
        },
        {
          kind: 'geste',
          ask: 'Fais tourner le second miroir d’un demi-tour de plus, jusqu’à 225°.',
          enter: put(5, 45, 2),
          controls: ecarter(225),
          done: alpha >= 224,
          seen: 'C’est le même miroir, donc la même rotation. Mais sa normale $b$ s’est retournée, et le produit $ba$ a changé de signe.',
        },
        {
          kind: 'formule',
          enter: put(5, 45, 2),
          intro: 'Dans l’algèbre de Clifford on multiplie les vecteurs, avec la seule règle $v^2=-|v|^2$. Les deux miroirs deviennent un produit :',
          formula: `${col(OBJET, 'x')}\\;\\longmapsto\\;(${col(BORD, 'b')}${col(AIDE, 'a')})\\,${col(OBJET, 'x')}\\,(${col(BORD, 'b')}${col(AIDE, 'a')})^{-1}`,
          legend: [
            { color: OBJET, text: 'Le vecteur qu’on transforme.' },
            { color: AIDE, text: 'La normale du premier miroir.' },
            { color: BORD, text: 'La normale du second. On a $ba=-(\\cos\\alpha+\\sin\\alpha\\,e_1e_2)$ : l’angle simple $\\alpha$, pour une rotation d’angle $2\\alpha$.' },
            { color: RESULTAT, text: '$ba$ et $-ba$ donnent la même rotation : deux éléments du groupe spin pour une seule rotation.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Le résultat « Clifford » démontre ces règles à partir de la seule relation $v^2=-|v|^2$, puis construit des matrices qui la réalisent : ce sont elles qui agissent sur les spineurs.',
          limits: 'La figure est dans le plan. Dire que toute rotation de $\\mathbb R^n$ est un produit d’un nombre pair de réflexions est un théorème à part (Cartan–Dieudonné), non démontré ici.',
        },
      ]}
      libre={
        <>
          {appliquer}
          {ecarter(360)}
          {ensemble}
        </>
      }
    />
  );
}
