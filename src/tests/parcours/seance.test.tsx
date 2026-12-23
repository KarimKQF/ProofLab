/**
 * Séance du jour : un programme de quatre étapes toujours jouable, qui tourne autour de la
 * preuve du jour ; chaque étape se coche quand l'activité est menée au bout, jamais avant.
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { CATALOG_BY_ID, EXERCISE_BY_ID, THEOREM_CATALOG } from '@/content';
import { DICO_BY_ID } from '@/content/dictionnaire';
import { ENTRAINEMENT_DE } from '@/content/entrainement';
import { OBJECTIFS } from '@/content/objectifs';
import { SCENE_BY_ID, SCENES } from '@/content/scenes';
import { cheminVers } from '@/core/parcours/chemin';
import { composer, etapeCourante, jourLocal, minutesRestantes, notionsDuResultat, ORDRE, type Contexte } from '@/core/parcours/seance';
import { emptyExerciseProgress, isUnlocked } from '@/core/progression/mastery';
import { DAY } from '@/core/progression/srs';
import { preuvesARetrait } from '@/panneau/preuves';
import { emptySave, importSave, RETRAIT, type SaveData, type Seance } from '@/storage/save';
import { useGame } from '@/storage/store';
import { SeanceBar } from '@/components/seance/SeanceBar';
import { SeanceNotionsPage, SeancePage } from '@/pages/SeancePage';

const T = new Date(2026, 11, 22, 18, 0).getTime();
const ctx = (save: SaveData, chemin: string[], extra: Partial<Contexte> = {}): Contexte => ({ now: T, chemin, save, revisions: [], notionsDues: [], ...extra });
const resolu = { ...emptyExerciseProgress(), solved: true, attempts: 1, bestHintLevel: 0, lastAttemptAt: T - DAY };

describe('Le programme', () => {
  it('quatre étapes, quinze minutes, du concret à l’abstrait, pour chaque objectif', () => {
    for (const o of OBJECTIFS) {
      const p = composer(ctx(emptySave(T), cheminVers(o.cibles)));
      expect(p.map((e) => e.genre)).toEqual([...ORDRE]);
      expect(minutesRestantes(p)).toBe(15);
      expect(p.every((e) => e.etat === 'a-faire' && e.titre && e.raison)).toBe(true);
    }
  });

  it('en suivant les séances jour après jour, chaque étape existe et la preuve est toujours ouverte', () => {
    const chemin = cheminVers(OBJECTIFS.find((o) => o.id === 'spineurs')!.cibles);
    let save = emptySave(T);
    let figures = 0;
    for (let jour = 0; jour < 3 * chemin.length; jour++) {
      const p = composer(ctx(save, chemin));
      const [revoir, voir, calculer, demontrer] = p;
      expect(p).toHaveLength(4);
      for (const n of revoir!.ref.split(' ')) expect(DICO_BY_ID.has(n), n).toBe(true);
      expect(revoir!.ref.split(' ').length).toBeLessThanOrEqual(3);
      // « Voir » : une scène, ou la figure d'un résultat dont on retire une hypothèse, jamais deux fois la même.
      if (voir!.ref.startsWith(RETRAIT)) {
        const sujet = voir!.ref.slice(RETRAIT.length);
        expect(preuvesARetrait(sujet).length, sujet).toBeGreaterThan(0);
        expect(voir!.to).toBe(`/theoreme/${sujet}?voir=hypotheses`);
        expect(EXERCISE_BY_ID.get(demontrer!.ref)!.theoremId).toBe(sujet);
        expect(save.seenScenes[voir!.ref]).toBeUndefined();
        figures++;
      } else {
        expect(SCENE_BY_ID.has(voir!.ref)).toBe(true);
        // Toutes les scènes sont montrées une fois avant d'en revoir une.
        if (save.seenScenes[voir!.ref]) expect(SCENES.every((s) => save.seenScenes[s.id])).toBe(true);
      }
      expect(ENTRAINEMENT_DE.has(calculer!.ref)).toBe(true);
      const ex = EXERCISE_BY_ID.get(demontrer!.ref)!;
      expect(isUnlocked(ex.theoremId, save.exercises, false), ex.id).toBe(true);
      expect(save.exercises[ex.id]?.solved ?? false).toBe(false);
      // Un calcul porte sur un résultat déjà ouvert, jamais sur un résultat verrouillé.
      expect(isUnlocked(calculer!.ref, save.exercises, false)).toBe(true);
      save = {
        ...save,
        exercises: { ...save.exercises, [ex.id]: resolu },
        seenScenes: { ...save.seenScenes, [voir!.ref]: T + jour },
        calculs: { ...save.calculs, [calculer!.ref]: { fois: (save.calculs[calculer!.ref]?.fois ?? 0) + 1, seul: 0, dernier: T + jour } },
      };
    }
    expect(SCENES.every((s) => save.seenScenes[s.id])).toBe(true);
    expect(figures).toBeGreaterThan(5);
  });

  it('chaque résultat donne des notions à se rappeler', () => {
    for (const t of THEOREM_CATALOG) expect(notionsDuResultat(t.id).length, t.id).toBeGreaterThan(0);
  });

  it('une preuve commencée passe avant tout, puis une reprise due ; les notions dues ouvrent la séance', () => {
    const chemin = cheminVers(['riesz']);
    const save: SaveData = {
      ...emptySave(T),
      exercises: { 'projection.facile': resolu },
      drafts: { 'projection.intermediaire': { graph: { placed: ['x'], steps: {} }, passedChecks: [], hints: 0, refused: 0, updatedAt: T, viewed: false } },
    };
    const revisions = [{ exerciseId: 'projection.facile', theoremId: 'projection', kind: 'revision' as const, reason: '', overdueDays: 2 }];
    expect(composer(ctx(save, chemin, { revisions }))[3]!.ref).toBe('projection.intermediaire');
    expect(composer(ctx({ ...save, drafts: {} }, chemin, { revisions }))[3]!.ref).toBe('projection.facile');
    expect(composer(ctx({ ...save, drafts: {} }, chemin))[3]!.ref).toBe('riesz.facile');
    expect(composer(ctx(save, chemin, { notionsDues: ['tribu'] }))[0]!.ref.split(' ')[0]).toBe('tribu');
  });

  it('« Autre chose » propose autre chose, et finit par revenir au premier choix', () => {
    const c = ctx({ ...emptySave(T), exercises: { 'projection.facile': resolu } }, cheminVers(['riesz']));
    const base = composer(c);
    expect(composer(c, { voir: 1 })[1]!.ref).not.toBe(base[1]!.ref);
    expect(composer(c, { calculer: 1 })[2]!.ref).not.toBe(base[2]!.ref);
    // Riesz a aussi une figure dont on retire une hypothèse : elle s'ajoute aux scènes.
    expect(composer(c, { voir: SCENES.length + 1 })[1]!.ref).toBe(base[1]!.ref);
  });

  it('tout est prouvé : il reste toujours une séance complète', () => {
    const exercises = Object.fromEntries([...EXERCISE_BY_ID.keys()].map((id) => [id, resolu]));
    expect(composer(ctx({ ...emptySave(T), exercises }, cheminVers(['raulot'])))).toHaveLength(4);
  });
});

/* ───────────────────────── Dans le jeu ───────────────────────── */

let ici = '';
function Lieu() {
  const l = useLocation();
  ici = l.pathname + l.search;
  return null;
}
const ouvre = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Lieu />
      <SeanceBar />
      <Routes>
        <Route path="/seance" element={<SeancePage />} />
        <Route path="/seance/notions" element={<SeanceNotionsPage />} />
        <Route path="*" element={<p>ailleurs</p>} />
      </Routes>
    </MemoryRouter>,
  );
const seance = () => useGame.getState().save.seance as Seance;
const etats = () => seance().etapes.map((e) => e.etat);

beforeEach(() => {
  useGame.setState({ save: emptySave(T), ready: true, now: () => T });
});

describe('Pendant la séance', () => {
  it('commencer mène aux notions ; la barre passe à la suite quand elles sont toutes notées', () => {
    ouvre('/seance');
    expect(screen.queryByTestId('barre-seance')).toBeNull();
    fireEvent.click(screen.getByTestId('commencer-seance'));
    expect(ici).toBe('/seance/notions');
    expect(screen.getByTestId('barre-seance').dataset.etat).toBe('a-faire');
    const n = seance().etapes[0]!.ref.split(' ').length;
    for (let i = 0; i < n; i++) {
      expect(etats()[0]).toBe('a-faire');
      fireEvent.click(screen.getByTestId('voir-reponse'));
      fireEvent.click(screen.getByTestId('note-4'));
    }
    expect(etats()).toEqual(['fait', 'a-faire', 'a-faire', 'a-faire']);
    // Les notions notées sont entrées dans les révisions.
    for (const id of seance().etapes[0]!.ref.split(' ')) expect(useGame.getState().save.notions[id]!.reviews).toBe(1);
    fireEvent.click(within(screen.getByTestId('revision-notions-fin')).getByRole('link', { name: /Suite de la séance : voir/ }));
    expect(ici).toBe(seance().etapes[1]!.to);
    expect(screen.getByTestId('barre-seance').dataset.etapeSeance).toBe('voir');
  });

  it('scène, calcul et preuve cochent leur étape quand ils aboutissent, pas quand on en fait un autre', () => {
    ouvre('/seance');
    fireEvent.click(screen.getByTestId('commencer-seance'));
    const [, voir, calculer, demontrer] = seance().etapes;
    const g = useGame.getState();
    const issue = { solved: false, maxHintLevel: 0, refusedSteps: 0, validSteps: 1, solutionViewed: false };
    act(() => {
      g.markSceneSeen(SCENES.find((s) => s.id !== voir!.ref)!.id);
      g.recordCalcul(THEOREM_CATALOG.find((t) => t.id !== calculer!.ref)!.id, true);
      g.recordAttempt(demontrer!.ref, issue);
      g.recordAttempt(demontrer!.ref, { ...issue, solved: true, solutionViewed: true });
      g.recordAttempt(demontrer!.ref, { ...issue, solved: true }, { variant: true });
    });
    expect(etats()).toEqual(['a-faire', 'a-faire', 'a-faire', 'a-faire']);
    act(() => {
      g.markSceneSeen(voir!.ref);
      g.recordCalcul(calculer!.ref, false);
      g.recordAttempt(demontrer!.ref, { ...issue, solved: true });
    });
    expect(etats()).toEqual(['a-faire', 'fait', 'fait', 'fait']);
    expect(useGame.getState().save.seances).toEqual({});
    act(() => g.marquerEtape(0, 'passe'));
    expect(seance().fin).toBe(T);
    expect(Object.keys(useGame.getState().save.seances)).toEqual([jourLocal(T)]);
  });

  it('retirer une hypothèse sur la figure du jour coche « voir », et elle n’est pas reproposée', () => {
    const etape = (genre: 'voir' | 'demontrer', ref: string) => ({ genre, ref, to: '/x', titre: 't', raison: 'r', minutes: 3, etat: 'a-faire' as const });
    const g = useGame.getState();
    // Hors séance, rien ne s'écrit.
    act(() => g.marquerRetrait('riesz'));
    expect(useGame.getState().save.seenScenes).toEqual({});
    act(() => {
      g.setSeance({ jour: jourLocal(T), debut: T, fin: null, etapes: [etape('voir', `${RETRAIT}riesz`), etape('demontrer', 'riesz.facile')] });
      g.marquerRetrait('projection');
    });
    expect(etats()).toEqual(['a-faire', 'a-faire']);
    act(() => g.marquerRetrait('riesz'));
    expect(etats()).toEqual(['fait', 'a-faire']);
    const save = useGame.getState().save;
    expect(save.seenScenes).toEqual({ [`${RETRAIT}riesz`]: T });
    const propositions = Array.from({ length: SCENES.length }, (_, i) => composer(ctx({ ...save, seance: null, exercises: { 'projection.facile': resolu } }, cheminVers(['riesz'])), { voir: i })[1]!.ref);
    expect(propositions).not.toContain(`${RETRAIT}riesz`);
  });

  it('« Passer » mène à la suite ; tout passer n’inscrit pas le jour', () => {
    ouvre('/seance');
    fireEvent.click(screen.getByTestId('commencer-seance'));
    for (let i = 0; i < 4; i++) fireEvent.click(within(screen.getByTestId('barre-seance')).getByRole('button', { name: 'Passer' }));
    expect(etats()).toEqual(['passe', 'passe', 'passe', 'passe']);
    expect(ici).toBe('/seance');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Séance terminée');
    expect(useGame.getState().save.seances).toEqual({});
    fireEvent.click(screen.getByRole('button', { name: 'Composer une autre séance' }));
    expect(useGame.getState().save.seance).toBeNull();
    expect(screen.getByTestId('commencer-seance')).toBeTruthy();
  });

  it('changer une étape en cours de séance ne touche pas aux autres', () => {
    ouvre('/seance');
    fireEvent.click(screen.getByTestId('commencer-seance'));
    const avant = seance().etapes;
    ouvre('/seance');
    fireEvent.click(document.querySelector('[data-changer="voir"]')!);
    const apres = seance().etapes;
    expect(apres[1]!.ref).not.toBe(avant[1]!.ref);
    expect([apres[0], apres[2], apres[3]]).toEqual([avant[0], avant[2], avant[3]]);
  });

  it('la séance d’hier est oubliée ; une séance illisible ne bloque pas une sauvegarde', () => {
    ouvre('/seance');
    fireEvent.click(screen.getByTestId('commencer-seance'));
    expect(etapeCourante(seance().etapes)).toBe(0);
    const texte = JSON.stringify(useGame.getState().save);
    act(() => useGame.setState({ now: () => T + DAY }));
    ouvre('/theoreme/projection');
    expect(screen.getAllByText('ailleurs').length).toBeGreaterThan(0);
    const lue = importSave(texte);
    expect(lue.ok && lue.save.seance?.etapes).toHaveLength(4);
    const abimee = importSave(JSON.stringify({ ...JSON.parse(texte), seance: { jour: 3 } }));
    expect(abimee.ok && abimee.save.seance).toBeNull();
  });
});

it('chaque titre de résultat utilisé par une séance existe', () => {
  for (const id of ENTRAINEMENT_DE.keys()) expect(CATALOG_BY_ID.has(id)).toBe(true);
});
