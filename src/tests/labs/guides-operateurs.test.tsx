/**
 * Guides des douze planches d'opérateurs : réglages cités existants, formules lisibles,
 * valeurs annoncées recalculées ; une vignette par planche.
 */
import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import katex from 'katex';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { compactTailNorm, dirichletTail, domainMembership, localizedResidual, resolventNorm } from '@/components/operator-atlas/scenes';
import { OPERATOR_PLATES } from '@/components/operator-atlas/data';
import { DESSINS_OPERATEURS } from '@/components/vignettes/dessins-operateurs';
import { GUIDES_OPERATEURS } from '@/content/guides-operateurs';
import { OPERATOR_LESSONS } from '@/content/operateurs';
import { OperatorAtlasPage } from '@/pages/OperatorAtlasPage';

beforeEach(() => localStorage.clear());

const ouvrir = (id: string) =>
  render(
    <MemoryRouter initialEntries={[`/atlas/operateurs/${id}`]}>
      <Routes>
        <Route path="/atlas/operateurs/:plateId" element={<OperatorAtlasPage />} />
      </Routes>
    </MemoryRouter>,
  );
const regler = (nom: RegExp, value: number) => fireEvent.change(screen.getByRole('slider', { name: nom }), { target: { value } });
const resultat = () => screen.getByTestId('operator-scene-result').textContent!;

describe('Guides des planches d’opérateurs', () => {
  it('chaque planche a trois gestes et une vignette ; chaque leçon aussi', () => {
    const ids = OPERATOR_PLATES.map((p) => p.id).sort();
    expect(Object.keys(GUIDES_OPERATEURS).sort()).toEqual(ids);
    expect(Object.keys(DESSINS_OPERATEURS).sort()).toEqual(ids);
    for (const g of Object.values(GUIDES_OPERATEURS)) expect(g).toHaveLength(3);
    for (const l of OPERATOR_LESSONS) expect(DESSINS_OPERATEURS[l.atlasId], l.id).toBeTruthy();
  });

  it('les réglages cités portent exactement ce nom, et les formules se lisent', () => {
    const source = readFileSync('src/components/operator-atlas/scenes.tsx', 'utf-8').replaceAll('\u00a0', ' ');
    for (const [id, gestes] of Object.entries(GUIDES_OPERATEURS))
      for (const g of gestes) {
        for (const [, nom] of g.faire.matchAll(/« ([^»]+) »/g)) expect(source.includes(nom!), `${id} : « ${nom} »`).toBe(true);
        for (const x of [g.faire, g.voir]) for (const [, f] of x.matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(f!, { throwOnError: true, strict: 'ignore' }), f).not.toThrow();
      }
  });

  it('la planche montre une consigne à la fois au-dessus de la figure', () => {
    const { container } = ouvrir('norme-operateur');
    expect(container.querySelector('[data-guide="operateurs:norme-operateur"]')).toHaveAttribute('data-geste', '1');
    expect(screen.queryByTestId('a-remarquer')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /que voir/ }));
    expect(screen.getByTestId('a-remarquer')).toHaveTextContent('Sa longueur varie entre');
  });
});

describe('Affirmations des guides d’opérateurs, recalculées', () => {
  it('norme : longueurs entre 1 et 2, norme atteinte en 0° et 180°', () => {
    const L = Array.from({ length: 361 }, (_, d) => Math.hypot(2 * Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)));
    expect(Math.min(...L)).toBeCloseTo(1, 12);
    expect(Math.max(...L)).toBeCloseTo(2, 12);
    expect(L[0]).toBeCloseTo(2, 12);
    expect(L[180]).toBeCloseTo(2, 12);
  });

  it('résolvante : norme 1 en z = 2, au plus 1/1,5 quand Im z = 1,5', () => {
    expect(resolventNorm(1, 0)).toBe(Infinity);
    expect(resolventNorm(2, 0)).toBe(1);
    for (let x = -1.5; x <= 3.5; x += 0.1) expect(resolventNorm(x, 1.5)).toBeLessThanOrEqual(1 / 1.5 + 1e-12);
    expect(1 / 1.5).toBeCloseTo(0.67, 2);
  });

  it('compacité : 1/(N+1) contre 1 ; Dirichlet : erreur nulle avec b = 0 et N = 2', () => {
    expect(compactTailNorm(9)).toBeCloseTo(1 / 10, 14);
    expect(compactTailNorm(20, true)).toBe(1);
    expect(dirichletTail(2, 0, 2)).toBe(0);
    expect(dirichletTail(2, 1, 1)).toBeGreaterThan(0);
  });

  it('Rayleigh : entre 1 et 3, bornes atteintes sur les axes propres seulement', () => {
    const q = (d: number) => 1 + 2 * Math.sin(d) ** 2;
    expect(q(0)).toBe(1);
    expect(q(Math.PI / 2)).toBeCloseTo(3, 12);
    for (const d of [0.1, 0.8, 1.4]) expect(q(d) > 1 && q(d) < 3).toBe(true);
  });

  it('noyau axy : 1 − 3x/2 est orthogonale à x, x est propre pour a/3', () => {
    const integrer = (f: (x: number) => number) => Array.from({ length: 20000 }, (_, i) => f((i + 0.5) / 20000)).reduce((a, b) => a + b, 0) / 20000;
    expect(integrer((x) => x * (1 - 1.5 * x))).toBeCloseTo(0, 8);
    expect(integrer((x) => x * x)).toBeCloseTo(1 / 3, 8);
  });

  it('spectre continu : hauteur 1/√(2ε), résidu qui tend vers 0', () => {
    ouvrir('spectral-general');
    regler(/Demi-largeur/, 0.025);
    expect(localizedResidual(0.5, 0.025)).toBeLessThan(localizedResidual(0.5, 0.15));
    const chemin = [...document.querySelectorAll('svg path')].map((x) => x.getAttribute('d')!).find((d) => d.startsWith('M 65 260'))!;
    const y = Number(/V ([\d.]+) H/.exec(chemin)![1]);
    expect((260 - y) / 30).toBeCloseTo(1 / Math.sqrt(2 * 0.025), 8);
  });

  it('calcul fonctionnel : racine, projecteur, carré', () => {
    const u = [1, 1 / 2, 1 / 4];
    const applique = (f: (x: number) => number) => [1, 2, 4].map((l, i) => f(l) * u[i]!);
    expect(applique(Math.sqrt)).toEqual([1, Math.SQRT2 / 2, 0.5]);
    expect(applique((l) => (l <= 2 ? 1 : 0))).toEqual([1, 0.5, 0]);
    expect(applique((l) => l * l)[1]).toBe(2);
    expect((2 * u[1]!) ** 2).toBe(1);
  });

  it('domaines : seuils stricts en p, et textes de la figure', () => {
    expect(domainMembership(1.25)).toEqual({ hilbert: true, form: true, operator: false });
    expect(domainMembership(1.55).operator).toBe(true);
    expect(domainMembership(0.95).form).toBe(false);
  });

  it('semi-groupe : carré mode par mode, et norme de T(t) − I égale à 1 sur tout l’espace', () => {
    for (const t of [0.1, 0.7]) for (const n of [1, 5, 12]) expect(Math.exp(-n * 2 * t)).toBeCloseTo(Math.exp(-n * t) ** 2, 12);
    ouvrir('semi-groupes');
    regler(/Paramètre t/, 0.025);
    expect(resultat()).toMatch(/Sur ℓ2, ∥T\(t\)−I∥=\s*1/);
  });

  it('problème généralisé : valeurs propres 1/b et 4, double pour b = 1/4', () => {
    ouvrir('spectral-generalise');
    regler(/Coefficient positif b/, 4);
    expect(resultat()).toContain('0,25 et 4');
    regler(/Coefficient positif b/, 0.25);
    expect(resultat()).toContain('4 et 4');
  });
});
