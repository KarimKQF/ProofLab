/**
 * Changer les poids sans toucher aux trajectoires. Chemins W = B + θt ; poids Z^λ, avec
 * Z = exp(−θB₁ − θ²/2). Pour λ entre 0 et 1, la loi pondérée de W₁ est exactement
 * N((1 − λ)θ, 1) : la courbe de droite glisse, les trajectoires ne bougent pas.
 */
import { useMemo, useState } from 'react';
import { Curve, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { brownien, densite } from '@/panneau/alea';
import { GuidedScene } from '../GuidedScene';
import { BORD, Cadre, col, lignes, OBJET, Reglage, RESULTAT } from '../kit';

const NB = 40;
const NIV = 7;
const M = 2 ** NIV;
const [BAS, HAUT] = [-3, 4.9];

export default function PoidsGirsanov() {
  const [theta, setTheta] = useState(0);
  const [lambda, setLambda] = useState(0);
  const [choisi, setChoisi] = useState(0);
  const put = (a: number, b: number, c = 0) => () => {
    setTheta(a);
    setLambda(b);
    setChoisi(c);
  };
  // Trajectoires rangées par point d'arrivée : le curseur va de la plus basse à la plus haute.
  const B = useMemo(() => Array.from({ length: NB }, (_, k) => brownien(500 + k, NIV)).sort((a, b) => a[M]! - b[M]!), []);
  const Z = (b: readonly number[]) => Math.exp(-theta * b[M]! - (theta * theta) / 2);
  const poids = (b: readonly number[]) => Math.exp(lambda * (-theta * b[M]!) - (lambda * lambda * theta * theta) / 2);
  const total = B.reduce((s, b) => s + poids(b), 0);
  const moyenne = B.reduce((s, b) => s + poids(b) * (b[M]! + theta), 0) / total;
  const centre = (1 - lambda) * theta;
  const ys = Array.from({ length: 111 }, (_, i) => BAS + ((HAUT - BAS) * i) / 110);
  const cloche = (m: number): P2[] => ys.map((y): P2 => [1.05 + 0.62 * densite(y, m), y]);
  const suivi = choisi > 0 ? B[choisi - 1]! : null;
  const points = (b: readonly number[]) => b.map((x, i): P2 => [i / M, x + (theta * i) / M]);

  const deriver = <Reglage label="Dérive $\theta$" value={theta} min={0} max={1.6} onChange={setTheta} format={(v) => f2(v)} duree={2600} />;
  const peser = <Reglage label="Appliquer les poids" value={lambda} min={0} max={1} onChange={setLambda} format={(v) => `${Math.round(100 * v)} %`} duree={3200} />;
  const suivre = <Reglage label="Trajectoire suivie, de la plus basse à la plus haute" value={choisi} min={0} max={NB} step={1} onChange={setChoisi} format={(v) => (v ? String(v) : 'aucune')} duree={5200} />;

  return (
    <GuidedScene
      id="poids-girsanov"
      figure={
        <Cadre titre="Quarante trajectoires, d’autant plus épaisses qu’elles comptent">
          <Plot xDomain={[-0.03, 1.46]} yDomain={[BAS, HAUT]} width={900} height={560} padding={10} grid={false} ariaLabel={`Dérive ${f2(theta)} ; loi d’arrivée centrée en ${f2(centre)}`}>
            <Segment a={[0, 0]} b={[1.46, 0]} color="var(--line-strong)" />
            {B.map((b, k) => <Curve key={k} points={points(b)} color={OBJET} width={Math.max(0.35, Math.min(6, 1.5 * poids(b)))} />)}
            <Segment a={[0, 0]} b={[1, theta]} color="var(--text-2)" width={2} dash="7 5" />
            {suivi && <Curve points={points(suivi)} color={RESULTAT} width={3.4} />}
            {suivi && <Dot x={1} y={suivi[M]! + theta} r={6} color={RESULTAT} />}
            {suivi && <Label x={0.98} y={suivi[M]! + theta} dy={-12} anchor="end" text={`poids ${f2(Z(suivi))}`} size={17} color={RESULTAT} halo />}
            <Segment a={[1.05, BAS]} b={[1.05, HAUT]} color="var(--line-strong)" />
            <Curve points={cloche(0)} color="var(--text-3)" width={1.6} dash="4 4" />
            <Curve points={cloche(centre)} color={BORD} width={3.2} />
            <Segment a={[1.05, centre]} b={[1.05 + 0.62 * densite(0), centre]} color={BORD} width={1.4} dash="3 4" />
            <Label x={1.45} y={HAUT} dy={18} anchor="end" text="loi d’arrivée" size={15} color={BORD} />
          </Plot>
        </Cadre>
      }
      readings={[
        { label: 'Centre de la loi d’arrivée', value: f2(centre), status: 'exact' },
        { label: 'Moyenne pondérée des 40 arrivées', value: f2(moyenne), status: 'numerique' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Non : une trajectoire qui monte monte toujours', 'Oui, en changeant la probabilité de chacune', 'Oui, en effaçant celles qui montent trop'],
          ok: 1,
          why: 'On ne touche à aucune trajectoire et on n’en efface aucune : on leur donne d’autres poids. La même courbe est moins probable, voilà tout.',
        },
        {
          kind: 'geste',
          ask: 'Ajoute une dérive.',
          enter: put(0, 0),
          controls: deriver,
          done: theta >= 0.9,
          seen: 'Tout le nuage penche, et la loi d’arrivée se décale de $\\theta$.',
        },
        {
          kind: 'geste',
          ask: 'Sans bouger les trajectoires, applique les poids.',
          enter: put(1.1, 0),
          controls: peser,
          done: lambda >= 0.97 && theta > 0.5,
          seen: 'Celles du haut s’affinent, celles du bas s’épaississent. La loi pondérée est revenue se centrer en $0$ : la dérive a disparu.',
        },
        {
          kind: 'geste',
          ask: 'Suis les trajectoires une à une, de la plus basse à la plus haute, et lis leur poids.',
          enter: put(1.1, 1),
          controls: suivre,
          done: choisi >= 25,
          seen: 'Plus elle arrive haut, moins elle compte. Le poids ne dépend que du point d’arrivée, parce que $\\theta$ est constant.',
        },
        {
          kind: 'formule',
          enter: put(1.1, 1, 34),
          intro: 'Le poids est écrit pour compenser exactement la dérive :',
          formula: lignes(`\\frac{d\\mathbb Q}{d\\mathbb P}=${col(RESULTAT, '\\exp\\Bigl(-\\theta B_T-\\tfrac{\\theta^2T}2\\Bigr)')}`, `${col(OBJET, 'W_t=B_t+\\theta t')}\\text{ brownien sous }\\mathbb Q`),
          legend: [
            { color: RESULTAT, text: 'Le poids d’une trajectoire. Sa moyenne vaut $1$ : $\\mathbb Q$ est bien une probabilité.' },
            { color: OBJET, text: 'Les trajectoires, inchangées. Sous $\\mathbb P$ elles ont une dérive, sous $\\mathbb Q$ elles n’en ont plus.' },
            { color: BORD, text: 'La loi de $W_T$ sous $\\mathbb Q$ : centrée, de variance $T$.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Que la loi d’arrivée soit la bonne ne suffit pas : il faut toutes les lois, à tous les instants, et l’indépendance des accroissements. La preuve les obtient d’un coup, en montrant qu’une exponentielle bien choisie est une martingale.',
          limits: 'La courbe de droite est exacte ; la moyenne pondérée des quarante trajectoires n’est qu’une estimation. Et pour une dérive aléatoire non bornée, la moyenne du poids peut tomber sous $1$ : le théorème ne s’applique plus.',
        },
      ]}
      libre={
        <>
          {deriver}
          {peser}
          {suivre}
        </>
      }
    />
  );
}
