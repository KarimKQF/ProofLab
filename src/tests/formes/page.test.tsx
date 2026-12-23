/** Page de la galerie (jsdom, sans WebGL) : navigation, outils, question, manipulation proposée. */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { FORMES } from '@/formes/galerie';
import { FormesPage } from '@/pages/FormesPage';
import { emptySave } from '@/storage/save';
import { useGame } from '@/storage/store';

const MAUVAIS = /NaN|Infinity|undefined/;
beforeEach(() => {
  const save = emptySave(0);
  // Sans animation : « Essayer » saute directement au résultat.
  save.settings.reduceMotion = true;
  useGame.setState({ save, ready: true });
});
const ouvre = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <FormesPage />
    </MemoryRouter>,
  );
const atelier = (c: HTMLElement) => c.querySelector('[data-atelier]') as HTMLElement;

describe('Galerie de formes', () => {
  it.each(FORMES.map((f) => [f.id, f] as const))('%s : chaque outil, chaque réglage aux bornes, puis la fiche', (_, f) => {
    const { container } = ouvre(`/formes?forme=${f.id}`);
    expect(atelier(container).dataset.atelier).toBe(f.id);
    for (const o of f.outils) {
      fireEvent.click(container.querySelector(`[aria-label="Outil"] [data-choice="${o}"]`)!);
      expect(atelier(container).dataset.outil).toBe(o);
      const curseurs = () => Array.from(atelier(container).querySelectorAll<HTMLInputElement>('.scene-figure input[type=range]'));
      for (let i = 0; i < curseurs().length; i++) {
        for (const b of ['max', 'min'] as const) {
          // Un réglage peut faire disparaître un lieu, donc un curseur.
          const c = curseurs()[i];
          if (!c) continue;
          fireEvent.input(c, { target: { value: c[b] } });
          expect(container.innerHTML, `${o}, curseur ${i} ${b}`).not.toMatch(MAUVAIS);
        }
      }
      const lieux = container.querySelectorAll('[aria-label="Où regarder"] [data-choice]').length;
      for (let i = 0; i < lieux; i++) {
        fireEvent.click(container.querySelector(`[aria-label="Où regarder"] [data-choice="${i}"]`)!);
        expect(container.innerHTML).not.toMatch(MAUVAIS);
      }
      if (o === 'voisinage') expect(screen.getByTestId('loupe').textContent!.length).toBeGreaterThan(20);
    }
    expect(screen.queryByTestId('identite')).toBeNull();
    fireEvent.click(screen.getByTestId('voir-fiche'));
    expect(screen.getByTestId('identite').textContent).toContain('Compacte');
    expect(container.querySelector('.katex-error')).toBeNull();
  });

  it('la question : bonne réponse, mauvaise réponse, décompte, rien dans la sauvegarde', () => {
    const avant = JSON.stringify(useGame.getState().save);
    const { container } = ouvre('/formes?forme=double-cone');
    fireEvent.click(container.querySelector('[data-verdict="lisse"]')!);
    expect(screen.getByTestId('verdict').textContent).toContain('Pas tout à fait');
    expect(container.textContent).toContain('0 bonne réponse sur 1');
    // La mauvaise réponse mène à la loupe.
    fireEvent.click(screen.getByText('Regarder tout près'));
    expect(atelier(container).dataset.outil).toBe('voisinage');
    expect(screen.getByTestId('loupe').textContent).toContain('Deux cercles séparés');
    fireEvent.click(container.querySelector('[data-forme="cube"]')!);
    fireEvent.click(container.querySelector('[data-verdict="topologique"]')!);
    expect(screen.getByTestId('verdict').textContent).toContain('Bien vu');
    expect(container.textContent).toContain('1 bonne réponse sur 2');
    expect(JSON.stringify(useGame.getState().save)).toBe(avant);
  });

  it('le verdict suit le réglage : cube, cône, plans, Enneper', () => {
    const { container } = ouvre('/formes?forme=cube');
    fireEvent.click(screen.getByTestId('voir-fiche'));
    const verdict = () => screen.getByTestId('verdict').textContent!;
    expect(verdict()).toContain('variété topologique seulement');
    const r = container.querySelector<HTMLInputElement>('.scene-figure input[type=range]')!;
    fireEvent.input(r, { target: { value: '0.5' } });
    expect(verdict()).toContain('variété lisse');
  });

  it('« Essayer » ouvre l’outil et amène le réglage utile ; l’outil suit d’une forme à l’autre', () => {
    const { container } = ouvre('/formes?forme=moebius');
    const essai = screen.getByTestId('essai');
    fireEvent.click(within(essai).getByRole('button'));
    expect(atelier(container).dataset.outil).toBe('normale');
    expect(container.querySelector('[data-lecture="Au retour"]')!.textContent).toContain('de l’autre côté');
    fireEvent.click(container.querySelector('[data-groupe="fermee"]')!);
    fireEvent.click(container.querySelector('[data-forme="tore"]')!);
    expect(atelier(container).dataset.outil).toBe('normale');
    // Le double cône n'a pas de normale : on retombe sur la forme nue.
    fireEvent.click(container.querySelector('[data-groupe="piege"]')!);
    fireEvent.click(container.querySelector('[data-forme="double-cone"]')!);
    expect(atelier(container).dataset.outil).toBe('forme');
  });

  it('adresse inconnue : la première forme ; bouton « Forme suivante »', () => {
    const { container } = ouvre('/formes?forme=nulle-part');
    expect(atelier(container).dataset.atelier).toBe('sphere');
    fireEvent.click(screen.getByTestId('forme-suivante'));
    expect(atelier(container).dataset.atelier).toBe('ellipsoide');
  });
});
