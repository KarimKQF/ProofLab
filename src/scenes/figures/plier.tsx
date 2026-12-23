/**
 * Plier sans étirer. Famille caténoïde ↔ hélicoïde : la métrique ch²(v)(du² + dv²) ne dépend
 * pas de l'étape, donc longueurs, aires et courbure de Gauss non plus. En regard, une calotte
 * de sphère qu'on aplatit en gardant ses rayons : ses cercles s'étirent. Tout est exact.
 */
import { useMemo, useState } from 'react';
import { ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice, f2 } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { longueur, quadrillage, teinteCourbure, type Carte, type P2 } from '@/formes/geometrie';
import { enroulee, TAU } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, col, lignes, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Objet = 'catenoide' | 'calotte';
const OBJETS: { id: Objet; label: string }[] = [{ id: 'catenoide', label: 'Caténoïde' }, { id: 'calotte', label: 'Calotte de sphère' }];
const PI = Math.PI;
const V = 1.25;
const ECHELLE = 0.62;
const RHO = 1.25;
/** Calotte de rayon géodésique RHO, posée sur une sphère de courbure c² qu'on aplatit (c : 1 → 0). */
const calotte = (c: number): Carte => (r, a) => {
  const s = c < 1e-3 ? r : Math.sin(c * r) / c;
  const h = c < 1e-3 ? 0 : (1 - Math.cos(c * r)) / c;
  return [1.25 * s * Math.cos(a), 1.25 * s * Math.sin(a), 0.55 * (c < 1e-3 ? 0 : 1) - 1.25 * h];
};

export default function Plier() {
  const [objet, setObjet] = useState<Objet>('catenoide');
  const [p, setP] = useState(0);
  const [v, setV] = useState(0.35);
  const put = (o: Objet, x: number, w = 0.35) => () => {
    setObjet(o);
    setP(x);
    setV(w);
  };
  const cat = objet === 'catenoide';
  // p = 0 : caténoïde ; p = 1 : hélicoïde. La longueur est rendue dans l'unité de la surface de départ.
  const f = useMemo(() => (cat ? enroulee((PI / 2) * (1 - p), ECHELLE) : calotte(1 - p)), [cat, p]);
  const quad = useMemo(() => (cat ? quadrillage(f, [-PI, PI], [-V, V], 20, 10, 60) : quadrillage(f, [0, RHO], [0, TAU], 6, 20, 60)), [f, cat]);
  const boucle = useMemo((): P2[] => (cat ? Array.from({ length: 121 }, (_, i): P2 => [0.55 + 0.5 * Math.cos((TAU * i) / 120), 0.45 + 0.42 * Math.sin((TAU * i) / 120)]) : Array.from({ length: 121 }, (_, i): P2 => [RHO, (TAU * i) / 120])), [cat]);
  const unite = cat ? ECHELLE : 1.25;
  const L = longueur(f, boucle) / unite;
  const K = cat ? -1 / Math.cosh(v) ** 4 : (1 - p) ** 2;
  const point = cat ? f(-0.9, v) : f(0.7, 0.6);

  const plier = <Reglage label={cat ? 'Du caténoïde à l’hélicoïde' : 'Aplatir la calotte'} value={p} min={0} max={1} onChange={setP} format={(x) => `${Math.round(100 * x)} %`} duree={4200} />;
  const glisser = <Reglage label="Hauteur du point" value={v} min={-1.1} max={1.1} onChange={setV} format={(x) => f2(x)} jouer={false} />;
  const choisir = <Choice name="Surface" value={objet} onChange={(o) => put(o, 0)()} options={OBJETS} />;

  return (
    <GuidedScene
      id="plier"
      figure={
        <Toile3D label={`${cat ? 'Passage du caténoïde à l’hélicoïde' : 'Calotte de sphère aplatie'}, étape ${Math.round(100 * p)} pour cent ; longueur de la courbe : ${f2(L, 3)}`} camera={[4.3, -3.7, 2.45]} view={cat ? [4.3, -3.7, 2.45] : [2.5, -3.0, 2.2]}>
          <ParamSurface
            f={f}
            u={cat ? [-PI, PI, 90] : [0, RHO, 30]}
            v={cat ? [-V, V, 40] : [0, TAU, 80]}
            color={OBJET}
            colorAt={(_, b) => teinteCourbure(cat ? -1 / Math.cosh(b) ** 4 : (1 - p) ** 2, 0.8)}
            opacity={0.92}
            deps={[objet, p]}
          />
          <Lignes3 lignes={quad} color="#1d2733" opacity={0.3} />
          <Polyline3 points={boucle.map((q) => f(...q))} color={BORD} width={2} />
          {cat && <Point3 p={point} color={RESULTAT} size={0.06} />}
        </Toile3D>
      }
      readings={[
        { label: cat ? 'Longueur de la courbe violette' : 'Longueur du bord', value: f2(L, 3), status: 'numerique' },
        ...(cat ? [] : [{ label: 'Étirement du bord', value: `${f2(100 * (L / (TAU * Math.sin(RHO)) - 1), 0)} %`, status: 'numerique' as const }]),
        { label: cat ? 'Courbure $K$ au point orange' : 'Courbure $K$', value: `$${f2(K, 3).replace(',', '{,}')}$`, status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui : les deux formes sont trop différentes', 'Non : toutes les longueurs peuvent rester les mêmes', 'Seulement près des bords'],
          ok: 1,
          why: 'On n’étire rien. Une fourmi qui vivrait sur la surface ne pourrait pas savoir si elle habite un caténoïde ou un hélicoïde.',
        },
        {
          kind: 'geste',
          ask: 'Déforme la surface jusqu’au bout, en surveillant la longueur de la courbe violette.',
          enter: put('catenoide', 0),
          controls: plier,
          done: cat && p >= 0.97,
          seen: 'La courbe a changé d’allure dans l’espace, pas de longueur. La couleur, qui code la courbure, n’a bougé nulle part.',
        },
        {
          kind: 'geste',
          ask: 'Change de point, puis rejoue la déformation : sa courbure varie-t-elle ?',
          enter: put('catenoide', 0, 0.35),
          controls: (
            <>
              {glisser}
              {plier}
            </>
          ),
          done: cat && Math.abs(v - 0.35) >= 0.2 && p >= 0.5,
          seen: 'Elle dépend du point, jamais de l’étape. Les deux courbures principales changent de direction, leur produit $K$ reste.',
        },
        {
          kind: 'geste',
          ask: 'Essaie maintenant d’aplatir une calotte de sphère.',
          enter: put('calotte', 0),
          controls: plier,
          done: !cat && p >= 0.97,
          seen: 'Impossible sans étirer : les rayons ont gardé leur longueur, mais le bord s’est allongé de 32 %. C’est le problème de toutes les cartes du monde.',
        },
        {
          kind: 'formule',
          enter: put('catenoide', 0.5),
          intro: 'À chaque étape, la surface mesure les longueurs de la même façon :',
          formula: lignes(`${col(BORD, 'ds^2')}=\\cosh^2(v)\\,(du^2+dv^2)`, `\\Longrightarrow\\ ${col(OBJET, 'K')}=-\\frac1{\\cosh^4v}`),
          legend: [
            { color: BORD, text: 'La métrique : elle donne toutes les longueurs, tous les angles, toutes les aires.' },
            { color: OBJET, text: 'La courbure de Gauss se calcule à partir d’elle seule. Un plan a $K=0$, une sphère non : pas de carte sans étirement.' },
            { color: AIDE, text: 'La courbure moyenne, elle, dépend de la forme dans l’espace. Ici elle est nulle à chaque étape : ce sont des surfaces minimales.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'La connexion de Levi-Civita ne dépend que de la métrique : la courbure qu’on en tire non plus. C’est le theorema egregium de Gauss. La courbure moyenne raconte autre chose, la façon dont la surface est posée dans l’espace.',
          limits: 'La figure vérifie la longueur d’une courbe, pas de toutes. L’égalité des métriques, elle, se démontre en deux lignes : on dérive le paramétrage, et les angles de rotation disparaissent.',
        },
      ]}
      libre={
        <>
          {choisir}
          {plier}
          {cat && glisser}
        </>
      }
    />
  );
}
