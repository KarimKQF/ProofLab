/**
 * L'espérance conditionnelle comme projection. [0, 1] muni de la longueur, coupé en n cases
 * égales : savoir dans quelle case tombe x, c'est connaître la tribu engendrée par les cases.
 * Le meilleur niveau constant sur une case, au sens des moindres carrés, est la moyenne de f.
 */
import { useMemo, useState } from 'react';
import { Curve, Dot, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';
import { moyenneSur } from '../math';

const f = (x: number) => 1.55 + 0.95 * Math.sin(5.4 * x + 0.3) + 0.38 * Math.cos(12.5 * x);
const CASE = 1;

export default function MoyenneConditionnelle() {
  const [n, setN] = useState(4);
  const [c, setC] = useState(0.6);
  const [toutes, setToutes] = useState(false);
  const put = (a: number, b: number, d: boolean) => () => {
    setN(a);
    setC(b);
    setToutes(d);
  };
  const cases = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const a = i / n;
        const b = (i + 1) / n;
        const m = moyenneSur(f, a, b, 200);
        const v = moyenneSur((x) => (f(x) - m) ** 2, a, b, 200);
        return { a, b, m, v };
      }),
    [n],
  );
  const total2 = useMemo(() => moyenneSur((x) => f(x) ** 2, 0, 1, 2000), []);
  const reste = cases.reduce((s, k) => s + k.v / n, 0);
  const la = cases[Math.min(CASE, n - 1)]!;
  const ecart = la.v + (c - la.m) ** 2;
  const pts = Array.from({ length: 241 }, (_, k) => [k / 240, f(k / 240)] as P2);
  const dansCase = Array.from({ length: 61 }, (_, k) => {
    const x = la.a + ((la.b - la.a) * k) / 60;
    return [x, f(x)] as P2;
  });

  const niveau = <Reglage label="Niveau c dans la case colorée" value={c} min={0} max={3} step={0.02} onChange={setC} format={(v) => f2(v)} jouer={false} />;
  const raffiner = <Reglage label="Nombre de cases" value={n} min={1} max={32} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} jouer={false} />;

  return (
    <GuidedScene
      id="moyenne-conditionnelle"
      figure={
        <>
          <Cadre titre={toutes ? 'La meilleure prédiction, case par case' : 'Une seule case, un seul niveau à choisir'}>
            <Plot xDomain={[0, 1]} yDomain={[0, 3.1]} width={760} height={360} padding={24} grid={false} ariaLabel={toutes ? `Fonction f et sa moyenne sur chacune des ${n} cases.` : `Fonction f, niveau ${f2(c)} dans la case choisie, moyenne ${f2(la.m)}.`}>
              {!toutes && <Poly points={[[la.a, 0], [la.b, 0], [la.b, 3.1], [la.a, 3.1]]} fill={AIDE} opacity={0.12} />}
              {!toutes && <Poly points={[...dansCase, [la.b, c], [la.a, c]]} fill={RESULTAT} opacity={0.35} />}
              {toutes && cases.map((k) => <Poly key={k.a} points={[[k.a, 0], [k.b, 0], [k.b, k.m], [k.a, k.m]]} fill={RESULTAT} opacity={0.18} />)}
              {n <= 32 && Array.from({ length: n + 1 }, (_, i) => i / n).map((x) => <Segment key={x} a={[x, 0]} b={[x, 3.1]} color="var(--line)" width={1} />)}
              <Segment a={[0, 0]} b={[1, 0]} color="var(--line-strong)" width={1.6} />
              <Curve points={pts} color={OBJET} width={3} />
              {toutes ? cases.map((k) => <Segment key={k.a} a={[k.a, k.m]} b={[k.b, k.m]} color={RESULTAT} width={3.4} />) : <Segment a={[la.a, c]} b={[la.b, c]} color={RESULTAT} width={4} />}
              <Label x={0.985} y={f(0.985)} text="f" dy={-10} italic size={17} color={OBJET} />
            </Plot>
          </Cadre>
          {!toutes && (
            <Cadre titre="Erreur moyenne au carré dans la case, selon le niveau choisi" className="mt-3">
              <Plot xDomain={[0, 3]} yDomain={[0, 5.4]} width={760} height={170} padding={24} grid={false} ariaLabel={`Erreur ${f2(ecart)} pour le niveau ${f2(c)}.`}>
                <Segment a={[0, 0]} b={[3, 0]} color="var(--line-strong)" />
                <Curve points={Array.from({ length: 121 }, (_, k) => [k / 40, la.v + (k / 40 - la.m) ** 2] as P2)} color="var(--text-3)" width={2} />
                <Dot x={c} y={ecart} r={7} color={RESULTAT} />
                <Label x={c} y={ecart} text={f2(ecart, 3)} dx={12} dy={-5} />
              </Plot>
            </Cadre>
          )}
        </>
      }
      readings={
        toutes
          ? [
              { label: 'Erreur qui reste', value: `$${f2(reste, 4)}$`, status: 'numerique' },
              { label: 'Part de $\\|f\\|^2$ expliquée', value: `${f2((100 * (total2 - reste)) / total2, 1)} %`, status: 'numerique' },
            ]
          : [{ label: 'Erreur au carré', value: `$${f2(ecart, 3)}$`, status: 'numerique' }]
      }
      steps={[
        {
          kind: 'predire',
          choices: ['La plus grande valeur de $f$ dans la case', 'La moyenne de $f$ sur la case', 'La valeur de $f$ au milieu de la case'],
          ok: 1,
          why: 'Au sens des moindres carrés, le meilleur niveau est la moyenne de $f$ sur la case. C’est cela, l’espérance conditionnelle.',
        },
        {
          kind: 'geste',
          ask: 'Dans la case colorée, cherche le niveau qui rend l’erreur la plus petite.',
          enter: put(4, 0.6, false),
          controls: niveau,
          done: Math.abs(c - la.m) < 0.045,
          seen: 'Le minimum tombe sur la moyenne de $f$ dans la case. Aucun autre niveau ne fait mieux.',
        },
        {
          kind: 'geste',
          ask: 'On prend la moyenne dans chaque case. Coupe plus fin.',
          enter: put(4, 0.6, true),
          controls: raffiner,
          done: n >= 12,
          seen: 'Plus les cases sont fines, plus on sait où est $x$, et plus la prédiction colle à $f$.',
        },
        {
          kind: 'geste',
          ask: 'Reviens à une seule case : on ne sait plus rien sur $x$.',
          enter: put(12, 0.6, true),
          controls: raffiner,
          done: n === 1,
          seen: 'Il ne reste qu’un nombre : la moyenne de $f$ sur tout l’intervalle, c’est-à-dire son espérance.',
        },
        {
          kind: 'formule',
          enter: put(6, 0.6, true),
          intro: 'La prédiction et l’erreur sont orthogonales. C’est le théorème de Pythagore :',
          formula: `${col(OBJET, '\\|f\\|^2')}=${col(RESULTAT, '\\|\\mathbb E[f\\mid\\mathcal G]\\|^2')}+${col(AIDE, '\\|f-\\mathbb E[f\\mid\\mathcal G]\\|^2')}`,
          legend: [
            { color: OBJET, text: 'La fonction qu’on veut prédire.' },
            { color: RESULTAT, text: 'Sa projection sur les fonctions constantes dans chaque case. $\\mathcal G$ est la tribu des cases : l’information dont on dispose.' },
            { color: AIDE, text: 'Ce que l’information ne permet pas de prédire.' },
          ],
        },
        {
          kind: 'preuve',
          enter: put(6, 0.6, true),
          body: 'C’est le théorème de projection du jeu, appliqué au sous-espace fermé $L^2(\\mathcal G)$. Le même dessin sert donc en probabilités, en analyse et en statistique.',
          limits: 'Avec un nombre fini de cases, tout se calcule à la main. Pour une tribu quelconque, l’existence vient du théorème de projection, qui a besoin d’un espace complet.',
        },
      ]}
      libre={
        <>
          {raffiner}
          <label className="flex items-center gap-2 text-[13.5px]">
            <input type="checkbox" checked={toutes} onChange={(e) => setToutes(e.target.checked)} />
            Prendre la moyenne dans chaque case
          </label>
          {!toutes && niveau}
        </>
      }
    />
  );
}
