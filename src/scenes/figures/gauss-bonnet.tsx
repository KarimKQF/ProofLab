/**
 * Courbure totale. La surface est colorée par sa courbure de Gauss (orange K > 0, bleu K < 0) ;
 * les deux parts et leur somme sont calculées par quadrature : la somme ne bouge pas.
 */
import { useMemo, useState } from 'react';
import { ParamSurface } from '@/atlas-interactif/kit3d';
import { Choice, f2, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { courbures, courbureTotale, quadrillage, teinteCourbure, type Carte, type P2 } from '@/formes/geometrie';
import { cabossee, TAU, tore, type Bosses } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { BORD, Cadre, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Surface = Bosses | 'tore';
const SURFACES: { id: Surface; label: string }[] = [
  { id: 'trois', label: 'Trois bosses' },
  { id: 'haltere', label: 'Haltère' },
  { id: 'hasard', label: 'Au hasard' },
  { id: 'tore', label: 'Tore' },
];
const PI = Math.PI;
const carteDe = (s: Surface, a: number): { f: Carte; u: P2; v: P2 } =>
  s === 'tore' ? { f: tore(0.85 + 0.2 * (1 - a), 0.36 + 0.16 * a), u: [0, TAU], v: [0, TAU] } : { f: cabossee(s, a), u: [0, PI], v: [0, TAU] };

/** Deux barres empilées sur une même échelle, et leur somme. */
function Bilan({ plus, moins, but }: { plus: number; moins: number; but: number }) {
  const barre = (y: number, a: number, b: number, color: string) => <Poly points={[[a, y - 0.3], [b, y - 0.3], [b, y + 0.3], [a, y + 0.3]]} fill={color} stroke={color} width={1} opacity={0.62} />;
  return (
    <Cadre titre="Courbure totale, en unités de π" className="mt-3">
      <Plot xDomain={[-23, 25]} yDomain={[-0.75, 2.6]} width={760} height={128} padding={6} grid={false} ariaLabel={`Part positive ${f2(plus)}, part négative ${f2(moins)}, somme ${f2(plus + moins)}`}>
        {barre(2, 0, plus, RESULTAT)}
        {barre(1, moins, 0, OBJET)}
        {barre(0, 0, plus + moins, BORD)}
        <Segment a={[0, -0.6]} b={[0, 2.5]} color="var(--line-strong)" />
        <Segment a={[but, -0.6]} b={[but, 2.5]} color={BORD} dash="4 4" />
        <Label x={-0.4} y={2} dy={5} text={`K > 0 : +${f2(plus / PI, 1)}π`} anchor="end" size={14} />
        <Label x={Math.min(0, moins) - 0.4} y={1} dy={5} text={`K < 0 : ${Math.abs(moins) < 0.05 ? '0' : `−${f2(-moins / PI, 1)}π`}`} anchor="end" size={14} />
        <Label x={-0.4} y={0} dy={5} text={`somme : ${Math.abs(plus + moins) < 0.1 ? '0' : `${f2((plus + moins) / PI, 1)}π`}`} anchor="end" size={14} />
      </Plot>
    </Cadre>
  );
}

export default function GaussBonnet() {
  const [s, setS] = useState<Surface>('trois');
  const [a, setA] = useState(0);
  const put = (x: Surface, y: number) => () => {
    setS(x);
    setA(y);
  };
  const { f, u, v } = useMemo(() => carteDe(s, a), [s, a]);
  const tot = useMemo(() => courbureTotale(f, u, v, 56, 84), [f, u, v]);
  const but = s === 'tore' ? 0 : 4 * PI;
  const quad = useMemo(() => quadrillage(f, u, v, 12, 18), [f, u, v]);
  // Aux pôles la carte est singulière : on lit la courbure juste à côté.
  const couleur = (x: number, y: number) => teinteCourbure(courbures(f, s === 'tore' ? x : Math.min(PI - 0.03, Math.max(0.03, x)), y).K, 1.6);
  const cabosser = <Reglage label={s === 'tore' ? 'Épaisseur du tube' : 'Cabosser'} value={a} min={0} max={1} onChange={setA} format={(x) => `${Math.round(100 * x)} %`} duree={3600} />;
  const choisir = <Choice name="Surface" value={s} onChange={setS} options={SURFACES} />;
  const spheres = <Choice name="Surface" value={s} onChange={setS} options={SURFACES.slice(0, 3)} />;
  const somme = tot.plus + tot.moins;

  return (
    <GuidedScene
      id="gauss-bonnet"
      figure={
        <>
          <Toile3D hauteur="var(--h-moyenne)" label={`Surface colorée par sa courbure ; courbure totale ${f2(somme / PI, 2)} pi`} camera={[2.7, -3.0, 2.1]} etroit={1.15}>
            <ParamSurface f={f} u={[...u, s === 'tore' ? 96 : 72]} v={[...v, s === 'tore' ? 48 : 108]} color={OBJET} colorAt={couleur} opacity={1} deps={[s, a]} />
            <Lignes3 lignes={quad} color="#1d2733" opacity={0.2} />
          </Toile3D>
          <Bilan plus={tot.plus} moins={tot.moins} but={but} />
        </>
      }
      readings={[{ label: 'Somme', value: Math.abs(somme) < 0.03 ? '0' : `${f2(somme / PI, 2)} π`, status: 'numerique' }]}
      note="Orange : la surface est bombée ou creuse dans toutes les directions. Bleu : elle a une forme de selle."
      steps={[
        {
          kind: 'predire',
          choices: ['Elle augmente avec les bosses', 'Elle peut prendre n’importe quelle valeur', 'Elle ne change pas'],
          ok: 2,
          why: 'Elle ne change pas. Chaque bosse amène de l’orange et, à son pied, exactement autant de bleu.',
        },
        {
          kind: 'geste',
          ask: 'Cabosse la sphère, et surveille la barre violette.',
          enter: put('trois', 0),
          controls: cabosser,
          done: s !== 'tore' && a >= 0.7,
          seen: 'Les bosses ont ajouté de la courbure positive, leurs creux autant de négative. La somme est restée à $4\\pi$.',
        },
        {
          kind: 'geste',
          ask: 'Essaie une autre forme de sphère cabossée.',
          enter: put('trois', 0.9),
          controls: (
            <>
              {spheres}
              {cabosser}
            </>
          ),
          done: (s === 'haltere' || s === 'hasard') && a >= 0.5,
          seen: 'Toujours $4\\pi$. La somme ignore la forme : elle ne voit que « c’est une sphère, déformée ».',
        },
        {
          kind: 'geste',
          ask: 'Passe au tore, et fais varier l’épaisseur du tube.',
          enter: put('hasard', 0.8),
          controls: (
            <>
              {choisir}
              {cabosser}
            </>
          ),
          done: s === 'tore',
          seen: 'La moitié extérieure est orange, la moitié intérieure bleue, et elles se compensent exactement : la somme est nulle.',
        },
        {
          kind: 'formule',
          enter: put('trois', 0.6),
          intro: 'Une quantité géométrique, calculée point par point, donne un nombre qui ne dépend que de la topologie :',
          formula: `\\int_M ${col(RESULTAT, 'K')}\\,dA=2\\pi\\,${col(BORD, '\\chi(M)')}`,
          legend: [
            { color: RESULTAT, text: 'La courbure de Gauss, produit des deux courbures principales.' },
            { color: BORD, text: 'La caractéristique d’Euler : $2$ pour la sphère, $0$ pour le tore, $-2$ pour une surface à deux trous.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'La courbure se lit sur le transport parallèle : un vecteur promené autour d’un triangle revient tourné de l’intégrale de $K$. On découpe la surface en triangles, on additionne, et tout se simplifie sauf $2\\pi\\chi$.',
          limits: 'La somme affichée est une quadrature, exacte à quelques millièmes près. Le théorème de Gauss–Bonnet est admis dans le jeu ; la scène « Un vecteur qui revient tourné » en montre le premier morceau.',
        },
      ]}
      libre={
        <>
          {choisir}
          {cabosser}
        </>
      }
    />
  );
}
