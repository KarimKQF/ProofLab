/** Comportement du cadre de la figure quand elle quitte sa place : tiroir au bas de l'écran, ou plein écran. */
import { useEffect, useState, type RefObject } from 'react';
import type { NodeId } from '@/core/proof-engine/engine';
import type { Cadre } from './contexte';

/** Part de l'écran prise par le tiroir (voir `.tiroir-figure`). */
const TIROIR = '62vh';

/**
 * Le clavier suit la figure et revient d'où il venait. En grand, la page ne défile plus
 * dessous ; avec le tiroir, elle garde de quoi remonter jusqu'à sa dernière ligne.
 */
export function useCadre(cadre: Cadre, boite: RefObject<HTMLElement | null>, lieu: RefObject<HTMLElement | null>, ligne: NodeId | null) {
  useEffect(() => {
    if (cadre === 'place') return;
    const avant = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    boite.current?.focus({ preventScroll: true });
    // Le contenu de la page déborde du corps du document : la marge du tiroir se pose sur lui.
    const style = (cadre === 'grand' ? document.body : document.getElementById('contenu'))?.style;
    const [propriete, valeur] = cadre === 'grand' ? (['overflow', 'hidden'] as const) : (['paddingBottom', TIROIR] as const);
    const garde = style?.[propriete] ?? '';
    if (style) style[propriete] = valeur;
    const image =
      cadre === 'tiroir' && ligne
        ? requestAnimationFrame(() => {
            document.querySelector(`[data-ligne-preuve="${ligne}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
          })
        : 0;
    return () => {
      cancelAnimationFrame(image);
      if (style) style[propriete] = garde;
      const retour = avant && avant !== document.body && avant.isConnected ? avant : lieu.current?.querySelector<HTMLElement>('[data-testid="agrandir-figure"]');
      retour?.focus({ preventScroll: true });
    };
  }, [cadre]); // eslint-disable-line react-hooks/exhaustive-deps -- à l'ouverture et à la fermeture seulement
}

/** Vrai quand l'élément est sorti de l'écran (barres de l'application comprises). */
export function useHorsEcran(ref: RefObject<HTMLElement | null>, actif: boolean): boolean {
  const [hors, setHors] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!actif || !el || typeof IntersectionObserver === 'undefined') {
      setHors(false);
      return;
    }
    const o = new IntersectionObserver((e) => setHors(!e[e.length - 1]!.isIntersecting), { rootMargin: '-90px 0px -60px 0px' });
    o.observe(el);
    return () => o.disconnect();
  }, [ref, actif]);
  return hors;
}

/** Vrai quand l'élément tient dans la moitié de l'écran : il peut alors rester collé en haut pendant qu'on lit. */
export function usePetit(ref: RefObject<HTMLElement | null>, cadre: Cadre): boolean {
  const [petit, setPetit] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const o = new ResizeObserver(() => setPetit(el.offsetHeight > 0 && el.offsetHeight < 0.5 * window.innerHeight));
    o.observe(el);
    return () => o.disconnect();
  }, [ref, cadre]);
  return petit;
}
