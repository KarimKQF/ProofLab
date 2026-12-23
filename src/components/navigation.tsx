/**
 * Plan du site : cinq entrées (Apprendre, Voir, Démontrer, Réviser, Moi), chacune avec ses
 * pages. Le menu latéral, la barre du téléphone et les sous-onglets lisent cette même liste.
 */
import type { ReactNode } from 'react';
import { aDesNotes } from '@/content/notes-privees';

export type SectionId = 'apprendre' | 'voir' | 'demontrer' | 'reviser' | 'moi';

export interface NavItem {
  to: string;
  label: string;
  /** Actif seulement sur l'adresse exacte. */
  end?: boolean;
}

export interface NavSection {
  id: SectionId;
  label: string;
  /** Ce qu'on y fait, en quelques mots. */
  hint: string;
  to: string;
  items: NavItem[];
  /** Autres adresses rattachées à la section (préfixes). */
  also?: string[];
}

export const SECTIONS: NavSection[] = [
  {
    id: 'apprendre',
    label: 'Apprendre',
    hint: 'Les notions et leur ordre',
    to: '/carte',
    items: [
      { to: '/carte', label: 'Carte' },
      { to: '/matieres', label: 'Matières' },
      { to: '/operateurs', label: 'Cours d’opérateurs' },
      { to: '/lecture', label: 'Lire un article' },
      { to: '/dictionnaire', label: 'Dictionnaire' },
    ],
    also: ['/theoreme'],
  },
  {
    id: 'voir',
    label: 'Voir',
    hint: 'Les figures à manipuler',
    to: '/scenes',
    items: [
      { to: '/scenes', label: 'Scènes guidées' },
      { to: '/formes', label: 'Galerie de formes' },
      { to: '/atlas', label: 'Atlas visuel' },
      { to: '/labos', label: 'Laboratoires' },
    ],
    also: ['/labo/'],
  },
  {
    id: 'demontrer',
    label: 'Démontrer',
    hint: 'Les preuves à construire',
    to: '/demontrer',
    items: [
      { to: '/demontrer', label: 'Choisir un exercice' },
      { to: '/labo/demonstration', label: 'Preuve en blocs' },
      { to: '/entrainement', label: 'Calculs' },
      { to: '/trouver-erreur', label: 'Trouver l’erreur' },
      { to: '/contre-exemples', label: 'Contre-exemples' },
      { to: '/examen', label: 'Examen' },
      { to: '/libre', label: 'Mode libre' },
    ],
    also: ['/preuve'],
  },
  {
    id: 'reviser',
    label: 'Réviser',
    hint: 'Ce qui est à revoir aujourd’hui',
    to: '/revision',
    items: [
      { to: '/seance', label: 'Séance du jour' },
      { to: '/revision', label: 'Révisions du jour' },
      { to: '/pieges', label: 'Bilan des pièges' },
    ],
  },
  {
    id: 'moi',
    label: 'Moi',
    hint: 'Progression et réglages',
    to: '/tableau',
    items: [
      { to: '/tableau', label: 'Tableau de bord' },
      { to: '/carnet', label: 'Carnet' },
      // Seulement si le dossier privé existe sur cette machine.
      ...(aDesNotes ? [{ to: '/notes', label: 'Mes notes' }] : []),
      { to: '/reglages', label: 'Réglages' },
    ],
  },
];

/** Section à laquelle appartient une adresse ; l'accueil n'en a pas. */
export function sectionOf(pathname: string): NavSection | undefined {
  if (pathname === '/') return undefined;
  // Les adresses précises d'abord : « /labo/demonstration » relève de Démontrer, pas de Voir.
  const byItem = SECTIONS.flatMap((s) => s.items.map((i) => ({ s, i })))
    .filter(({ i }) => pathname === i.to || pathname.startsWith(`${i.to}/`))
    .sort((a, b) => b.i.to.length - a.i.to.length)[0];
  if (byItem) return byItem.s;
  return SECTIONS.find((s) => s.also?.some((p) => pathname.startsWith(p)));
}

/** Pages de travail en grand : le menu s'y réduit à ses icônes. */
export const isFocusPath = (pathname: string): boolean =>
  /^\/(preuve|preuve-libre|scenes|atlas|labo|entrainement|lecture)\/[^/]+|^\/formes$/.test(pathname);

export function SectionIcon({ id, className = 'w-5 h-5' }: { id: SectionId | 'accueil'; className?: string }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const paths: Record<SectionId | 'accueil', ReactNode> = {
    accueil: <path d="M3.5 11.5 12 4.5l8.5 7M6 10v9.5h12V10" {...p} />,
    apprendre: (
      <>
        <circle cx="6" cy="6.5" r="2.4" {...p} />
        <circle cx="18" cy="9.5" r="2.4" {...p} />
        <circle cx="9" cy="18" r="2.4" {...p} />
        <path d="M8.4 7.1 15.6 8.9M6.7 8.8 8.3 15.6M16.3 11.2 10.8 16.3" {...p} />
      </>
    ),
    voir: (
      <>
        <path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z" {...p} />
        <circle cx="12" cy="12" r="2.9" {...p} />
      </>
    ),
    demontrer: <path d="M4 6.5h7M4 12h7M4 17.5h7M15 12.4l2.3 2.4 4-5.3" {...p} />,
    reviser: <path d="M4.2 12a7.8 7.8 0 1 0 2.4-5.6M4 4.2v4.4h4.4M12 8v4.3l3 1.8" {...p} />,
    moi: (
      <>
        <circle cx="12" cy="8.2" r="3.6" {...p} />
        <path d="M4.8 19.6c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4" {...p} />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden>
      {paths[id]}
    </svg>
  );
}
