/**
 * Lemme d'Ehrling, mode par mode. Pour v = √2·sin(kπx), les trois normes valent k, 1 et 1/k (à
 * un facteur près) : l'inégalité devient 1 ≤ εk + C/k. Vraie pour chaque mode, elle l'est pour
 * toute somme, par l'inégalité triangulaire dans ℓ².
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { MathText } from '@/components/Math';

type Cas = 'compact' | 'identite' | 'nulle';
interface Etat { cas: Cas; eps: number; C: number; k: number }
const w0 = (e: Etat, k: number) => (e.cas === 'identite' ? 1 : k);
const w1 = (e: Etat, k: number) => (e.cas === 'nulle' ? 0 : 1 / k);
const membre = (e: Etat, k: number) => e.eps * w0(e, k) + e.C * w1(e, k);
const KS = Array.from({ length: 30 }, (_, i) => i + 1);
/** Plus petite constante C_ε qui convient à tous les modes, quand elle existe. */
const besoin = (e: Etat) => Math.max(...Array.from({ length: 400 }, (_, i) => (i + 1) * (1 - e.eps * (i + 1))));
/** Mode choisi par la preuve : celui qui contredit l'inégalité avec la constante n. */
const mode = (e: Etat, n: number) => (e.cas === 'identite' ? Math.floor(n / (1 - e.eps)) + 1 : 1);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { k } = etat;
  const max = 2.4;
  return (
    <Pile>
      <Graphe x={[0, 1]} y={[-1.75, 2.5]} hauteur={124} titre={`mode k = ${k}`} label={`Fonction sinus de mode ${k}.`}>
        <Partie montre={montre} cles="mode"><Curve points={courbe((x) => Math.SQRT2 * Math.sin(k * Math.PI * x), 0, 1, 500)} color={OBJET} width={2.2} /></Partie>
      </Graphe>
      <Graphe x={[0, 31]} y={[-0.3, max * 1.2]} hauteur={268} titre="ce que donne le second membre, mode par mode" gradue={[[1, 'k = 1'], [10, '10'], [20, '20'], [30, '30']]} label={`Second membre de l'inégalité pour epsilon = ${etat.eps} et C = ${etat.C}.`}>
        <Partie montre={montre} cles="niveau"><Segment a={[0, 1]} b={[31, 1]} color={RESULTAT} width={2.2} /><Nom montre={montre} cle="niveau" x={31} y={1} dx={-5} dy={-8} anchor="end" text="norme X : 1" color={RESULTAT} /></Partie>
        <Partie montre={montre} cles="forts"><Curve points={courbe((x) => etat.eps * w0(etat, x), 0.3, 31).filter(([, y]) => y <= max) as P2[]} color={AIDE} width={1.6} dash="6 4" /></Partie>
        <Partie montre={montre} cles="faibles"><Curve points={courbe((x) => etat.C * w1(etat, x), 0.3, 31).filter(([, y]) => y <= max) as P2[]} color={REPERE} width={1.6} dash="6 4" /></Partie>
        <Partie montre={montre} cles="somme niveau">
          {KS.map((j) => { const v = membre(etat, j); return <Dot key={j} x={j} y={Math.min(max - 0.04, v)} r={j === k ? 7 : 4.4} color={v >= 1 - 1e-9 ? OBJET : FAUX} />; })}
        </Partie>
      </Graphe>
      <p className="flex flex-wrap justify-center gap-x-4 text-[13px] text-text-2"><span style={{ color: AIDE }}><MathText text="ε · norme X₀" /></span><span style={{ color: REPERE }}><MathText text="C · norme X₁" /></span><span>point rouge : l’inégalité est fausse</span></p>
    </Pile>
  );
}

const ABS = (e: Etat) => e.cas !== 'compact';
export default definir<Etat>({
  titre: 'trois normes sur des sinus',
  portee: 'Les fonctions sont des sommes de sinus, et les normes sont calculées sur leurs coefficients. On voit les $30$ premiers modes.',
  situations: [
    { id: 'compact', nom: 'Injection compacte', etat: { cas: 'compact', eps: 0.06, C: 4.5, k: 6 }, voir: 'Les petits modes sont tenus par la norme de $X_1$, les grands par celle de $X_0$. Entre les deux, il suffit de prendre $C$ assez grand.' },
    { id: 'identite', nom: 'Injection non compacte', etat: { cas: 'identite', eps: 0.5, C: 6, k: 20 }, voir: 'Avec $X_0=X$, la norme de $X_0$ ne grandit plus avec $k$. Pour chaque $C$, les modes assez grands contredisent l’inégalité.' },
    { id: 'nulle', nom: '$X\\to X_1$ non injective', etat: { cas: 'nulle', eps: 0.06, C: 6, k: 1 }, voir: 'L’application de $X$ dans $X_1$ est nulle : $C$ ne sert plus à rien. Le mode $k=1$ échoue toujours, dès que $\\varepsilon<1$.' },
  ],
  lectures: {
    'demonstration:aubin-lions': {
      'h-compacte': { montre: 'forts', constat: (e) => si(e.cas !== 'identite', undefined, '$X_0=X$ : l’injection est l’identité, elle n’est pas compacte') },
      'h-continue': { montre: 'faibles', constat: (e) => si(e.cas !== 'nulle', undefined, 'l’application est nulle : elle n’est pas injective') },
      abs: { montre: 'somme', constat: (e) => (ABS(e) ? vrai(`pour $n=5$, le mode $k=${mode(e, 5)}$ convient`) : faux('ici l’inégalité a lieu : la supposition ne tient pas')) },
      norm: { montre: 'mode', constat: (e) => (ABS(e) ? vrai() : null) },
      'borne-X': { montre: 'niveau', constat: (e) => (ABS(e) ? vrai('$C_0=1$') : null) },
      extr: { montre: 'mode', constat: (e) => (ABS(e) ? si(e.cas === 'nulle', 'la suite est constante : $v_n=\\sqrt2\\sin(\\pi x)$', 'les modes $v_n$ sont à distance $\\sqrt2$ les uns des autres') : null) },
      'x1-zero': { montre: 'faibles', constat: (e) => (ABS(e) ? vrai(e.cas === 'nulle' ? 'la norme dans $X_1$ est nulle' : `$\\|v_5\\|_{X_1}=${nb(1 / mode(e, 5), 3)}$`) : null) },
      'v-zero': { montre: 'mode', constat: (e) => (e.cas === 'nulle' ? faux('$v=\\sqrt2\\sin(\\pi x)$ n’est pas nulle, et son image dans $X_1$ l’est') : e.cas === 'identite' ? faux('il n’y a pas de limite $v$ dans $X$') : null) },
      minor: { montre: 'niveau', constat: (e) => (e.cas === 'nulle' ? vrai(`$\\|v\\|_X=1\\ge${nb(e.eps)}$`) : e.cas === 'identite' ? faux('il n’y a pas de limite $v$ dans $X$') : null) },
      contra: { montre: 'niveau', constat: (e) => (ABS(e) ? faux('rien ne se contredit') : null) },
      fin: { montre: 'somme niveau', constat: (e) => (e.cas === 'compact' ? vrai(`pour $\\varepsilon=${nb(e.eps)}$, il faut $C_\\varepsilon\\ge${nb(besoin(e))}$${e.C < besoin(e) - 1e-9 ? ' : celui qui est affiché est trop petit' : ''}`) : faux(e.cas === 'identite' ? `avec $C=${nb(e.C)}$, les modes $k>${nb(e.C / (1 - e.eps), 1)}$ échouent` : 'le mode $k=1$ échoue, quel que soit $C$')), voir: 'Règle $\\varepsilon$, puis cherche un $C$ sans point rouge.' },
      'x-strict': { horsFigure: 'Une inégalité stricte peut devenir une égalité à la limite : $\\varepsilon+\\frac1k>\\varepsilon$ pour tout $k$, et la limite est $\\varepsilon$.' },
      'x-X0': { montre: 'mode', constat: (e) => (e.cas === 'identite' ? faux('les modes sont à distance $\\sqrt2$ dans $X_0=X$') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, eps: e.cas === 'identite' ? 0.2 + 0.6 * r() : 0.03 + 0.2 * r(), C: 1 + 8 * r(), k: e.cas === 'nulle' ? 1 : 1 + Math.floor(29 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\varepsilon$" value={etat.eps} min={0.02} max={etat.cas === 'identite' ? 0.95 : 0.4} step={0.01} onChange={(eps) => change({ ...etat, eps })} />
      <Regle label="Constante $C$" value={etat.C} min={0} max={15} step={0.25} onChange={(C) => change({ ...etat, C })} />
      <Regle label="Mode $k$" value={etat.k} min={1} max={30} step={1} format={(x) => String(x)} onChange={(k) => change({ ...etat, k })} />
    </>
  ),
});
