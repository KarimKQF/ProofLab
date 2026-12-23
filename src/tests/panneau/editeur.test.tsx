/**
 * La figure à côté d'une preuve en construction : essayer une étape avant de la vérifier, voir
 * le contre-exemple tomber quand on ajoute la bonne prémisse, agrandir, tiroir, clavier ; et,
 * dans « Trouver l'erreur », l'étape fautive qui se casse une fois la réponse donnée.
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEMONSTRATION_BY_THEOREM, EXERCISE_BY_ID } from '@/content';
import { GlossaryProvider } from '@/components/glossary/GlossaryProvider';
import { ProofWorkspace } from '@/components/proof/ProofWorkspace';
import { huntItems } from '@/core/error-hunt/items';
import { ErrorHuntPage } from '@/pages/ErrorHuntPage';
import { FreeProofPage } from '@/pages/FreeProofPage';
import { cleDeLErreur, suiteDeLErreur } from '@/panneau/ErreurSurFigure';
import { constatsDe, interroger, lecturesDe } from '@/panneau/moteur';
import { chargerPanneau, fichierDuPanneau } from '@/panneau/registre';
import { emptySave } from '@/storage/save';
import { useGame } from '@/storage/store';

beforeEach(() => {
  useGame.setState({ save: { ...emptySave(0), settings: { ...emptySave(0).settings, unlockAll: true } }, ready: true });
  localStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
});

const panneau = () => screen.getByTestId('panneau-geometrique');
const cadre = () => panneau().dataset.cadre;
const situation = () => panneau().querySelector('[data-situation][aria-pressed="true"]')?.getAttribute('data-situation');

/** Démonstration de la projection, page blanche, figure chargée. */
async function ouvrirProjection(mode: 'labo' | 'examen' = 'labo') {
  const spec = DEMONSTRATION_BY_THEOREM.get('projection')!.proof;
  render(
    <MemoryRouter>
      <GlossaryProvider>
        <ProofWorkspace spec={spec} allowed={null} draftKey={null} errorKey={null} mode={mode} guided={false} figure="demonstration:projection" />
      </GlossaryProvider>
    </MemoryRouter>,
  );
  if (mode === 'labo') await waitFor(() => expect(panneau().querySelector('[data-situation]')).not.toBeNull());
}

describe('Essayer une étape sur la figure', () => {
  it('sans la convexité la conclusion est contredite ; la prémisse ajoutée, le contre-exemple tombe', async () => {
    await ouvrirProjection();
    const depart = situation();
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    for (const id of ['h-hilbert', 'h-nonvide', 'h-ferme', 'd-d']) fireEvent.click(screen.getByTestId(`premisse-${id}`));
    expect(screen.queryByTestId('reponse-figure')).toBeNull();

    fireEvent.click(screen.getByTestId('essayer-figure'));
    expect(screen.getByTestId('reponse-figure')).toHaveTextContent('tes prémisses sont vraies et l’affirmation fausse');
    const avis = screen.getByTestId('avis-figure');
    expect(avis.dataset.genre).toBe('refute');
    expect(avis).toHaveTextContent('H4');
    expect(situation()).not.toBe(depart);
    // Un essai n'est pas une vérification : ni étape validée, ni refus.
    expect(screen.getByTestId('valid-steps').parentElement).toHaveTextContent('0 valide · 0 refus');
    expect(screen.queryByTestId('verdict-bloc')).toBeNull();

    // La figure suit les prémisses, sans nouveau clic.
    fireEvent.click(screen.getByTestId('premisse-h-convexe'));
    expect(screen.getByTestId('avis-figure').dataset.genre).toBe('muet');
    expect(screen.getByTestId('reponse-figure')).toHaveTextContent('Ce n’est pas une preuve');
    expect(situation()).toBe(depart);
    fireEvent.click(screen.getByTestId('premisse-h-convexe'));
    expect(screen.getByTestId('avis-figure').dataset.genre).toBe('refute');

    // Revenir à la figure d'avant retire aussi le commentaire du contre-exemple.
    fireEvent.click(screen.getByTestId('revenir-figure'));
    expect(situation()).toBe(depart);
    expect(screen.queryByTestId('avis-figure')).toBeNull();
    expect(screen.queryByTestId('reponse-figure')).toBeNull();
  });

  it('une vérification refusée ouvre le même contre-exemple, à côté du verdict', async () => {
    await ouvrirProjection();
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    fireEvent.click(screen.getByTestId('premisse-h-ferme'));
    fireEvent.click(screen.getByTestId('verifier-bloc'));
    expect(screen.getByTestId('verdict-bloc')).toBeInTheDocument();
    expect(screen.getByTestId('avis-figure').dataset.genre).toBe('refute');
    expect(screen.getByTestId('voir-sur-figure')).toBeInTheDocument();
    expect(screen.getByTestId('valid-steps').parentElement).toHaveTextContent('1 refus');
  });

  it('en examen, ni figure ni essai', async () => {
    await ouvrirProjection('examen');
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    expect(screen.queryByTestId('panneau-geometrique')).toBeNull();
    expect(screen.queryByTestId('essayer-figure')).toBeNull();
  });

  it('dans la vue en graphe aussi', async () => {
    localStorage.setItem('prooflab:preuve:vue', 'graphe');
    await ouvrirProjection();
    fireEvent.click(screen.getByTestId('bank-fin'));
    fireEvent.click(screen.getByTestId('premise-h-nonvide'));
    fireEvent.click(screen.getByTestId('essayer-figure'));
    expect(screen.getByTestId('avis-figure').dataset.genre).toBe('refute');
    expect(screen.getByTestId('reponse-figure')).toHaveTextContent('Voir ce cas');
  });
});

describe('Figure du résultat, à côté d’un exercice qui n’a pas la sienne', () => {
  const ouvrir = (mode: 'labo' | 'examen' = 'labo') =>
    render(
      <MemoryRouter>
        <GlossaryProvider>
          <ProofWorkspace spec={EXERCISE_BY_ID.get('projection.facile')!.proof} allowed={null} draftKey={null} errorKey={null} mode={mode} guided={false} figure="projection.facile" />
        </GlossaryProvider>
      </MemoryRouter>,
    );

  it('elle se manipule, dit quelle preuve elle suit, et ne juge aucune ligne', async () => {
    ouvrir();
    await waitFor(() => expect(situation()).toBeTruthy());
    expect(screen.getByTestId('voisine')).toHaveTextContent('elle ne lit pas tes lignes');
    expect(within(screen.getByTestId('voisine')).getByRole('link')).toHaveAttribute('href', '/labo/demonstration?resultat=projection');
    fireEvent.click(panneau().querySelector('[data-situation="creux"]')!);
    expect(screen.getByTestId('hypothese-fausse')).toHaveTextContent('le résultat ne s’applique plus');
    expect(screen.getByTestId('hypothese-fausse')).not.toHaveTextContent(/H\d/);
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    expect(document.querySelector('[data-ici]')).toBeNull();
    expect(screen.queryByTestId('essayer-figure')).toBeNull();
  });

  it('repliée, elle le reste d’une preuve à l’autre ; en examen, elle n’existe pas', async () => {
    ouvrir();
    fireEvent.click(await screen.findByTestId('replier-figure'));
    expect(screen.queryByTestId('panneau-geometrique')).toBeNull();
    cleanup();
    ouvrir();
    fireEvent.click(within(screen.getByTestId('voisine-repliee')).getByRole('button', { name: 'Montrer' }));
    await waitFor(() => expect(situation()).toBeTruthy());
    cleanup();
    ouvrir('examen');
    expect(screen.queryByTestId('panneau-geometrique')).toBeNull();
    expect(screen.queryByTestId('voisine-repliee')).toBeNull();
  });
});

describe('Place, tiroir et plein écran', () => {
  const touche = (key: string, code = '', cible: Element | Window = window) => fireEvent.keyDown(cible, { key, code });

  it('F agrandit et Échap ferme ; en grand, les flèches suivent la preuve et les chiffres ouvrent les situations', async () => {
    await ouvrirProjection();
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    // À sa place, une flèche tapée ailleurs ne fait rien.
    const situations = [...panneau().querySelectorAll('[data-situation]')].map((b) => b.getAttribute('data-situation'));
    touche('é', 'Digit2');
    expect(situation()).toBe(situations[0]);
    touche('f');
    expect(cadre()).toBe('grand');
    expect(panneau()).toHaveFocus();
    // La rangée du haut d'un clavier français donne « é » : c'est la position qui compte.
    touche('é', 'Digit2');
    expect(situation()).toBe(situations[1]);
    touche('Escape');
    expect(cadre()).toBe('place');
    expect(document.body.style.overflow).toBe('');
  });

  it('les raccourcis se taisent pendant qu’on écrit ou qu’un point de la figure est tenu', async () => {
    await ouvrirProjection();
    const champ = document.createElement('input');
    document.body.append(champ);
    touche('f', '', champ);
    expect(cadre()).toBe('place');
    champ.remove();
    touche('F');
    const point = panneau().querySelector('[role="slider"]')!;
    const avant = situation();
    touche('é', 'Digit2', point);
    expect(situation()).toBe(avant);
    expect(cadre()).toBe('grand');
  });

  it('sur un écran étroit, « Voir ce cas » tire la figure par le bas, et la rend en la fermant', async () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q === '(max-width: 1029px)', media: q, addEventListener: () => undefined, removeEventListener: () => undefined }));
    Element.prototype.scrollIntoView = vi.fn();
    await ouvrirProjection();
    fireEvent.click(screen.getByTestId('ajouter-conclusion'));
    fireEvent.click(screen.getByTestId('essayer-figure'));
    expect(cadre()).toBe('place');
    const lien = screen.getByTestId('voir-sur-figure');
    lien.focus();
    fireEvent.click(lien);
    expect(cadre()).toBe('tiroir');
    expect(panneau()).toHaveClass('tiroir-figure');
    expect(within(panneau()).getByTestId('avis-figure').dataset.genre).toBe('refute');
    // La preuve reste utilisable au-dessus : la figure suit une prémisse cochée.
    for (const id of ['h-hilbert', 'h-nonvide', 'h-ferme', 'h-convexe', 'd-d']) fireEvent.click(screen.getByTestId(`premisse-${id}`));
    expect(within(panneau()).getByTestId('avis-figure').dataset.genre).toBe('muet');
    fireEvent.click(screen.getByTestId('fermer-figure'));
    expect(cadre()).toBe('place');
  });
});

describe('Preuve libre', () => {
  const ouvrir = (id: string) =>
    render(
      <MemoryRouter initialEntries={[`/preuve-libre/${id}`]}>
        <GlossaryProvider>
          <Routes>
            <Route path="/preuve-libre/:id" element={<FreeProofPage />} />
          </Routes>
        </GlossaryProvider>
      </MemoryRouter>,
    );

  it('la figure de l’énoncé est à côté du texte, sans aucune étape de la preuve modèle', async () => {
    ouvrir('poincare.facile');
    const figure = screen.getByTestId('figure-preuve-libre');
    await waitFor(() => expect(within(figure).getAllByRole('button', { name: /Retirer|Modifier/ }).length).toBeGreaterThan(0));
    fireEvent.click(within(figure).getAllByRole('button', { name: /Retirer|Modifier/ })[0]!);
    expect(within(figure).getByTestId('ce-qui-lache')).toBeInTheDocument();
    expect(within(figure).queryByTestId('montrer-etape')).toBeNull();
    expect(within(figure).queryByRole('link', { name: 'Construire cette preuve' })).toBeNull();
    // L'aperçu reste à un onglet de là, et la figure garde son état.
    fireEvent.click(screen.getByRole('tab', { name: 'Aperçu' }));
    expect(figure).not.toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'Figure' }));
    expect(within(figure).getByTestId('ce-qui-lache')).toBeVisible();
  });

  it('sans figure à elle, elle propose celle du résultat, l’aperçu d’abord', async () => {
    ouvrir('riesz.facile');
    expect(screen.getByRole('tab', { name: 'Aperçu' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByTestId('figure-preuve-libre')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Figure' }));
    await waitFor(() => expect(situation()).toBeTruthy());
    expect(within(screen.getByTestId('voisine')).getByRole('link')).toHaveAttribute('href', '/labo/demonstration?resultat=riesz');
  });
});

describe('L’erreur sur la figure', () => {
  const illustrees = huntItems().filter((i) => cleDeLErreur(i));

  it('la figure montre l’étape se casser, ou dit vrai quand elle la dit vraie', async () => {
    expect(illustrees.length).toBeGreaterThan(100);
    const bilan = { refute: 0, cas: 0, muet: 0 };
    let dites = 0;
    for (const item of illustrees) {
      const cle = cleDeLErreur(item)!;
      const p = (await chargerPanneau(fichierDuPanneau(cle)!)).default;
      const { node, premises } = item.lines[item.faulty[0]!]!;
      const suite = suiteDeLErreur(item);
      const r = interroger(p, cle, item.spec, node, premises, suite);
      bilan[r.genre]++;
      if (r.genre === 'refute') expect(constatsDe(p, cle, r.situation.etat).get(node)?.ok, item.id).toBe(false);
      if (item.kind === 'affirmation-fausse' && r.genre === 'muet') expect(lecturesDe(p, cle)[node]?.horsFigure, item.id).toBeTruthy();
      if (item.kind === 'justification-invalide') expect(r.genre, item.id).toBe('muet');
      // « Sur la figure, cette ligne est vraie » : la phrase n'est dite que si elle l'est dans la situation affichée.
      if (r.genre === 'muet' && r.vraie) {
        expect(constatsDe(p, cle, p.situations[0]!.etat).get(node)?.ok, item.id).toBe(true);
        dites++;
      }
    }
    expect(bilan.refute).toBeGreaterThan(55);
    expect(bilan.cas).toBeGreaterThan(8);
    expect(dites).toBeGreaterThan(20);
  });

  const ouvrir = (id: string) =>
    render(
      <MemoryRouter initialEntries={[`/trouver-erreur/${encodeURIComponent(id)}`]}>
        <GlossaryProvider>
          <Routes>
            <Route path="/trouver-erreur/:id" element={<ErrorHuntPage />} />
          </Routes>
        </GlossaryProvider>
      </MemoryRouter>,
    );
  const repondre = (ligne: number, nature: string) => {
    fireEvent.click(document.querySelector(`[data-ligne="${ligne}"]`)!);
    fireEvent.click(document.querySelector(`[data-nature="${nature}"]`)!);
    fireEvent.click(screen.getByTestId('valider-erreur'));
  };

  it('elle n’apparaît qu’une fois la réponse donnée, puis se lit ligne à ligne', async () => {
    const item = illustrees.find((i) => i.kind === 'affirmation-fausse' && i.exerciseId === 'poincare.facile') ?? illustrees.find((i) => i.kind === 'affirmation-fausse')!;
    ouvrir(item.id);
    expect(screen.queryByTestId('erreur-sur-figure')).toBeNull();
    repondre(item.lines.findIndex((_, i) => !item.faulty.includes(i)), item.kind);
    expect(screen.queryByTestId('erreur-sur-figure')).toBeNull();
    expect(document.querySelector('[data-ici]')).toBeNull();
    repondre(item.faulty[0]!, item.kind);
    const figure = screen.getByTestId('erreur-sur-figure');
    await waitFor(() => expect(within(figure).getByTestId('avis-figure')).toBeInTheDocument());
    const fautive = document.querySelector(`[data-ligne="${item.faulty[0]}"]`)!;
    expect(fautive.querySelector('[data-ici]')?.getAttribute('data-ici')).toBe('faux');
    expect(fautive).toHaveAttribute('aria-pressed', 'true');
    // Une autre ligne se regarde d'un clic.
    fireEvent.click(document.querySelector('[data-ligne="0"]')!);
    expect(document.querySelector('[data-ligne="0"]')).toHaveAttribute('aria-pressed', 'true');
  });

  it('un cercle vicieux ne se voit pas : pas de figure', () => {
    const item = huntItems().find((i) => i.kind === 'resultat-indisponible' && fichierDuPanneau(i.exerciseId))!;
    ouvrir(item.id);
    repondre(item.faulty[0]!, item.kind);
    expect(screen.getByTestId('explication-erreur')).toBeInTheDocument();
    expect(screen.queryByTestId('erreur-sur-figure')).toBeNull();
  });
});
