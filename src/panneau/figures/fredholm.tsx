/**
 * L'image de I − K est-elle fermée ? Dans ℓ², T = I − K étire chaque direction par 1 − κ_k. Quand
 * K est compact, les κ_k tendent vers 0 et T finit par ne presque rien écraser. Sinon les
 * étirements peuvent tendre vers 0, et la solution de Tu = f sort de l'espace.
 */
import { f2, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { compact: boolean; n: number; c: number }
const N = 20;
const KS = Array.from({ length: N }, (_, i) => i + 1);
/** Étirement de T dans la direction k. */
const t = (e: Etat, k: number) => (e.compact ? (k === 1 ? 0 : k === 2 ? 1.45 : 1 - 0.9 / (k - 1)) : 1 / k);
/** Second membre, limite des Tu_n. */
const f = (e: Etat, k: number) => (e.compact ? (k === 1 ? 0 : 1.1 / k) : 1 / k);
const u = (e: Etat, k: number) => (k > e.n ? 0 : k === 1 && e.compact ? e.c : f(e, k) / t(e, k));
const l2 = (g: (k: number) => number, m = 4000) => { let s = 0; for (let k = 1; k <= m; k++) s += g(k) ** 2; return Math.sqrt(s); };
const reste = (e: Etat) => l2((k) => (k > e.n ? f(e, k) : 0));
const G = [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']] as const;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { compact, n } = etat;
  const vif = compact ? OBJET : FAUX;
  return (
    <Pile>
      <Graphe x={[0.2, N + 0.8]} y={[-0.24, 2.1]} hauteur={138} titre="étirements de T = I − K, direction par direction" gradue={G} label="Étirements de T dans les vingt premières directions.">
        <Partie montre={montre} cles="etirements"><Segment a={[0.2, 1]} b={[N + 0.8, 1]} color="var(--line-strong)" width={1.2} dash="5 4" /><Barres v={KS.map((k) => t(etat, k))} color={(i) => (compact && i === 0 ? REPERE : vif)} opacity={0.8} /></Partie>
        {compact && <Nom montre={montre} cle="etirements noyau" x={1} y={0} dy={-6} anchor="middle" text="0" color={REPERE} size={16} />}
      </Graphe>
      <Graphe x={[0.2, N + 0.8]} y={[-0.13, 1.35]} hauteur={136} titre={`f, et Tuₙ pour n = ${n} : écart ${f2(reste(etat))}`} gradue={G} label={`Second membre et image de u_n pour n = ${n}.`}>
        <Partie montre={montre} cles="f"><Barres v={KS.map((k) => f(etat, k))} color={RESULTAT} opacity={0.35} largeur={0.86} /></Partie>
        <Partie montre={montre} cles="tu"><Barres v={KS.map((k) => (k > n ? 0 : f(etat, k)))} color={RESULTAT} largeur={0.5} /></Partie>
      </Graphe>
      <Graphe x={[0.2, N + 0.8]} y={[-0.3, 2.65]} hauteur={156} titre={`uₙ : norme ${f2(l2((k) => u(etat, k), n))}`} gradue={G} label={`Coordonnées de u_n pour n = ${n}.`}>
        <Partie montre={montre} cles="u"><Barres v={KS.map((k) => Math.min(2.3, u(etat, k)))} color={(i) => (compact && i === 0 ? REPERE : compact ? AIDE : FAUX)} /></Partie>
        {compact && etat.c > 0 && <Nom montre={montre} cle="u noyau" x={0.6} y={Math.min(2.3, Math.max(etat.c, n > 2 ? 0.7 : 0.4))} dy={-8} text="invisible pour T" color={REPERE} size={14.5} />}
      </Graphe>
    </Pile>
  );
}

const ABS = (e: Etat, ok?: string) => (e.compact ? null : vrai(ok));
const PLAT = 'les $v_n$ s’étalent : leurs coordonnées tendent vers $0$, leur norme reste $1$';
export default definir<Etat>({
  titre: 'résoudre Tu = f, coordonnée par coordonnée',
  portee: 'Les opérateurs affichés sont diagonaux dans $\\ell^2$ : on résout chaque coordonnée à part. Un opérateur compact général ne se diagonalise pas toujours ainsi.',
  situations: [
    { id: 'compact', nom: '$K$ compact', etat: { compact: true, n: 8, c: 0.6 }, voir: 'Les étirements de $K$ tendent vers $0$, ceux de $T$ vers $1$ : hors du noyau, $T$ n’écrase rien. Quand $Tu_n$ converge, $u_n$ converge aussi, au noyau près.' },
    { id: 'non-compact', nom: '$K$ non compact', etat: { compact: false, n: 8, c: 0 }, voir: 'Ici $Tx=(x_k/k)$. Les $Tu_n$ convergent vers $f=(1/k)$, mais il faudrait $u=(1,1,1,\\dots)$, qui n’est pas dans $\\ell^2$ : l’image n’est pas fermée.' },
  ],
  lectures: {
    'fredholm.intermediaire': {
      'h-H': { constat: () => vrai() },
      'h-K': { montre: 'etirements', constat: (e) => si(e.compact, undefined, 'les étirements $1-\\frac1k$ de $K$ ne tendent pas vers $0$') },
      adj: { constat: () => vrai('ici $T$ est symétrique') },
      perp: { montre: 'etirements', constat: (e) => vrai(e.compact ? 'les deux espaces sont la droite portée par $e_1$' : 'les deux espaces sont réduits à $0$') },
      biortho: { constat: () => vrai() },
      adh: { montre: 'f etirements', constat: (e) => vrai(e.compact ? 'les limites d’images sont les suites dont la première coordonnée est nulle' : 'toute suite de $\\ell^2$ est limite d’images') },
      'kerT-ferme': { montre: 'noyau', constat: () => vrai() },
      decomp: { montre: 'noyau u', constat: () => vrai() },
      's-suite': { montre: 'f tu', constat: (e) => vrai(`$\\|Tu_n-f\\|=${nb(reste(e), 3)}$ pour $n=${e.n}$`) },
      reduc: { montre: 'u noyau', constat: () => vrai('on enlève la coordonnée violette : $Tu_n$ ne change pas'), horsFigure: 'Cette réduction est toujours possible. Sans elle, $u_n+n\\,e_1$ n’est pas bornée alors que $T(u_n+n\\,e_1)=Tu_n$ converge.' },
      abs: { montre: 'u', constat: (e) => si(!e.compact, `$\\|u_n\\|=\\sqrt n=${nb(Math.sqrt(e.n))}$`, 'ici la suite réduite est bornée : la supposition ne tient pas') },
      'abs-Tv': { montre: 'tu u', constat: (e) => ABS(e, `$\\|Tv_n\\|=${nb(l2((k) => (k > e.n ? 0 : 1 / k)) / Math.sqrt(e.n))}$ pour $n=${e.n}$`) },
      'abs-extract': { montre: 'u', constat: (e) => (e.compact ? null : faux(PLAT)) },
      'abs-lim': { montre: 'u', constat: (e) => (e.compact ? null : faux(PLAT)) },
      'abs-orth': { montre: 'noyau', constat: (e) => (e.compact ? null : faux('il n’y a pas de limite $w$')) },
      'abs-contra': { montre: 'noyau', constat: (e) => (e.compact ? null : faux('rien ne se contredit')) },
      bornee: { montre: 'u', constat: (e) => si(e.compact, `hors du noyau, $\\|u_n\\|\\le${nb(l2((k) => (k === 1 ? 0 : f(e, k) / t(e, k))))}$`, `$\\|u_n\\|=\\sqrt n$, soit $${nb(Math.sqrt(e.n))}$ pour $n=${e.n}$`), voir: 'Avance $n$ : la norme de $u_n$ se stabilise-t-elle ?' },
      extract: { montre: 'u', constat: (e) => si(e.compact, undefined, '$Ku_n=u_n-Tu_n$ n’est pas bornée') },
      conv: { montre: 'u tu', constat: (e) => si(e.compact, undefined, 'la limite devrait être $(1,1,1,\\dots)$, hors de $\\ell^2$') },
      im: { montre: 'f u', constat: (e) => si(e.compact, undefined, '$Tu=f$ impose $u_k=1$ pour tout $k$ : aucune solution dans $\\ell^2$') },
      ferme: { montre: 'f tu', constat: (e) => si(e.compact, undefined, '$f=(1/k)$ est limite d’images et n’est pas une image') },
      fin: { montre: 'f etirements', constat: (e) => si(e.compact, 'l’image est faite des suites dont la première coordonnée est nulle', '$\\ker T=\\{0\\}$, et l’image n’est pas $\\ell^2$ tout entier') },
      'x-image': { montre: 'f tu', constat: (e) => (e.compact ? null : faux('$T$ est borné, et son image n’est pas fermée')) },
      'x-borne': { montre: 'u noyau', constat: (e) => faux(e.compact ? 'ajouter $n\\,e_1$ à $u_n$ ne change pas $Tu_n$' : '$Tu_n$ converge et $\\|u_n\\|=\\sqrt n$') },
      'x-suite': { constat: () => faux('$(e_n)$ est bornée, et ses termes sont à distance $\\sqrt2$ les uns des autres') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 3 + Math.floor(17 * r()), c: e.compact ? 1.5 * r() : 0 }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={1} max={20} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      {etat.compact && <Regle label="Part de $u_n$ dans $\ker T$" value={etat.c} min={0} max={2.2} step={0.1} onChange={(c) => change({ ...etat, c })} />}
    </>
  ),
});
