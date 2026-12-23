/** « Retire une hypothèse et regarde » : ce que la page d'un résultat propose, et ce qu'elle dit. */
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { THEOREM_CATALOG } from '@/content/catalog';
import { referenceDerivation } from '@/core/proof-engine/reference';
import { constatsDe, etapeRompue, hypothesesFausses, sansHypotheses } from '@/panneau/moteur';
import { donneesDe, preuvesARetrait, SANS_RETRAIT } from '@/panneau/preuves';
import { chargerPanneau, fichierDuPanneau, PANNEAUX } from '@/panneau/registre';
import { SansHypothese } from '@/panneau/SansHypothese';

const TOUTES = THEOREM_CATALOG.flatMap((t) => preuvesARetrait(t.id));

describe('Preuves proposées', () => {
  it('chaque preuve illustrée est proposée, sauf celles qui n’ont rien à retirer et les variantes', () => {
    const attendues = Object.values(PANNEAUX).flat().filter((c) => !SANS_RETRAIT.has(c) && !c.endsWith(':variante'));
    expect(TOUTES.map((p) => p.cle).sort()).toEqual([...attendues].sort());
  });

  it.each(Object.values(PANNEAUX).flat())('%s : la liste des preuves sans retrait est exacte', async (cle) => {
    const p = (await chargerPanneau(fichierDuPanneau(cle)!)).default;
    const preuve = TOUTES.find((x) => x.cle === cle);
    if (!preuve) return;
    const n = donneesDe(cle, preuve.spec).filter((x) => sansHypotheses(p, cle, preuve.spec, new Set([x.id])));
    expect(n.length).toBeGreaterThan(0);
  });

  it.each(TOUTES.map((p) => [p.cle, p] as const))('%s : une donnée retirée fait tomber une étape qui l’utilise', async (cle, preuve) => {
    const p = (await chargerPanneau(fichierDuPanneau(cle)!)).default;
    const ordre = referenceDerivation(preuve.spec)!;
    for (const n of donneesDe(cle, preuve.spec)) {
      const s = sansHypotheses(p, cle, preuve.spec, new Set([n.id]));
      if (!s) continue;
      const c = constatsDe(p, cle, s.etat);
      expect(hypothesesFausses(p, cle, preuve.spec, c), n.id).toContain(n.id);
      const r = etapeRompue(preuve.spec, ordre, c);
      expect(r, `${cle} sans ${n.id} : aucune étape ne tombe`).not.toBeNull();
      expect(r!.faute, `${cle} sans ${n.id}`).toContain(n.id);
      expect(r!.rang).toBeLessThanOrEqual(ordre.length);
    }
  });
});

describe('Bloc de la page', () => {
  const montrer = (id: string) => render(<MemoryRouter><SansHypothese theoremId={id} /></MemoryRouter>);

  it('retirer la convexité : la conclusion devient fausse, l’étape n’est montrée que sur demande', async () => {
    montrer('projection');
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir la figure' }));
    const ligne = await waitFor(() => {
      const el = document.querySelector('[data-hypothese="h-convexe"]');
      expect(el?.querySelector('[data-ici]')).not.toBeNull();
      return el as HTMLElement;
    });
    const conclusion = screen.getByTestId('conclusion-ici');
    expect(within(conclusion).getByText('vrai ici')).toBeInTheDocument();
    fireEvent.click(within(ligne).getByRole('button', { name: 'Retirer' }));
    expect(within(ligne).getByText('faux ici')).toBeInTheDocument();
    expect(within(conclusion).getByText('faux ici')).toBeInTheDocument();
    expect(ligne).toContainElement(screen.getByTestId('ce-qui-lache'));
    expect(screen.queryByTestId('etape-rompue')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Quelle étape de la preuve lâche/ }));
    expect(screen.getByTestId('etape-rompue')).toHaveTextContent('C’est elle qui utilisait H4.');
    fireEvent.click(within(ligne).getByRole('button', { name: 'Rétablir' }));
    expect(screen.queryByTestId('ce-qui-lache')).toBeNull();
    expect(within(conclusion).getByText('vrai ici')).toBeInTheDocument();
  });

  it('plusieurs preuves : on choisit laquelle', async () => {
    montrer('girsanov');
    const choix = screen.getByRole('group', { name: 'Preuve illustrée' });
    expect(within(choix).getAllByRole('button')).toHaveLength(2);
    fireEvent.click(within(choix).getAllByRole('button')[1]!);
    expect(within(choix).getAllByRole('button')[1]).toHaveAttribute('aria-pressed', 'true');
  });

  it('aucun bloc quand la figure n’a rien à retirer, ou quand il n’y a pas de figure', () => {
    for (const id of ['levi-civita', 'exponentielle', 'reilly-spinorielle']) {
      const { container, unmount } = montrer(id);
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });
});
