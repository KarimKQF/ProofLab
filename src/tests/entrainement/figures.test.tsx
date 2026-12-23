/**
 * Figures des exercices à nombres nouveaux : quoi qu'on tape (rien, la bonne réponse, une
 * réponse fausse, démesurée ou à moitié écrite), le dessin tient et ne contient que des nombres.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ENTRAINEMENTS, tirage, type Tirage } from '@/content/entrainement';
import { referenceAnswer, type ClosedCheck } from '@/core/math/closed-checks';
import { FIGURES_ANALYSE } from '@/components/entrainement/figures-analyse';
import { FIGURES_GEOMETRIE } from '@/components/entrainement/figures-geometrie';
import { FIGURES_PROBABILITES } from '@/components/entrainement/figures-probabilites';
import { FIGURES_RELIEF } from '@/components/entrainement/figures-relief';
import { ESSAI, RESULTAT } from '@/components/entrainement/outils';
import { vueDe, type EtatSaisie } from '@/components/entrainement/vue';
import { assertMixedText, assertNoPhysics } from '../content/validate';

const FIGURES = { ...FIGURES_ANALYSE, ...FIGURES_GEOMETRIE, ...FIGURES_PROBABILITES, ...FIGURES_RELIEF };

const juste = (t: Tirage, i: number): string[] => {
  const a = referenceAnswer(t.etapes[i]!.check as ClosedCheck)!;
  return a.kind === 'rational-vector' ? a.values : a.kind === 'rational' || a.kind === 'formule' ? [a.value] : [];
};
const variables = (t: Tirage, i: number): string => {
  const c = t.etapes[i]!.check;
  return c.kind === 'formule' && c.vars.length ? c.vars[0]! : '';
};

/** Ce qu'une personne peut écrire dans une question. */
const SAISIES: [string, (t: Tirage, i: number) => string[]][] = [
  ['rien', (t, i) => juste(t, i).map(() => '')],
  ['la bonne réponse', juste],
  ['zéro', (t, i) => juste(t, i).map(() => '0')],
  ['un nombre négatif', (t, i) => juste(t, i).map(() => '-3')],
  ['une valeur démesurée', (t, i) => juste(t, i).map(() => '1000000')],
  ['un début de saisie', (t, i) => juste(t, i).map((_, k) => (k ? '' : '-'))],
  ['une autre formule', (t, i) => juste(t, i).map(() => (variables(t, i) ? `${variables(t, i)}^2-1/${variables(t, i)}` : '7/3'))],
];

afterEach(cleanup);

describe('Une figure par exercice', () => {
  it('les 66 exercices ont leur figure, et rien de plus', () => {
    expect(Object.keys(FIGURES).sort()).toEqual(ENTRAINEMENTS.map((e) => e.theoremId).sort());
    const n = [FIGURES_ANALYSE, FIGURES_GEOMETRIE, FIGURES_PROBABILITES, FIGURES_RELIEF].reduce((s, f) => s + Object.keys(f).length, 0);
    expect(n, 'aucune figure en double').toBe(ENTRAINEMENTS.length);
  });

  it.each(ENTRAINEMENTS.map((e) => [e.theoremId, e] as const))('%s : toutes les saisies, à toutes les étapes', (id, e) => {
    const { Fig, voir } = FIGURES[id]!;
    const phrases = typeof voir === 'string' ? [voir] : voir;
    if (typeof voir !== 'string') expect(voir.length, `${id} : une phrase par question`).toBe(tirage(e, 3).etapes.length);
    for (const p of phrases) {
      assertMixedText(p, id);
      assertNoPhysics(p, id);
    }
    for (const graine of [3, 811, 40_427]) {
      const t = tirage(e, graine);
      const n = t.etapes.length;
      for (let etape = 0; etape <= n; etape++) {
        const avant = Object.fromEntries(Array.from({ length: etape }, (_, i) => [i, juste(t, i)]));
        const etats: Record<number, EtatSaisie> = Object.fromEntries(Array.from({ length: etape }, (_, i) => [i, 'juste']));
        for (const [nom, ecrit] of etape === n ? [SAISIES[0]!] : SAISIES) {
          const ou = `${id}#${graine}, question ${etape + 1}, ${nom}`;
          const v = vueDe(t, etape === n ? avant : { ...avant, [etape]: ecrit(t, etape) }, etats, etape);
          const { container, unmount } = render(<Fig v={v} />);
          expect(container.innerHTML, ou).not.toMatch(/NaN|Infinity|undefined/);
          expect(container.textContent, `${ou} : LaTeX non rendu`).not.toMatch(/\$|\\[a-z]/);
          unmount();
        }
      }
    }
  });
});

describe('La figure montre ce qui est tapé', () => {
  // Une figure en relief est dessinée par WebGL, absent ici : on contrôle les figures planes.
  const planes = ENTRAINEMENTS.filter((e) => !FIGURES_RELIEF[e.theoremId]);
  it.each(planes.map((e) => [e.theoremId, e] as const))('%s : à chaque question, la saisie change le dessin et une autre saisie le change autrement', (id, e) => {
    const { Fig } = FIGURES[id]!;
    const t = tirage(e, 811);
    const muettes: number[] = [];
    for (let etape = 0; etape < t.etapes.length; etape++) {
      const dessin = (s: string[]) => {
        const saisies = { ...Object.fromEntries(Array.from({ length: etape }, (_, i) => [i, juste(t, i)])), [etape]: s };
        const { container, unmount } = render(<Fig v={vueDe(t, saisies, {}, etape)} />);
        const html = container.innerHTML;
        unmount();
        return html;
      };
      const [vide, bonne, autre] = [dessin(juste(t, etape).map(() => '')), dessin(juste(t, etape)), dessin(juste(t, etape).map(() => '7/5'))];
      if (vide === bonne || bonne === autre) muettes.push(etape + 1);
    }
    expect(muettes, `${id} : questions sans trace`).toEqual([]);
  });
  it('les couleurs suivent le verdict', () => {
    const e = ENTRAINEMENTS[0]!;
    const t = tirage(e, 5);
    const { Fig } = FIGURES[e.theoremId]!;
    const s = { 0: juste(t, 0), 1: juste(t, 1) };
    const essai = render(<Fig v={vueDe(t, s, { 0: 'juste' }, 1)} />).container.innerHTML;
    cleanup();
    const valide = render(<Fig v={vueDe(t, s, { 0: 'juste', 1: 'juste' }, 2)} />).container.innerHTML;
    expect(essai).toContain(ESSAI);
    expect(valide).not.toContain(ESSAI);
    expect(valide).toContain(RESULTAT);
  });
});
