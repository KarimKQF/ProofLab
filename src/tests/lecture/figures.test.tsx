/** Figures de la lecture : tous les réglages, d'un bout à l'autre, sans valeur illisible ni formule cassée. */
import 'fake-indexeddb/auto';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { chargerFigure, FIGURES_DESSINEES } from '@/lecture/registre';
import { assertNoPhysics } from '../content/validate';

afterEach(cleanup);

const verifier = (hote: HTMLElement, ou: string) => {
  const texte = hote.textContent ?? '';
  expect(hote.querySelector('.katex-error'), `${ou} : formule illisible`).toBeNull();
  expect(texte, ou).not.toMatch(/NaN|Infinity|undefined|—/);
  // Une formule écrite sans passer par KaTeX laisserait un dollar à l'écran.
  expect(texte, ou).not.toContain('$');
  assertNoPhysics(texte, ou);
  return hote.querySelector('[data-verdict]')?.textContent ?? '';
};

describe.each(FIGURES_DESSINEES)('Figure « %s »', (id) => {
  it('se lit à tous les réglages', async () => {
    const { default: Figure } = await chargerFigure(id)!();
    const { container } = render(<Figure />);
    const vus = new Set([verifier(container, `${id} au départ`)]);
    const balayer = (ou: string) => {
      const curseurs = [...container.querySelectorAll<HTMLInputElement>('input[type=range]')];
      for (const [i, c] of curseurs.entries()) {
        const [a, b] = [Number(c.min), Number(c.max)];
        for (const k of [0, 0.13, 0.31, 0.5, 0.77, 1]) {
          act(() => void fireEvent.change(c, { target: { value: String(a + (b - a) * k) } }));
          vus.add(verifier(container, `${ou}, curseur ${i + 1} à ${k}`));
        }
      }
    };
    balayer(id);
    for (const b of container.querySelectorAll<HTMLElement>('[data-choice]')) {
      act(() => void fireEvent.click(b));
      vus.add(verifier(container, `${id}, choix ${b.dataset.choice}`));
      balayer(`${id}, choix ${b.dataset.choice}`);
    }
    // La figure affiche des nombres, et ce qu'elle en dit change avec les réglages.
    expect(container.querySelector('[data-testid=nombres]'), id).not.toBeNull();
    if (id !== 'tranches') expect(vus.size, `${id} dit toujours la même chose`).toBeGreaterThan(1);
  });
});
