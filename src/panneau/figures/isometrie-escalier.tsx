/**
 * Isométrie d'Itô sur un processus en escalier. E[I(H)²] est la somme des cases d'un tableau
 * E[T_iT_j], avec T_i = H_iΔ_i : les cases hors diagonale sont vides quand H est choisie avant
 * l'accroissement, et se remplissent quand elle le connaît déjà. Tout est exact.
 */
import { Curve, Dot, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { brownien } from '../alea';
import { nb } from '../geometrie';
import { FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { adapte: boolean; haut: number; bas: number; graine: number }
/** Découpage de [0, 1] en quatre : durées en seizièmes. */
const COUPES = [0, 3, 8, 11, 16];
const D = [3, 5, 3, 5].map((x) => x / 16);
/** E[H_i²] : H vaut « haut » si B_{t_i} > 0, « bas » sinon (au départ B = 0 : bas) ; ou H_i = Δ_i. */
const H2 = (e: Etat, i: number) => (e.adapte ? (i ? (e.haut ** 2 + e.bas ** 2) / 2 : e.bas ** 2) : D[i]!);
const case_ = (e: Etat, i: number, j: number): number => (e.adapte ? (i === j ? H2(e, i) * D[i]! : 0) : i === j ? 3 * D[i]! ** 2 : D[i]! * D[j]!);
const total = (e: Etat) => D.reduce((s, _, i) => s + D.reduce((u, __, j) => u + case_(e, i, j), 0), 0);
const diagonale = (e: Etat) => D.reduce((s, _, i) => s + case_(e, i, i), 0);
const formule = (e: Etat) => D.reduce((s, d, i) => s + H2(e, i) * d, 0);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const b = brownien(etat.graine, 8);
  const at = (k: number) => b[(k * 256) / 16]!;
  const amp = Math.max(1, ...b.map(Math.abs)) * 1.1;
  const H = D.map((_, i) => (etat.adapte ? (at(COUPES[i]!) > 0 ? etat.haut : etat.bas) : at(COUPES[i + 1]!) - at(COUPES[i]!)));
  const hMax = Math.max(0.3, ...H.map(Math.abs));
  // Côté de chaque ligne du tableau : la norme de T_i ; la part remplie d'une case est la corrélation.
  const norme = D.map((_, i) => Math.sqrt(case_(etat, i, i)));
  const L = norme.reduce((s, x) => s + x, 0);
  const cote = norme.map((x) => (3 * x) / L);
  const debut = cote.map((_, i) => cote.slice(0, i).reduce((s, x) => s + x, 0));
  return (
    <div className="space-y-1">
      <Graphe x={[-0.02, 1.02]} y={[-amp, amp]} hauteur={128} label="Trajectoire brownienne coupée en quatre.">
        {COUPES.map((k) => <Segment key={k} a={[k / 16, -amp]} b={[k / 16, amp]} color="var(--line)" width={1} />)}
        <Partie montre={montre} cles="B"><Curve points={b.map((v, i): P2 => [i / 256, v])} color={OBJET} width={1.5} /></Partie>
        <Partie montre={montre} cles="delta">{D.map((_, i) => <Segment key={i} a={[COUPES[i + 1]! / 16, at(COUPES[i]!)]} b={[COUPES[i + 1]! / 16, at(COUPES[i + 1]!)]} color={REPERE} width={3.5} />)}</Partie>
        <Label x={0} y={amp} dx={6} dy={17} text="B, et ses accroissements Δᵢ" size={15} color="var(--text-2)" halo />
      </Graphe>
      <Graphe x={[-0.02, 1.02]} y={[(etat.adapte ? -0.15 : -1.15) * hMax, 1.75 * hMax]} hauteur={etat.adapte ? 92 : 116} label={`H en escalier : ${H.map((h) => h.toFixed(2)).join(', ')}.`}>
        <Partie montre={montre} cles="H">
          {H.map((h, i) => {
            const [u, v] = [COUPES[i]! / 16, COUPES[i + 1]! / 16];
            const c = etat.adapte ? RESULTAT : FAUX;
            return (
              <g key={i}>
                <Poly points={[[u, 0], [v, 0], [v, h], [u, h]]} fill={c} opacity={0.28} />
                <Segment a={[u, h]} b={[v, h]} color={c} width={3} />
                <Dot x={etat.adapte ? u : v} y={h} r={5} color={c} />
              </g>
            );
          })}
        </Partie>
        <Label x={0} y={1.75 * hMax} dx={6} dy={17} text={etat.adapte ? 'Hᵢ : connue dès le début de l’intervalle (point)' : 'Hᵢ = Δᵢ : connue seulement à la fin (point)'} size={15} color="var(--text-2)" halo />
      </Graphe>
      <Plot xDomain={[-1.45, 8.75]} yDomain={[-0.12, 3.12]} width={620} height={200} padding={4} grid={false} ariaLabel={`Tableau des espérances : total ${total(etat).toFixed(3)}, diagonale ${diagonale(etat).toFixed(3)}.`}>
        {cote.flatMap((w, i) => cote.map((h, j) => {
          const part = case_(etat, i, j) / (norme[i]! * norme[j]!);
          const [x, y] = [debut[i]!, 3 - debut[j]! - h];
          const g = i === j;
          return (
            <Partie key={`${i}${j}`} montre={montre} cles={g ? 'diag total' : 'croise total'}>
              <Poly points={[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]} stroke="var(--line-strong)" width={1} />
              {part > 1e-9 && <Poly points={[[x, y], [x + w * part, y], [x + w * part, y + h], [x, y + h]]} fill={g ? (etat.adapte ? RESULTAT : REPERE) : FAUX} opacity={0.6} />}
            </Partie>
          );
        }))}
        <Label x={3.3} y={2.4} text="aire coloriée = E[I(H)²]" size={16} />
        <Label x={3.3} y={1.8} text={`= ${total(etat).toFixed(3).replace('.', ',')}`} size={18} color={etat.adapte ? RESULTAT : FAUX} />
        <Label x={3.3} y={1.05} text="formule de l’isométrie :" size={16} color="var(--text-2)" />
        <Label x={3.3} y={0.45} text={formule(etat).toFixed(3).replace('.', ',')} size={18} color="var(--text-2)" />
        <Label x={-0.2} y={1.45} text="E[TᵢTⱼ]" size={16} anchor="end" color="var(--text-2)" />
      </Plot>
    </div>
  );
}

const TARD = '$H_i=\\Delta_i$ n’est connue qu’à l’instant $t_{i+1}$';
export default definir<Etat>({
  titre: 'un tableau dont seule la diagonale compte',
  portee: 'Quatre intervalles sur $[0,1]$, espérances exactes. Avec $T_i=H_i\\Delta_i$, la case $(i,j)$ est remplie en proportion de $\\mathbb E[T_iT_j]$.',
  situations: [
    { id: 'avant', nom: 'Choisie avant', etat: { adapte: true, haut: 1.4, bas: 0.6, graine: 397 }, voir: '$H_i$ dépend du passé : grande si $B_{t_i}>0$, petite sinon. Hors de la diagonale, toutes les cases sont vides.' },
    { id: 'apres', nom: 'Choisie après', etat: { adapte: false, haut: 1.4, bas: 0.6, graine: 397 }, voir: 'On triche : $H_i=\\Delta_i$, qui voit l’accroissement. Les cases croisées se remplissent et la formule devient fausse.' },
  ],
  lectures: {
    'isometrie-ito.intermediaire': {
      'h-H': { montre: 'H', constat: (e) => si(e.adapte, '$H_i$ ne dépend que du signe de $B_{t_i}$', TARD) },
      'h-B': { montre: 'delta B', constat: () => vrai() },
      def: { montre: 'H delta', constat: () => vrai() },
      dev: { montre: 'total', constat: (e) => vrai(`diagonale $${nb(diagonale(e), 3)}$, cases croisées $${nb(total(e) - diagonale(e), 3)}$`) },
      diag: { montre: 'diag', constat: (e) => si(D.every((d, i) => Math.abs(case_(e, i, i) - H2(e, i) * d) < 1e-12), `diagonale : $${nb(diagonale(e), 3)}$ des deux façons`, `diagonale : $${nb(diagonale(e), 3)}$, contre $${nb(formule(e), 3)}$ par la formule`) },
      passe: { montre: 'H', constat: (e) => si(e.adapte, undefined, TARD) },
      croise: { montre: 'croise', constat: (e) => si(e.adapte, 'toutes les cases croisées sont vides', `première case croisée : $${nb(case_(e, 0, 1), 3)}$`) },
      fin: { montre: 'total', constat: (e) => si(Math.abs(total(e) - formule(e)) < 1e-12, `$${nb(total(e), 3)}$ des deux côtés`, `$${nb(total(e), 3)}$ à gauche, $${nb(formule(e), 3)}$ à droite`) },
      'x-indep': { montre: 'H', constat: (e) => (e.adapte ? faux(`la taille de $T_1$ dépend du signe de $\\Delta_0$ : variance $${nb(e.haut ** 2 * D[1]!, 3)}$ s’il est positif, $${nb(e.bas ** 2 * D[1]!, 3)}$ sinon`) : vrai('ici oui : $T_i=\\Delta_i^2$. Mais ces termes ne sont pas centrés, et $\\mathbb E[I(H)^2]$ n’est pas une variance')) },
      'x-droite': { montre: 'croise total', constat: (e) => (e.adapte ? vrai('ici $H_i$ est connue dès $t_i$ : ce n’est pas le cas visé') : faux(`$${nb(total(e), 3)}$ au lieu de $${nb(formule(e), 3)}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, haut: 1 + r(), bas: 0.2 + 0.6 * r(), graine: Math.floor(500 * r()) }),
  Reglages: ({ etat, change }) =>
    etat.adapte ? (
      <>
        <Regle label="$H_i$ si $B_{t_i}>0$" value={etat.haut} min={0} max={2} step={0.05} onChange={(haut) => change({ ...etat, haut })} />
        <Regle label="$H_i$ sinon" value={etat.bas} min={0.1} max={2} step={0.05} onChange={(bas) => change({ ...etat, bas })} />
      </>
    ) : null,
});
