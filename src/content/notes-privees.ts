/**
 * Notes privées : des textes personnels, lus dans le jeu mais jamais publiés avec lui. Ils
 * vivent dans `src/prive/` (ignoré par git) ; sans ce dossier, la page « Mes notes » ne
 * s'affiche pas. Une note n'est pas un résultat du jeu : elle ne valide rien, et son statut
 * de relecture reste affiché.
 */
import type { ComponentType } from 'react';

export type Appui =
  | { kind: 'resultat'; id: string }
  | { kind: 'notion'; id: string }
  | { kind: 'enonce'; id: string }
  | { kind: 'externe'; text: string };

export interface EtapeDePreuve {
  /** La question à se poser avant de lire la suite. */
  question: string;
  texte: string;
  /** Étape fragile, à relire en priorité. */
  aRelire?: boolean;
}

export interface EnoncePrive {
  id: string;
  label: string;
  titre: string;
  enonce: string;
  /** Ce qu'il faut connaître avant de lire la preuve. */
  appuis: Appui[];
  preuve: EtapeDePreuve[];
  /** Précision sur l'originalité ou la portée de l'énoncé. */
  note?: string;
  Figure?: ComponentType;
}

export interface NotePrivee {
  id: string;
  titre: string;
  sousTitre: string;
  /** Statut de relecture, affiché en permanence. */
  statut: string;
  avertissement: string;
  /** L'idée générale, en quelques phrases. */
  idee: string;
  enonces: EnoncePrive[];
  /** Vérifications faites, et ce qu'elles ne prouvent pas. */
  verifications: string[];
}

const fichiers = import.meta.glob<{ default: NotePrivee }>('../prive/*.tsx');

export const aDesNotes = Object.keys(fichiers).length > 0;

export const chargerNotes = (): Promise<NotePrivee[]> => Promise.all(Object.values(fichiers).map((f) => f().then((m) => m.default)));
