/** Géométrie des surfaces : comparaison aux valeurs exactes connues. */
import { describe, expect, it } from 'vitest';
import { courbures, courbureTotale, direction, euler, geodesique, longueur, niveau, normaleSuivie, repere, type P2 } from '@/formes/geometrie';
import { boy, cabossee, cylindre, deuxTrous, ellipsoide, enneper, enroulee, klein, moebius, paraboloide, pseudosphere, selle, sphere, TAU, tore } from '@/formes/surfaces';
import { cross, dist3, dot3, ecarter, norm3 } from '@/panneau/geometrie';

const PI = Math.PI;
const proche = (a: readonly number[], b: readonly number[], d: number) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, d));

describe('courbures', () => {
  it('sphère : K = 1/r², H = 2/r pour la normale sortante', () => {
    for (const r of [0.7, 1, 1.6]) {
      const c = courbures(sphere(r), 0.9, 0.4);
      expect(c.K).toBeCloseTo(1 / r ** 2, 4);
      expect(c.H).toBeCloseTo(2 / r, 4);
      expect(c.k1).toBeCloseTo(1 / r, 2);
      expect(c.aire).toBeCloseTo(r * r * Math.sin(0.9), 6);
    }
    const { p, n } = repere(sphere(), 0.9, 0.4);
    expect(dot3(p, n)).toBeCloseTo(1, 9);
  });
  it('tore : K = cos v / (r (R + r cos v))', () => {
    const [R, r] = [1, 0.45];
    for (const v of [0, 0.8, PI / 2, 2.4, PI]) expect(courbures(tore(R, r), 0.3, v).K).toBeCloseTo(Math.cos(v) / (r * (R + r * Math.cos(v))), 3);
  });
  it('cylindre : K = 0 ; selle et paraboloïde : signes et valeurs au centre', () => {
    expect(courbures(cylindre(0.8), 1, 0.2).K).toBeCloseTo(0, 5);
    expect(courbures(selle(0.5), 0, 0).K).toBeCloseTo(-1, 4);
    expect(courbures(paraboloide(0.5), 0, 0).K).toBeCloseTo(1, 4);
  });
  it('pseudosphère : K = −1 partout ; Enneper : H = 0', () => {
    for (const v of [0.3, 0.9, 1.7]) expect(courbures(pseudosphere(), 1, v).K).toBeCloseTo(-1, 3);
    for (const [u, v] of [[0.2, 0.4], [1, -0.6]] as const) expect(courbures(enneper(), u, v).H).toBeCloseTo(0, 3);
  });
  it('famille caténoïde ↔ hélicoïde : même métrique, même K, H = 0', () => {
    for (const a of [0, 0.4, 1, PI / 2]) {
      for (const [u, v] of [[0.3, 0.5], [-1.2, -0.9]] as const) {
        const f = enroulee(a);
        const { fu, fv } = repere(f, u, v);
        const g = Math.cosh(v) ** 2;
        proche([dot3(fu, fu), dot3(fu, fv), dot3(fv, fv)], [g, 0, g], 5);
        const c = courbures(f, u, v);
        expect(c.K).toBeCloseTo(-1 / Math.cosh(v) ** 4, 4);
        expect(c.H).toBeCloseTo(0, 4);
      }
    }
  });
});

describe('géodésiques', () => {
  it('sphère : arc de grand cercle, et J = cos t', () => {
    const f = sphere();
    const { p, uv, J } = geodesique(f, 1.1, 0.2, 0.7, 2.2);
    const r = repere(f, 1.1, 0.2);
    const axe = cross(r.p, direction(r, 0.7));
    for (const x of p) expect(dot3(axe, x)).toBeCloseTo(0, 5);
    expect(dot3(p[0]!, p.at(-1)!)).toBeCloseTo(Math.cos(2.2), 5);
    expect(longueur(f, uv)).toBeCloseTo(2.2, 3);
    expect(J.at(-1)!).toBeCloseTo(Math.cos(2.2), 3);
  });
  it('cylindre : hélice ; selle : les voisines s’écartent', () => {
    const f = cylindre(0.8);
    const { uv, J } = geodesique(f, 0, 0, PI / 4, 3);
    expect(uv.at(-1)![0]).toBeCloseTo((3 * Math.SQRT1_2) / 0.8, 5);
    expect(uv.at(-1)![1]).toBeCloseTo(3 * Math.SQRT1_2, 5);
    expect(J.at(-1)!).toBeCloseTo(1, 5);
    expect(geodesique(selle(0.5), 0, 0, 0.3, 2).J.at(-1)!).toBeGreaterThan(1.8);
  });
  it('deux géodésiques parallèles voisines suivent J (tore)', () => {
    const f = tore(1, 0.45);
    const e = 1e-3;
    const v0 = 0.5;
    // Départ perpendiculaire aux méridiens, décalé de e le long du méridien.
    const a = geodesique(f, 0, v0, 0, 1.2, 0.01);
    const b = geodesique(f, 0, v0 + e / 0.45, 0, 1.2, 0.01);
    // Le méridien u = 0 est une géodésique : transporter fu le long de lui ne tourne pas.
    expect(dist3(a.p.at(-1)!, b.p.at(-1)!) / e).toBeCloseTo(Math.abs(a.J.at(-1)!), 1);
  });
});

describe('courbure totale et topologie', () => {
  const tour: P2 = [0, TAU];
  it('4π pour toute sphère cabossée, 0 pour le tore', () => {
    expect(courbureTotale(sphere(), [0, PI], tour).total).toBeCloseTo(4 * PI, 2);
    expect(courbureTotale(ellipsoide(1.3, 0.8, 0.6), [0, PI], tour).total).toBeCloseTo(4 * PI, 1);
    for (const t of ['trois', 'haltere', 'hasard'] as const) {
      const c = courbureTotale(cabossee(t, 1), [0, PI], tour, 90, 120);
      expect(Math.abs(c.total - 4 * PI), t).toBeLessThan(0.08);
      expect(c.moins, `${t} a des creux`).toBeLessThan(-1);
    }
    const t = courbureTotale(tore(1, 0.45), tour, tour);
    expect(t.total).toBeCloseTo(0, 3);
    expect(t.plus).toBeCloseTo(4 * PI, 1);
  });
  it('la normale revient sur le cylindre et le tore, pas sur Möbius ni Klein', () => {
    expect(normaleSuivie(cylindre(), (t) => [TAU * t, 0]).signe).toBe(1);
    expect(normaleSuivie(tore(), (t) => [TAU * t, 0.3]).signe).toBe(1);
    expect(normaleSuivie(moebius(), (t) => [TAU * t, 0]).signe).toBe(-1);
    expect(normaleSuivie(klein(), (t) => [TAU * t, 0]).signe).toBe(-1);
  });
  it('les bords à coller coïncident', () => {
    for (const v of [0.2, 1.1, 2.9]) {
      proche(klein()(0, v), klein()(TAU, -v), 9);
      proche(klein()(v, 0), klein()(v, TAU), 9);
      proche(moebius()(0, v / 6), moebius()(TAU, -v / 6), 9);
      proche(boy()(1, v), boy()(1, v + PI), 6);
    }
  });
  it('niveaux : sphère χ = 2, tore χ = 0, surface à deux trous χ = −2, sans bord', () => {
    const s = niveau((x, y, z) => x * x + y * y + z * z, 1, 1.4, 20);
    expect(euler(s)).toBe(2);
    for (let i = 0; i < s.positions.length; i += 3) expect(norm3([s.positions[i]!, s.positions[i + 1]!, s.positions[i + 2]!])).toBeCloseTo(1, 1);
    expect(euler(niveau((x, y, z) => (Math.hypot(x, y) - 1) ** 2 + z * z, 0.16, 1.6, 30))).toBe(0);
    const g2 = niveau(deuxTrous, 0, 1.45, 48);
    expect(euler(g2)).toBe(-2);
    const aretes = new Map<string, number>();
    for (let i = 0; i < g2.index.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]] as const) {
      const [p, q] = [g2.index[i + a]!, g2.index[i + b]!];
      const k = `${Math.min(p, q)},${Math.max(p, q)}`;
      aretes.set(k, (aretes.get(k) ?? 0) + 1);
    }
    expect([...aretes.values()].every((n) => n === 2)).toBe(true);
  });
});

describe('Noms au bout des courbes', () => {
  it('des noms trop proches s’écartent, sans changer d’ordre ; les autres ne bougent pas', () => {
    expect(ecarter([0, 100, 50], 20)).toEqual([0, 100, 50]);
    expect(ecarter([10, 12, 11], 20)).toEqual([-9, 31, 11]);
    expect(ecarter([0, 5, 100], 20)).toEqual([-7.5, 12.5, 100]);
    expect(ecarter([7, 7], 4)).toEqual([5, 9]);
    expect(ecarter([], 4)).toEqual([]);
  });
});
