/**
 * Couple gaussien centré, variances 1, corrélation ρ. Sachant X = x, Y suit la loi normale
 * de moyenne ρx et de variance 1 − ρ² : la largeur ne dépend pas de x. Les ellipses sont les
 * lignes de niveau exactes de la densité (½, 1, 1½, 2 et 2½ écarts-types).
 */
import { useState } from 'react';
import { ClippedCurve, Curve, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';
import { gauss, TAU } from '../math';

const D = 3;
const signe = (v: number) => (Math.abs(v) < 0.005 ? '0' : f2(v));

export default function CoupeGaussienne() {
  const [x, setX] = useState(0);
  const [rho, setRho] = useState(0.7);
  const put = (a: number, b: number) => () => {
    setX(a);
    setRho(b);
  };
  const s = Math.sqrt(1 - rho * rho);
  const ellipse = (k: number): P2[] => Array.from({ length: 97 }, (_, i) => [k * Math.cos((TAU * i) / 96), k * (rho * Math.cos((TAU * i) / 96) + s * Math.sin((TAU * i) / 96))] as P2);
  const ys = Array.from({ length: 161 }, (_, i) => -D + (2 * D * i) / 160);
  const ech = 0.62;
  const profil: P2[] = ys.map((y) => [x + ech * gauss(y, rho * x, s), y]);

  const couper = <Reglage label="Valeur apprise de $x$" value={x} min={-2.4} max={2.4} step={0.05} onChange={setX} format={(v) => f2(v)} duree={4200} />;
  const correler = <Reglage label={'Corrélation $\\rho$'} value={rho} min={-0.95} max={0.95} step={0.05} onChange={(v) => setRho(Number(v.toFixed(2)))} format={(v) => f2(v)} jouer={false} />;

  return (
    <GuidedScene
      id="coupe-gaussienne"
      figure={
        <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-2 md:gap-3">
          <Cadre titre="Le nuage, et la tranche $x$ fixé">
            <Plot xDomain={[-D, D]} yDomain={[-D, D]} width={520} height={520} padding={22} grid={false} ariaLabel={`Couple gaussien de corrélation ${f2(rho)}, coupé en x = ${f2(x)}.`}>
              <Segment a={[-D, 0]} b={[D, 0]} color="var(--line)" />
              <Segment a={[0, -D]} b={[0, D]} color="var(--line)" />
              {[2.5, 2, 1.5, 1, 0.5].map((k) => (
                <Poly key={k} points={ellipse(k)} fill={OBJET} stroke={OBJET} opacity={0.13} width={1.2} />
              ))}
              <Segment a={[-D, -rho * D]} b={[D, rho * D]} color={AIDE} width={2} dash="7 5" />
              <Segment a={[x, -D]} b={[x, D]} color={RESULTAT} width={1.8} />
              <Poly points={[[x, -D], ...profil, [x, D]]} fill={RESULTAT} opacity={0.4} />
              <Curve points={profil} color={RESULTAT} width={2.8} />
              <Label x={D} y={0} text="x" anchor="end" dy={17} size={16} color="var(--text-2)" />
              <Label x={0} y={D} text="y" dx={8} dy={12} size={16} color="var(--text-2)" />
            </Plot>
          </Cadre>
          <Cadre titre="Ce qu’on sait de $y$">
            <Plot xDomain={[-D, D]} yDomain={[0, 1.36]} width={360} height={520} padding={24} grid={false} ariaLabel={`Loi de y : écart-type 1 avant, ${f2(s)} après avoir appris x.`}>
              <Segment a={[-D, 0]} b={[D, 0]} color="var(--line-strong)" />
              <Curve points={ys.map((y) => [y, gauss(y)] as P2)} color={OBJET} width={2.2} dash="6 5" />
              <ClippedCurve points={ys.map((y) => [y, gauss(y, rho * x, s)] as P2)} domain={[-D, D, 0, 1.36]} color={RESULTAT} width={3} />
              <Label x={-D} y={1.28} text="avant : σ = 1" color="var(--text-2)" dx={16} halo />
              <Segment a={[-D, 1.295]} b={[-D + 0.22, 1.295]} color={OBJET} width={3} />
              <Label x={-D} y={1.19} text={`après : σ = ${f2(s)}`} color="var(--text-2)" dx={16} halo />
              <Segment a={[-D, 1.205]} b={[-D + 0.22, 1.205]} color={RESULTAT} width={3} />
              <Label x={D} y={0} text="y" anchor="end" dy={17} size={16} color="var(--text-2)" />
            </Plot>
          </Cadre>
        </div>
      }
      readings={[
        { label: 'Moyenne de $y$ sachant $x$', value: `$\\rho x=${signe(rho * x)}$`, status: 'exact' },
        { label: 'Écart-type', value: `$\\sigma=\\sqrt{1-\\rho^2}=${f2(s)}$`, status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, elle est plus grande loin du centre', 'Non, elle ne dépend que de la corrélation', 'Oui, elle est nulle au centre'],
          ok: 1,
          why: 'Pour un couple gaussien, apprendre $x$ déplace la loi de $y$, mais sa largeur $\\sqrt{1-\\rho^2}$ est la même pour toutes les valeurs de $x$.',
        },
        {
          kind: 'geste',
          ask: 'Déplace la coupe et surveille la largeur orange.',
          enter: put(0, 0.7),
          controls: couper,
          done: Math.abs(x) >= 1.5,
          seen: 'La tranche glisse le long de la droite pointillée, sans jamais s’élargir ni se resserrer.',
        },
        {
          kind: 'geste',
          ask: 'Augmente la corrélation jusqu’à 0,9 ou plus.',
          enter: put(1, 0.7),
          controls: correler,
          done: rho >= 0.895,
          seen: 'La tranche s’amincit : connaître $x$ renseigne beaucoup sur $y$.',
        },
        {
          kind: 'geste',
          ask: 'Annule la corrélation, puis déplace la coupe.',
          enter: put(1, 0.7),
          controls: <>{correler}{couper}</>,
          done: Math.abs(rho) < 0.005 && Math.abs(x - 1) > 0.3,
          seen: 'La tranche ne bouge plus. Pour un vecteur gaussien, corrélation nulle veut dire indépendance.',
        },
        {
          kind: 'formule',
          enter: put(1, 0.7),
          intro: 'Sachant $X=x$, la variable $Y$ est encore gaussienne :',
          formula: `Y\\mid X=x\\;\\sim\\;\\mathcal N\\big(${col(AIDE, '\\rho x')},\\;${col(RESULTAT, '1-\\rho^2')}\\big)`,
          legend: [
            { color: AIDE, text: 'La nouvelle moyenne : elle suit la droite de régression.' },
            { color: RESULTAT, text: 'La nouvelle variance : elle ne contient pas $x$.' },
            { color: OBJET, text: 'En dimension quelconque : moyenne $\\Sigma_{YX}\\Sigma_{XX}^{-1}x$, covariance $\\Sigma_{YY}-\\Sigma_{YX}\\Sigma_{XX}^{-1}\\Sigma_{XY}$. C’est tout le calcul d’un processus gaussien.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'On retire à $Y$ sa projection sur $X$. Le reste est gaussien et non corrélé à $X$, donc indépendant : sa loi ne dépend pas de $x$. C’est la preuve du résultat.',
          limits: 'Ce miracle est propre aux vecteurs gaussiens. Pour une autre loi, la largeur de la tranche peut dépendre de $x$, et une corrélation nulle ne donne pas l’indépendance.',
        },
      ]}
      libre={
        <>
          {couper}
          {correler}
        </>
      }
    />
  );
}
