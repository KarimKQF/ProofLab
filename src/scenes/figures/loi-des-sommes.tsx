/**
 * Loi exacte de la somme de n dés indépendants (convolution), dé équilibré, dé truqué ou
 * pièce. La courbe orange est la densité gaussienne de même moyenne et même variance : elle
 * est tracée pour comparer, elle n'est pas démontrée ici.
 */
import { useMemo, useState } from 'react';
import { Choice, Curve, f2, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, Cadre, col, OBJET, Reglage, RESULTAT } from '../kit';
import { gauss, loiSomme, moyenne, varianceDe } from '../math';

type De = 'juste' | 'truque' | 'piece';
const DES: Record<De, { nom: string; p: number[]; debut: number }> = {
  juste: { nom: 'Dé équilibré', p: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6], debut: 1 },
  truque: { nom: 'Dé truqué', p: [0.46, 0.08, 0.04, 0.04, 0.08, 0.3], debut: 1 },
  piece: { nom: 'Pièce (0 ou 1)', p: [0.5, 0.5], debut: 0 },
};
type Vue = 'somme' | 'moyenne';

export default function LoiDesSommes() {
  const [n, setN] = useState(1);
  const [de, setDe] = useState<De>('juste');
  const [vue, setVue] = useState<Vue>('somme');
  const put = (a: number, d: De, v: Vue) => () => {
    setN(a);
    setDe(d);
    setVue(v);
  };
  const { p, debut } = DES[de];
  const loi = useMemo(() => loiSomme(p, n), [p, n]);
  const m1 = debut + moyenne(p);
  const v1 = varianceDe(p);
  const s = Math.sqrt(n * v1);
  // Somme : fenêtre de ± 4 écarts-types autour de la moyenne ; moyenne : axe fixe, pour voir le resserrement.
  const max = debut + p.length - 1;
  const somme = vue === 'somme';
  const x0 = somme ? Math.max(n * debut, n * m1 - 4 * s) - 0.7 : debut - 0.4;
  const x1 = somme ? Math.min(n * max, n * m1 + 4 * s) + 0.7 : max + 0.4;
  const barres = loi.map((q, k) => ({ x: somme ? n * debut + k : debut + k / n, q: somme ? q : q * n }));
  const l = somme ? 1 : 1 / n;
  const visibles = barres.filter((b) => b.x >= x0 - l && b.x <= x1 + l);
  const cloche = (x: number) => (somme ? gauss(x, n * m1, s) : gauss(x, m1, s / n));
  const haut = Math.max(...visibles.map((b) => b.q), n > 1 ? cloche(somme ? n * m1 : m1) : 0) * 1.16;
  const pts = Array.from({ length: 241 }, (_, k) => {
    const x = x0 + ((x1 - x0) * k) / 240;
    return [x, cloche(x)] as P2;
  });

  const ajouter = <Reglage label="Nombre de dés" value={n} min={1} max={30} step={1} onChange={(v) => setN(Math.round(v))} format={(v) => String(Math.round(v))} duree={5200} />;
  const choisirDe = (ids: De[]) => <Choice name="Dé" value={de} onChange={setDe} options={ids.map((id) => ({ id, label: DES[id].nom }))} />;
  const choisirVue = <Choice name="Ce qu’on regarde" value={vue} onChange={setVue} options={[{ id: 'somme', label: 'La somme' }, { id: 'moyenne', label: 'La moyenne' }]} />;

  return (
    <GuidedScene
      id="loi-des-sommes"
      figure={
        <Cadre titre={somme ? `Loi de la somme de ${n} dé${n > 1 ? 's' : ''}` : `Loi de la moyenne de ${n} dé${n > 1 ? 's' : ''}`}>
          <Plot xDomain={[x0, x1]} yDomain={[0, haut]} width={760} height={470} padding={30} grid={false} ariaLabel={`Loi exacte pour ${n} tirages, moyenne ${f2(somme ? n * m1 : m1)}, écart-type ${f2(somme ? s : s / n)}.`}>
            {visibles.map((b) => (
              <Poly key={b.x} points={[[b.x - 0.46 * l, 0], [b.x + 0.46 * l, 0], [b.x + 0.46 * l, b.q], [b.x - 0.46 * l, b.q]]} fill={OBJET} opacity={0.8} />
            ))}
            <Segment a={[x0, 0]} b={[x1, 0]} color="var(--line-strong)" width={1.6} />
            {n >= 2 && <Curve points={pts} color={RESULTAT} width={3} />}
            <Segment a={[somme ? n * m1 : m1, 0]} b={[somme ? n * m1 : m1, haut]} color={AIDE} width={1.8} dash="6 5" />
            <Label x={somme ? n * m1 : m1} y={0} text={`moyenne ${f2(somme ? n * m1 : m1)}`} anchor="middle" dy={19} color="var(--text-2)" />
          </Plot>
        </Cadre>
      }
      readings={[
        { label: 'Écart-type', value: `$${f2(somme ? s : s / n, 3)}$`, status: 'exact' },
        ...(n >= 2 ? [{ label: 'Courbe orange', value: 'gaussienne de même moyenne et variance', status: 'exact' as const }] : []),
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Elle reste plate', 'Une cloche', 'Elle garde toujours la forme du dé'],
          ok: 1,
          why: 'La somme prend la forme d’une cloche, même si le dé est truqué. Du dé, il ne reste que la moyenne et la variance.',
        },
        {
          kind: 'geste',
          ask: 'Ajoute des dés.',
          enter: put(1, 'juste', 'somme'),
          controls: ajouter,
          done: n >= 8,
          seen: 'Avec un dé, la loi est plate. Avec deux, un triangle. Ensuite, une cloche.',
        },
        {
          kind: 'geste',
          ask: 'Recommence avec un dé truqué.',
          enter: put(1, 'juste', 'somme'),
          controls: <>{choisirDe(['juste', 'truque'])}{ajouter}</>,
          done: de === 'truque' && n >= 20,
          seen: 'Au début, la loi est très irrégulière. Avec vingt dés, on retrouve la même cloche.',
        },
        {
          kind: 'geste',
          ask: 'Regarde la moyenne des dés au lieu de leur somme, et ajoute des dés.',
          enter: put(2, 'juste', 'somme'),
          controls: <>{choisirVue}{ajouter}</>,
          done: vue === 'moyenne' && n >= 20,
          seen: 'La loi se resserre autour de la vraie moyenne. L’écart-type est divisé par $\\sqrt n$ : c’est la loi des grands nombres.',
        },
        {
          kind: 'formule',
          enter: put(25, 'juste', 'moyenne'),
          intro: 'La largeur suffit pour contrôler les écarts. C’est l’inégalité de Bienaymé–Tchebychev :',
          formula: `\\mathbb P\\big(|${col(OBJET, '\\overline X_n')}-${col(AIDE, 'm')}|\\ge\\varepsilon\\big)\\le\\frac{\\sigma^2}{${col(RESULTAT, 'n')}\\,\\varepsilon^2}`,
          legend: [
            { color: OBJET, text: 'La moyenne observée sur $n$ tirages.' },
            { color: AIDE, text: 'La vraie moyenne.' },
            { color: RESULTAT, text: 'Le nombre de tirages. Quand il grandit, un écart de $\\varepsilon$ devient improbable.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'La loi faible des grands nombres se démontre en deux idées : les variances s’ajoutent quand les tirages sont indépendants, puis Bienaymé–Tchebychev. C’est le résultat lié.',
          limits: 'La cloche est le théorème central limite. Le jeu l’énonce dans le dictionnaire mais ne le démontre pas : sa preuve passe par les fonctions caractéristiques, donc par Fourier. Ici, trente dés ne prouvent rien sur la limite.',
        },
      ]}
      libre={
        <>
          {choisirDe(['juste', 'truque', 'piece'])}
          {choisirVue}
          {ajouter}
        </>
      }
    />
  );
}
