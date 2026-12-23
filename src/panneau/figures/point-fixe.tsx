/**
 * L'équation Bu = g résolue par itération : T(u) = u − ρ(Bu − g), dans le plan. B multiplie par
 * α et tourne : ⟨Bw,w⟩ = α|w|² et |Bw| = M|w|, si bien que le rapport de T est exactement q.
 */
import { Circle, Curve, Dot, DraggablePoint, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dist, nb, sub } from '../geometrie';
import { Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { alpha: number; beta: number; rho: number; u0: P2 }
const G: P2 = [0.7, 1.1];
const B = ({ alpha, beta }: Etat, [x, y]: P2): P2 => [alpha * x - beta * y, beta * x + alpha * y];
const inverse = ({ alpha, beta }: Etat, [x, y]: P2): P2 => { const m = alpha * alpha + beta * beta; return [(alpha * x + beta * y) / m, (-beta * x + alpha * y) / m]; };
const T = (e: Etat, u: P2): P2 => add(u, sub(B(e, u), G), -e.rho);
const M2 = (e: Etat) => e.alpha ** 2 + e.beta ** 2;
const q2 = (e: Etat, rho = e.rho) => 1 - 2 * rho * e.alpha + rho * rho * M2(e);
const seuil = (e: Etat) => (2 * e.alpha) / M2(e);
const trajet = (e: Etat, n = 24): P2[] => { const out: P2[] = [e.u0]; for (let k = 0; k < n; k++) out.push(T(e, out[k]!)); return out; };
const bon = (e: Etat) => e.rho > 0 && e.rho < seuil(e);

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const X: [number, number, number, number] = [-3.4, 3.4, -1.95, 1.95];
  const dedans = ([x, y]: P2) => x > X[0] && x < X[1] && y > X[2] && y < X[3];
  const u = inverse(etat, G);
  const t = trajet(etat);
  const k = t.findIndex((p) => !dedans(p));
  const vu = k < 0 ? t : t.slice(0, k);
  const ok = bon(etat);
  const rmax = Math.max(1.1, 1.25 * seuil(etat));
  return (
    <Pile>
      <Plot xDomain={[X[0], X[1]]} yDomain={[X[2], X[3]]} width={620} height={359} padding={4} grid={false} ariaLabel={`Itérations de T pour rho = ${etat.rho.toFixed(2)} ; ${ok ? 'elles convergent' : 'elles ne se resserrent pas'}.`}>
        <Partie montre={montre} cles="solution"><Dot x={u[0]} y={u[1]} r={7} color={RESULTAT} /><Nom montre={montre} cle="solution" x={u[0]} y={u[1]} dx={-13} dy={-9} anchor="end" text="Bu = g" color={RESULTAT} /></Partie>
        <Partie montre={montre} cles="rapport"><Circle c={u} r={dist(u, etat.u0)} color={REPERE} dash="5 5" width={1.3} />{dedans(t[1]!) && <Circle c={u} r={dist(u, t[1]!)} color={ok ? AIDE : FAUX} dash="5 5" width={1.6} />}</Partie>
        <Partie montre={montre} cles="suite">
          {vu.slice(1).map((p, i) => <Segment key={i} a={vu[i]!} b={p} color={ok ? OBJET : FAUX} width={i ? 1.4 : 2.4} arrow={i === 0} />)}
          {vu.map((p, i) => i > 0 && <Dot key={i} x={p[0]} y={p[1]} r={i < 3 ? 4.4 : 3} color={ok ? OBJET : FAUX} />)}
        </Partie>
        <DraggablePoint x={etat.u0[0]} y={etat.u0[1]} onChange={(x, y) => change({ ...etat, u0: [x, y] })} bounds={[-3.1, 3.1, -1.7, 1.7]} name="Point de départ" label="u₀" />
      </Plot>
      <Constat faux={!ok}>{ok ? '$u_n$ se rapproche de la solution à chaque étape' : k > 0 ? `$u_n$ sort du cadre dès $n=${k}$` : '$u_n$ ne se rapproche pas de la solution'}</Constat>
      <Graphe x={[0, rmax]} y={[-0.25, 2]} hauteur={150} titre="q² en fonction de ρ" label={`Facteur q² = ${q2(etat).toFixed(2)} pour rho = ${etat.rho.toFixed(2)}.`} gradue={[[0, '0'], [seuil(etat), '2α/M²']]}>
        <Partie montre={montre} cles="facteur">
          <Segment a={[0, 1]} b={[rmax, 1]} color="var(--line-strong)" dash="4 4" width={1.2} />
          <Curve points={Array.from({ length: 121 }, (_, i): P2 => [(rmax * i) / 120, q2(etat, (rmax * i) / 120)]).filter(([, y]) => y <= 2)} color={REPERE} width={2.4} />
          <Dot x={etat.rho} y={Math.min(2, q2(etat))} r={6.5} color={ok ? AIDE : FAUX} />
          <Nom montre={montre} cle="facteur" x={rmax} y={1} dx={-4} dy={-7} anchor="end" text="1" color="var(--text-2)" />
        </Partie>
      </Graphe>
    </Pile>
  );
}

const ecart = (e: Etat) => { const u = inverse(e, G); const w = sub(e.u0, u); const d = dist(T(e, e.u0), u); return { w: dist(e.u0, u), d, bww: e.alpha * (w[0] ** 2 + w[1] ** 2), bw2: M2(e) * (w[0] ** 2 + w[1] ** 2) }; };

export default definir<Etat>({
  titre: 'une spirale vers la solution',
  portee: 'La figure est dans le plan, avec un opérateur $B$ qui agrandit et tourne. On compare toujours $u_0$ à la solution : $u=u_0$ et $v$ tel que $Bv=g$.',
  situations: [
    { id: 'admissible', nom: '$\\rho$ admissible', etat: { alpha: 1, beta: 1.1, rho: 0.36, u0: [-2.5, -1.2] }, voir: 'À chaque étape, la distance à la solution est multipliée par $q<1$ : la spirale se resserre.' },
    { id: 'trop-grand', nom: '$\\rho$ trop grand', etat: { alpha: 1, beta: 1.1, rho: 1.05, u0: [-0.6, 1.4] }, voir: 'Le rapport $q$ dépasse $1$ : les itérations s’éloignent. La solution de $Bu=g$, elle, n’a pas bougé.' },
  ],
  lectures: {
    'lax-milgram.difficile:variante': {
      'h-V': { constat: () => vrai('le plan est complet') },
      'h-B': { montre: 'facteur', constat: (e) => vrai(`$\\alpha=${nb(e.alpha)}$ et $M=${nb(Math.sqrt(M2(e)))}$`) },
      'h-rho': { montre: 'facteur', constat: (e) => si(bon(e), `$${nb(e.rho)}<${nb(seuil(e))}$`, `$\\rho=${nb(e.rho)}\\ge2\\alpha/M^2=${nb(seuil(e))}$`), horsFigure: 'Sans cette condition, c’est la méthode qui tombe, pas l’équation : $\\rho$ ne figure pas dans $Bu=g$.' },
      'd-T': { montre: 'suite', constat: () => vrai(), voir: 'La première flèche va de $u_0$ à $T(u_0)$.' },
      dif: { montre: 'rapport', constat: () => vrai() },
      dev: { montre: 'rapport', constat: (e) => { const x = ecart(e); return vrai(`$${nb(x.d ** 2)}=${nb(x.w ** 2)}-${nb(2 * e.rho * x.bww)}+${nb(e.rho ** 2 * x.bw2)}$`); } },
      maj: { montre: 'rapport facteur', constat: (e) => vrai(`$${nb(ecart(e).d ** 2)}\\le${nb(q2(e))}\\times${nb(ecart(e).w ** 2)}$`) },
      q: { montre: 'facteur', constat: (e) => si(q2(e) < 1, `$q^2=${nb(q2(e))}$`, `$q^2=${nb(q2(e))}\\ge1$`), voir: 'La parabole passe sous $1$ entre $0$ et $2\\alpha/M^2$.' },
      contr: { montre: 'rapport', constat: (e) => si(q2(e) < 1, `$q=${nb(Math.sqrt(q2(e)))}$`, `rapport $${nb(Math.sqrt(q2(e)))}$ : les distances ne diminuent pas`) },
      pf: { montre: 'solution', constat: (e) => vrai(q2(e) < 1 ? 'le point orange ne bouge pas' : 'il existe toujours, mais les itérations n’y mènent plus') },
      eq: { montre: 'solution', constat: () => vrai() },
      fin: { montre: 'solution', constat: (e) => vrai(`$u=(${inverse(e, G).map((x) => nb(x)).join('\\,;\\,')})$`) },
      'x-tout-rho': { montre: 'rapport facteur', constat: (e) => (q2(e) < 1 ? vrai('vrai pour ce $\\rho$') : faux(`pour $\\rho=${nb(e.rho)}$, le rapport vaut $${nb(Math.sqrt(q2(e)))}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => { const alpha = 0.7 + 0.6 * r(); const beta = (r() < 0.5 ? -1 : 1) * (0.5 + r()); const s = (2 * alpha) / (alpha ** 2 + beta ** 2); return { alpha, beta, rho: bon(e) ? s * (0.15 + 0.7 * r()) : s * (1.1 + 0.3 * r()), u0: [-2.6 + 5 * r(), -1.6 + 3.2 * r()] }; },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Pas $\rho$" value={etat.rho} min={0.05} max={Math.max(1.1, 1.25 * seuil(etat))} step={0.01} onChange={(rho) => change({ ...etat, rho })} />
      <Regle label="Rotation $\beta$" value={etat.beta} min={-1.8} max={1.8} step={0.05} onChange={(beta) => change({ ...etat, beta })} />
    </>
  ),
});
