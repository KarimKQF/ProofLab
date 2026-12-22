/**
 * Brique de tracé commune : graduations qui tiennent dans la place disponible, textes agrandis
 * quand la figure est réduite, proportions conservées (un cercle reste un cercle).
 */
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Circle, Label } from '@/atlas-interactif/kit2d';
import P34 from '@/atlas-interactif/planches/p34';
import P73 from '@/atlas-interactif/planches/p73';
import { graduations, Plot } from '@/labs/kit';

afterEach(() => vi.unstubAllGlobals());

/** Simule l'affichage d'un dessin à la largeur donnée, en pixels. */
function afficher(largeur: number) {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private suite: (e: { contentRect: { width: number } }[]) => void) {}
      observe() {
        this.suite([{ contentRect: { width: largeur } }]);
      }
      disconnect() {}
    },
  );
}

const Figure = () => (
  <Plot xDomain={[-2, 2]} yDomain={[-1.2, 1.2]} width={640} height={420} ariaLabel="essai">
    <Circle c={[0, 0]} r={1} />
    <Label x={0} y={0} text="centre" />
  </Plot>
);
const mesurer = () => {
  const { container, unmount } = render(<Figure />);
  const e = container.querySelector('ellipse')!;
  const textes = [...container.querySelectorAll('text')];
  const r = {
    rapport: Number(e.getAttribute('rx')) / Number(e.getAttribute('ry')),
    centre: Number(textes.find((t) => t.textContent === 'centre')!.getAttribute('font-size')),
    graduation: Number(textes[0]!.getAttribute('font-size')),
  };
  unmount();
  return r;
};

describe('Graduations', () => {
  it('les étiquettes tiennent côte à côte, les valeurs sont rondes et restent dans le domaine', () => {
    const domaines: [number, number][] = [[0, 1], [-1, 1], [0, 0.035], [0, 30], [-10, 10], [0.5, 3], [-0.004, 0.004], [0, 1000]];
    for (const d of domaines)
      for (const longueur of [90, 150, 300, 572]) {
        const place = (l: string) => l.length * 6.6 + 6;
        const g = graduations(d, longueur, place);
        expect(g.length, `${d} sur ${longueur}`).toBeGreaterThanOrEqual(1);
        const u = longueur / (d[1] - d[0]);
        for (let i = 1; i < g.length; i++) {
          const ecart = (g[i]!.v - g[i - 1]!.v) * u;
          // Deux étiquettes voisines, centrées, demandent la moyenne de leurs largeurs.
          if (g.length > 3) expect(ecart, `${d} sur ${longueur} : ${g.map((t) => t.label)}`).toBeGreaterThanOrEqual((place(g[i]!.label) + place(g[i - 1]!.label)) / 2 - 1e-9);
        }
        for (const { v, label } of g) {
          expect(v).toBeGreaterThanOrEqual(d[0] - 1e-9);
          expect(v).toBeLessThanOrEqual(d[1] + 1e-9);
          // L'étiquette affichée est exactement la valeur : aucun arrondi trompeur.
          expect(Number(label.replace(/\s/g, '').replace('−', '-').replace(',', '.'))).toBeCloseTo(v, 9);
        }
      }
  });
});

describe('Une figure réduite', () => {
  it('agrandit ses textes et garde ses proportions', () => {
    const large = mesurer();
    afficher(300);
    const petit = mesurer();
    expect(large.centre).toBe(13);
    // À 300 pixels pour 640 unités, un texte de 12 unités doit faire au moins 9,6 pixels.
    expect((petit.centre * 300) / 640).toBeGreaterThan(9.6);
    expect(petit.graduation).toBeGreaterThan(large.graduation);
    expect(petit.rapport).toBeCloseTo(large.rapport, 9);
  });

  it('ne change rien sur un écran large', () => {
    const avant = mesurer();
    afficher(900);
    expect(mesurer()).toEqual(avant);
  });
});

describe('Multiples de 2π', () => {
  const textes = (P: () => React.ReactNode) =>
    [...render(<MemoryRouter><P /></MemoryRouter>).container.querySelectorAll('svg text')].map((t) => t.textContent);
  it('la planche 34 nomme les angles par leur valeur', () => {
    expect(textes(P34)).toEqual(expect.arrayContaining(['−2π', '0', '2π']));
  });
  it('la planche 73 espace les relevés de 2π', () => {
    const t = textes(P73);
    expect(t).toContain('départ + 2π');
    expect(t.join(' ')).not.toMatch(/\d{2,}π/);
  });
});
