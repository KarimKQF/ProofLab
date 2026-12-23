/**
 * Panneau géométrique : une figure concrète à côté d'une preuve.
 *
 * Chaque ligne de la preuve est lue sur la situation affichée : vraie ici, fausse ici, ou non
 * représentée. La règle d'or est asymétrique :
 *   une situation où les prémisses sont vraies et la conclusion fausse RÉFUTE l'étape ;
 *   une situation où tout est vrai ne DÉMONTRE rien.
 * Le moteur de preuve reste seul juge de ce qui est établi ; le panneau n'écrit rien dans la
 * progression.
 */
import type { ComponentType } from 'react';
import type { NodeId } from '@/core/proof-engine/engine';

/** Ce que la figure constate sur une ligne, dans l'état affiché. */
export interface Constat {
  ok: boolean;
  /** Nombres lus sur la figure (texte mixte). */
  mesure?: string;
}

/** Comment une ligne de preuve se lit sur la figure. */
export interface Lecture<E> {
  /** Éléments de la figure à mettre en avant, séparés par des espaces. */
  montre?: string;
  /** Vrai ou faux dans l'état affiché. Absent ou `null` : la figure ne tranche pas. */
  constat?: (e: E) => Constat | null;
  /** Ce qu'il faut regarder, en une phrase (texte mixte). */
  voir?: string;
  /** Pourquoi la figure ne peut pas montrer cette ligne (texte mixte). */
  horsFigure?: string;
}

/** Un état remarquable de la figure : toutes les hypothèses, ou une en moins. */
export interface Situation<E> {
  id: string;
  nom: string;
  etat: E;
  /** Ce qu'il y a à voir en l'ouvrant (texte mixte). */
  voir: string;
}

export interface FigureProps<E> {
  etat: E;
  change: (e: E) => void;
  /** Éléments à mettre en avant (ligne regardée). */
  montre: ReadonlySet<string>;
}

export interface DefinitionPanneau<E> {
  titre: string;
  /** Ce que la figure représente, et ce qu'elle ne peut pas montrer. */
  portee: string;
  /** La première situation vérifie toutes les hypothèses. */
  situations: Situation<E>[];
  /** Preuve (clé d'exercice, de variante ou de démonstration) → ligne → lecture. */
  lectures: Record<string, Record<NodeId, Lecture<E>>>;
  Figure: ComponentType<FigureProps<E>>;
  /** Réglages placés sous la figure. */
  Reglages?: ComponentType<{ etat: E; change: (e: E) => void }>;
  /** Un autre exemple du même genre : les hypothèses vraies le restent, les fausses aussi. */
  hasard?: (alea: () => number, e: E) => E;
}

/** Type d'état effacé : chaque figure garde le sien pour elle. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Panneau = DefinitionPanneau<any>;

/** Déclare un panneau en gardant le contrôle de type sur son état. */
export const definir = <E,>(d: DefinitionPanneau<E>): Panneau => d as Panneau;

/** Raccourcis d'écriture des constats. */
export const vrai = (mesure?: string): Constat => ({ ok: true, mesure });
export const faux = (mesure?: string): Constat => ({ ok: false, mesure });
export const si = (ok: boolean, mesure?: string, sinon?: string): Constat => ({ ok, mesure: ok ? mesure : (sinon ?? mesure) });
