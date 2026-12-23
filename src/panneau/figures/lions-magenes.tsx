/**
 * d/dt ‖u‖² = 2⟨u', u⟩ sur une courbe du plan : H est le plan avec sa norme usuelle, V le même
 * plan où la seconde coordonnée compte double, V' son dual. Seule la part radiale de u' fait
 * varier la distance à l'origine. Quand u saute, la dérivée presque partout ne voit rien.
 */
import { Circle, Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dot, mul, nb } from '../geometrie';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { saut: boolean; amp: number; s: number; t: number }
/** Poids de V : ‖v‖_V² = v₁² + 4v₂², donc ‖v‖_H ≤ ‖v‖_V (c = 1) et ‖w‖_{V'}² = w₁² + w₂²/4. */
const v2 = (w: P2) => w[0] ** 2 + 4 * w[1] ** 2;
const d2 = (w: P2) => w[0] ** 2 + w[1] ** 2 / 4;
const V0: P2 = [1.15, 0.55];
const T = 1;
const r = (e: Etat, t: number) => 1.1 + 0.38 * e.amp * Math.sin(5 * t);
const th = (e: Etat, t: number) => 0.45 + 1.9 * e.amp * t;
const u = (e: Etat, t: number): P2 => (e.saut ? (t < T / 2 ? [0, 0] : V0) : [r(e, t) * Math.cos(th(e, t)), r(e, t) * Math.sin(th(e, t))]);
/** Dérivée (prise presque partout quand u saute). */
const du = (e: Etat, t: number): P2 => {
  if (e.saut) return [0, 0];
  const dr = 1.9 * e.amp * Math.cos(5 * t);
  const dt = 1.9 * e.amp;
  const c = Math.cos(th(e, t));
  const s = Math.sin(th(e, t));
  return [dr * c - r(e, t) * dt * s, dr * s + r(e, t) * dt * c];
};
const h2 = (e: Etat, t: number) => dot(u(e, t), u(e, t));
const taux = (e: Etat, t: number) => 2 * dot(du(e, t), u(e, t));
const cumul = (e: Etat) => integrale((x) => taux(e, x), e.s, e.t, 600);
const LV = (e: Etat) => Math.sqrt(integrale((x) => v2(u(e, x)), 0, T, 600));
const LD = (e: Etat) => Math.sqrt(integrale((x) => d2(du(e, x)), 0, T, 600));
const maxi = (e: Etat) => Math.max(...courbe((x) => h2(e, x), 0, T, 200).map((p) => p[1]));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { saut, s, t } = etat;
  const p = u(etat, t);
  const w = du(etat, t);
  const n2 = dot(p, p);
  const radial = mul(p, n2 ? dot(w, p) / n2 : 0);
  const k = 0.32;
  const m = Math.max(1, ...courbe((x) => Math.abs(taux(etat, x)), 0, T, 120).map((q) => q[1]));
  const G = [[0, '0'], [s, 's'], [t, 't'], [T, 'T']] as const;
  return (
    <Pile>
      <Graphe x={[-1.72, 1.92]} y={[-0.32, 1.72]} hauteur={347} titre="u(t) dans le plan H" label={`Courbe u et point à l'instant ${t.toFixed(2)}.`}>
        <Partie montre={montre} cles="norme"><Circle c={[0, 0]} r={Math.sqrt(n2)} color={RESULTAT} width={1.4} dash="5 5" /><Segment a={[0, 0]} b={p} color={RESULTAT} width={2} /></Partie>
        <Partie montre={montre} cles="courbe">{saut ? <><Segment a={[0, 0]} b={V0} color={FAUX} width={1.6} dash="4 5" /><Dot x={0} y={0} r={5} color={OBJET} /><Dot x={V0[0]} y={V0[1]} r={5} color={OBJET} /></> : <Curve points={courbe((x) => x, 0, T, 200).map(([x]) => u(etat, x))} color={OBJET} width={2.6} />}</Partie>
        {!saut && <Partie montre={montre} cles="derivee"><Segment a={p} b={add(p, w, k)} color={REPERE} width={2.4} arrow /><Nom montre={montre} cle="derivee" x={p[0] + k * w[0]} y={p[1] + k * w[1]} dx={6} dy={-6} text="u′" color={REPERE} size={17} /></Partie>}
        {!saut && <Partie montre={montre} cles="radial"><Segment a={add(p, w, k)} b={add(p, radial, k)} color="var(--line-strong)" width={1.2} dash="3 4" /><Segment a={p} b={add(p, radial, k)} color={AIDE} width={3.4} arrow /></Partie>}
        <Dot x={p[0]} y={p[1]} r={7} color={OBJET} /><Nom montre={montre} cle="courbe norme" x={p[0]} y={p[1]} dx={-6} dy={24} anchor="middle" text="u(t)" color={OBJET} size={16} />
      </Graphe>
      <Graphe x={[-0.02, 1.02]} y={[-0.35, 3.3]} hauteur={140} titre="‖u‖² dans H" gradue={G} label="Carré de la norme en fonction du temps.">
        <Partie montre={montre} cles="norme">
          {saut ? <><Curve points={[[0, 0], [0.5, 0]]} color={RESULTAT} width={2.4} /><Curve points={[[0.5, h2(etat, 1)], [1, h2(etat, 1)]]} color={RESULTAT} width={2.4} /><Segment a={[0.5, 0]} b={[0.5, h2(etat, 1)]} color={FAUX} width={2} dash="4 4" /></> : <Curve points={courbe((x) => h2(etat, x), 0, T)} color={RESULTAT} width={2.4} />}
          <Dot x={s} y={h2(etat, s)} r={5} color={RESULTAT} /><Dot x={t} y={h2(etat, t)} r={6.5} color={RESULTAT} />
        </Partie>
      </Graphe>
      <Graphe x={[-0.02, 1.02]} y={[-1.1 * m, 1.75 * m]} hauteur={132} titre="2⟨u′, u⟩, et son aire entre s et t" gradue={G} label="Taux de variation et aire.">
        <Partie montre={montre} cles="aire"><Aire points={courbe((x) => taux(etat, x), Math.min(s, t), Math.max(s, t), 160)} color={AIDE} opacity={0.4} /></Partie>
        <Partie montre={montre} cles="radial aire"><Curve points={courbe((x) => taux(etat, x), 0, T)} color={AIDE} width={2} /></Partie>
      </Graphe>
    </Pile>
  );
}

const MUET = '$\\|u\\|_H^2$ saute en $T/2$, et la dérivée prise presque partout est nulle';
const bilan = (e: Etat) => `$${nb(h2(e, e.t))}=${nb(h2(e, e.s))}+(${nb(cumul(e))})$`;
const borne = (e: Etat) => 2 * LV(e) ** 2 + LD(e) ** 2;
export default definir<Etat>({
  titre: 'la part radiale de la dérivée',
  portee: 'Les trois espaces sont ici le même plan, avec trois normes : $c=1$ et $T=1$. En dimension infinie, $u\'$ peut ne vivre que dans $V\'$ ; le calcul se lit de la même façon.',
  situations: [
    { id: 'lisse', nom: '$u$ de classe $C^1$', etat: { saut: false, amp: 1, s: 0.15, t: 0.62 }, voir: 'La part de $u\'$ qui tourne autour de $0$ ne change pas la distance. Seule la flèche radiale compte : c’est $\\langle u\',u\\rangle$.' },
    { id: 'presque-fixe', nom: 'Presque immobile', etat: { saut: false, amp: 0.04, s: 0.15, t: 0.62 }, voir: '$u$ bouge à peine : $u\'$ est minuscule, mais $\\|u(t)\\|$ reste grande. La dérivée seule ne contrôle pas une constante.' },
    { id: 'saut', nom: '$u$ saute', etat: { saut: true, amp: 1, s: 0.2, t: 0.8 }, voir: '$u$ passe de $0$ à $v_0$ en $T/2$. Sa dérivée est nulle presque partout, et la formule prédit que rien ne bouge.' },
  ],
  lectures: {
    'demonstration:lions-magenes': {
      'h-triplet': { montre: 'courbe', constat: () => vrai('$\\|v\\|_V^2=v_1^2+4v_2^2\\ge\\|v\\|_H^2$, avec $c=1$') },
      'h-u': { montre: 'courbe', constat: (e) => si(!e.saut, undefined, '$u$ saute en $T/2$') },
      'd-deriv': { montre: 'norme radial', constat: (e) => si(!e.saut, `$${nb((h2(e, e.t + 1e-4) - h2(e, e.t - 1e-4)) / 2e-4)}=2\\times${nb(taux(e, e.t) / 2)}$`, MUET), voir: 'La flèche radiale dit si le cercle grandit ou rétrécit.' },
      'd-dual': { montre: 'radial derivee', constat: () => vrai() },
      ident: { montre: 'norme radial', constat: (e) => si(!e.saut, `$${nb(taux(e, e.t))}$ à l’instant $t$`, MUET) },
      integ: { montre: 'aire norme', constat: (e) => si(!e.saut, bilan(e), `$${nb(h2(e, e.t))}\\ne${nb(h2(e, e.s))}+0$`), voir: 'L’aire de la dernière courbe est la différence des hauteurs de la précédente.' },
      majo: { montre: 'aire norme', constat: (e) => si(!e.saut, `$${nb(h2(e, e.t))}\\le${nb(h2(e, e.s))}+${nb(2 * LD(e) * LV(e))}$`, `$${nb(h2(e, e.t))}>${nb(h2(e, e.s))}+0$`) },
      moy: { montre: 'norme', constat: (e) => { const g = integrale((x) => h2(e, x), 0, T, 600); return si(maxi(e) <= g + 2 * LD(e) * LV(e) + 1e-9, `$${nb(maxi(e))}\\le${nb(g)}+${nb(2 * LD(e) * LV(e))}$`, `$${nb(maxi(e))}>${nb(g)}+0$`); } },
      injec: { montre: 'norme', constat: (e) => vrai(`$${nb(integrale((x) => h2(e, x), 0, T, 600))}\\le${nb(LV(e) ** 2)}$`) },
      fin: { montre: 'norme radial', constat: (e) => si(!e.saut, `au plus $${nb(maxi(e))}\\le${nb(borne(e))}$`, MUET) },
      'x-sans-moy': { montre: 'norme', constat: (e) => si(maxi(e) <= 2 * LD(e) * LV(e), `vrai pour cette courbe, qui bouge beaucoup : $${nb(maxi(e))}\\le${nb(2 * LD(e) * LV(e))}$`, `$${nb(maxi(e))}>${nb(2 * LD(e) * LV(e))}$`) },
      'x-produit': { montre: 'derivee radial', constat: (e) => { const g = taux(e, e.t) / 2; const d = Math.sqrt(d2(du(e, e.t)) * v2(u(e, e.t))); return e.saut ? null : faux(`$${nb(g)}$ d’un côté, $${nb(d)}$ de l’autre`); } },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, amp: e.saut ? 1 : e.amp < 0.1 ? 0.02 + 0.05 * q() : 0.6 + 0.5 * q(), s: 0.03 + 0.35 * q(), t: 0.55 + 0.42 * q() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Instant $s$" value={etat.s} min={0} max={1} step={0.01} onChange={(s) => change({ ...etat, s })} />
      <Regle label="Instant $t$" value={etat.t} min={0} max={1} step={0.01} onChange={(t) => change({ ...etat, t })} />
      {!etat.saut && <Regle label="Ampleur du mouvement" value={etat.amp} min={0} max={1.2} step={0.02} onChange={(amp) => change({ ...etat, amp })} />}
    </>
  ),
});
