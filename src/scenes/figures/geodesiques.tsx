/**
 * Deux géodésiques parties côte à côte, dans des directions parallèles. L'écart suit
 * J″ + KJ = 0 : cos t sur la sphère, constant sur le cylindre, croissant sur la selle. Les
 * géodésiques sont intégrées numériquement et testées contre les solutions exactes.
 */
import { useMemo, useState } from 'react';
import { ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice, Curve, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { courbures, direction, geodesique, quadrillage, repere, type Carte } from '@/formes/geometrie';
import { cylindre, selle, sphere, TAU } from '@/formes/surfaces';
import { cross, dist3, dot3 } from '@/panneau/geometrie';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, lignes, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Surface = 'sphere' | 'cylindre' | 'selle';
const SURFACES: { id: Surface; label: string }[] = [
  { id: 'sphere', label: 'Sphère' },
  { id: 'cylindre', label: 'Cylindre' },
  { id: 'selle', label: 'Selle' },
];
const LONG = 2.6;
const ECART = 0.16;
interface Terrain { f: Carte; u: [number, number, number]; v: [number, number, number]; depart: [number, number]; theta: number; camera: [number, number, number] }
const TERRAINS: Record<Surface, Terrain> = {
  // Départ sur l'équateur, vers le nord.
  sphere: { f: sphere(1.15), u: [0, Math.PI, 60], v: [0, TAU, 96], depart: [Math.PI / 2, 0], theta: Math.PI, camera: [3.6, -0.6, 1.9] },
  cylindre: { f: cylindre(0.85), u: [0, TAU, 96], v: [-1.2, 1.2, 24], depart: [-0.9, -0.85], theta: 0.62, camera: [3.3, -2.9, 1.9] },
  selle: { f: selle(0.55), u: [-1.4, 1.4, 48], v: [-1.25, 1.25, 48], depart: [-1.05, -0.05], theta: 0, camera: [1.95, -3.7, 2.85] },
};
/** Les deux marches : la seconde part à la distance ECART, perpendiculairement, sa direction transportée. */
function marches({ f, depart, theta }: Terrain) {
  const a = geodesique(f, ...depart, theta, LONG);
  // On rejoint le second départ par la géodésique perpendiculaire ; son vitesse finale, tournée d'un quart de tour, est la direction transportée.
  const pont = geodesique(f, ...depart, theta + Math.PI / 2, ECART, 0.01);
  const [p, q] = [pont.uv.at(-1)!, pont.uv.at(-2)!];
  const r = repere(f, ...p);
  const [x1, x0] = [f(...p), f(...q)];
  const vit = [x1[0] - x0[0], x1[1] - x0[1], x1[2] - x0[2]] as [number, number, number];
  const e1 = direction(r, 0);
  const e2 = cross(r.n, e1);
  const theta2 = Math.atan2(dot3(vit, e2), dot3(vit, e1)) - Math.PI / 2;
  const b = geodesique(f, ...p, theta2, LONG);
  return { a, b };
}

export default function Geodesiques() {
  const [s, setS] = useState<Surface>('sphere');
  const [t, setT] = useState(0);
  const put = (x: Surface, y: number) => () => {
    setS(x);
    setT(y);
  };
  const terrain = TERRAINS[s];
  const { a, b } = useMemo(() => marches(terrain), [terrain]);
  const n = a.p.length - 1;
  const i = Math.round((t / LONG) * n);
  const quad = useMemo(() => quadrillage(terrain.f, [terrain.u[0], terrain.u[1]], [terrain.v[0], terrain.v[1]], s === 'selle' ? 12 : 12, s === 'cylindre' ? 6 : 16), [terrain, s]);
  const K = courbures(terrain.f, ...a.uv[i]!).K;
  const ecart = dist3(a.p[i]!, b.p[i]!) / ECART;
  const relatif = a.p.map((p, k): P2 => [(k * LONG) / n, dist3(p, b.p[k]!) / ECART]);
  const modele = a.J.map((j, k): P2 => [(k * LONG) / n, Math.abs(j)]);
  const haut = Math.max(1.35, ...relatif.map((p) => p[1])) * 1.12;
  const marcher = <Reglage label="Distance parcourue" value={t} min={0} max={LONG} onChange={setT} format={(v) => f2(v)} duree={4200} />;
  const choisir = <Choice name="Surface" value={s} onChange={(x) => put(x, 0)()} options={SURFACES} />;

  return (
    <GuidedScene
      id="geodesiques"
      figure={
        <>
          <Toile3D etroit={1.05} hauteur="var(--h-moyenne)" label={`${SURFACES.find((x) => x.id === s)!.label} : après ${f2(t)}, l’écart entre les deux chemins vaut ${f2(ecart)} fois l’écart de départ`} camera={terrain.camera} view={terrain.camera}>
            <ParamSurface f={terrain.f} u={terrain.u} v={terrain.v} color={OBJET} opacity={0.5} deps={[s]} />
            <Lignes3 lignes={quad} color="#dfe9f7" opacity={0.28} />
            {([[a, RESULTAT], [b, BORD]] as const).map(([m, color]) => (
              <group key={color}>
                {i > 0 && <Polyline3 points={m.p.slice(0, i + 1)} color={color} width={1.8} />}
                <Point3 p={m.p[0]!} color={color} size={0.045} />
                <Point3 p={m.p[i]!} color={color} size={0.07} />
              </group>
            ))}
            <Polyline3 points={[a.p[i]!, b.p[i]!]} color={AIDE} width={1.4} />
          </Toile3D>
          <Cadre titre="Écart entre les deux chemins, rapporté à l’écart de départ" className="mt-3">
            <Plot xDomain={[-0.05, LONG + 0.05]} yDomain={[-0.18 * haut, haut]} width={760} height={150} padding={8} grid={false} ariaLabel={`Écart relatif ${f2(ecart)} après une distance ${f2(t)}`}>
              <Segment a={[0, 0]} b={[LONG, 0]} color="var(--line-strong)" />
              <Segment a={[0, 1]} b={[LONG, 1]} color="var(--line-strong)" dash="3 5" />
              <Curve points={modele} color="var(--text-3)" width={1.6} dash="5 4" />
              {i > 0 && <Curve points={relatif.slice(0, i + 1)} color={AIDE} width={2.8} />}
              <Dot x={(i * LONG) / n} y={ecart} r={5.5} color={AIDE} />
              <Label x={0} y={1} dx={4} dy={-6} text="1" size={13} color="var(--text-2)" />
              <Label x={LONG} y={0} dx={-4} dy={17} text="distance parcourue" anchor="end" size={13} color="var(--text-2)" />
            </Plot>
          </Cadre>
        </>
      }
      readings={[
        { label: 'Écart relatif', value: f2(ecart), status: 'numerique' },
        { label: 'Courbure $K$ sous le premier point', value: `$${f2(K).replace(',', '{,}')}$`, status: 'numerique' },
      ]}
      note="En pointillé : la solution de $J''+KJ=0$, valable pour deux chemins infiniment proches."
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, puisqu’elles vont tout droit', 'Elles finissent toujours par se rapprocher', 'Cela dépend de la surface'],
          ok: 2,
          why: 'Cela dépend de la courbure. Positive, elle rapproche les chemins droits ; nulle, elle les laisse parallèles ; négative, elle les écarte.',
        },
        {
          kind: 'geste',
          ask: 'Fais marcher les deux fourmis sur la sphère.',
          enter: put('sphere', 0),
          controls: marcher,
          done: s === 'sphere' && t >= 1.7,
          seen: 'Elles se croisent au pôle, sans avoir jamais tourné. Leur écart a suivi la courbe d’un cosinus.',
        },
        {
          kind: 'geste',
          ask: 'Même marche sur le cylindre.',
          enter: put('cylindre', 0),
          controls: marcher,
          done: s === 'cylindre' && t >= 1.7,
          seen: 'L’écart ne bouge pas. Un cylindre se déroule sur un plan : vu de l’intérieur, il est plat.',
        },
        {
          kind: 'geste',
          ask: 'Et sur la selle ?',
          enter: put('selle', 0),
          controls: marcher,
          done: s === 'selle' && t >= 1.7,
          seen: 'Elles s’éloignent, de plus en plus vite. Un arpenteur pourrait ainsi mesurer la courbure sans quitter la surface.',
        },
        {
          kind: 'formule',
          enter: put('sphere', 1.1),
          intro: 'L’écart $J$ entre deux chemins droits voisins obéit à une équation de ressort, dont la raideur est la courbure :',
          formula: lignes(`${col(AIDE, 'J')}''+${col(OBJET, 'K')}\\,${col(AIDE, 'J')}=0`, `${col(AIDE, 'J')}(0)=1,\\quad ${col(AIDE, 'J')}'(0)=0`),
          legend: [
            { color: AIDE, text: 'L’écart, rapporté à l’écart de départ.' },
            { color: OBJET, text: 'La courbure de la surface sous les pieds : $K>0$ rappelle, $K<0$ repousse.' },
          ],
        },
        {
          kind: 'preuve',
          body: '« Tout droit » veut dire $\\nabla_{\\gamma\'}\\gamma\'=0$ : le vecteur directeur est transporté parallèlement. Le théorème de Levi-Civita garantit qu’il n’y a qu’une façon raisonnable de définir ce $\\nabla$, à partir des seules longueurs.',
          limits: 'L’équation est exacte pour deux chemins infiniment proches ; ici ils sont à distance finie, d’où un léger décalage avec le pointillé. Les chemins sont calculés pas à pas.',
        },
      ]}
      libre={
        <>
          {choisir}
          {marcher}
        </>
      }
    />
  );
}
