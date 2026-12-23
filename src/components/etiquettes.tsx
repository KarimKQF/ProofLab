/** Étiquettes des figures planes : indices, exposants, et lettres dessinées comme dans les formules. */
import { Children, useId, type ReactNode, type SVGProps } from 'react';
import { bouts, petitsCaracteres } from './Math';

const lettres = (texte: string, suite = ''): ReactNode => {
  const b = bouts(texte, true, suite);
  return b.some((x) => x.classe) ? b.map(({ s, classe }, i) => (classe ? <tspan key={i} className={classe}>{s}</tspan> : s)) : texte;
};

/** « X_H », « Γ^{r} » dans un texte SVG : ce qui suit « _ » descend, ce qui suit « ^ » monte. */
export function avecIndices(text: string): ReactNode {
  // Ce qui est déjà entre accolades ne reçoit pas d'indice à son tour : un seul niveau dans une étiquette.
  const clair = text.replace(/[_^]\{[^}]*\}|[^_^]+/g, (m) => (/^[_^]/.test(m) ? m : petitsCaracteres(m, (signe, contenu) => `${signe}{${contenu}}`)));
  const morceaux = clair.split(/([_^](?:\{[^}]*\}|[\p{L}\p{N}]+))/u);
  if (morceaux.length === 1) return lettres(text);
  let retour = 0;
  return morceaux.map((m, i) => {
    if (!m) return null;
    if (i % 2 === 0) {
      const dy = retour;
      retour = 0;
      return <tspan key={i} dy={dy ? `${dy}em` : undefined}>{lettres(m, morceaux[i + 1]?.startsWith('_') ? '_' : '')}</tspan>;
    }
    const pas = m[0] === '_' ? 0.24 : -0.4;
    const dy = (pas + retour) / 0.72;
    retour = -pas;
    return <tspan key={i} dy={`${dy.toFixed(3)}em`} fontSize="0.72em">{lettres(m.slice(1).replace(/[{}]/g, ''))}</tspan>;
  });
}

/**
 * Étiquette lisible même posée sur un tracé. Le liseré, de la couleur du fond, est dessiné d'un seul
 * coup sous le texte entier : porté par le texte, celui de chaque lettre mordrait sur la précédente.
 */
export function TexteCerne({ text, cerne, ...reste }: { text: string; /** Largeur du liseré. */ cerne: number } & SVGProps<SVGTextElement>) {
  const id = useId();
  return (
    <>
      <use href={`#${id}`} stroke="var(--surface)" strokeWidth={cerne} strokeLinejoin="round" data-cerne />
      <text id={id} pointerEvents="none" {...reste}>{avecIndices(text)}</text>
    </>
  );
}

/** Un `<text>` dont les morceaux écrits en clair suivent la même règle. */
export const Texte = ({ children, ...reste }: SVGProps<SVGTextElement>) => <text {...reste}>{Children.map(children, (c) => (typeof c === 'string' ? avecIndices(c) : c))}</text>;
