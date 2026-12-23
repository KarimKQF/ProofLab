/**
 * Atelier : la forme en relief, avec l'outil choisi posé dessus (courbure, plan tangent, normale
 * promenée, géodésiques, loupe). Tout ce qui est dessiné vient de `mesures.ts`.
 */
import { useMemo, useState } from 'react';
import { Arrow3, Patch3, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Aiguilles3, Disque3, Lignes3, Surface3, type Aiguille } from '@/formes/relief';
import { AIDE, BORD, OBJET, RESULTAT, Toile3D } from '@/scenes/kit';
import { add3, mul3, unit3 } from '@/panneau/geometrie';
import { useEncre } from '@/panneau/outils3d';
import { FAUX } from '@/panneau/outils';
import { carteOutil, type Forme, type Outil } from './galerie';
import { normaleSuivie, quadrillage, type P2, type V3 } from './geometrie';
import { traces, type AuPoint, type Loupe, type Maille } from './mesures';

const ORIGINE: V3 = [0, 0, 0];

export interface VueForme {
  forme: Forme;
  r: number;
  outil: Outil | 'forme';
  mailles: readonly Maille[];
  couleurs: readonly Float32Array[] | null;
  lignes: V3[][];
  /** Point choisi, dans la carte du maillage ; absent si la forme n'en propose pas. */
  uv: P2 | null;
  onPoint?: (uv: P2) => void;
  /** Avancement de la normale le long de la boucle. */
  tour: number;
  point: AuPoint | null;
  chemins: { p: V3[]; atteint: boolean }[] | null;
  cercle: (V3 | null)[] | null;
  loupe: Loupe | null;
  fautes: boolean;
}

/** Suites de points consécutifs : un cercle entamé par le bord se dessine en plusieurs arcs. */
function arcs(points: readonly (V3 | null)[]): V3[][] {
  const out: V3[][] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [p, q] = [points[i]!, points[(i + 1) % n]!];
    if (!p || !q) continue;
    if (out.at(-1)?.at(-1) === p) out.at(-1)!.push(q);
    else out.push([p, q]);
  }
  return out;
}

/** Petite sphère de la loupe : un voile et quelques cercles, pour ne pas couvrir ce qu'elle découpe. */
function Bulle({ c, r, color, voile = 0.1 }: { c: V3; r: number; color: string; voile?: number }) {
  const lignes = useMemo(() => quadrillage((u, v) => [c[0] + r * Math.sin(u) * Math.cos(v), c[1] + r * Math.sin(u) * Math.sin(v), c[2] + r * Math.cos(u)], [0, Math.PI], [0, 2 * Math.PI], 4, 6), [c, r]);
  return (
    <group>
      <mesh position={c}>
        <sphereGeometry args={[r, 40, 28]} />
        <meshBasicMaterial color={color} transparent opacity={voile} depthWrite={false} />
      </mesh>
      <Lignes3 lignes={lignes} color={color} opacity={0.3} />
    </group>
  );
}

function Promenade({ forme, r, t }: { forme: Forme; r: number; t: number }) {
  const N = 96;
  const { base, n } = useMemo(() => {
    const { f } = carteOutil(forme, r, forme.point?.depart ?? [0, 0]);
    return { base: Array.from({ length: N + 1 }, (_, i) => f(...forme.boucle!(i / N))), n: normaleSuivie(f, forme.boucle!, N).n };
  }, [forme, r]);
  const i = Math.round(t * N);
  const L = 0.62;
  const passees = useMemo<Aiguille[]>(() => Array.from({ length: Math.floor(i / 4) }, (_, k) => ({ p: base[4 * k]!, d: mul3(n[4 * k]!, 0.42) })), [base, n, i]);
  return (
    <group>
      <Polyline3 points={base} color={AIDE} width={1.1} />
      <Aiguilles3 liste={passees} color={RESULTAT} largeur={0.014} />
      <Arrow3 a={base[0]!} b={add3(base[0]!, n[0]!, L)} color={BORD} width={1.25} />
      <Arrow3 a={base[i]!} b={add3(base[i]!, n[i]!, L)} color={RESULTAT} width={1.35} />
      <Point3 p={base[i]!} color={RESULTAT} size={0.045} />
    </group>
  );
}

export function Atelier({ forme, r, outil, mailles, couleurs, lignes, uv, onPoint, tour, point, chemins, cercle, loupe, fautes }: VueForme) {
  const encre = useEncre();
  // La toile garde la caméra de la première forme ; `view` la fait glisser ensuite.
  const [depart] = useState(() => forme.camera as [number, number, number]);
  const f = useMemo(() => forme.fautes?.(r) ?? {}, [forme, r]);
  const verdict = forme.verdict(r);
  // Une surface qui se recoupe n'a pas de défaut : c'est le dessin qui manque de place.
  const teinteFaute = verdict === 'immergee' ? BORD : FAUX;
  const opaque = outil === 'courbure' || outil === 'forme';
  const surface = opaque ? 1 : outil === 'voisinage' ? 0.36 : 0.55;
  const centre = point?.r.p ?? null;
  return (
    <Toile3D hauteur="var(--h-atelier)" etroit={1.05} label={`${forme.nom}, en relief`} camera={depart} view={forme.camera as [number, number, number]}>
      {/* Un peu de lumière depuis l'observateur : aucune face visible ne reste sombre. */}
      <directionalLight position={forme.camera} intensity={0.6} />
      {mailles.map((m, i) => (
        <Surface3 key={i} m={m} color={OBJET} couleurs={outil === 'courbure' ? couleurs?.[i] : null} opacity={surface} onPoint={uv && onPoint && i === 0 ? onPoint : undefined} />
      ))}
      <Lignes3 lignes={lignes} color={opaque ? '#1d2733' : encre} opacity={opaque ? 0.3 : 0.22} />
      {forme.id === 'antenne' && f.lignes?.map((l, i) => <Polyline3 key={i} points={l} color={OBJET} width={2.6} />)}
      {fautes && (
        <>
          {f.lignes?.map((l, i) => <Polyline3 key={`l${i}`} points={l} color={teinteFaute} width={forme.id === 'antenne' ? 2.9 : 1.7} />)}
          {f.points?.map((p, i) => <Point3 key={`p${i}`} p={p} color={teinteFaute} size={0.065} />)}
        </>
      )}

      {outil === 'courbure' && centre && <Point3 p={centre} color="#12181f" size={0.045} />}
      {outil === 'tangent' && point && centre && (
        <>
          <Patch3 c={centre} a={unit3(point.r.fu)} b={unit3(add3(point.r.fv, unit3(point.r.fu), -(point.r.fv[0] * unit3(point.r.fu)[0] + point.r.fv[1] * unit3(point.r.fu)[1] + point.r.fv[2] * unit3(point.r.fu)[2])))} s={0.55} color={encre} opacity={0.22} trait={0.45} />
          <Polyline3 points={point.axes[0]} color={AIDE} width={1.9} />
          <Polyline3 points={point.axes[1]} color={BORD} width={1.9} />
          <Arrow3 a={centre} b={add3(centre, point.r.n, 0.62)} color={RESULTAT} width={1.3} />
          <Point3 p={centre} color={RESULTAT} size={0.05} />
        </>
      )}

      {outil === 'normale' && forme.boucle && <Promenade forme={forme} r={r} t={tour} />}

      {outil === 'geodesiques' && chemins && (
        <>
          {chemins.map((c, i) => (i % 2 === 0 && c.p.length > 1 ? <Polyline3 key={i} points={c.p} color={AIDE} width={0.85} /> : null))}
          {cercle && arcs(cercle).map((a, i) => <Polyline3 key={`c${i}`} points={a} color={RESULTAT} width={2} />)}
          {centre && <Point3 p={centre} color={RESULTAT} size={0.05} />}
        </>
      )}

      {outil === 'voisinage' && loupe && (
        <>
          <Bulle c={loupe.centre} r={loupe.eps} color={encre} voile={0.14} />
          {loupe.nappes.map((n, i) => {
            const t = traces(n);
            return (
              <group key={i}>
                {t.cercle.map((l, k) => <Polyline3 key={`c${k}`} points={l} color={RESULTAT} width={2} />)}
                {t.bord.map((l, k) => <Polyline3 key={`b${k}`} points={l} color={BORD} width={1.8} />)}
              </group>
            );
          })}
          {loupe.isoles.map((p, i) => <Point3 key={i} p={p} color={RESULTAT} size={0.055} />)}
        </>
      )}
    </Toile3D>
  );
}

/** Le petit morceau, seul et agrandi : ce que verrait un habitant très myope de la surface. */
export function VueDeLoupe({ loupe, camera, pointe }: { loupe: Loupe; camera: V3; pointe: boolean }) {
  const encre = useEncre();
  const zoom = (p: V3): V3 => mul3(add3(p, loupe.centre, -1), 1 / loupe.eps);
  const nappes = useMemo(() => loupe.nappes.map((n) => ({ rayons: n.rayons.map((x) => x.map(zoom)), atteint: n.atteint })), [loupe]);
  const cam = mul3(unit3(camera), 3.15) as [number, number, number];
  return (
    <Toile3D hauteur="100%" outils={false} label="Le voisinage du point, agrandi" camera={cam} view={cam}>
      <Bulle c={ORIGINE} r={1} color={encre} voile={0.06} />
      {nappes.map((n, i) => {
        const t = traces(n);
        return (
          <group key={i}>
            <Disque3 rayons={n.rayons} color={OBJET} opacity={0.72} />
            {t.cercle.map((l, k) => <Polyline3 key={`c${k}`} points={l} color={RESULTAT} width={3} />)}
            {t.bord.map((l, k) => <Polyline3 key={`b${k}`} points={l} color={BORD} width={2.6} />)}
          </group>
        );
      })}
      {loupe.isoles.map((p, i) => (
        <group key={i}>
          <Polyline3 points={[[0, 0, 0], zoom(p)]} color={OBJET} width={3} />
          <Point3 p={zoom(p)} color={RESULTAT} size={0.09} />
        </group>
      ))}
      <Point3 p={[0, 0, 0]} color={pointe ? FAUX : encre} size={0.07} />
    </Toile3D>
  );
}
