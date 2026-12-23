/**
 * Page des calculs à nombres nouveaux (jsdom) : une réponse fausse ne fait pas avancer, une
 * réponse juste ouvre la suivante, la réussite n'est comptée « sans aide » que si rien n'a été
 * montré, et une ancienne sauvegarde sans ces champs se charge toujours.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { THEOREM_CATALOG } from '@/content';
import { ENTRAINEMENT_DE, ENTRAINEMENTS, tirage } from '@/content/entrainement';
import { referenceAnswer, type ClosedCheck } from '@/core/math/closed-checks';
import { EntrainementPage, EntrainementsPage } from '@/pages/EntrainementPage';
import { emptySave, SaveSchema } from '@/storage/save';
import { useGame } from '@/storage/store';

beforeEach(() => {
  useGame.setState({ save: emptySave(0), ready: true });
  localStorage.clear();
});

const ouvre = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/entrainement" element={<EntrainementsPage />} />
        <Route path="/entrainement/:id" element={<EntrainementPage />} />
      </Routes>
    </MemoryRouter>,
  );
const question = (i: number) => document.querySelector(`[data-question="${i}"]`) as HTMLElement;
const reponses = (id: string, n: number) =>
  tirage(ENTRAINEMENT_DE.get(id)!, n).etapes.map((e) => {
    const r = referenceAnswer(e.check as ClosedCheck);
    if (!r) throw new Error('pas de réponse de référence');
    if (r.kind === 'rational-vector') return r.values;
    if (r.kind === 'rational' || r.kind === 'formule' || r.kind === 'expr-equiv') return [r.value];
    throw new Error(`réponse inattendue : ${r.kind}`);
  });
const ecrit = (i: number, vals: string[]) => {
  const champs = within(question(i)).getAllByRole('textbox');
  vals.forEach((x, k) => fireEvent.change(champs[k]!, { target: { value: x } }));
};
const verifie = (i: number) => fireEvent.click(within(question(i)).getByTestId('verifier-calcul'));

describe('Liste des calculs', () => {
  it('un calcul par résultat, et rien de verrouillé sans l’avoir demandé', () => {
    ouvre('/entrainement');
    const liens = () => within(screen.getByTestId('liste-calculs')).getAllByRole('link').length;
    expect(liens()).toBeLessThan(THEOREM_CATALOG.length);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(liens()).toBe(THEOREM_CATALOG.length);
    expect(ENTRAINEMENTS).toHaveLength(THEOREM_CATALOG.length);
  });
  it('« Un calcul au hasard » ouvre un exercice', () => {
    ouvre('/entrainement');
    fireEvent.click(screen.getByTestId('calcul-au-hasard'));
    expect(question(1)).toBeTruthy();
  });
});

describe('Un exercice', () => {
  it('le même numéro redonne le même énoncé, un autre numéro en change les nombres', () => {
    const textes = [7, 7, 8].map((n) => {
      const { container, unmount } = ouvre(`/entrainement/projection?n=${n}`);
      const t = container.querySelector('header')!.textContent;
      unmount();
      return t;
    });
    expect(textes[0]).toBe(textes[1]);
    expect(textes[0]).not.toBe(textes[2]);
  });

  it('une réponse fausse ne passe pas ; les bonnes mènent au bilan, compté « sans aide »', () => {
    const r = reponses('projection', 3);
    ouvre('/entrainement/projection?n=3');
    ecrit(1, ['1000']);
    verifie(1);
    expect(question(2)).toBeNull();
    expect(useGame.getState().save.calculs).toEqual({});
    r.forEach((vals, i) => {
      ecrit(i + 1, vals);
      verifie(i + 1);
      expect(within(question(i + 1)).getByTestId('correction')).toBeTruthy();
    });
    expect(screen.getByTestId('bilan')).toBeTruthy();
    expect(useGame.getState().save.calculs.projection).toMatchObject({ fois: 1, seul: 1 });
  });

  it('un coup de pouce est noté : la réussite compte, mais pas « sans aide »', () => {
    const id = ENTRAINEMENTS.find((e) => tirage(e, 2).etapes[0]!.aide)!.theoremId;
    const r = reponses(id, 2);
    ouvre(`/entrainement/${id}?n=2`);
    fireEvent.click(screen.getByText('Un coup de pouce'));
    expect(screen.getByTestId('coup-de-pouce')).toBeTruthy();
    r.forEach((vals, i) => {
      ecrit(i + 1, vals);
      verifie(i + 1);
    });
    expect(useGame.getState().save.calculs[id]).toMatchObject({ fois: 1, seul: 0 });
  });

  it('refaire l’exercice ajoute une fois, sans toucher aux preuves résolues', () => {
    const avant = JSON.stringify(useGame.getState().save.exercises);
    act(() => useGame.getState().recordCalcul('projection', true));
    act(() => useGame.getState().recordCalcul('projection', false));
    expect(useGame.getState().save.calculs.projection).toMatchObject({ fois: 2, seul: 1 });
    expect(JSON.stringify(useGame.getState().save.exercises)).toBe(avant);
  });
});

describe('Sauvegarde', () => {
  it('une ancienne sauvegarde sans calculs ni séance se charge avec des valeurs vides', () => {
    const { calculs: _c, seance: _s, seances: _d, ...ancienne } = emptySave(0);
    const lue = SaveSchema.parse(JSON.parse(JSON.stringify(ancienne)));
    expect(lue.calculs).toEqual({});
    expect(lue.seance).toBeNull();
    expect(lue.seances).toEqual({});
  });
});
