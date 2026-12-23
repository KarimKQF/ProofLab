/**
 * Logique du panneau géométrique, sans affichage : lire toutes les lignes d'une preuve dans un
 * état donné, chercher une situation qui réfute une étape, ou qui montre l'effet d'une
 * hypothèse retirée. Fonctions pures, testées sur chaque figure.
 */
import type { ProofSpec, RuleSpec } from '@/content/schema';
import { isGiven, type NodeId } from '@/core/proof-engine/engine';
import type { Constat, Lecture, Panneau, Situation } from './types';

export type Constats = ReadonlyMap<NodeId, Constat>;

export const lecturesDe = (p: Panneau, cle: string): Record<NodeId, Lecture<unknown>> => p.lectures[cle] ?? {};

/** Lit chaque ligne représentée, dans l'état donné. */
export function constatsDe(p: Panneau, cle: string, etat: unknown): Constats {
  const out = new Map<NodeId, Constat>();
  for (const [id, l] of Object.entries(lecturesDe(p, cle))) {
    const c = l.constat?.(etat);
    if (c) out.set(id, c);
  }
  return out;
}

const references = new WeakMap<Panneau, Map<string, Constats>>();
/** Constats de la première situation, celle qui vérifie tout. */
function reference(p: Panneau, cle: string): Constats {
  const m = references.get(p) ?? new Map<string, Constats>();
  references.set(p, m);
  if (!m.has(cle)) m.set(cle, constatsDe(p, cle, p.situations[0]!.etat));
  return m.get(cle)!;
}

/**
 * Hypothèses perdues dans un état : fausses ici, vraies dans la première situation. Un cas de
 * figure (« cas 1 : ℓ = 0 ») faux dès le départ n'est pas une hypothèse perdue.
 */
export function hypothesesFausses(p: Panneau, cle: string, spec: ProofSpec, constats: Constats): NodeId[] {
  const ref = reference(p, cle);
  return spec.nodes.filter((n) => isGiven(n) && constats.get(n.id)?.ok === false && ref.get(n.id)?.ok !== false).map((n) => n.id);
}

export interface Refutation {
  situation: Situation<unknown>;
  /** Hypothèses fausses dans cette situation : ce que l'étape n'utilisait pas. */
  manquantes: NodeId[];
}

/**
 * Situation où toutes les prémisses choisies sont vraies et l'affirmation fausse. Entre
 * plusieurs, celle qui viole le moins d'hypothèses : elle désigne le mieux ce qui manque.
 * Une prémisse que la figure ne représente pas empêche de conclure : elle n'est pas ignorée.
 */
export function refuter(p: Panneau, cle: string, spec: ProofSpec, premisses: readonly NodeId[], cible: NodeId): Refutation | null {
  let meilleure: Refutation | null = null;
  for (const situation of p.situations) {
    const c = constatsDe(p, cle, situation.etat);
    if (c.get(cible)?.ok !== false) continue;
    if (!premisses.every((x) => c.get(x)?.ok === true)) continue;
    const manquantes = hypothesesFausses(p, cle, spec, c);
    if (!meilleure || manquantes.length < meilleure.manquantes.length) meilleure = { situation, manquantes };
  }
  return meilleure;
}

/** Situation où les hypothèses retirées sont fausses, les autres vraies autant que possible, et le but faux. */
export function sansHypotheses(p: Panneau, cle: string, spec: ProofSpec, retirees: ReadonlySet<NodeId>): Situation<unknown> | null {
  let meilleure: { s: Situation<unknown>; score: number } | null = null;
  const ref = reference(p, cle);
  for (const s of p.situations) {
    const c = constatsDe(p, cle, s.etat);
    const fausses = hypothesesFausses(p, cle, spec, c);
    // Une ligne démontrée peut aussi être retirée (« et si cette étape manquait ? »).
    const perdue = (r: NodeId): boolean => c.get(r)?.ok === false && ref.get(r)?.ok !== false;
    if (![...retirees].some(perdue)) continue;
    const enTrop = fausses.filter((f) => !retirees.has(f)).length;
    const oubliees = [...retirees].filter((r) => !perdue(r)).length;
    const score = enTrop * 10 + oubliees + (c.get(spec.goal)?.ok === false ? 0 : 5);
    if (!meilleure || score < meilleure.score) meilleure = { s, score };
  }
  return meilleure?.s ?? null;
}

/** Ce que la figure montre quand aucune situation ne contredit l'étape avec ses prémisses. */
export interface Suite {
  /** Propriété à retirer : on ouvre un cas où elle manque, s'il casse l'étape ou le but. */
  manque?: NodeId;
  /** Un cas où l'affirmation est fausse convient, même si ses prémisses y tombent aussi. */
  seule?: boolean;
}

export type Reponse =
  | ({ genre: 'refute' } & Refutation)
  | { genre: 'cas'; situation: Situation<unknown> }
  | { genre: 'muet'; cause: 'illisible' | 'premisses' | 'rien'; /** L'étape est vraie dans la première situation, celle qui vérifie tout. */ vraie: boolean };

/** Interroge la figure sur une étape : un cas qui la contredit, à défaut un cas parlant, sinon la raison de son silence. */
export function interroger(p: Panneau, cle: string, spec: ProofSpec, node: NodeId, premisses: readonly NodeId[], suite: Suite = {}): Reponse {
  const l = lecturesDe(p, cle);
  if (!l[node]?.constat) return { genre: 'muet', cause: 'illisible', vraie: false };
  const r = refuter(p, cle, spec, premisses, node);
  if (r) return { genre: 'refute', ...r };
  const situation = suite.manque ? sansHypotheses(p, cle, spec, new Set([suite.manque])) : suite.seule ? refuter(p, cle, spec, [], node)?.situation : undefined;
  if (situation) {
    const c = constatsDe(p, cle, situation.etat);
    if (c.get(node)?.ok === false || c.get(spec.goal)?.ok === false) return { genre: 'cas', situation };
  }
  return { genre: 'muet', cause: premisses.some((x) => !l[x]?.constat) ? 'premisses' : 'rien', vraie: reference(p, cle).get(node)?.ok === true };
}

export interface EtapeRompue {
  /** Rang de l'étape dans la démonstration, à partir de 1. */
  rang: number;
  regle: RuleSpec;
  /** Données fausses ici que cette étape utilise directement. */
  faute: NodeId[];
}

/** Première étape fausse ici, dans l'ordre de la démonstration : c'est là que servait ce qui manque. */
export function etapeRompue(spec: ProofSpec, ordre: readonly RuleSpec[], constats: Constats): EtapeRompue | null {
  const k = ordre.findIndex((r) => constats.get(r.to)?.ok === false);
  if (k < 0) return null;
  const donnees = new Set(spec.nodes.filter(isGiven).map((n) => n.id));
  const regle = ordre[k]!;
  return { rang: k + 1, regle, faute: regle.from.filter((x) => donnees.has(x) && constats.get(x)?.ok === false) };
}

/** Première ligne fausse, dans l'ordre de la preuve. */
export const premiereRupture = (ordre: readonly NodeId[], constats: Constats): NodeId | null => ordre.find((id) => constats.get(id)?.ok === false) ?? null;
