/**
 * Raccourcis clavier de la figure. Ils se taisent pendant qu'on écrit, et quand un curseur, un
 * point ou une vue 3D a la main. Seul F (agrandir) agit partout ; les autres demandent que la
 * figure soit en grand, ou que l'attention du clavier soit déjà sur elle.
 */
import { useEffect, useRef, type RefObject } from 'react';

const SAISIE = 'input, textarea, select, [contenteditable="true"]';
const OCCUPE = '[role="slider"], [role="application"], [role="radiogroup"], [role="tablist"]';

export interface Gestes {
  agrandir: () => void;
  /** Absent quand la figure est à sa place : Échap n'a rien à fermer. */
  fermer?: () => void;
  precedente?: () => void;
  suivante?: () => void;
  /** Ouvre la situation de ce rang, à partir de 0. */
  situation?: (i: number) => void;
  exemple?: () => void;
}

/** `partout` : la figure est en grand, tous les raccourcis agissent. */
export function useRaccourcis(cadre: RefObject<HTMLElement | null>, partout: boolean, gestes: Gestes) {
  const g = useRef(gestes);
  g.current = gestes;
  const enGrand = useRef(partout);
  enGrand.current = partout;
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const cible = e.target instanceof Element ? e.target : null;
      const faire = (action: (() => void) | undefined) => {
        if (!action) return;
        e.preventDefault();
        action();
      };
      if (e.key === 'Escape') return faire(g.current.fermer);
      if (cible?.closest(SAISIE)) return;
      if (e.key === 'f' || e.key === 'F') return faire(g.current.agrandir);
      if (!enGrand.current && !cadre.current?.contains(cible)) return;
      if (cible?.closest(OCCUPE)) return;
      if (e.key === 'ArrowLeft') return faire(g.current.precedente);
      if (e.key === 'ArrowRight') return faire(g.current.suivante);
      if (e.key === 'r' || e.key === 'R') return faire(g.current.exemple);
      // Par position : sur un clavier français, la rangée du haut donne « & » et non « 1 ».
      const rang = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];
      const ouvrir = g.current.situation;
      if (rang && ouvrir) faire(() => ouvrir(Number(rang) - 1));
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [cadre]);
}
