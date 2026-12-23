/**
 * Stampacchia dans le plan : B agrandit et tourne, K est un secteur convexe (non borné), et
 * T_ρ(u) = P_K(u − ρ(Bu − g)). Le rapport de contraction est mesuré sur des couples de points de
 * K ; la solution est obtenue avec un pas admissible.
 */
import { Circle, Curve, Dot, DraggablePoint, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dansPolygone, dist, mul, nb, norm, prochePolygone, sub } from '../geometrie';
import { memo } from '../alea';
import { Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { K: 'secteur' | 'couronne'; alpha: number; beta: number; rho: number; u0: P2 }

const COIN: P2 = [0.6, 0.55];
const D1: P2 = [-1, 0.3];
const D2: P2 = [-0.12, -1];
const SECTEUR: P2[] = [COIN, add(COIN, D1, 60), [-90, -90], add(COIN, D2, 60)];
const [R1, R2] = [1, 1.72];
const B = (e: Etat, [x, y]: P2): P2 => [e.alpha * x - e.beta * y, e.beta * x + e.alpha * y];
/** g = B p pour un point p hors de K ; sans coercivité, une direction qui longe K à l'infini. */
const second = (e: Etat): P2 => (e.K === 'couronne' ? [0, 0] : e.alpha === 0 ? [-0.9, 0.27] : B(e, [1.8, 1.05]));
function projette(e: Etat, x: P2): P2 {
  if (e.K === 'secteur') return prochePolygone(x, SECTEUR);
  const r = norm(x) || 1e-9;
  return r < R1 ? mul(x, R1 / r) : r > R2 ? mul(x, R2 / r) : x;
}
const deplace = (e: Etat, u: P2): P2 => add(u, sub(B(e, u), second(e)), -e.rho);
const T = (e: Etat, u: P2): P2 => projette(e, deplace(e, u));
const M2 = (e: Etat) => e.alpha ** 2 + e.beta ** 2;
const q2 = (e: Etat, rho = e.rho) => 1 - 2 * rho * e.alpha + rho * rho * M2(e);
const seuil = (e: Etat) => (e.alpha ? (2 * e.alpha) / M2(e) : 0);
const depart = (e: Etat): P2 => projette(e, e.u0);
function solution(e: Etat): P2 | null {
  if (e.K === 'couronne' || e.alpha === 0) return null;
  let u: P2 = COIN;
  const f = { ...e, rho: e.alpha / M2(e) };
  for (let k = 0; k < 500; k++) u = T(f, u);
  return u;
}
const ECHANTILLON: P2[] = [-3, -2, -1.2, -0.5, 0.2, 0.9, 1.6].flatMap((x) => [-2.2, -1.5, -0.8, -0.1, 0.6, 1.3].map((y): P2 => [x, y]));
/** Plus grand rapport |Tu − Tv| / |u − v|, et le même avant projection, sur des couples de points de K. */
const mesure = memo((K: Etat['K'], alpha: number, beta: number, rho: number) => {
  const e: Etat = { K, alpha, beta, rho, u0: [0, 0] };
  const pts = K === 'couronne' ? Array.from({ length: 12 }, (_, k): P2 => mul([Math.cos(k * 0.5236), Math.sin(k * 0.5236)], 1 + 0.3 * (k % 3))).concat([[1, 0], [-1, 0]]) : ECHANTILLON.filter((p) => dansPolygone(p, SECTEUR));
  let r = 0;
  let exces = 0;
  for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) {
    const d = dist(T(e, pts[i]!), T(e, pts[j]!));
    r = Math.max(r, d / dist(pts[i]!, pts[j]!));
    exces = Math.max(exces, d - dist(deplace(e, pts[i]!), deplace(e, pts[j]!)));
  }
  return { r, exces };
});
const lit = (e: Etat) => mesure(e.K, e.alpha, e.beta, e.rho);
const FEN: [number, number, number, number] = [-3.3, 3, -1.86, 1.86];
const dedans = ([x, y]: P2) => x > FEN[0] && x < FEN[1] && y > FEN[2] && y < FEN[3];
const visible: P2[] = [COIN, [-3.3, 0.55 + 0.3 * 3.9], [-3.3, -1.86], add(COIN, D2, 2.41)];

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const suite: P2[] = [depart(etat)];
  for (let k = 0; k < 22; k++) suite.push(T(etat, suite[k]!));
  const w = deplace(etat, suite[0]!);
  const s = solution(etat);
  const ok = etat.K === 'secteur' && etat.alpha > 0 && q2(etat) < 1;
  const col = ok ? OBJET : FAUX;
  const sorti = suite.findIndex((p) => !dedans(p));
  const vus = sorti < 0 ? suite : suite.slice(0, sorti);
  const rmax = Math.max(1.15, 1.2 * seuil(etat));
  const borne2 = etat.alpha ? (2 * etat.alpha) / Math.sqrt(M2(etat)) : 0;
  const g = s ? sub(second(etat), B(etat, s)) : null;
  return (
    <Pile>
      <Plot xDomain={[FEN[0], FEN[1]]} yDomain={[FEN[2], FEN[3]]} width={620} height={369} padding={4} grid={false} ariaLabel={`Convexe K, itérations de T pour rho = ${etat.rho.toFixed(2)}.`}>
        <Partie montre={montre} cles="K suite solution paire etape">
          {etat.K === 'secteur' ? <Poly points={visible} fill={AIDE} opacity={0.16} /> : <><Circle c={[0, 0]} r={R2} color={AIDE} width={2} fill={AIDE} /><Circle c={[0, 0]} r={R1} color={AIDE} width={2} fill="var(--surface)" /></>}
          {etat.K === 'secteur' && <><Segment a={COIN} b={visible[1]!} color={AIDE} width={2.2} /><Segment a={COIN} b={visible[3]!} color={AIDE} width={2.2} /></>}
          <Nom montre={montre} cle="K" x={etat.K === 'secteur' ? -2.95 : 0} y={etat.K === 'secteur' ? -1.55 : -1.42} text="K" color={AIDE} size={18} anchor={etat.K === 'secteur' ? 'start' : 'middle'} />
        </Partie>
        {etat.K === 'couronne' && <Partie montre={montre} cles="solution paire"><Circle c={[0, 0]} r={R1} color={FAUX} width={3} /><Nom montre={montre} cle="solution paire" x={0} y={0} dy={5} anchor="middle" text="points fixes" color={FAUX} size={14} /></Partie>}
        <Partie montre={montre} cles="etape">
          <Segment a={suite[0]!} b={w} color={REPERE} width={2} arrow />
          <Segment a={w} b={suite[1]!} color={REPERE} width={1.5} dash="5 4" arrow />
          {dedans(w) && <Nom montre={montre} cle="etape" x={w[0]} y={w[1]} dx={w[0] < suite[0]![0] ? -9 : 9} dy={22} anchor={w[0] < suite[0]![0] ? 'end' : 'start'} text="u − ρ(Bu − g)" color={REPERE} size={14.5} />}
        </Partie>
        <Partie montre={montre} cles="suite">
          {vus.slice(1).map((p, i) => <Segment key={i} a={vus[i]!} b={p} color={col} width={1.5} />)}
          {vus.map((p, i) => i > 0 && <Dot key={i} x={p[0]} y={p[1]} r={i < 3 ? 4.6 : 3.2} color={col} />)}
        </Partie>
        {s && g && <Partie montre={montre} cles="solution">
          <Segment a={s} b={add(s, mul(g, Math.min(1, 1.1 / (norm(g) || 1))))} color={RESULTAT} width={2} arrow />
          <Dot x={s[0]} y={s[1]} r={7} color={RESULTAT} />
          <Nom montre={montre} cle="solution" x={s[0]} y={s[1]} dx={10} dy={20} text="solution" color={RESULTAT} />
        </Partie>}
        <DraggablePoint x={depart(etat)[0]} y={depart(etat)[1]} onChange={(x, y) => change({ ...etat, u0: [x, y] })} bounds={[-3, 2.6, -1.7, 1.7]} name="Point de départ dans K" label="u₀" />
      </Plot>
      <Graphe x={[0, rmax]} y={[-0.25, 2.1]} hauteur={142} titre="facteur en fonction de ρ" gradue={etat.alpha ? [[seuil(etat), '2α/M²'], ...(borne2 - seuil(etat) > 0.16 * rmax ? [[borne2, '2α/M'] as const] : [])] : [[0, '0']]} label={`Facteur ${q2(etat).toFixed(2)} pour rho = ${etat.rho.toFixed(2)}.`}>
        <Partie montre={montre} cles="facteur">
          <Segment a={[0, 1]} b={[rmax, 1]} color="var(--line-strong)" dash="4 4" width={1.2} />
          <Curve points={Array.from({ length: 121 }, (_, i): P2 => [(rmax * i) / 120, q2(etat, (rmax * i) / 120)]).filter(([, y]) => y <= 2.1)} color={REPERE} width={2.4} />
          <Dot x={etat.rho} y={Math.min(2.1, q2(etat))} r={6.5} color={q2(etat) < 1 ? AIDE : FAUX} />
          <Nom montre={montre} cle="facteur" x={rmax} y={1} dx={-4} dy={-7} anchor="end" text="1" color="var(--text-2)" />
        </Partie>
      </Graphe>
    </Pile>
  );
}

const TROU = 'pour $u=(1,0)$ et $v=(-1,0)$ : $u-\\rho(Bu-g)$ revient sur $u$, et la distance reste $2$';
const rapport = (e: Etat) => `rapport mesuré : $${nb(lit(e).r)}$`;

export default definir<Etat>({
  titre: 'avancer, puis projeter sur $K$',
  portee: 'La figure est dans le plan, avec $V=\\mathbb R^2$. Le rapport de contraction est mesuré sur un échantillon de couples de points de $K$.',
  situations: [
    { id: 'admissible', nom: '$\\rho$ admissible', etat: { K: 'secteur', alpha: 1, beta: 1.732, rho: 0.25, u0: [-2.3, -1.2] }, voir: 'On avance vers la solution sans contrainte, puis on revient sur $K$. Les points se resserrent sur la solution orange.' },
    { id: 'trop-grand', nom: '$\\rho$ trop grand', etat: { K: 'secteur', alpha: 1, beta: 1.732, rho: 0.9, u0: [-1.2, -0.6] }, voir: 'Avec $\\alpha=1$ et $M=2$, le pas $\\rho=0{,}9$ est sous $2\\alpha/M=1$, mais au-delà de $2\\alpha/M^2=0{,}5$ : $T_\\rho$ écarte des points.' },
    { id: 'sans-coercivite', nom: 'Sans coercivité', etat: { K: 'secteur', alpha: 0, beta: 0, rho: 0.5, u0: [0, 0.2] }, voir: 'Avec $a=0$, chaque étape ajoute $\\rho g$ : les points longent $K$ vers l’infini. Aucun point fixe, aucune solution.' },
    { id: 'troue', nom: '$K$ troué', etat: { K: 'couronne', alpha: 1, beta: 0, rho: 0.4, u0: [-1.7, 0.95] }, voir: 'Tout le petit cercle est fixe par $T_\\rho$. Aucun de ces points n’est solution : en face, $v=-u$ donne $a(u,v-u)=-2<0$.' },
  ],
  lectures: {
    'stampacchia.intermediaire': {
      'h-V': { constat: () => vrai('le plan est complet') },
      'h-K': { montre: 'K', constat: (e) => si(e.K === 'secteur', undefined, '$K$ a un trou : il n’est pas convexe') },
      'h-a': { montre: 'facteur', constat: (e) => si(e.alpha > 0, `$\\alpha=${nb(e.alpha)}$, $M=${nb(Math.sqrt(M2(e)))}$`, '$a=0$ : aucun $\\alpha>0$ ne convient') },
      'h-f': { montre: 'solution', constat: (e) => vrai(`$g=(${second(e).map((x) => nb(x)).join('\\,;\\,')})$`) },
      'd-rho': { montre: 'facteur', constat: (e) => vrai(`$\\rho=${nb(e.rho)}$`) },
      Bg: { montre: 'etape', constat: (e) => si(e.alpha > 0, '$B$ agrandit et tourne', '$\\langle Bw,w\\rangle=0$ pour tout $w$') },
      eqv: { montre: 'solution', constat: (e) => si(e.K === 'secteur', undefined, 'sur le petit cercle, $T_\\rho(u)=u$ sans que $u$ soit solution'), voir: 'La flèche orange $g-Bu$ est perpendiculaire à $K$, ou tournée vers l’extérieur : c’est l’inéquation.' },
      nonexp: { montre: 'etape paire', constat: (e) => si(lit(e).exces < 1e-9, undefined, TROU), voir: 'Projeter sur un convexe rapproche les points, ou garde leur distance.' },
      contr: { montre: 'etape paire', constat: (e) => (e.alpha === 0 ? faux('tous les points avancent du même vecteur : les distances ne diminuent pas') : e.K === 'couronne' ? faux(TROU) : si(lit(e).r ** 2 <= q2(e) + 1e-9, `${rapport(e)}, et $\\sqrt{${nb(q2(e))}}=${nb(Math.sqrt(q2(e)))}$`)) },
      cond: { montre: 'facteur', constat: (e) => si(e.alpha > 0, `$2\\alpha/M^2=${nb(seuil(e))}$`, 'il n’y a pas de $\\alpha>0$'), voir: 'La parabole passe sous $1$ entre $0$ et $2\\alpha/M^2$, pas plus loin.' },
      complet: { montre: 'K', constat: () => vrai() },
      PF: { montre: 'suite solution', constat: (e) => (e.K === 'couronne' ? faux('tout un cercle de points fixes') : si(e.alpha > 0, q2(e) < 1 ? 'les points y convergent' : 'le point fixe existe encore, mais les itérations n’y vont pas', 'aucun point fixe : les points partent à l’infini')) },
      fin: { montre: 'solution', constat: (e) => { const s = solution(e); return s ? vrai(`$u=(${s.map((x) => nb(x)).join('\\,;\\,')})$`) : faux(e.K === 'couronne' ? 'aucune solution : $v=-u$ contredit l’inéquation' : 'aucune solution'); } },
      'x-rho': { montre: 'paire facteur', constat: (e) => si(lit(e).r < 1 - 1e-9, `vrai pour ce $\\rho$ : ${rapport(e)}`, `pour $\\rho=${nb(e.rho)}$, ${rapport(e)}`) },
      'x-2aM': { montre: 'paire facteur', constat: (e) => { const b = (2 * e.alpha) / Math.sqrt(M2(e) || 1); return e.alpha === 0 ? null : si(!(e.rho < b && lit(e).r >= 1 - 1e-9), `vrai pour ce $\\rho$`, `$\\rho=${nb(e.rho)}<${nb(b)}$, et pourtant ${rapport(e)}`); } },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (e.K === 'couronne') { const t = 6.28 * r(); return { ...e, rho: 0.2 + 0.5 * r(), u0: mul([Math.cos(t), Math.sin(t)], 1.1 + 0.55 * r()) }; }
    const u0: P2 = [-2.8 + 2.6 * r(), -1.6 + 1.7 * r()];
    if (e.alpha === 0) return { ...e, rho: 0.3 + 0.5 * r(), u0 };
    return { ...e, rho: q2(e) < 1 ? 0.05 + 0.42 * r() : 0.78 + 0.18 * r(), u0 };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Pas $\rho$" value={etat.rho} min={0.05} max={etat.K === 'couronne' ? 0.95 : 1.1} step={0.01} onChange={(rho) => change({ ...etat, rho })} />
      {etat.alpha > 0 && etat.K === 'secteur' && <Regle label="Rotation $\beta$" value={etat.beta} min={-1.9} max={1.9} step={0.05} onChange={(beta) => change({ ...etat, beta })} />}
    </>
  ),
});
