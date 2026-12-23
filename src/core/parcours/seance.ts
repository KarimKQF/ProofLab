/**
 * Séance du jour : quatre petites étapes, environ un quart d'heure, du concret à l'abstrait.
 *   1. se souvenir de quelques notions ;  2. voir une scène ;
 *   3. calculer avec des nombres ;        4. construire une preuve.
 * La preuve est choisie en premier : elle donne le sujet du jour, et les trois autres étapes
 * s'en rapprochent quand c'est possible. Fonctions pures : mêmes données, même programme.
 */
import { CATALOG_BY_ID, THEOREM_CATALOG } from '@/content/catalog';
import { EXERCISE_BY_ID, THEOREM_BY_ID } from '@/content';
import { LEVEL_LABEL } from '@/content/schema';
import { DICO_BY_ID, findTerms, matcherFor, trackOfTheorem } from '@/content/dictionnaire';
import { coursDeLaScene, coursDuResultat } from '@/content/matieres';
import { SCENES, type SceneInfo } from '@/content/scenes';
import { exerciseId, isUnlocked, type ReviewItem } from '@/core/progression/mastery';
import { preuvesARetrait } from '@/panneau/preuves';
import { RETRAIT, type EtapeSeance, type GenreEtape, type SaveData } from '@/storage/save';
import { approfondir, nbValides, prochainExercice } from './chemin';

export const ORDRE: readonly GenreEtape[] = ['revoir', 'voir', 'calculer', 'demontrer'];
export const MINUTES: Record<GenreEtape, number> = { revoir: 3, voir: 3, calculer: 3, demontrer: 6 };
/** Notions revues dans une séance. */
export const NB_NOTIONS = 3;

/** Jour local, « 2026-12-22 ». */
export function jourLocal(t: number): string {
  const d = new Date(t);
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
}

export interface Contexte {
  now: number;
  /** Résultats menant à l'objectif, dans l'ordre. */
  chemin: readonly string[];
  save: Pick<SaveData, 'exercises' | 'drafts' | 'calculs' | 'seenScenes' | 'notions' | 'settings'>;
  /** Exercices dus (vide si les révisions sont en pause). */
  revisions: readonly ReviewItem[];
  /** Notions dues, la plus pressée d'abord. */
  notionsDues: readonly string[];
}

type Choix = Omit<EtapeSeance, 'genre' | 'minutes' | 'etat'>;
const VARIANTE = /:variante$/;

const nomDe = (theoremId: string) => CATALOG_BY_ID.get(theoremId)!.name;

/** Une preuve : celle qui est commencée, sinon une reprise due, sinon la suite de l'objectif. */
function preuves({ chemin, save, revisions }: Contexte): (Choix & { sujet: string })[] {
  const out: (Choix & { sujet: string })[] = [];
  const ajoute = (id: string, variante: boolean, raison: string) => {
    const ex = EXERCISE_BY_ID.get(id);
    const ref = id + (variante ? ':variante' : '');
    if (!ex || out.some((c) => c.ref === ref)) return;
    out.push({
      ref,
      to: `/preuve/${id}${variante ? '?variante=1' : ''}`,
      titre: ex.title,
      raison: `${raison} ${nomDe(ex.theoremId)}, ${LEVEL_LABEL[ex.level].toLowerCase()}${variante ? ', variante' : ''}.`,
      sujet: ex.theoremId,
    });
  };
  Object.entries(save.drafts)
    .filter(([key, d]) => {
      const p = save.exercises[key.replace(VARIANTE, '')];
      return d.graph.placed.length > 0 && !(VARIANTE.test(key) ? p?.variantSolved : p?.solved);
    })
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .forEach(([key]) => ajoute(key.replace(VARIANTE, ''), VARIANTE.test(key), 'Preuve commencée :'));
  for (const r of revisions) ajoute(r.exerciseId, r.kind === 'variante', r.kind === 'reutilisation' ? 'Réutiliser un résultat déjà vu :' : 'À reprendre sans indice :');
  const suite = prochainExercice(chemin, save.exercises, save.settings.unlockAll);
  if (suite) ajoute(suite.exerciseId, false, 'La suite de ton objectif :');
  const plus = approfondir(chemin, save.exercises);
  if (plus) ajoute(plus.exerciseId, false, 'Pour aller plus loin :');
  // En dernier recours, les autres résultats ouverts, puis ce qui a été prouvé il y a le plus longtemps.
  for (const t of THEOREM_CATALOG) {
    if (out.length > 6) break;
    if (isUnlocked(t.id, save.exercises, save.settings.unlockAll) && nbValides(t.id, save.exercises) === 0) ajoute(exerciseId(t.id, 'facile'), false, 'Un résultat déjà ouvert :');
  }
  if (!out.length) {
    Object.entries(save.exercises)
      .filter(([, p]) => p.solved)
      .sort(([, a], [, b]) => (a.lastAttemptAt ?? 0) - (b.lastAttemptAt ?? 0))
      .slice(0, 5)
      .forEach(([id]) => ajoute(id, false, 'À refaire de mémoire :'));
  }
  return out;
}

/** Notions du dictionnaire citées dans l'énoncé d'un résultat, dans l'ordre de lecture. */
export function notionsDuResultat(theoremId: string): string[] {
  const th = THEOREM_BY_ID.get(theoremId);
  if (!th) return [];
  const matcher = matcherFor(trackOfTheorem(theoremId));
  const texte = [...th.hypotheses.map((h) => h.text), th.statement, ...th.spaces].join(' ; ').replace(/\$[^$]*\$/g, ' ; ');
  const ids = findTerms(texte, matcher)
    .map((h) => h.id)
    .filter((id) => {
      const e = DICO_BY_ID.get(id);
      return e && !e.theoremId && !e.toolId && e.domain !== 'methodes';
    });
  return [...new Set(ids)];
}

/** Quelques notions : les dues d'abord, puis celles de l'énoncé du jour, les plus anciennes en tête. */
function notions({ save, notionsDues }: Contexte, sujet: string): Choix[] {
  const vues = (id: string) => save.notions[id]?.reviews ?? 0;
  const duJour = notionsDuResultat(sujet)
    .filter((id) => !notionsDues.includes(id))
    .sort((a, b) => vues(a) - vues(b) || (save.notions[a]?.srs.lastReview ?? 0) - (save.notions[b]?.srs.lastReview ?? 0));
  const paquet = (ids: string[], raison: string): Choix => ({
    ref: ids.join(' '),
    to: '/seance/notions',
    titre: ids.map((id) => DICO_BY_ID.get(id)!.term).join(', '),
    raison,
  });
  const out: Choix[] = [];
  const dues = notionsDues.slice(0, NB_NOTIONS);
  if (dues.length) {
    const erreurs = dues.some((id) => (save.notions[id]?.stumbles ?? 0) > 0);
    const reste = duJour.slice(0, NB_NOTIONS - dues.length);
    out.push(paquet([...dues, ...reste], erreurs ? 'Liées à tes dernières erreurs.' : 'À revoir aujourd’hui.'));
  }
  for (let i = 0; i < duJour.length && out.length < 4; i += NB_NOTIONS) {
    out.push(paquet(duJour.slice(i, i + NB_NOTIONS), 'Tu en auras besoin dans la preuve du jour.'));
  }
  return out;
}

/**
 * Une scène : sur le sujet du jour, sinon dans la même matière ; jamais vue de préférence. Sans
 * scène neuve sur ce sujet, la figure de sa preuve passe devant : on y retire une hypothèse.
 */
function scenes({ save }: Contexte, sujet: string): Choix[] {
  const cours = new Set(coursDuResultat(sujet));
  const vue = (s: SceneInfo) => save.seenScenes[s.id] ?? 0;
  const proche = (s: SceneInfo) => (s.theorems.includes(sujet) ? 0 : coursDeLaScene(s).some((c) => cours.has(c)) ? 1 : 2);
  const liste = [...SCENES]
    .map((s, i) => ({ s, i }))
    .sort((a, b) => Number(vue(a.s) > 0) - Number(vue(b.s) > 0) || proche(a.s) - proche(b.s) || vue(a.s) - vue(b.s) || a.i - b.i)
    .map(({ s }) => ({
      ref: s.id,
      to: `/scenes/${s.id}`,
      titre: s.title,
      raison: vue(s) ? 'Déjà vue, à revoir d’un autre œil.' : proche(s) === 0 ? 'Elle éclaire le résultat du jour.' : proche(s) === 1 ? 'Même matière que la preuve du jour.' : 'Une scène que tu n’as pas encore vue.',
    }));
  if (!preuvesARetrait(sujet).length || save.seenScenes[RETRAIT + sujet]) return liste;
  const figure: Choix = { ref: RETRAIT + sujet, to: `/theoreme/${sujet}?voir=hypotheses`, titre: `Retire une hypothèse : ${nomDe(sujet)}`, raison: 'Pour voir ce qui lâche, avant de le prouver.' };
  const directes = SCENES.filter((s) => proche(s) === 0 && !vue(s)).length;
  return [...liste.slice(0, directes), figure, ...liste.slice(directes)];
}

/** Un calcul : sur le sujet du jour s'il est neuf, sinon le résultat déjà prouvé le moins pratiqué. */
function calculs({ save }: Contexte, sujet: string): Choix[] {
  const fait = (id: string) => save.calculs[id];
  const choix = (id: string, raison: string): Choix => ({ ref: id, to: `/entrainement/${id}`, titre: nomDe(id), raison });
  const prouves = THEOREM_CATALOG.map((t) => t.id)
    .filter((id) => id !== sujet && nbValides(id, save.exercises) > 0)
    .sort((a, b) => (fait(a)?.fois ?? 0) - (fait(b)?.fois ?? 0) || (fait(a)?.dernier ?? 0) - (fait(b)?.dernier ?? 0));
  const autres = prouves.map((id) => choix(id, fait(id) ? 'Pas refait depuis un moment.' : 'Déjà prouvé, jamais calculé.'));
  const duJour = choix(sujet, 'Le résultat du jour, avec des nombres, avant de le prouver.');
  return fait(sujet) ? [...autres, duJour] : [duJour, ...autres];
}

/** Programme du jour. `tour` décale le choix d'une étape (« Autre chose »). */
export function composer(ctx: Contexte, tour: Partial<Record<GenreEtape, number>> = {}): EtapeSeance[] {
  const prend = <T>(genre: GenreEtape, liste: T[]): T | undefined => (liste.length ? liste[(tour[genre] ?? 0) % liste.length] : undefined);
  const preuve = prend('demontrer', preuves(ctx));
  const sujet = preuve?.sujet ?? ctx.chemin[0] ?? THEOREM_CATALOG[0]!.id;
  const parGenre: Record<GenreEtape, Choix | undefined> = {
    revoir: prend('revoir', notions(ctx, sujet)),
    voir: prend('voir', scenes(ctx, sujet)),
    calculer: prend('calculer', calculs(ctx, sujet)),
    demontrer: preuve,
  };
  return ORDRE.flatMap((genre) => {
    const c = parGenre[genre];
    return c ? [{ genre, ref: c.ref, to: c.to, titre: c.titre, raison: c.raison, minutes: MINUTES[genre], etat: 'a-faire' as const }] : [];
  });
}

/** Étape à faire maintenant ; -1 quand tout est fait ou passé. */
export const etapeCourante = (etapes: readonly EtapeSeance[]): number => etapes.findIndex((e) => e.etat === 'a-faire');

export const minutesRestantes = (etapes: readonly EtapeSeance[]): number => etapes.reduce((s, e) => s + (e.etat === 'a-faire' ? e.minutes : 0), 0);
