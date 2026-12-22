/**
 * Chemins de travail : ordre des résultats menant à un objectif, prochain exercice à
 * proposer, et placement des résultats d'un monde sur la carte. Fonctions pures.
 */
import { ancestors, CATALOG_BY_ID, THEOREM_CATALOG, type CatalogEntry } from '@/content/catalog';
import { exerciseId, isUnlocked, type ExerciseProgress } from '@/core/progression/mastery';
import type { Level } from '@/content/schema';

const LEVELS: Level[] = ['facile', 'intermediaire', 'difficile'];

/** Range des résultats pour que chacun suive ceux dont il dépend ; à égalité, par numéro. */
export function ordonner(ids: Iterable<string>): string[] {
  const left = new Set([...ids].filter((id) => CATALOG_BY_ID.has(id)));
  const out: string[] = [];
  while (left.size) {
    const ready = THEOREM_CATALOG.filter((t) => left.has(t.id) && t.requires.every((r) => !left.has(r)));
    const next = ready[0]?.id ?? [...left][0]!;
    out.push(next);
    left.delete(next);
  }
  return out;
}

/** Tous les résultats nécessaires pour atteindre des cibles, cibles comprises, dans l'ordre. */
export function cheminVers(cibles: readonly string[]): string[] {
  const all = new Set<string>();
  for (const c of cibles) {
    if (!CATALOG_BY_ID.has(c)) continue;
    all.add(c);
    for (const a of ancestors(c, false)) all.add(a);
  }
  return ordonner(all);
}

export const nbValides = (theoremId: string, progress: Record<string, ExerciseProgress>): number =>
  LEVELS.filter((l) => progress[exerciseId(theoremId, l)]?.solved).length;

export interface Etape {
  theoremId: string;
  exerciseId: string;
  level: Level;
}

/**
 * Prochain exercice d'un chemin : on avance d'abord (un exercice validé suffit à ouvrir la
 * suite), puis on approfondit en reprenant les niveaux restants depuis le début.
 */
export function prochainExercice(chemin: readonly string[], progress: Record<string, ExerciseProgress>, unlockAll: boolean): Etape | null {
  const open = chemin.filter((id) => isUnlocked(id, progress, unlockAll));
  const at = (id: string, level: Level): Etape => ({ theoremId: id, exerciseId: exerciseId(id, level), level });
  const fresh = open.find((id) => nbValides(id, progress) === 0);
  if (fresh) return at(fresh, 'facile');
  return approfondir(open, progress);
}

/** Premier niveau non validé parmi des résultats déjà entamés. */
export function approfondir(chemin: readonly string[], progress: Record<string, ExerciseProgress>): Etape | null {
  for (const id of chemin) {
    if (nbValides(id, progress) === 0) continue;
    const level = LEVELS.find((l) => !progress[exerciseId(id, l)]?.solved);
    if (level) return { theoremId: id, exerciseId: exerciseId(id, level), level };
  }
  return null;
}

/* ───────────────────────── Placement sur la carte ───────────────────────── */

export interface Place {
  entry: CatalogEntry;
  /** Colonne : profondeur dans le graphe restreint au groupe. */
  col: number;
  /** Ligne, éventuellement fractionnaire (un parent se centre sur ses enfants). */
  row: number;
}

/** Écarte des lignes voisines d'au moins une unité, en gardant l'ordre et en bougeant peu. */
function espacer(rows: number[]): number[] {
  const order = rows.map((r, i) => ({ r, i })).sort((a, b) => a.r - b.r || a.i - b.i);
  // Blocs de lignes contraintes : chaque bloc se place à la moyenne des positions voulues.
  const blocks: { items: number[]; sum: number }[] = [];
  for (const { r, i } of order) {
    let b = { items: [i], sum: r };
    while (blocks.length) {
      const prev = blocks[blocks.length - 1]!;
      const prevStart = prev.sum / prev.items.length;
      const start = b.sum / b.items.length;
      if (start >= prevStart + prev.items.length) break;
      blocks.pop();
      b = { items: [...prev.items, ...b.items], sum: prev.sum + b.sum - prev.items.length * b.items.length };
    }
    blocks.push(b);
  }
  const out = [...rows];
  for (const b of blocks) {
    const start = b.sum / b.items.length;
    b.items.forEach((i, k) => {
      out[i] = start + k;
    });
  }
  return out;
}

/** Place les résultats d'un monde : dépendances de gauche à droite, sans chevauchement. */
export function placer(items: readonly CatalogEntry[]): { places: Place[]; cols: number; rows: number } {
  const inside = new Set(items.map((t) => t.id));
  const depth = new Map<string, number>();
  const depthOf = (t: CatalogEntry): number => {
    const known = depth.get(t.id);
    if (known !== undefined) return known;
    depth.set(t.id, 0);
    const d = t.requires.filter((r) => inside.has(r)).reduce((m, r) => Math.max(m, 1 + depthOf(CATALOG_BY_ID.get(r)!)), 0);
    depth.set(t.id, d);
    return d;
  };
  items.forEach(depthOf);
  const cols = Math.max(0, ...depth.values()) + 1;
  const columns = Array.from({ length: cols }, (_, c) => items.filter((t) => depth.get(t.id) === c));
  const row = new Map<string, number>();
  columns.forEach((list) => list.forEach((t, i) => row.set(t.id, i)));

  const parents = (t: CatalogEntry) => t.requires.filter((r) => inside.has(r));
  const children = (t: CatalogEntry) => items.filter((x) => x.requires.includes(t.id)).map((x) => x.id);
  const mean = (ids: string[], fallback: number) => (ids.length ? ids.reduce((s, id) => s + row.get(id)!, 0) / ids.length : fallback);
  const sweep = (list: CatalogEntry[], near: (t: CatalogEntry) => string[]) => {
    const wanted = list.map((t) => mean(near(t), row.get(t.id)!));
    espacer(wanted).forEach((r, i) => row.set(list[i]!.id, r));
  };
  for (let pass = 0; pass < 6; pass++) {
    for (let c = 1; c < cols; c++) sweep(columns[c]!, parents);
    for (let c = cols - 2; c >= 0; c--) sweep(columns[c]!, children);
  }
  const min = Math.min(...row.values());
  const places = items.map((entry) => ({ entry, col: depth.get(entry.id)!, row: row.get(entry.id)! - min }));
  return { places, cols, rows: Math.max(...places.map((p) => p.row)) + 1 };
}
