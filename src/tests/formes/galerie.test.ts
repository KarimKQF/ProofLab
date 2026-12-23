/** Galerie de formes : chaque affirmation chiffrée est comparée à un calcul sur la surface. */
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { CATALOG_BY_ID } from '@/content/catalog';
import { SCENE_BY_ID } from '@/content/scenes';
import { carteOutil, FORMES, FORME_BY_ID, type Forme } from '@/formes/galerie';
import { coupes, courbureNiveau, courbures, courbureTotale, direction, directionPrincipale, euler, geodesique, geodesiqueNiveau, lien, longueur, niveau, normaleSuivie, repere, type P2, type V3 } from '@/formes/geometrie';
import { ellipsoide, sphere, tore } from '@/formes/surfaces';
import { add3, dist3, dot3, mul3, norm3 } from '@/panneau/geometrie';

const PI = Math.PI;
const forme = (id: string): Forme => FORME_BY_ID.get(id)!;
const valeurs = (f: Forme): number[] => (f.reglage ? [f.reglage.min, (f.reglage.min + f.reglage.max) / 2, f.reglage.init, f.reglage.max] : [0]);
const textes = (f: Forme): string[] => [f.nom, f.idee, `$${f.formule}$`, f.essai.texte, ...Object.values(f.faits).map(String), ...valeurs(f).flatMap((r) => [f.pourquoi(r), ...(f.voisinages?.(r) ?? []).map((v) => v.texte)])];

describe('Fiches', () => {
  it('identifiants uniques ; notions, résultats et scènes cités existent', () => {
    expect(new Set(FORMES.map((f) => f.id)).size).toBe(FORMES.length);
    for (const f of FORMES) {
      expect(f.notions.filter((n) => !DICO_BY_ID.has(n)), f.id).toEqual([]);
      expect(f.resultats.filter((n) => !CATALOG_BY_ID.has(n)), f.id).toEqual([]);
      expect(f.scenes.filter((n) => !SCENE_BY_ID.has(n)), f.id).toEqual([]);
      if (f.essai.outil) expect(f.outils, f.id).toContain(f.essai.outil);
      if (f.outils.includes('normale')) expect(f.boucle, f.id).toBeDefined();
      if (f.outils.includes('tangent')) expect(f.point, f.id).toBeDefined();
    }
  });
  it('formules lisibles, apostrophes hors des formules', () => {
    for (const f of FORMES) {
      for (const t of textes(f)) {
        for (const [, tex] of t.matchAll(/\$([^$]+)\$/g)) {
          expect(tex, f.id).not.toMatch(/’/);
          expect(() => katex.renderToString(tex!, { throwOnError: true, strict: 'error' }), `${f.id} : ${tex}`).not.toThrow();
        }
      }
    }
  });
});

describe('Paramétrages', () => {
  it.each(FORMES.map((f) => [f.id, f] as const))('%s : points finis, équation vérifiée, taille raisonnable', (_, f) => {
    for (const r of valeurs(f)) {
      const F = f.equation?.(r);
      for (const p of f.pieces(r)) {
        for (let i = 0; i <= 12; i++) {
          for (let j = 0; j <= 12; j++) {
            const x = p.f(p.u[0] + ((p.u[1] - p.u[0]) * i) / 12, p.v[0] + ((p.v[1] - p.v[0]) * j) / 12);
            expect(x.every(Number.isFinite)).toBe(true);
            expect(norm3(x)).toBeLessThan(2.6);
            if (F) expect(F(...x)).toBeCloseTo(0, 9);
          }
        }
      }
    }
  });
  it('les nappes d’un voisinage passent bien par son centre', () => {
    for (const f of FORMES) {
      for (const r of valeurs(f)) {
        for (const v of f.voisinages?.(r) ?? []) {
          for (const n of v.nappes) {
            // La surface de Boy vaut 0/0 au point triple : on regarde juste à côté.
            const x = n.f(n.uv[0] + (f.id === 'boy' ? 1e-5 : 0), n.uv[1]);
            expect(dist3(x, v.centre), `${f.id}, ${v.label}`).toBeLessThan(1e-3);
            for (const q of lien(n.f, n.uv, v.centre, 0.3, 24)) expect(dist3(q, v.centre), `${f.id}, ${v.label}`).toBeCloseTo(0.3, 5);
          }
        }
      }
    }
  });
  it('Enneper : les lignes de croisement joignent bien deux points distincts du disque', () => {
    const f = forme('enneper');
    const R = 2.05;
    const o = f.outil!(R).f;
    const m = Math.sqrt((R * R - 3) / 4);
    for (const s of [-m, 0, 0.6 * m]) {
      const h = Math.sqrt(3 + 3 * s * s);
      expect(dist3(o(s, h), o(s, -h))).toBeLessThan(1e-9);
      expect(dist3(o(h, s), o(-h, s))).toBeLessThan(1e-9);
    }
    // Sous √3, aucun croisement : images de points éloignés, éloignées.
    let plusProche = Infinity;
    const pts = Array.from({ length: 40 * 16 }, (_, i): P2 => [1.7 * ((1 + (i % 16)) / 16) * Math.cos((2 * PI * Math.floor(i / 16)) / 40), 1.7 * ((1 + (i % 16)) / 16) * Math.sin((2 * PI * Math.floor(i / 16)) / 40)]);
    for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(pts[i]![0] - pts[j]![0], pts[i]![1] - pts[j]![1]) > 1) plusProche = Math.min(plusProche, dist3(o(...pts[i]!), o(...pts[j]!)));
    expect(plusProche).toBeGreaterThan(0.01);
  });
});

describe('Courbure et topologie annoncées', () => {
  const echantillon = (f: Forme, r: number): { K: number; H: number }[] => {
    const p = f.pieces(r)[0]!;
    return [0.2, 0.45, 0.7, 0.9].flatMap((a) => [0.13, 0.42, 0.81].map((b) => {
      const o = carteOutil(f, r, [p.u[0] + a * (p.u[1] - p.u[0]), p.v[0] + b * (p.v[1] - p.v[0])]);
      return courbures(o.f, ...o.uv);
    }));
  };
  it('signes de K, surfaces minimales, courbure constante', () => {
    for (const r of [0.6, 1.2]) for (const c of echantillon(forme('sphere'), r)) expect(c.K).toBeCloseTo(1 / r ** 2, 3);
    for (const c of echantillon(forme('ellipsoide'), 1.45)) expect(c.K).toBeGreaterThan(0.1);
    for (const c of echantillon(forme('cylindre'), 0.8)) expect(c.K).toBeCloseTo(0, 5);
    for (const c of echantillon(forme('cone'), 1)) expect(c.K).toBeCloseTo(0, 3);
    for (const c of echantillon(forme('pseudosphere'), 0)) expect(c.K).toBeCloseTo(-1, 2);
    for (const c of echantillon(forme('paraboloide'), 0.7)) expect(c.K).toBeGreaterThan(0.05);
    for (const id of ['selle', 'moebius', 'catenoide', 'helicoide', 'enneper'] as const) for (const c of echantillon(forme(id), forme(id).reglage?.init ?? 0)) expect(c.K, id).toBeLessThan(-0.001);
    for (const [id, r] of [['catenoide', 0], ['catenoide', 0.5], ['catenoide', 1], ['helicoide', 0], ['enneper', 2]] as const) for (const c of echantillon(forme(id), r)) expect(c.H, id).toBeCloseTo(0, 3);
    for (const c of echantillon(forme('parapluie'), 0)) expect(c.K).toBeLessThan(1e-6);
  });
  it('courbure totale = 2πχ pour les surfaces fermées', () => {
    for (const id of ['sphere', 'ellipsoide', 'tore', 'klein', 'boy'] as const) {
      const f = forme(id);
      const p = f.pieces(f.reglage?.init ?? 0)[0]!;
      const t = courbureTotale(p.f, p.u, p.v, 90, 120).total;
      expect(Math.abs(t - 2 * PI * f.faits.chi), id).toBeLessThan(0.12);
    }
    const g = forme('deux-trous').niveau!;
    const m = niveau(g.F, 0, g.R, g.n);
    expect(euler(m)).toBe(forme('deux-trous').faits.chi);
    let t = 0;
    const P = (i: number): V3 => [m.positions[3 * i]!, m.positions[3 * i + 1]!, m.positions[3 * i + 2]!];
    for (let i = 0; i < m.index.length; i += 3) {
      const [a, b, c] = [P(m.index[i]!), P(m.index[i + 1]!), P(m.index[i + 2]!)];
      const [x, y] = [add3(b, a, -1), add3(c, a, -1)];
      const aire = Math.sqrt(Math.max(0, dot3(x, x) * dot3(y, y) - dot3(x, y) ** 2)) / 2;
      if (aire > 1e-12) t += (aire * (courbureNiveau(g.F, a).K + courbureNiveau(g.F, b).K + courbureNiveau(g.F, c).K)) / 3;
    }
    expect(Math.abs(t + 4 * PI)).toBeLessThan(0.4);
  });
  it('la normale revient ou non, comme annoncé', () => {
    for (const f of FORMES.filter((x) => x.outils.includes('normale'))) {
      const r = f.reglage?.init ?? 0;
      const o = carteOutil(f, r, [0.5, 0.5]);
      expect(normaleSuivie(o.f, f.boucle!).signe, f.id).toBe(f.faits.orientable === 'oui' ? 1 : -1);
      expect(dist3(o.f(...f.boucle!(0)), o.f(...f.boucle!(1))), f.id).toBeLessThan(1e-6);
    }
  });
  it('le gradient ne s’annule pas sur les niveaux réguliers', () => {
    const g = forme('deux-trous').niveau!;
    const m = niveau(g.F, 0, g.R, g.n);
    let petit = Infinity;
    for (let i = 0; i < m.positions.length; i += 3) {
      const [x, y, z] = [m.positions[i]!, m.positions[i + 1]!, m.positions[i + 2]!];
      const e = 1e-4;
      petit = Math.min(petit, Math.hypot(g.F(x + e, y, z) - g.F(x - e, y, z), g.F(x, y + e, z) - g.F(x, y - e, z), g.F(x, y, z + e) - g.F(x, y, z - e)) / (2 * e));
    }
    expect(petit).toBeGreaterThan(0.05);
  });
});

describe('Outils', () => {
  it('courbure d’un niveau : mêmes valeurs que par le paramétrage', () => {
    for (const [id, r, uv] of [['sphere', 0.8, [0.9, 0.4]], ['tore', 0.42, [0.3, 2.5]], ['tore', 0.42, [0.3, 0.4]], ['ellipsoide', 1.45, [0.8, 1.1]], ['selle', 0.6, [0.4, -0.3]]] as const) {
      const f = forme(id);
      const g = f.pieces(r)[0]!.f;
      const a = courbures(g, uv[0], uv[1]);
      const b = courbureNiveau(f.equation!(r), g(uv[0], uv[1]));
      expect(b.K, id).toBeCloseTo(a.K, 2);
      expect(Math.abs(b.H), id).toBeCloseTo(Math.abs(a.H), 2);
    }
  });
  it('géodésiques d’un niveau : grand cercle, passage des pôles, et accord avec la carte', () => {
    const F = forme('sphere').equation!(1);
    // Droit sur le pôle, là où la carte est singulière.
    const p = geodesiqueNiveau(F, sphere()(1, 0), [-Math.cos(1), 0, Math.sin(1)], PI);
    expect(dist3(p.at(-1)!, mul3(p[0]!, -1))).toBeLessThan(1e-5);
    for (const x of p) expect(norm3(x)).toBeCloseTo(1, 9);
    const T = tore(1, 0.42);
    const r = repere(T, 0.3, 0.8);
    const a = geodesique(T, 0.3, 0.8, 0.9, 2, 0.02).p.at(-1)!;
    const b = geodesiqueNiveau(forme('tore').equation!(0.42), r.p, direction(r, 0.9), 2, 0.02).at(-1)!;
    expect(dist3(a, b)).toBeLessThan(2e-3);
  });
  it('cercle géodésique : 2π sin ρ sur la sphère, 2πρ sur le cylindre, plus long sur la selle', () => {
    const tour = (id: string, r: number, dep: V3, rho: number) => {
      const F = forme(id).equation!(r);
      const c = courbureNiveau(F, dep);
      const e = add3([0, 0, 1], c.n, -dot3([0, 0, 1], c.n));
      const e1 = norm3(e) > 0.1 ? mul3(e, 1 / norm3(e)) : ([1, 0, 0] as V3);
      const e2: V3 = [c.n[1] * e1[2] - c.n[2] * e1[1], c.n[2] * e1[0] - c.n[0] * e1[2], c.n[0] * e1[1] - c.n[1] * e1[0]];
      const q = Array.from({ length: 121 }, (_, i) => geodesiqueNiveau(F, dep, add3(mul3(e1, Math.cos((2 * PI * i) / 120)), e2, Math.sin((2 * PI * i) / 120)), rho).at(-1)!);
      return q.slice(1).reduce((s, x, i) => s + dist3(x, q[i]!), 0);
    };
    expect(tour('sphere', 1, [1, 0, 0], 1)).toBeCloseTo(2 * PI * Math.sin(1), 2);
    expect(tour('cylindre', 0.8, [0.8, 0, 0], 0.7)).toBeCloseTo(2 * PI * 0.7, 2);
    expect(tour('selle', 0.6, [0, 0, 0], 0.8)).toBeGreaterThan(2 * PI * 0.8 + 0.1);
  });
  it('directions principales : le long des méridiens d’un ellipsoïde, et k₁ y est atteinte', () => {
    for (const [f, uv] of [[ellipsoide(0.9, 0.9, 1.5), [1.1, 0.4]], [tore(1, 0.42), [0.2, 0.7]], [forme('helicoide').pieces(0)[0]!.f, [0.3, 0.8]]] as const) {
      const [u, v] = uv as P2;
      const c = courbures(f, u, v);
      const r = repere(f, u, v);
      const theta = directionPrincipale(f, u, v);
      const h = 1e-3;
      const w = direction(r, theta);
      const g = geodesique(f, u, v, theta, h, h).p.at(-1)!;
      const g2 = geodesique(f, u, v, theta + PI, h, h).p.at(-1)!;
      // Courbure normale dans la direction w : −⟨γ″, n⟩.
      const k = -dot3(add3(add3(g, g2), r.p, -2), r.n) / (h * h);
      expect(k).toBeCloseTo(c.k1, 1);
      expect(norm3(w)).toBeCloseTo(1, 9);
    }
  });
  it('coupes d’un maillage : segments dans le plan demandé', () => {
    const m = niveau((x, y, z) => x * x + y * y + z * z, 1, 1.4, 16);
    const s = coupes(m, 2, [0.3]);
    expect(s.length).toBeGreaterThan(20);
    for (const [a, b] of s) {
      expect(a![2]).toBeCloseTo(0.3, 6);
      expect(b![2]).toBeCloseTo(0.3, 6);
    }
    expect(longueur((u) => [u, 0, 0], [[0, 0], [2, 0]])).toBeCloseTo(2, 9);
  });
});
