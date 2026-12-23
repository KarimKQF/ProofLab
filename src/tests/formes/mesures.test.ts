/** Mesures de l'atelier : maillages, courbure par la normale, géodésiques coupées au bord, voisinages. */
import { describe, expect, it } from 'vitest';
import { FORMES, FORME_BY_ID, rayonDe, zoneDuPoint } from '@/formes/galerie';
import type { P2 } from '@/formes/geometrie';
import { auPoint, bornesK, cercleGeodesique, courbureParNormale, debut, eventail, lignesDe, loupeAuPoint, loupeDeclaree, maillesDe, traces } from '@/formes/mesures';
import { dist3, dot3, norm3 } from '@/panneau/geometrie';

const PI = Math.PI;
const forme = (id: string) => FORME_BY_ID.get(id)!;
const tour = (id: string, r: number, uv: P2, rho: number) => {
  const f = forme(id);
  const L = rayonDe(f, r);
  return cercleGeodesique(eventail(f, r, uv).map((c) => debut(c, rho, L)));
};

describe('Maillages', () => {
  it.each(FORMES.map((f) => [f.id, f] as const))('%s : sommets, normales et courbures finis, quadrillage non vide', (_, f) => {
    const r = f.reglage?.init ?? 0;
    const m = maillesDe(f, r);
    for (const x of m) {
      for (const a of [x.positions, x.normales, x.K, x.uv]) expect(a.every(Number.isFinite)).toBe(true);
      expect(Math.max(...x.index)).toBe(x.K.length - 1);
      for (let i = 0; i < x.normales.length; i += 300) expect(norm3([x.normales[i]!, x.normales[i + 1]!, x.normales[i + 2]!])).toBeCloseTo(1, 4);
    }
    expect(lignesDe(f, r, m).length).toBeGreaterThan(8);
  });
  it('courbure totale par la normale : 2πχ, y compris quand le ballon devient un cube', () => {
    for (const id of ['sphere', 'ellipsoide', 'tore', 'deux-trous', 'klein', 'boy']) {
      const f = forme(id);
      expect(Math.abs(courbureParNormale(maillesDe(f, f.reglage?.init ?? 0)).total - 2 * PI * f.faits.chi), id).toBeLessThan(0.1);
    }
    for (const s of [0, 0.3, 0.6, 0.8, 0.93]) expect(Math.abs(courbureParNormale(maillesDe(forme('cube'), s)).total - 4 * PI), `cube ${s}`).toBeLessThan(0.35);
    const t = courbureParNormale(maillesDe(forme('tore'), 0.42));
    // Tore : la moitié extérieure porte 4π, la moitié intérieure −4π.
    expect(t.plus).toBeCloseTo(4 * PI, 1);
    expect(t.moins).toBeCloseTo(-4 * PI, 1);
  });
  it('bornes de K : −1 partout sur la pseudosphère, signes opposés sur le tore', () => {
    const [a, b] = bornesK(maillesDe(forme('pseudosphere'), 0));
    expect(a).toBeGreaterThan(-1.1);
    expect(b).toBeLessThan(-0.9);
    const t = bornesK(maillesDe(forme('tore'), 0.42));
    expect(t[0]).toBeCloseTo(-1 / (0.42 * 0.58), 1);
    expect(t[1]).toBeCloseTo(1 / (0.42 * 1.42), 1);
  });
});

describe('Au point', () => {
  it('les deux axes sont orthogonaux et passent par le point ; la sphère est ombilicale partout', () => {
    for (const f of FORMES.filter((x) => x.outils.includes('tangent'))) {
      const r = f.reglage?.init ?? 0;
      const a = auPoint(f, r, f.point!.depart);
      expect(Number.isFinite(a.c.K), f.id).toBe(true);
      for (const x of a.axes) expect(Math.min(...x.map((p) => dist3(p, a.r.p))), f.id).toBeLessThan(1e-6);
      if (!a.ombilic) {
        const t = a.axes.map((x) => {
          const i = x.findIndex((p) => dist3(p, a.r.p) < 1e-6);
          const [p, q] = [x[Math.max(0, i - 1)]!, x[Math.min(x.length - 1, i + 1)]!];
          return [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as [number, number, number];
        });
        expect(Math.abs(dot3(t[0]!, t[1]!)) / (norm3(t[0]!) * norm3(t[1]!)), f.id).toBeLessThan(0.06);
      }
    }
    expect(auPoint(forme('sphere'), 1, [1, 0]).ombilic).toBe(true);
    expect(auPoint(forme('selle'), 0.6, [0, 0]).c.K).toBeCloseTo(-4 * 0.36, 2);
  });
});

describe('Géodésiques', () => {
  it('cercles géodésiques : sin ρ sur la sphère, 2πρ sur le cylindre, sh ρ sur la pseudosphère', () => {
    expect(tour('sphere', 1, [1.05, -0.75], 1.2).longueur).toBeCloseTo(2 * PI * Math.sin(1.2), 2);
    expect(tour('sphere', 1, [1.05, -0.75], PI).longueur).toBeLessThan(0.01);
    expect(tour('cylindre', 0.8, [-0.85, 0.1], 0.7).longueur).toBeCloseTo(2 * PI * 0.7, 2);
    expect(tour('pseudosphere', 0, [-0.8, 1.35], 0.4).longueur).toBeCloseTo(2 * PI * Math.sinh(0.4), 2);
    expect(tour('paraboloide', 0.7, [0, 0], 0.6).longueur!).toBeLessThan(2 * PI * 0.6 - 0.05);
    expect(tour('selle', 0.6, [0, 0], 0.8).longueur!).toBeGreaterThan(2 * PI * 0.8 + 0.1);
  });
  it('un chemin qui sort du dessin s’arrête sur le bord, et le cercle n’est plus entier', () => {
    const f = forme('cylindre');
    const L = rayonDe(f, 0.8);
    const e = eventail(f, 0.8, [-0.85, 0.1]);
    const bouts = e.map((c) => debut(c, 1.4, L));
    expect(cercleGeodesique(bouts).longueur).toBeNull();
    const coupes = bouts.filter((b) => !b.atteint);
    expect(coupes.length).toBeGreaterThan(10);
    for (const c of coupes) expect(Math.abs(c.p.at(-1)![2])).toBeCloseTo(1, 2);
    // Juste avant le bord, le cercle est encore entier.
    expect(cercleGeodesique(e.map((c) => debut(c, 0.89, L))).longueur).not.toBeNull();
    expect(cercleGeodesique(e.map((c) => debut(c, 0.92, L))).longueur).toBeNull();
  });
  it('partout où l’outil est proposé, il donne un cercle entier à petit rayon', () => {
    for (const f of FORMES.filter((x) => x.outils.includes('geodesiques'))) {
      for (const r of f.reglage ? [f.reglage.init, f.reglage.min, f.reglage.max] : [0]) {
        const z = zoneDuPoint(f, r)!;
        // Forme réduite : le point de départ peut tomber sur le bord ; on prend alors le milieu.
        const libre = (x: number, [a, b]: P2) => (x > a + 0.05 * (b - a) && x < b - 0.05 * (b - a) ? x : (a + b) / 2);
        const uv: P2 = [libre(f.point!.depart[0], z.u), libre(f.point!.depart[1], z.v)];
        const rho = f.id === 'enneper' && r < 1 ? 0.05 : 0.1;
        const c = tour(f.id, r, uv, rho);
        expect(c.points.every((p) => p === null || p.every(Number.isFinite)), `${f.id} ${r}`).toBe(true);
        expect(c.longueur, `${f.id} ${r}`).not.toBeNull();
        expect(Math.abs(c.longueur! - 2 * PI * rho), `${f.id} ${r}`).toBeLessThan(0.6 * rho);
      }
    }
  });
});

describe('Tout près', () => {
  it('voisinages déclarés : le nombre de courbes annoncé, à la bonne distance', () => {
    const compte = (id: string, r: number, i: number, eps = 0.3) => {
      const f = forme(id);
      const l = loupeDeclaree(f.voisinages!(r)[i]!, f, r, eps);
      for (const n of l.nappes) for (const [k, x] of n.rayons.entries()) if (n.atteint[k]) expect(dist3(x.at(-1)!, l.centre)).toBeCloseTo(eps, 4);
      return [l.nappes.length, l.isoles.length];
    };
    expect(compte('boy', 1, 0, 0.2)).toEqual([3, 0]);
    expect(compte('klein', 0, 0, 0.2)).toEqual([2, 0]);
    expect(compte('cube', 1, 0)).toEqual([1, 0]);
    expect(compte('cone', 1, 0)).toEqual([1, 0]);
    expect(compte('double-cone', 0, 0)).toEqual([2, 0]);
    expect(compte('deux-plans', 70, 0)).toEqual([2, 0]);
    expect(compte('deux-plans', 0, 0)).toEqual([1, 0]);
    expect(compte('antenne', 0, 0)).toEqual([1, 1]);
    expect(compte('antenne', 0, 1)).toEqual([0, 2]);
    expect(compte('parapluie', 0, 1, 0.2)).toEqual([2, 0]);
  });
  it('au point courant : disque à l’intérieur, demi-disque au bord', () => {
    const c = forme('cylindre');
    expect(loupeAuPoint(c, 0.8, [0, 0], 0.3).situation).toBe('interieur');
    expect(loupeAuPoint(c, 0.8, [0, 0.85], 0.3).situation).toBe('entame');
    const b = loupeAuPoint(c, 0.8, [0, 1], 0.3);
    expect(b.situation).toBe('bord');
    const t = traces(b.nappes[0]!);
    expect(t.cercle.length).toBeGreaterThan(0);
    expect(t.bord.length).toBeGreaterThan(0);
    // La moitié des directions, à peu près, reste dans la surface.
    expect(b.nappes[0]!.atteint.filter(Boolean).length).toBeGreaterThan(40);
    expect(b.nappes[0]!.atteint.filter(Boolean).length).toBeLessThan(56);
    for (const f of FORMES.filter((x) => x.point && !x.dedans && x.outils.includes('geodesiques'))) expect(loupeAuPoint(f, f.reglage?.init ?? 0, f.point!.depart, 0.25).situation, f.id).toBe('interieur');
  });
  it('tube mince : la loupe se réduit d’elle-même', () => {
    const l = loupeAuPoint(forme('tore'), 0.15, [-0.8, 0.7], 0.6);
    expect(l.eps).toBeLessThan(0.45);
    for (const x of l.nappes[0]!.rayons) expect(dist3(x.at(-1)!, l.centre)).toBeCloseTo(l.eps, 3);
  });
});
