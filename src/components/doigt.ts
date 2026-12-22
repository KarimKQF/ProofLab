/**
 * Le doigt et la page : sur un téléphone, glisser sur une figure doit d'abord faire défiler
 * la page ; seul un point que l'on saisit la retient.
 */
import { useEffect, useRef } from 'react';

/** L'écran se touche-t-il au doigt ? */
export const auDoigt = (): boolean => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/**
 * À poser sur un point déplaçable : le doigt qui le saisit ne fait pas défiler la page.
 * `touch-action` n'est pas garanti sur un élément intérieur à un dessin SVG, et React écoute
 * `touchstart` en mode passif : l'écouteur est donc posé directement sur l'élément.
 */
export function useRetenirLaPage() {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const retenir = (e: TouchEvent) => e.preventDefault();
    el.addEventListener('touchstart', retenir, { passive: false });
    return () => el.removeEventListener('touchstart', retenir);
  }, []);
  return ref;
}
