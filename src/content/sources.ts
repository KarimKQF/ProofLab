/** Documents sources : intitulés, décalage entre page du PDF et page imprimée, références lisibles. */
import type { CatalogEntry } from './catalog';
import type { Source } from './schema';

export type DocId = Source['doc'];

interface DocInfo {
  /** Nom court, pour les références. */
  label: string;
  /** Page imprimée = page du PDF − décalage. */
  offset: number;
  /** Première et dernière page du PDF qui portent du contenu. */
  pages: [number, number];
}

export const DOCS: Record<Exclude<DocId, 'complement'>, DocInfo> = {
  polycopie: { label: 'Polycopié', offset: 4, pages: [5, 46] },
  'cours-lie': { label: 'Cours de géométrie de Lie', offset: 20, pages: [21, 275] },
  'cours-proba': { label: 'Cours de probabilités', offset: 9, pages: [10, 86] },
  article: { label: 'Article arXiv 2609.08720v1', offset: 0, pages: [1, 10] },
};

export function pdfRef(pdfPage?: number, doc: DocId = 'polycopie'): string {
  if (!pdfPage || doc === 'complement') return '';
  const printed = pdfPage - DOCS[doc].offset;
  if (DOCS[doc].offset === 0) return `p. ${pdfPage}`;
  return printed >= 1 ? `p. ${printed} (PDF ${pdfPage})` : `PDF ${pdfPage}`;
}

/** Référence lisible d'une source : document et page, ou « Complément ». */
export function sourceRef(source: { doc: DocId; pdfPage?: number }): string {
  if (source.doc === 'complement') return 'Complément';
  return `${DOCS[source.doc].label} ${pdfRef(source.pdfPage, source.doc)}`.trim();
}

/** Référence d'un résultat du catalogue, section comprise. */
export function catalogRef(entry: CatalogEntry): string {
  const doc = entry.doc ?? 'polycopie';
  if (doc === 'complement') return 'Rédigé pour ProofLab';
  const section = /^\d/.test(entry.section) ? `section ${entry.section}` : entry.section;
  return [DOCS[doc].label, section, pdfRef(entry.pdfPage, doc)].filter(Boolean).join(', ');
}
