/**
 * La condition μ ≥ |J| est la positivité de A = ½(μ + J·τ). En relief : le cône μ = |J| et le point
 * (J, μ). En dessous : les valeurs propres de A dans le plan complexe. Elles sont aux bouts d'un
 * diamètre du cercle de centre μ/2 et de rayon |J|/2 : horizontal si τ anticommute avec les
 * vecteurs, vertical si τ = 1.
 */
import { Circle, Dot, f2, Fenetre, Poly, Segment } from '@/atlas-interactif/kit2d';
import { Arrow3, Patch3, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { Cone3 } from '../bord';
import { AxesComplexes, Nom, Pile } from '../communs';
import { nb, type V3 } from '../geometrie';
import { AIDE, FAUX, Graphe, GRIS, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si, vrai } from '../types';

interface Etat { m: number; j: number; th: number; anti: boolean }

const E = 0.62;
const Z0 = -0.85;
const petite = (e: Etat) => (e.m - e.j) / 2;
const grande = (e: Etat) => (e.m + e.j) / 2;
/** τ = 1 et J ≠ 0 : A n'est plus auto-adjoint. */
const casse = (e: Etat) => !e.anti && e.j > 1e-9;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { m, j, th, anti } = etat;
  const pt = (r: number, z: number): V3 => [E * r * Math.cos(th), E * r * Math.sin(th), E * z + Z0];
  const ok = !casse(etat) && m >= j;
  const vif = ok ? RESULTAT : FAUX;
  const [c, r] = [m / 2, j / 2];
  return (
    <Pile>
      <Toile label={`Cône μ = |J| et point (J, μ), avec μ = ${f2(m)} et |J| = ${f2(j)}.`} camera={[3, -2.8, 1.6]} labels={[nom('p', pt(j, m), `μ = ${f2(m)}`, vif), nom('j', pt(j + 0.15, 0), j > 0.25 ? `|J| = ${f2(j)}` : 'J = 0', OBJET), nom('c', [-1.62, 0.2, E * 2.62 + Z0], 'μ = |J|', REPERE)]}>
        <Cone3 h={2.6} e={E} z0={Z0} color={REPERE} opacity={net(montre, 'cone') ? 0.26 : 0.1} />
        <Patch3 c={[0, 0, Z0]} a={[1, 0, 0]} b={[0, 1, 0]} s={1.62} color={GRIS} opacity={0.07} trait={0.6} />
        <Segment3 a={[0, 0, Z0 - 0.5]} b={[0, 0, E * 2.9 + Z0]} color={encre} width={1} />
        {j > 0.02 && <Arrow3 a={pt(0, 0)} b={pt(j, 0)} color={OBJET} width={1.8} />}
        <Segment3 a={pt(j, 0)} b={pt(j, Math.min(m, j))} color={encre} width={1} dashed />
        {anti && Math.abs(m - j) > 0.02 && <Segment3 a={pt(j, j)} b={pt(j, m)} color={vif} width={3.2} />}
        <Point3 p={pt(j, j)} color={REPERE} size={0.045} />
        <Point3 p={pt(j, m)} color={vif} size={0.075} />
      </Toile>
      <Graphe x={[-1.55, 3.05]} y={[-1.42, 1.72]} hauteur={423} titre="valeurs propres de A, dans le plan complexe" gradue={[[-1, '−1'], [1, '1'], [2, '2'], [3, '3']]} base={0} label="Valeurs propres de A dans le plan complexe.">
        <Fenetre domain={[-1.55, 3.05, -1.42, 1.72]}>
          <Partie montre={montre} cles="valeurs"><Poly points={[[-1.55, -1.42], [0, -1.42], [0, 1.72], [-1.55, 1.72]]} fill={FAUX} opacity={0.11} /></Partie>
        </Fenetre>
        <AxesComplexes x={[-1.55, 3.05]} y={[-1.42, 1.72]} />
        <Partie montre={montre} cles="cercle valeurs">
          {j > 0.02 && <Circle c={[c, 0]} r={r} color={GRIS} width={1.4} />}
          {anti ? <Segment a={[c - r, 0]} b={[c + r, 0]} color={OBJET} width={3.4} /> : <Segment a={[c, -r]} b={[c, r]} color={FAUX} width={3.4} />}
          <Dot x={c} y={0} r={4} color={AIDE} />
          <Nom montre={montre} cle="cercle valeurs" x={c} y={anti ? 0 : r} dy={anti ? 42 : -13} anchor="middle" text={anti ? `μ/2 = ${f2(c)}` : `μ/2 + i|J|/2`} color={anti ? AIDE : FAUX} size={15.5} />
        </Partie>
        <Partie montre={montre} cles="valeurs">
          {(anti ? [[c - r, 0], [c + r, 0]] : [[c, -r], [c, r]]).map(([x, y], i) => <Dot key={i} x={x!} y={y!} r={7} color={!anti || x! < -1e-9 ? FAUX : RESULTAT} />)}
          {anti && <Nom montre={montre} cle="valeurs" x={c - r} y={0} dy={-15} dx={j < 0.7 ? -10 : 0} anchor={j < 0.7 ? 'end' : 'middle'} text={f2(petite(etat))} color={vif} />}
          {anti && <Nom montre={montre} cle="valeurs" x={c + r} y={0} dy={-15} dx={j < 0.7 ? 10 : 0} anchor={j < 0.7 ? 'start' : 'middle'} text={f2(grande(etat))} color={RESULTAT} />}
        </Partie>
      </Graphe>
    </Pile>
  );
}

const imag = (e: Etat) => `les valeurs propres de $J\\cdot$ sont $\\pm${nb(e.j)}\\,i$`;
export default definir<Etat>({
  titre: 'dans le cône, ou dehors',
  portee: 'Les vecteurs $J$ sont pris dans un plan, pour voir le cône $\\mu=|J|$. Les valeurs propres dépendent seulement de $\\mu$ et de $|J|$.',
  situations: [
    { id: 'dedans', nom: '$\\mu>|J|$', etat: { m: 2.1, j: 1.4, th: -0.5, anti: true }, voir: 'Le point est dans le cône. Le segment orange mesure $\\mu-|J|$, le double de la plus petite valeur propre.' },
    { id: 'dehors', nom: '$0<\\mu<|J|$', etat: { m: 0.8, j: 1.6, th: -0.5, anti: true }, voir: '$\\mu$ est positif, mais le point est hors du cône : une valeur propre passe du côté négatif.' },
    { id: 'un', nom: '$\\tau=1$', etat: { m: 2.1, j: 1.4, th: -0.5, anti: false }, voir: 'Le diamètre a basculé : les valeurs propres quittent la droite réelle, et « $A\\ge0$ » n’a plus de sens.' },
  ],
  lectures: {
    'donnees-initiales.intermediaire': {
      'h-tau': { montre: 'cercle', constat: (e) => si(e.anti, undefined, '$\\tau=1$ commute avec les vecteurs') },
      'h-A': { montre: 'cone', constat: (e) => vrai(`$\\mu=${nb(e.m)}$, $|J|=${nb(e.j)}$`) },
      adj: { montre: 'cercle', constat: (e) => si(!casse(e), undefined, '$(J\\cdot)^*=-J\\cdot$') },
      carre: { montre: 'cercle', constat: (e) => si(!casse(e), `$|J|^2=${nb(e.j ** 2)}$`, `$(J\\cdot)^2=-|J|^2=${nb(-(e.j ** 2))}$`) },
      spectre: { montre: 'cercle', constat: (e) => si(!casse(e), e.j > 1e-9 ? `$\\pm${nb(e.j)}$` : 'ici $J=0$', imag(e)), voir: 'Le diamètre du cercle va d’une valeur propre à l’autre. Est-il couché sur la droite réelle ?' },
      vpA: { montre: 'valeurs', constat: (e) => si(!casse(e), `$${nb(petite(e))}$ et $${nb(grande(e))}$`, `ce sont $${nb(e.m / 2)}\\pm${nb(e.j / 2)}\\,i$`) },
      valeur: { montre: 'valeurs', constat: (e) => si(!casse(e), undefined, 'sans l’anticommutation, les valeurs propres ne sont pas réelles'), voir: 'À calculer toi-même : la figure donne la règle, pas ces deux nombres.' },
      fin: { montre: 'cone valeurs', constat: (e) => si(!casse(e), e.m >= e.j ? 'le point est dans le cône, et les deux valeurs propres sont positives' : 'le point est hors du cône, et une valeur propre est négative', '$A$ n’est plus auto-adjoint'), voir: 'Fais traverser le cône au point : une valeur propre change de signe au même moment.' },
      'x-moins': { montre: 'cercle', constat: (e) => (e.anti && e.j > 1e-9 ? faux(`c’est $+${nb(e.j ** 2)}$`) : vrai(e.anti ? 'ici $J=0$' : 'avec $\\tau=1$ seulement')) },
      'x-mu': { montre: 'cone valeurs', constat: (e) => (e.anti && e.m >= 0 && e.m < e.j ? faux(`$\\mu=${nb(e.m)}\\ge0$, et pourtant une valeur propre vaut $${nb(petite(e))}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => {
    const j = 0.7 + r();
    const dedans = e.m >= e.j;
    return { ...e, j, th: 2 * Math.PI * r(), m: dedans ? j + 0.2 + 0.6 * r() : j * (0.15 + 0.65 * r()) };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\mu$" value={etat.m} min={-0.6} max={2.6} step={0.05} onChange={(m) => change({ ...etat, m })} />
      <Regle label="$|J|$" value={etat.j} min={0} max={2.4} step={0.05} onChange={(j) => change({ ...etat, j })} />
      <Regle label="Direction de $J$" value={etat.th} min={-3.14} max={3.14} step={0.05} onChange={(th) => change({ ...etat, th })} />
    </>
  ),
});
