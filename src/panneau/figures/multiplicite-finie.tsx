/**
 * Une valeur propre non nulle d'un opérateur compact est de multiplicité finie : les images de
 * vecteurs propres orthonormés sont à distance √2·|λ| les unes des autres. S'il y en avait une
 * infinité, aucune sous-suite ne convergerait. La matrice des distances le montre d'un coup d'œil.
 */
import { Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, Matrice, Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'compact' | 'zero' | 'identite';
interface Etat { cas: Cas; mult: number; lambda: number }
const N = 14;
const KS = Array.from({ length: N }, (_, i) => i + 1);
/** Étirement de K dans la direction k. */
const val = (e: Etat, k: number) => (e.cas === 'identite' ? 1 : e.cas === 'zero' ? (k <= 3 ? 1 / k : 0) : k <= e.mult ? e.lambda : (0.75 * e.lambda) / (k - e.mult));
const lam = (e: Etat) => (e.cas === 'identite' ? 1 : e.cas === 'zero' ? 0 : e.lambda);
const propre = (e: Etat, k: number) => Math.abs(val(e, k) - lam(e)) < 1e-9;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const v = KS.map((k) => val(etat, k));
  const m = KS.map((i) => KS.map((j) => (i === j ? 0 : Math.hypot(v[i - 1]!, v[j - 1]!))));
  const mal = etat.cas !== 'compact';
  const E = new Set(KS.filter((k) => propre(etat, k)).map((k) => k - 1));
  return (
    <Pile>
      <Graphe x={[0.3, N + 0.7]} y={[-0.2, 1.75]} hauteur={176} titre="étirement de K dans chaque direction eₖ" gradue={[[1, 'k = 1'], [5, '5'], [10, '10'], [14, '14']]} label="Étirements de K, direction par direction.">
        <Partie montre={montre} cles="valeurs"><Barres v={v} color={(i) => (E.has(i) ? (mal ? FAUX : RESULTAT) : OBJET)} opacity={(i) => (E.has(i) ? 0.95 : 0.55)} /></Partie>
        <Partie montre={montre} cles="niveau"><Segment a={[0.3, lam(etat)]} b={[N + 0.7, lam(etat)]} color={mal ? FAUX : RESULTAT} width={1.8} dash="6 4" /><Nom montre={montre} cle="niveau" x={N + 0.7} y={lam(etat)} dx={-6} dy={-8} anchor="end" text={`λ = ${nb(lam(etat)).replace('{,}', ',')}`} color={mal ? FAUX : RESULTAT} size={16} /></Partie>
      </Graphe>
      <div style={{ opacity: montre.size === 0 || montre.has('distances') ? 1 : 0.45, transition: 'opacity 0.2s' }}>
        <Matrice m={m} max={Math.SQRT2} color={mal ? FAUX : AIDE} titre="distances entre Keₙ et Keₘ" label="Matrice des distances entre les images des vecteurs de base." marque={E} />
      </div>
      <Constat>{etat.cas === 'compact' ? 'Encadré : l’espace propre. Loin de lui, les images se rapprochent toutes.' : etat.cas === 'zero' ? 'Encadré : le noyau. Ses images sont toutes nulles, donc à distance 0.' : 'Toutes les directions sont dans l’espace propre, à distance √2.'}</Constat>
    </Pile>
  );
}

const inf = (e: Etat) => e.cas !== 'compact';
const ABS = (e: Etat, ok?: string) => (inf(e) ? vrai(ok) : null);
export default definir<Etat>({
  titre: 'des images trop éloignées pour converger',
  portee: 'On montre quatorze directions d’un opérateur diagonal. Les vecteurs $e_k$ sont orthonormés, et les distances sont exactes.',
  situations: [
    { id: 'compact', nom: '$\\lambda\\ne0$, $K$ compact', etat: { cas: 'compact', mult: 3, lambda: 0.9 }, voir: 'Trois directions seulement ont $\\lambda$ pour étirement. Si on en ajoute, elles restent toutes à la même distance : une infinité est impossible.' },
    { id: 'zero', nom: '$\\lambda=0$', etat: { cas: 'zero', mult: 3, lambda: 0.9 }, voir: 'Le noyau de cet opérateur compact est de dimension infinie : les images y sont toutes nulles, et leur suite converge sans problème.' },
    { id: 'identite', nom: '$K=I$', etat: { cas: 'identite', mult: 3, lambda: 1 }, voir: 'L’identité n’est pas compacte : une infinité d’images restent à distance $\\sqrt2$, et rien ne l’interdit.' },
  ],
  lectures: {
    'spectral-compact.intermediaire': {
      'h-H': { constat: () => vrai() },
      'h-K': { montre: 'valeurs', constat: (e) => si(e.cas !== 'identite', undefined, 'l’identité de $\\ell^2$ n’est pas compacte') },
      'h-lambda': { montre: 'niveau', constat: (e) => si(e.cas !== 'zero', `$\\lambda=${nb(lam(e))}$`, '$\\lambda=0$') },
      'd-E': { montre: 'valeurs niveau', constat: () => vrai() },
      abs: { montre: 'valeurs', constat: (e) => si(inf(e), undefined, `ici $\\dim E_\\lambda=${e.mult}$ : la supposition ne tient pas`) },
      ortho: { montre: 'valeurs', constat: (e) => ABS(e) },
      ecart: { montre: 'distances', constat: (e) => ABS(e, e.cas === 'zero' ? 'les images sont confondues' : 'chaque case encadrée hors de la diagonale a la même valeur') },
      ext: { montre: 'distances', constat: (e) => (e.cas === 'zero' ? vrai('la suite des images est constante') : e.cas === 'identite' ? faux('toutes les distances valent $\\sqrt2$') : null) },
      contra: { montre: 'distances', constat: (e) => (e.cas === 'zero' ? faux('l’écart est nul : pas de contradiction') : e.cas === 'identite' ? faux('il n’y a pas de sous-suite convergente à contredire') : null) },
      ferme: { montre: 'valeurs', constat: () => vrai() },
      boule: { montre: 'valeurs niveau', constat: (e) => si(e.cas !== 'zero', undefined, 'diviser par $\\lambda=0$ n’a pas de sens') },
      'boule-cpt': { montre: 'distances', constat: (e) => si(!inf(e), `la boule unité d’un espace de dimension $${e.mult}$`, 'elle contient une infinité de vecteurs à distance $\\sqrt2$ les uns des autres') },
      fini: { montre: 'valeurs', constat: (e) => si(!inf(e), `ici la multiplicité est $${e.mult}$`, '$E_\\lambda$ est de dimension infinie') },
      'x-noyau': { montre: 'valeurs distances', constat: (e) => (e.cas === 'zero' ? faux('$K$ est compact et $\\ker K$ contient $e_4$, $e_5$, $e_6$…') : null) },
      'x-suite': { constat: () => faux('$(e_n)$ est bornée, et ses termes sont à distance $\\sqrt2$ les uns des autres') },
    },
  },
  Figure,
  hasard: (r, e) => (e.cas === 'compact' ? { ...e, mult: 1 + Math.floor(5 * r()), lambda: 0.4 + 0.8 * r() } : e),
  Reglages: ({ etat, change }) => (etat.cas !== 'compact' ? null : (
    <>
      <Regle label="Dimension de $E_\lambda$" value={etat.mult} min={1} max={10} step={1} format={(x) => String(x)} onChange={(mult) => change({ ...etat, mult })} />
      <Regle label="$\lambda$" value={etat.lambda} min={0.1} max={1.2} step={0.05} onChange={(lambda) => change({ ...etat, lambda })} />
    </>
  )),
});
