/** Lecture guidée : le contenu (textes, liens, questions) et le comportement des pages. */
import 'fake-indexeddb/auto';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG_BY_ID, EXERCISE_BY_ID } from '@/content';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { ARTICLE, LECTURE, PASSAGE_BY_ID, PASSAGES, STATUTS } from '@/content/lecture';
import { SCENE_BY_ID } from '@/content/scenes';
import { ordreDesChoix } from '@/lecture/ordre';
import { FIGURES_DESSINEES } from '@/lecture/registre';
import { LecturePage, PassagePage } from '@/pages/LecturePage';
import { emptySave } from '@/storage/save';
import { useGame } from '@/storage/store';
import { assertMixedText, assertNoPhysics } from '../content/validate';

// Les figures sont vérifiées à part (elles demandent WebGL) : ici, seul le texte autour compte.
vi.mock('@/components/math-visualizations/three/Canvas3D', () => ({ default: ({ label }: { label: string }) => <div role="img" aria-label={label} /> }));

describe('Contenu de la lecture', () => {
  it('les identifiants sont uniques, et les pages avancent dans l’article', () => {
    expect(PASSAGE_BY_ID.size).toBe(PASSAGES.length);
    let page = 1;
    for (const p of PASSAGES) {
      const [a, b] = p.pages;
      expect(a, p.id).toBeGreaterThanOrEqual(page);
      expect(b, p.id).toBeGreaterThanOrEqual(a);
      expect(b, p.id).toBeLessThanOrEqual(ARTICLE.pages);
      page = a;
    }
    for (const part of LECTURE) for (const p of part.passages) expect(p.pages[0] >= part.pages[0] && p.pages[1] <= part.pages[1], p.id).toBe(true);
  });

  it.each(PASSAGES.map((p) => [p.id, p] as const))('%s : textes corrects, une seule bonne réponse', (_, p) => {
    const textes = [
      p.titre,
      p.idee,
      `$${p.formule}$`,
      ...p.texte,
      ...p.notations.flat(),
      ...(p.figure ? [p.figure.consigne] : []),
      p.question.enonce,
      ...p.question.choix.flatMap((c) => [c.texte, c.retour]),
      p.statut.texte,
      ...(p.statut.lien ? [p.statut.lien.label] : []),
    ];
    for (const x of textes) {
      assertMixedText(x, p.id);
      assertNoPhysics(x, p.id);
    }
    expect(p.question.choix.filter((c) => c.juste)).toHaveLength(1);
    expect(p.question.choix.length).toBeGreaterThanOrEqual(3);
    expect(new Set(p.question.choix.map((c) => c.texte)).size).toBe(p.question.choix.length);
  });

  it.each(PASSAGES.map((p) => [p.id, p] as const))('%s : tous les liens mènent quelque part', (_, p) => {
    for (const n of p.notions) expect(DICO_BY_ID.has(n), `notion ${n}`).toBe(true);
    for (const r of p.resultats) expect(CATALOG_BY_ID.has(r), `résultat ${r}`).toBe(true);
    for (const s of p.scenes) expect(SCENE_BY_ID.has(s), `scène ${s}`).toBe(true);
    if (p.statut.lien) {
      const [, page, id] = p.statut.lien.to.split('/');
      expect(page === 'preuve' ? EXERCISE_BY_ID.has(id!) : page === 'theoreme' && CATALOG_BY_ID.has(id!), p.statut.lien.to).toBe(true);
    }
    expect(STATUTS[p.statut.genre]).toBeDefined();
  });

  it('chaque figure annoncée existe, et chaque figure dessinée sert', () => {
    const annoncees = PASSAGES.flatMap((p) => (p.figure ? [p.figure.id] : []));
    expect(new Set(annoncees).size).toBe(annoncees.length);
    expect([...annoncees].sort()).toEqual([...FIGURES_DESSINEES].sort());
  });

  it('le passage ne prétend jamais démontrer ce que le jeu admet', () => {
    // « Admis » : la phrase le dit. « Démontré » ou « compact » : un lien mène à la preuve.
    for (const p of PASSAGES) {
      if (p.statut.genre === 'admis') expect(p.statut.texte, p.id).toMatch(/admis|n’est pas dans le jeu/);
      if (p.statut.genre === 'demontre' || p.statut.genre === 'compact') expect(p.statut.lien, p.id).toBeDefined();
      if (p.statut.genre === 'compact') expect(p.statut.texte, p.id).toMatch(/compact|graphe est admis/);
    }
  });

  it('la bonne réponse change de place d’un passage à l’autre', () => {
    const places = PASSAGES.map((p) => ordreDesChoix(p.id, p.question.choix.length).indexOf(p.question.choix.findIndex((c) => c.juste)));
    for (const place of [0, 1, 2]) expect(places.filter((x) => x === place).length, `place ${place}`).toBeGreaterThanOrEqual(3);
    for (const p of PASSAGES) expect([...ordreDesChoix(p.id, 3)].sort()).toEqual([0, 1, 2]);
  });
});

const ouvrir = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/lecture" element={<LecturePage />} />
        <Route path="/lecture/:id" element={<PassagePage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('Pages de la lecture', () => {
  beforeEach(() => useGame.setState({ ready: true, save: emptySave(1_750_000_000_000), now: () => 1_750_000_000_000 }));
  afterEach(cleanup);

  it('le sommaire propose de commencer, puis de reprendre au premier passage non compris', () => {
    ouvrir('/lecture');
    expect(screen.getByRole('link', { name: 'Commencer la lecture' }).getAttribute('href')).toBe(`/lecture/${PASSAGES[0]!.id}`);
    expect(document.querySelectorAll('[data-passage]')).toHaveLength(PASSAGES.length);
    cleanup();
    useGame.getState().marquerPassage(PASSAGES[0]!.id);
    ouvrir('/lecture');
    expect(screen.getByRole('link', { name: 'Reprendre la lecture' }).getAttribute('href')).toBe(`/lecture/${PASSAGES[1]!.id}`);
    expect(screen.getByText(`1 / ${PASSAGES.length} passages compris`)).toBeTruthy();
  });

  it('une réponse fausse explique, sans valider ; la bonne valide et ouvre la suite', async () => {
    const p = PASSAGES[0]!;
    ouvrir(`/lecture/${p.id}`);
    const question = screen.getByTestId('question');
    const [juste, faux] = [p.question.choix.findIndex((c) => c.juste), p.question.choix.findIndex((c) => !c.juste)];
    const bouton = (i: number) => question.querySelector<HTMLButtonElement>(`[data-choix="${i}"]`)!;

    fireEvent.click(bouton(faux));
    expect(bouton(faux).dataset.verdict).toBe('faux');
    expect(within(question).getByTestId('retour').textContent).toContain('donnée du bord');
    expect(useGame.getState().save.lecture).toEqual({});
    expect(within(question).queryByTestId('passage-suivant')).toBeNull();

    fireEvent.click(bouton(juste));
    expect(bouton(juste).dataset.verdict).toBe('juste');
    expect(useGame.getState().save.lecture).toEqual({ [p.id]: 1_750_000_000_000 });
    fireEvent.click(within(question).getByTestId('passage-suivant'));
    expect(document.querySelector('[data-lecture]')!.getAttribute('data-lecture')).toBe(PASSAGES[1]!.id);
  });

  it('lire ne compte jamais comme une preuve', () => {
    for (const p of PASSAGES) useGame.getState().marquerPassage(p.id);
    const { save } = useGame.getState();
    expect(save.exercises).toEqual({});
    expect(Object.keys(save.lecture)).toHaveLength(PASSAGES.length);
    // Une seconde lecture garde la première date.
    useGame.setState({ now: () => 1_760_000_000_000 });
    useGame.getState().marquerPassage(PASSAGES[0]!.id);
    expect(useGame.getState().save.lecture[PASSAGES[0]!.id]).toBe(1_750_000_000_000);
  });

  it('le dernier passage fait le bilan : ce qui se démontre, ce qui est admis, ce qui reste à lire', () => {
    ouvrir('/lecture/bilan');
    const bilan = screen.getByTestId('bilan');
    expect(within(bilan).getByText('Ce qui est admis')).toBeTruthy();
    expect(within(bilan).getByText(`Il te reste ${PASSAGES.length - 1} passages`)).toBeTruthy();
    cleanup();
    for (const p of PASSAGES) useGame.getState().marquerPassage(p.id);
    ouvrir('/lecture/bilan');
    expect(within(screen.getByTestId('bilan')).queryByText(/Il te reste|à reprendre/)).toBeNull();
  });

  it('un passage inconnu mène à la page « introuvable »', () => {
    ouvrir('/lecture/nulle-part');
    expect(document.querySelector('[data-lecture]')).toBeNull();
  });
});
