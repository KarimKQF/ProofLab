/** Pièces communes aux figures de preuve : couleurs, mise en avant, toile 3D à la bonne taille. */
import { useRef, type ComponentProps, type ReactNode } from 'react';
import { C, f2, Label, largeurTexte, MathText, Plot, Segment, Slider, usePlot, useTexte } from '@/atlas-interactif/kit2d';
import { etiquetteHtml } from '@/components/Math';

/** Une couleur, un sens (comme dans les scènes) : objet, résultat, donnée d'appui, bord ou repère, erreur. */
export const OBJET = C.blue;
export const RESULTAT = C.orange;
export const AIDE = C.teal;
export const REPERE = C.violet;
export const FAUX = C.red;
export const GRIS = '#8d99ab';

/** Un élément est net s'il est regardé, ou si la ligne regardée ne désigne rien ; sinon il s'estompe. */
export const net = (montre: ReadonlySet<string>, ...cles: string[]): boolean => montre.size === 0 || cles.some((c) => montre.has(c));
export const force = (montre: ReadonlySet<string>, ...cles: string[]): number => (net(montre, ...cles) ? 1 : 0.36);

/** Groupe SVG estompé quand la ligne regardée parle d'autre chose. */
export function Partie({ montre, cles, children }: { montre: ReadonlySet<string>; cles: string; children: ReactNode }) {
  return <g opacity={force(montre, ...cles.split(' '))} style={{ transition: 'opacity 0.2s' }}>{children}</g>;
}

/** Hauteur des figures en relief : celle du panneau, ou presque tout l'écran quand on l'agrandit. */
export const HAUTEUR = 'var(--h-panneau, clamp(230px, 36vh, 330px))';

/** Réglage à glissière : l'étiquette accepte des formules, la valeur est écrite à la française. */
export function Regle({ label, format, ...reste }: Omit<ComponentProps<typeof Slider>, 'label'> & { label: string }) {
  return <Slider {...reste} label={<MathText text={label} />} format={format ?? ((v) => f2(v))} />;
}

/** La phrase sous la figure : ce qu'on y lit pour les réglages du moment. */
export const Constat = ({ children, faux }: { children: string; faux?: boolean }) => (
  <p className="px-1.5 text-center text-[13px] text-text-2" style={faux ? { color: FAUX } : undefined}><MathText text={children} /></p>
);

/** Légende chiffrée sous un graphe : la couleur de la courbe, son nom, sa valeur. */
export function Legende({ montre, items }: { montre: ReadonlySet<string>; items: readonly { cle: string; nom: string; valeur?: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-0.5 px-1.5 text-[13px]">
      {items.map(({ cle, nom, valeur, color }) => (
        <li key={cle} className="flex items-center gap-1.5" style={{ opacity: force(montre, cle), transition: 'opacity 0.2s' }}>
          <span aria-hidden className="h-[3px] w-4 rounded-full" style={{ background: color }} />
          <MathText text={nom} />
          {valeur && <span className="tabular">{valeur}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Distance de l'axe à la ligne d'écriture de ses étiquettes, pour un texte de taille normale. */
const SOUS_AXE = 19;

/** Étiquettes d'un axe : rangées vers l'intérieur près d'un bord, jamais l'une sur l'autre. */
function Graduations({ gradue, x, base }: { gradue: readonly (readonly [number, string])[]; x: [number, number]; base: number }) {
  const { sx, texte } = usePlot();
  const prises: [number, number][] = [];
  return gradue.map(([v, text]) => {
    const part = (v - x[0]) / (x[1] - x[0]);
    const [anchor, dx] = part < 0.05 ? (['start', -4] as const) : part > 0.95 ? (['end', 4] as const) : (['middle', 0] as const);
    const long = largeurTexte(text, 14.5 * texte);
    const a = sx(v) + dx * texte - (anchor === 'start' ? 0 : anchor === 'end' ? long : long / 2);
    if (prises.some(([p, q]) => a < q + 3 && a + long > p - 3)) return null;
    prises.push([a, a + long]);
    return <Label key={text + v} x={v} y={base} dy={SOUS_AXE} dx={dx} text={text} anchor={anchor} size={14.5} color="var(--text-2)" halo />;
  });
}

/**
 * Petit graphe d'un panneau : une ligne de base graduée et un titre. Plusieurs s'empilent.
 * Le titre est dans le dessin quand il y tient, au-dessus sur un écran étroit. Si l'axe est trop
 * près du bas pour écrire dessous, le dessin s'allonge : une étiquette ne cache jamais un point.
 */
export function Graphe({ x, y, hauteur = 165, titre, gradue = [], base = 0, label, children }: { x: [number, number]; y: [number, number]; hauteur?: number; titre?: string; gradue?: readonly (readonly [number, string])[]; base?: number; label: string; children: ReactNode }) {
  const boite = useRef<HTMLDivElement>(null);
  const texte = useTexte(boite, 620);
  const unite = (hauteur - 8) / (y[1] - y[0]);
  const manque = gradue.length ? Math.max(0, (SOUS_AXE + 5) * texte - 4 - (base - y[0]) * unite) : 0;
  return (
    <div ref={boite} className="@container/graphe">
      {titre && <p className="mb-0.5 text-center font-serif text-[13px] leading-snug text-text-2 @[26rem]/graphe:hidden" aria-hidden dangerouslySetInnerHTML={{ __html: etiquetteHtml(titre) }} />}
      <Plot xDomain={x} yDomain={[y[0] - manque / unite, y[1]]} width={620} height={hauteur + manque} padding={4} grid={false} ariaLabel={label}>
        <Segment a={[x[0], base]} b={[x[1], base]} color="var(--line-strong)" width={1} />
        {children}
        <Graduations gradue={gradue} x={x} base={base} />
        {titre && <g className="hidden @[26rem]/graphe:inline"><Label x={x[0]} y={y[1]} dx={6} dy={18} text={titre} size={15} color="var(--text-2)" halo /></g>}
      </Plot>
    </div>
  );
}
