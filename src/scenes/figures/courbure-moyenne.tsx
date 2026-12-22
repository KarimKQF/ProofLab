/**
 * Pousser une surface le long de sa normale. Un petit carré de courbures principales k₁, k₂
 * voit son aire multipliée par (1 + t k₁)(1 + t k₂) : la pente au départ est H = k₁ + k₂.
 * Dôme, cylindre, plan et creux ont le même facteur en tout point ; pour la selle, il est
 * donné au centre.
 */
import { useMemo, useState } from 'react';
import { ParamSurface, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { Choice, Curve, Dot, f2, Label, Plot, Segment } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, Cadre, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';
import { facteurAire, type V3 } from '../math';

type Forme = 'dome' | 'cylindre' | 'plan' | 'selle' | 'creux';
const A = 1.5;
const KS = 0.62;
const FORMES: Record<Forme, { nom: string; k: [number, number]; X: (u: number, v: number) => V3; N: (u: number, v: number) => V3 }> = {
  dome: {
    nom: 'Dôme',
    k: [1 / A, 1 / A],
    X: (u, v) => boule(u, v, A, -A),
    N: (u, v) => boule(u, v, 1, 0),
  },
  cylindre: {
    nom: 'Cylindre',
    k: [1 / A, 0],
    X: (u, v) => [A * Math.sin(u / A), v, A * Math.cos(u / A) - A],
    N: (u) => [Math.sin(u / A), 0, Math.cos(u / A)],
  },
  plan: { nom: 'Plan', k: [0, 0], X: (u, v) => [u, v, 0], N: () => [0, 0, 1] },
  selle: {
    nom: 'Selle',
    k: [KS, -KS],
    X: (u, v) => [u, v, (-KS * (u * u - v * v)) / 2],
    N: (u, v) => {
      const w = Math.hypot(KS * u, KS * v, 1);
      return [(KS * u) / w, (-KS * v) / w, 1 / w];
    },
  },
  creux: {
    nom: 'Creux',
    k: [-1 / A, -1 / A],
    X: (u, v) => {
      const [x, y, z] = boule(u, v, A, -A);
      return [x, y, -z];
    },
    N: (u, v) => {
      const [x, y, z] = boule(u, v, 1, 0);
      return [-x, -y, z];
    },
  },
};
/** Calotte sphérique paramétrée par (u, v) : point à distance hypot(u, v) du sommet. */
function boule(u: number, v: number, r: number, dz: number): V3 {
  const d = Math.hypot(u, v);
  const s = d < 1e-9 ? 1 / A : Math.sin(d / A) / d;
  return [r * s * u, r * s * v, r * Math.cos(d / A) + dz];
}

const C0 = 0.34;
const decal = (f: Forme, t: number) => (u: number, v: number): V3 => {
  const X = FORMES[f].X(u, v);
  const N = FORMES[f].N(u, v);
  return [X[0] + t * N[0], X[1] + t * N[1], X[2] + t * N[2]];
};
const bord = (f: Forme, t: number, c: number): V3[] => {
  const g = decal(f, t);
  const pts: V3[] = [];
  for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]] as const)
    for (let k = 0; k < 12; k++) pts.push(g(c * (a[0] + ((b[0] - a[0]) * k) / 12), c * (a[1] + ((b[1] - a[1]) * k) / 12)));
  return [...pts, pts[0]!];
};

const T = 0.6;
function Aire({ forme, t }: { forme: Forme; t: number }) {
  const [k1, k2] = FORMES[forme].k;
  const f = facteurAire(k1, k2, t);
  const pts = Array.from({ length: 61 }, (_, i) => [(T * i) / 60, facteurAire(k1, k2, (T * i) / 60)] as [number, number]);
  const H = k1 + k2;
  return (
    <Cadre titre="Aire du petit carré, comparée au départ" className="mt-3">
      <Plot xDomain={[0, T]} yDomain={[0, 2.1]} width={760} height={200} padding={32} grid={false} ariaLabel={`Facteur d’aire ${f2(f)} pour un déplacement ${f2(t)} ; pente au départ ${f2(H)}.`}>
        <Segment a={[0, 1]} b={[T, 1]} color="var(--line-strong)" dash="4 5" />
        <Label x={0} y={1} text="× 1" dx={-26} dy={4} color="var(--text-2)" />
        <Label x={T} y={0} text="distance poussée" anchor="end" dy={16} color="var(--text-3)" />
        <Segment a={[0, 1]} b={[T, 1 + T * H]} color={AIDE} width={1.8} dash="7 5" />
        <Curve points={pts} color={RESULTAT} width={2.8} />
        <Dot x={t} y={f} r={6.5} color={RESULTAT} />
        <Label x={t} y={f} text={`× ${f2(f)}`} dx={t > T * 0.85 ? -52 : 11} dy={-9} />
      </Plot>
    </Cadre>
  );
}

export default function CourbureMoyenne() {
  const [forme, setForme] = useState<Forme>('dome');
  const [t, setT] = useState(0);
  const put = (f: Forme, d: number) => () => {
    setForme(f);
    setT(d);
  };
  const [k1, k2] = FORMES[forme].k;
  const H = k1 + k2;
  const base = useMemo(() => decal(forme, 0), [forme]);
  const haut = useMemo(() => decal(forme, t), [forme, t]);
  const coins = [
    [-1, -1], [1, -1], [1, 1], [-1, 1],
    [0, 0],
  ] as const;

  const pousser = <Reglage label="Pousser le long de la normale" value={t} min={0} max={T} step={0.01} onChange={setT} format={(v) => f2(v)} />;
  const choisir = (ids: Forme[]) => <Choice name="Surface" value={forme} onChange={setForme} options={ids.map((id) => ({ id, label: FORMES[id].nom }))} />;

  return (
    <GuidedScene
      id="courbure-moyenne"
      figure={
        <>
          <Toile3D label={`${FORMES[forme].nom} : un petit carré poussé de ${f2(t)} le long de la normale`} camera={[2.5, -3.1, 1.9]} hauteur="min(44vh, 420px)">
            <group position={[0, 0, forme === 'creux' ? -0.45 : 0.1]}>
              <ParamSurface f={base} u={[-1.15, 1.15, 40]} v={[-1.15, 1.15, 40]} color={OBJET} opacity={0.55} deps={[forme]} />
              <ParamSurface f={decal(forme, 0.006)} u={[-C0, C0, 12]} v={[-C0, C0, 12]} color={AIDE} opacity={0.95} deps={[forme]} />
              <Polyline3 points={bord(forme, 0.01, C0)} color="#0d6b66" width={1} />
              <ParamSurface f={haut} u={[-C0, C0, 12]} v={[-C0, C0, 12]} color={RESULTAT} opacity={0.92} deps={[haut]} />
              <Polyline3 points={bord(forme, t + 0.004, C0)} color="#9c4a1b" width={1} />
              {coins.map(([a, b]) => (
                <Segment3 key={`${a}${b}`} a={base(C0 * a, C0 * b)} b={decal(forme, Math.max(t, 0.02) + 0.28)(C0 * a, C0 * b)} color="#9aa6b8" width={0.8} />
              ))}
            </group>
          </Toile3D>
          <Aire forme={forme} t={t} />
        </>
      }
      readings={[
        { label: 'Courbures principales', value: `$${f2(k1)}$ et $${f2(k2)}$`, status: 'exact' },
        { label: 'Leur somme $H$', value: `$${f2(H)}$`, status: 'exact' },
      ]}
      note={forme === 'selle' ? 'Pour la selle, courbures et facteur d’aire sont donnés au centre.' : undefined}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, toujours', 'Elle peut augmenter, rester égale ou diminuer', 'Non, elle ne change jamais'],
          ok: 1,
          why: 'Tout dépend de la courbure moyenne $H$. L’aire grandit si $H>0$, diminue si $H<0$, et ne bouge pas au premier ordre si $H=0$.',
        },
        {
          kind: 'geste',
          ask: 'Pousse le petit carré du dôme vers l’extérieur.',
          enter: put('dome', 0),
          controls: pousser,
          done: t >= 0.35,
          seen: 'Les normales s’écartent, donc le carré s’agrandit. Ici $H>0$.',
        },
        {
          kind: 'geste',
          ask: 'Prends un creux, et pousse de nouveau.',
          enter: put('dome', 0),
          controls: <>{choisir(['dome', 'creux'])}{pousser}</>,
          done: forme === 'creux' && t >= 0.25,
          seen: 'Les normales se rapprochent : le carré rétrécit. Cette fois $H<0$.',
        },
        {
          kind: 'geste',
          ask: 'Prends la selle, et pousse un tout petit peu.',
          enter: put('dome', 0),
          controls: <>{choisir(['dome', 'creux', 'selle'])}{pousser}</>,
          done: forme === 'selle' && t >= 0.08,
          seen: 'Le carré s’ouvre dans un sens et se ferme dans l’autre. Au départ, les deux effets se compensent : la courbe part à plat, $H=0$. Un film de savon est dans ce cas.',
        },
        {
          kind: 'formule',
          enter: put('dome', 0.3),
          intro: 'La pente de l’aire, au départ, est la courbure moyenne :',
          formula: `${col(RESULTAT, '\\frac{d}{dt}\\Big|_{0}\\mathrm{aire}(\\Sigma_t)')}=\\int_{\\Sigma}${col(AIDE, 'H')}\\,dA,\\qquad ${col(AIDE, 'H=k_1+k_2')}`,
          legend: [
            { color: RESULTAT, text: 'La variation de l’aire quand on commence à pousser.' },
            { color: AIDE, text: 'La somme des deux courbures principales. Certains livres prennent la moyenne : vérifie toujours la convention.' },
          ],
        },
        {
          kind: 'preuve',
          enter: put('dome', 0.3),
          body: 'Le facteur d’aire est $\\det(I+tS)$, où $S$ est l’opérateur de forme. Sa dérivée en $0$ est la trace de $S$, donc $H$. C’est exactement le calcul demandé dans le résultat.',
          limits: 'La figure suit un petit carré et un petit déplacement. Une aire qui ne bouge pas au premier ordre n’est pas forcément la plus petite possible : il faut regarder le second ordre.',
        },
      ]}
      libre={
        <>
          {choisir(['dome', 'cylindre', 'plan', 'selle', 'creux'])}
          {pousser}
        </>
      }
    />
  );
}
