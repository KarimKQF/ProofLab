/**
 * Extraire une sous-suite faiblement convergente : u_n = a + e_n, lue par une forme linéaire.
 * Dans ℓ², toute forme finit par ne plus voir e_n. Dans ℓ¹, quelle que soit la sous-suite
 * choisie, une suite bornée de signes alternés la fait osciller sans fin.
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Barres, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { esp: 'l2' | 'l1'; n: number; pas: number }
const N = 24;
const a = (k: number) => (k === 1 ? 0.5 : k === 2 ? -0.35 : k === 3 ? 0.2 : 0);
/** Forme testée : y_k = 1/√k·… dans ℓ² ; signes alternés le long de la sous-suite n_j = j·pas dans ℓ^∞. */
const y = (e: Etat, k: number) => (e.esp === 'l2' ? 1 / k ** 0.75 : k % e.pas === 0 ? ((k / e.pas) % 2 ? 1 : -1) : 0);
const terme = (n: number, k: number) => a(k) + (k === n ? 1 : 0);
const lue = (e: Etat, n: number) => [1, 2, 3].reduce((s, k) => s + a(k) * y(e, k), 0) + y(e, n);
const limite = (e: Etat) => [1, 2, 3].reduce((s, k) => s + a(k) * y(e, k), 0);
const rangs = (e: Etat) => Array.from({ length: Math.floor(N / e.pas) }, (_, j) => (j + 1) * e.pas);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const ks = Array.from({ length: N }, (_, i) => i + 1);
  const ok = etat.esp === 'l2';
  const r = rangs(etat);
  const nn = r[Math.min(r.length, etat.n) - 1]!;
  const grad = [[1, '1'], [6, '6'], [12, '12'], [18, '18'], [24, '24']] as const;
  return (
    <Pile>
      <Graphe x={[0.3, N + 0.7]} y={[-0.6, 1.75]} hauteur={138} titre={`uₙ = a + eₙ, pour n = ${nn}`} gradue={grad} label={`Coordonnées du terme de rang ${nn}.`}>
        <Partie montre={montre} cles="suite"><Barres v={ks.map((k) => terme(nn, k))} color={(i) => (i + 1 === nn ? OBJET : AIDE)} /></Partie>
      </Graphe>
      <Graphe x={[0.3, N + 0.7]} y={[-1.2, 1.75]} hauteur={142} titre={ok ? 'une forme y de ℓ²' : 'une forme y bornée, adaptée à la sous-suite'} gradue={grad} label="Coordonnées de la forme linéaire.">
        <Partie montre={montre} cles="forme"><Barres v={ks.map((k) => y(etat, k))} color={REPERE} opacity={(i) => (i + 1 === nn ? 1 : 0.55)} /></Partie>
      </Graphe>
      <Graphe x={[0.3, N + 0.7]} y={[-1.2, 1.95]} hauteur={170} titre="valeurs y(uₙ) le long de la sous-suite" gradue={grad} label="Valeurs de la forme sur la sous-suite.">
        <Partie montre={montre} cles="valeurs">
          <Segment a={[0.3, limite(etat)]} b={[N + 0.7, limite(etat)]} color={ok ? RESULTAT : 'var(--line-strong)'} width={1.6} dash="6 4" />
          {ok && <Nom montre={montre} cle="valeurs" x={N + 0.7} y={limite(etat)} dx={-5} dy={19} anchor="end" text="y(a)" color={RESULTAT} />}
          <Curve points={r.map((n): P2 => [n, lue(etat, n)])} color={ok ? OBJET : FAUX} width={1.2} />
          {r.map((n) => <Dot key={n} x={n} y={lue(etat, n)} r={n === nn ? 6.5 : 4} color={ok ? OBJET : FAUX} />)}
        </Partie>
      </Graphe>
    </Pile>
  );
}

export default definir<Etat>({
  titre: 'une bosse qui s’en va, vue par une forme linéaire',
  portee: 'On suit une seule suite et une seule forme à la fois. La convergence faible demande toutes les formes.',
  situations: [
    { id: 'l2', nom: '$E=\\ell^2$, réflexif', etat: { esp: 'l2', n: 6, pas: 1 }, voir: 'La bosse $e_n$ part à droite, là où $y$ devient petite : $y(u_n)$ tend vers $y(a)$. La limite faible est $a$, sans que la distance à $a$ diminue.' },
    { id: 'l1', nom: '$E=\\ell^1$, non réflexif', etat: { esp: 'l1', n: 5, pas: 2 }, voir: 'Les formes sur $\\ell^1$ sont toutes les suites bornées. Choisis la sous-suite que tu veux : une forme aux signes alternés la fait osciller.' },
  ],
  lectures: {
    'demonstration:extraction-reflexive': {
      'h-banach': { constat: () => vrai() },
      'h-reflexif': { constat: (e) => si(e.esp === 'l2', undefined, '$(\\ell^1)\'\'=(\\ell^\\infty)\'$ est strictement plus grand que $\\ell^1$') },
      'h-bornee': { montre: 'suite', constat: (e) => vrai(`$\\|u_n\\|\\le${e.esp === 'l2' ? nb(Math.sqrt(0.4125) + 1) : nb(2.05)}$`) },
      isom: { constat: (e) => si(e.esp === 'l2', undefined, '$J$ garde les normes, mais n’est pas surjective') },
      ba: { constat: () => vrai('vrai dans le bidual de tout espace de Banach'), voir: 'La figure ne montre pas une topologie ; elle montre ce qu’on en tire.' },
      homeo: { constat: (e) => si(e.esp === 'l2', undefined, '$J(E)$ n’est pas tout $E\'\'$') },
      'bE-compact': { montre: 'valeurs', constat: (e) => si(e.esp === 'l2', undefined, 'sinon, $(e_n)$ aurait une sous-suite faiblement convergente') },
      es: { montre: 'valeurs suite', constat: (e) => si(e.esp === 'l2', undefined, 'la suite $(e_n)$ n’en a aucune') },
      fin: { montre: 'valeurs', constat: (e) => si(e.esp === 'l2', `ici toute la suite converge faiblement vers $a$ : $y(u_n)-y(a)=${nb(y(e, rangs(e)[Math.min(rangs(e).length, e.n) - 1]!))}$`, 'pour chaque sous-suite, une forme bornée oscille entre deux valeurs'), voir: 'Avance dans la sous-suite, puis change le pas : dans $\\ell^1$, la forme s’adapte toujours.' },
      'x-forte': { montre: 'suite', constat: () => faux('$\\|u_n-u_m\\|$ ne diminue pas : $\\sqrt2$ dans $\\ell^2$, $2$ dans $\\ell^1$') },
      'x-direct': { horsFigure: 'Compacité et extraction de suites sont deux choses différentes dans une topologie sans distance : c’est le théorème d’Eberlein–Šmulian qui les relie. Aucune suite dessinée ne montre cet écart.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(8 * r()), pas: 1 + Math.floor(3 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang dans la sous-suite" value={etat.n} min={1} max={Math.floor(N / etat.pas)} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="Pas de la sous-suite" value={etat.pas} min={1} max={4} step={1} format={(x) => String(x)} onChange={(pas) => change({ ...etat, pas, n: Math.min(etat.n, Math.floor(N / pas)) })} />
    </>
  ),
});
