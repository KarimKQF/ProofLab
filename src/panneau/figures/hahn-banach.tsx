/**
 * Hahn–Banach dans le plan. M est une droite, ℓ est fixée sur M avec ‖ℓ‖ = 1. Prolonger ℓ sans
 * augmenter la norme, c'est faire passer par le point m₁ (où ℓ = 1) une droite {L = 1} qui
 * n'entre pas dans la boule unité. Les β admissibles sont calculés pour la norme choisie.
 */
import { Curve, DragOnCurve, Plot, Poly, Segment, Dot, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, mul, nb } from '../geometrie';
import { memo } from '../alea';
import { Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Boule = 'ronde' | 'losange' | 'etoile';
interface Etat { boule: Boule; angle: number; beta: number }

const norme = (b: Boule, [x, y]: P2): number => (b === 'ronde' ? Math.hypot(x, y) : b === 'losange' ? Math.abs(x) + Math.abs(y) : (Math.sqrt(Math.abs(x)) + Math.sqrt(Math.abs(y))) ** 2);
const dir = (t: number): P2 => [Math.cos(t), Math.sin(t)];
/** m₁ : point de M de norme 1, où ℓ vaut 1. x₁ : direction ajoutée, perpendiculaire à M. */
const m1 = (e: Etat): P2 => mul(dir(e.angle), 1 / norme(e.boule, dir(e.angle)));
const x1 = (e: Etat): P2 => dir(e.angle + Math.PI / 2);
const TS = [...Array.from({ length: 400 }, (_, k) => 10 ** (-4 + (8 * k) / 399)), 0];
/** β doit vérifier |t + β| ≤ ‖t·m₁ + x₁‖ pour tout t : intervalle [bas, haut], vide si bas > haut. */
const intervalle = memo((boule: Boule, angle: number): { bas: number; haut: number } => {
  const e: Etat = { boule, angle, beta: 0 };
  const m = m1(e);
  const x = x1(e);
  let bas = -Infinity;
  let haut = Infinity;
  for (const t of TS) for (const s of [t, -t]) { const d = norme(boule, add(x, m, s)); haut = Math.min(haut, d - s); bas = Math.max(bas, -d - s); }
  return { bas, haut };
});
const iv = (e: Etat) => intervalle(e.boule, e.angle);
const possible = (e: Etat) => iv(e).bas <= iv(e).haut + 2e-3;
const admis = (e: Etat) => e.beta >= iv(e).bas - 2e-3 && e.beta <= iv(e).haut + 2e-3;
const unique = (e: Etat) => iv(e).haut - iv(e).bas < 0.02;
const TOUR = Array.from({ length: 361 }, (_, k): P2 => dir((k * Math.PI) / 180));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const m = m1(etat);
  const x = x1(etat);
  const { bas, haut } = iv(etat);
  const ok = admis(etat);
  const u = dir(etat.angle);
  const contour = TOUR.map((p) => mul(p, 1 / norme(etat.boule, p)));
  const d = (b: number): P2 => { const v = add(x, m, -b); return mul(v, 1 / Math.hypot(...v)); };
  const v = d(etat.beta);
  const droite = (b: number, k = 4): [P2, P2] => { const w = d(b); return [add(m, w, -k), add(m, w, k)]; };
  const jeu = possible(etat) && !unique(etat);
  return (
    <Pile>
      <Plot xDomain={[-2.4, 2.4]} yDomain={[-1.4, 1.7]} width={620} height={400} padding={4} grid={false} ariaLabel={`Boule unité, droite M et droite L = 1 pour beta = ${etat.beta.toFixed(2)}.`}>
        <Partie montre={montre} cles="boule droite eventail"><Poly points={contour} fill={OBJET} stroke={OBJET} width={2.2} opacity={0.18} /></Partie>
        <Partie montre={montre} cles="M droite"><Segment a={mul(u, -4)} b={mul(u, 4)} color={AIDE} width={2} /><Nom montre={montre} cle="M" x={-1.9 * u[0]} y={-1.9 * u[1]} dy={-9} dx={4} text="M" color={AIDE} size={18} /></Partie>
        {jeu && <Partie montre={montre} cles="eventail droite"><Poly points={[m, droite(bas)[0], droite(haut)[0]]} fill={RESULTAT} opacity={0.14} /><Poly points={[m, droite(bas)[1], droite(haut)[1]]} fill={RESULTAT} opacity={0.14} /></Partie>}
        <Partie montre={montre} cles="droite">
          <Segment a={add(m, v, -4)} b={add(m, v, 4)} color={ok ? RESULTAT : FAUX} width={2.6} />
          <Nom montre={montre} cle="droite" x={m[0] + v[0] * 0.95} y={m[1] + v[1] * 0.95} dx={9} dy={4} text="L = 1" color={ok ? RESULTAT : FAUX} />
        </Partie>
        <Nom montre={montre} cle="boule" x={0} y={etat.boule === 'etoile' ? -1.22 : -0.42} anchor="middle" text={etat.boule === 'etoile' ? '« boule » creusée' : 'boule unité'} color={OBJET} />
        <DragOnCurve curve={(t) => m1({ ...etat, angle: t })} s={etat.angle} range={[-1.2, 1.4]} onChange={(angle) => change({ ...etat, angle })} name="Direction de M" color={AIDE} label="m₁" step={0.02} />
      </Plot>
      <Graphe x={[-2, 2]} y={[-0.6, 1]} hauteur={74} titre="valeurs de β = L(x₁)" gradue={[[-1, '−1'], [0, '0'], [1, '1']]} label={possible(etat) ? `Valeurs admissibles de beta entre ${bas.toFixed(2)} et ${haut.toFixed(2)}.` : 'Aucune valeur admissible de beta.'}>
        <Partie montre={montre} cles="eventail">
          {possible(etat) ? <Curve points={[[Math.min(bas, haut) - 0.02, 0], [Math.max(bas, haut) + 0.02, 0]]} color={RESULTAT} width={9} /> : <Nom montre={montre} cle="eventail" x={2} y={0.35} dx={-6} anchor="end" text="aucune ne convient" color={FAUX} />}
        </Partie>
        <Dot x={etat.beta} y={0} r={7} color={ok ? RESULTAT : REPERE} />
      </Graphe>
    </Pile>
  );
}

const entre = (e: Etat) => (unique(e) ? `un seul choix : $\\beta=${nb((iv(e).bas + iv(e).haut) / 2)}$` : `$\\beta$ entre $${nb(iv(e).bas)}$ et $${nb(iv(e).haut)}$`);
const RATE = 'toute droite passant par $m_1$ entre dans la « boule »';

export default definir<Etat>({
  titre: 'une droite qui frôle la boule',
  portee: 'On est dans le plan : une seule direction $x_1$ à ajouter à $M$, donc une seule étape. Le lemme de Zorn n’apparaît que lorsqu’il faut recommencer une infinité de fois.',
  situations: [
    { id: 'ronde', nom: 'Norme euclidienne', etat: { boule: 'ronde', angle: 0.45, beta: 0 }, voir: 'La boule est ronde : une seule droite la frôle en $m_1$, la tangente. Le prolongement est unique ici.' },
    { id: 'coin', nom: 'Norme à coins', etat: { boule: 'losange', angle: 0, beta: 0.5 }, voir: 'Au coin de la boule $|x|+|y|\\le1$, tout un éventail de droites convient : le prolongement existe, il n’est pas unique.' },
    { id: 'depasse', nom: '$\\beta$ mal choisi', etat: { boule: 'ronde', angle: 0.45, beta: 1.1 }, voir: 'La droite rouge coupe la boule : $L$ y dépasse $1$ en des points de norme plus petite que $1$. Sa norme est plus grande que celle de $\\ell$.' },
    { id: 'creusee', nom: 'Sans inégalité triangulaire', etat: { boule: 'etoile', angle: 0.7, beta: 0 }, voir: 'Pour $(\\sqrt{|x|}+\\sqrt{|y|})^2$, la « boule » est creusée. En $m_1$, aucune droite ne passe sans y entrer.' },
  ],
  lectures: {
    'demonstration:hahn-banach': {
      'h-norme': { montre: 'boule', constat: (e) => si(e.boule !== 'etoile', undefined, `$\\|(1,0)+(0,1)\\|=${nb(norme('etoile', [1, 1]))}$, plus que $1+1$ : l’inégalité triangulaire est fausse`), voir: 'Une boule de norme est convexe : c’est l’inégalité triangulaire.' },
      'h-M': { montre: 'M', constat: () => vrai('$M$ est une droite passant par $0$') },
      'h-ell': { montre: 'M', constat: () => vrai('$\\ell(m_1)=1=\\|m_1\\|$, donc $c=1$'), horsFigure: 'Dans le plan, toute forme linéaire est continue. Pour en trouver une sans borne $c$, il faut un espace de dimension infinie.' },
      'r-suffit': { montre: 'M droite', constat: () => vrai('sur $M$, $L$ et $\\ell$ ont les mêmes valeurs') },
      'e-soit': { montre: 'M', constat: () => vrai('$N=M$ et $x_1$ est perpendiculaire à $M$') },
      'e-ineg': { montre: 'boule', constat: (e) => si(e.boule !== 'etoile', undefined, 'elle repose sur l’inégalité triangulaire, fausse ici') },
      'e-beta': { montre: 'eventail', constat: (e) => si(possible(e), entre(e), 'l’intervalle est vide'), voir: 'Le segment orange, en bas, contient toutes les valeurs permises.' },
      'e-prolonge': { montre: 'droite boule', constat: (e) => si(possible(e), admis(e) ? 'la droite $L=1$ reste hors de la boule' : `vrai avec un bon $\\beta$ ; $\\beta=${nb(e.beta)}$, affiché ici, n’en est pas un`, RATE), voir: '$|L|\\le\\|\\cdot\\|$ veut dire : la droite $L=1$ n’entre pas dans la boule.' },
      'z-ordre': { horsFigure: 'Dans le plan, la chaîne des prolongements n’a que deux étages : $M$, puis tout le plan. Le caractère inductif ne se voit pas ici.' },
      'z-max': { constat: (e) => vrai(possible(e) ? 'le prolongement au plan entier' : 'ici c’est $(M,\\ell)$ lui-même : rien ne se prolonge'), horsFigure: 'Le lemme de Zorn remplace une infinité d’étapes ; ici une seule suffit.' },
      'z-total': { montre: 'droite', constat: (e) => si(possible(e), undefined, 'le prolongement maximal s’arrête à $M$') },
      existence: { montre: 'droite boule', constat: (e) => si(possible(e), entre(e), RATE) },
      fin: { montre: 'droite boule M', constat: (e) => si(possible(e), undefined, RATE) },
      'x-unique': { montre: 'eventail droite', constat: (e) => (possible(e) ? si(unique(e), 'unique ici, parce que la boule n’a pas de coin en $m_1$', `${entre(e)} : une infinité de choix`) : null) },
      'x-beta': { montre: 'droite eventail', constat: (e) => faux(possible(e) ? (admis(e) ? 'par exemple $\\beta=3$ ne convient pas : la droite traverserait la boule' : `$\\beta=${nb(e.beta)}$ ne convient pas : la droite traverse la boule`) : 'ici, aucun ne convient') },
    },
  },
  Figure,
  hasard: (r, e) => (e.boule === 'etoile' ? { ...e, angle: 0.3 + 0.95 * r(), beta: -1 + 2 * r() } : e.boule === 'losange' ? { ...e, beta: -0.95 + 1.9 * r() } : { ...e, angle: -1 + 2.2 * r(), beta: admis(e) ? 0 : (r() < 0.5 ? -1 : 1) * (0.4 + r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Choix de $\beta$" value={etat.beta} min={-1.9} max={1.9} step={0.05} onChange={(beta) => change({ ...etat, beta })} />
      <Regle label="Direction de $M$" value={etat.angle} min={-1.2} max={1.4} step={0.02} onChange={(angle) => change({ ...etat, angle })} />
    </>
  ),
});
