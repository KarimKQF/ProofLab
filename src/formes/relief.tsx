/**
 * Pièces en relief des surfaces : lignes fines regroupées en un seul tracé, aiguilles (champs
 * de vecteurs), maillages de surfaces de niveau. Chaque géométrie est libérée au démontage.
 */
import { useEffect, useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, Color, DoubleSide } from 'three';
import { base2, norm3, unit3, type V3 } from '@/panneau/geometrie';
import type { Maillage, P2 } from './geometrie';

function useGeometrie(fabrique: () => BufferGeometry, deps: unknown[]): BufferGeometry {
  const g = useMemo(fabrique, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

/** Faisceau de lignes fines (un pixel) : quadrillage d'une surface, parallèles, méridiens. */
export function Lignes3({ lignes, color, opacity = 0.35 }: { lignes: readonly (readonly V3[])[]; color: string; opacity?: number }) {
  const g = useGeometrie(() => {
    const p: number[] = [];
    for (const l of lignes) for (let i = 1; i < l.length; i++) p.push(...l[i - 1]!, ...l[i]!);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
    return geo;
  }, [lignes]);
  return (
    <lineSegments geometry={g}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

export interface Aiguille {
  p: V3;
  /** Direction et longueur. */
  d: V3;
  color?: string;
}
/** Champ de vecteurs : des aiguilles à quatre pans, fines au bout, en un seul maillage. */
export function Aiguilles3({ liste, color, largeur = 0.022 }: { liste: readonly Aiguille[]; color: string; largeur?: number }) {
  const g = useGeometrie(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const index: number[] = [];
    const teinte = new Color();
    for (const { p, d, color: c } of liste) {
      const l = norm3(d);
      if (l < 1e-6) continue;
      const [a, b] = base2(unit3(d));
      const w = Math.min(largeur, l * 0.3);
      const k = pos.length / 3;
      teinte.set(c ?? color);
      for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) pos.push(p[0] + w * (x * a[0] + y * b[0]), p[1] + w * (x * a[1] + y * b[1]), p[2] + w * (x * a[2] + y * b[2]));
      pos.push(p[0] + d[0], p[1] + d[1], p[2] + d[2]);
      for (let i = 0; i < 5; i++) col.push(teinte.r, teinte.g, teinte.b);
      for (let i = 0; i < 4; i++) index.push(k + i, k + ((i + 1) % 4), k + 4);
      index.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    geo.setIndex(index);
    return geo;
  }, [liste, color, largeur]);
  return (
    <mesh geometry={g}>
      <meshBasicMaterial vertexColors side={DoubleSide} />
    </mesh>
  );
}

/** Three.js attend des couleurs de sommets linéaires ; les nôtres sont écrites en sRGB. */
const lineaire = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/**
 * Surface maillée : normales exactes, couleurs par sommet facultatives. Un clic (sans glisser)
 * rend le point (u, v) de la carte sous le curseur.
 */
export function Surface3({ m, color, couleurs, opacity = 1, onPoint }: { m: Maillage & { uv?: Float32Array }; color: string; couleurs?: Float32Array | null; opacity?: number; onPoint?: (uv: P2) => void }) {
  const g = useGeometrie(() => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(m.positions, 3));
    geo.setAttribute('normal', new BufferAttribute(m.normales, 3));
    if (m.uv) geo.setAttribute('uv', new BufferAttribute(m.uv, 2));
    if (couleurs) geo.setAttribute('color', new BufferAttribute(couleurs.map(lineaire), 3));
    geo.setIndex(new BufferAttribute(m.index, 1));
    return geo;
  }, [m, couleurs]);
  const clic = (e: ThreeEvent<MouseEvent>) => {
    if (!onPoint || !e.uv || e.delta > 4) return;
    e.stopPropagation();
    onPoint([e.uv.x, e.uv.y]);
  };
  return (
    <mesh geometry={g} onClick={onPoint ? clic : undefined}>
      <meshStandardMaterial key={couleurs ? 'teinte' : 'unie'} color={couleurs ? '#ffffff' : color} vertexColors={Boolean(couleurs)} side={DoubleSide} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} roughness={0.72} polygonOffset polygonOffsetFactor={1} polygonOffsetUnits={1} />
    </mesh>
  );
}

/** Morceau de surface balayé par des rayons partis d'un centre (petit disque, demi-disque). */
export function Disque3({ rayons, color, opacity = 0.5 }: { rayons: readonly (readonly V3[])[]; color: string; opacity?: number }) {
  const g = useGeometrie(() => {
    const m = rayons[0]?.length ?? 0;
    const pos = new Float32Array(rayons.flat(2));
    const index: number[] = [];
    for (let i = 0; i + 1 < rayons.length; i++) for (let k = 0; k + 1 < m; k++) index.push(i * m + k, i * m + k + 1, (i + 1) * m + k + 1, i * m + k, (i + 1) * m + k + 1, (i + 1) * m + k);
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }, [rayons]);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color={color} side={DoubleSide} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} roughness={0.7} />
    </mesh>
  );
}

/** Surface donnée par ses triangles et ses normales (surface de niveau). */
export function Maillage3({ m, color, opacity = 0.9 }: { m: Maillage; color: string; opacity?: number }) {
  const g = useGeometrie(() => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(m.positions, 3));
    geo.setAttribute('normal', new BufferAttribute(m.normales, 3));
    geo.setIndex(new BufferAttribute(m.index, 1));
    return geo;
  }, [m]);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color={color} side={DoubleSide} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} roughness={0.7} />
    </mesh>
  );
}
