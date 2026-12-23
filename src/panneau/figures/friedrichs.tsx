/**
 * Fermer la forme ∫u'v' : une fonction de H¹₀ avec une pointe, approchée par des fonctions à
 * support compact, pente comprise. En face, deux cas où tout s'arrête : la forme u(0)², dont les
 * pics s'écrasent dans L² sans que la forme s'en aperçoive, et un domaine trop grand.
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, Barres, courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { cas: 'dirichlet' | 'valeur' | 'grand'; n: number }
const N = 800;
const xs = Array.from({ length: N + 1 }, (_, i) => i / N);
const tente = (x: number) => Math.min(x, 1 - x);
const pente = (x: number) => (x < 0.5 ? 1 : -1);
const eps = (n: number) => 0.45 / (n + 1);
/** (tente − ε)⁺, puis moyenne sur une fenêtre de largeur ε : support compact, pente continue. */
interface Approche { u: number[]; du: number[]; ecart: number; l2: number }
const approche = memo((n: number): Approche => {
  const e = eps(n);
  const w = 24;
  const brut = (x: number) => (x > e && x < 1 - e ? pente(x) : 0);
  // Moyenne de la pente contre un noyau en triangle de demi-largeur e/2.
  const du = xs.map((x) => { let s = 0; let p = 0; for (let j = -w; j <= w; j++) { const q = 1 - Math.abs(j) / (w + 1); s += q * brut(x + (j / w) * (e / 2)); p += q; } return s / p; });
  let a = 0;
  const u = du.map((v, i) => (i ? (a += (v + du[i - 1]!) / (2 * N)) : 0));
  const moy = (f: (i: number) => number) => Math.sqrt(xs.reduce((s, _, i) => s + f(i) ** 2, 0) / N);
  const l2 = moy((i) => u[i]! - tente(xs[i]!));
  return { u, du, l2, ecart: Math.hypot(l2, moy((i) => (Math.abs(xs[i]! - 0.5) < 1e-9 ? 0 : du[i]! - pente(xs[i]!)))) };
});

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, n } = etat;
  const A = approche(n);
  const X: [number, number] = [-0.03, 1.03];
  const G = [[0, '0'], [1, '1']] as const;
  const pts = (v: readonly number[]): P2[] => v.map((y, i): P2 => [xs[i]!, y]);
  if (cas === 'valeur') {
    const pic = (m: number): P2[] => [[0, 1], [1 / m, 0], [1, 0]];
    return (
      <Pile>
        <Graphe x={X} y={[-0.22, 1.6]} hauteur={214} titre={`uₙ(x) = (1 − nx)⁺, n = ${n}`} gradue={G} label={`Pic de largeur 1/${n}.`}>
          <Partie montre={montre} cles="suite">{[1, 2, 4, 8].filter((m) => m !== n).map((m) => <g key={m} opacity={0.3}><Curve points={pic(m)} color={OBJET} width={1.3} /></g>)}<Aire points={pic(n)} color={OBJET} opacity={0.16} /><Curve points={pic(n)} color={OBJET} width={2.6} /><Dot x={0} y={1} r={6.5} color={FAUX} /></Partie>
          <Nom montre={montre} cle="forme" x={0} y={1} dx={16} dy={-6} text="q(uₙ, uₙ) = uₙ(0)² = 1" color={FAUX} size={15} />
        </Graphe>
        <Graphe x={[0.4, 3.6]} y={[-0.3, 1.65]} hauteur={168} titre="ce que voient L² et la forme" label="Trois mesures du pic.">
          <Partie montre={montre} cles="l2"><Barres v={[1 / (3 * n)]} color={AIDE} /></Partie>
          <Partie montre={montre} cles="forme"><Barres v={[1]} k0={2} color={FAUX} /></Partie>
          <Partie montre={montre} cles="cauchy"><Barres v={[0]} k0={3} color={REPERE} /></Partie>
          {([[1, 'l2', '‖uₙ‖² dans L²'], [2, 'forme', 'q(uₙ, uₙ)'], [3, 'cauchy', 'q(uₙ − uₘ)']] as const).map(([k, c, t]) => <Nom key={k} montre={montre} cle={c} x={k} y={0} dy={20} anchor="middle" text={t} color="var(--text-2)" size={14.5} />)}
        </Graphe>
      </Pile>
    );
  }
  if (cas === 'grand') {
    return (
      <Pile>
        <Graphe x={X} y={[-0.25, 1.75]} hauteur={200} titre="u = x² et v = 1, qui ne s’annulent pas au bord" gradue={G} label="Fonctions x au carré et 1.">
          <Partie montre={montre} cles="suite"><Curve points={courbe((x) => x * x, 0, 1)} color={OBJET} width={2.6} /><Segment a={[0, 1]} b={[1, 1]} color={AIDE} width={2.6} /><Nom montre={montre} cle="suite" x={0.6} y={0.36} dx={10} dy={12} text="u" color={OBJET} size={18} /><Nom montre={montre} cle="suite" x={0.3} y={1} dy={-8} text="v" color={AIDE} size={18} /></Partie>
        </Graphe>
        <Graphe x={X} y={[-2.6, 1.7]} hauteur={184} titre="les deux produits à comparer" gradue={G} label="Produits −u″v et −uv″.">
          <Partie montre={montre} cles="forme"><Aire points={[[0, -2], [1, -2]]} color={FAUX} opacity={0.4} /><Nom montre={montre} cle="forme" x={0.5} y={-1} dy={6} anchor="middle" text="− u″ v : aire −2" color="var(--text)" size={15.5} /><Segment a={[0, 0]} b={[1, 0]} color={RESULTAT} width={3} /><Nom montre={montre} cle="forme" x={0.5} y={0} dy={-10} anchor="middle" text="− u v″ : aire 0" color={RESULTAT} size={15.5} /></Partie>
        </Graphe>
      </Pile>
    );
  }
  return (
    <Pile>
      <Graphe x={X} y={[-0.09, 0.78]} hauteur={214} titre={`une limite de H¹₀, et uₙ à support compact (n = ${n})`} gradue={G} label={`Approximation de la tente pour n = ${n}.`}>
        {montre.has('constante') && <><Segment a={[0, 0.68]} b={[1, 0.68]} color={FAUX} width={2.4} />{[0, 1].map((x) => <Segment key={x} a={[x, 0]} b={[x, 0.68]} color={FAUX} width={1.8} dash="4 4" />)}<Nom montre={montre} cle="constante" x={0.5} y={0.68} dy={19} anchor="middle" text="une constante reste loin" color={FAUX} size={15} /></>}
        <Partie montre={montre} cles="limite"><Curve points={[[0, 0], [0.5, 0.5], [1, 0]]} color={RESULTAT} width={2.6} /></Partie>
        <Partie montre={montre} cles="suite"><Curve points={pts(A.u)} color={OBJET} width={2.3} /></Partie>
        <Partie montre={montre} cles="bord">{[0, 1].map((x) => <Dot key={x} x={x} y={0} r={6.5} color={AIDE} />)}</Partie>
      </Graphe>
      <Graphe x={X} y={[-1.35, 1.85]} hauteur={190} titre="leurs pentes" gradue={[[eps(n), 'ε'], [1 - eps(n), '1 − ε']]} label="Pentes de la limite et de l'approximation.">
        <Partie montre={montre} cles="limite pente"><Curve points={[[0, 1], [0.5, 1]]} color={RESULTAT} width={2} dash="6 4" /><Curve points={[[0.5, -1], [1, -1]]} color={RESULTAT} width={2} dash="6 4" /></Partie>
        <Partie montre={montre} cles="suite pente"><Curve points={pts(A.du)} color={OBJET} width={2.3} /></Partie>
      </Graphe>
    </Pile>
  );
}

const D = (e: Etat) => e.cas === 'dirichlet';
const VAL = '$q(u,v)=u(0)v(0)$ : aucun opérateur ne la représente';
const SYM = '$\\langle-u\'\',v\\rangle=-2$ et $\\langle u,-v\'\'\\rangle=0$ pour $u=x^2$, $v=1$';
const PIC = (e: Etat) => `$\\|u_n\\|_{L^2}^2=\\frac1{3n}=${nb(1 / (3 * e.n), 3)}$, $q(u_n-u_m)=0$, et $q(u_n,u_n)=1$ : aucune limite dans $L^2$ ne garde ce $1$`;
/** Constat d'une ligne vraie pour la forme de Dirichlet seulement. */
const seul = (e: Etat, ok?: string, valeur = VAL, grand = SYM) => (D(e) ? vrai(ok) : faux(e.cas === 'valeur' ? valeur : grand));
export default definir<Etat>({
  titre: 'fermer la forme, ou ne pas pouvoir',
  portee: 'On suit une seule limite, la tente. Le domaine $H^1_0$ contient toutes les limites de ce genre.',
  situations: [
    { id: 'dirichlet', nom: 'Forme $\\int u\'v\'$', etat: { cas: 'dirichlet', n: 4 }, voir: 'Les fonctions à support compact rejoignent la tente, pente comprise. La limite a une pointe : elle n’est pas dans $C^\\infty_c$, mais elle est dans $H^1_0$.' },
    { id: 'valeur', nom: 'Forme $u(0)v(0)$', etat: { cas: 'valeur', n: 4 }, voir: 'Les pics s’écrasent : $u_n\\to0$ dans $L^2$. La forme vaut pourtant toujours $1$. La limite nulle devrait avoir deux valeurs : on ne peut pas fermer.' },
    { id: 'grand', nom: 'Domaine trop grand', etat: { cas: 'grand', n: 4 }, voir: 'Sans condition au bord, $\\langle-u\'\',v\\rangle$ n’est plus symétrique : l’intégration par parties laisse des termes au bord.' },
  ],
  lectures: {
    'friedrichs.intermediaire': {
      'h-H': { constat: () => vrai() },
      'd-S': { montre: 'suite', constat: (e) => si(e.cas !== 'grand', undefined, 'ici $D(S)=H^2(]0,1[)$ : ni $u=x^2$ ni $v=1$ ne s’annulent au bord') },
      'd-q': { montre: 'forme', constat: (e) => si(e.cas !== 'valeur', undefined, VAL) },
      ipp: { montre: 'forme pente', constat: (e) => seul(e) },
      norme: { montre: 'suite pente', constat: (e) => seul(e, undefined, '$\\|u_n\\|_q\\ge1$, sans rien dire de la pente') },
      fermable: { montre: 'suite forme l2 cauchy', constat: (e) => seul(e, 'une suite qui tend vers $0$ dans $L^2$ sans que sa pente s’éteigne, comme $\\frac1n\\sin(n\\pi x)$, n’est pas de Cauchy', PIC(e)), voir: 'Pour la forme $u(0)v(0)$, pousse $n$ : la barre de $L^2$ s’éteint, celle de la forme ne bouge pas.' },
      dom: { montre: 'suite limite bord', constat: (e) => seul(e, `ici $\\|u_n-u\\|_{H^1}=${nb(approche(e.n).ecart)}$, et $${nb(approche(40).ecart)}$ pour $n=40$`, 'il n’y a pas de fermeture'), voir: 'Les deux bouts restent à $0$ à la limite ; la pointe, elle, est permise.' },
      fermee: { montre: 'limite', constat: (e) => seul(e, undefined, 'il n’y a pas de fermeture') },
      rep: { montre: 'limite pente', constat: (e) => seul(e, 'la tente est dans $D(\\bar q)$, pas dans $D(S_F)$ : sa pente saute', 'sans forme fermée, pas d’opérateur associé') },
      id: { montre: 'pente', constat: (e) => seul(e, undefined, 'sans forme fermée, pas d’opérateur associé') },
      fin: { montre: 'limite pente bord', constat: (e) => seul(e, undefined, 'la forme n’a pas de fermeture : il n’y a pas d’extension de Friedrichs') },
      'x-H1': { montre: 'constante bord', constat: (e) => (D(e) ? faux(`$u=1$ est dans $H^1$ ; toute fonction de $H^1_0$ en reste à distance au moins $\\sqrt{2\\tanh\\frac12}=${nb(Math.sqrt(2 * Math.tanh(0.5)))}$ dans $H^1$`) : null) },
      'x-fermable': { montre: 'suite forme l2', constat: (e) => (e.cas === 'valeur' ? faux(PIC(e)) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(20 * r()) }),
  Reglages: ({ etat, change }) => (etat.cas === 'grand' ? null : <Regle label="Rang $n$" value={etat.n} min={1} max={30} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />),
});
