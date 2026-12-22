/**
 * Page des notes privées, avec une note fictive : le statut reste visible, chaque étape
 * commence par une question, rien n'est dévoilé d'avance.
 */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GlossaryProvider } from '@/components/glossary/GlossaryProvider';
import { NotesPage } from '@/pages/NotesPage';
import { chargerNotes, type NotePrivee } from '@/content/notes-privees';

vi.mock('@/content/notes-privees', () => ({ aDesNotes: true, chargerNotes: vi.fn() }));

const NOTE: NotePrivee = {
  id: 'essai',
  titre: 'Une note d’essai',
  sousTitre: 'Pour les tests',
  statut: 'Non relu par un tiers',
  avertissement: 'Rien de tout cela n’est établi.',
  idee: 'Une idée.',
  verifications: ['Un calcul.'],
  enonces: [
    {
      id: 'un',
      label: 'Lemme 1',
      titre: 'Un premier fait',
      enonce: 'On a $x=x$.',
      appuis: [{ kind: 'resultat', id: 'projection' }, { kind: 'externe', text: 'Un livre' }],
      preuve: [
        { question: 'Que veut dire $x=x$ ?', texte: 'Rien d’autre ici.' },
        { question: 'Et ensuite ?', texte: 'Rien de plus.', aRelire: true },
      ],
    },
  ],
};

const ouvrir = (notes: NotePrivee[]) => {
  vi.mocked(chargerNotes).mockResolvedValue(notes);
  return render(
    <MemoryRouter>
      <GlossaryProvider>
        <NotesPage />
      </GlossaryProvider>
    </MemoryRouter>,
  );
};

describe('Page des notes privées', () => {
  it('garde le statut visible et dévoile la preuve une étape à la fois', async () => {
    const { container } = ouvrir([NOTE]);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Une note d’essai');
    expect(screen.getByTestId('statut-note')).toHaveTextContent('Non relu par un tiers');
    expect(screen.getByRole('link', { name: /Résultat 1/ })).toHaveAttribute('href', '/theoreme/projection');

    const lemme = within(container.querySelector<HTMLElement>('[data-enonce="un"]')!);
    expect(container.querySelectorAll('[data-etape-lue]')).toHaveLength(0);
    expect(lemme.queryByText('Rien d’autre ici.')).toBeNull();
    expect(lemme.getByTestId('question-suivante')).toHaveTextContent('Que veut dire');

    fireEvent.click(lemme.getByRole('button', { name: 'Voir l’étape' }));
    expect(lemme.getByText('Rien d’autre ici.')).toBeInTheDocument();
    expect(lemme.queryByText('Rien de plus.')).toBeNull();
    expect(lemme.getByTestId('question-suivante')).toHaveTextContent('Et ensuite ?');

    fireEvent.click(lemme.getByRole('button', { name: 'Voir l’étape' }));
    expect(container.querySelectorAll('[data-etape-lue]')).toHaveLength(2);
    expect(lemme.getByText('À relire en premier')).toBeInTheDocument();
    expect(screen.getByTestId('statut-note')).toBeInTheDocument();
  });

  it('le dit quand il n’y a aucune note', async () => {
    ouvrir([]);
    expect(await screen.findByText('Aucune note privée sur cet appareil.')).toBeInTheDocument();
  });
});
