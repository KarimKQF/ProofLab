/**
 * Guides « trois gestes » des laboratoires : chaque laboratoire a le sien, les boutons cités
 * existent vraiment, les formules se lisent, et les affirmations chiffrées sont recalculées.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import katex from 'katex';
import { beforeEach, describe, expect, it } from 'vitest';
import { LIE_SCENES } from '@/content/atlas';
import { GUIDES_LABOS } from '@/content/guides-labos';
import { GuideLabo } from '@/labs/GuideLabo';
import { LAB_LIST } from '@/pages/LabsPage';
import { commutatorPoint, FIELD_PAIRS } from '@/core/visual-reasoning/lie-commutator';
import { COMPACTNESS_FAMILIES } from '@/core/math/compactness';
import { SEQUENCE_EXAMPLES } from '@/core/math/sequences';
import { bubble } from '@/core/visual-reasoning/sobolev-scene';
import { torusOrbit } from '@/core/visual-reasoning/lie-orbits';

beforeEach(() => localStorage.clear());

const fichiers = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? fichiers(p) : /\.tsx?$/.test(f) ? [p] : [];
  });

describe('Guides des laboratoires', () => {
  it('chaque laboratoire et chaque scène du laboratoire G a trois gestes', () => {
    const attendus = [...LAB_LIST.map((l) => l.id).filter((id) => !['groupes-lie', 'demonstration'].includes(id)), ...LIE_SCENES.map((s) => `groupes-lie:${s.id}`)];
    expect(Object.keys(GUIDES_LABOS).sort()).toEqual(attendus.sort());
    for (const [id, g] of Object.entries(GUIDES_LABOS)) expect(g, id).toHaveLength(3);
  });

  it('les noms de boutons et de vues cités existent dans le laboratoire', () => {
    const source = [...fichiers('src/labs'), ...fichiers('src/core/visual-reasoning'), ...fichiers('src/core/math')].map((f) => readFileSync(f, 'utf-8')).join('\n');
    for (const [id, gestes] of Object.entries(GUIDES_LABOS))
      for (const g of gestes) for (const [, nom] of g.faire.matchAll(/« ([^»]+) »/g)) expect(source.includes(nom!), `${id} : « ${nom} » introuvable`).toBe(true);
  });

  it('toutes les formules se lisent', () => {
    for (const g of Object.values(GUIDES_LABOS).flat())
      for (const t of [g.faire, g.voir]) {
        expect((t.match(/\$/g) ?? []).length % 2).toBe(0);
        for (const [, f] of t.matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(f!, { throwOnError: true, strict: 'error' }), f).not.toThrow();
      }
  });

  it('une consigne à la fois ; ce qu’il faut voir vient après le geste ; le bandeau se ferme et se rouvre', () => {
    const { container, unmount } = render(<GuideLabo id="projection" />);
    const g = () => container.querySelector('[data-guide]') as HTMLElement | null;
    for (let i = 1; i <= 3; i++) {
      expect(g()!.dataset.geste).toBe(String(i));
      expect(screen.queryByTestId('a-remarquer')).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: /que voir/ }));
      expect(screen.getByTestId('a-remarquer')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: i < 3 ? 'Geste suivant' : 'Explorer librement' }));
    }
    expect(g()).toBeNull();
    unmount();
    render(<GuideLabo id="projection" />);
    fireEvent.click(screen.getByTestId('rouvrir-guide'));
    expect(screen.getByTestId('geste-labo')).toBeInTheDocument();
  });
});

describe('Affirmations des guides, recalculées', () => {
  const suite = (id: string) => SEQUENCE_EXAMPLES.find((e) => e.id === id)!;
  const integrer = (f: (x: number) => number, a: number, b: number, n = 20000) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += f(a + ((i + 0.5) * (b - a)) / n);
    return (s * (b - a)) / n;
  };

  it('commutateur : défaut t², fermeture des rotations et homothéties, reste d’ordre 3', () => {
    const paire = (id: string) => FIELD_PAIRS.find((f) => f.id === id)!;
    for (const t of [0.2, 0.5, 1]) {
      const c = commutatorPoint(paire('cisaillement'), [1, 2], t);
      expect(c[0]).toBeCloseTo(1, 10);
      expect(c[1]).toBeCloseTo(2 + t * t, 10);
      const f = commutatorPoint(paire('commutants'), [1, 0.5], t);
      expect(f[0]).toBeCloseTo(1, 8);
      expect(f[1]).toBeCloseTo(0.5, 8);
    }
    const lin = paire('lineaires');
    // [X, Y] = Y'X − X'Y pour X = y∂x, Y = x∂y : (−x, y).
    const reste = (t: number) => {
      const c = commutatorPoint(lin, [1, 0], t);
      return Math.hypot(c[0]! - (1 - t * t), c[1]!);
    };
    for (const t of [0.4, 0.2, 0.1]) expect(reste(t) / reste(t / 2)).toBeGreaterThan(6.5);
    for (const t of [0.4, 0.2, 0.1]) expect(reste(t) / reste(t / 2)).toBeLessThan(9.5);
  });

  it('suites et familles : normes annoncées', () => {
    expect(suite('sin').label).toContain('\\sin(n\\pi x)');
    for (const n of [1, 5, 12]) {
      expect(integrer((x) => Math.sin(n * Math.PI * x) ** 2, 0, 1)).toBeCloseTo(1 / 2, 6);
      expect(integrer(() => n, 0, 1 / n)).toBeCloseTo(1, 10);
      expect(integrer((x) => (Math.sin(n * Math.PI * x) / n) ** 2, 0, 1)).toBeCloseTo(1 / (2 * n * n), 8);
      expect(integrer((s) => Math.sin(n * s) ** 2, 0, 2 * Math.PI) * integrer((x) => Math.sin(n * Math.PI * x) ** 2, 0, 1) * (1 / (n * n))).toBeCloseTo(Math.PI / (2 * n * n), 6);
    }
    expect(COMPACTNESS_FAMILIES.map((f) => f.id)).toEqual(expect.arrayContaining(['oscillation-espace', 'oscillation-temps', 'mixte']));
  });

  it('forme dégénérée : a(x, x) nul en (1, −1) et aucune solution', () => {
    const a = (u: number[], v: number[]) => (u[0]! + u[1]!) * (v[0]! + v[1]!);
    expect(a([1, -1], [1, -1])).toBe(0);
    // En v = (1, −1), a(u, v) = 0 pour tout u alors que ℓ(v) = 1·1 + (−1)(−1) = 2.
    for (const u of [[3, 1], [-2, 5]]) expect(a(u, [1, -1])).toBe(0);
  });

  it('trace : la perturbation u₀ est nulle sur les quatre côtés', () => {
    for (const s of [0, 0.3, 1]) for (const [x, y] of [[s, 0], [s, 1], [0, s], [1, s]] as const) expect(Math.abs(bubble(x, y))).toBe(0);
    expect(bubble(0.5, 0.5)).toBeCloseTo(1, 12);
  });

  it('tore : pente 1/2 refermée, pente irrationnelle jamais', () => {
    const points = (alpha: number, T: number) => torusOrbit(alpha, T).flat();
    expect(points(0.5, 200).length).toBeGreaterThan(0);
    const retour = (alpha: number) => Math.min(...Array.from({ length: 60 }, (_, k) => Math.abs(alpha * (k + 1) - Math.round(alpha * (k + 1)))));
    expect(retour(0.5)).toBe(0);
    expect(retour(Math.SQRT2 - 1)).toBeGreaterThan(0.005);
  });
});
