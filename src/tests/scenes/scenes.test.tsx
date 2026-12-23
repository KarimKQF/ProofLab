/**
 * Scènes guidées (jsdom, sans WebGL) : chaque fiche a sa figure ; toutes les étapes se
 * parcourent ; chaque geste est refusé tant que rien n'a bougé ; aucun réglage poussé à ses
 * bornes ne produit de « NaN » ; seule la dernière étape pose un repère de lecture.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { SCENES } from '@/content/scenes';
import { COURS_BY_ID } from '@/content/matieres';
import { CATALOG_BY_ID } from '@/content/catalog';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { sceneLoader, SCENES_DESSINEES } from '@/scenes/registry';
import { ceinture, ecartSuite, facteurAire, gauss, loiSomme, moyenne, moyenneSur, quatVec, reflechir, suite, transportTriangle, varianceDe, type V3 } from '@/scenes/math';
import { feuille } from '@/scenes/figures/recollements';
import { fibre } from '@/scenes/figures/hopf';
import { passages } from '@/scenes/figures/droite-tore';
import { toursDuChamp } from '@/scenes/figures/peigner';
import { emptySave } from '@/storage/save';
import { useGame } from '@/storage/store';

beforeEach(() => {
  useGame.setState({ save: emptySave(0), ready: true });
  localStorage.clear();
});
const MAUVAIS = /NaN|Infinity|undefined/;

describe('Fiches des scènes', () => {
  it('chaque fiche a une figure, et inversement', () => {
    expect([...SCENES_DESSINEES].sort()).toEqual(SCENES.map((s) => s.id).sort());
  });
  it('cours, résultats et notions cités existent', () => {
    for (const s of SCENES) {
      for (const c of s.cours.split(' ')) expect(COURS_BY_ID.has(c as never), `${s.id} : cours ${c}`).toBe(true);
      for (const t of s.theorems) expect(CATALOG_BY_ID.has(t), `${s.id} : résultat ${t}`).toBe(true);
      for (const n of s.notions) expect(DICO_BY_ID.has(n), `${s.id} : notion ${n}`).toBe(true);
    }
  });
});

describe('Parcours guidé', () => {
  it.each(SCENES.map((s) => s.id))('%s : toutes les étapes, réglages aux bornes, mode libre', async (id) => {
    const Scene = (await sceneLoader(id)!()).default;
    const { container } = render(
      <MemoryRouter>
        <Scene />
      </MemoryRouter>,
    );
    const racine = () => container.querySelector(`[data-scene="${id}"]`) as HTMLElement;
    expect(racine().dataset.etape).toBe('predire');
    const suivant = () => screen.getByTestId('suivant');
    expect(suivant()).toBeDisabled();
    expect(container.querySelectorAll('[data-prediction]').length).toBe(3);
    fireEvent.click(container.querySelector('[data-prediction="0"]')!);
    fireEvent.click(suivant());

    let gestes = 0;
    while (racine().dataset.etape === 'geste') {
      gestes++;
      expect(screen.queryByTestId('vu'), 'rien n’est validé avant un geste').toBeNull();
      expect(suivant().textContent).toBe('Passer');
      const ranges = () => Array.from(racine().querySelectorAll<HTMLInputElement>('input[type=range]'));
      expect(ranges().length + racine().querySelectorAll('[role="radio"]').length).toBeGreaterThan(0);
      for (let i = 0; i < ranges().length; i++) {
        for (const b of ['max', 'min'] as const) {
          fireEvent.input(ranges()[i]!, { target: { value: ranges()[i]![b] } });
          expect(racine().innerHTML).not.toMatch(MAUVAIS);
        }
      }
      for (const r of Array.from(racine().querySelectorAll<HTMLElement>('[role="radio"]'))) {
        fireEvent.click(r);
        expect(racine().innerHTML).not.toMatch(MAUVAIS);
      }
      fireEvent.click(suivant());
    }
    expect(gestes).toBeGreaterThanOrEqual(2);
    expect(racine().dataset.etape).toBe('formule');
    expect(screen.getByTestId('formule').querySelector('.katex-error')).toBeNull();
    expect(screen.getByTestId('bilan-prediction')).toBeInTheDocument();
    expect(useGame.getState().save.seenScenes).toEqual({});
    fireEvent.click(suivant());
    expect(racine().dataset.etape).toBe('preuve');
    expect(screen.getByTestId('limites').textContent!.length).toBeGreaterThan(60);
    expect(Object.keys(useGame.getState().save.seenScenes)).toEqual([id]);
    expect(useGame.getState().save.exercises).toEqual({});

    fireEvent.click(screen.getByTestId('bascule-libre'));
    expect(racine().dataset.etape).toBe('libre');
    expect(racine().innerHTML).not.toMatch(MAUVAIS);
    expect(container.querySelector('.katex-error')).toBeNull();
  });
});

describe('Calculs des scènes', () => {
  const proche = (a: readonly number[], b: readonly number[], d = 9) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, d));

  it('ceinture : bouts fixes pendant le passage, torsion θ puis θ − 4π', () => {
    for (const theta of [2 * Math.PI, 4 * Math.PI, 1.3]) {
      for (const s of [0, 0.3, 0.7, 1]) {
        proche(quatVec(ceinture(theta, s, 0), [0, 1, 0]), [0, 1, 0]);
        proche(quatVec(ceinture(theta, s, 1), [0, 1, 0]), [0, Math.cos(theta), Math.sin(theta)]);
      }
      // s = 1 : torsion d'angle (θ − 4π) t.
      const a = (theta - 4 * Math.PI) * 0.37;
      proche(quatVec(ceinture(theta, 1, 0.37), [0, 1, 0]), [0, Math.cos(a), Math.sin(a)]);
    }
    // Deux tours : tout est défait à s = 1.
    for (const t of [0.2, 0.5, 0.9]) proche(quatVec(ceinture(4 * Math.PI, 1, t), [0, 1, 0]), [0, 1, 0]);
    // Un tour : le relèvement finit en −1, deux tours : en +1.
    expect(ceinture(2 * Math.PI, 0.4, 1)[0]).toBeCloseTo(-1, 9);
    expect(ceinture(4 * Math.PI, 0.4, 1)[0]).toBeCloseTo(1, 9);
  });

  it('transport : tangent, de longueur 1, continu aux sommets, tourné de φ au retour', () => {
    const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const phi of [0.4, 1.2, 2.5]) {
      for (const beta of [0, 0.9]) {
        for (let k = 0; k <= 30; k++) {
          const { p, v } = transportTriangle(phi, beta, k / 10);
          expect(dot(p, p)).toBeCloseTo(1, 9);
          expect(dot(v, v)).toBeCloseTo(1, 9);
          expect(dot(p, v)).toBeCloseTo(0, 9);
        }
        for (const t of [1, 2]) proche(transportTriangle(phi, beta, t - 1e-10).v, transportTriangle(phi, beta, t).v, 6);
        // Équation du transport : la dérivée est normale à la sphère.
        for (const t of [0.4, 1.4, 2.4]) {
          const h = 1e-5;
          const a = transportTriangle(phi, beta, t - h).v;
          const b = transportTriangle(phi, beta, t + h).v;
          const { p } = transportTriangle(phi, beta, t);
          const d: V3 = [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h), (b[2] - a[2]) / (2 * h)];
          const n = dot(d, p);
          proche([d[0] - n * p[0], d[1] - n * p[1], d[2] - n * p[2]], [0, 0, 0], 6);
        }
        const fin = transportTriangle(phi, beta, 3).v;
        proche(fin, [Math.cos(beta + phi), Math.sin(beta + phi), 0]);
      }
    }
  });

  it('facteur d’aire : la pente au départ est k₁ + k₂', () => {
    for (const [a, b] of [[0.6, 0.6], [0.5, 0], [0.7, -0.7], [-0.4, -0.4]] as const) {
      expect((facteurAire(a, b, 1e-6) - facteurAire(a, b, -1e-6)) / 2e-6).toBeCloseTo(a + b, 6);
    }
  });

  it('deux réflexions : rotation du double de l’angle', () => {
    const x: [number, number] = [1.3, -0.4];
    for (const [m, al] of [[0.1, 0.5], [1.2, 2.2]] as const) {
      const y = reflechir(reflechir(x, m), m + al);
      proche(y, [x[0] * Math.cos(2 * al) - x[1] * Math.sin(2 * al), x[0] * Math.sin(2 * al) + x[1] * Math.cos(2 * al)]);
    }
  });

  it('suites de valeurs permises', () => {
    expect(suite(0.5, 1, 3)).toEqual([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]);
    expect(suite(0, 1, 2)).toEqual([-2, -1, 0, 1, 2]);
    expect(ecartSuite(1.45, 0.5, 1)).toBeCloseTo(0.05, 9);
  });

  it('recollements : les bords collés se superposent à la fin, et seulement à la fin', () => {
    const fin = { cylindre: 1, moebius: 1, tore: 2, klein: 2 } as const;
    for (const forme of ['cylindre', 'moebius', 'tore', 'klein'] as const) {
      const f = feuille(forme, fin[forme]);
      const retourne = forme === 'moebius' || forme === 'klein' ? -1 : 1;
      for (const y of [-0.8, -0.2, 0.35, 1]) proche(f(-Math.PI, y), f(Math.PI, retourne * y));
      if (fin[forme] === 2) for (const x of [-2, 0.4, 2.7]) proche(f(x, -1), f(x, 1));
      const avant = feuille(forme, fin[forme] - 0.3);
      expect(Math.hypot(...avant(-Math.PI, 0.35).map((v, i) => v - avant(Math.PI, retourne * 0.35)[i]!))).toBeGreaterThan(0.3);
    }
  });

  it('peigner : l’épi unique compte double, le total des indices vaut 2', () => {
    expect(toursDuChamp('epi', 1)).toBeCloseTo(2, 9);
    expect(toursDuChamp('tourner', 1)).toBeCloseTo(1, 9);
    expect(toursDuChamp('couler', 1)).toBeCloseTo(1, 9);
  });

  it('droite sur le tore : pente p/q refermée, pente irrationnelle à trois longueurs de trous au plus', () => {
    expect(passages(3 / 2, 30).x).toEqual([0, 0.5]);
    expect(passages(5 / 3, 30).trou).toBeCloseTo(1 / 3, 8);
    let avant = 1;
    for (const n of [5, 12, 30, 80, 200]) {
      const { x, trou } = passages(Math.SQRT2, n);
      expect(x).toHaveLength(n + 1);
      const trous = x.map((v, i) => (i ? v - x[i - 1]! : v + 1 - x.at(-1)!));
      expect(new Set(trous.map((v) => Math.round(v * 1e6))).size).toBeLessThanOrEqual(3);
      expect(trou).toBeLessThan(avant);
      avant = trou;
    }
    expect(avant).toBeLessThan(0.01);
  });

  it('Hopf : chaque fibre est un cercle, qui traverse une seule fois le disque bordé par la fibre du pôle nord', () => {
    for (let k = 0; k < 12; k++) {
      const [x, y, z] = fibre(1e-9, 0, (2 * Math.PI * k) / 12);
      expect(Math.hypot(x, y)).toBeCloseTo(1, 6);
      expect(z).toBeCloseTo(0, 6);
    }
    for (const [th, ph] of [[0.6, 0], [1.2, 2], [2, 4.5], [2.7, 1]] as const) {
      const n = 2000;
      const p = Array.from({ length: n + 1 }, (_, i) => fibre(th, ph, (2 * Math.PI * (i + 0.5)) / n));
      // Cocyclicité : quatre points quelconques vérifient l'égalité de Ptolémée.
      const d = (i: number, j: number) => Math.hypot(...p[i]!.map((v, m) => v - p[j]![m]!));
      expect((d(100, 600) * d(1100, 1700) + d(600, 1100) * d(100, 1700)) / (d(100, 1100) * d(600, 1700))).toBeCloseTo(1, 9);
      let traversees = 0;
      for (let i = 0; i < n; i++) if (p[i]![2] * p[i + 1]![2] < 0 && Math.hypot(p[i]![0], p[i]![1]) < 1) traversees++;
      expect(traversees).toBe(1);
    }
  });

  it('lois des sommes : masse 1, moyennes et variances additives', () => {
    const p = [0.46, 0.08, 0.04, 0.04, 0.08, 0.3];
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    const q = loiSomme(p, 7);
    expect(q.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    expect(moyenne(q)).toBeCloseTo(7 * moyenne(p), 9);
    expect(varianceDe(q)).toBeCloseTo(7 * varianceDe(p), 9);
    expect(moyenneSur((x) => gauss(x, 0.2, 0.5), -6, 6, 4000) * 12).toBeCloseTo(1, 6);
  });
});
