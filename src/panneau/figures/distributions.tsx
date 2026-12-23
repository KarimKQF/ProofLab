/**
 * Dériver une distribution : on dérive la fonction test, pas l'objet. La bosse φ se promène ; on
 * compare −∫uφ' à ∫u'φ pour une fonction lisse, une fonction presque verticale, puis un saut.
 * Au saut, la dérivée prise presque partout est nulle et ne voit plus rien.
 */
import { Curve, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { nb } from '../geometrie';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, Legende, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { cas: 'lisse' | 'raide' | 'saut'; c: number; l: number; k: number }
/** Bosse lisse à support [c − l, c + l], de hauteur 1. */
const phi = (e: Etat, x: number, c = e.c) => { const s = (x - c) / e.l; return Math.abs(s) < 0.999 ? Math.exp(1 - 1 / (1 - s * s)) : 0; };
const dphi = (e: Etat, x: number) => { const s = (x - e.c) / e.l; return Math.abs(s) < 0.999 ? (phi(e, x) * (-2 * s)) / (1 - s * s) ** 2 / e.l : 0; };
const u = (e: Etat, x: number) => (e.cas === 'lisse' ? 0.9 * Math.sin(5 * x) : e.cas === 'raide' ? 0.5 * (1 + Math.tanh(e.k * x)) : x > 0 ? 1 : 0);
/** Dérivée de u, prise presque partout quand u saute. */
const du = (e: Etat, x: number) => (e.cas === 'lisse' ? 4.5 * Math.cos(5 * x) : e.cas === 'raide' ? (0.5 * e.k) / Math.cosh(e.k * x) ** 2 : 0);
const S = (e: Etat, c = e.c) => -integrale((x) => u(e, x) * dphi({ ...e, c }, x), c - e.l, c + e.l, 1500);
const classique = (e: Etat) => integrale((x) => du(e, x) * phi(e, x), e.c - e.l, e.c + e.l, 1500);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, c, l } = etat;
  const saut = cas === 'saut';
  const m = saut ? 1 : Math.max(0.6, ...courbe((x) => du(etat, x), -1, 1, 200).map((p) => p[1]));
  const X: [number, number] = [-1, 1];
  const support = (f: (x: number) => number): P2[] => courbe(f, Math.max(-1, c - l), Math.min(1, c + l), 260);
  return (
    <Pile>
      <Graphe x={X} y={[-1.1, 1.9]} hauteur={182} titre="u, et la fonction test φ" gradue={[[0, '0']]} label={`Fonction u et bosse centrée en ${c.toFixed(2)}.`}>
        {montre.has('suite') && [1, 2, 3].map((n) => <g key={n} opacity={0.25 + 0.2 * n}><Curve points={support((x) => phi(etat, x, c - 0.36 / n ** 1.4)).concat()} color={REPERE} width={1.3} dash="5 4" /></g>)}
        <Partie montre={montre} cles="u">
          {saut ? <><Segment a={[-1, 0]} b={[0, 0]} color={OBJET} width={2.6} /><Segment a={[0, 1]} b={[1, 1]} color={OBJET} width={2.6} /><Segment a={[0, 0]} b={[0, 1]} color={FAUX} width={2} dash="4 4" /></> : <Curve points={courbe((x) => u(etat, x), -1, 1, 400)} color={OBJET} width={2.5} />}
        </Partie>
        <Partie montre={montre} cles="test"><Aire points={support((x) => phi(etat, x))} color={REPERE} opacity={0.18} /><Curve points={support((x) => phi(etat, x))} color={REPERE} width={2.2} /><Nom montre={montre} cle="test" x={c} y={1} dy={-7} anchor="middle" text="φ" color={REPERE} size={18} /></Partie>
      </Graphe>
      <Graphe x={X} y={[-1.35, 2.1]} hauteur={164} titre="− u φ′ : la dérivée passe sur φ" label="Produit de u et de la dérivée de la fonction test.">
        <Partie montre={montre} cles="derivee"><Curve points={support((x) => 0.42 * l * -dphi(etat, x))} color={REPERE} width={1.8} dash="6 4" /></Partie>
        <Partie montre={montre} cles="gauche"><Aire points={support((x) => -0.42 * l * u(etat, x) * dphi(etat, x))} color={RESULTAT} opacity={0.42} /></Partie>
      </Graphe>
      <Graphe x={X} y={[-1.05, 1.7]} hauteur={146} titre={saut ? 'u′ φ : la dérivée presque partout est nulle' : 'u′ φ : la dérivée passe sur u'} label="Produit de la dérivée de u et de la fonction test.">
        <Partie montre={montre} cles="droite">
          <Curve points={courbe((x) => du(etat, x) / m, -1, 1, 400)} color={AIDE} width={1.8} dash="6 4" />
          <Aire points={support((x) => (du(etat, x) * phi(etat, x)) / m)} color={AIDE} opacity={0.42} />
          {saut && <><Segment a={[0, 0]} b={[0, 1.2]} color={FAUX} width={2.6} arrow /><Nom montre={montre} cle="droite" x={0} y={1.2} dx={9} dy={10} text="δ₀, invisible pour elle" color={FAUX} size={14.5} /></>}
        </Partie>
      </Graphe>
      <Legende montre={montre} items={[{ cle: 'gauche', nom: '$-\\int u\\varphi\'$', valeur: f2(S(etat)), color: RESULTAT }, { cle: 'droite', nom: '$\\int u\'\\varphi$', valeur: f2(classique(etat)), color: AIDE }]} />
    </Pile>
  );
}

const lisse = (e: Etat) => e.cas !== 'saut';
const egal = (e: Etat) => `$${nb(S(e), 3)}=${nb(classique(e), 3)}$`;
const ecart = (e: Etat) => (phi(e, 0) > 0.01 ? `$-\\int H\\varphi'=\\varphi(0)=${nb(phi(e, 0))}$, et $\\int0\\cdot\\varphi=0$` : 'cette $\\varphi$ ne touche pas le saut ; amène-la en $0$ et l’égalité tombe');
export default definir<Etat>({
  titre: 'faire passer la dérivée sur la fonction test',
  portee: 'Ici $\\Omega=]-1,1[$, $\\alpha=1$ et $T=T_u$. Une distribution générale n’est pas donnée par une fonction : on ne peut pas la dessiner.',
  situations: [
    { id: 'lisse', nom: '$u$ lisse', etat: { cas: 'lisse', c: 0.05, l: 0.48, k: 6 }, voir: 'Les deux aires ont des formes différentes et la même valeur : la dérivée est passée de $u$ à $\\varphi$, avec un signe.' },
    { id: 'raide', nom: 'Presque un saut', etat: { cas: 'raide', c: 0.1, l: 0.6, k: 14 }, voir: 'La pente se concentre en $0$. L’intégrale $\\int u\'\\varphi$ ne garde plus que la valeur de $\\varphi$ près de $0$.' },
    { id: 'saut', nom: '$u=H$, un saut', etat: { cas: 'saut', c: 0.1, l: 0.6, k: 14 }, voir: 'La dérivée prise presque partout est nulle, et pourtant $-\\int H\\varphi\'=\\varphi(0)$. La dérivée au sens des distributions voit le saut : c’est $\\delta_0$.' },
  ],
  lectures: {
    'demonstration:distributions': {
      'h-T': { montre: 'u test', constat: () => vrai('ici $T=T_u$, avec $u$ bornée'), horsFigure: 'Une forme linéaire non continue sur $\\mathcal D(\\Omega)$ ne s’écrit avec aucune formule : on ne peut pas la dessiner.' },
      'h-alpha': { montre: 'derivee', constat: () => vrai('ici $\\alpha=1$') },
      'd-S': { montre: 'gauche', constat: (e) => vrai(`$S(\\varphi)=${nb(S(e), 3)}$`), voir: 'L’aire orange : $\\varphi$ est dérivée, $u$ ne l’est pas.' },
      's-def': { montre: 'test derivee', constat: () => vrai('$\\varphi\'$ est lisse, et nulle hors du même segment') },
      's-lin': { montre: 'gauche', constat: () => vrai() },
      'c-soit': { montre: 'suite test', constat: () => vrai(), voir: 'En pointillés, des bosses de même forme qui glissent vers $\\varphi$, toutes dans un même segment.' },
      'c-der': { montre: 'suite derivee', constat: () => vrai('leurs dérivées glissent de la même façon') },
      'c-lim': { montre: 'suite gauche', constat: (e) => vrai(`$${nb(S(e, e.c - 0.3))}$, $${nb(S(e, e.c - 0.1))}$, $${nb(S(e, e.c - 0.03))}$, puis $${nb(S(e))}$ à la limite`) },
      's-dist': { montre: 'gauche', constat: () => vrai() },
      'r-u': { montre: 'u', constat: (e) => si(lisse(e), undefined, 'la fonction saute en $0$ : elle n’est pas de classe $C^1$'), horsFigure: 'Le théorème ne promet la dérivée classique que pour une fonction assez régulière ; la dérivée au sens des distributions, elle, existe toujours.' },
      'r-ipp': { montre: 'gauche droite', constat: (e) => si(lisse(e), egal(e), ecart(e)), voir: 'Compare les deux nombres sous la figure en déplaçant la bosse.' },
      'r-coherent': { montre: 'gauche droite', constat: (e) => si(lisse(e), egal(e), '$(T_H)\'=\\delta_0$, alors que $H\'=0$ presque partout') },
      fin: { montre: 'gauche droite', constat: (e) => vrai(lisse(e) ? egal(e) : 'la dérivée est bien une distribution, $\\delta_0$ ; $H$ n’est pas assez régulière pour la seconde partie') },
      'x-pp': { montre: 'droite gauche', constat: (e) => si(lisse(e), 'vrai pour cette fonction, qui n’a pas de saut', ecart(e)) },
      'x-borne': { montre: 'gauche test', constat: (e) => si(Math.abs(S(e)) <= 1, `$|S(\\varphi)|=${nb(Math.abs(S(e)))}\\le1$ pour cette bosse`, `$|S(\\varphi)|=${nb(Math.abs(S(e)))}$ et $\\|\\varphi\\|_\\infty=1$`) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, c: -0.3 + 0.6 * r(), l: 0.35 + 0.3 * r(), k: 5 + 20 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Centre de $\varphi$" value={etat.c} min={-0.6} max={0.6} step={0.02} onChange={(c) => change({ ...etat, c })} />
      <Regle label="Largeur de $\varphi$" value={etat.l} min={0.15} max={0.7} step={0.01} onChange={(l) => change({ ...etat, l })} />
      {etat.cas === 'raide' && <Regle label="Raideur de $u$ en $0$" value={etat.k} min={2} max={60} step={1} format={(x) => String(x)} onChange={(k) => change({ ...etat, k })} />}
    </>
  ),
});
