/**
 * Zoomer sur un point d'une surface. La loupe de grossissement k montre k·(S − p) : la sphère
 * s'y aplatit comme 1/k, la pointe d'un cône et l'arête d'un toit n'y changent jamais, car ces
 * ensembles sont invariants par homothétie. Tout est exact.
 */
import { useState } from 'react';
import { ParamSurface, Point3 } from '@/atlas-interactif/kit3d';
import { Choice, f2 } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { quadrillage, type Carte } from '@/formes/geometrie';
import { TAU } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Forme = 'sphere' | 'cone' | 'toit';
const PENTE = 0.8;
const NOMS: { id: Forme; label: string }[] = [{ id: 'sphere', label: 'Sphère' }, { id: 'cone', label: 'Pointe d’un cône' }, { id: 'toit', label: 'Arête d’un toit' }];
/** Grossissement : de 1 à 100, régulier à l'œil. */
const facteur = (z: number) => 100 ** z;
/** Écart au plan horizontal, rapporté à la taille de la fenêtre. */
const ecart = (f: Forme, k: number) => (f === 'sphere' ? k * (1 - Math.cos(Math.min(Math.PI, 1 / k))) : PENTE);

export default function Loupe() {
  const [forme, setForme] = useState<Forme>('sphere');
  const [zoom, setZoom] = useState(0);
  const put = (f: Forme, z: number) => () => {
    setForme(f);
    setZoom(z);
  };
  const k = facteur(zoom);
  // Morceau montré : toute la sphère au départ, puis un disque de rayon fixe dans la loupe.
  const D = 1.75 + (forme === 'sphere' ? 1.39 / (k * k) : 0);
  const S: Carte = (r, a) => {
    if (forme === 'sphere') return [k * Math.sin(r / k) * Math.cos(a), k * Math.sin(r / k) * Math.sin(a), k * (Math.cos(r / k) - 1)];
    const [x, y] = [r * Math.cos(a), r * Math.sin(a)];
    return [x, y, -PENTE * (forme === 'cone' ? r : Math.abs(x))];
  };
  const e = ecart(forme, k);
  // La sphère entière tient dans le cadre au départ ; pendant le zoom, le plan redescend au milieu.
  const monte = forme === 'sphere' ? 0.12 + 0.68 * (1 - zoom) ** 3 : 0.5;
  const loin = zoom >= 0.65;
  const grossir = <Reglage label="Grossissement" value={zoom} min={0} max={1} onChange={setZoom} format={(v) => `× ${facteur(v) < 10 ? f2(facteur(v), 1) : Math.round(facteur(v))}`} duree={3600} />;
  const choisir = <Choice name="Point regardé" value={forme} onChange={(f) => put(f, 0)()} options={NOMS} />;

  return (
    <GuidedScene
      id="loupe"
      figure={
        <Toile3D
          label={`${NOMS.find((x) => x.id === forme)!.label}, grossissement ${Math.round(k)} : l’écart au plan vaut ${f2(100 * e, 1)} pour cent de la fenêtre`}
          camera={[2.7, -3.1, 1.75]}
          labels={[{ id: 'p', p: [0, 0, monte + 0.1], text: 'p', color: RESULTAT }]}
          etroit={1.15}
        >
          <group position={[0, 0, monte]}>
          <ParamSurface f={S} u={[0, D, forme === 'toit' ? 40 : 48]} v={[0, TAU, forme === 'toit' ? 96 : 72]} color={OBJET} opacity={0.62} deps={[forme, k]} />
          <Lignes3 lignes={quadrillage(S, [0, D], [0, TAU], 7, 24)} color="#dfe9f7" opacity={0.42} />
          <ParamSurface f={(r, a) => [r * Math.cos(a), r * Math.sin(a), 0]} u={[0, 1.75, 1]} v={[0, TAU, 64]} color={AIDE} opacity={0.2} deps={[]} />
          <Point3 p={[0, 0, 0]} color={RESULTAT} size={0.06} />
          </group>
        </Toile3D>
      }
      readings={[
        { label: 'Écart au plan, en part de la fenêtre', value: `${f2(100 * e, e < 0.1 ? 1 : 0)} %`, status: 'exact' },
        { label: 'Taille réelle de la fenêtre', value: `$${f2(1 / k, k > 10 ? 3 : 2)}$`, status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, toutes les surfaces', 'Seulement si elle est lisse en ce point', 'Jamais : une courbe reste courbe'],
          ok: 1,
          why: 'La sphère s’aplatit autant qu’on veut. Une pointe ou une arête, elle, se retrouve intacte à toutes les échelles.',
        },
        {
          kind: 'geste',
          ask: 'Zoome sur un point de la sphère.',
          enter: put('sphere', 0),
          controls: grossir,
          done: forme === 'sphere' && loin,
          seen: `La sphère se confond avec son plan tangent. L’écart ne vaut plus que ${f2(100 * e, 1)} % de la fenêtre, et il continue de fondre.`,
        },
        {
          kind: 'geste',
          ask: 'Fais le même zoom sur la pointe du cône.',
          enter: put('cone', 0),
          controls: grossir,
          done: forme === 'cone' && loin,
          seen: 'Rien ne change. Agrandi cent fois, le cône est le même cône : aucun plan ne lui ressemble en ce point.',
        },
        {
          kind: 'geste',
          ask: 'Et une arête ? Choisis le toit, puis zoome.',
          enter: put('cone', 0),
          controls: (
            <>
              {choisir}
              {grossir}
            </>
          ),
          done: forme === 'toit' && loin,
          seen: 'Le pli reste aussi marqué. Pour s’aplatir, il ne suffit pas d’être continu : il faut une dérivée.',
        },
        {
          kind: 'formule',
          enter: put('sphere', 0.4),
          intro: 'Zoomer, c’est dériver. Ce qui reste au bout du zoom est la partie linéaire :',
          formula: `\\frac{\\bigl|${col(OBJET, 'f(a+h)')}-${col(AIDE, 'f(a)-\\mathrm Df_a(h)')}\\bigr|}{|h|}\\;\\to\\;${col(RESULTAT, '0')}`,
          legend: [
            { color: OBJET, text: 'La surface, décrite par une carte $f$.' },
            { color: AIDE, text: 'Le plan tangent : l’image de la différentielle $\\mathrm Df_a$.' },
            { color: RESULTAT, text: 'L’écart rapporté à la taille de la fenêtre $|h|$. Sur la sphère il vaut environ $\\frac{|h|}2$.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Comment savoir qu’un ensemble donné par une équation est partout lisse, sans zoomer en chaque point ? Le théorème de la valeur régulière répond : il suffit que la différentielle de l’équation ne s’annule nulle part sur l’ensemble.',
          limits: 'Avec sa pointe, le cône reste une surface au sens topologique : on peut l’aplatir continûment. C’est comme sous-variété lisse de $\\mathbb R^3$ qu’il échoue. La figure le montre à quelques échelles, elle ne le démontre pas à toutes.',
        },
      ]}
      libre={
        <>
          {choisir}
          {grossir}
        </>
      }
    />
  );
}
