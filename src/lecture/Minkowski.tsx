/** Une tranche d'espace qui s'appuie sur un cercle, dans l'espace-temps de Minkowski (le temps est vertical). */
import { useMemo } from 'react';
import { Arrow3, ParamSurface, Polyline3, Segment3, type V3 } from '@/atlas-interactif/kit3d';
import { AIDE, BORD, GRIS, HAUTEUR, OBJET, RESULTAT, Toile3D } from './kit';

const LUMIERE = '#c9a227';
const TOUR = Array.from({ length: 121 }, (_, j) => (2 * Math.PI * j) / 120);

/**
 * `hauteur` : t = f(r), nulle au bord r = 1. `angle` : angle hyperbolique de la tranche au bord.
 * `repere` : montre aussi, en gris, le disque plat appuyé sur le même bord.
 */
export function Tranche({ hauteur, angle, label, repere = false }: { hauteur: (r: number) => number; angle: number; label: string; repere?: boolean }) {
  const f = (r: number, a: number): V3 => [r * Math.cos(a), r * Math.sin(a), hauteur(r)];
  const bord = useMemo(() => TOUR.map((a): V3 => [Math.cos(a), Math.sin(a), 0]), []);
  // Un point du bord, à droite de la vue. Les deux normales y sont dessinées à la même échelle,
  // réduite quand la tranche est très inclinée pour qu'elles restent dans le cadre.
  const a0 = -0.35;
  const p: V3 = [Math.cos(a0), Math.sin(a0), 0];
  const [ch, sh] = [Math.cosh(angle), Math.sinh(angle)];
  const taille = 0.5 * Math.min(1, 1.3 / ch);
  const vers = (radial: number, temps: number, l = taille): V3 => [p[0] * (1 + l * radial), p[1] * (1 + l * radial), l * temps];
  return (
    <Toile3D
      label={label}
      hauteur={HAUTEUR}
      camera={[1.5, -3.5, 1.75]}
      etroit={1.25}
      labels={[
        { id: 'sigma', p: [-1.04, -0.34, 0.1], text: 'Σ', color: BORD },
        { id: 't', p: [0, 0, 1.3], text: 'temps', color: GRIS },
        { id: 'N', p: vers(ch, sh, 1.15 * taille), text: 'N', color: RESULTAT },
        { id: 'tau', p: vers(sh, ch, 1.15 * taille), text: 'τ', color: AIDE },
      ]}
    >
      <Segment3 a={[0, 0, -0.9]} b={[0, 0, 1.2]} color={GRIS} width={1} />
      <ParamSurface f={f} u={[0, 1, 28]} v={[0, 2 * Math.PI, 72]} color={OBJET} opacity={0.6} deps={[hauteur]} />
      {[0.25, 0.5, 0.75].map((r) => <Polyline3 key={r} points={TOUR.map((a) => f(r, a))} color={OBJET} width={1} />)}
      {Array.from({ length: 8 }, (_, j) => <Polyline3 key={`m${j}`} points={Array.from({ length: 21 }, (_, i) => f(i / 20, (Math.PI * j) / 4))} color={OBJET} width={0.8} />)}
      <Polyline3 points={bord} color={BORD} width={3.6} />
      {repere && <ParamSurface f={(r, a) => [r * Math.cos(a), r * Math.sin(a), 0]} u={[0, 1, 10]} v={[0, 2 * Math.PI, 64]} color={GRIS} opacity={0.24} deps={[]} />}
      {/* Les deux directions de lumière : ni N ni τ ne peuvent les atteindre. */}
      <Segment3 a={vers(-1, -1, 0.95)} b={vers(1, 1, 0.95)} color={LUMIERE} width={1.4} dashed />
      <Segment3 a={vers(-1, 1, 0.95)} b={vers(1, -1, 0.95)} color={LUMIERE} width={1.4} dashed />
      <Arrow3 a={p} b={vers(ch, sh)} color={RESULTAT} />
      <Arrow3 a={p} b={vers(sh, ch)} color={AIDE} />
    </Toile3D>
  );
}
