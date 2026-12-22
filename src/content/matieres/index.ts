/**
 * Point d'entrée des matières : à quel cours appartient chaque objet du jeu, et que contient
 * chaque cours. Une même notion peut figurer dans plusieurs cours ; elle n'est jamais dupliquée.
 */
import { THEOREM_CATALOG, type CatalogEntry } from '../catalog';
import { ATLAS_PLATES, type AtlasPlate } from '../atlas';
import { SCENES, type SceneInfo } from '../scenes';
import { DICO, DICO_BY_ID, type ResolvedEntry } from '../dictionnaire';
import { COURS, COURS_BY_ID, FAMILLES } from './cours';
import { COURS_DES_NOTIONS } from './classement-notions';
import { COURS_DES_LABOS, COURS_DES_PLANCHES, COURS_DES_PLANCHES_OPERATEURS, COURS_DES_RESULTATS } from './classement-jeu';
import type { Cours, CoursId, FamilleId } from './types';

export * from './types';
export { COURS, COURS_BY_ID, FAMILLE_BY_ID, FAMILLES } from './cours';
export { COURS_DES_NOTIONS } from './classement-notions';
export { COURS_DES_LABOS, COURS_DES_PLANCHES, COURS_DES_PLANCHES_OPERATEURS, COURS_DES_RESULTATS } from './classement-jeu';

const split = (s: string | undefined): CoursId[] => (s ? (s.split(' ').filter(Boolean) as CoursId[]) : []);

export const coursDuResultat = (id: string): CoursId[] => split(COURS_DES_RESULTATS[id]);
export const coursDeLaPlanche = (n: number): CoursId[] => split(COURS_DES_PLANCHES[n - 1]);
export const coursDeLaPlancheOperateur = (id: string): CoursId[] => split(COURS_DES_PLANCHES_OPERATEURS[id]);
export const coursDuLabo = (id: string): CoursId[] => split(COURS_DES_LABOS[id]);
export const coursDeLaScene = (s: SceneInfo): CoursId[] => split(s.cours);

/** Cours d'une entrée du dictionnaire (les fiches de résultats suivent leur résultat). */
export function coursDeLaNotion(id: string): CoursId[] {
  if (id.startsWith('resultat-')) return coursDuResultat(id.slice('resultat-'.length));
  return split(COURS_DES_NOTIONS[id] ?? DICO_BY_ID.get(id)?.cours);
}

/** Familles touchées par une liste de cours, dans l'ordre d'affichage. */
export function famillesDe(cours: readonly CoursId[]): FamilleId[] {
  const set = new Set(cours.flatMap((c) => COURS_BY_ID.get(c)?.familles ?? []));
  return FAMILLES.filter((f) => set.has(f.id)).map((f) => f.id);
}

/** Famille principale : celle du premier cours cité. */
export const famillePrincipale = (cours: readonly CoursId[]): FamilleId => COURS_BY_ID.get(cours[0]!)?.familles[0] ?? 'methodes';

/** Profondeur d'une notion dans le graphe des notions préalables : les bases valent 0. */
const depthCache = new Map<string, number>();
export function profondeur(id: string, path: ReadonlySet<string> = new Set()): number {
  const known = depthCache.get(id);
  if (known !== undefined) return known;
  if (path.has(id)) return 0;
  const next = new Set(path).add(id);
  const pre = DICO_BY_ID.get(id)?.prerequisites ?? [];
  const d = pre.length ? 1 + Math.max(...pre.map((x) => profondeur(x, next))) : 0;
  if (path.size === 0) depthCache.set(id, d);
  return d;
}

export interface ContenuCours {
  cours: Cours;
  /** Notions, des plus élémentaires aux plus élaborées (fiches de résultats exclues). */
  notions: ResolvedEntry[];
  resultats: CatalogEntry[];
  planches: AtlasPlate[];
  planchesOperateurs: string[];
  labos: string[];
  scenes: SceneInfo[];
}

const contentCache = new Map<CoursId, ContenuCours>();

export function contenuDuCours(id: CoursId): ContenuCours {
  let c = contentCache.get(id);
  if (!c) {
    c = {
      cours: COURS_BY_ID.get(id)!,
      notions: DICO.filter((e) => e.domain !== 'resultats' && coursDeLaNotion(e.id).includes(id)).sort(
        (a, b) => profondeur(a.id) - profondeur(b.id) || a.term.localeCompare(b.term, 'fr'),
      ),
      resultats: THEOREM_CATALOG.filter((t) => coursDuResultat(t.id).includes(id)),
      planches: ATLAS_PLATES.filter((p) => coursDeLaPlanche(p.n).includes(id)),
      planchesOperateurs: Object.keys(COURS_DES_PLANCHES_OPERATEURS).filter((k) => coursDeLaPlancheOperateur(k).includes(id)),
      labos: Object.keys(COURS_DES_LABOS).filter((k) => coursDuLabo(k).includes(id)),
      scenes: SCENES.filter((s) => coursDeLaScene(s).includes(id)),
    };
    contentCache.set(id, c);
  }
  return c;
}

/** Cours d'une famille, dans l'ordre d'affichage (la famille principale d'abord). */
export function coursDeLaFamille(f: FamilleId): Cours[] {
  return [...COURS.filter((c) => c.familles[0] === f), ...COURS.filter((c) => c.familles[0] !== f && c.familles.includes(f))];
}

/** Cours qui partagent des notions ou des résultats avec `id`, du plus au moins proche. */
export function coursVoisins(id: CoursId): { cours: Cours; communs: ResolvedEntry[] }[] {
  const mine = contenuDuCours(id).notions;
  return COURS.filter((c) => c.id !== id)
    .map((c) => ({ cours: c, communs: mine.filter((n) => coursDeLaNotion(n.id).includes(c.id)) }))
    .filter((x) => x.communs.length > 0)
    .sort((a, b) => b.communs.length - a.communs.length);
}
