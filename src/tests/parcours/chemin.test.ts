/**
 * Chemins de travail : chaque objectif de l'accueil mène à ses cibles dans un ordre jouable,
 * l'exercice proposé est toujours ouvert, et la carte se dessine sans chevauchement.
 */
import { describe, expect, it } from 'vitest';
import { EXERCISES, THEOREM_BY_ID } from '@/content';
import { CATALOG_BY_ID, THEOREM_CATALOG, WORLDS } from '@/content/catalog';
import { COURS_BY_ID } from '@/content/matieres';
import { OBJECTIFS } from '@/content/objectifs';
import { SCENE_BY_ID } from '@/content/scenes';
import { hasVignette } from '@/components/vignettes/Vignette';
import { cheminVers, nbValides, ordonner, placer, prochainExercice } from '@/core/parcours/chemin';
import { emptyExerciseProgress, exerciseId, isUnlocked, type ExerciseProgress } from '@/core/progression/mastery';
import { emptySave } from '@/storage/save';

const resolu = (id: string): Record<string, ExerciseProgress> => ({ [id]: { ...emptyExerciseProgress(), solved: true } });

describe('Objectifs', () => {
  it.each(OBJECTIFS.map((o) => [o.id, o] as const))('%s : cibles, cours, scène et vignette existent ; le chemin est jouable dans l’ordre', (_, o) => {
    for (const c of o.cibles) expect(THEOREM_BY_ID.has(c), `cible inconnue ${c}`).toBe(true);
    for (const c of o.cours) expect(COURS_BY_ID.has(c)).toBe(true);
    if (o.scene) expect(SCENE_BY_ID.has(o.scene)).toBe(true);
    expect(hasVignette(o.vignette)).toBe(true);
    const chemin = cheminVers(o.cibles);
    expect(chemin.length).toBeGreaterThanOrEqual(o.cibles.length);
    for (const c of o.cibles) expect(chemin).toContain(c);
    chemin.forEach((id, i) => {
      for (const r of CATALOG_BY_ID.get(id)!.requires) expect(chemin.indexOf(r), `${r} avant ${id}`).toBeLessThan(i);
      for (const r of CATALOG_BY_ID.get(id)!.requires) expect(chemin).toContain(r);
    });
  });

  it('en suivant les propositions, on atteint toutes les cibles sans rien déverrouiller à la main, puis on finit tous les niveaux', () => {
    for (const o of OBJECTIFS) {
      const chemin = cheminVers(o.cibles);
      let progress: Record<string, ExerciseProgress> = emptySave(0).exercises;
      const faits: string[] = [];
      for (let k = 0; k <= 3 * chemin.length; k++) {
        const e = prochainExercice(chemin, progress, false);
        if (!e) break;
        expect(isUnlocked(e.theoremId, progress, false), `${e.theoremId} proposé alors qu’il est verrouillé`).toBe(true);
        expect(progress[e.exerciseId]?.solved ?? false).toBe(false);
        expect(e.exerciseId).toBe(exerciseId(e.theoremId, e.level));
        progress = { ...progress, ...resolu(e.exerciseId) };
        faits.push(e.exerciseId);
      }
      expect(faits).toHaveLength(3 * chemin.length);
      // D'abord un exercice facile par résultat, dans l'ordre du chemin.
      expect(faits.slice(0, chemin.length)).toEqual(chemin.map((id) => exerciseId(id, 'facile')));
      for (const id of chemin) expect(nbValides(id, progress)).toBe(3);
      expect(prochainExercice(chemin, progress, false)).toBeNull();
    }
  });

  it('chaque exercice proposé existe', () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    for (const t of THEOREM_CATALOG) for (const l of ['facile', 'intermediaire', 'difficile'] as const) expect(ids.has(exerciseId(t.id, l)), exerciseId(t.id, l)).toBe(true);
  });

  it('un identifiant inconnu est ignoré', () => {
    expect(ordonner(['projection', 'n-existe-pas'])).toEqual(['projection']);
    expect(cheminVers(['n-existe-pas'])).toEqual([]);
    expect(prochainExercice([], {}, false)).toBeNull();
  });
});

describe('Carte', () => {
  it.each(WORLDS.map((w) => w.n))('monde %i : dépendances de gauche à droite, aucun chevauchement', (n) => {
    const items = THEOREM_CATALOG.filter((t) => t.world === n);
    const { places, cols, rows } = placer(items);
    expect(places).toHaveLength(items.length);
    const at = new Map(places.map((p) => [p.entry.id, p]));
    for (const p of places) {
      expect(p.col).toBeLessThan(cols);
      expect(p.row).toBeGreaterThanOrEqual(0);
      expect(p.row).toBeLessThanOrEqual(rows - 1 + 1e-9);
      for (const r of p.entry.requires) if (at.has(r)) expect(at.get(r)!.col).toBeLessThan(p.col);
      for (const q of places) if (q !== p && q.col === p.col) expect(Math.abs(q.row - p.row)).toBeGreaterThanOrEqual(1 - 1e-9);
    }
  });

  it('chaque résultat a sa vignette', () => {
    for (const t of THEOREM_CATALOG) expect(hasVignette(t.id), t.id).toBe(true);
  });
});
