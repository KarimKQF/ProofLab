/**
 * Dériver sous l'intégrale : la dominante |x u(x)| doit avoir une aire finie. Quand u décroît vite,
 * û est lisse. Pour u(x) = 1/(1+x²), l'aire est infinie et û(ξ) = √(π/2)·e^{−|ξ|} a un coin en 0.
 */
import { Curve, Dot, f2, type P2 } from '@/atlas-interactif/kit2d';
import { Aire, courbe, Nom, Pile } from '../communs';
import { complexe } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, Legende, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { definir, faux, si, vrai } from '../types';

interface Etat { rapide: boolean; xi: number; h: number; s: number }
const L = 9;
const u = (e: Etat, x: number) => (e.rapide ? Math.exp((-x * x) / (2 * e.s * e.s)) : 1 / (1 + x * x));
const hat = (e: Etat, k: number) => (e.rapide ? e.s * Math.exp((-e.s * e.s * k * k) / 2) : Math.sqrt(Math.PI / 2) * Math.exp(-Math.abs(k)));
const pente = (e: Etat, h: number) => (hat(e, e.xi + h) - hat(e, e.xi)) / h;
const derivee = (e: Etat, k: number) => -e.s * e.s * k * hat(e, k);
const essai = (e: Etat) => (Math.abs(e.xi) < 0.25 ? 1 : e.xi);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { rapide, xi, h } = etat;
  const vif = rapide ? AIDE : FAUX;
  const dominante = courbe((x) => Math.abs(x) * u(etat, x), -L, L, 360);
  const quotient = courbe((x) => (Math.abs(2 * Math.sin((x * h) / 2)) / h) * u(etat, x), -L, L, 360);
  const y0 = hat(etat, xi);
  const corde = (k: number): P2[] => { const m = pente(etat, k); const g = Math.sign(k); return [[xi - 0.25 * g, y0 - 0.25 * g * m], [xi + 1.7 * g, y0 + 1.7 * g * m]]; };
  return (
    <Pile>
      <Graphe x={[-L, L]} y={[-0.13, 1.12]} hauteur={178} titre={`la dominante |x u(x)|, et le quotient pour h = ${f2(h)}`} gradue={[[-8, '−8'], [-4, '−4'], [0, '0'], [4, '4'], [8, '8']]} label="Dominante et quotient différentiel, en fonction de x.">
        <Partie montre={montre} cles="dominante"><Aire points={dominante} color={vif} opacity={0.24} /><Curve points={dominante} color={vif} width={2.4} /></Partie>
        <Partie montre={montre} cles="quotient"><Curve points={quotient} color={RESULTAT} width={2} /></Partie>
      </Graphe>
      <Graphe x={[-4, 4]} y={[-0.26, 2]} hauteur={226} titre="û, et ses cordes à droite et à gauche de ξ" gradue={[[-3, '−3'], [0, '0'], [3, '3']]} label={`Transformée de Fourier au voisinage de ${xi.toFixed(2)}.`}>
        <Partie montre={montre} cles="chapeau"><Curve points={courbe((k) => hat(etat, k), -4, 4, 400)} color={OBJET} width={2.8} /></Partie>
        <Partie montre={montre} cles="cordes">
          <Curve points={corde(h)} color={RESULTAT} width={2.2} /><Curve points={corde(-h)} color={REPERE} width={2.2} />
          {[h, -h].map((k) => <Dot key={k} x={xi + k} y={hat(etat, xi + k)} r={4.5} color={k > 0 ? RESULTAT : REPERE} />)}
        </Partie>
        <Dot x={xi} y={y0} r={6} color="var(--text)" />
        <Nom montre={montre} cle="chapeau cordes" x={xi} y={0} dy={-8} anchor="middle" text="ξ" color="var(--text-2)" size={15.5} />
      </Graphe>
      <Legende montre={montre} items={[{ cle: 'cordes', nom: 'pente à droite', valeur: f2(pente(etat, h)), color: RESULTAT }, { cle: 'cordes g', nom: 'pente à gauche', valeur: f2(pente(etat, -h)), color: REPERE }]} />
    </Pile>
  );
}

const COIN = `en $0$, la pente de $\\hat u$ vaut $${nb(Math.sqrt(Math.PI / 2))}$ à gauche et $-${nb(Math.sqrt(Math.PI / 2))}$ à droite`;
export default definir<Etat>({
  titre: 'un coin quand la dominante est trop lourde',
  portee: 'Deux fonctions seulement : $e^{-x^2/2\\sigma^2}$, et $\\frac1{1+x^2}$ dont la transformée est connue.',
  situations: [
    { id: 'rapide', nom: '$u$ décroît vite', etat: { rapide: true, xi: 0.7, h: 0.8, s: 1 }, voir: 'La courbe orange reste sous la dominante, dont l’aire est finie. Réduis $h$ : les deux cordes de $\\hat u$ prennent la même pente.' },
    { id: 'coin', nom: '$u=\\frac1{1+x^2}$', etat: { rapide: false, xi: 0, h: 0.6, s: 1 }, voir: 'La dominante ne décroît que comme $\\frac1{|x|}$ : son aire est infinie. En $0$, $\\hat u$ a un coin, et les deux cordes ne s’alignent jamais.' },
  ],
  lectures: {
    'plancherel.facile:variante': {
      'h-u': { montre: 'dominante', constat: (e) => si(e.rapide, undefined, '$\\frac1{1+x^2}$ décroît trop lentement') },
      'd-fourier': { constat: () => vrai() },
      's-xu': { montre: 'dominante', constat: (e) => si(e.rapide, `$\\int|x\\,u(x)|\\,dx=${nb(2 * e.s * e.s)}$`, '$\\int_{-X}^{X}|x\\,u(x)|\\,dx=\\ln(1+X^2)$ grandit sans limite') },
      's-dom': { montre: 'dominante quotient', constat: () => vrai(), voir: 'La dominante ne dépend pas de $\\xi$ : elle majore le quotient orange pour tout $h$.', horsFigure: 'L’égalité reste vraie pour $u(x)=\\frac1{1+x^2}$. Ce qui manque alors, c’est l’intégrabilité : l’aire sous la dominante est infinie.' },
      's-der': { montre: 'cordes quotient', constat: (e) => si(e.rapide, `cordes : $${nb(pente(e, e.h))}$ et $${nb(pente(e, -e.h))}$ ; dérivée : $${nb(derivee(e, e.xi))}$`, COIN), voir: 'Réduis $h$ : les deux pentes se rejoignent-elles ?' },
      res: { montre: 'cordes chapeau', constat: (e) => si(e.rapide, undefined, COIN) },
      fin: { montre: 'chapeau', constat: (e) => si(e.rapide, undefined, COIN) },
      'x-signe': { constat: (e) => { if (!e.rapide) return null; const v = derivee(e, essai(e)); return faux(`pour $\\xi=${nb(essai(e))}$ : à gauche $${complexe([0, v])}$, à droite $${complexe([0, -v])}$`); } },
      'x-pareil': { montre: 'cordes', constat: (e) => (e.rapide ? faux(`pour $\\xi=${nb(essai(e))}$ : à gauche $${nb(derivee(e, essai(e)))}$, à droite $${complexe([0, essai(e) * hat(e, essai(e))])}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, xi: e.rapide ? (r() < 0.5 ? -1 : 1) * (0.4 + 1.4 * r()) : 0, h: 0.2 + 1.1 * r(), s: e.rapide ? 0.75 + 0.55 * r() : 1 }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\xi$" value={etat.xi} min={-2.5} max={2.5} step={0.05} onChange={(xi) => change({ ...etat, xi })} />
      <Regle label="Écart $h$" value={etat.h} min={0.04} max={1.5} step={0.02} onChange={(h) => change({ ...etat, h })} />
    </>
  ),
});
