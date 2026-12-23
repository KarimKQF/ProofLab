/** Vignettes de la galerie : chaque forme peinte une fois, du fond vers l'avant, avec un éclairage simple. */
import { useEffect, useRef } from 'react';
import { add3, cross, dot3, norm3, unit3 } from '@/panneau/geometrie';
import type { Forme } from './galerie';
import { niveau, type V3 } from './geometrie';
import { regard } from './mesures';

interface Facette {
  p: V3[];
  loin: number;
  ton: number;
}
const SOMBRE = [28, 62, 112] as const;
const CLAIR = [158, 200, 246] as const;
const LUMIERE = unit3([0.55, -0.35, 1]);

function facettes(forme: Forme, d: V3): Facette[] {
  const out: Facette[] = [];
  const ajoute = (p: V3[]) => {
    const n = unit3(cross(add3(p[1]!, p[0]!, -1), add3(p[2]!, p[0]!, -1)));
    const c = p.reduce((s, x) => add3(s, x, 1 / p.length), [0, 0, 0] as V3);
    // Deux faces : on éclaire celle qui regarde l'observateur.
    const vers = dot3(n, d) < 0 ? -1 : 1;
    out.push({ p, loin: dot3(c, d), ton: 0.28 + 0.72 * Math.max(0, vers * dot3(n, LUMIERE)) });
  };
  if (forme.niveau) {
    const m = niveau(forme.niveau.F, 0, forme.niveau.R, 26);
    const P = (i: number): V3 => [m.positions[3 * i]!, m.positions[3 * i + 1]!, m.positions[3 * i + 2]!];
    for (let i = 0; i < m.index.length; i += 3) {
      const t = [P(m.index[i]!), P(m.index[i + 1]!), P(m.index[i + 2]!)];
      if (norm3(cross(add3(t[1]!, t[0]!, -1), add3(t[2]!, t[0]!, -1))) > 1e-7) ajoute(t);
    }
    return out;
  }
  for (const { f, u, v, mailles } of forme.pieces(forme.reglage?.init ?? 0)) {
    const [nu, nv] = [Math.max(6, Math.round(mailles[0] / 2.4)), Math.max(6, Math.round(mailles[1] / 2.4))];
    const at = (i: number, j: number): V3 => f(u[0] + ((u[1] - u[0]) * i) / nu, v[0] + ((v[1] - v[0]) * j) / nv);
    // Aux pôles, deux coins se confondent : la normale est prise sur une diagonale.
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) ajoute([at(i + 0.02, j + 0.01), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
  }
  return out;
}

function peindre(c: CanvasRenderingContext2D, forme: Forme, W: number, H: number): void {
  const { d, droite, haut } = regard(forme.camera);
  const plat = (p: V3): [number, number] => [dot3(p, droite), dot3(p, haut)];
  const liste = facettes(forme, d).sort((a, b) => a.loin - b.loin);
  const fautes = forme.fautes?.(forme.reglage?.init ?? 0) ?? {};
  const tous = [...liste.flatMap((x) => x.p), ...(fautes.lignes ?? []).flat()].map(plat);
  const [x0, x1] = [Math.min(...tous.map((p) => p[0])), Math.max(...tous.map((p) => p[0]))];
  const [y0, y1] = [Math.min(...tous.map((p) => p[1])), Math.max(...tous.map((p) => p[1]))];
  const k = Math.min((0.88 * W) / (x1 - x0), (0.86 * H) / (y1 - y0));
  const ecran = (p: V3): [number, number] => {
    const [x, y] = plat(p);
    return [W / 2 + k * (x - (x0 + x1) / 2), H / 2 - k * (y - (y0 + y1) / 2)];
  };
  c.clearRect(0, 0, W, H);
  c.lineJoin = 'round';
  for (const { p, ton } of liste) {
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(...ecran(q)) : c.moveTo(...ecran(q))));
    c.closePath();
    c.fillStyle = `rgb(${SOMBRE.map((s, i) => Math.round(s + ton * (CLAIR[i]! - s))).join(',')})`;
    c.strokeStyle = c.fillStyle;
    c.lineWidth = 0.8;
    c.fill();
    c.stroke();
  }
  if (forme.id === 'antenne') {
    c.strokeStyle = `rgb(${CLAIR.join(',')})`;
    c.lineWidth = 0.03 * W;
    c.lineCap = 'round';
    for (const l of fautes.lignes ?? []) {
      c.beginPath();
      l.forEach((q, i) => (i ? c.lineTo(...ecran(q)) : c.moveTo(...ecran(q))));
      c.stroke();
    }
  }
}

export function Miniature({ forme, largeur = 104, hauteur = 72 }: { forme: Forme; largeur?: number; hauteur?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Sans toile 2D (tests), la vignette reste vide : le nom de la forme suffit.
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const c = ref.current?.getContext('2d');
    if (c) peindre(c, forme, 2 * largeur, 2 * hauteur);
  }, [forme, largeur, hauteur]);
  return <canvas ref={ref} width={2 * largeur} height={2 * hauteur} style={{ width: largeur, height: hauteur }} className="block max-w-full" aria-hidden />;
}
