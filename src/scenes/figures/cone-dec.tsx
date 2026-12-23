/**
 * Le cône de la condition dominante. La matrice [[μ, |J|], [|J|, μ]] a pour valeurs propres
 * μ + |J| et μ − |J|, dans les directions diagonales. Elle est positive si et seulement si
 * μ ≥ |J| : le point (|J|, μ) est dans le cône.
 */
import { useState } from 'react';
import { Curve, Dot, DraggablePoint, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';

export default function ConeDec() {
  const [mu, setMu] = useState(1.4);
  const [j, setJ] = useState(0.5);
  const put = (a: number, b: number) => () => {
    setMu(a);
    setJ(b);
  };
  const bas = mu - j;
  const haut = mu + j;
  const dedans = bas >= -1e-9;
  const courbe = Array.from({ length: 181 }, (_, a) => [a, mu + j * Math.sin((2 * a * Math.PI) / 180)] as P2);
  // Portion négative de la courbe, coloriée sous l'axe.
  const negatif = courbe.filter(([, y]) => y < 0);

  const rMu = <Reglage label={'Courbure $\\mu$'} value={mu} min={-0.5} max={2} step={0.05} onChange={(v) => setMu(Number(v.toFixed(2)))} format={(v) => f2(v)} jouer={false} />;
  const rJ = <Reglage label="Longueur $|J|$" value={j} min={0} max={2} step={0.05} onChange={(v) => setJ(Number(v.toFixed(2)))} format={(v) => f2(v)} jouer={false} />;
  const deux = (
    <>
      {rMu}
      {rJ}
      <p className="text-[13px] text-text-2">Tu peux aussi faire glisser le point dans le cône.</p>
    </>
  );

  return (
    <GuidedScene
      id="cone-dec"
      figure={
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <Cadre titre="Le couple (|J|, μ)">
            <Plot xDomain={[-0.15, 2.1]} yDomain={[-0.6, 2.15]} width={420} height={440} padding={28} grid={false} ariaLabel={`Point |J| = ${f2(j)}, μ = ${f2(mu)}, ${dedans ? 'dans le cône' : 'hors du cône'}.`}>
              <Poly points={[[0, 0], [2.1, 2.1], [2.1, 2.15], [0, 2.15]]} fill={AIDE} opacity={0.2} />
              <Segment a={[0, 0]} b={[2.1, 0]} color="var(--line-strong)" />
              <Segment a={[0, -0.6]} b={[0, 2.15]} color="var(--line-strong)" />
              <Segment a={[0, 0]} b={[2.1, 2.1]} color={BORD} width={2.4} />
              <Label x={0.32} y={1.95} text="μ ≥ |J|" size={16} />
              <Label x={2.1} y={0} text="|J|" anchor="end" dy={18} size={15} />
              <Label x={0} y={2.15} text="μ" dx={-16} dy={6} size={15} />
              <Segment a={[j, mu]} b={[j, j]} color={dedans ? AIDE : RESULTAT} width={2.4} dash="5 4" />
              <DraggablePoint x={j} y={mu} onChange={(x, y) => { setJ(Math.round(x * 20) / 20); setMu(Math.round(y * 20) / 20); }} name="Point (|J|, μ)" color={dedans ? OBJET : RESULTAT} bounds={[0, 2, -0.5, 2]} step={0.05} r={9} />
            </Plot>
          </Cadre>
          <Cadre titre="Valeur de la matrice dans chaque direction">
            <Plot xDomain={[0, 180]} yDomain={[-2.2, 4]} width={420} height={440} padding={28} grid={false} ariaLabel={`Valeurs entre ${f2(bas)} et ${f2(haut)}.`}>
              <Poly points={[[0, 0], [180, 0], [180, -2.2], [0, -2.2]]} fill={RESULTAT} opacity={0.09} />
              <Segment a={[0, 0]} b={[180, 0]} color="var(--text-3)" width={1.6} />
              <Label x={2} y={-2} text="négatif" color="var(--text-2)" />
              {negatif.length > 1 && <Poly points={[[negatif[0]![0], 0], ...negatif, [negatif[negatif.length - 1]![0], 0]]} fill={RESULTAT} opacity={0.55} />}
              <Curve points={courbe} color={OBJET} width={3} />
              <Dot x={45} y={haut} r={6} color={AIDE} />
              <Label x={45} y={haut} text={`μ + |J| = ${f2(haut)}`} dx={11} dy={-6} />
              <Dot x={135} y={bas} r={6.5} color={dedans ? AIDE : RESULTAT} />
              <Label x={135} y={bas} text={`μ − |J| = ${f2(bas)}`} anchor="middle" dy={24} />
              <Label x={0} y={-2.2} text="0°" dy={16} color="var(--text-3)" />
              <Label x={180} y={-2.2} text="180°" anchor="end" dy={16} color="var(--text-3)" />
            </Plot>
          </Cadre>
        </div>
      }
      readings={[
        { label: 'Plus petite valeur propre', value: `$\\mu-|J|=${f2(bas)}$`, status: 'exact' },
        { label: 'Matrice', value: bas > 1e-9 ? 'définie positive' : dedans ? 'positive, avec une direction nulle' : 'pas positive', status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['$\\mu>0$', '$\\mu\\ge|J|$', '$\\mu\\ge|J|^2$'],
          ok: 1,
          why: 'La plus petite valeur propre est $\\mu-|J|$. Que $\\mu$ soit positif ne suffit pas : $J$ peut creuser une direction négative.',
        },
        {
          kind: 'geste',
          ask: 'Garde μ positif, mais sors du cône.',
          enter: put(1.4, 0.5),
          controls: deux,
          done: mu > 0.04 && bas < -0.09,
          seen: 'Il y a maintenant des directions où la matrice est négative, alors que $\\mu>0$.',
        },
        {
          kind: 'geste',
          ask: 'Pose le point exactement sur le bord du cône.',
          enter: put(0.7, 1.4),
          controls: deux,
          done: Math.abs(bas) < 0.021 && j >= 0.2,
          seen: 'Une seule direction donne zéro, toutes les autres sont positives. C’est sur ce bord que se jouent les cas d’égalité.',
        },
        {
          kind: 'geste',
          ask: 'Reviens dans le cône et annule J.',
          enter: put(1, 1),
          controls: deux,
          done: j < 0.021 && mu > 0.04,
          seen: 'La courbe est plate : toutes les directions se valent. C’est le cas purement riemannien, où il ne reste que la courbure scalaire.',
        },
        {
          kind: 'formule',
          enter: put(1.4, 0.8),
          intro: 'Dans la formule de Lichnerowicz avec données initiales, le terme de courbure agit comme cette matrice :',
          formula: `${col(OBJET, '\\begin{pmatrix}\\mu & |J|\\\\ |J| & \\mu\\end{pmatrix}')}\\ge 0\\iff ${col(RESULTAT, '\\mu-|J|')}\\ge 0`,
          legend: [
            { color: OBJET, text: 'La matrice de courbure, lue sur deux composantes du spineur.' },
            { color: RESULTAT, text: 'Sa plus petite valeur propre.' },
            { color: AIDE, text: 'La condition dominante, écrite partout $\\mu\\ge|J|$ dans le jeu.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Le résultat « Données initiales » établit que $J$ agit par une symétrie de norme $|J|$, puis que $\\mu\\ge|J|$ rend le terme de courbure positif. Le théorème du papier s’appuie sur cette positivité.',
          limits: 'La figure ne montre qu’un point de l’espace, et deux composantes. La condition doit être vraie en tout point du domaine pour que l’intégrale entière soit positive.',
        },
      ]}
      libre={deux}
    />
  );
}
